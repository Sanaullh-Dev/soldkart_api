import express = require('express');
import ChatController from './chat.controller';
import ChatServices from './chat.services';
import ChatValidator from './chat.validator';
import UserAuthMiddleware from '../../middleware/userAuth.middleware';
import { uploadChatsImageToS3 } from '../../utils/aws.utils';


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

    //* in get chat details API should change message as per which user requesting data
    //* if user receiver of message then change to deviled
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
    
    // * in get chat details API should change message as per which user requesting data
    // * if user receiver of message then change to Read
    this.router.post(
      '/getChatDetails',
      this.userAuth.userAuthToken,
      this.validator.getChats,
      this.controller.getChatDetails
    );

    this.router.post(
      '/sendImage',
      this.userAuth.userAuthToken, // * this middleware using verify token
      uploadChatsImageToS3.array('image', 1), 
      this.userAuth.userAuthToken, // * this middleware using header token in save user data in body
      this.controller.sendImage
    );
  }
}

export default new ChatRoute().router;
