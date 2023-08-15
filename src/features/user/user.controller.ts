import { NextFunction, Request, Response } from "express";
import ResponseService from "../../services/responseService";
const { validationResult } = require("express-validator");
const apiRes = require("../../services/responseService");
import User from "../../schema/user.schema";

class UserController {
  public apiRes = new ResponseService();

  public getUserData = async (req: Request, res: Response) => {
    const error = validationResult(req);

    if (!error.isEmpty()) {
      return apiRes.validationErrorRes(res, error.array());
    }
    const { id } = req.body;

    User.findById(id).then((data) => {
      if (data) {
        apiRes.successResData(
          res,
          "User data send successfully",
          data
        );
      } else {
        apiRes.notFoundRes(res, "User not found");
      }
    });
  };
}
export default UserController;