import { validationResult } from 'express-validator';
const bcrypt = require('bcrypt');
import { NextFunction, Request, Response } from 'express';

import OTPServices from './login.services';
import UserAuthMiddleware from '../../middleware/userAuth.middleware';
import SmsServices from '../../services/sms.service';
import User from '../../schema/user.schema';
import { UserInterface } from '../../interface/user.interface';
import ResponseService from '../../services/response.service';
import mongoose from 'mongoose';

class LoginController {
  public apiRes = new ResponseService();
  public otpServices = new OTPServices();
  public smsServices = new SmsServices();
  public userAuth = new UserAuthMiddleware();

  // for User Register
  public userSignUp = async (req: Request, res: Response) => {
    try {
      const error = validationResult(req);

      if (!error.isEmpty()) {
        return this.apiRes.validationErrorRes(res, error.array());
      }

      const { loginWith, phone, email, password, name, id } = req.body;
      const loginId = loginWith === 'phone' ? phone : email;

      const hashPass = await bcrypt.hash(password, 10);
      let userData = null;

      if(id) {
        userData = await User.findByIdAndUpdate(id, { password : hashPass });
        if (!userData) return this.apiRes.errorResponse(res, 'User not found');
      }else {
        var user = new User({
          userId: loginId,
          name: name,
          phone: phone ?? null,
          email: email ?? null,
          password: hashPass,
          loginWith: loginWith
        });
  
        userData = await user.save();
  
        if (!userData) return this.apiRes.errorResponse(res, 'Something Wrong in Sign Up');
      }      

      const token = this.userAuth.createToken(userData!);

      return this.apiRes.successResData(res, 'New user register successfully', {
        user: userData,
        token
      });
    } catch (error) {
      this.apiRes.errorResponse(res, 'Something Wrong in Sign Up');
    }
  };

  // for User Register With google Account
  public userSignUpWithGoogle = async (req: Request, res: Response) => {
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
        profileImage: profileImage,
        loginWith: loginWith
      });

      const userData = await user.save();
      const token = this.userAuth.createToken(userData);

      return this.apiRes.successResData(res, 'New user register successfully', {
        user: userData,
        token: token
      });
    } catch (error) {
      this.apiRes.errorResponse(res, 'Something Wrong in Sign Up');
    }
  };

  public sendOTP = (req: Request, res: Response, next: NextFunction) => {
    const error = validationResult(req);
    if (!error.isEmpty()) {
      return this.apiRes.validationErrorRes(res, error.array());
    }

    const { loginWith, phone } = req.body;

    if (loginWith === 'phone') {
      this.otpServices.createOtp(phone, async (callback: any) => {
        if (callback.status) {
          console.log("🚀 ~ LoginController ~ this.otpServices.createOtp ~ callback:", callback);
          // await this.smsServices.sendOtpSMS(callback.otp, phone);
          return this.apiRes.successResData(res, 'Success Sent OTP', { hash: callback.hash });
        } else {
          return next(callback.error);
        }
      });
    } else {
      // TODO : here code for send OTP on email address
    }
  };

  public verifyOTP = (req: Request, res: Response, next: NextFunction) => {
    console.log("🚀 ~ LoginController ~ req:", req.body);
    try {
      const error = validationResult(req);

      if (!error.isEmpty()) {
        return this.apiRes.validationErrorRes(res, error.array());
      }

      const { phone } = req.body;

      this.otpServices.verifyOtp(req.body, async (error: any) => {
        if (error) {
          return this.apiRes.unauthorizedRes(res, error);
        } else {
          const userData: UserInterface | null = await User.findOne({ phone });
          return this.apiRes.successResData(
            res, 'OTP verify', 
            { userExist : userData ? true : false, userData },
          );
        }
      });
    } catch (error) {
      next();
    }
  };

  public isRegistered = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const error = validationResult(req);

      if (!error.isEmpty()) {
        return this.apiRes.validationErrorRes(res, error.array());
      }
      const { loginWith, email, phone } = req.body;
      var ck: any = [];
      if (loginWith == 'phone') {
        ck = [{ phone: phone }];
      } else if (loginWith == 'email' || loginWith == 'google') {
        ck = [{ email: email }];
      }

      const userData: UserInterface | null = await User.findOne({ $or: ck });
      if (userData) {
        if (userData.loginWith === 'google') {
          const token = this.userAuth.createToken(userData);

          return this.apiRes.successResData(res, 'Login Successfully', {
            token: token,
            user: userData
          });
        }
        return this.apiRes.successResData(res, 'User is already signup', {
          userId: userData.userId
        });
      } else {
        return this.apiRes.successResData(res, 'User not found', {
          userId: 'new'
        });
      }
    } catch (error) {
      next();
    }
  };

  public loginWithPassword = (req: Request, res: Response) => {
    const error = validationResult(req);

    if (!error.isEmpty()) {
      return this.apiRes.validationErrorRes(res, error.array());
    }

    const { userId, password } = req.body;

    User.findOne({ userId: userId }).then((data: any) => {
      if (data) {
        if (data.loginWith == 'google' || data.loginWith == 'facebook') {
          return this.apiRes.successResData(res, 'Login Successfully', { user: data });
        } else {
          bcrypt.compare(password, data.password, (err: any, result: any) => {
            if (err) {
              return this.apiRes.unauthorizedRes(res, 'Hash compare error');
            } else if (result == true) {
              const token = this.userAuth.createToken(data);
              return this.apiRes.successResData(res, 'Login Successfully', {
                token: token,
                user: data
              });
            } else {
              return this.apiRes.unauthorizedRes(res, 'Invalid password');
            }
          });
        }
      } else {
        this.apiRes.notFoundRes(res, 'User not found');
      }
    });
  };

  public checkValidUser = (req: Request, res: Response) => {
    const error = validationResult(req);

    if (!error.isEmpty()) {
      return this.apiRes.validationErrorRes(res, error.array());
    }

    const { userId, loginWith, password } = req.body;

    if (loginWith == 'phone') {
      User.find({
        loginWith: loginWith,
        phone: userId,
        userId: userId,
        password: password
      }).then((data: any) => {
        if (data.length > 0) {
          this.apiRes.successResData(res, 'Valid User', data);
        } else {
          this.apiRes.unauthorizedRes(res, 'Invalid user Credentials');
        }
      });
    }
    if (loginWith === 'google') {
      // TODO : check valid for google account
    }
  };

  public changePassword = (req: Request, res: Response) => {
    try {
      const error = validationResult(req);

    if (!error.isEmpty()) {
      return this.apiRes.validationErrorRes(res, error.array());
    }

    const { currentPassword, newPassword, userAuthId } = req.body;

    User.findOne({ _id: new mongoose.Types.ObjectId(userAuthId.id) }).then((data: any) => {
      if (!data) return this.apiRes.errorResponse(res, 'User not found');
      bcrypt.compare(currentPassword, data.password, async (err: any, result: any) => {
        if (err) {
          return this.apiRes.unauthorizedRes(res, 'Invalid current password');
        } else if (result == true) {
          const hashPass = await bcrypt.hash(newPassword, 10);
          const userData = await User.findByIdAndUpdate(userAuthId.id, { password : hashPass });
        if (!userData) return this.apiRes.unauthorizedRes(res, 'Something went wrong, Try again later');
          return this.apiRes.successRes(res, 'Password change Successfully');
        } else {
          return this.apiRes.unauthorizedRes(res, 'Invalid current password');
        }
      });
    });
      
    } catch (error) {
      return this.apiRes.unauthorizedRes(res, 'Something went wrong, Try again later');
    }
  }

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
