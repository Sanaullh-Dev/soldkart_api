import { Document, ObjectId } from "mongoose";

export interface ChatsInterface extends Document {
  chatRoomId: ObjectId;
  messageType: string;
  message: string;
  sendBy: ObjectId;
  status: string;
  createdAt? : Date;
  updatedAt? : Date;
}
