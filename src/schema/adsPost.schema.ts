import { AdsPost } from "../interface/adsPost.interface";
import * as mongoose from "mongoose";


var AdsPostSchema = new mongoose.Schema({
    _id:mongoose.Schema.Types.ObjectId,
    uid : { type : mongoose.Types.ObjectId, ref: 'User'},
    title : { type : String, require: true },
    description : { type : String, require: true },
    postImages: { type : Array, default: [] },
    price : { type : Float64Array, require: true },
    location : { type : mongoose.Types.ObjectId, ref: "Location" },
    mainCat : { type : mongoose.Types.ObjectId, ref: "Category" },
    subMainCat : { type : mongoose.Types.ObjectId, ref: "SubCategory" },
    brandId : { type : mongoose.Types.ObjectId, ref: "Brand" },
    additional: { type: Object },
    isActive: { type : Boolean, default: true }
});

export default mongoose.model<AdsPost & mongoose.Document>("AdsPost", AdsPostSchema);