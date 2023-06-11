var router = require("express").Router();
const { verifyToken } = require("../../middleware/userAuth/middleware");
const {
  getUserDataValidation,
} = require("../../middleware/validation/user_validation");
const userController = require("./controller");

router.post(
  "/getUserData",
  getUserDataValidation,
  verifyToken,
  userController.getUserData
);

module.exports = router;
