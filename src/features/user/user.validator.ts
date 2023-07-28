const { body, check } = require("express-validator");
const { numberOnly, vailEmail } = require("../../utility/rxgExpress");

class UserValidator {
  public getUserDataValidation = [
    check("id", "User id is Empty").not().isEmpty(),
  ];
}

export default UserValidator;