import { Locations } from '../interface/locations.interfase';
import * as mongoose from 'mongoose';

var LocationsSchema = new mongoose.Schema(
  {
    _id: mongoose.Schema.Types.ObjectId,
    name: { type: String, required: true },
    locationsModel: [{ type: String }],
    cities: [{ type: String }]
  },
  { timestamps: true }
);

export default mongoose.model<Locations & mongoose.Document>('Locations', LocationsSchema);
