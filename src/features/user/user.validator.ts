const { check } = require("express-validator");

class UserValidator {

  public getUserDataValidation = [
    check("id", "User id is Empty").not().isEmpty(),
  ];

  public savePost = [
    check("id", "User id is Empty").not().isEmpty(),
    check("name", "Name is Required").not().isEmpty(),    
  ];

  public following = [
    check("userId", "User id is Empty").not().isEmpty(),
    check("followerUId", "Follower Id is Empty").not().isEmpty(),    
    check("status", "Status is  required").not().isEmpty(),    
  ];


}

export default UserValidator;