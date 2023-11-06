"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const response_service_1 = require("./response.service");
const jwt = require("jsonwebtoken");
class UserAuth {
    constructor() {
        this.apiResponse = new response_service_1.default();
        this.createToken = (data) => {
            var token = jwt.sign(data, process.env.JWT_KEY);
            return token;
        };
        this.verifyToken = (req, res, next) => {
            const authHeader = req.headers.authorization;
            if (authHeader) {
                const theToken = req.headers.authorization.split("")[1];
                jwt.verify(theToken, process.env.JWT_KEY, (err, user) => {
                    if (err) {
                        return this.apiResponse.unauthorizedRes(res, "Invalid Token provide");
                    }
                    req.body.userAuthId = user;
                    next();
                });
            }
            this.apiResponse.validationErrorRes(res, [{
                    message: "Auth header not provided",
                }]);
        };
    }
}
exports.default = UserAuth;
//# sourceMappingURL=userAuth.service.js.map