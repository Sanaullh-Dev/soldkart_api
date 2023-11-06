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
const axios_1 = require("axios");
class SmsServices {
    constructor() {
        this.sendSmsURI = "https://www.fast2sms.com/dev/bulkV2";
    }
    sendOtpSMS(otp, numbers) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                var data = { variables_values: otp, route: "otp", numbers };
                const response = yield (0, axios_1.default)({
                    method: "POST",
                    url: this.sendSmsURI,
                    headers: {
                        accept: "application/json",
                        authorization: process.env.SMS_APP_KEY,
                    },
                    data: data,
                });
                return response.return;
            }
            catch (error) {
            }
        });
    }
}
exports.default = SmsServices;
//# sourceMappingURL=sms.service.js.map