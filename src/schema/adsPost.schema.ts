import { AdsPost } from "../interface/adsPost.interface";
import * as mongoose from "mongoose";


var AdsPostSchema = new mongoose.Schema({
    uid : { type : mongoose.Types.ObjectId, ref: 'User'},
    title : { type : String, require: true },
    description : { type : String, require: true },
    imageUrl: { type : Array, default: [] },
    price : { type : Number, require: true },
    location : { type : Object },
    mainCat : { type : mongoose.Types.ObjectId, ref: "Category" },
    subMainCat : { type : mongoose.Types.ObjectId, ref: "SubCategory" },
    brandId : { type : mongoose.Types.ObjectId, ref: "Brand" },
    additionalDetails: { type: Object },
    isActive: { type : Boolean, default: true }
},{ timestamps: true });

export default mongoose.model<AdsPost & mongoose.Document>("AdsPost", AdsPostSchema);