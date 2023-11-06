"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const otpGenerator = require("otp-generator");
const CryptoJS = require("crypto-js");
const dotenv = require("dotenv");
dotenv.config();
class LoginServices {
    constructor() {
        this.otpKey = process.env.OTP_KEY;
        //   public sendOTP(phone: number, OTP: number, callback: any) : any {
        //     var req = unirest("POST", "https://www.fast2sms.com/dev/bulkV2");
        //     req.headers({
        //       authorization: "YOUR_API_KEY",
        //     });
        //     req.form({
        //       message: `<#> Dear Customer, Use Code ${OTP} to login to your Soldkart account. Never share OTP to any one. ${params.app_signature}`,
        //       language: "english",
        //       route: "q",
        //       numbers: `${phone}`,
        //     });
        //     req.end(function (res) {
        //       if (res.error) {
        //         return callback(err, null);
        //       } else {
        //         console.log(res.body);
        //         return callback(null, "Success");
        //       }
        //     });
        // }
    }
    createOtp(phone, callback) {
        try {
            const otp = otpGenerator.generate(4, {
                digits: true,
                upperCaseAlphabets: false,
                specialChars: false,
                owerCaseAlphabets: false,
                lowerCaseAlphabets: false,
            });
            const expires = Date.now() + 5 * 60 * 1000;
            const data = JSON.stringify({
                phone: phone,
                otp: otp,
                expired: expires,
            });
            const hash = CryptoJS.AES.encrypt(data, this.otpKey).toString();
            callback({ status: true, otp, hash });
        }
        catch (error) {
            callback({ status: false, error });
        }
    }
    verifyOtp(params, callback) {
        try {
            // console.log(params);
            let hash = params.hash;
            var bytes = CryptoJS.AES.decrypt(hash, this.otpKey);
            var decData = JSON.parse(bytes.toString(CryptoJS.enc.Utf8));
            const { phone, otp, expires } = decData;
            let now = Date.now();
            if (now > parseInt(expires))
                return callback("OTP Expired");
            const data = { phone: phone, otp: otp, expired: expires };
            const newHash = CryptoJS.AES.encrypt(JSON.stringify(data), this.otpKey).toString();
            if (newHash == hash) {
                return callback(null, "Success");
            }
            return callback("Invalid OTP");
        }
        catch (error) { }
    }
}
exports.default = LoginServices;
//# sourceMappingURL=login.services.js.map