const { body, check } = require("express-validator");
const apiResponse = require("../../services/responseService");

class StdValidator {
  
  public category = [check("name", "Category Name not given").not().isEmpty()];

  public getCategory = [check("id", "Category Id not given").not().isEmpty()];

  public subCategory = [
    check("name", "Category Name not given").not().isEmpty(),
    check("categoryId", "Category Name not given").not().isEmpty(),
  ];

  public getSubCategory = [
    check("categoryId", "Main Category Id not given").not().isEmpty(),
  ];

  public getDistrictsValid = [
    check("stateId", "State Id not given").not().isEmpty(),
  ];

  public getBrandValid = [
    check("mainCatId", "Category Id not given").not().isEmpty(),
  ];

  public getAdditionalDetailsValid = [
    check("mainCatId", "State Id not given").not().isEmpty(),
    check("subCatId", "State Id not given").not().isEmpty(),
  ];
}

export default StdValidator;
