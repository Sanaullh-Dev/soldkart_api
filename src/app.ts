import express = require('express');
import cors = require('cors');
import mongoose = require('mongoose');
import morgan = require('morgan');
import { Request, Response } from 'express';
import ResponseService from './services/response.service';
import IndexRouteV1 from './features/index.v1.route';
import path = require('path');
import ApiValues from './apiValue';
import * as dotenv from 'dotenv';
dotenv.config({ path: '.env' });

class App {
  public app: express.Application;
  public port: string | number;
  public apiResponse = new ResponseService();
  public apiValue = new ApiValues();

  constructor() {
    this.app = express();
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
        if (process.env.NODE_ENV === 'dev') {
          console.log('Connected to %s', this.apiValue.mongoDbUrl);
          console.log('App is running ... \n');
          console.log('Press CTRL + C to stop the process. \n');
        }
      })
      .catch((err) => {
        console.error('App starting error:', err.message);
        process.exit(1);
      });
  }

  private initializeMiddleware() {
    this.app.use(morgan('dev'));
    this.app.use(express.json());
    this.app.use(express.urlencoded({ extended: true }));
    this.app.use(cors());
    this.app.use(cors({ origin: true, credentials: true }));
    this.app.use('/upload/ads_images', express.static('upload/ads_images'));
    this.app.use('/upload/profile_images', express.static('upload/profile_images'));
    this.app.use('/assets', express.static(path.join(__dirname, 'assets')));
  }

  private routes(): void {
    // user route
    this.app.use('/api/v1', IndexRouteV1);

    this.app.get('/', (_req, res) => {
      res.send('Welcome to Soldkart');
    });

    this.app.use((error: any, _req: Request, res: Response) => {
      if (error.name == 'UnauthorizedError') {
        return this.apiResponse.unauthorizedRes(res, error.message);
      }
    });

    // throw 404 if URL not found
    this.app.all('*', (_req: Request, res: Response) => {
      return this.apiResponse.notFoundRes(res, 'Page not found');
    });
  }
}

export default new App().app;
