var mongoose = require("mongoose");

var AdsPostModel = new mongoose.Schema({
    _id:mongoose.Schema.Types.ObjectId,
    title : { type : String, require: true },
    describe : { type : String, require: true },
    postImages: { type : Array, default: [] },
    isActive: { type : Boolean, default: true },
    price : { type : Float64Array, require: true },
    location : { type : mongoose.Types.ObjectId, ref: "City" },
    mainCat : { type : mongoose.Types.ObjectId, ref: "Category" },
    subMainCat : { type : mongoose.Types.ObjectId, ref: "SubCategory" },
    uid : { type : mongoose.Types.ObjectId, ref: 'User' }
});


module.exports = mongoose.model("AdsPost", AdsPostModel);