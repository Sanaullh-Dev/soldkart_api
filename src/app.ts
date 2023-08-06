import * as express from "express";
import * as cors from "cors";
import * as mongoose from "mongoose";
import * as morgan from "morgan";
import { Request, Response } from "express";
import ResponseService from "./services/responseService";
import IndexRouteV1 from "./features/index.v1.route";
import path = require("path");

require("dotenv").config();

class App {
  public express: express.Application;
  public port: string | number;
  public env: boolean;
  public apiResponse = new ResponseService();
  

  constructor() {
    this.express = express();
    this.port = process.env.PORT || 3033;
    this.connectToDatabase();
    this.initializeMiddleware();
    this.routes();  
   

    // this.initializeRoutes(routes);
  }

  private async connectToDatabase() {
    var mongodb_url = process.env.MONGO_URL;
    const options: any = { useNewUrlParser: true, useUnifiedTopology: true };

    await mongoose
      .connect(mongodb_url, options)
      .then(() => {
        //don't show the log when it is test
        if (process.env.NODE_ENV !== "test") {
          console.log("Connected to %s", mongodb_url);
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
        return this.apiResponse.unauthorizedResponse(res, error.message);
      }
    }); 

    // throw 404 if URL not found
    this.express.all("*", (req: Request, res: Response) => {
      return this.apiResponse.notFoundResponse(res, "Page not found");
    });
  }
}

export default new App().express;
