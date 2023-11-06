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
exports.s3UploadFile = exports.addFile = void 0;
const client_s3_1 = require("@aws-sdk/client-s3");
const AWS = require("aws-sdk");
const s3UploadFile = (fileName, ContentType, buffer) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        AWS.config.update({
            region: process.env.AWS_S3_REGION,
            accessKeyId: process.env.AWS_S3_ACCESS_KEY,
            secretAccessKey: process.env.AWS_S3_ACCESS_KEY_SECRET,
        });
        const s3Bucket = new AWS.S3();
        const params = {
            Bucket: process.env.AWS_S3_BUCKET_NAME,
            Key: fileName,
            Body: buffer,
            ContentType: ContentType,
        };
        const res = yield s3Bucket.upload(params).promise();
        return res.Location;
    }
    catch (error) {
        return "";
    }
});
exports.s3UploadFile = s3UploadFile;
const addFile = (fileName, ContentType, fileData) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        let s3 = new client_s3_1.S3Client({
            region: process.env.AWS_S3_REGION,
            credentials: {
                accessKeyId: process.env.AWS_S3_ACCESS_KEY,
                secretAccessKey: process.env.AWS_S3_ACCESS_KEY_SECRET,
            },
        });
        const data = yield s3.send(new client_s3_1.PutObjectCommand({
            Bucket: process.env.AWS_S3_BUCKET_NAME,
            Key: fileName,
            ContentType: ContentType,
            Body: fileData,
        }));
        return { status: true };
    }
    catch (err) {
        console.log("🚀 ~ file: aws.utils.ts:41 ~ err:", err);
        return { status: false };
    }
});
exports.addFile = addFile;
//# sourceMappingURL=aws.utils.js.map