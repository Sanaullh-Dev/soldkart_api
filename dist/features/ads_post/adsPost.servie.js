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
const response_service_1 = require("../../services/response.service");
const adsPost_schema_1 = require("../../schema/adsPost.schema");
const mongoose_1 = require("mongoose");
class AdsPostService {
    constructor() {
        this.apiRes = new response_service_1.default();
        this.adsPostSchema = adsPost_schema_1.default;
    }
    getPostByUserId(uid, type, mainCats, subCats) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const filter = [];
                if (mainCats) {
                    filter.push({
                        $match: {
                            mainCatId: {
                                $in: mainCats.map((id) => new mongoose_1.default.Types.ObjectId(id)),
                            },
                        },
                    });
                }
                if (subCats) {
                    filter.push({
                        $match: {
                            subCatId: {
                                $in: subCats.map((id) => new mongoose_1.default.Types.ObjectId(id)),
                            },
                        },
                    });
                }
                // this is for if request for MyAds
                type === "myads" &&
                    filter.push({ $match: { uid: new mongoose_1.default.Types.ObjectId(uid) } });
                filter.push({
                    $lookup: {
                        from: "users",
                        localField: "uid",
                        foreignField: "_id",
                        as: "uid",
                    },
                });
                filter.push({
                    $project: {
                        title: 1,
                        userInfo: {
                            _id: { $arrayElemAt: ["$uid._id", 0] },
                            name: { $arrayElemAt: ["$uid.name", 0] },
                            profileImage: { $arrayElemAt: ["$uid.profileImage", 0] },
                            status: { $arrayElemAt: ["$uid.status", 0] },
                        },
                        description: 1,
                        imageUrl: 1,
                        price: 1,
                        location: 1,
                        brandId: 1,
                        additionalDetails: 1,
                        isActive: 1,
                        views: { $size: "$views" },
                        isLike: {
                            $in: [new mongoose_1.default.Types.ObjectId(uid), "$likes"],
                        },
                        createdAt: 1,
                        updatedAt: 1,
                        isSoldOut: 1,
                        isDeleted: 1,
                    },
                });
                // this is for if request for favorites only
                type === "favorites" && filter.push({ $match: { isLike: true } });
                const postList = yield this.adsPostSchema.aggregate(filter);
                return postList ? postList : null;
            }
            catch (error) {
                return null;
            }
        });
    }
}
exports.default = AdsPostService;
//# sourceMappingURL=adsPost.servie.js.map