"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
class ApiValues {
    constructor() {
        //api server environment dev/uat/pro
        this.currentEnv = process.env.NODE_ENV;
        this.ports = {
            "dev": process.env.PORT_DEV,
            "uat": process.env.PORT_DEV,
            "prod": process.env.PORT_DEV,
        };
        this.mongoDbUrls = {
            dev: process.env.MONGO_URL_DEV,
            uat: process.env.MONGO_URL_UAT,
            prod: process.env.MONGO_URL_PRO,
        };
        this.port = this.ports[this.currentEnv];
        this.mongoDbUrl = this.mongoDbUrls[this.currentEnv];
    }
}
exports.default = ApiValues;
//# sourceMappingURL=apiValue.js.map