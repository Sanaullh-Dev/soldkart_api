var mongoose = require("mongoose");

var UserSchema = new mongoose.Schema({
    name : { type : String, require: true},
    about : { type : String, require: true, default: ""},
    email : { type : String},
    phone : { type : String},
    country: { type : String, require: true, default: "india"},
    profileImage: { type : String, default: ""},
    userId: { type : String, require: true },
    password : { type : String},
    loginWith : { type : String, require: true},
    isDelete : { type : Boolean, require: true, default: false},
    isActive : { type : Boolean, require: true, default: true},
    status : { type : String, require: true, default: "offline"},
});

UserSchema.virtual("fullName").get(function(){
    return this.firstName + " " + this.lastName;
});

module.exports = mongoose.model("User", UserSchema);