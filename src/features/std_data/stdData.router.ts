import * as express from "express";
import StdValidator from "./stdData.validator";
import StdController from "./sdtData.controller";

class StdDataRoute {
  public express: express.Application;
  public controller = new StdController();
  public validator = new StdValidator();

  constructor() {
    this.express = express();
    this.middleware();
    this.initializeRoutes();
  
  }

  // Configure Express middleware.
  private middleware(): void {}

  private initializeRoutes(): void {
    this.express.post(
      "/addCategory",
      this.validator.category,
      this.controller.addCategory
    );

    this.express.post("/getCategory", this.controller.getCategory);

    this.express.post(
      "/addSubCategory",
      this.validator.subCategory,
      this.controller.addSubCategory
    );

    this.express.post("/getSubCategory", this.controller.getSubCategory);

    this.express.post("/getState", this.controller.getState);

    this.express.post(
      "/getDistricts",
      this.validator.getDistrictsValid,
      this.controller.getDistricts
    );

    this.express.post(
      "/getCities",
      this.validator.getDistrictsValid,
      this.controller.getCity
    );

    this.express.post("/getBrandName", this.controller.getBrandName);

    this.express.post(
      "/getAdditionalDetails",
      this.validator.getAdditionalDetailsValid,
      this.controller.getAdditionalDetails
    );
  }
}

export default new StdDataRoute().express;
