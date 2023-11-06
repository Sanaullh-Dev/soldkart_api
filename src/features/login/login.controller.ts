const { validationResult } = require("express-validator");
import * as bcrypt from "bcrypt";
import { NextFunction, Request, Response } from "express";

// services import
import ResponseService from "../../services/response.service";
import OTPServices from "./login.services";
import UserAuth from "../../services/userAuth.service";
import SmsServices from "../../services/sms.service";

//Schema import
import User from "../../schema/user.schema";

// interface import
import { UserInterface } from "../../interface/user.interface";

class LoginController {
  public apiRes = new ResponseService();
  public otpServices = new OTPServices();
  public smsServices = new SmsServices();
  public userAuth = new UserAuth();
  
  // for User Register
  public userSignUp = async (
    req: Request,
    res: Response,
    next: NextFunction
  ) => {
    try {
      const error = validationResult(req);

      if (!error.isEmpty()) {
        return this.apiRes.validationErrorRes(res, error.array());
      }

      const { loginWith, phone, email, password, name } = req.body;
      const loginId = loginWith === "phone" ? phone : email;

      bcrypt.hash(password, 10, function (err: any, hash: any) {
        var user = new User({
          userId: loginId,
          name: name,
          phone: phone ?? null,
          email: email ?? null,
          password: hash,
          loginWith: loginWith,
        });

        user.save().then((result: any) => {
          var token = this.userAuth.createToken({
            userId: result.userId,
            loginWith: result.loginWith,
          });
          return this.apiRes.successResData(
            res,
            "New user register successfully",
            { user: result, token: token }
          );
        });
      });
    } catch (error) {
      this.apiRes.errorResponse(res, "Something Wrong in Sign Up");
    }
  };

   // for User Register With google Account
   public userSignUpWithGoogle = async (
    req: Request,
    res: Response
  ) => {
    try {
      const error = validationResult(req);

      if (!error.isEmpty()) {
        return this.apiRes.validationErrorRes(res, error.array());
      }

      const { loginWith, phone, email, name, profileImage } = req.body;
      
      var user = new User({
        userId: email,
        name: name,
        phone: phone ?? null,
        email: email,
        profileImage : profileImage,
        loginWith: loginWith,
      });

      user.save().then((result: any) => {
        var token = this.userAuth.createToken({
          userId: result.userId,
          loginWith: result.loginWith,
        });
        return this.apiRes.successResData(
          res,
          "New user register successfully",
          { user: result, token: token }
        );
      });
    } catch (error) {
      this.apiRes.errorResponse(res, "Something Wrong in Sign Up");
    }
  };

  public sendOTP = (req: Request, res: Response, next: NextFunction) => {
    const error = validationResult(req);
    if (!error.isEmpty()) {
      return this.apiRes.validationErrorRes(res, error.array());    }

    const { loginWith, phone, email, password, name } = req.body;

    if (loginWith === "phone") {
      this.otpServices.createOtp(phone, async (callback: any) => {
          console.log("🚀 ~ file: login.controller.ts:119 ~ LoginController ~ callback:", callback)
          if (callback.status) {
            const smsRes = await this.smsServices.sendOtpSMS(callback.otp, phone);            
            console.log("🚀 ~ file: login.controller.ts:124 ~ LoginController ~ smsRes:", smsRes)
            return this.apiRes.successResData(
              res, "Success Sent OTP", { hash : callback.hash }
            );            
          } else {
            return next(callback.error);            
          }
        }
      );
    } else {
      // TODO : here code for send OTP on email address
    }
  };

  public verifyOTP = (req: Request, res: Response, next: NextFunction) => {
    const error = validationResult(req);

    if (!error.isEmpty()) {
      return this.apiRes.validationErrorRes(res, error.array());
    }
    this.otpServices.verifyOtp(req.body, (error: any, result: any) => {
      if (error) {
        return this.apiRes.unauthorizedRes(res, error);
      } else {
        return this.apiRes.successRes(res, "OTP verify");
      }
    });
  };

  public isRegistered = (req: Request, res: Response) => {
    const error = validationResult(req);

    if (!error.isEmpty()) {
      return this.apiRes.validationErrorRes(res, error.array());
    }
    const { loginWith, email, phone } = req.body;
    var ck: any = [];
    if (loginWith == "phone") {
      ck = [{ phone: phone }];
    } else if (loginWith == "email" || loginWith == "google") {
      ck = [{ email: email }];
    }
    
    User.findOne({ $or: ck }).then((userData: UserInterface) => {
      if(userData){
        if (userData.loginWith === "google") {       
          var token = this.userAuth.createToken({
            userId: userData.userId,
            loginWith: userData.loginWith,
          });
          return this.apiRes.successResData(
            res,
            "Login Successfully",
            { token: token, user: userData }
          );
        }
        this.apiRes.successResData(
          res, "User is already signup", { userId: userData.userId}
        );

      } else {
        this.apiRes.successResData(res, "User not found", {
          userId: "new",
        });
      }
    });
    
  };

  public loginWithPassword = (req: Request, res: Response) => {
    const error = validationResult(req);

    if (!error.isEmpty()) {
      return this.apiRes.validationErrorRes(res, error.array());
    }

    const { userId, password } = req.body;

    User.findOne({ userId: userId }).then((data: any) => {
      if (data) {
        if (data.loginWith == "google" || data.loginWith == "facebook") {
          return this.apiRes.successResData(
            res, "Login Successfully", { user: data } 
          );
        } else {
          bcrypt.compare(password, data.password, (err: any, result: any) => {
            if (err) {
              return this.apiRes.unauthorizedRes(
                res,
                "Hash compare error"
              );
            } else if (result == true) {
              var token = this.userAuth.createToken({
                userId: userId,
                loginWith: data.loginWith,
              });
              return this.apiRes.successResData(
                res,
                "Login Successfully",
                { token: token, user: data }
              );
            } else {
              return this.apiRes.unauthorizedRes(
                res,
                "Invalid password"
              );
            }
          });
        }
      } else {
        this.apiRes.notFoundRes(res, "User not found");
      }
    });
  };

  public checkValidUser = (req: Request, res: Response) => {
    const error = validationResult(req);

    if (!error.isEmpty()) {
      return this.apiRes.validationErrorRes(res, error.array());
    }

    const { userId, loginWith, password } = req.body;

    if (loginWith == "phone") {
      User.find({
        loginWith: loginWith,
        phone: userId,
        userId: userId,
        password: password,
      }).then((data: any) => {
        if (data.length > 0) {
          this.apiRes.successResData(res, "Valid User", data);
        } else {
          this.apiRes.unauthorizedRes(
            res,
            "Invalid user Credentials"
          );
        }
      });
    }
    if(loginWith === "google"){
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

export default LoginController;
