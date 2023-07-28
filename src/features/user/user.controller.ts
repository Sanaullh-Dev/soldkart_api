import { NextFunction, Request, Response } from "express";
import ResponseService from "../../services/responseService";
const { validationResult } = require("express-validator");
const apiResponse = require("../../services/responseService");
import User from "../../schema/user.schema";

class UserController {
  public apiResponse = new ResponseService();

  public getUserData = async (req: Request, res: Response) => {
    const error = validationResult(req);

    if (!error.isEmpty()) {
      return apiResponse.validationErrorResponse(res, error.array());
    }
    const { id } = req.body;

    User.findById(id).then((data) => {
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
}
export default UserController;