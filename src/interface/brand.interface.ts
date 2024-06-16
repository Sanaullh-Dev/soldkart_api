import { ObjectId, Document } from "mongoose";

export interface Brand extends Document {
  name: string;
  mainCatId: ObjectId;
  imageUrl: string;
  isActive: boolean;
}
