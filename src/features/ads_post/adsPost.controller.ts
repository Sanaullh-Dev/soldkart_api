import { validationResult } from "express-validator";
import { NextFunction, Request, Response } from "express";
import ResponseService from "../../services/responseService";
import { AdsPost } from "interface/adsPost.interface";
import AdsPostSchema from "../../schema/adsPost.schema";
import mongoose from "mongoose";
import HttpException from "../../utility/httpException";

class AdsPostController {
  public apiRes = new ResponseService();
  public adsPostSchema = AdsPostSchema;

  public uploadImages = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<any> => {
    try {
      if (req.files.length) {
        const filesList: any = req.files;
        const paths = filesList.map((item: any) =>
          item.path.replace(/\\/g, "\\")
        );

        return this.apiRes.successResData(
          res,
          "New Post Added successfully",
          paths
        );
      } else {
        return this.apiRes.errorResponse(res, "No Images uploaded");
      }
    } catch (error) {
      next(error);
    }
  };

  public savePost = async (req: Request, res: Response) => {
    try {
      const error = validationResult(req);

      if (!error.isEmpty()) {
        return this.apiRes.validationErrorRes(res, error.array());
      }
      const data: AdsPost = req.body;

      var adsPost = new AdsPostSchema({
        ...data,
      });

      const savedData = await adsPost.save();

      return this.apiRes.successResData(
        res,
        "New Post Added successfully",
        savedData
      );
    } catch (error) {
      return this.apiRes.catchError(res);
    }
  };

  public getPost = async (req: Request, res: Response) => {
    try {
      const error = validationResult(req);

      if (!error.isEmpty()) {
        return this.apiRes.validationErrorRes(res, error.array());
      }

      const postList = await this.adsPostSchema
        .find()
        .populate("uid", "name profileImage status");

      return this.apiRes.successResData(
        res,
        "Post List send successfully",
        postList
      );
    } catch (error) {
      return this.apiRes.catchError(res);
    }
  };

  public getPostByUserId = async (
    req: Request,
    res: Response
  ) => {
    try {
      const error = validationResult(req);
      if (!error.isEmpty()) {
        return this.apiRes.validationErrorRes(res, error.array());
      }

      console.log("🚀 ~ file: adsPost.controller.ts:96 ~ AdsPostController ~ req.body:", req.body)
      const { uid , type } = req.body;
      const filter : any = [];
      
      // this is for if request for MyAds
      type === "myads" && 
      filter.push({ $match: { uid : new mongoose.Types.ObjectId(uid) } });        
      
      filter.push({
        $lookup: {
          from: "users",
          localField: "uid",
          foreignField: "_id",
          as: "uid",
        }
      });

      filter.push({
        $project: {
          title: 1,
          userInfo: {
            _id: { $arrayElemAt: ["$uid._id", 0] },
            name: { $arrayElemAt: ["$uid.name", 0] },
            profileImage: { $arrayElemAt: ["$uid.profileImage", 0] },
            status: { $arrayElemAt: ["$uid.status", 0] },
          },
          description: 1,
          imageUrl: 1,
          price: 1,
          location: 1,
          additionalDetails: 1,
          views: { $size: "$views" },
          isLike: {
            $in: [new mongoose.Types.ObjectId(uid), "$likes"],
          },
          createdAt: 1,
          updatedAt: 1,
          isSoldOut: 1,
          isDeleted: 1,
        },
      });

      // this is for if request for favorites only
      type === "favorites" && filter.push({ $match: { isLike : true } });
      

      const postList = await this.adsPostSchema.aggregate(filter);

      return this.apiRes.successResData(
        res,
        "Post List send successfully",
        postList
      );
    } catch (error) {
      return this.apiRes.catchError(res);
    }
  };

  public addViewReaction = async (req: Request, res: Response) => {
    try {
      const error = validationResult(req);

      if (!error.isEmpty()) {
        return this.apiRes.validationErrorRes(res, error.array());
      }

      const { uid, id } = req.body;

      const postData = await this.adsPostSchema.findByIdAndUpdate(id, {
        $addToSet: { views: uid },
      });

      return this.apiRes.successResData(
        res,
        "Post List send successfully",
        postData
      );
    } catch (error) {}
  };

  public addLikeAction = async (req: Request, res: Response) => {
    try {
      const error = validationResult(req);

      if (!error.isEmpty()) {
        return this.apiRes.validationErrorRes(res, error.array());
      }

      const { uid, id, status } = req.body;
      const data = status
      ? { $addToSet: { likes: uid } }
      : { $pull: { likes: uid } };
      
      await this.adsPostSchema.findByIdAndUpdate(id, data);

      return this.apiRes.successRes(res, "Post List send successfully");
    } catch (error) {}
  };

}

export default AdsPostController;
