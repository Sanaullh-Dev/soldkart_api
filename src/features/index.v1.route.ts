import express = require('express');
import StdDataRoute from './std_data/stdData.router';
import LoginRoute from './login/login.router';
import UserRoute from './user/user.router';
import Home from './home.routs';
import adsPostRouter from './ads_post/sellPost.router';
import chatRoute from './chats/chat.route';

class IndexRouteV1 {
  public express: express.Application;

  constructor() {
    this.express = express();
    this.routes();
  }

  private routes(): void {
    //home
    this.express.use('/', Home);
    this.express.use('/std_data', StdDataRoute);
    this.express.use('/login', LoginRoute);
    this.express.use('/ads_post', adsPostRouter);
    this.express.use('/user', UserRoute);
    this.express.use('/chat', chatRoute);
  }
}

export default new IndexRouteV1().express;
