import { NextFunction, Request, Response } from "express";
import ResponseService from "./responseService";
const jwt = require("jsonwebtoken");

class UserAuth {
  public apiResponse = new ResponseService();

  public createToken = (data: any) => {
    var token = jwt.sign(data, process.env.JWT_KEY);
    return token;
  };

  public verifyToken = (req: Request, res: Response, next: NextFunction) => {
    const authHeader = req.headers.authorization;
    if (authHeader) {
      const theToken = req.headers.authorization.split("")[1];
      jwt.verify(theToken, process.env.JWT_KEY, (err: any, user: any) => {
        if (err) {
          return this.apiResponse.unauthorizedResponse(res, "Invalid Token provide");
        }
        req.body.userAuthId = user;
        next();
      });
    }
    this.apiResponse.validationErrorResponse(res, [{
      message: "Auth header not provided",
    }]);
  };
}
export default UserAuth;