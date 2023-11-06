"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express = require("express");
const user_controller_1 = require("./user.controller");
const user_validator_1 = require("./user.validator");
const userAuth_service_1 = require("../../services/userAuth.service");
class UserRoute {
    constructor() {
        this.controller = new user_controller_1.default();
        this.validator = new user_validator_1.default();
        this.userAuth = new userAuth_service_1.default();
        this.express = express();
        this.initializeRoutes();
    }
    initializeRoutes() {
        this.express.post("/getUserData", this.validator.getUserDataValidation, this.userAuth.verifyToken, this.controller.getUserData);
        this.express.post("/saveUserData", 
        // this.validator.savePost,
        // this.userAuth.verifyToken,
        this.controller.saveUserData);
    }
}
exports.default = new UserRoute().express;
//# sourceMappingURL=user.router.js.map