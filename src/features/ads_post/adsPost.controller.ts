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

      var adsPost = new AdsPostSchema({
        ...data,
      });

      const savedData = await adsPost.save();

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
