// const { S3Client } = require('@aws-sdk/client-s3')
// const multer = require('multer');
// const multerS3 = require('multer-s3');

// const AWS = require('aws-sdk');
// const fs = require('fs');

// const s3 = new AWS.S3({
//   accessKeyId: "AKIATRET2NZBDGSE7MP4",
//   secretAccessKey: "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"
// });

// const params = {
//   Bucket: "soldkart-store",
//   CreateBucketConfiguration: {
//       LocationConstraint: "ap-south-1"
//   }
// };


// s3.createBucket(params, function(err, data) {
//   if (err) console.log(err, err.stack);
//   else console.log('Bucket Created Successfully', data.Location);
// });


// const uploadFile = (fileName) => {
//   // Read content from the file
//   const fileContent = fs.readFileSync(fileName);

//   // Setting up S3 upload parameters
//   const params = {
//       Bucket: BUCKET_NAME,
//       Key: 'cat.jpg', // File name you want to save as in S3
//       Body: fileContent
//   };

//   // Uploading files to the bucket
//   s3.upload(params, function(err, data) {
//       if (err) {
//           throw err;
//       }
//       console.log(`File uploaded successfully. ${data.Location}`);
//   });
// };






// let s3Client = new S3Client({
//   region: "ap-south-1",
//   credentials: {
//     accessKeyId: "AKIATRET2NZBDGSE7MP4",
//     secretAccessKey: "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",
//   },
// });

// let uploadS3 = multer({
//   Storage : multerS3({      
//     s3 : s3Client,
//     bucket: "soldkart-store",
//     metadata: function (req: any, file: any, cb: any) {
//       cb(null, {fieldName: file.fieldname});
//     },
//     key: function (req: any, file: any, cb: any) {
//       cb(null, Date.now().toString())
//     }    
//   })
// });

// function s3Upload() {
//   console.log("🚀 ~ file: s3Upload.service1.js:13 ~ AWS_S3_ACCESS_KEY:", process.env.NODE_ENV);
// }

// module.exports = uploadS3;