import { NextFunction, Request, Response } from "express";
import ResponseService from "../../services/responseService";
import User from "../../schema/user.schema";
import OTPServices from "./login.services";
import UserAuth from "../../services/userAuth.service";
const { validationResult } = require("express-validator");
import * as bcrypt from "bcrypt";

class LoginController {
  public apiResponse = new ResponseService();
  public otpServices = new OTPServices();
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
        return this.apiResponse.validationErrorResponse(res, error.array());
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
          return this.apiResponse.successResponseWithData(
            res,
            "New user register successfully",
            { user: result, token: token }
          );
        });
      });
    } catch (error) {
      this.apiResponse.errorResponse(res, "Something Wrong in Sign Up");
    }
  };

  public sendOTP = (req: Request, res: Response, next: NextFunction) => {
    console.log("🚀 ~ file: login.controller.ts:58 ~ LoginController ~ req:", req)
    const error = validationResult(req);

    if (!error.isEmpty()) {
      return this.apiResponse.validationErrorResponse(res, error.array());
    }

    const { loginWith, phone, email, password, name } = req.body;

    if (loginWith === "phone") {
      this.otpServices.createOtp(
        req.body,
        (error: any, result: any, hashCode: any) => {
          if (error) {
            return next(error);
          } else {
            // for testing purpose without otp send
            return this.apiResponse.successResponseWithData(
              res,
              "Success Sent OTP",
              {
                hash: hashCode,
              }
            );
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
      return this.apiResponse.validationErrorResponse(res, error.array());
    }
    this.otpServices.verifyOtp(req.body, (error: any, result: any) => {
      if (error) {
        return this.apiResponse.unauthorizedResponse(res, error);
      } else {
        return this.apiResponse.successResponse(res, "OTP verify");
      }
    });
  };

  public isRegistered = (req: Request, res: Response) => {
    const error = validationResult(req);

    if (!error.isEmpty()) {
      return this.apiResponse.validationErrorResponse(res, error.array());
    }
    const { loginWith, email, phone } = req.body;
    var ck: any = [];
    if (loginWith == "phone") {
      ck = [{ phone: phone }];
    } else if (loginWith == "email") {
      ck = [{ email: email }];
    }
    
    User.find({ $or: ck }).then((data: any) => {
      if (data.length > 0) {
        this.apiResponse.successResponseWithData(
          res,
          "User is already signup",
          {
            userId: data[0].userId,
          }
        );
      } else {
        this.apiResponse.successResponseWithData(res, "User not found", {
          userId: "new",
        });
      }
    });
    
  };

  public loginWithPassword = (req: Request, res: Response) => {
    const error = validationResult(req);

    if (!error.isEmpty()) {
      return this.apiResponse.validationErrorResponse(res, error.array());
    }

    const { userId, password } = req.body;

    User.findOne({ userId: userId }).then((data: any) => {
      if (data) {
        if (data.loginWith == "google" || data.loginWith == "facebook") {
          return this.apiResponse.successResponseWithData(
            res,
            "Login Successfully",
            {
              user: data,
            }
          );
        } else {
          bcrypt.compare(password, data.password, (err: any, result: any) => {
            if (err) {
              return this.apiResponse.unauthorizedResponse(
                res,
                "Hash compare error"
              );
            } else if (result == true) {
              var token = this.userAuth.createToken({
                userId: userId,
                loginWith: data.loginWith,
              });
              return this.apiResponse.successResponseWithData(
                res,
                "Login Successfully",
                { token: token, user: data }
              );
            } else {
              return this.apiResponse.unauthorizedResponse(
                res,
                "Invalid password"
              );
            }
          });
        }
      } else {
        this.apiResponse.notFoundResponse(res, "User not found");
      }
    });
  };

  public checkValidUser = (req: Request, res: Response) => {
    const error = validationResult(req);

    if (!error.isEmpty()) {
      return this.apiResponse.validationErrorResponse(res, error.array());
    }

    const { userId, loginWith, password } = req.body;

    if (loginWith == "phone") {
      User.find({
        loginWith: loginWith,
        phone: userId,
        userId: userId,
        password: password,
      }).then((data: any) => {
        console.log("🚀 ~ file: login.controller.ts:201 ~ LoginController ~ data:", data)
        if (data.length > 0) {
          this.apiResponse.successResponseWithData(res, "Valid User", data);
        } else {
          this.apiResponse.unauthorizedResponse(
            res,
            "Invalid user Credentials"
          );
        }
      });
    }
  };

  // public checkValidUser = (req: Request, res: Response) => {
  //   const error = validationResult(req);

  //   if (!error.isEmpty()) {
  //     return this.apiResponse.validationErrorResponse(res, error.array());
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
  //           this.apiResponse.successResponseWithData(res, "Valid User", data);
  //         } else {
  //           this.apiResponse.unauthorizedResponse(res, "Invalid user Credentials");
  //         }
  //       });
  //   }
  // };
}

export default LoginController;
