import { S3Client } from "@aws-sdk/client-s3";
const {
  AWS_S3_ACCESS_KEY,
  AWS_S3_ACCESS_KEY_SECRET,
  AWS_S3_REGION,
  AWS_S3_BUCKET_NAME,
} = process.env;

const multer = require('multer');
const multerS3 = require('multer-s3');
import { Request } from "express";


class S3UploadService {
  
  private s3Client = new S3Client({
    region: AWS_S3_REGION,
    credentials: {
      accessKeyId: AWS_S3_ACCESS_KEY,
      secretAccessKey: AWS_S3_ACCESS_KEY_SECRET,
    },
  });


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

  public async uploadImage1(): Promise<any> {
    try {
      console.log("🚀 ~ file: s3Upload.service.ts:50 ~ S3UploadService ~ uploadImage1 ~ AWS_S3_BUCKET_NAME:", AWS_S3_BUCKET_NAME)
      
      var upload : any = await multer({
          Storage : multerS3({      
            s3 : this.s3Client,
            bucket: AWS_S3_BUCKET_NAME,
            metadata: function (req : Request, file : any, cb : any) {
              cb(null, {fieldName: file.fieldname});
            },
            key: function (req : Request, file : any, cb : any) {
              cb(null, Date.now().toString())
            }    
          })
      });

      console.log("🚀 ~ file: s3Upload.service.ts:57 ~ S3UploadService ~ uploadImage1 ~ upload:", upload)
      
      return true;
      
    } catch (error) {
      return error;
    }
  }
}

export default S3UploadService;
