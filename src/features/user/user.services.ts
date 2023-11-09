import ResponseService from "../../services/response.service";
import UserSchema from "../../schema/user.schema";
import Follower from "../../schema/follower.schema";
import { UserInterface } from "../../interface/user.interface";

class UserService {
  public apiRes = new ResponseService();
  public userSchema = UserSchema;

  public async getUserData(uid: string): Promise<UserInterface> {
    try {
        const userData : UserInterface = await this.userSchema.findById(uid);
        if(userData) return userData;
        else return null;

    } catch (error) {
      return null;
    }
  }

  public async getFollowData(uid : any): Promise<any> {    
    try {
      let sendData : any = {};
      
      const followerData : any = await Follower.find({userId : uid})
        .populate(
          "userId", "name about email phone profileImage status lastOnline"
        ).then((res: any) => res.map((item: any) => item.userId));
      
      const followingData : any = await Follower.find({followerUId : uid})
        .populate(
          "followerUId",
          "name about email phone profileImage status lastOnline"
        ).then((res: any) => res.map((item: any) => item.followerUId));
      
      sendData = {
        "follower" : followerData,
        "following" : followingData,
      };

      return sendData;

  } catch (error) {
    return null;
  }

  }
}

export default UserService;
