import * as express from "express";
import AdsPostController from "./controller";
const adUpload = require("../../services/upload_ads_images");

class AdsPostRoute {
  public express: express.Application;
  public controller = new AdsPostController();
  // public validator = new StdValidator();

  constructor() {
    this.express = express();
    this.initializeRoutes();
  }

  private initializeRoutes(): void {
    this.express.post(
      "/savePost",
      adUpload.array("imageUrl", 4),
      this.controller.savePost
    );
  }
}

export default new AdsPostRoute().express;
