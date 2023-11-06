"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const { check } = require("express-validator");
class AdsPostValidator {
    constructor() {
        //   public getUserDataValidation = [
        //     check("id", "User id is Empty").not().isEmpty(),
        //   ];
        this.savePost = [
            check("title", "Title is Required").not().isEmpty(),
            check("description", "Description is Required").not().isEmpty(),
            check("imageUrl", "At list one Post Image is Required").not().isEmpty(),
            check("price", "Price is Required").not().isEmpty(),
            check("location", "Location is Required").not().isEmpty(),
            check("mainCatId", "Main Category Id is Required").not().isEmpty(),
            check("subCatId", "Sub Category Id is Required").not().isEmpty(),
            check("brandId", "Brand Id is Required").not().isEmpty(),
        ];
        this.getPostByUserId = [
            check("uid", "User Id is Empty").not().isEmpty(),
        ];
        this.addUserReactionValidation = [
            check("id", "Ads Post Id is Empty").not().isEmpty(),
            check("uid", "User Id is Empty").not().isEmpty(),
        ];
    }
}
exports.default = AdsPostValidator;
//# sourceMappingURL=adsPost.validator.js.map