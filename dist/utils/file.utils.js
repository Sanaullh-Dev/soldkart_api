"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteLocalFiles = exports.readFile = exports.getImagePath = exports.upload = void 0;
const path = require("path");
const multer = require("multer");
const fs = require("fs");
var storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, path.join(__dirname, "..", "..", "uploads"));
    },
    filename: function (req, file, cb) {
        const fileExt = getFileExtension(file.originalname);
        cb(null, Date.now() + fileExt);
    },
});
const getFileExtension = function (filename) {
    if (filename.length == 0)
        return "";
    var dot = filename.lastIndexOf(".");
    if (dot == -1)
        return "";
    var extension = filename.substr(dot, filename.length);
    return extension;
};
const upload = multer({ storage: storage });
exports.upload = upload;
const getImagePath = (filename) => {
    return path.join(__dirname, "..", "..", "uploads", filename);
};
exports.getImagePath = getImagePath;
const readFile = function (filePath) {
    return fs.readFileSync(filePath);
};
exports.readFile = readFile;
const deleteLocalFiles = function (filesPath) {
    filesPath.forEach((file) => {
        fs.unlink(file, (err) => { });
    });
};
exports.deleteLocalFiles = deleteLocalFiles;
//# sourceMappingURL=file.utils.js.map