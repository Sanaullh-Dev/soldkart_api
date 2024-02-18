import express = require('express');
import ChatController from './chat.controller';
import ChatServices from './chat.services';
import ChatValidator from './chat.validator';
import UserAuthMiddleware from '../../middleware/userAuth.middleware';

class ChatRoute {
  public router: express.Application;
  public controller = new ChatController();
  public services = new ChatServices();
  public validator = new ChatValidator();
  public userAuth = new UserAuthMiddleware();

  constructor() {
    this.router = express();
    this.initializeRoutes();
  }

  private initializeRoutes(): void {
    this.router.post(
      '/createChatRoom',
      this.userAuth.userAuthToken,
      this.validator.createChatRoom,
      this.controller.createChatRoom
    );

    this.router.get(
      '/getChatRooms',
      this.userAuth.userAuthToken,
      this.controller.getChatRooms
    )

    this.router.patch(
      '/updateChatRoom',
      this.userAuth.userAuthToken,
      this.validator.createChatRoom,
      this.controller.updateChatRoom
    );

    this.router.post(
      '/getChatDetails',
      this.userAuth.userAuthToken,
      this.validator.getChats,
      this.controller.getChatDetails
    );
  }
}

export default new ChatRoute().router;
