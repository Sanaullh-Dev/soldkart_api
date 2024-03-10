import UserSchema from '../schema/user.schema';
import ChatRoomSchema from '../schema/chatRoom.schema';
import ChatsSchema from '../schema/chats.schema';
import { ChatRoomInterface } from 'interface/chatRoom.interface';
import { defaultValue } from '../constant/defaultValues';
import mongoose from 'mongoose';
import { ChatsInterface } from 'interface/chats.interface';

class ChatService {
  public user = UserSchema;
  public chatRoom = ChatRoomSchema;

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
      console.log('🚀 ~ file: chat.service.ts:20 ', connUserId);

      await this.user.updateOne(
        { _id: connUserId },
        { $set: { status: defaultValue.offline, lastOnline: new Date() } }
      );
    } catch (error) {}
  }

  public async onSendText(msgData: any, sendBy: string) {
    try {
      const { postId, buyerId, sellerId } = msgData;

      const chatRoom: ChatRoomInterface | null = await this.chatRoom.findOne({
        postId,
        buyerId,
        sellerId
      });
      if (chatRoom) {
        return await this.insertChats(msgData, chatRoom._id!, sendBy);
      } else {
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

  public async insertChats(msgData: any, chatRoomId: string, sendBy: string) {
    try {
      const { messageType, message } = msgData;
      const chatData = {
        chatRoomId,
        messageType,
        message,
        sendBy: new mongoose.Types.ObjectId(sendBy),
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
      const chat = await ChatsSchema.findOneAndUpdate(
        { _id: chatId },
        { $set: { status } },
        { new: true }
      );
      return chat;
    } catch (error) {
      return null;
    }
  }

  public async onReadMessage(chatData: ChatsInterface, status: string) {
    try {
      const updatedDocuments = await ChatsSchema.find({
        chatRoomId: new mongoose.Types.ObjectId(chatData.chatRoomId),
        createdAt: { $lte: chatData.createdAt },
        status: defaultValue.chatStatus.delivered 
      });
      await ChatsSchema.updateMany(
        {
          chatRoomId: new mongoose.Types.ObjectId(chatData.chatRoomId),
          createdAt: { $lte: chatData.createdAt },
          status: defaultValue.chatStatus.delivered
        },
        { $set: { status } }
      );
      return updatedDocuments;
    } catch (error) {
      return null;
    }
  }
}

export default ChatService;
