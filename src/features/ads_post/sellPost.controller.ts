import { validationResult } from 'express-validator';
import { NextFunction, Request, Response } from 'express';
import ResponseService from '../../services/response.service';
import { AdsPostInterface } from 'interface/adsPost.interface';
import AdsPostSchema from '../../schema/adsPost.schema';
import SearchSchema from '../../schema/search.schema';
import mongoose, { ObjectId } from 'mongoose';
import S3UploadService from '../../services/s3Upload.service';
import AdsPostService from './sellPost.services';
import ApiValues from '../../apiValue';
import { defaultValue } from '../../constant/defaultValues';
import { CommonFunction } from '../../utils/commonFunction.utils';

class AdsPostController {
  public apiRes = new ResponseService();
  public s3UploadService = new S3UploadService();
  public adsPostService = new AdsPostService();
  public apiValue = new ApiValues();
  public commonFun = new CommonFunction();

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
      const data: any = req.body;
      delete data.imageUrl;
      delete data._id;
      delete data.id;
      if (data.brandId == '') data.brandId = null;

      const savedData = await AdsPostSchema.create(data);

      return this.apiRes.successResData(res, 'New Post Added successfully', savedData);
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
      const adsData: AdsPostInterface = req.body.data;
      const { uid, type, mainCats, subCats } = req.body.filter;
      const id = adsData._id ? adsData._id : req.body.data.id;

      const update = await AdsPostSchema.findByIdAndUpdate(id, adsData);
      if (update) {
        const newData = await this.adsPostService.getPostByUserId({
          uid,
          type,
          mainCats,
          subCats
        });

        const message = adsData.isDeleted ? 'Post deleted successfully' : 'Update successfully';

        return this.apiRes.successResData(res, message, newData);
      } else {
        return this.apiRes.errorResponse(res, 'Data not updated');
      }
    } catch (error) {
      return this.apiRes.catchError(res);
    }
  };

  public uploadPostImages = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<any> => {
    try {
      const files: any = req.files;
      const postId = req.body.postId;

      let s3Urls: Array<String> = files.map((file: any) => file.location);
      var postData: any = await AdsPostSchema.findByIdAndUpdate(
        { _id: new mongoose.Types.ObjectId(postId) },
        { $push: { imageUrl: { $each: s3Urls } } },
        { new: true }
      );

      if (postData) {
        const newData = await this.adsPostService.getPostById(
          postId,
          postData._id,
          defaultValue.adsType.myAds
        );
        return this.apiRes.successResData(res, 'Post Updated successfully', newData);
      }

      return this.apiRes.errorResponse(res, 'Post not Update');
    } catch (error) {
      next(error);
    }
  };

  public getPost = async (req: Request, res: Response) => {
    try {
      const error = validationResult(req);

      if (!error.isEmpty()) {
        return this.apiRes.validationErrorRes(res, error.array());
      }

      const postList = await AdsPostSchema.find().populate('uid', 'name profileImage status');

      return this.apiRes.successResData(res, 'Post List send successfully', postList);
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

      const postList = await this.adsPostService.getPostByUserId({
        uid,
        type: type || defaultValue.adsType.otherAds,
        mainCats,
        subCats,
        brands,
        price
      });

      return this.apiRes.successResData(res, 'Post List send successfully', postList);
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

      const { userId, postId } = req.body;

      const postData: AdsPostInterface | null = await AdsPostSchema.findByIdAndUpdate(postId, {
        $addToSet: { views: userId }
      });

      if (postData) {
        // Get all under same sub Categories
        let similarPost: Array<any> = await this.adsPostService.getPostByUserId({
          uid: userId,
          type: defaultValue.adsType.otherAds,
          mainCats: [postData.mainCatId],
          subCats: [postData.subCatId],
          skipPostId: [ postData._id! ]
        });
        
        if (similarPost.length <= 4) {
          const listIds : Array<string> = similarPost.map((da) => da._id);
        
          // Get all under same Main Categories
          const otherAds: Array<any> = await this.adsPostService.getPostByUserId({
              uid: userId,
              type: defaultValue.adsType.otherAds,
              mainCats: [postData.mainCatId],
              skipPostId: [ ...listIds, postData._id! ] 
            });
          otherAds.length > 0 && this.commonFun.fillDataInList(otherAds, similarPost);
        }
        if (similarPost.length <= 4) {
          const listIds : Array<ObjectId> = similarPost.map((da) => da._id.toString());
        
          // Get all Ads Post
          const otherAds = await this.adsPostService.getPostByUserId({
            uid: userId,
            type: defaultValue.adsType.otherAds,
            skipPostId: [ ...listIds, postData._id!.toString() ] 
          });
          otherAds.length > 0 && this.commonFun.fillDataInList(otherAds, similarPost);          
        }
        return this.apiRes.successResData(res, 'Post View Action added successfully', {
          postData,
          similarPost
        });
      }
      return this.apiRes.errorResponse(res, 'Something wrong');
    } catch (error) {
      return this.apiRes.catchError(res);
    }
  };

  public addLikeAction = async (req: Request, res: Response) => {
    try {
      const error = validationResult(req);

      if (!error.isEmpty()) {
        return this.apiRes.validationErrorRes(res, error.array());
      }

      const { userId, postId, status } = req.body;
      const data = status ? { $addToSet: { likes: userId } } : { $pull: { likes: userId } };

      const resData = await AdsPostSchema.findByIdAndUpdate(postId, data);
      if (resData)
        return this.apiRes.successRes(
          res,
          `Favorites ${status ? 'added' : 'removed'} successfully`
        );
      else return this.apiRes.errorResponse(res, 'Favorites not added');
    } catch (error) {
      return this.apiRes.catchError(res);
    }
  };

  public searchKeywords = async (req: Request, res: Response) => {
    try {
      const { keyword } = req.query;
      const { userAuthId } = req.body;

      let adsData = [];

      if (!keyword) {
        adsData = await SearchSchema.find({
          userId: userAuthId.id
        })
          .sort({ createdAt: -1 })
          .limit(10);
      } else {
        adsData = await SearchSchema.find({
          keyword: { $regex: keyword, $options: 'i' }
        });
      }
      if (adsData) {
        const keywordList = adsData.map((data) => data.keyword);
        return this.apiRes.successResData(res, 'Keyword List send successfully', keywordList);
      }
    } catch (error) {
      return this.apiRes.catchError(res);
    }
  };

  public searchAds = async (req: Request, res: Response) => {
    try {
      const { keyword } = req.query;
      const { userAuthId } = req.body;

      if (!keyword) return this.apiRes.errorResponse(res, 'Keyword not found');
      else {
        if (keyword.toString().length > 3) {
          this.adsPostService.addKeyword(keyword.toString(), userAuthId);
        }

        const adsData = await this.adsPostService.getPostByUserId({
          uid: userAuthId.id,
          type: defaultValue.adsType.otherAds,
          keyword: keyword.toString()
        });

        if (adsData) return this.apiRes.successResData(res, 'Post List send successfully', adsData);
        else return this.apiRes.errorResponse(res, 'Data not found');
      }
    } catch (error) {
      return this.apiRes.catchError(res);
    }
  };
}

export default AdsPostController;
