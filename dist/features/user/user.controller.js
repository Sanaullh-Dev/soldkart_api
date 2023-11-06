"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
Object.defineProperty(exports, "__esModule", { value: true });
const response_service_1 = require("../../services/response.service");
const { validationResult } = require("express-validator");
const user_schema_1 = require("../../schema/user.schema");
class UserController {
    constructor() {
        this.apiRes = new response_service_1.default();
        this.getUserData = (req, res) => __awaiter(this, void 0, void 0, function* () {
            const error = validationResult(req);
            if (!error.isEmpty()) {
                return this.apiRes.validationErrorRes(res, error.array());
            }
            const { id } = req.body;
            user_schema_1.default.findById(id).then((data) => {
                if (data) {
                    this.apiRes.successResData(res, "User data send successfully", data);
                }
                else {
                    this.apiRes.notFoundRes(res, "User not found");
                }
            });
        });
        this.saveUserData = (req, res) => __awaiter(this, void 0, void 0, function* () {
            const error = validationResult(req);
            if (!error.isEmpty()) {
                return this.apiRes.validationErrorRes(res, error.array());
            }
            const { id, name, about, email, phone } = req.body;
            const updateData = { name };
            if (about)
                updateData.about = about;
            if (email)
                updateData.email = email;
            if (phone)
                updateData.phone = phone;
            const userData = yield user_schema_1.default.findByIdAndUpdate(id, { $set: updateData }, { new: true });
            if (userData) {
                this.apiRes.successResData(res, "User data updated successfully", userData);
            }
            else {
                this.apiRes.notFoundRes(res, "User not found");
            }
        });
    }
}
exports.default = UserController;
//# sourceMappingURL=user.controller.js.map