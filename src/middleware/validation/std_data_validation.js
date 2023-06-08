const { body, check } = require("express-validator");
const apiResponse = require("../../helpers/apiResponse");
// const { numberOnly, vailEmail } = require("../../utility/rxgExpress");

exports.category = [
  check("name", "Category Name is Empty").not().isEmpty()
];
exports.getCategory = [
  check("id", "Category Id is Empty").not().isEmpty()
];

exports.subCategory = [
  check("name", "Category Name is Empty").not().isEmpty(),
  check("categoryId", "Category Name is Empty").not().isEmpty()
];

exports.getSubCategory = [
  // check("sudCatId", "Sub-Category Id is Empty").not().isEmpty(),
  check("categoryId", "Main Category Id is Empty").not().isEmpty()
];