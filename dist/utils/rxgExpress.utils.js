"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
class RxgExpress {
    constructor() {
        this.numberOnly = function (value) {
            return Boolean(value.match(/^[0-9]+$/) != null ? true : false);
        };
        this.vailEmail = function (value) {
            return Boolean(value.match(/^([a-zA-Z0-9_\-\.]+)@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.)|(([a-zA-Z0-9\-]+\.)+))([a-zA-Z]{2,4}|[0-9]{1,3})(\]?)$/) != null
                ? true
                : false);
        };
    }
}
exports.default = RxgExpress;
//# sourceMappingURL=rxgExpress.utils.js.map