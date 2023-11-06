"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express = require("express");
const login_controller_1 = require("./login.controller");
const login_validator_1 = require("./login.validator");
class LoginRoute {
    constructor() {
        this.controller = new login_controller_1.default();
        this.validator = new login_validator_1.default();
        this.router = express();
        this.initializeRoutes();
    }
    initializeRoutes() {
        this.router.post("/loginWithPassword", this.validator.loginWithPasswordValidation, this.controller.loginWithPassword);
        this.router.post("/sendOTP", 
        // this.validator.loginValidation,
        this.validator.customSignUpValidation, this.controller.sendOTP);
        this.router.post("/verifyOTP", this.validator.verifyOTPValidation, this.controller.verifyOTP);
        this.router.post("/signUp", this.validator.signUpValidation, this.validator.customSignUpValidation, this.controller.userSignUp);
        this.router.post("/signUpWithGoogle", this.validator.signUpValidation, this.validator.customSignUpValidation, this.controller.userSignUpWithGoogle);
        this.router.post("/isRegistered", this.validator.loginValidation, this.controller.isRegistered);
        this.router.post("/checkValidUser", this.validator.checkValidUserValidation, this.controller.checkValidUser);
    }
}
exports.default = new LoginRoute().router;
//# sourceMappingURL=login.router.js.map