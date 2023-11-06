"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const http = require("http");
const app_1 = require("./app");
const port = 8080;
app_1.default.set("port", port);
const server = http.createServer(app_1.default);
server.listen(port);
server.on("listening", function () {
    const addr = server.address();
    const bind = (typeof addr === "string") ? `pipe ${addr}` : `port ${addr === null || addr === void 0 ? void 0 : addr.port}`;
    console.log(`🚀 Listening on ${bind}`);
});
module.exports = app_1.default;
//# sourceMappingURL=index.js.map