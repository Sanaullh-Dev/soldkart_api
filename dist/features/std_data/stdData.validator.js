"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const { body, check } = require("express-validator");
class StdValidator {
    constructor() {
        this.category = [check("name", "Category Name not given").not().isEmpty()];
        this.getCategory = [check("id", "Category Id not given").not().isEmpty()];
        this.subCategory = [
            check("name", "Category Name not given").not().isEmpty(),
            check("categoryId", "Category Name not given").not().isEmpty(),
        ];
        this.getSubCategory = [
            check("categoryId", "Main Category Id not given").not().isEmpty(),
        ];
        this.getDistrictsValid = [
            check("stateId", "State Id not given").not().isEmpty(),
        ];
        this.getBrandValid = [
            check("mainCatId", "Category Id not given").not().isEmpty(),
        ];
        this.getAdditionalDetailsValid = [
            check("mainCatId", "State Id not given").not().isEmpty(),
            check("subCatId", "State Id not given").not().isEmpty(),
        ];
    }
}
exports.default = StdValidator;
//# sourceMappingURL=stdData.validator.js.map