import { User } from "../interface/user.interface";
import * as mongoose from "mongoose";

var UserSchema = new mongoose.Schema(
  {
    _id: mongoose.Schema.Types.ObjectId,
    name: { type: String, require: true },
    about: { type: String, require: true, default: "" },
    address: { type: String, require: true, default: "" },
    email: { type: String },
    phone: { type: String },
    isWhatsapp: { type: Boolean, default: false },
    country: { type: String, require: true, default: "india" },
    profileImage: { type: String, default: "" },
    userId: { type: String, require: true },
    password: { type: String },
    loginWith: { type: String, require: true },
    isDelete: { type: Boolean, require: true, default: false },
    isActive: { type: Boolean, require: true, default: true },
    status: { type: String, require: true, default: "offline" },
    lastOnline: { type: String, require: true, default: "" },
  },
  { timestamps: true }
);

// UserSchema.virtual("fullName").get(function () {
//   return this.firstName + " " + this.lastName;
// });
export default mongoose.model<User & mongoose.Document>("User", UserSchema);
