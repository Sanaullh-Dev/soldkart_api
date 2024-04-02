// import * as path from 'path';
// const fs = require('fs');

// var storage = multer.diskStorage({
//   destination: function (_req: Request, _file: any, cb: any) {
//     cb(null, path.join(__dirname, '..', '..', 'uploads'));
//   },
//   filename: function (_req: Request, file: any, cb: any) {
//     const fileExt = getFileExtension(file.originalname);
//     cb(null, Date.now() + fileExt);
//   }
// });

// const getFileExtension = function (filename: string) {
//   if (filename.length == 0) return '';
//   var dot = filename.lastIndexOf('.');
//   if (dot == -1) return '';
//   var extension = filename.substr(dot, filename.length);
//   return extension;
// };

// const upload = multer({ storage: storage });

// const getImagePath = (filename: string) => {
//   return path.join(__dirname, '..', '..', 'uploads', filename);
// };

// const readFile = function (filePath: string): Buffer {
//   return fs.readFileSync(filePath);
// };

// const deleteLocalFiles = function (filesPath: Array<string>): any {
//   filesPath.forEach((file) => {
//     fs.unlink(file, (_err: any) => {});
//   });
// };

// const deleteLocalFile = function (filesPath: string): any {
//   fs.unlink(filesPath, (_err: any) => {});
// };

// export { getImagePath, readFile, deleteLocalFiles, deleteLocalFile };
