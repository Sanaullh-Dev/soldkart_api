import { S3Client } from '@aws-sdk/client-s3';
const multer = require('multer');
const multerS3 = require('multer-s3');


let s3 = new S3Client({
  region: process.env.AWS_S3_REGION!,
  credentials: {
    accessKeyId: process.env.AWS_S3_ACCESS_KEY!,
    secretAccessKey: process.env.AWS_S3_ACCESS_KEY_SECRET!
  }
});


const uploadProfileToS3 = multer({
  storage: multerS3({
    s3: s3,
    bucket: process.env.AWS_S3_BUCKET_NAME,
    metadata: function (_req: Request, file: any, cb: any) {
      cb(null, { fieldName: file.fieldname });
    },
    key: function (req: any, file: any, cb: any) {
      cb(null, `${process.env.NODE_ENV}/usersProfile/${req.body.userId}/${file.originalname}`);
    }
  })
});

const uploadSellImageToS3 = multer({
  storage: multerS3({
    s3: s3,
    bucket: process.env.AWS_S3_BUCKET_NAME,
    metadata: function (_req: Request, file: any, cb: any) {
      cb(null, { fieldName: file.fieldname });
    },
    key: function (req: any, file: any, cb: any) {
      const index = req.files.findIndex((f : any) => f.originalname === file.originalname);
      cb(null, `${process.env.NODE_ENV}/postImage/${req.body.postId}/${index}__${file.originalname}`);
    }    
  })
});

const uploadChatsImageToS3 = multer({
  storage: multerS3({
    s3: s3,
    bucket: process.env.AWS_S3_BUCKET_NAME,
    metadata: function (_req: Request, file: any, cb: any) {
      cb(null, { fieldName: file.fieldname });
    },
    key: function (req: any, file: any, cb: any) {
      const index = req.files.findIndex((f : any) => f.originalname === file.originalname);
      cb(null, `${process.env.NODE_ENV}/postImage/${req.body.postId}/${index}__${file.originalname}`);
    }    
  })
});

export { uploadProfileToS3, uploadSellImageToS3, uploadChatsImageToS3 };

// Note : below un-used code
// const s3UploadFile = async (fileName: string, ContentType: string, buffer: any) => {
//   try {
//     AWS.config.update({
//       region: process.env.AWS_S3_REGION,
//       accessKeyId: process.env.AWS_S3_ACCESS_KEY,
//       secretAccessKey: process.env.AWS_S3_ACCESS_KEY_SECRET
//     });

//     const s3Bucket = new AWS.S3();

//     const params: any = {
//       Bucket: process.env.AWS_S3_BUCKET_NAME,
//       Key: fileName,
//       Body: buffer,
//       ContentType: ContentType
//     };
//     const res = await s3Bucket.upload(params).promise();
//     return res.Location;
//   } catch (error) {
//     return '';
//   }
// };
// in Controller logic
// var filePath = file.destination + '\\' + file.filename;
        // const bufferData = readFile(filePath);
        // const s3Url = await s3UploadFile(
        //   `${this.apiValue.currentEnv}/chat_assets/${chatData.chatroomId}/${file.originalname}`,
        //   file.mimetype,
        //   bufferData
        // );



// const addFile = async (fileName: string, ContentType: string, fileData: Buffer) => {
//   try {
//     let s3 = new S3Client({
//       region: process.env.AWS_S3_REGION!,
//       credentials: {
//         accessKeyId: process.env.AWS_S3_ACCESS_KEY!,
//         secretAccessKey: process.env.AWS_S3_ACCESS_KEY_SECRET!
//       }
//     });

//     await s3.send(
//       new PutObjectCommand({
//         Bucket: process.env.AWS_S3_BUCKET_NAME,
//         Key: fileName,
//         ContentType: ContentType,
//         Body: fileData
//       })
//     );

//     return { status: true };
//   } catch (err) {
//     return { status: false };
//   }
// };