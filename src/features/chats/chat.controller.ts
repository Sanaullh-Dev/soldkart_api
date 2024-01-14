import { validationResult } from 'express-validator';
import { Request, Response } from 'express';

import ResponseService from '../../services/response.service';
import ChatServices from './chat.services';
import chatRoomSchema from '../../schema/chatRoom.schema';
import userSchema from '../../schema/user.schema';
import mongoose from 'mongoose';
import adsPostSchema from '../../schema/adsPost.schema';
import { UserInterface } from '../../interface/user.interface';
import { ChatRoomInterface } from '../../interface/chatRoom.interface';

class ChatController {
  public apiRes = new ResponseService();
  public chatServices = new ChatServices();

  public createChatRoom = async (req: Request, res: Response) => {
    try {
      const error = validationResult(req);

      if (!error.isEmpty()) {
        return this.apiRes.validationErrorRes(res, error.array());
      }

      const { postId, buyerId, sellerId } = req.body;
      const userData: Array<UserInterface> = await userSchema.find({
        _id: { $in: [new mongoose.Types.ObjectId(buyerId), new mongoose.Types.ObjectId(sellerId)] }
      });

      let findId = userData.findIndex((item: any) => item._id.toString() === buyerId);
      if (findId < 0) return this.apiRes.notFoundRes(res, 'Buyer User Id not found');

      findId = userData.findIndex((item) => item._id?.toString() === sellerId);
      if (findId < 0) return this.apiRes.notFoundRes(res, 'Seller User Id not found');

      const findPost = await adsPostSchema.find({ _id: postId, uid: buyerId });
      if (findPost.length === 0)
        return this.apiRes.notFoundRes(res, 'Ads Post not found with buyer Id');

      const findData = await chatRoomSchema.find({ postId, buyerId, sellerId });
      if (findData.length !== 0)
        return this.apiRes.successResData(res, 'Already this chat room added', findData);

      const data: ChatRoomInterface = req.body;
      const roomData = await chatRoomSchema.create(data);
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

      const findData = await chatRoomSchema.find({ postId, buyerId, sellerId });
      if (findData.length === 0) return this.apiRes.notFoundRes(res, 'Chat room not found');

      const payload: any = {};
      if (req.body.block) {
        payload.isBlock = true;
        payload.blockBy = new mongoose.Types.ObjectId(req.body.userAuthId.id);
      }

      if (req.body.delete) payload.isDelete = true;
      const updatedData = await this.chatServices.updateChatRoom(findData[0].id, payload);

      return updatedData
        ? this.apiRes.successRes(res, 'Chat room updated successfully')
        : this.apiRes.errorResponse(res, 'Chat room not updated');
        
    } catch (error) {
      this.apiRes.errorResponse(res, 'Something Wrong in Sign Up');
    }
  };
}

export default ChatController;
