const { check } = require("express-validator");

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
    check("mainCatId", "Main Category is Required").not().isEmpty(),
    check("subCatId", "Sub Category is Required").not().isEmpty(),
    // check("brandId", "Brand Id is Required").not().isEmpty(),
  ];

  public getPostByUserId = [
    check("uid", "User Id is Empty").not().isEmpty(),
  ];

  public addUserReactionValidation = [
    check("postId", "Ads Post Id is Empty").not().isEmpty(),
    check("userId", "User Id is Empty").not().isEmpty(),
  ];
}

export default AdsPostValidator;
