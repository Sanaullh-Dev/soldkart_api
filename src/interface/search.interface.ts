import { Document, ObjectId } from "mongoose";

export interface SearchInterface extends Document {
  userId: Array<ObjectId>;
  keyword: string;
}
