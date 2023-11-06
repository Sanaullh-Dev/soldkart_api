import * as express from "express";
import * as cors from "cors";
import * as mongoose from "mongoose";
import * as morgan from "morgan";
import { Request, Response } from "express";
import ResponseService from "./services/response.service";
import IndexRouteV1 from "./features/index.v1.route";
import path = require("path");
import ApiValues from './apiValue';
import * as dotenv from "dotenv";
dotenv.config({path: '.env'});

class App {
  public express: express.Application;
  public port: string | number;
  public env: boolean;
  public apiResponse = new ResponseService();
  public apiValue = new ApiValues();

  constructor() {
    this.express = express();
    this.port = this.apiValue.port;
    this.connectToDatabase();
    this.initializeMiddleware();
    this.routes();
   
  }

  private async connectToDatabase() {
    
    const options: any = { useNewUrlParser: true, useUnifiedTopology: true };       
    
    await mongoose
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
  }

  private initializeMiddleware() {
    this.express.use(morgan("dev"));
    this.express.use(express.json());
    this.express.use(express.urlencoded({ extended: false }));
    this.express.use(cors());
    this.express.use(cors({ origin: true, credentials: true })); 
    this.express.use("/upload/ads_images", express.static("upload/ads_images"));
    this.express.use("/upload/profile_images", express.static("upload/profile_images"));
    this.express.use(
      "/assets",
      express.static(path.join(__dirname, "assets"))
    );   
  }

  private routes(): void {
    // user route
    this.express.use("/api/v1", IndexRouteV1);
    
    this.express.get("/", (req, res, next) => {
      res.send("Welcome to Soldkart");
    });

    this.express.use((error: any, req: Request, res: Response) => {
      if (error.name == "UnauthorizedError") {
        return this.apiResponse.unauthorizedRes(res, error.message);
      }
    }); 

    // throw 404 if URL not found
    this.express.all("*", (req: Request, res: Response) => {
      return this.apiResponse.notFoundRes(res, "Page not found");
    });
  }
}

export default new App().express;
