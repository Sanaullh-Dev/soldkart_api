import ResponseService from '../../services/response.service';
import AdsPostSchema from '../../schema/adsPost.schema';
import SearchSchema from '../../schema/search.schema';
import mongoose, { Types } from 'mongoose';
import { defaultValue } from '../../constant/defaultValues';

class AdsPostService {
  public apiRes = new ResponseService();
  public adsPostSchema = AdsPostSchema;


  public async getPostByUserId(
    { uid, type, mainCats, subCats, brands, price, skipPostId, keyword }
    : {
    uid?: string;
    type?: string;
    mainCats?: Array<Types.ObjectId> | null;
    subCats?: Array<Types.ObjectId> | null;
    brands?: Array<Types.ObjectId> | null;
    price?: any | null;
    skipPostId?: Array<string | Types.ObjectId>;
    keyword?: string;
  }): Promise<any> {
    try {
      // const { uid, type, mainCats, subCats, brands, price, skipPostId, keyword } = params;
      // console.log("🚀 ~ AdsPostService ~ params:", params);
      const actualType = type || defaultValue.adsType.myAds;
      const filter: any = [];

      if (mainCats) {
        filter.push({
          $match: {
            mainCatId: {
              $in: mainCats.map((id: any) => new Types.ObjectId(id))
            }
          }
        });
      }

      if (subCats) {
        filter.push({
          $match: {
            subCatId: {
              $in: subCats.map((id: any) => new Types.ObjectId(id))
            }
          }
        });
      }

      if (brands) {
        filter.push({
          $match: {
            brandId: {
              $in: brands.map((id: any) => new Types.ObjectId(id))
            }
          }
        });
      }

      if (price) {
        filter.push({
          $match: { price: { $gt: price.min } }
        });
        if (price.max) {
          filter.push({
            $match: { price: { $lt: price.max } }
          });
        }
      }

      if (skipPostId && skipPostId.length > 0) {
        filter.push({
          $match: { 
            _id: { 
              $nin: skipPostId.map(i => new Types.ObjectId(i.toString()))
            }
          }
        });
      }

      if (keyword) {
        filter.push({
          $match: {
            $or: [
              { title: { $regex: keyword, $options: 'i' } },
              { description: { $regex: keyword, $options: 'i' } }
            ]
          }
        });
      }

      if (uid) {
        // this is for if request for MyAds else skipping his ads
        if (actualType === defaultValue.adsType.myAds) {
          filter.push({ $match: { uid: new Types.ObjectId(uid), isDeleted: false } });
        } else {
          filter.push({
            $match: { uid: { $ne: new Types.ObjectId(uid) }, isDeleted: false }
          });
        }
      }

      filter.push({
        $lookup: {
          from: 'users',
          localField: 'uid',
          foreignField: '_id',
          as: 'uid'
        }
      });

      filter.push({
        $project: {
          title: 1,
          postId: 1,
          userInfo: {
            _id: { $arrayElemAt: ['$uid._id', 0] },
            name: { $arrayElemAt: ['$uid.name', 0] },
            profileImage: { $arrayElemAt: ['$uid.profileImage', 0] },
            status: { $arrayElemAt: ['$uid.status', 0] },
            phone: { $arrayElemAt: ['$uid.phone', 0] }
          },
          description: 1,
          imageUrl: 1,
          price: 1,
          location: 1,
          mainCatId: 1,
          subCatId: 1,
          brandId: 1,
          additionalDetails: 1,
          isActive: 1,
          views: { $size: '$views' },
          isLike: {
            $in: [ uid, '$likes']
          },
          createdAt: 1,
          updatedAt: 1,
          isSoldOut: 1,
          isDeleted: 1
        }
      });

      // this is for if request for favorites only
      actualType === defaultValue.adsType.favorites && filter.push({ $match: { isLike: true } });

      // console.log("🚀 ~ AdsPostService ~ filter:", JSON.stringify(filter));
      const postList = await this.adsPostSchema.aggregate(filter);

      return postList ? postList : null;
    } catch (error) {
      return null;
    }
  }

  public async getPostById(id: string, uid: string, type: string): Promise<any> {
    try {
      const filter: any = [];

      // this is for if request for MyAds
      if (type === defaultValue.adsType.myAds) {
        filter.push({ $match: { _id: new mongoose.Types.ObjectId(id) } });
      }

      filter.push({
        $lookup: {
          from: 'users',
          localField: 'uid',
          foreignField: '_id',
          as: 'uid'
        }
      });

      filter.push({
        $project: {
          title: 1,
          postId: 1,
          userInfo: {
            _id: { $arrayElemAt: ['$uid._id', 0] },
            name: { $arrayElemAt: ['$uid.name', 0] },
            profileImage: { $arrayElemAt: ['$uid.profileImage', 0] },
            status: { $arrayElemAt: ['$uid.status', 0] },
            phone: { $arrayElemAt: ['$uid.phone', 0] }
          },
          description: 1,
          imageUrl: 1,
          price: 1,
          location: 1,
          mainCatId: 1,
          subCatId: 1,
          brandId: 1,
          additionalDetails: 1,
          isActive: 1,
          views: { $size: '$views' },
          isLike: {
            $in: [new mongoose.Types.ObjectId(uid), '$likes']
          },
          createdAt: 1,
          updatedAt: 1,
          isSoldOut: 1,
          isDeleted: 1
        }
      });

      // this is for if request for favorites only
      type === 'favorites' && filter.push({ $match: { isLike: true } });
      const postList = await this.adsPostSchema.aggregate(filter);

      return postList ? postList[0] : null;
    } catch (error) {
      return null;
    }
  }

  public async addKeyword(keyword: string, uid: any): Promise<any> {
    try {
      const userId = uid.id ? uid.id : uid;

      const resData = await SearchSchema.updateOne(
        { keyword },
        { $addToSet: { userId: userId }, $set: { keyword } },
        { upsert: true }
      );
      return resData;
    } catch (error) {
      return;
    }
  }
}

export default AdsPostService;
