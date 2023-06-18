var mongoose = require("mongoose");

var BrandNameModel = new mongoose.Schema({
    _id:mongoose.Schema.Types.ObjectId,
    name : { type : String, require: true},
    mainCatId: { type : mongoose.Types.ObjectId, ref: "Category"},
    isActive: { type : Boolean, default: true}
});


module.exports = mongoose.model("brand", BrandNameModel);