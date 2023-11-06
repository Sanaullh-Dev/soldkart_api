"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const { check } = require("express-validator");
const response_service_1 = require("../../services/response.service");
const rxgExpress_utils_1 = require("../../utils/rxgExpress.utils");
const rxgExpress = new rxgExpress_utils_1.default();
class LoginValidator {
    constructor() {
        this.rxgExpress = new rxgExpress_utils_1.default();
        this.apiResponse = new response_service_1.default();
        this.signUpValidation = [
            check("name", "User Name is Empty").not().isEmpty(),
            check("loginWith", "Login with is Empty").not().isEmpty(),
        ];
        this.loginValidation = [
            check("loginWith", "Login with is Empty").not().isEmpty(),
            check("phone").custom((value, { req }) => {
                if (req.body.loginWith === "phone" && !value) {
                    throw new Error("Phone is required when logging in with phone.");
                }
                if (value && value.length > 10) {
                    throw new Error("Phone number must be at most 10 digits.");
                }
                return true;
            }),
            check("email").custom((value, { req }) => {
                if ((req.body.loginWith === "email" || req.body.loginWith === "google") && !value) {
                    throw new Error("Email address is required when logging in with Email.");
                }
                if (value && !rxgExpress.vailEmail(value)) {
                    throw new Error("Invalid email address email given");
                }
                return true;
            }),
        ];
        this.verifyOTPValidation = [
            check("loginWith", "Login with is Empty").not().isEmpty(),
            check("hash", "Login with is Empty").not().isEmpty(),
            check("phone", "Login with is Empty").not().isEmpty(),
            check("otp", "Login with is Empty").not().isEmpty(),
        ];
        this.customSignUpValidation = (req, res, next) => {
            const { loginWith, phone, email } = req.body;
            const phoneStr = phone.toString();
            if (loginWith == "phone") {
                if (phoneStr.length != 10 || !this.rxgExpress.numberOnly(phoneStr)) {
                    return this.apiResponse.errorResponse(res, "If you have Login with Phone than phone valid number");
                }
            }
            if (loginWith == "email" || loginWith == "google") {
                if (!this.rxgExpress.vailEmail(email)) {
                    return this.apiResponse.errorResponse(res, "If you have Login with Email than give valid Email address ");
                }
            }
            next();
        };
        this.checkValidUserValidation = [
            check("loginWith", "LoginWith did not given").not().isEmpty(),
            check("userId", "loginId did not given").not().isEmpty(),
        ];
        this.loginWithPasswordValidation = [
            check("userId", "loginId did not given").not().isEmpty(),
            check("password", "password did not given").not().isEmpty(),
        ];
    }
}
exports.default = LoginValidator;
//# sourceMappingURL=login.validator.js.map