const otpGenerator = require("otp-generator");
// const { crypto } = require("crypto");
import * as CryptoJS from "crypto-js";
const otp_key = process.env.OTP_KEY;
import { NextFunction, Request, Response } from "express";

// for SMS

class OTPServices {
  public createOtp(phone: number, next: any): any {
    const otp = otpGenerator.generate(4, {
      upperCaseAlphabets: false,
      specialChars: false,
      lowerCaseAlphabets: false,
    });

    const expires = Date.now() + 5 * 60 * 1000;

    const data = {
      phone: phone,
      otp: otp,
      expired: expires,
    };

    const hash = CryptoJS.AES.encrypt(JSON.stringify(data), otp_key).toString();
    console.log(`Your OTP is ${otp} and phone ${phone}`);
    next(null, null, hash);

    // sendOTP(params, otp, (err, res) => {
    //   if (err) {
    //     return next(error, null, null);
    //   } else {
    //     console.log("Success OTP");
    //     return next(null, res, fulHash);
    //   }
    // });
  }

  public verifyOtp(params: any, callback: any): any {
    try {
      // console.log(params);
      let hash = params.hash;
      var bytes = CryptoJS.AES.decrypt(hash, otp_key);
      var decData = JSON.parse(bytes.toString(CryptoJS.enc.Utf8));

      const { phone, otp, expires } = decData;

      let now = Date.now();
      if (now > parseInt(expires)) return callback("OTP Expired");

      const data = { phone: phone, otp: otp, expired: expires };

      const newHash = CryptoJS.AES.encrypt(
        JSON.stringify(data),
        otp_key
      ).toString();

      if (newHash == hash) {
        return callback(null, "Success");
      }

      return callback("Invalid OTP");
    } catch (error) {}
  }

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

export default OTPServices;
