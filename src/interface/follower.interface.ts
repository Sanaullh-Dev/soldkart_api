import { Document, ObjectId } from "mongoose";

export interface FollowerInterface extends Document {
  userId: ObjectId;
  followerUId: ObjectId;
}
