import chatRoomSchema from '../../schema/chatRoom.schema';
import { ChatRoomInterface } from 'interface/chatRoom.interface';

class ChatServices {
  public async updateChatRoom(id: string, data: any): Promise<ChatRoomInterface | null> {
    try {
      const res = await chatRoomSchema.findByIdAndUpdate({ _id: id }, data, { new: true });
      return res;
    } catch (error) {
      console.log('🚀 ~ ChatServices ~ updateChatRoom ~ error:', error);
      return null;
    }
  }
}

export default ChatServices;
