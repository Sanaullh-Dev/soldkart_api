"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose = require("mongoose");
var UserSchema = new mongoose.Schema({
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
}, { timestamps: true });
// UserSchema.virtual("fullName").get(function () {
//   return this.firstName + " " + this.lastName;
// });
exports.default = mongoose.model("User", UserSchema);
//# sourceMappingURL=user.schema.js.map