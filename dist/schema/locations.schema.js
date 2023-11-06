"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose = require("mongoose");
var LocationsSchema = new mongoose.Schema({
    _id: mongoose.Schema.Types.ObjectId,
    name: { type: String, require: true },
    locationsModel: [{ type: String }],
    cities: [{ type: String }],
}, { timestamps: true });
exports.default = mongoose.model("Locations", LocationsSchema);
//# sourceMappingURL=locations.schema.js.map