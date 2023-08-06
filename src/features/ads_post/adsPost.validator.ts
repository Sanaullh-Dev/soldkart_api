const { body, check } = require("express-validator");
const { numberOnly, vailEmail } = require("../../utility/rxgExpress");

class AdsPostValidator {
//   public getUserDataValidation = [
//     check("id", "User id is Empty").not().isEmpty(),
//   ];
public savePost = [
    check("title", "Title is Required").not().isEmpty(),
    check("description", "Description is Required").not().isEmpty(),
    check("imageUrl", "At list one Post Image is Required").not().isEmpty(),
    check("price", "Price is Required").not().isEmpty(),
    check("location", "Location is Required").not().isEmpty(),
    check("mainCatId", "Main Category Id is Required").not().isEmpty(),
    check("subCatId", "Sub Category Id is Required").not().isEmpty(),
    check("brandId", "Brand Id is Required").not().isEmpty(),
  ];
}

export default AdsPostValidator;