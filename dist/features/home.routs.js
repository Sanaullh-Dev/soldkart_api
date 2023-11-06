"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express = require("express");
var router = express.Router();
/* GET home page. */
router.get("", (req, res, next) => {
    res.send("Welcome to Soldkart");
});
exports.default = router;
//# sourceMappingURL=home.routs.js.map