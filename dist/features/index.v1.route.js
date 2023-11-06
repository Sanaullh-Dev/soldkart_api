"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express = require("express");
const stdData_router_1 = require("./std_data/stdData.router");
const login_router_1 = require("./login/login.router");
const user_router_1 = require("./user/user.router");
const home_routs_1 = require("./home.routs");
const adsPost_router_1 = require("./ads_post/adsPost.router");
class IndexRouteV1 {
    constructor() {
        this.express = express();
        this.routes();
    }
    routes() {
        //home
        this.express.use("/", home_routs_1.default);
        this.express.use("/std_data", stdData_router_1.default);
        this.express.use("/login", login_router_1.default);
        this.express.use("/ads_post", adsPost_router_1.default);
        this.express.use("/user", user_router_1.default);
    }
}
exports.default = new IndexRouteV1().express;
//# sourceMappingURL=index.v1.route.js.map