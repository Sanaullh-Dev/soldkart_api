import express = require('express');
import UserAuthMiddleware from '../../middleware/userAuth.middleware';
import AdsPostValidator from './sellPost.validator';
import AdsPostController from './sellPost.controller';
import { uploadSellImageToS3 } from '../../utils/aws.utils';

class AdsPostRoute {
  public express: express.Application;
  public controller = new AdsPostController();
  public validator = new AdsPostValidator();
  public userAuth = new UserAuthMiddleware();

  constructor() {
    this.express = express();
    this.initializeRoutes();
  }

  private initializeRoutes(): void {
    // this.express.post(
    //   "/uploadImages",
    //   adUpload.array("imageUrl", 4),
    //   this.controller.uploadImages
    // );

    this.express.post(
      '/uploadImages',
      this.userAuth.userAuthToken,
      uploadSellImageToS3.array('imageUrl', 4),
      this.controller.uploadPostImages
    );

    this.express.post('/savePost', this.validator.savePost, this.controller.savePost);

    this.express.patch(
      '/updatePost',
      this.userAuth.userAuthToken,
      // this.validator.savePost,
      this.controller.updatePost
    );

    this.express.post('/getPost', this.controller.getPost);

    this.express.post(
      '/getPostByUser',
      this.userAuth.userOrGuestAuthToken,
      this.controller.getPostByUser
    );

    this.express.post(
      '/addViewAction',
      // this.userAuth.userAuthToken,
      this.validator.addUserReactionValidation,
      this.controller.addViewReaction
    );

    this.express.post(
      '/addLikeAction',
      this.userAuth.userAuthToken,
      this.validator.addUserReactionValidation,
      this.controller.addLikeAction
    );

    this.express.get(
      '/searchKeyword',
      this.userAuth.userOrGuestAuthToken,
      this.controller.searchKeywords
    );

    this.express.get(
      '/searchAds',
      this.userAuth.userOrGuestAuthToken,
      this.controller.searchAds
    );
  }
}

export default new AdsPostRoute().express;
