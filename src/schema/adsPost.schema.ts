import { AdsPostInterface } from "../interface/adsPost.interface";
import { AutoIncrementID } from "@typegoose/auto-increment";
import * as mongoose from "mongoose";

var AdsPostSchema = new mongoose.Schema({
    uid : { type : mongoose.Types.ObjectId, ref: 'User'},
    postId : Number,
    title : { type : String, required: true },
    description : { type : String, required: true },
    imageUrl: { type : Array, default: [] },
    price : { type : Number, required: true },
    location : { type : Object },
    mainCatId : { type : mongoose.Types.ObjectId, ref: "Category" },
    subCatId : { type : mongoose.Types.ObjectId, ref: "SubCategory" },
    brandId : { type : mongoose.Types.ObjectId, ref: "Brand" },
    additionalDetails: { type: Object },
    isActive: { type : Boolean, default: true },
    isSoldOut : { type : Boolean, default: false },
    isDeleted : { type : Boolean, default: false },
    likes: [ { type : mongoose.Types.ObjectId, ref: 'User'} ],
    views: [ { type : mongoose.Types.ObjectId, ref: 'User'} ],
}, { timestamps: true });

AdsPostSchema.plugin(AutoIncrementID, { field: "postId", startAt : 1 });

export default mongoose.model<AdsPostInterface & mongoose.Document>("AdsPost", AdsPostSchema);