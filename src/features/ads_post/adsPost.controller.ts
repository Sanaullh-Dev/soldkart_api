import { validationResult } from 'express-validator';
import { NextFunction, Request, Response } from 'express';
import ResponseService from '../../services/response.service';
import { AdsPostInterface } from 'interface/adsPost.interface';
import AdsPostSchema from '../../schema/adsPost.schema';
import mongoose from 'mongoose';
import { readFile, deleteLocalFiles } from '../../utils/file.utils';
import { s3UploadFile } from '../../utils/aws.utils';
import S3UploadService from '../../services/s3Upload.service';
import AdsPostService from './adsPost.services';
import ApiValues from '../../apiValue';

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
        const newData = await this.adsPostService.getPostByUserId(uid, type, mainCats, subCats);

        return this.apiRes.successResData(res, 'Update successfully', newData);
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
    var filesPath: any = [];

    try {
      const files: any = req.files;
      const postId = req.body.postId;
      let s3Urls: any = [];

      for (let index = 0; index < files.length; index++) {
        const file = files[index];
        var filePath = file.destination + '\\' + file.filename;
        const bufferData = readFile(filePath);
        const response = await s3UploadFile(
          `${this.apiValue.currentEnv}/postImage/${postId}/${index + 1}__${file.originalname}`,
          file.mimetype,
          bufferData
        );
        if (response !== '') {
          s3Urls.push(response);
        } else {
          break;
        }
        filesPath.push(filePath);
      }

      if (files.length === s3Urls.length) {
        var postData: any = await AdsPostSchema.findByIdAndUpdate(
          { _id: new mongoose.Types.ObjectId(postId) },
          { $push: { imageUrl: { $each: s3Urls } } },
          { new: true }
        );

        if (postData) {
          const newData = await this.adsPostService.getPostById(postId, postData._id, 'myads');
          return this.apiRes.successResData(res, 'Post Updated successfully', newData);
        }
      }

      return this.apiRes.errorResponse(res, 'Post not Update');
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

      const postList = await this.adsPostSchema.find().populate('uid', 'name profileImage status');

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
      const postList = await this.adsPostService.getPostByUserId(
        uid,
        type,
        mainCats,
        subCats,
        brands,
        price
      );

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

      const postData: AdsPostInterface | null = await this.adsPostSchema.findByIdAndUpdate(postId, {
        $addToSet: { views: userId }
      });

      if (postData) {
        let similarPost: Array<any> = await this.adsPostService.getPostByUserId(
          userId,
          'myads',
          [postData.mainCatId],
          [postData.subCatId],
          [],
          null,
          postId
        );

        if (similarPost.length <= 4) {
          similarPost.push(
            ...(await this.adsPostService.getPostByUserId(
              userId,
              'myads',
              [postData.mainCatId],
              null,
              null,
              null,
              postId
            ))
          );
        }

        if (similarPost.length <= 4) {
          similarPost.push(
            ...(await this.adsPostService.getPostByUserId(
              userId,
              'myads',
              null,
              null,
              null,
              null,
              postId
            ))
          );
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

      const { uid, id, status } = req.body;
      const data = status ? { $addToSet: { likes: uid } } : { $pull: { likes: uid } };

      await this.adsPostSchema.findByIdAndUpdate(id, data);

      return this.apiRes.successRes(res, 'Post List send successfully');
    } catch (error) {
      return this.apiRes.catchError(res);
    }
  };
}

export default AdsPostController;
