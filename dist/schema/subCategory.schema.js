"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose = require("mongoose");
var SubCategorySchema = new mongoose.Schema({
    _id: mongoose.Schema.Types.ObjectId,
    name: { type: String, require: true },
    imageUrl: { type: String, default: "" },
    mainCatId: { type: mongoose.Types.ObjectId, ref: "Category" },
    isActive: { type: Boolean, default: true }
}, { timestamps: true });
exports.default = mongoose.model("SubCategory", SubCategorySchema);
//# sourceMappingURL=subCategory.schema.js.map