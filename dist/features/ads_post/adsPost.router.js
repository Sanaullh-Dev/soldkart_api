"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express = require("express");
const adsPost_validator_1 = require("./adsPost.validator");
const adsPost_controller_1 = require("./adsPost.controller");
const adUpload = require("../../services/upload_ads_images");
const file_utils_1 = require("../../utils/file.utils");
class AdsPostRoute {
    constructor() {
        this.controller = new adsPost_controller_1.default();
        this.validator = new adsPost_validator_1.default();
        this.express = express();
        this.initializeRoutes();
    }
    initializeRoutes() {
        // this.express.post(
        //   "/uploadImages",
        //   adUpload.array("imageUrl", 4),
        //   this.controller.uploadImages
        // );
        this.express.post("/uploadImages", file_utils_1.upload.array("imageUrl", 4), this.controller.uploadPostImages);
        this.express.post("/savePost", this.validator.savePost, this.controller.savePost);
        this.express.patch("/updatePost", 
        // this.validator.savePost,
        this.controller.updatePost);
        this.express.post("/getPost", this.controller.getPost);
        this.express.post("/getPostByUser", this.validator.getPostByUserId, this.controller.getPostByUserId);
        this.express.post("/addViewAction", this.validator.addUserReactionValidation, this.controller.addViewReaction);
        this.express.post("/addLikeAction", this.validator.addUserReactionValidation, this.controller.addLikeAction);
    }
}
exports.default = new AdsPostRoute().express;
//# sourceMappingURL=adsPost.router.js.map