import { NextFunction, Request, Response } from "express";
import ResponseService from "../../services/response.service";
const { validationResult } = require("express-validator");
import Users from "../../schema/user.schema";
import { UserInterface } from "interface/user.interface";
import { readFile, deleteLocalFile } from "../../utils/file.utils";
import { s3UploadFile } from "../../utils/aws.utils";
import ApiValues from "../../apiValue";

class UserController {
  public apiRes = new ResponseService();
  public apiValue = new ApiValues();

  public getUserData = async (req: Request, res: Response) => {
    const error = validationResult(req);

    if (!error.isEmpty()) {
      return this.apiRes.validationErrorRes(res, error.array());
    }
    const { id } = req.body;

    Users.findById(id).then((data) => {
      if (data) {
        this.apiRes.successResData(
          res,
          "User data send successfully",
          data
        );
      } else {
        this.apiRes.notFoundRes(res, "User not found");
      }
    });
  };

  public saveUserData = async (req: Request, res: Response) => {
    const error = validationResult(req);

    if (!error.isEmpty()) {
      return this.apiRes.validationErrorRes(res, error.array());
    }
    const { id, name, about, email, phone, profileImage } = req.body;
    const updateData : any = { name };
    console.log("🚀 ~ file: user.controller.ts:43 ~ UserController ~ saveUserData= ~ req.body:", req.body);

    if(about) updateData.about = about;
    if(email) updateData.email = email;
    if(phone) updateData.phone = phone;
    if(profileImage || profileImage === "")
      updateData.profileImage = profileImage;    
    
    const userData : UserInterface = await Users.findByIdAndUpdate(
      id, { $set: updateData }, {new: true});

    if(userData) {
      this.apiRes.successResData(
        res,
        "User data updated successfully",
        userData
      );
    }else {
      this.apiRes.notFoundRes(res, "User not found");
    }
    
  };

  public uploadProfile = async (
    req: Request,
    res: Response,
    next: NextFunction
  ) : Promise<any> => {    
    try {
      const files: any = req.files;
      const { userId } = req.body;
      
      if (files.length) {
        var userData = await Users.findByIdAndUpdate(
          userId, { profileImage: files[0].location }, { new: true }
        );
      
        return this.apiRes.successResData(
          res, "Profile Image uploaded successfully", files[0].location 
        );
        
      } else {
        res.status(500).send("Something went wrong Uploaded!");        
      } 
    } catch (error) {
      next(error);
    } 
  };
}
export default UserController;