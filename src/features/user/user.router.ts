import * as express from "express";
import UserController from "./user.controller";
import UserValidator from "./user.validator";
import UserAuth from "../../services/userAuth.service";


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
  }
}

export default new UserRoute().express;
