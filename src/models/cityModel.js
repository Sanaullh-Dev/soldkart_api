var mongoose = require("mongoose");

var CityModel = new mongoose.Schema({
    name : { type : String, require: true},
    stateId: { type : mongoose.Types.ObjectId, ref: "State"},
    isActive: { type : Boolean, default: true}
});


module.exports = mongoose.model("City", CityModel);