import { Document, Types } from "mongoose";

export interface AdsPostInterface extends Document {
  postId: number;
  uid: Types.ObjectId;
  title: string;
  description: string;
  imageUrl?: [];
  price: number;
  location: {};
  mainCatId: Types.ObjectId;
  subCatId: Types.ObjectId;
  brandId?: Types.ObjectId;
  additionalDetails: {};
  isActive: Boolean;
  isSoldOut: Boolean;
  isDeleted: Boolean;
  likes: [{ uid: Types.ObjectId }];
  views: [{ uid: Types.ObjectId }];
}
