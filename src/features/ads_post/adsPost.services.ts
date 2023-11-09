import ResponseService from "../../services/response.service";
import AdsPostSchema from "../../schema/adsPost.schema";
import mongoose from "mongoose";

class AdsPostService {
  public apiRes = new ResponseService();
  public adsPostSchema = AdsPostSchema;

  public async getPostByUserId(
    uid: string,
    type: string,
    mainCats: Array<{}>,
    subCats: Array<{}>
  ): Promise<any> {
    try {
      const filter: any = [];

      if (mainCats) {
        filter.push({
          $match: {
            mainCatId: {
              $in: mainCats.map((id: any) => new mongoose.Types.ObjectId(id)),
            },
          },
        });
      }

      if (subCats) {
        filter.push({
          $match: {
            subCatId: {
              $in: subCats.map((id: any) => new mongoose.Types.ObjectId(id)),
            },
          },
        });
      }

      // this is for if request for MyAds
      type === "myads" &&
        filter.push({ $match: { uid: new mongoose.Types.ObjectId(uid) } });

      filter.push({
        $lookup: {
          from: "users",
          localField: "uid",
          foreignField: "_id",
          as: "uid",
        },
      });

      filter.push({
        $project: {
          title: 1,
          userInfo: {
            _id: { $arrayElemAt: ["$uid._id", 0] },
            name: { $arrayElemAt: ["$uid.name", 0] },
            profileImage: { $arrayElemAt: ["$uid.profileImage", 0] },
            status: { $arrayElemAt: ["$uid.status", 0] },
          },
          description: 1,
          imageUrl: 1,
          price: 1,
          location: 1,
          brandId: 1,
          additionalDetails: 1,
          isActive: 1,
          views: { $size: "$views" },
          isLike: {
            $in: [new mongoose.Types.ObjectId(uid), "$likes"],
          },
          createdAt: 1,
          updatedAt: 1,
          isSoldOut: 1,
          isDeleted: 1,
        },
      });

      // this is for if request for favorites only
      type === "favorites" && filter.push({ $match: { isLike: true } });

      const postList = await this.adsPostSchema.aggregate(filter);

      return postList ? postList : null;
    } catch (error) {
      return null;
    }
  }
}

export default AdsPostService;
