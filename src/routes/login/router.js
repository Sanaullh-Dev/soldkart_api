var router = require("express").Router();
const loginController = require("./controller");
const {
  signUpValidation,
  customSignUpValidation,
  loginValidation,
  verifyOTPValidation,
  checkValidUserValidation,
  loginWithPasswordValidation,
} = require("../../middleware/validation/login_validation");

router.post(
  "/loginWithPassword",
  loginWithPasswordValidation,
  loginController.loginWithPassword
);

router.post(
  "/sendOTP",
  loginValidation,
  customSignUpValidation,
  loginController.sendOTP
);

router.post("/verifyOTP", verifyOTPValidation, loginController.verifyOTP);

router.post(
  "/signUp",
  signUpValidation,
  customSignUpValidation,
  loginController.userSignUp
);

router.post("/isRegistered", loginValidation, loginController.isRegistered);

router.post(
  "/checkValidUser",
  checkValidUserValidation,
  loginController.checkValidUser
);

module.exports = router;
