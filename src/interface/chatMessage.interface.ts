import { Document, Types } from 'mongoose';

export interface ChatMessage {
  chatroomId : Types.ObjectId;
  message: string;
  messageType: string;
  postId: Types.ObjectId;
  buyerId: Types.ObjectId;
  sellerId: Types.ObjectId;
}

export interface ChatMessageDoc extends Document {
  chatroomId : Types.ObjectId;
  message: string;
  messageType: string;
  postId: Types.ObjectId;
  buyerId: Types.ObjectId;
  sellerId: Types.ObjectId;
}
