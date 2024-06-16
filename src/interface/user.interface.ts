import { Document, ObjectId } from "mongoose";

export interface UserInterface extends Document {
  name: string;
  about: string;
  address: string;
  email: string;
  phone: string;
  isWhatsapp: boolean;
  country: string;
  profileImage: string;
  userId: ObjectId;
  password: string;
  loginWith: string;
  isDelete: boolean;
  isActive: boolean;
  status: string;
  lastOnline: Date;
}
