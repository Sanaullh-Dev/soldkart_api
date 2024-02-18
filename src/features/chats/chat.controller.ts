import { validationResult } from 'express-validator';
import { Request, Response } from 'express';

import ResponseService from '../../services/response.service';
import ChatServices from './chat.services';
import chatRoomSchema from '../../schema/chatRoom.schema';
import userSchema from '../../schema/user.schema';
import mongoose from 'mongoose';
import adsPostSchema from '../../schema/adsPost.schema';
import { UserInterface } from '../../interface/user.interface';
import chatsSchema from '../../schema/chats.schema';

class ChatController {
  public apiRes = new ResponseService();
  public chatServices = new ChatServices();

  public createChatRoom = async (req: Request, res: Response) => {
    try {
      const error = validationResult(req);

      if (!error.isEmpty()) {
        return this.apiRes.validationErrorRes(res, error.array());
      }

      const { postId } = req.body;
      const buyerId = req.body.userAuthId.id;

      const findPost = await adsPostSchema.findOne({ _id: postId });
      if (!findPost) return this.apiRes.notFoundRes(res, 'Ads Post not found with buyer Id');
      const sellerId = findPost!.uid.toString();

      const userData: Array<UserInterface> = await userSchema.find({
        _id: {
          $in: [new mongoose.Types.ObjectId(buyerId), new mongoose.Types.ObjectId(findPost!.uid)]
        }
      });

      let findId = userData.findIndex((item: any) => item._id.toString() === buyerId);
      if (findId < 0) return this.apiRes.notFoundRes(res, 'Buyer User Id not found');

      findId = userData.findIndex((item) => item._id?.toString() === sellerId);
      if (findId < 0) return this.apiRes.notFoundRes(res, 'Seller User Id not found');

      const chatRoomData = await chatRoomSchema.find({ postId, buyerId, sellerId });
      if (chatRoomData.length > 0)
        return this.apiRes.successResData(res, 'Already this chat room added', chatRoomData);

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
      console.log('🚀 ~ ChatController ~ updateChatRoom= ~ error:', error);
      this.apiRes.errorResponse(res, 'Something Wrong in Sign Up');
    }
  };

  public getChatRooms = async (req: Request, res: Response) => {
    try {
      const error = validationResult(req);

      if (!error.isEmpty()) {
        return this.apiRes.validationErrorRes(res, error.array());
      }

      const userId = new mongoose.Types.ObjectId(req.body.userAuthId.id);

      let list: any = await chatRoomSchema
        .find({
          $or: [{ buyerId: userId }, { sellerId: userId }],
          deleteUid: { $nin: [userId] } // here skipping all record where userId in deleteUid list
        })
        .populate('postId', 'title imageUrl price location isSoldOut isDeleted')
        .populate('buyerId', 'name profileImage status lastOnline')
        .populate('sellerId', 'name profileImage status lastOnline')
        .lean();

      list = list.map((room: any) => {
        return { ...room, lastMessage: 'Hello this last message' };
      });

      return this.apiRes.successResData(res, 'Get Chat room successfully', list);
    } catch (error) {
      console.log('🚀 ~ ChatController ~ getChatRooms= ~ error:', error);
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

      const chatsList = await chatsSchema.find({ chatRoomId });      
      
      return this.apiRes.successResData(res, 'Chats get successfully', chatsList);

    } catch (error) {
      this.apiRes.errorResponse(res, 'Something Wrong');
    }
  };


}

export default ChatController;
