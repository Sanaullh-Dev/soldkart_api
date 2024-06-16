import { Document, ObjectId } from "mongoose";

export interface ChatRoomInterface extends Document {
  postId: ObjectId;
  buyerId: ObjectId;
  sellerId: ObjectId;
  blockBy?: string;
  isBlock: boolean;
  deleteUid: Array<string>;
  addedImport?: Array<ObjectId>;
  active: boolean;
}
export interface ChatRoomInterfaceDoc extends ChatRoomInterface, Document {   
}
