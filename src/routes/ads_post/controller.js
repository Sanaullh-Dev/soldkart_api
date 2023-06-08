const { validationResult } = require("express-validator");
const UserModel = require("../../models/userModel");
const bcrypt = require("bcrypt");
const apiResponse = require("../../helpers/apiResponse");
const { createOtp } = require("../../services/otp_services");


exports.recentAds = (req, res) => {
  var body = req.body;

  if(!body.uid){
    return apiResponse.validationErrorWithData(res,"user id  not supplied")
  }

};


exports.insertPost = (req, res) => {

  
};


