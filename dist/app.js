"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
Object.defineProperty(exports, "__esModule", { value: true });
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const morgan = require("morgan");
const response_service_1 = require("./services/response.service");
const index_v1_route_1 = require("./features/index.v1.route");
const path = require("path");
const apiValue_1 = require("./apiValue");
const dotenv = require("dotenv");
dotenv.config({ path: '.env' });
class App {
    constructor() {
        this.apiResponse = new response_service_1.default();
        this.apiValue = new apiValue_1.default();
        this.express = express();
        this.port = this.apiValue.port;
        this.connectToDatabase();
        this.initializeMiddleware();
        this.routes();
    }
    connectToDatabase() {
        return __awaiter(this, void 0, void 0, function* () {
            const options = { useNewUrlParser: true, useUnifiedTopology: true };
            yield mongoose
                .connect(this.apiValue.mongoDbUrl, options)
                .then(() => {
                //don't show the log when it is test
                if (process.env.NODE_ENV === "dev") {
                    console.log("Connected to %s", this.apiValue.mongoDbUrl);
                    console.log("App is running ... \n");
                    console.log("Press CTRL + C to stop the process. \n");
                }
            })
                .catch((err) => {
                console.error("App starting error:", err.message);
                process.exit(1);
            });
        });
    }
    initializeMiddleware() {
        this.express.use(morgan("dev"));
        this.express.use(express.json());
        this.express.use(express.urlencoded({ extended: false }));
        this.express.use(cors());
        this.express.use(cors({ origin: true, credentials: true }));
        this.express.use("/upload/ads_images", express.static("upload/ads_images"));
        this.express.use("/upload/profile_images", express.static("upload/profile_images"));
        this.express.use("/assets", express.static(path.join(__dirname, "assets")));
    }
    routes() {
        // user route
        this.express.use("/api/v1", index_v1_route_1.default);
        this.express.get("/", (req, res, next) => {
            res.send("Welcome to Soldkart");
        });
        this.express.use((error, req, res) => {
            if (error.name == "UnauthorizedError") {
                return this.apiResponse.unauthorizedRes(res, error.message);
            }
        });
        // throw 404 if URL not found
        this.express.all("*", (req, res) => {
            return this.apiResponse.notFoundRes(res, "Page not found");
        });
    }
}
exports.default = new App().express;
//# sourceMappingURL=app.js.map