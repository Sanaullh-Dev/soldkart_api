import { NextFunction, Request, Response } from 'express';
import ResponseService from './response.service';
const jwt = require('jsonwebtoken');

class UserAuth {
  public apiResponse = new ResponseService();

  public userAuthToken(req: Request, res: Response, next: NextFunction) {
    const authHeader = req.headers.authorization;
    if (authHeader) {
      const theToken = req.headers.authorization!.split('')[1];
      jwt.verify(theToken, process.env.JWT_KEY, (err: any, user: any) => {
        if (err) {
          return this.apiResponse.unauthorizedRes(res, 'Invalid Token provide');
        }
        req.body.userAuthId = user;
        next();
      });
    }
    this.apiResponse.validationErrorRes(res, [
      {
        message: 'Auth header not provided'
      }
    ]);
  }

  public async verifyToken(token: string) {
    try {
      const theToken = token.split('Bearer ')[1];
      return jwt.verify(theToken, process.env.JWT_KEY, (_err: any, user: any) => {
        return user ? true : false;
      });
    } catch (error) {
      return false;
    }
  }
}
export default UserAuth;
