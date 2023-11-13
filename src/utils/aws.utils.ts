import { PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
const AWS = require("aws-sdk");
const multer = require("multer");
const multerS3 = require('multer-s3');

const s3UploadFile = async (
  fileName: string,
  ContentType: string,
  buffer: any
) => {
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
    const res = await s3Bucket.upload(params).promise();
    return res.Location;
        
  } catch (error) {
    return "";
  }
};

const addFile = async (
  fileName: string,
  ContentType: string,
  fileData: Buffer
) => {
  try {
    let s3 = new S3Client({
      region: process.env.AWS_S3_REGION,
      credentials: {
        accessKeyId: process.env.AWS_S3_ACCESS_KEY,
        secretAccessKey: process.env.AWS_S3_ACCESS_KEY_SECRET,
      },
    });

    const data = await s3.send(
      new PutObjectCommand({
        Bucket: process.env.AWS_S3_BUCKET_NAME,
        Key: fileName,
        ContentType: ContentType,
        Body: fileData,
      })
    );

    return { status: true };
  } catch (err) {
    console.log("🚀 ~ file: aws.utils.ts:41 ~ err:", err);
    return { status: false };
  }
};

let s3 = new S3Client({
  region: process.env.AWS_S3_REGION,
  credentials: {
    accessKeyId: process.env.AWS_S3_ACCESS_KEY,
    secretAccessKey: process.env.AWS_S3_ACCESS_KEY_SECRET,
  },
});


const uploadS3 = multer({
  storage: multerS3({
    s3: s3,
    bucket: process.env.AWS_S3_BUCKET_NAME,
    metadata: function (req : Request, file : any, cb : any) {
      cb(null, {fieldName: file.fieldname});
    },
    key: function (req : any, file : any, cb : any) {
      cb(
        null,
        `${process.env.NODE_ENV}/usersProfile/${req.body.userId}/${file.originalname}`
      )
    }
  })
})

export { addFile, s3UploadFile, uploadS3 };
