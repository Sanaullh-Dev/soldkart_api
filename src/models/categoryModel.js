var mongoose = require("mongoose");

var CategoryModel = new mongoose.Schema({
    _id:mongoose.Schema.Types.ObjectId,
    name : { type : String, require: true},
    imageUrl: { type : String, default: "" },
    isActive: { type : Boolean, default: true}
});


module.exports = mongoose.model("Category", CategoryModel);