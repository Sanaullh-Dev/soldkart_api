import { NextFunction, Request, Response } from "express";
import * as express from "express";

var router : express.Router = express.Router();

/* GET home page. */
router.get("", (req: Request, res: Response, next: NextFunction) => {
  res.send("Welcome to Soldkart");
});

export default router;
