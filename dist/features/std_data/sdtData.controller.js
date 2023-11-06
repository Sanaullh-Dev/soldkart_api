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
const mongoose_1 = require("mongoose");
const category_schema_1 = require("../../schema/category.schema");
const response_service_1 = require("../../services/response.service");
const { validationResult } = require("express-validator");
const subCategory_schema_1 = require("../../schema/subCategory.schema");
const locations_schema_1 = require("../../schema/locations.schema");
const brand_schema_1 = require("../../schema/brand.schema");
const additionalDetails_schema_1 = require("../../schema/additionalDetails.schema");
class StdController {
    constructor() {
        this.apiRes = new response_service_1.default();
        this.addCategory = (req, res, next) => __awaiter(this, void 0, void 0, function* () {
            try {
                const error = validationResult(req);
                if (!error.isEmpty()) {
                    return this.apiRes.validationErrorRes(res, error.array());
                }
                const { name } = req.body;
                new category_schema_1.default({
                    name: name,
                })
                    .save()
                    .then((result) => {
                    return this.apiRes.successRes(res, "New Category Added successfully");
                })
                    .catch((error) => {
                    return this.apiRes.errorResponse(res, error);
                });
            }
            catch (error) { }
        });
        this.getCategory = (req, res, next) => __awaiter(this, void 0, void 0, function* () {
            try {
                const error = validationResult(req);
                if (!error.isEmpty()) {
                    return this.apiRes.validationErrorRes(res, error.array());
                }
                // const { id } = req.body;
                // const filter = id ? { _id: id } : {};
                category_schema_1.default.aggregate([
                    {
                        $lookup: {
                            from: "subcategories",
                            localField: "_id",
                            foreignField: "mainCatId",
                            as: "subCate",
                        },
                    },
                    { $unwind: "$subCate" },
                    {
                        $lookup: {
                            from: "categories",
                            localField: "subCate.mainCatId",
                            foreignField: "_id",
                            as: "manCat"
                        }
                    },
                    { $unwind: "$manCat" },
                    {
                        $project: {
                            "manCat.imageUrl": 0,
                            "manCat.isActive": 0
                        }
                    },
                    {
                        $group: {
                            _id: "$_id",
                            name: { $first: "$name" },
                            mainCatId: { $first: "$_id" },
                            imageUrl: { $first: "$imageUrl" },
                            isActive: { $first: "$isActive" },
                            orderNo: { $first: "$orderNo" },
                            subCate: {
                                $push: {
                                    _id: "$subCate._id",
                                    name: "$subCate.name",
                                    mainCatId: "$subCate.mainCatId",
                                    isActive: "$subCate.isActive",
                                    manCatName: "$manCat.name"
                                }
                            }
                        }
                    },
                    { $sort: { "orderNo": 1 } }
                    // {
                    //   $project: {
                    //     _id: 1,
                    //     name: 1,
                    //     imageUrl: 1,
                    //     isActive: 1,
                    //     subCate: {
                    //       $ifNull: ["$subCate", []],
                    //     },
                    //   },
                    // },
                ]).then((data) => {
                    data.length > 0
                        ? this.apiRes.successResData(res, "Main Category", data)
                        : this.apiRes.notFoundRes(res, "Category Not Found");
                });
            }
            catch (error) {
                next(error);
            }
        });
        this.addSubCategory = (req, res, next) => __awaiter(this, void 0, void 0, function* () {
            try {
                const error = validationResult(req);
                if (!error.isEmpty()) {
                    return this.apiRes.validationErrorRes(res, error.array());
                }
                const { name, categoryId } = req.body;
                var subCategory = new subCategory_schema_1.default({
                    name: name,
                    mainCatId: categoryId,
                });
                subCategory
                    .save()
                    .then((result) => {
                    return this.apiRes.successRes(res, "New Sub-Category Added successfully");
                })
                    .catch((error) => {
                    return this.apiRes.errorResponse(res, error);
                });
            }
            catch (error) {
                next(error);
            }
        });
        this.getSubCategory = (req, res, next) => {
            try {
                const error = validationResult(req);
                if (!error.isEmpty()) {
                    return this.apiRes.validationErrorRes(res, error.array());
                }
                const { mainCatId, subCateId } = req.body;
                let filter = {};
                if (mainCatId) {
                    filter.mainCatId = new mongoose_1.default.Types.ObjectId(mainCatId);
                }
                if (subCateId) {
                    filter._id = new mongoose_1.default.Types.ObjectId(subCateId);
                }
                subCategory_schema_1.default.find(filter).then((data) => data
                    ? this.apiRes.successResData(res, "Sub Category", data)
                    : this.apiRes.notFoundRes(res, "Sub Category Not Found"));
            }
            catch (error) {
                next(error);
            }
        };
        this.getState = (req, res, next) => {
            try {
                locations_schema_1.default.aggregate([{ $project: { name: 1 } }]).then((data) => data
                    ? this.apiRes.successResData(res, "States", data)
                    : this.apiRes.notFoundRes(res, "State Not Found"));
            }
            catch (error) {
                next(error);
            }
        };
        this.getDistricts = (req, res, next) => {
            try {
                const error = validationResult(req);
                if (!error.isEmpty()) {
                    return this.apiRes.validationErrorRes(res, error.array());
                }
                const { stateId } = req.body;
                locations_schema_1.default.find({ _id: stateId }, { name: 1, districts: 1 }).then((data) => data
                    ? this.apiRes.successResData(res, "Districts", data)
                    : this.apiRes.notFoundRes(res, "Districts Not Found"));
            }
            catch (error) {
                next(error);
            }
        };
        this.getCity = (req, res, next) => {
            try {
                const error = validationResult(req);
                if (!error.isEmpty()) {
                    return this.apiRes.validationErrorRes(res, error.array());
                }
                const { stateId } = req.body;
                locations_schema_1.default.findOne({ _id: stateId }, { name: 1, cities: 1 }).then((data) => data
                    ? this.apiRes.successResData(res, "Cities List", data.cities)
                    : this.apiRes.notFoundRes(res, "Cities List Not Found"));
            }
            catch (error) {
                next(error);
            }
        };
        this.getBrandName = (req, res, next) => {
            try {
                const error = validationResult(req);
                if (!error.isEmpty()) {
                    return this.apiRes.validationErrorRes(res, error.array());
                }
                const { mainCatId, id, mainCatIdList } = req.body;
                let filter = {};
                if (id) {
                    filter._id = new mongoose_1.default.Types.ObjectId(id);
                }
                if (mainCatId) {
                    filter.mainCatId = new mongoose_1.default.Types.ObjectId(mainCatId);
                }
                else if (mainCatIdList) {
                    filter.mainCatId = { "$in": mainCatIdList };
                }
                brand_schema_1.default.find(filter, { name: 1 })
                    .populate("mainCatId", "name")
                    .then((data) => data
                    ? this.apiRes.successResData(res, "Brand Name list", data)
                    : this.apiRes.notFoundRes(res, "Brand Name Not Found"));
            }
            catch (error) {
                next(error);
            }
        };
        this.getAdditionalDetails = (req, res, next) => {
            try {
                const error = validationResult(req);
                if (!error.isEmpty()) {
                    return this.apiRes.validationErrorRes(res, error.array());
                }
                const { mainCatId, subCatId } = req.body;
                let filter = {};
                filter.mainCatId = new mongoose_1.default.Types.ObjectId(mainCatId);
                filter.subCatId = { $in: [new mongoose_1.default.Types.ObjectId(subCatId)] };
                additionalDetails_schema_1.default.findOne(filter).then((data) => data
                    ? this.apiRes.successResData(res, "Additional Details", data)
                    : this.apiRes.notFoundRes(res, "Additional Details Not Found"));
            }
            catch (error) {
                next(error);
            }
        };
    }
}
exports.default = StdController;
//# sourceMappingURL=sdtData.controller.js.map