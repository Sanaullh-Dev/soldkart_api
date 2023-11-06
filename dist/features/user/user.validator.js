"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const { check } = require("express-validator");
class UserValidator {
    constructor() {
        this.getUserDataValidation = [
            check("id", "User id is Empty").not().isEmpty(),
        ];
        this.savePost = [
            check("id", "User id is Empty").not().isEmpty(),
            check("name", "Name is Required").not().isEmpty(),
        ];
    }
}
exports.default = UserValidator;
//# sourceMappingURL=user.validator.js.map