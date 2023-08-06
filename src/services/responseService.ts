import { NextFunction, Request, Response } from "express";

class ResponseService {
  
  public successResponse(res: Response, msg: string): Response {
    var data = { status: true, message: msg };
    return res.status(200).json(data);
  }

  public successResponseWithData(
    res: Response,
    msg: string,
    data: any
  ): Response {
    var resData = { status: true, message: msg, data: data };
    return res.status(200).json(resData);
  }

  public errorResponse(res: Response, msg: string): Response {
    var data = { status: false, message: msg };
    return res.status(500).json(data);
  }

  public catchError(res: Response): Response {
    var data = { status: false, message: "Internal Server Error" };
    return res.status(500).json(data);
  }

  public notFoundResponse(res: Response, msg: string): Response {
    var data = { status: false, message: msg };
    return res.status(404).json(data);
  }

  public validationErrorWithData(
    res: Response,
    msg: string,
    data: any
  ): Response {
    var resData = { status: false, message: msg, data: data };
    return res.status(400).json(resData);
  }

  public unauthorizedResponse(res: Response, msg: string): Response {
    var data = { status: false, message: msg };
    return res.status(401).json(data);
  }

  public validationErrorResponse(res: Response, errors: Array<any>): Response {
    let validationErrors;
    if (errors) {
      validationErrors = {};
      errors.forEach((error) => {
        validationErrors[error.path] = error.msg;
      });
    }
    var data = { status: false, message: validationErrors };
    return res.status(400).json(data);
  }
}

export default ResponseService;
