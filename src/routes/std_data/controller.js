const { validationResult } = require("express-validator");
const apiResponse = require("../../helpers/apiResponse");
const CategoryModel = require("../../models/categoryModel");
const SubCategoryModel = require("../../models/subCategoryModel");
const CityModel = require("../../models/cityModel");
const mongoose = require("mongoose");
const subCategoryModel = require("../../models/subCategoryModel");

exports.addCategory = (req, res, next) => {
  const error = validationResult(req);

  if (!error.isEmpty()) {
    return apiResponse.validationErrorResponse(res, error.array());
  }

  const { name } = req.body;

  var category = new CategoryModel({
    name: name,
  });

  category
    .save()
    .then((result) => {
      return apiResponse.successResponse(
        res,
        "New Category Added successfully"
      );
    })
    .catch((error) => {
      return apiResponse.ErrorResponse(res, err);
    });
};

exports.getCategory = (req, res, next) => {
  const error = validationResult(req);

  if (!error.isEmpty()) {
    return apiResponse.validationErrorResponse(res, error.array());
  }

  const { id } = req.body;
  const filter = id ? { _id: id } : {};
  console.log(filter);

  CategoryModel.find(filter).then((data) => {
    if (data.length > 0) {
      return apiResponse.successResponseWithData(res, "Main Category", data);
    }
    return apiResponse.notFoundResponse(res, "Category Not Found");
  });
};

exports.addSubCategory = (req, res, next) => {
  const error = validationResult(req);

  if (!error.isEmpty()) {
    return apiResponse.validationErrorResponse(res, error.array());
  }

  const { name, categoryId } = req.body;

  var subCategory = new SubCategoryModel({
    name: name,
    mainCatId: categoryId
  });

  subCategory
    .save()
    .then((result) => {
      return apiResponse.successResponse(
        res,
        "New Sub-Category Added successfully"
      );
    })
    .catch((error) => {
      return apiResponse.ErrorResponse(res, error);
    });
};

exports.getSubCategory = (req, res, next) => {
  const error = validationResult(req);

  if (!error.isEmpty()) {
    return apiResponse.validationErrorResponse(res, error.array());
  }

  const { mainCatId, subCateId } = req.body;
  
  let filter = {};

  if(mainCatId){
    filter.mainCatId = new mongoose.Types.ObjectId(mainCatId);
  }
  if(subCateId){
    filter._id = new mongoose.Types.ObjectId(subCateId);
  }

  subCategoryModel.find(filter).then((data) => {
    if (data) {
      return apiResponse.successResponseWithData(res, "Sub Category", data);
    }
    return apiResponse.notFoundResponse(res, "Sub Category Not Found");
  });
};



