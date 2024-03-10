import mongoose from 'mongoose';
import chatRoomSchema from '../../schema/chatRoom.schema';
import ChatsSchema from '../../schema/chats.schema';
import { ChatRoomInterface } from 'interface/chatRoom.interface';
import { defaultValue } from '../../constant/defaultValues';

class ChatServices {
  public async updateChatRoom(id: string, data: any): Promise<ChatRoomInterface | null> {
    try {
      const res = await chatRoomSchema.findByIdAndUpdate({ _id: id }, data, { new: true });
      return res;
    } catch (error) {
      return null;
    }
  }

  public async getChatRoom(uId: string, chatRoomId?: string): Promise<any> {
    try {
      const userId = new mongoose.Types.ObjectId(uId);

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

      if (list) {
        list = await Promise.all(
          list.map(async (room: any) => {
            const chatData = await this.getChatDetails(room._id, 1);
            const unReadMessages = await this.unReadMessageCount(room._id);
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

  public async unReadMessageCount(chatRoomId: string): Promise<number> {
    try {
      return await ChatsSchema.find({
        chatRoomId,
        status: { $ne: defaultValue.chatStatus.read }
      }).count();
    } catch (error) {
      return 0;
    }
  }
}

export default ChatServices;
