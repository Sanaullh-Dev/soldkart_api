import * as express from "express";
import UserController from "./user.controller";
import UserValidator from "./user.validator";
import UserAuth from "../../services/userAuth.service";
import { uploadS3 } from "../../utils/aws.utils";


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
      "/getUserData",
      this.validator.getUserDataValidation,
      this.userAuth.verifyToken,
      this.controller.getUserData
    );

    this.express.post(
      "/saveUserData",
      // this.validator.savePost,
      // this.userAuth.verifyToken,
      this.controller.saveUserData
    );

    this.express.put(
      "/uploadProfile",
      uploadS3.array("imageUrl", 1),
      this.controller.uploadProfile
    );

    this.express.post(
      "/addFollowing",
      this.validator.following,
      this.validator.savePost,
      this.userAuth.verifyToken,
      this.controller.addFollowing
    );
  }
}

export default new UserRoute().express;
