"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
Object.defineProperty(exports, "__esModule", { value: true });
const { validationResult } = require("express-validator");
const bcrypt = require("bcrypt");
// services import
const response_service_1 = require("../../services/response.service");
const login_services_1 = require("./login.services");
const userAuth_service_1 = require("../../services/userAuth.service");
const sms_service_1 = require("../../services/sms.service");
//Schema import
const user_schema_1 = require("../../schema/user.schema");
class LoginController {
    constructor() {
        this.apiRes = new response_service_1.default();
        this.otpServices = new login_services_1.default();
        this.smsServices = new sms_service_1.default();
        this.userAuth = new userAuth_service_1.default();
        // for User Register
        this.userSignUp = (req, res, next) => __awaiter(this, void 0, void 0, function* () {
            try {
                const error = validationResult(req);
                if (!error.isEmpty()) {
                    return this.apiRes.validationErrorRes(res, error.array());
                }
                const { loginWith, phone, email, password, name } = req.body;
                const loginId = loginWith === "phone" ? phone : email;
                bcrypt.hash(password, 10, function (err, hash) {
                    var user = new user_schema_1.default({
                        userId: loginId,
                        name: name,
                        phone: phone !== null && phone !== void 0 ? phone : null,
                        email: email !== null && email !== void 0 ? email : null,
                        password: hash,
                        loginWith: loginWith,
                    });
                    user.save().then((result) => {
                        var token = this.userAuth.createToken({
                            userId: result.userId,
                            loginWith: result.loginWith,
                        });
                        return this.apiRes.successResData(res, "New user register successfully", { user: result, token: token });
                    });
                });
            }
            catch (error) {
                this.apiRes.errorResponse(res, "Something Wrong in Sign Up");
            }
        });
        // for User Register With google Account
        this.userSignUpWithGoogle = (req, res) => __awaiter(this, void 0, void 0, function* () {
            try {
                const error = validationResult(req);
                if (!error.isEmpty()) {
                    return this.apiRes.validationErrorRes(res, error.array());
                }
                const { loginWith, phone, email, name, profileImage } = req.body;
                var user = new user_schema_1.default({
                    userId: email,
                    name: name,
                    phone: phone !== null && phone !== void 0 ? phone : null,
                    email: email,
                    profileImage: profileImage,
                    loginWith: loginWith,
                });
                user.save().then((result) => {
                    var token = this.userAuth.createToken({
                        userId: result.userId,
                        loginWith: result.loginWith,
                    });
                    return this.apiRes.successResData(res, "New user register successfully", { user: result, token: token });
                });
            }
            catch (error) {
                this.apiRes.errorResponse(res, "Something Wrong in Sign Up");
            }
        });
        this.sendOTP = (req, res, next) => {
            const error = validationResult(req);
            if (!error.isEmpty()) {
                return this.apiRes.validationErrorRes(res, error.array());
            }
            const { loginWith, phone, email, password, name } = req.body;
            if (loginWith === "phone") {
                this.otpServices.createOtp(phone, (callback) => __awaiter(this, void 0, void 0, function* () {
                    console.log("🚀 ~ file: login.controller.ts:119 ~ LoginController ~ callback:", callback);
                    if (callback.status) {
                        const smsRes = yield this.smsServices.sendOtpSMS(callback.otp, phone);
                        console.log("🚀 ~ file: login.controller.ts:124 ~ LoginController ~ smsRes:", smsRes);
                        return this.apiRes.successResData(res, "Success Sent OTP", { hash: callback.hash });
                    }
                    else {
                        return next(callback.error);
                    }
                }));
            }
            else {
                // TODO : here code for send OTP on email address
            }
        };
        this.verifyOTP = (req, res, next) => {
            const error = validationResult(req);
            if (!error.isEmpty()) {
                return this.apiRes.validationErrorRes(res, error.array());
            }
            this.otpServices.verifyOtp(req.body, (error, result) => {
                if (error) {
                    return this.apiRes.unauthorizedRes(res, error);
                }
                else {
                    return this.apiRes.successRes(res, "OTP verify");
                }
            });
        };
        this.isRegistered = (req, res) => {
            const error = validationResult(req);
            if (!error.isEmpty()) {
                return this.apiRes.validationErrorRes(res, error.array());
            }
            const { loginWith, email, phone } = req.body;
            var ck = [];
            if (loginWith == "phone") {
                ck = [{ phone: phone }];
            }
            else if (loginWith == "email" || loginWith == "google") {
                ck = [{ email: email }];
            }
            user_schema_1.default.findOne({ $or: ck }).then((userData) => {
                if (userData) {
                    if (userData.loginWith === "google") {
                        var token = this.userAuth.createToken({
                            userId: userData.userId,
                            loginWith: userData.loginWith,
                        });
                        return this.apiRes.successResData(res, "Login Successfully", { token: token, user: userData });
                    }
                    this.apiRes.successResData(res, "User is already signup", { userId: userData.userId });
                }
                else {
                    this.apiRes.successResData(res, "User not found", {
                        userId: "new",
                    });
                }
            });
        };
        this.loginWithPassword = (req, res) => {
            const error = validationResult(req);
            if (!error.isEmpty()) {
                return this.apiRes.validationErrorRes(res, error.array());
            }
            const { userId, password } = req.body;
            user_schema_1.default.findOne({ userId: userId }).then((data) => {
                if (data) {
                    if (data.loginWith == "google" || data.loginWith == "facebook") {
                        return this.apiRes.successResData(res, "Login Successfully", { user: data });
                    }
                    else {
                        bcrypt.compare(password, data.password, (err, result) => {
                            if (err) {
                                return this.apiRes.unauthorizedRes(res, "Hash compare error");
                            }
                            else if (result == true) {
                                var token = this.userAuth.createToken({
                                    userId: userId,
                                    loginWith: data.loginWith,
                                });
                                return this.apiRes.successResData(res, "Login Successfully", { token: token, user: data });
                            }
                            else {
                                return this.apiRes.unauthorizedRes(res, "Invalid password");
                            }
                        });
                    }
                }
                else {
                    this.apiRes.notFoundRes(res, "User not found");
                }
            });
        };
        this.checkValidUser = (req, res) => {
            const error = validationResult(req);
            if (!error.isEmpty()) {
                return this.apiRes.validationErrorRes(res, error.array());
            }
            const { userId, loginWith, password } = req.body;
            if (loginWith == "phone") {
                user_schema_1.default.find({
                    loginWith: loginWith,
                    phone: userId,
                    userId: userId,
                    password: password,
                }).then((data) => {
                    if (data.length > 0) {
                        this.apiRes.successResData(res, "Valid User", data);
                    }
                    else {
                        this.apiRes.unauthorizedRes(res, "Invalid user Credentials");
                    }
                });
            }
            if (loginWith === "google") {
                // TODO : check vaild for google account
            }
        };
        // public checkValidUser = (req: Request, res: Response) => {
        //   const error = validationResult(req);
        //   if (!error.isEmpty()) {
        //     return this.apiRes.validationErrorRes(res, error.array());
        //   }
        //   const { userId, loginWith, password } = req.body;
        //   if (loginWith == "phone") {
        //     User
        //       .find({
        //         loginWith: loginWith,
        //         phone: userId,
        //         userId: userId,
        //         password: password,
        //       })
        //       .then((data) => {
        //         if (data.length > 0) {
        //           this.apiRes.successResData(res, "Valid User", data);
        //         } else {
        //           this.apiRes.unauthorizedRes(res, "Invalid user Credentials");
        //         }
        //       });
        //   }
        // };
    }
}
exports.default = LoginController;
//# sourceMappingURL=login.controller.js.map