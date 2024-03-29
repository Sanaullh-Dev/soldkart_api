import { SearchInterface } from '../interface/search.interface';
import * as mongoose from 'mongoose';

var SearchAdsSchema = new mongoose.Schema(
  {
    userId: [ String ],
    keyword: { type: String, require: true }
  },
  { timestamps: true }
);

export default mongoose.model<SearchInterface & mongoose.Document>('SearchAds', SearchAdsSchema);
