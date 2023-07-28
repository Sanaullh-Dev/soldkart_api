import { validationResult } from "express-validator";
import { NextFunction, Request, Response } from "express";
import ResponseService from "../../services/responseService";

class AdsPostController {
  public apiResponse = new ResponseService();

  public savePost = async (req: Request, res: Response, next: NextFunction) => {
    // const { file, body } = req;
    // cont adsPostData : AdsPostDto

    // return this.apiResponse.successResponse(res, {
    //   status: true,
    //   profile_url: `http://localhost:8080/ads_image/${file.filename}`,
    // });
  };
}


export default AdsPostController;