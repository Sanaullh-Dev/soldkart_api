const { body, check } = require("express-validator");
const apiResponse = require("../../helpers/apiResponse");
// const { numberOnly, vailEmail } = require("../../utility/rxgExpress");

exports.category = [
  check("name", "Category Name not given").not().isEmpty()
];
exports.getCategory = [
  check("id", "Category Id not given").not().isEmpty()
];

exports.subCategory = [
  check("name", "Category Name not given").not().isEmpty(),
  check("categoryId", "Category Name not given").not().isEmpty()
];

exports.getSubCategory = [
  check("categoryId", "Main Category Id not given").not().isEmpty()
];

exports.getDistrictsValid = [
  check("stateId", "State Id not given").not().isEmpty()
];

exports.getBrandValid = [
  check("mainCatId", "Category Id not given").not().isEmpty()
];


exports.getAdditionalDetailsValid = [
  check("mainCatId", "State Id not given").not().isEmpty(),
  check("subCatId", "State Id not given").not().isEmpty()
];