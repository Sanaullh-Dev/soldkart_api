const multer = require("multer");
const path =  require('path');

// const date = new Date().toISOString().substring(0, 10) + "_";
const maxsize = 1024 * 1024 * 5;  // max size 5mb

let storage = multer.diskStorage({
  destination: function(req, file, callback) {
    callback(null, "./upload/ads_images");
},
  
  filename: function (req, file, callback) {
    callback(null, `ads_image_${Date.now()}${path.extname(file.originalname)}`);  
  },
});

// let fileFilter = (req, file, cb) => {
//   if (file.mimetype === "image/jpeg" || file.mimetype === "image/jpg") {
//     cb(null, true);
//   } else {
//     cb("File Format only support jpeg/jpg", false);
//   }
// };

let adsUpload = multer({
  storage: storage,
  // limits: {
  //   fileSize: maxsize,
  // },
  // fileFilter: fileFilter,
});
module.exports = adsUpload;