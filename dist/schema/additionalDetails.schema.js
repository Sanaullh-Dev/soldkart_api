"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose = require("mongoose");
var AdditionalDetailsSchema = new mongoose.Schema({
    _id: mongoose.Schema.Types.ObjectId,
    mainCatId: { type: mongoose.Types.ObjectId, ref: "Category" },
    subCatId: { type: Array },
    fields: { type: Array },
}, { timestamps: true });
exports.default = mongoose.model("AdditionalDetail", AdditionalDetailsSchema);
//   condition: { type: String },
//   color: { type: String },
//   negotiable: { type : Array, },
//   working_condition: { type : Array, },
//   engine: { type: String },
//   model_year: { type: String },
//   registered_city: { type: String },
//   fuel_type: { type : Array, },
//   transmission: { type : Array, },
//   meter_reding: { type: String },
//   air_bags: {type : Array, },
//   ac: { type : Array, },
//   abs: { type: String },
//   usb: { type : Array, },
//   model: { type: String },
//   ram: { type : Array, },
//   memory: { type : Array, },
//   screen_size: { type: String },
//   graphic_memory: {type : Array, },
//   job_time: { type : Array, },
//   location: { type: String },
//   salary_min: { type: String },
//   salary_max: { type: String },
//   position: { type : Array, },
//   no_vacancy: { type: String },
//   deposit_amt: { type: String },
//   rooms: { type: String },
//   area_squareFeet: { type: String },
//# sourceMappingURL=additionalDetails.schema.js.map