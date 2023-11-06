"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express = require("express");
const stdData_validator_1 = require("./stdData.validator");
const sdtData_controller_1 = require("./sdtData.controller");
class StdDataRoute {
    constructor() {
        this.controller = new sdtData_controller_1.default();
        this.validator = new stdData_validator_1.default();
        this.express = express();
        this.middleware();
        this.initializeRoutes();
    }
    // Configure Express middleware.
    middleware() { }
    initializeRoutes() {
        this.express.post("/addCategory", this.validator.category, this.controller.addCategory);
        this.express.post("/getCategory", this.controller.getCategory);
        this.express.post("/addSubCategory", this.validator.subCategory, this.controller.addSubCategory);
        this.express.post("/getSubCategory", this.controller.getSubCategory);
        this.express.post("/getState", this.controller.getState);
        this.express.post("/getDistricts", this.validator.getDistrictsValid, this.controller.getDistricts);
        this.express.post("/getCities", this.validator.getDistrictsValid, this.controller.getCity);
        this.express.post("/getBrandName", this.controller.getBrandName);
        this.express.post("/getAdditionalDetails", this.validator.getAdditionalDetailsValid, this.controller.getAdditionalDetails);
    }
}
exports.default = new StdDataRoute().express;
//# sourceMappingURL=stdData.router.js.map