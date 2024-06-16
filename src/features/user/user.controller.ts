import { NextFunction, Request, Response } from 'express';
import ResponseService from '../../services/response.service';
const { validationResult } = require('express-validator');
import Users from '../../schema/user.schema';
import Follower from '../../schema/follower.schema';
import { UserInterface } from 'interface/user.interface';
import ApiValues from '../../apiValue';
import UserServices from './user.services';
import AdsServices from '../ads_post/sellPost.services';

class UserController {
  public apiRes = new ResponseService();
  public apiValue = new ApiValues();
  public userServices = new UserServices();
  public adsServices = new AdsServices();

  public getUserData = async (req: Request, res: Response) => {
    try {
      const error = validationResult(req);

      if (!error.isEmpty()) {
        return this.apiRes.validationErrorRes(res, error.array());
      }
      const { id } = req.body;

      const userData: any = await Users.findById(id).then((res: any) => res._doc);

      if (!userData) return this.apiRes.notFoundRes(res, 'User not found');

      const followData = await this.userServices.getFollowData(userData._id);
      const adsData = await this.adsServices.getPostByUserId({
        uid: id
      });
      console.log("🚀 ~ UserController ~ getUserData= ~ adsData:", adsData);
      const retData = { ...userData, ...followData, adsPosts: adsData };
      return this.apiRes.successResData(res, 'User data send successfully', retData);
    } catch (error) {
      this.apiRes.notFoundRes(res, 'User not found');
    }
  };

  public saveUserData = async (req: Request, res: Response) => {
    try {
      const error = validationResult(req);

      if (!error.isEmpty()) {
        return this.apiRes.validationErrorRes(res, error.array());
      }
      const { id, name, about, email, phone, profileImage, isWhatsapp } = req.body;
      const updateData: any = { name };

      if (about) updateData.about = about;
      if (email) updateData.email = email;
      if (phone) updateData.phone = phone;
      if (isWhatsapp != undefined) updateData.isWhatsapp = isWhatsapp;
      if (profileImage || profileImage === '') updateData.profileImage = profileImage;
      
      const userData: UserInterface | null = await Users.findByIdAndUpdate(
        id,
        { $set: updateData },
        { new: true }
      );

      if (userData) {
        return this.apiRes.successResData(res, 'User data updated successfully', userData);
      } else {
        return this.apiRes.notFoundRes(res, 'User not found');
      }
    } catch (error) {}
  };

  public uploadProfile = async (req: Request, res: Response, next: NextFunction): Promise<any> => {
    try {
      const files: any = req.files;
      const { userId } = req.body;

      if (files.length) {
        await Users.findByIdAndUpdate(userId, { profileImage: files[0].location }, { new: true });

        return this.apiRes.successResData(
          res,
          'Profile Image uploaded successfully',
          files[0].location
        );
      } else {
        return res.status(500).send('Something went wrong Uploaded!');
      }
    } catch (error) {
      next(error);
    }
  };

  public addFollowing = async (req: Request, res: Response) => {
    try {
      const error = validationResult(req);

      if (!error.isEmpty()) {
        return this.apiRes.validationErrorRes(res, error.array());
      }
      const { userId, followerUId, status } = req.body;

      if (userId == followerUId)
        return this.apiRes.notFoundRes(res, "User can't following self profile");

      if (!(await this.userServices.getUserData(userId)))
        return this.apiRes.notFoundRes(res, 'Following User Id not found');

      if (!(await this.userServices.getUserData(followerUId)))
        return this.apiRes.notFoundRes(res, 'Follower User Id not found');

      const findData = await Follower.findOne({ userId, followerUId });

      if (status) {
        if (findData) return this.apiRes.successRes(res, 'Already this record added');

        const follower = new Follower({ userId, followerUId });
        follower.save().then((data: any) => {
          return this.apiRes.successResData(res, 'User successfully following', data);
        });
      } else {
        if (!findData) return this.apiRes.successRes(res, 'User Already Un-follow');

        Follower.findByIdAndDelete(findData._id).then(() => {
          return this.apiRes.successRes(res, 'User successfully Un-follow');
        });
      }
    } catch (error) {
      return this.apiRes.notFoundRes(res, 'Something went wrong');
    }
  };

  public deleteAccount = async (req: Request, res: Response, next : NextFunction) => {
    try {
      const { id } = req.body.userAuthId;
      const userData = await Users.findById(id);
      if (!userData) return this.apiRes.notFoundRes(res, 'User not found');
      
      await Users.findByIdAndUpdate(userData._id, { 
        isDelete : true,
        phone: "deleted - " + userData.phone,
        email : "deleted - " + userData.email,
      }, { new: true });

      return this.apiRes.successRes(res, `User deleted successfully`);

      
    } catch (error) {
      next(error);
    }
  }
}
export default UserController;
