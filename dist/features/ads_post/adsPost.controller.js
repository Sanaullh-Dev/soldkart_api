"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_validator_1 = require("express-validator");
const response_service_1 = require("../../services/response.service");
const adsPost_schema_1 = require("../../schema/adsPost.schema");
const file_utils_1 = require("../../utils/file.utils");
const aws_utils_1 = require("../../utils/aws.utils");
const s3Upload_service_1 = require("../../services/s3Upload.service");
const adsPost_servie_1 = require("./adsPost.servie");
const fs = require("fs");
class AdsPostController {
    constructor() {
        this.apiRes = new response_service_1.default();
        this.adsPostSchema = adsPost_schema_1.default;
        this.s3UploadService = new s3Upload_service_1.default();
        this.adsPostService = new adsPost_servie_1.default();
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
        this.savePost = (req, res) => __awaiter(this, void 0, void 0, function* () {
            try {
                const error = (0, express_validator_1.validationResult)(req);
                if (!error.isEmpty()) {
                    return this.apiRes.validationErrorRes(res, error.array());
                }
                const data = req.body;
                data.imageUrl = [];
                var adsPost = new adsPost_schema_1.default(Object.assign({}, data));
                const savedData = yield adsPost.save();
                return this.apiRes.successResData(res, "New Post Added successfully", savedData);
            }
            catch (error) {
                return this.apiRes.catchError(res);
            }
        });
        this.updatePost = (req, res) => __awaiter(this, void 0, void 0, function* () {
            try {
                const error = (0, express_validator_1.validationResult)(req);
                if (!error.isEmpty()) {
                    return this.apiRes.validationErrorRes(res, error.array());
                }
                const adsData = req.body.data;
                const { uid, type, mainCats, subCats } = req.body.filter;
                yield adsPost_schema_1.default.findByIdAndUpdate(adsData._id, adsData);
                const newData = yield this.adsPostService
                    .getPostByUserId(uid, type, mainCats, subCats);
                return this.apiRes.successResData(res, "Update successfully", newData);
            }
            catch (error) {
                return this.apiRes.catchError(res);
            }
        });
        this.uploadPostImages = (req, res, next) => __awaiter(this, void 0, void 0, function* () {
            var filesPath = [];
            try {
                const files = req.files;
                const postId = req.body.postId;
                let s3Urls = [];
                for (let index = 0; index < files.length; index++) {
                    const file = files[index];
                    var filePath = file.destination + "\\" + file.filename;
                    const bufferData = (0, file_utils_1.readFile)(filePath);
                    const response = yield (0, aws_utils_1.s3UploadFile)(`postImage/${postId}/${index + 1}__${file.originalname}`, file.mimetype, bufferData);
                    if (response !== "") {
                        s3Urls.push(response);
                    }
                    else {
                        break;
                    }
                    filesPath.push(filePath);
                }
                if (files.length === s3Urls.length) {
                    var postData = yield adsPost_schema_1.default.findByIdAndUpdate(postId, { imageUrl: s3Urls }, { new: true });
                    return this.apiRes.successResData(res, "New Post Added successfully", postData);
                }
                else {
                    res.status(500).send("Something went wrong Uploaded!");
                }
            }
            catch (error) {
                next(error);
            }
            finally {
                (0, file_utils_1.deleteLocalFiles)(filesPath);
            }
        });
        this.getPost = (req, res) => __awaiter(this, void 0, void 0, function* () {
            try {
                const error = (0, express_validator_1.validationResult)(req);
                if (!error.isEmpty()) {
                    return this.apiRes.validationErrorRes(res, error.array());
                }
                const postList = yield this.adsPostSchema
                    .find()
                    .populate("uid", "name profileImage status");
                return this.apiRes.successResData(res, "Post List send successfully", postList);
            }
            catch (error) {
                return this.apiRes.catchError(res);
            }
        });
        this.getPostByUserId = (req, res) => __awaiter(this, void 0, void 0, function* () {
            try {
                const error = (0, express_validator_1.validationResult)(req);
                if (!error.isEmpty()) {
                    return this.apiRes.validationErrorRes(res, error.array());
                }
                const { uid, type, mainCats, subCats } = req.body;
                const postList = yield this.adsPostService.getPostByUserId(uid, type, mainCats, subCats);
                // const filter: any = [];
                // if (mainCats) {
                //   filter.push({
                //     $match: {
                //       mainCatId: {
                //         $in: mainCats.map((id: any) => new mongoose.Types.ObjectId(id)),
                //       },
                //     },
                //   });
                // }
                // if (subCats) {
                //   filter.push({
                //     $match: {
                //       subCatId: {
                //         $in: subCats.map((id: any) => new mongoose.Types.ObjectId(id)),
                //       },
                //     },
                //   });
                // }
                // // this is for if request for MyAds
                // type === "myads" &&
                //   filter.push({ $match: { uid: new mongoose.Types.ObjectId(uid) } });
                // filter.push({
                //   $lookup: {
                //     from: "users",
                //     localField: "uid",
                //     foreignField: "_id",
                //     as: "uid",
                //   },
                // });
                // filter.push({
                //   $project: {
                //     title: 1,
                //     userInfo: {
                //       _id: { $arrayElemAt: ["$uid._id", 0] },
                //       name: { $arrayElemAt: ["$uid.name", 0] },
                //       profileImage: { $arrayElemAt: ["$uid.profileImage", 0] },
                //       status: { $arrayElemAt: ["$uid.status", 0] },
                //     },
                //     description: 1,
                //     imageUrl: 1,
                //     price: 1,
                //     location: 1,
                //     brandId: 1,
                //     additionalDetails: 1,
                //     isActive: 1,
                //     views: { $size: "$views" },
                //     isLike: {
                //       $in: [new mongoose.Types.ObjectId(uid), "$likes"],
                //     },
                //     createdAt: 1,
                //     updatedAt: 1,
                //     isSoldOut: 1,
                //     isDeleted: 1,
                //   },
                // });
                // // this is for if request for favorites only
                // type === "favorites" && filter.push({ $match: { isLike: true } });
                // const postList = await this.adsPostSchema.aggregate(filter);
                return this.apiRes.successResData(res, "Post List send successfully", postList);
            }
            catch (error) {
                return this.apiRes.catchError(res);
            }
        });
        this.addViewReaction = (req, res) => __awaiter(this, void 0, void 0, function* () {
            try {
                const error = (0, express_validator_1.validationResult)(req);
                if (!error.isEmpty()) {
                    return this.apiRes.validationErrorRes(res, error.array());
                }
                const { uid, id } = req.body;
                const postData = yield this.adsPostSchema.findByIdAndUpdate(id, {
                    $addToSet: { views: uid },
                });
                return this.apiRes.successResData(res, "Post List send successfully", postData);
            }
            catch (error) { }
        });
        this.addLikeAction = (req, res) => __awaiter(this, void 0, void 0, function* () {
            try {
                const error = (0, express_validator_1.validationResult)(req);
                if (!error.isEmpty()) {
                    return this.apiRes.validationErrorRes(res, error.array());
                }
                const { uid, id, status } = req.body;
                const data = status
                    ? { $addToSet: { likes: uid } }
                    : { $pull: { likes: uid } };
                yield this.adsPostSchema.findByIdAndUpdate(id, data);
                return this.apiRes.successRes(res, "Post List send successfully");
            }
            catch (error) { }
        });
    }
}
exports.default = AdsPostController;
//# sourceMappingURL=adsPost.controller.js.map