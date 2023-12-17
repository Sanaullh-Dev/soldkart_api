const otpGenerator = require("otp-generator");
import * as CryptoJS from "crypto-js";
import * as dotenv from "dotenv";
const crypto = require('crypto');

dotenv.config();
class LoginServices {

  public otpKey: string = process.env.OTP_KEY;
  
  public createOtp(phone: number, callback: any): any {
    try {
      const otp = otpGenerator.generate(4, {
        digits : true,
        upperCaseAlphabets: false,
        specialChars: false,
        owerCaseAlphabets: false,
        lowerCaseAlphabets : false,
      });
      
      const expires = Date.now() + 5 * 60 * 1000;      
      const data = JSON.stringify({
        phone: phone,
        otp: otp.toString(),
        expired: expires,
      });
      const cipher = crypto.createCipher('aes-256-ctr', this.otpKey);
      let encrypted = cipher.update(data, 'utf-8', 'hex');
      encrypted += cipher.final('hex');
      
      callback({ status : true, otp , hash : encrypted});
      
    } catch (error) {
      callback({ status : false, error});      
    }
  }

  public decryptHash(hash: string): any {
    try {
      const decipher = crypto.createDecipher('aes-256-ctr', this.otpKey);
      let decrypted = decipher.update(hash, 'hex', 'utf-8')
      decrypted += decipher.final('utf-8');
      var decData =  JSON.parse(decrypted);
      return decData;      
    } catch (error) {
      return null;
    }
  }

  public verifyOtp(params: any, callback: any): any {
    try {
      let hash = params.hash.toString();
      const decData = this.decryptHash(hash);
      if(!decData) return callback("request hash is invalid");
      
      if(decData.otp === params.otp) {
        let now = Date.now();
        if (now > parseInt(decData.expired)){
          return callback("OTP Expired");
        }else 
        return callback(null, "Success");
      }
      
      return callback("Invalid OTP");

    } catch (error) {
      return callback("Something Wrong in OTP Verification");
    }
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

export default LoginServices;
