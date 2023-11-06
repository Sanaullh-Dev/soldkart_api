"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
class ResponseService {
    successRes(res, msg) {
        var data = { status: true, message: msg };
        return res.status(200).json(data);
    }
    successResData(res, msg, data) {
        var resData = { status: true, message: msg, data: data };
        return res.status(200).json(resData);
    }
    errorResponse(res, msg) {
        var data = { status: false, message: msg };
        return res.status(500).json(data);
    }
    catchError(res) {
        var data = { status: false, message: "Internal Server Error" };
        return res.status(500).json(data);
    }
    notFoundRes(res, msg) {
        var data = { status: false, message: msg };
        return res.status(404).json(data);
    }
    validationErrorData(res, msg, data) {
        var resData = { status: false, message: msg, data: data };
        return res.status(400).json(resData);
    }
    unauthorizedRes(res, msg) {
        var data = { status: false, message: msg };
        return res.status(401).json(data);
    }
    validationErrorRes(res, errors) {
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
exports.default = ResponseService;
//# sourceMappingURL=response.service.js.map