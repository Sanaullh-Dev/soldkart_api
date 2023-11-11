import { validationResult } from "express-validator";
import { NextFunction, Request, Response } from "express";
import ResponseService from "../../services/response.service";
import { AdsPost } from "interface/adsPost.interface";
import AdsPostSchema from "../../schema/adsPost.schema";
import mongoose from "mongoose";
import HttpException from "../../utils/httpException.utils";
import { readFile, deleteLocalFiles } from "../../utils/file.utils";
import { s3UploadFile } from "../../utils/aws.utils";
import S3UploadService from "../../services/s3Upload.service";
import AdsPostService from "./adsPost.services";
import ApiValues from "../../apiValue";
const fs = require("fs");

class AdsPostController {
  public apiRes = new ResponseService();
  public adsPostSchema = AdsPostSchema;
  public s3UploadService = new S3UploadService();
  public adsPostService = new AdsPostService();
  public apiValue = new ApiValues();

  // public uploadImages = async (
  //   req: Request,
  //   res: Response,
  //   next: NextFunction
  // ): Promise<any> => {
  //   try {
  //     if (req.files.length) {
  //       const filesList: any = req.files;
  //       const paths = filesList.map((item: any) =>
  //         item.path.replace(/\\/g, "\\")
  //       );

  //       return this.apiRes.successResData(
  //         res,
  //         "New Post Added successfully",
  //         paths
  //       );
  //     } else {
  //       return this.apiRes.errorResponse(res, "No Images uploaded");
  //     }
  //   } catch (error) {
  //     next(error);
  //   }
  // };

  public savePost = async (req: Request, res: Response) => {
    try {
      const error = validationResult(req);

      if (!error.isEmpty()) {
        return this.apiRes.validationErrorRes(res, error.array());
      }
      const data: AdsPost = req.body;
      data.imageUrl = [];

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

  public updatePost = async (req: Request, res: Response) => {
    try {
      const error = validationResult(req);

      if (!error.isEmpty()) {
        return this.apiRes.validationErrorRes(res, error.array());
      }
      const adsData: AdsPost = req.body.data;
      const { uid, type, mainCats, subCats } = req.body.filter

      await AdsPostSchema.findByIdAndUpdate(adsData._id, adsData);
      
      const newData = await this.adsPostService
        .getPostByUserId(uid, type, mainCats, subCats);

      return this.apiRes.successResData(res, "Update successfully", newData);
    
    } catch (error) {
      return this.apiRes.catchError(res);
    }
  };

  public uploadPostImages = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<any> => {
    var filesPath: any = [];

    try {
      const files: any = req.files;
      const postId = req.body.postId;
      let s3Urls: any = [];

      for (let index = 0; index < files.length; index++) {
        const file = files[index];
        var filePath = file.destination + "\\" + file.filename;
        const bufferData = readFile(filePath);
        const response = await s3UploadFile(
          `${this.apiValue.currentEnv}/postImage/${postId}/${index + 1}__${file.originalname}`,
          file.mimetype,
          bufferData
        );
        if (response !== "") {
          s3Urls.push(response);
        } else {
          break;
        }
        filesPath.push(filePath);
      }

      if (files.length === s3Urls.length) {
        var postData = await AdsPostSchema.findByIdAndUpdate(
          postId,
          { imageUrl: s3Urls },
          { new: true }
        );

        return this.apiRes.successResData(
          res,
          "New Post Added successfully",
          postData
        );
      } else {
        res.status(500).send("Something went wrong Uploaded!");
      }
    } catch (error) {
      next(error);
    } finally {
      deleteLocalFiles(filesPath);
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

  public getPostByUser = async (req: Request, res: Response) => {
    try {
      const error = validationResult(req);
      if (!error.isEmpty()) {
        return this.apiRes.validationErrorRes(res, error.array());
      }

      const { uid, type, mainCats, subCats, brands, price } = req.body;
      const postList = await this.adsPostService
        .getPostByUserId(uid, type, mainCats, subCats, brands, price);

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
