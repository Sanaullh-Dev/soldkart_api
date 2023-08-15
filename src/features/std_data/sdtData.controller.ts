import { NextFunction, Request, Response } from "express";
import mongoose from "mongoose";
import CategorySchema from "../../schema/category.schema";
import ResponseService from "../../services/responseService";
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
          return this.apiRes.successRes(
            res,
            "New Category Added successfully"
          );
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

      const { id } = req.body;
      const filter = id ? { _id: id } : {};

      CategorySchema.find(filter).then((data) => {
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
          ? this.apiRes.successResData(
              res,
              "Cities List",
              data.cities
            )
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
      const { mainCatId, id } = req.body;

      let filter: any = {};

      if (mainCatId) {
        filter.mainCatId = new mongoose.Types.ObjectId(mainCatId);
      }
      if (id) {
        filter._id = new mongoose.Types.ObjectId(id);
      }
      Brand.find(filter, { name: 1 }).then((data) =>
        data
          ? this.apiRes.successResData(
              res,
              "Brand Name list",
              data
            )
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
          ? this.apiRes.successResData(
              res,
              "Additional Details",
              data
            )
          : this.apiRes.notFoundRes(
              res,
              "Additional Details Not Found"
            )
      );
    } catch (error) {
      next(error);
    }
  };
}

export default StdController;
