import { NextFunction, Request, Response } from "express";
import mongoose from "mongoose";
import CategorySchema from "../../schema/category.schema";
import ResponseService from "../../services/response.service";
const { validationResult } = require("express-validator");
import SubCategory from "../../schema/subCategory.schema";
import Locations from "../../schema/locations.schema";
import Brand from "../../schema/brand.schema";
import AdditionalDetails from "../../schema/additionalDetails.schema";

class StdController {
  public apiRes = new ResponseService();

  public addCategory = async (
    req: Request,
    res: Response,
    next: NextFunction
  ) => {
    try {
      const error = validationResult(req);

      if (!error.isEmpty()) {
        return this.apiRes.validationErrorRes(res, error.array());
      }
      const { name } = req.body;

      new CategorySchema({
        name: name,
      })
        .save()
        .then((result) => {
          return this.apiRes.successRes(res, "New Category Added successfully");
        })
        .catch((error) => {
          return this.apiRes.errorResponse(res, error);
        });
    } catch (error) {}
  };

  public getCategory = async (
    req: Request,
    res: Response,
    next: NextFunction
  ) => {
    try {
      const error = validationResult(req);

      if (!error.isEmpty()) {
        return this.apiRes.validationErrorRes(res, error.array());
      }
      // const { id } = req.body;
      // const filter = id ? { _id: id } : {};

      CategorySchema.aggregate([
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
        { $unwind: "$manCat"},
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
            brand: { $first: "$brand" },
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
        { $sort : { "orderNo" : 1 } }
      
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
    } catch (error) {
      next(error);
    }
  };

  public addSubCategory = async (
    req: Request,
    res: Response,
    next: NextFunction
  ) => {
    try {
      const error = validationResult(req);

      if (!error.isEmpty()) {
        return this.apiRes.validationErrorRes(res, error.array());
      }

      const { name, categoryId } = req.body;

      var subCategory = new SubCategory({
        name: name,
        mainCatId: categoryId,
      });

      subCategory
        .save()
        .then((result) => {
          return this.apiRes.successRes(
            res,
            "New Sub-Category Added successfully"
          );
        })
        .catch((error) => {
          return this.apiRes.errorResponse(res, error);
        });
    } catch (error) {
      next(error);
    }
  };

  public getSubCategory = (req: Request, res: Response, next: NextFunction) => {
    try {
      const error = validationResult(req);

      if (!error.isEmpty()) {
        return this.apiRes.validationErrorRes(res, error.array());
      }

      const { mainCatId, subCateId } = req.body;

      let filter: any = {};

      if (mainCatId) {
        filter.mainCatId = new mongoose.Types.ObjectId(mainCatId);
      }
      if (subCateId) {
        filter._id = new mongoose.Types.ObjectId(subCateId);
      }

      SubCategory.find(filter).then((data) =>
        data
          ? this.apiRes.successResData(res, "Sub Category", data)
          : this.apiRes.notFoundRes(res, "Sub Category Not Found")
      );
    } catch (error) {
      next(error);
    }
  };

  public getState = (req: Request, res: Response, next: NextFunction) => {
    try {
      Locations.aggregate([{ $project: { name: 1 } }]).then((data) =>
        data
          ? this.apiRes.successResData(res, "States", data)
          : this.apiRes.notFoundRes(res, "State Not Found")
      );
    } catch (error) {
      next(error);
    }
  };

  public getDistricts = (req: Request, res: Response, next: NextFunction) => {
    try {
      const error = validationResult(req);

      if (!error.isEmpty()) {
        return this.apiRes.validationErrorRes(res, error.array());
      }

      const { stateId } = req.body;

      Locations.find({ _id: stateId }, { name: 1, districts: 1 }).then((data) =>
        data
          ? this.apiRes.successResData(res, "Districts", data)
          : this.apiRes.notFoundRes(res, "Districts Not Found")
      );
    } catch (error) {
      next(error);
    }
  };

  public getCity = (req: Request, res: Response, next: NextFunction) => {
    try {
      const error = validationResult(req);

      if (!error.isEmpty()) {
        return this.apiRes.validationErrorRes(res, error.array());
      }

      const { stateId } = req.body;

      Locations.findOne({ _id: stateId }, { name: 1, cities: 1 }).then((data) =>
        data
          ? this.apiRes.successResData(res, "Cities List", data.cities)
          : this.apiRes.notFoundRes(res, "Cities List Not Found")
      );
    } catch (error) {
      next(error);
    }
  };

  public getBrandName = (req: Request, res: Response, next: NextFunction) => {
    try {
      const error = validationResult(req);

      if (!error.isEmpty()) {
        return this.apiRes.validationErrorRes(res, error.array());
      }
      const { mainCatId, id, mainCatIdList } = req.body;

      let filter: any = {};
      if (id) {
        filter._id = new mongoose.Types.ObjectId(id);
      } 

      if (mainCatId) {
        filter.mainCatId = new mongoose.Types.ObjectId(mainCatId);
      } else if(mainCatIdList){
        filter.mainCatId = { "$in" : mainCatIdList };
      }      
      Brand.find(filter, {name : 1})
      .populate("mainCatId", "name")
      .then((data) =>
        data
          ? this.apiRes.successResData(res, "Brand Name list", data)
          : this.apiRes.notFoundRes(res, "Brand Name Not Found")
      );
    } catch (error) {
      next(error);
    }
  };

  public getAdditionalDetails = (
    req: Request,
    res: Response,
    next: NextFunction
  ) => {
    try {
      const error = validationResult(req);

      if (!error.isEmpty()) {
        return this.apiRes.validationErrorRes(res, error.array());
      }
      const { mainCatId, subCatId } = req.body;

      let filter: any = {};

      filter.mainCatId = new mongoose.Types.ObjectId(mainCatId);
      filter.subCatId = { $in: [new mongoose.Types.ObjectId(subCatId)] };

      AdditionalDetails.findOne(filter).then((data) =>
        data
          ? this.apiRes.successResData(res, "Additional Details", data)
          : this.apiRes.notFoundRes(res, "Additional Details Not Found")
      );
    } catch (error) {
      next(error);
    }
  };
}

export default StdController;
