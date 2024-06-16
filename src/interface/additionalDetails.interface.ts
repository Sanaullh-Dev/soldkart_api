import { Document, ObjectId } from 'mongoose';

export interface AdditionalDetails extends Document {
  mainCatId: ObjectId;
  subCatId: ObjectId;
  fields: Array<object>;
}
