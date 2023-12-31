import { Category } from 'interface/category.interface';
import * as mongoose from 'mongoose';

var CategorySchema = new mongoose.Schema(
  {
    _id: mongoose.Schema.Types.ObjectId,
    name: { type: String, required: true },
    imageUrl: { type: String, default: '' },
    isActive: { type: Boolean, default: true },
    orderNo: { type: Number, required: true }
  },
  { timestamps: true }
);

export default mongoose.model<Category & mongoose.Document>('Category', CategorySchema);
