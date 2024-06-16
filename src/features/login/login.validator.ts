const { check } = require('express-validator');
import ResponseService from '../../services/response.service';
import { NextFunction, Request, Response } from 'express';
import RxgExpress from '../../utils/rxgExpress.utils';

const rxgExpress = new RxgExpress();

class LoginValidator {
  public rxgExpress = new RxgExpress();
  public apiResponse = new ResponseService();

  public signUpValidation = [
    check('name', 'User Name is Empty').not().isEmpty(),
    check('loginWith', 'Login with is Empty').not().isEmpty()
  ];

  public loginValidation = [
    check('loginWith', 'Login with is Empty').not().isEmpty(),
    check('phone').custom((value: string, { req }: { req: Request }) => {
      if (req.body.loginWith === 'phone' && !value) {
        throw new Error('Phone is required when logging in with phone.');
      }
      if (value && value.length > 10) {
        throw new Error('Phone number must be at most 10 digits.');
      }
      return true;
    }),
    check('email').custom((value: string, { req }: { req: Request }) => {
      if ((req.body.loginWith === 'email' || req.body.loginWith === 'google') && !value) {
        throw new Error('Email address is required when logging in with Email.');
      }
      if (value && !rxgExpress.vailEmail(value)) {
        throw new Error('Invalid email address email given');
      }
      return true;
    })
  ];

  public verifyOTPValidation = [
    check('loginWith', 'Login with is Empty').not().isEmpty(),
    check('hash', 'Login with is Empty').not().isEmpty(),
    check('phone', 'Login with is Empty').not().isEmpty(),
    check('otp', 'Login with is Empty').not().isEmpty()
  ];

  public customSignUpValidation = (req: Request, res: Response, next: NextFunction) => {
    const { loginWith, phone, email } = req.body;
    const phoneStr = phone.toString();
    console.log("🚀 ~ LoginValidator ~ phoneStr:", phoneStr);

    if (loginWith == 'phone') {
      if (phoneStr.length != 10 || !this.rxgExpress.numberOnly(phoneStr)) {
        return this.apiResponse.errorResponse(
          res,
          'If you have Login with Phone than phone valid number'
        );
      }
    }

    if (loginWith == 'email' || loginWith == 'google') {
      if (!this.rxgExpress.vailEmail(email)) {
        return this.apiResponse.errorResponse(
          res,
          'If you have Login with Email than give valid Email address '
        );
      }
    }
    next();
  };

  public checkValidUserValidation = [
    check('loginWith', 'LoginWith did not given').not().isEmpty(),
    check('userId', 'loginId did not given').not().isEmpty()
  ];

  public loginWithPasswordValidation = [
    check('userId', 'loginId did not given').not().isEmpty(),
    check('password', 'password did not given').not().isEmpty()
  ];

  public changePasswordValidation = [
    check('currentPassword', 'current password did not given').not().isEmpty(),
    check('newPassword', 'new password did not given').not().isEmpty()
  ];
}

export default LoginValidator;
