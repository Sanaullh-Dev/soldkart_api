import { Document } from "mongoose";

export interface Locations extends Document {
  name: string;
  locationsModel: string;
  cities: string;
  isActive: boolean;
}
