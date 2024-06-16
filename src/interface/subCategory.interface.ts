import { Document, ObjectId } from "mongoose";

export interface SubCategory extends Document {
  name: string;
  imageUrl: string;
  mainCatId: ObjectId;
  isActive: boolean;
}
