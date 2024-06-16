import express = require('express');
import UserController from './user.controller';
import UserValidator from './user.validator';
import UserAuth from '../../middleware/userAuth.middleware';
import { uploadProfileToS3 } from '../../utils/aws.utils';

class UserRoute {
  public express: express.Application;
  public controller = new UserController();
  public validator = new UserValidator();
  public userAuth = new UserAuth();

  constructor() {
    this.express = express();
    this.initializeRoutes();
  }

  private initializeRoutes(): void {
    this.express.post(
      '/getUserData',
      this.userAuth.userAuthToken,
      this.validator.getUserDataValidation,
      this.controller.getUserData
    );

    this.express.post(
      '/saveUserData',
      this.userAuth.userAuthToken,
      // this.validator.savePost,
      this.controller.saveUserData
    );

    this.express.put(
      '/uploadProfile',
      this.userAuth.userAuthToken,
      uploadProfileToS3.array('imageUrl', 1),
      this.controller.uploadProfile
    );

    this.express.post(
      '/addFollowing',
      this.userAuth.userAuthToken,
      this.validator.following,
      this.controller.addFollowing
    );

    this.express.post(
      '/deleteAccount',
      this.userAuth.userAuthToken,
      this.controller.deleteAccount
    );
  }
}

export default new UserRoute().express;
