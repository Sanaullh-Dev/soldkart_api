"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose = require("mongoose");
var AdsPostSchema = new mongoose.Schema({
    uid: { type: mongoose.Types.ObjectId, ref: 'User' },
    title: { type: String, require: true },
    description: { type: String, require: true },
    imageUrl: { type: Array, default: [] },
    price: { type: Number, require: true },
    location: { type: Object },
    mainCatId: { type: mongoose.Types.ObjectId, ref: "Category" },
    subCatId: { type: mongoose.Types.ObjectId, ref: "SubCategory" },
    brandId: { type: mongoose.Types.ObjectId, ref: "Brand" },
    additionalDetails: { type: Object },
    isActive: { type: Boolean, default: true },
    isSoldOut: { type: Boolean, default: false },
    isDeleted: { type: Boolean, default: false },
    likes: [{ type: mongoose.Types.ObjectId, ref: 'User' }],
    views: [{ type: mongoose.Types.ObjectId, ref: 'User' }],
}, { timestamps: true });
exports.default = mongoose.model("AdsPost", AdsPostSchema);
//# sourceMappingURL=adsPost.schema.js.map