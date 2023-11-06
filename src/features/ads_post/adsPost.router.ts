import * as express from "express";
import AdsPostValidator from "./adsPost.validator";
import AdsPostController from "./adsPost.controller";
import { upload } from "../../utils/file.utils";

class AdsPostRoute {
  public express: express.Application;
  public controller = new AdsPostController();
  public validator = new AdsPostValidator();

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
      "/uploadImages",
      upload.array("imageUrl", 4),
      this.controller.uploadPostImages
    );


    this.express.post(
      "/savePost",
      this.validator.savePost,
      this.controller.savePost
    );

    this.express.patch(
      "/updatePost",
      // this.validator.savePost,
      this.controller.updatePost
    );

    this.express.post(
      "/getPost",
      this.controller.getPost
    );

    this.express.post(
      "/getPostByUser",
      this.validator.getPostByUserId,
      this.controller.getPostByUserId
    );

    this.express.post(
      "/addViewAction",
      this.validator.addUserReactionValidation,
      this.controller.addViewReaction
    );

    this.express.post(
      "/addLikeAction",
      this.validator.addUserReactionValidation,
      this.controller.addLikeAction
    );

  }
}

export default new AdsPostRoute().express;
