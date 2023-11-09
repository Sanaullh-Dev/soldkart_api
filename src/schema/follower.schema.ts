import { FollowerInterface } from "../interface/follower.interface";
import * as mongoose from "mongoose";

var FollowerSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Types.ObjectId, ref: "User" },
    followerUId: { type: mongoose.Types.ObjectId, ref: "User" },
    isRead : { type : Boolean, default: false },
  },
  { timestamps: true }
);

export default mongoose.model<FollowerInterface & mongoose.Document>(
  "Follower",
  FollowerSchema
);
