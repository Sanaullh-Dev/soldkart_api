import { ChatsInterface } from '../interface/chats.interface';
import * as mongoose from 'mongoose';

var ChatsSchema = new mongoose.Schema(
  {
    chatRoomId: { type: mongoose.Types.ObjectId, ref: 'ChatRoom' },
    messageType: { type: String, required: true },
    message: { type: String },
    sendBy: { type: mongoose.Types.ObjectId, ref: 'User' },
    status: { type: String, default: 'sent' }
  },
  { timestamps: true }
);

export default mongoose.model<ChatsInterface & mongoose.Document>('chats', ChatsSchema);
