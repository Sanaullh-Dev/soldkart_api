const { validationResult } = require("express-validator");
const apiResponse = require("../../helpers/apiResponse");
const userModel = require("../../models/userModel");

exports.getUserData = (req, res) => {
  const error = validationResult(req);

  if (!error.isEmpty()) {
    return apiResponse.validationErrorResponse(res, error.array());
  }
  const { id } = req.body;

  userModel.findById(id).then((data) => {
    if (data) {
      apiResponse.successResponseWithData(
        res,
        "User data send successfully",
        data
      );
    } else {
      apiResponse.notFoundResponse(res, "User not found");
    }
  });
};
