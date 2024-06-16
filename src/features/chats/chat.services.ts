import { Types } from 'mongoose';
const { ObjectId } = Types;
import chatRoomSchema from '../../schema/chatRoom.schema';
import ChatsSchema from '../../schema/chats.schema';
import { ChatRoomInterface, ChatRoomInterfaceDoc } from '../../interface/chatRoom.interface';
import { defaultValue } from '../../constant/defaultValues';
import { ChatsInterface } from 'interface/chats.interface';
import userSchema from '../../schema/user.schema';
import { ChatMessage } from '../../interface/chatMessage.interface';

class ChatServices {
  public user = userSchema;
  public chatRoom = chatRoomSchema;

  public async updateChatRoom(id: string, data: any): Promise<ChatRoomInterface | null> {
    try {
      const res = await chatRoomSchema.findByIdAndUpdate({ _id: id }, data, { new: true });
      return res;
    } catch (error) {
      return null;
    }
  }

  public async getChatRoom(uId: string, chatRoomId?: string): Promise<any> {
    console.log("🚀 ~ ChatServices ~ getChatRoom ~ chatRoomId:", chatRoomId);
    console.log("🚀 ~ ChatServices ~ getChatRoom ~ uId:", uId);
    try {
      const userId = new ObjectId(uId);

      let query: any = {
        $or: [{ buyerId: userId }, { sellerId: userId }],
        deleteUid: { $nin: [userId] } // here skipping all record where userId in deleteUid list
      };

      if (chatRoomId) {
        query._id = chatRoomId;
      }

      let list: any = await chatRoomSchema
        .find(query)
        .populate('postId', 'title imageUrl price location isSoldOut isDeleted')
        .populate('buyerId', 'name profileImage status lastOnline')
        .populate('sellerId', 'name profileImage status lastOnline')
        .lean();

      console.log("🚀 ~ ChatServices ~ getChatRoom ~ list:", list);
      
      if (list) {
        list = await Promise.all(
          list.map(async (room: any) => {
            const chatData = await this.getLastChat(room._id);
            const unReadMessages = await this.unReadMessageCount(room._id, userId);
            return {
              ...room,
              lastMessage: chatData.chatsList[0] ?? null,
              unReadMessages
            };
          })
        );
        // * Note: In list sending if function get chatRoomId then passing only
        // * 0 index data else all list
        return { status: true, list: chatRoomId ? list[0] : list };
      }
      return { status: false };
    } catch (error) {
      return { status: false };
    }
  }

  public async getChatDetails(chatRoomId: string, limit?: number): Promise<any> {
    try {
      const chatsList = await ChatsSchema.find({ chatRoomId }).limit(limit ?? 50);

      return { status: chatsList ? true : false, chatsList };
    } catch (error) {
      return { status: false, chatsList: null };
    }
  }

  public async getLastChat(chatRoomId: string): Promise<any> {
    try {
      const chatsList = await ChatsSchema.find({ chatRoomId }).sort({ createdAt: -1 }).limit(1);

      return { status: chatsList ? true : false, chatsList };
    } catch (error) {
      return { status: false, chatsList: null };
    }
  }

  public async unReadMessageCount(
    chatRoomId: string,
    userId: Types.ObjectId
  ): Promise<number> {
    try {
      const unReadMessage: Array<ChatsInterface> = await ChatsSchema.find({
        chatRoomId,
        sendBy: { $ne: userId },
        status: { $ne: defaultValue.chatStatus.read }
      });
      
      return unReadMessage.length;
    } catch (error) {
      return 0;
    }
  }

  public async resetUserStatus() {
    await this.user.updateMany(
      { status: { $ne: defaultValue.offline } },
      {
        $set: { status: defaultValue.offline }
      }
    );
    return;
  }

  public async updateUserStatus(socket: any, userStatus: string): Promise<boolean> {
    try {
      const connUserId = socket.handshake.query.userId;
      const lastOnline = userStatus === defaultValue.offline ? Date.now() : null;
      const userData = await this.user.findByIdAndUpdate(
        connUserId,
        {
          $set: { status: userStatus, lastOnline }
        },
        { new: true }
      );
      return userData ? true : false;
    } catch (error) {
      return false;
    }
  }

  public async onUserDisconnect(socket: any) {
    try {
      const connUserId = socket.handshake.query.userId;
      
      await this.user.updateOne(
        { _id: connUserId },
        { $set: { status: defaultValue.offline, lastOnline: new Date() } }
      );
    } catch (error) {}
  }

  public async onSendMessage(msgData: ChatMessage, sendBy: string) {
    try {
      const { postId, buyerId, sellerId } = msgData;

      const chatRoom: ChatRoomInterfaceDoc | null = await this.chatRoom.findOne({
        postId,
        buyerId,
        sellerId
      });

      if (chatRoom) {
        return await this.insertChats(msgData, chatRoom._id.toString(), sendBy);
      } else {
        // * if ChatRoom not found then creating new chatroom and then adding chat message
        const newChatRoomData = {
          postId,
          buyerId,
          sellerId,
          isBlock: false,
          isDelete: false,
          isSoldOut: false
        };

        const chatRoomData = new this.chatRoom(newChatRoomData);
        const _chatRoom = await chatRoomData.save();
        return await this.insertChats(msgData, _chatRoom._id, sendBy);
      }
    } catch (error) {
      return null;
    }
  }

  public async onSendImage(msgData: any, sendBy: string) {
    try {
      const { postId, buyerId, sellerId } = msgData;

      const chatRoom: ChatRoomInterfaceDoc | null = await this.chatRoom.findOne({
        postId,
        buyerId,
        sellerId
      });
      if (chatRoom) {
        return await this.insertChats(msgData, chatRoom._id, sendBy);
      } else {
        // * if ChatRoom not found then creating new chatroom and then adding chat message
        const newChatRoomData = {
          postId,
          buyerId,
          sellerId,
          isBlock: false,
          isDelete: false,
          isSoldOut: false
        };

        const chatRoomData = new this.chatRoom(newChatRoomData);
        const _chatRoom = await chatRoomData.save();
        return await this.insertChats(msgData, _chatRoom._id, sendBy);
      }
    } catch (error) {
      return null;
    }
  }

  public async insertChats(msgData: ChatMessage, chatRoomId: string | Types.ObjectId, sendBy: string) {
    try {
      const { messageType, message } = msgData;
      const chatData = {
        chatRoomId : new ObjectId(chatRoomId),
        messageType,
        message,
        sendBy: new ObjectId(sendBy),
        status: defaultValue.chatStatus.send
      };
      const chat = new ChatsSchema(chatData);
      await chat.save();
      return chat;
    } catch (error) {
      return null;
    }
  }

  public async updateMegStatus(chatId: string, status: string) {
    try {
      let notEqual = {};
      const messageTy: Array<string> = [
        defaultValue.chatStatus.delivered,
        defaultValue.chatStatus.read
      ];
      if (status === defaultValue.chatStatus.read) {
        notEqual = { $nq: defaultValue.chatStatus.read };
      } else if (messageTy.includes(status)) {
        notEqual = { $nin: messageTy };
      }
      
      const chat = await ChatsSchema.findOneAndUpdate(
        { _id: chatId, status: notEqual },
        { $set: { status } },
        { new: true }
      );
      return chat;
    } catch (error) {
      return null;
    }
  }

  public async onReadMessage(chatData: ChatsInterface, status: string) : Promise<ChatsInterface | null>  {
    try {
      const updatedDocuments = await ChatsSchema.findOneAndUpdate(
        {
          _id:chatData._id,
          status: { $ne: defaultValue.chatStatus.read }
        },
        { $set: { status } },
        { new: true }
      );
      return updatedDocuments;
    } catch (error) {
      return null;
    }
  }
}

export default ChatServices;
