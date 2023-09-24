class ApiValues {
  //api server environment dev/uat/pro
  public currentEnv : string = process.env.NODE_ENV;

  private ports : any = {
    "dev": process.env.PORT_DEV,
    "uat": process.env.PORT_DEV,
    "prod": process.env.PORT_DEV,
  };

  private mongoDbUrls : any = {
    dev: process.env.MONGO_URL_DEV,
    uat: process.env.MONGO_URL_UAT,
    prod: process.env.MONGO_URL_PRO,
  };


  public port : string = this.ports[this.currentEnv];
  public mongoDbUrl : string = this.mongoDbUrls[this.currentEnv];

}

export default ApiValues;