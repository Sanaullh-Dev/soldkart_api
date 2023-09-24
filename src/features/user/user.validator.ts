const { check } = require("express-validator");

class UserValidator {

  public getUserDataValidation = [
    check("id", "User id is Empty").not().isEmpty(),
  ];
}

export default UserValidator;