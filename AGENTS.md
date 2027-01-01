# AGENTS.md

Guidance for AI coding agents (Claude Code, Copilot, Cursor, etc.) and new developers working in this repo.
Read this before making changes. For setup and architecture details see [README.md](README.md).

## Project at a glance

- **What:** Backend REST + Socket.IO API for **Soldkart** (classifieds marketplace: ads/posts, categories, locations, users, chat).
- **Stack:** Node.js 20, TypeScript 5 (strict), Express 4, Mongoose 7 (MongoDB), Socket.IO 4, JWT auth, AWS S3 uploads (multer-s3), Fast2SMS for OTP.
- **Entry point:** `src/index.ts` (creates HTTP server, Socket.IO, listens on `PORT_DEV`).
- **App setup:** `src/app.ts` (Mongo connection, middleware, routes mounted under `/api/v1`).

## Commands

```powershell
npm install          # install deps
npm run dev          # ts-node --transpile-only src/index.ts (no type-check, no reload)
npm start            # nodemon --watch src + ts-node (reloads on change)
npm run format       # prettier --write .
npx tsc --noEmit     # type-check the whole project (run this before finishing a change)
```

There is no `build` script. `dist/` is a stale compiled copy of `src/` and is **not** the source of truth.

## Folder map

```
src/
├── index.ts              # server bootstrap (http + socket.io + listen)
├── app.ts                # express app, Mongo connect, global middleware, 404
├── apiValue.ts           # env-derived config (port, Mongo URL per NODE_ENV)
├── socket-io.ts          # Socket.IO server, auth, chat events
├── constant/             # shared constants (defaultValues.js: chat events, statuses)
├── features/             # one folder per feature: router + controller + services + validator
│   ├── index.v1.route.ts # mounts every feature router under /api/v1
│   ├── home.routs.ts     # GET / welcome
│   ├── login/            # OTP, signUp, loginWithPassword, changePassword ...
│   ├── user/             # getUserData, saveUserData, uploadProfile, addFollowing, deleteAccount
│   ├── ads_post/         # sellPost.* : savePost, updatePost, getPost, search, likes/views, image upload
│   ├── chats/            # chat.* : chat rooms, chat details, sendImage (+ socket helpers)
│   └── std_data/         # categories, sub-categories, states, districts, cities, brands, additional details
├── interface/            # TypeScript interfaces for documents (one per entity)
├── schema/               # Mongoose schemas + model export (one per entity)
├── middleware/           # userAuth.middleware.ts (JWT), error.middleware.ts
├── services/             # response.service.ts (JSON envelope), s3Upload.service.ts, sms.service.ts
├── utils/                # aws.utils.ts (multer-s3 uploaders), file/common/httpException/etc.
└── assets/images/        # static category images, served at /assets
dist/                     # build output, tracked in git by mistake: do not edit
```

## Conventions

### Request flow
`route → (auth middleware) → validator (express-validator) → controller → service → schema/model`

- **Routers** (`*.router.ts` / `*.route.ts`) only declare paths, middleware and handlers. No business logic.
- **Validators** (`*.validator.ts`) export arrays of `check(...)` rules. Controllers call `validationResult(req)` and respond with `apiRes.validationErrorRes`.
- **Controllers** (`*.controller.ts`) parse input, call services/schemas, and send the response. Wrap the body in `try/catch` and return `apiRes.catchError(res)` on failure.
- **Services** (`*.services.ts`) hold reusable data-access logic. Models are accessed through services when the logic is reused.
- Controllers and routers are **classes with arrow-function properties** (e.g. `public savePost = async (req, res) => {}`) so they can be passed directly to Express.

### Responses
Always use `ResponseService` (`src/services/response.service.ts`). Do not call `res.json` with ad-hoc shapes.

| Helper | HTTP | Body |
| --- | --- | --- |
| `successRes(res, msg)` | 200 | `{ status: true, message }` |
| `successResData(res, msg, data)` | 200 | `{ status: true, message, data }` |
| `validationErrorRes(res, errors)` | 400 | `{ status: false, message: { field: msg } }` |
| `validationErrorData(res, msg, data)` | 400 | `{ status: false, message, data }` |
| `unauthorizedRes(res, msg)` | 401 | `{ status: false, message }` |
| `notFoundRes(res, msg)` | 404 | `{ status: false, message }` |
| `errorResponse(res, msg)` | 500 | `{ status: false, message }` |
| `catchError(res)` | 500 | `{ status: false, message: 'Internal Server Error' }` |

### Auth
- `UserAuthMiddleware.userAuthToken`: requires `Authorization: Bearer <jwt>`; sets `req.body.userAuthId` to the decoded payload (`id`, `userId`, `loginWith`).
- `UserAuthMiddleware.userOrGuestAuthToken`: optional auth; sets `req.body.userAuthId = "guest"` when no header.
- Pick the one that matches the endpoint's access rule. Public endpoints get no auth middleware.

### Files and naming
- Folder names are `snake_case` for feature groups (`ads_post`, `std_data`). Files are `<feature>.<role>.ts`, e.g. `user.controller.ts`.
- Entities: `src/interface/<name>.interface.ts` + `src/schema/<name>.schema.ts`. Model names are PascalCase (`User`, `AdsPost`, `Category`).
- Register every new router in `src/features/index.v1.route.ts`.
- Use relative imports (`../../schema/user.schema`), which is what almost every file already does. `tsconfig` sets `baseUrl: ./src`, but don't rely on non-relative paths.
- Formatting: Prettier (`.prettierrc`): single quotes, semicolons, 2 spaces, print width 100, no trailing commas.

### Uploads
Use the multer-s3 instances in `src/utils/aws.utils.ts` (`uploadProfileToS3`, `uploadSellImageToS3`, `uploadChatsImageToS3`). S3 keys are prefixed with `NODE_ENV` (`dev/`, `uat/`, `prod/`). Never write uploads to local disk for new code.

### Real-time (Socket.IO)
- Event names live in `src/constant/defaultValues.js` (`defaultValue.chatEvent`). Add new names there, not as string literals.
- Socket handshake sends `Authorization` header and `userId` in `query`. The `userSocketMap` maps userId to socket id.

### Config and secrets
- All config comes from `.env` (git-ignored). Never commit `.env`, keys, or tokens. Never paste real values into code, docs, tests, or chat.
- Variables are listed in the README. Add any new variable there and in `.env` locally, never with a real value in the repo.
- `NODE_ENV` must be `dev`, `uat` or `prod`. It selects the Mongo URL (`apiValue.ts`) and S3 key prefix.

## Do / Don't

- **Do** keep changes scoped. Don't refactor unrelated feature folders in the same change.
- **Do** run `npx tsc --noEmit` after editing TypeScript. The tsconfig is strict (`noUnusedLocals`, `noImplicitAny`).
- **Do** follow the skills in `.claude/skills/` for common tasks: adding endpoints, feature modules, models, S3 uploads, and socket events.
- **Don't** edit anything in `dist/`.
- **Don't** add new `.js` files under `src/`. The `.js` files in `src/services/` and `src/services/unUsed/` are legacy. Write new code in TypeScript.
- **Don't** put secrets in code, `.env.example`, or commit messages.
- **Don't** change response shapes used by the mobile/web clients without calling it out in the PR.
- **Don't** add a new auth scheme or change JWT payload fields without checking every consumer of `userAuthId`.

## Known issues (not yet fixed)

These are real problems found while documenting the repo. Fix them in their own change, and don't copy the pattern.

1. **Socket auth always fails.** `UserAuthMiddleware.verifyToken` returns the result of `jwt.verify` with a callback, which is `undefined`, so `socket-io.ts` rejects every connection with `authentication error`. Use synchronous `jwt.verify` in a try/catch.
2. **Global error handler is not an error handler.** `app.ts` registers `(error, req, res)` with three arguments, so Express treats it as normal middleware. Use four arguments `(error, req, res, next)`.
3. **Deprecated crypto in OTP.** `login.services.ts` uses `crypto.createCipher` and `createDecipher` (removed from the API, no IV). Move to `createCipheriv`/`createDecipheriv` with a random IV. This changes the OTP hash format, so coordinate with the clients.
4. **`dist/` is tracked** in git but is not in `.gitignore`. Add it to `.gitignore` and run `git rm -r --cached dist` when the team agrees.
5. **Inconsistent names:** the `ads_post/` folder holds `sellPost.*` files, `sdtData.controller.ts` is misspelled (`stdData`), `locations.interfase.ts` is misspelled, and routers are named `*.router.ts`, `*.route.ts` or `home.routs.ts`. Rename only when touching those files. Stale `dist/` files still show older names such as `adsPost.servie.js`.
6. `package.json` has `"main": "server.js"`, which does not exist. Also no `build` script.
7. Legacy upload paths in `app.ts` (`/upload/ads_images`, `/upload/profile_images`) point at local folders that are not in the repo.
8. **OTP SMS is disabled.** `login.controller.ts` has `sendOtpSMS` commented out, so users never receive an OTP. Re-enable it once the OTP format fix (#3) is in place.
9. **Password login security (high priority).** `loginWithPassword` returns the stored bcrypt `password` inside `user`. It also returns the user for `google`/`facebook` accounts without any password check or token. Strip `password` from responses and require a token or provider verification for those logins.
10. `checkValidUser` puts the plain-text password in the Mongo query. Hashed passwords never match, so the check is broken. Compare with bcrypt after looking up by `userId`.

## Definition of done

- [ ] Type-check passes: `npx tsc --noEmit`.
- [ ] Server starts: `npm run dev` connects to Mongo and logs `Listening on port ...`.
- [ ] New endpoints are registered under `/api/v1` and documented in the README API table.
- [ ] New env vars are listed in the README.
- [ ] No secrets or `.env` content in the diff.
