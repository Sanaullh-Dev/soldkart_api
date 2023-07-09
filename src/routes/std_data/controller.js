const { validationResult } = require("express-validator");
const apiResponse = require("../../helpers/apiResponse");
const CategoryModel = require("../../models/categoryModel");
const SubCategoryModel = require("../../models/subCategoryModel");
const mongoose = require("mongoose");
const subCategoryModel = require("../../models/subCategoryModel");
const LocationsModel = require("../../models/locationsModel");
const brandNameModel = require("../../models/brandNameModel");
const additionalDetailsModel = require("../../models/additionalDetails");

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
    mainCatId: categoryId,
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

  if (mainCatId) {
    filter.mainCatId = new mongoose.Types.ObjectId(mainCatId);
  }
  if (subCateId) {
    filter._id = new mongoose.Types.ObjectId(subCateId);
  }

  subCategoryModel
    .find(filter)
    .then((data) =>
      data
        ? apiResponse.successResponseWithData(res, "Sub Category", data)
        : apiResponse.notFoundResponse(res, "Sub Category Not Found")
    );
};

exports.getState = (req, res, next) => {
  // const {  } = req.body;
  LocationsModel.aggregate([{ $project: { name: 1 } }]).then((data) =>
    data
      ? apiResponse.successResponseWithData(res, "States", data)
      : apiResponse.notFoundResponse(res, "State Not Found")
  );
};

exports.getDistricts = (req, res, next) => {
  const error = validationResult(req);

  if (!error.isEmpty()) {
    return apiResponse.validationErrorResponse(res, error.array());
  }

  const { stateId } = req.body;

  LocationsModel.find({ _id: stateId }, { name: 1, districts: 1 }).then(
    (data) =>
      data
        ? apiResponse.successResponseWithData(res, "Districts", data)
        : apiResponse.notFoundResponse(res, "Districts Not Found")
  );
};

exports.getCity = (req, res, next) => {
  const error = validationResult(req);

  if (!error.isEmpty()) {
    return apiResponse.validationErrorResponse(res, error.array());
  }

  const { stateId } = req.body;

  LocationsModel.findOne({ _id: stateId }, { name: 1, cities: 1 }).then(
    (data) =>
      data
        ? apiResponse.successResponseWithData(res, "Cities List", data.cities)
        : apiResponse.notFoundResponse(res, "Cities List Not Found")
  );
};

exports.getBrandName = (req, res, next) => {
  const error = validationResult(req);

  if (!error.isEmpty()) {
    return apiResponse.validationErrorResponse(res, error.array());
  }
  const { mainCatId, id } = req.body;

  let filter = {};

  if (mainCatId) {
    filter.mainCatId = new mongoose.Types.ObjectId(mainCatId);
  }
  if (id) {
    filter._id = new mongoose.Types.ObjectId(id);
  }
  brandNameModel
    .find(filter, { name: 1 })
    .then((data) =>
      data
        ? apiResponse.successResponseWithData(res, "Brand Name list", data)
        : apiResponse.notFoundResponse(res, "Brand Name Not Found")
    );
};

exports.getAdditionalDetails = (req, res, next) => {
  const error = validationResult(req);

  if (!error.isEmpty()) {
    return apiResponse.validationErrorResponse(res, error.array());
  }
  const { mainCatId, subCatId } = req.body;

  let filter = {};

  filter.mainCatId = new mongoose.Types.ObjectId(mainCatId);
  filter.subCatId = { $in: [new mongoose.Types.ObjectId(subCatId)] };

  additionalDetailsModel
    .findOne(filter)
    .then((data) =>
      data
        ? apiResponse.successResponseWithData(res, "Additional Details", data)
        : apiResponse.notFoundResponse(res, "Additional Details Not Found")
    );
};
