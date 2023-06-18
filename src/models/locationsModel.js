var mongoose = require("mongoose");

var LocationsModel = new mongoose.Schema({
    _id: mongoose.Schema.Types.ObjectId,
    name : { type : String, require: true},
    locationsModel: [{ type: String }],
    cities: [{ type: String }],
});


module.exports = mongoose.model("locations", LocationsModel);