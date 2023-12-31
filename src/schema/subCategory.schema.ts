import { SubCategory } from '../interface/subCategory.interface';
import * as mongoose from 'mongoose';

var SubCategorySchema = new mongoose.Schema(
  {
    _id: mongoose.Schema.Types.ObjectId,
    name: { type: String, required: true },
    imageUrl: { type: String, default: '' },
    mainCatId: { type: mongoose.Types.ObjectId, ref: 'Category' },
    isActive: { type: Boolean, default: true }
  },
  { timestamps: true }
);

export default mongoose.model<SubCategory & mongoose.Document>('SubCategory', SubCategorySchema);
