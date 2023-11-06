"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose = require("mongoose");
var BrandBrandSchema = new mongoose.Schema({
    _id: mongoose.Schema.Types.ObjectId,
    name: { type: String, require: true },
    mainCatId: { type: mongoose.Types.ObjectId, ref: "Category" },
    isActive: { type: Boolean, default: true }
}, { timestamps: true });
exports.default = mongoose.model("Brand", BrandBrandSchema);
//# sourceMappingURL=brand.schema.js.map