import mongoose from 'mongoose';
import chatRoomSchema from '../../schema/chatRoom.schema';
import { ChatRoomInterface } from 'interface/chatRoom.interface';

class ChatServices {
  public async updateChatRoom(id: string, data: any): Promise<ChatRoomInterface | null> {
    try {
      const res = await chatRoomSchema.findByIdAndUpdate(
        { _id: new mongoose.Types.ObjectId(id) },
        { $push: { ...data } },
        { new: true }
      );

      return res;
    } catch (error) {
      return null;
    }
  }
}

export default ChatServices;
