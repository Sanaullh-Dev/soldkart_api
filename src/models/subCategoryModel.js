var mongoose = require("mongoose");

var SubCategoryModel = new mongoose.Schema({
    _id:mongoose.Schema.Types.ObjectId,
    name : { type : String, require: true},
    imageUrl: { type : String, default: "" },
    mainCatId: { type : mongoose.Types.ObjectId, ref: "Category"},
    isActive: { type : Boolean, default: true}
});


module.exports = mongoose.model("SubCategory", SubCategoryModel);