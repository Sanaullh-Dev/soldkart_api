"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
function errorMiddleware(error, req, res, next) {
    const code = (error === null || error === void 0 ? void 0 : error.code) || 500;
    const error_code = error.error_code || "E-10070";
    res.status(code).json({ status: 'error', error_code: error_code });
}
exports.default = errorMiddleware;
//# sourceMappingURL=error.middleware.js.map