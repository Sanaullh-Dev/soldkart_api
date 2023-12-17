import { UserInterface } from "../interface/user.interface";
import * as mongoose from "mongoose";

var UserSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    about: { type: String, default: "" },
    address: { type: String, default: "" },
    email: { type: String },
    phone: { type: String },
    isWhatsapp: { type: Boolean, default: false },
    country: { type: String, default: "india" },
    profileImage: { type: String, default: "" },
    userId: { type: String, required: true },
    password: { type: String },
    loginWith: { type: String, required: true },
    isDelete: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
    status: { type: String, default: "offline" },
    lastOnline: { type: String, default: "" },
  },
  { timestamps: true }
);

// UserSchema.virtual("fullName").get(function () {
//   return this.firstName + " " + this.lastName;
// });
export default mongoose.model<UserInterface & mongoose.Document>("User", UserSchema);
