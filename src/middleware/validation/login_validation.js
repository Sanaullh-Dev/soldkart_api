const { body, check } = require("express-validator");
const apiResponse = require("../../helpers/apiResponse");
const { numberOnly, vailEmail } = require("../../utility/rxgExpress");

exports.signUpValidation = [
  check("name", "User Name is Empty").not().isEmpty(),
  check("loginWith", "Login with is Empty").not().isEmpty(),
];

exports.loginValidation = [
  check("loginWith", "Login with is Empty").not().isEmpty(),
];

exports.verifyOTPValidation = [
  check("loginWith", "Login with is Empty").not().isEmpty(),
  check("hash", "Login with is Empty").not().isEmpty(),
  check("phone", "Login with is Empty").not().isEmpty(),
  check("otp", "Login with is Empty").not().isEmpty(),
];

exports.customSignUpValidation = (req, res, next) => {
  const { loginWith, phone, email } = req.body;

  if (loginWith == "phone") {
    if (phone.length != 10 || !numberOnly(phone)) {
      return apiResponse.ErrorResponse(
        res,
        "If you have Login with Phone than phone valid number"
      );
    }
  }

  if (loginWith == "email") {
    if (!vailEmail(email)) {
      return apiResponse.ErrorResponse(
        res,
        "If you have Login with Email than give valid Email address "
      );
    }
  }
  next();
};

exports.checkValidUserValidation = [
  check("loginWith", "LoginWith did not given").not().isEmpty(),
  check("userId", "loginId did not given").not().isEmpty(),
];

exports.loginWithPasswordValidation = [
  check("userId", "loginId did not given").not().isEmpty(),
  check("password", "password did not given").not().isEmpty(),
];
