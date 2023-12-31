import { Brand } from '../interface/brand.interface';
import * as mongoose from 'mongoose';

var BrandBrandSchema = new mongoose.Schema(
  {
    _id: mongoose.Schema.Types.ObjectId,
    name: { type: String, required: true },
    mainCatId: { type: mongoose.Types.ObjectId, ref: 'Category' },
    isActive: { type: Boolean, default: true }
  },
  { timestamps: true }
);

export default mongoose.model<Brand & mongoose.Document>('Brand', BrandBrandSchema);
