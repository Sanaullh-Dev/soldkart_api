import { ChatRoomInterface } from '../interface/chatRoom.interface';
import * as mongoose from 'mongoose';

var ChatRoomSchema = new mongoose.Schema(
  {
    postId: { type: mongoose.Types.ObjectId, ref: 'AdsPost' },
    buyerId: { type: mongoose.Types.ObjectId, ref: 'User' },
    sellerId: { type: mongoose.Types.ObjectId, ref: 'User' },
    blockBy: { type: mongoose.Types.ObjectId, ref: 'User' },
    isBlock: { type: Boolean, default: false },
    deleteUid: [{ type: mongoose.Types.ObjectId, ref: 'User' }],
    addedImport: [{ type: mongoose.Types.ObjectId, ref: 'User' }],
    active: { type: Boolean, default: true }
  },
  { timestamps: true }
);

export default mongoose.model<ChatRoomInterface & mongoose.Document>('ChatRoom', ChatRoomSchema);
