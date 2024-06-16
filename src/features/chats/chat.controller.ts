import { validationResult } from 'express-validator';
import { NextFunction, Request, Response } from 'express';

import ResponseService from '../../services/response.service';
import ChatServices from './chat.services';
import chatRoomSchema from '../../schema/chatRoom.schema';
import userSchema from '../../schema/user.schema';
import mongoose from 'mongoose';
import adsPostSchema from '../../schema/adsPost.schema';
import { UserInterface } from '../../interface/user.interface';
import ApiValues from '../../apiValue';
import { ChatMessage } from '../../interface/chatMessage.interface';
import { socketIoObj } from '../../index';
import { ChatRoomInterface } from 'interface/chatRoom.interface';

class ChatController {
  public apiRes = new ResponseService();
  public chatServices = new ChatServices();
  public apiValue = new ApiValues();

  public createChatRoom = async (req: Request, res: Response) => {
    try {
      const error = validationResult(req);

      if (!error.isEmpty()) {
        return this.apiRes.validationErrorRes(res, error.array());
      }

      const { postId } = req.body;
      const buyerId = req.body.userAuthId.id;
      console.log("🚀 ~ ChatController ~ 3111111111111111111:--", buyerId);

      const findPost = await adsPostSchema.findOne({ _id: postId });
      if (!findPost) return this.apiRes.notFoundRes(res, 'Ads Post not found');
      const sellerId = findPost!.uid.toString();

      const userData: Array<UserInterface> = await userSchema.find({
        _id: {
          $in: [new mongoose.Types.ObjectId(buyerId), findPost!.uid]
        }
      });

      let findId = userData.findIndex((item: any) => item._id.toString() === buyerId);
      if (findId < 0) return this.apiRes.notFoundRes(res, 'Buyer User Id not found');

      findId = userData.findIndex((item) => item._id?.toString() === sellerId);
      if (findId < 0) return this.apiRes.notFoundRes(res, 'Seller User Id not found');

      // It might be multiple chatRoom created because of delete option
      const chatRoomData : ChatRoomInterface | null = await chatRoomSchema.findOne(
        { postId, buyerId, sellerId, deleteUid: { $nin: [buyerId] }  });
      console.log("🚀 ~ ChatController ~ createChatRoom= ~ chatRoomData:", chatRoomData);

      if (chatRoomData){
        console.log("🚀 ~ ChatController ~ createChatRoom= ~ chatRoomData:", chatRoomData);
        const isDeleted = chatRoomData.deleteUid.filter((i: string) => i.toString() === buyerId);
        console.log("🚀 ~ ChatController ~ createChatRoom= ~ isDeleted:", isDeleted);
        if(isDeleted.length <= 0) {
          return this.apiRes.successResData(res, 'Already this chat room added', chatRoomData);
        };
        
      }

      const roomData = await chatRoomSchema.create({ postId, buyerId, sellerId });
      return this.apiRes.successResData(res, 'New Chat Added successfully', roomData);
    } catch (error) {
      this.apiRes.errorResponse(res, 'Something Wrong in Sign Up');
    }
  };

  public updateChatRoom = async (req: Request, res: Response) => {
    try {
      const error = validationResult(req);

      if (!error.isEmpty()) {
        return this.apiRes.validationErrorRes(res, error.array());
      }

      const { postId, buyerId, sellerId } = req.body;
      const userId = req.body.userAuthId.id;

      const findData = await chatRoomSchema.find({ postId, buyerId, sellerId });
      if (findData.length === 0) return this.apiRes.notFoundRes(res, 'Chat room not found');

      let payload: any = {};
      let updatedData = null;

      if (req.body.block || req.body.block === false) {
        payload.isBlock = req.body.block;
        payload.blockBy =
          req.body.block === false ? null : new mongoose.Types.ObjectId(req.body.userAuthId.id);
      } else if (req.body.delete) {
        payload = req.body.delete
          ? { $addToSet: { deleteUid: new mongoose.Types.ObjectId(req.body.userAuthId.id) } }
          : { $pull: { deleteUid: new mongoose.Types.ObjectId(req.body.userAuthId.id) } };
      } else if (req.body.important || req.body.important === false) {
        payload = req.body.important
          ? { $addToSet: { addedImport: new mongoose.Types.ObjectId(userId) } }
          : { $pull: { addedImport: new mongoose.Types.ObjectId(userId) } };
      }
      updatedData = await this.chatServices.updateChatRoom(findData[0].id, payload);

      return updatedData
        ? this.apiRes.successRes(res, 'Chat room updated successfully')
        : this.apiRes.errorResponse(res, 'Chat room not updated');
    } catch (error) {
      this.apiRes.errorResponse(res, 'Something Wrong in Sign Up');
    }
  };

  public getChatRooms = async (req: Request, res: Response) => {
    try {
      const error = validationResult(req);

      if (!error.isEmpty()) {
        return this.apiRes.validationErrorRes(res, error.array());
      }

      const resData = await this.chatServices.getChatRoom(req.body.userAuthId.id);

      if (resData.status) {
        return this.apiRes.successResData(res, 'Get Chat room successfully', resData.list);
      }
    } catch (error) {
      this.apiRes.errorResponse(res, 'Something Wrong in Sign Up');
    }
  };

  public getChatDetails = async (req: Request, res: Response) => {
    try {
      const error = validationResult(req);

      if (!error.isEmpty()) {
        return this.apiRes.validationErrorRes(res, error.array());
      }

      const { chatRoomId } = req.body;
      console.log("🚀 ~ ChatController ~ getChatDetails= ~ chatRoomId:", req.body);
      const chatsData = await this.chatServices.getChatDetails(chatRoomId);
      console.log("🚀 ~ ChatController ~ getChatDetails= ~ chatsData:", chatsData);

      if (chatsData.status) {
        const chatRoomData: any = await this.chatServices.getChatRoom(
          req.body.userAuthId.id,
          chatRoomId
        );
        console.log("🚀 ~ ChatController ~ getChatDetails= ~ chatRoomData:", chatRoomData);

        return chatRoomData.status
          ? this.apiRes.successResData(res, 'Chats get successfully', {
              chatsList: chatsData.chatsList,
              chatRoomData: chatRoomData.list
            })
          : this.apiRes.notFoundRes(res, 'Chat room Data not found');
      }
      return this.apiRes.errorResponse(res, 'Something went Wrong');
    } catch (error) {
      this.apiRes.errorResponse(res, 'Something went Wrong');
    }
  };

  public sendImage = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const chatData: ChatMessage = req.body;
      const files: any = req.files;

      if (files.length > 0) {
        const filePath = files[0].location;
        
        if (filePath !== '') {
          const chatMessage = await this.chatServices.onSendMessage(
            { ...chatData, message: filePath },
            req.body.userAuthId.id
          );

          if (chatMessage) {
            socketIoObj.sendImageMessage(chatData, chatMessage.toObject());
            return this.apiRes.successRes(res, 'Image uploaded successfully');
          }
        }
      }

      return this.apiRes.errorResponse(res, 'Image not uploaded');
    } catch (error) {
      next(error);
    }
  };
}

export default ChatController;
