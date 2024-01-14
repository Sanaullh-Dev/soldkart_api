import express = require('express');
import LoginController from './login.controller';
import LoginValidator from './login.validator';

class LoginRoute {
  public router: express.Application;
  public controller = new LoginController();
  public validator = new LoginValidator();

  constructor() {
    this.router = express();
    this.initializeRoutes();
  }

  private initializeRoutes(): void {
    this.router.post(
      '/loginWithPassword',
      this.validator.loginWithPasswordValidation,
      this.controller.loginWithPassword
    );

    this.router.post(
      '/sendOTP',
      // this.validator.loginValidation,
      this.validator.customSignUpValidation,
      this.controller.sendOTP
    );

    this.router.post('/verifyOTP', this.validator.verifyOTPValidation, this.controller.verifyOTP);

    this.router.post(
      '/signUp',
      this.validator.signUpValidation,
      this.validator.customSignUpValidation,
      this.controller.userSignUp
    );

    this.router.post(
      '/signUpWithGoogle',
      this.validator.signUpValidation,
      this.validator.customSignUpValidation,
      this.controller.userSignUpWithGoogle
    );

    this.router.post('/isRegistered', this.validator.loginValidation, this.controller.isRegistered);
    // this.router.post('/isRegistered', this.controller.isRegistered);

    this.router.post(
      '/checkValidUser',
      this.validator.checkValidUserValidation,
      this.controller.checkValidUser
    );
  }
}

export default new LoginRoute().router;
