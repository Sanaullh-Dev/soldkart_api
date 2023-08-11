import { validationResult } from "express-validator";
import { NextFunction, Request, Response } from "express";
import ResponseService from "../../services/responseService";
import { AdsPost } from "interface/adsPost.interface";
import AdsPostSchema from "../../schema/adsPost.schema";

class AdsPostController {
  public apiResponse = new ResponseService();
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

        return this.apiResponse.successResponseWithData(
          res,
          "New Post Added successfully",
          paths
        );
      } else {
        return this.apiResponse.errorResponse(res, "No Images uploaded");
      }
    } catch (error) {
      next(error);
    }
  };

  public savePost = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const error = validationResult(req);

      if (!error.isEmpty()) {
        return this.apiResponse.validationErrorResponse(res, error.array());
      }
      const data: AdsPost = req.body;
      console.log("🚀 ~ file: adsPost.controller.ts:44 ~ AdsPostController ~ savePost= ~ data:", data)

      var adsPost = new AdsPostSchema({
        ...data,
      });
      console.log("🚀 ~ file: adsPost.controller.ts:49 ~ AdsPostController ~ savePost= ~ adsPost:", adsPost)

      const savedData = await adsPost.save();
      console.log("🚀 ~ file: adsPost.controller.ts:52 ~ AdsPostController ~ savePost= ~ savedData:", savedData)

      return this.apiResponse.successResponseWithData(
        res,
        "New Post Added successfully",
        savedData
      );
    } catch (error) {
      return this.apiResponse.catchError(res);
    }
  };

  public getPost = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const error = validationResult(req);

      if (!error.isEmpty()) {
        return this.apiResponse.validationErrorResponse(res, error.array());
      }

      const postList = await this.adsPostSchema
        .find()
        .populate("uid", "name profileImage status");
      console.log("🚀 ~ file: adsPost.controller.ts:75 ~ AdsPostController ~ getPost= ~ postList:", postList)

      return this.apiResponse.successResponseWithData(
        res,
        "Post List send successfully",
        postList
      );
    } catch (error) {
      return this.apiResponse.catchError(res);
    }
  };
}

export default AdsPostController;
