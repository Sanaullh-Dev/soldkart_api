import { NextFunction, Request, Response } from 'express';
import ResponseService from '../services/response.service';
import { UserInterface } from 'interface/user.interface';
const jwt = require('jsonwebtoken');

class UserAuthMiddleware {
  public apiRes = new ResponseService();

  public createToken(userData: UserInterface) {
    try {
      var token = jwt.sign(
        {
          id: userData._id!,
          userId: userData.userId,
          loginWith: userData.loginWith
        },
        process.env.JWT_KEY
      );

      return token;
    } catch (error) {
      return null;
    }
  }

  public userAuthToken = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const authHeader = req.headers.authorization;
      console.log(
        '🚀 ~ file: userAuth.middleware.ts:11 ~ UserAuthMiddleware ~ userAuthToken= ~ authHeader:',
        authHeader
      );
      if (authHeader) {
        const theToken = req.headers.authorization!.split('Bearer ')[1];
        jwt.verify(theToken, process.env.JWT_KEY, (err: any, user: any) => {
          console.log('🚀 ~ UserAuthMiddleware ~ jwt.verify ~ user:', user);
          if (err) {
            return this.apiRes.unauthorizedRes(res, 'Invalid Token provide');
          } else {
            req.body.userAuthId = user;
            return next();
          }
        });
      } else {
        return this.apiRes.errorResponse(res, 'Auth header not provided');
      }
    } catch (error) {
      return this.apiRes.errorResponse(res, 'Token Not verify');
    }
  };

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
export default UserAuthMiddleware;
