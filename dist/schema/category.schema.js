"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose = require("mongoose");
var CategorySchema = new mongoose.Schema({
    _id: mongoose.Schema.Types.ObjectId,
    name: { type: String, require: true },
    imageUrl: { type: String, default: "" },
    isActive: { type: Boolean, default: true },
    orderNo: { type: Number, require: true },
}, { timestamps: true });
exports.default = mongoose.model("Category", CategorySchema);
//# sourceMappingURL=category.schema.js.map