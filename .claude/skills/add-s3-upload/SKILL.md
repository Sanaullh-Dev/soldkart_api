---
name: add-s3-upload
description: Add a file or image upload endpoint to soldkart_api that stores objects in AWS S3 via multer-s3 and returns the stored URL/key. Use when asked to accept images, files, or attachments from clients.
---

# Add an S3 upload

All uploads go to S3 through the multer-s3 instances in `src/utils/aws.utils.ts`. Don't write files to local disk. Existing uploaders:

| Export | Key pattern | Used by |
| --- | --- | --- |
| `uploadProfileToS3` | `<NODE_ENV>/usersProfile/<userId>/<file>` | `PUT /user/uploadProfile` |
| `uploadSellImageToS3` | `<NODE_ENV>/postImage/<postId>/<index>__<file>` | `POST /ads_post/uploadImages` |
| `uploadChatsImageToS3` | chat image path | `POST /chat/sendImage` |

## Steps

1. **Reuse an existing uploader** if one fits the purpose. Only add a new one when the key pattern or bucket path differs.
2. **New uploader** in `src/utils/aws.utils.ts`, copying an existing one:
   ```ts
   const uploadReceiptToS3 = multer({
     storage: multerS3({
       s3: s3,
       bucket: process.env.AWS_S3_BUCKET_NAME,
       metadata: function (_req: Request, file: any, cb: any) {
         cb(null, { fieldName: file.fieldname });
       },
       key: function (req: any, file: any, cb: any) {
         cb(null, `${process.env.NODE_ENV}/receipts/${req.body.userId}/${Date.now()}__${file.originalname}`);
       }
     })
   });
   ```
   Keep the `${process.env.NODE_ENV}/` prefix so dev, uat and prod files stay apart.
3. **Route** (multer runs before the controller, so the body fields must come from the form-data text fields, and auth runs first):
   ```ts
   this.express.post(
     '/uploadReceipt',
     this.userAuth.userAuthToken,
     uploadReceiptToS3.array('receipt', 4), // field name, max files
     this.controller.uploadReceipt
   );
   ```
4. **Controller**: read `req.files` (typed `any`), map each to `file.location` (public URL) or `file.key`, and return with `successResData`. Return `validationErrorRes` or `errorResponse` when `req.files` is empty.
5. **Limits and types**: add a `fileFilter` and `limits: { fileSize }` to the multer options when the type or size matters. Images should be JPEG, PNG or WebP.
6. **Type-check**: `npx tsc --noEmit`.
7. **Document**: add the endpoint to the README API table, with the form field name and limit.

## Checklist

- [ ] Uploader lives in `aws.utils.ts`, key starts with `NODE_ENV`.
- [ ] Auth middleware runs before the multer middleware.
- [ ] `fileFilter` and `fileSize` limits set for user input.
- [ ] Controller handles an empty `req.files`.
- [ ] No keys or bucket names hard-coded. They come from `.env`.

## Gotchas

- Some uploader keys read `req.body.userId` or `req.body.postId`, and multer reads the body before the file. Send those fields before the file part in the form, or the key becomes `undefined`.
- `uploadSellImageToS3`'s key function reads `req.files`, which is not set until the upload starts. It is fragile. Prefer a key built from a generated id.
- S3 client is created at import time with `AWS_S3_*` env vars. Set them before starting the server.
