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
const client_s3_1 = require("@aws-sdk/client-s3");
const { AWS_S3_ACCESS_KEY, AWS_S3_ACCESS_KEY_SECRET, AWS_S3_REGION, AWS_S3_BUCKET_NAME, } = process.env;
const multer = require('multer');
const multerS3 = require('multer-s3');
class S3UploadService {
    constructor() {
        this.s3Client = new client_s3_1.S3Client({
            region: AWS_S3_REGION,
            credentials: {
                accessKeyId: AWS_S3_ACCESS_KEY,
                secretAccessKey: AWS_S3_ACCESS_KEY_SECRET,
            },
        });
    }
    // public async uploadImage(fileName: string, fileData: Buffer): Promise<any> {
    //   try {
    //       const data = await this.s3Client.send(
    //           new PutObjectCommand({
    //               Bucket : AWS_S3_BUCKET_NAME,
    //               Key : fileName,
    //               Body : fileData
    //           })
    //       )
    //     console.log("🚀 ~ file: s3Upload.service.ts:26 uploadImage ", data);
    //     return true;
    //   } catch (error) {
    //     return error;
    //   }
    // }
    uploadImage1() {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                console.log("🚀 ~ file: s3Upload.service.ts:50 ~ S3UploadService ~ uploadImage1 ~ AWS_S3_BUCKET_NAME:", AWS_S3_BUCKET_NAME);
                var upload = yield multer({
                    Storage: multerS3({
                        s3: this.s3Client,
                        bucket: AWS_S3_BUCKET_NAME,
                        metadata: function (req, file, cb) {
                            cb(null, { fieldName: file.fieldname });
                        },
                        key: function (req, file, cb) {
                            cb(null, Date.now().toString());
                        }
                    })
                });
                console.log("🚀 ~ file: s3Upload.service.ts:57 ~ S3UploadService ~ uploadImage1 ~ upload:", upload);
                return true;
            }
            catch (error) {
                return error;
            }
        });
    }
}
exports.default = S3UploadService;
//# sourceMappingURL=s3Upload.service.js.map