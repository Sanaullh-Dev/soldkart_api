import { UserInterface } from "../interface/user.interface";
import * as mongoose from "mongoose";

var UserSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    about: { type: String, required: true, default: "" },
    address: { type: String, required: true, default: "" },
    email: { type: String },
    phone: { type: String },
    isWhatsapp: { type: Boolean, default: false },
    country: { type: String, required: true, default: "india" },
    profileImage: { type: String, default: "" },
    userId: { type: String, required: true },
    password: { type: String },
    loginWith: { type: String, required: true },
    isDelete: { type: Boolean, required: true, default: false },
    isActive: { type: Boolean, required: true, default: true },
    status: { type: String, required: true, default: "offline" },
    lastOnline: { type: String, required: true, default: "" },
  },
  { timestamps: true }
);

// UserSchema.virtual("fullName").get(function () {
//   return this.firstName + " " + this.lastName;
// });
export default mongoose.model<UserInterface & mongoose.Document>("User", UserSchema);
