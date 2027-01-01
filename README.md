# Soldkart Backend (`soldkart_api`)

REST and Socket.IO backend for **Soldkart**, a classifieds marketplace where users post ads, browse by category and location, follow sellers, like and view posts, and chat with each other.

> For coding guidelines used by AI agents and contributors, see [AGENTS.md](AGENTS.md). Task-specific how-tos live in [.claude/skills/](.claude/skills/).

---

## Contents

1. [About](#about)
2. [Tech stack](#tech-stack)
3. [Prerequisites](#prerequisites)
4. [Setup](#setup)
5. [Environment variables](#environment-variables)
6. [Scripts](#scripts)
7. [System architecture](#system-architecture)
8. [Project structure](#project-structure)
9. [Request lifecycle](#request-lifecycle)
10. [Data model](#data-model)
11. [API reference](#api-reference)
12. [Realtime (Socket.IO)](#realtime-socketio)
13. [Authentication](#authentication)
14. [File uploads](#file-uploads)
15. [Responses and errors](#responses-and-errors)
16. [Conventions](#conventions)
17. [Troubleshooting](#troubleshooting)
18. [Known issues](#known-issues)

---

## About

Soldkart's backend provides:

- **Accounts:** sign up with phone or email, password login, OTP by SMS, Google sign-in, change password, account deletion.
- **Classifieds:** create, edit, and search posts with images, price, location, category, sub-category, brand and extra attributes. Track views and likes.
- **Reference data:** categories, sub-categories, brands, states, districts, cities, and per-category additional-detail fields.
- **Chat:** one-to-one chat rooms per ad, text and image messages, delivered and read receipts, online status.
- **Following:** users can follow sellers.

The service is a single Node.js process. It serves REST endpoints under `/api/v1`, a Socket.IO server on the same port, and stores data in MongoDB. Images go to AWS S3.

---

## Tech stack

| Area | Technology |
| --- | --- |
| Runtime | Node.js 20 (matches `@tsconfig/node20`) |
| Language | TypeScript 5, `strict` mode |
| HTTP | Express 4, `cors`, `morgan` logging |
| Database | MongoDB via Mongoose 7, `@typegoose/auto-increment` for sequence ids |
| Realtime | Socket.IO 4 |
| Auth | JSON Web Tokens (`jsonwebtoken`), bcrypt password hashes, OTP with `otp-generator` |
| Validation | `express-validator` |
| Uploads | `multer`, `multer-s3`, `@aws-sdk/client-s3` |
| Messaging | Fast2SMS API for OTP SMS (via `axios`) |
| Dev tooling | `ts-node`, `nodemon`, Prettier |

---

## Prerequisites

- **Node.js 20 LTS** (earlier README said 18.15.0. Use 20 to match the types and tsconfig).
- **npm** (comes with Node).
- **MongoDB**: a local instance or a hosted cluster (Atlas). You need a connection string.
- **AWS S3 bucket** and an IAM key with `PutObject` and `GetObject` on it. Needed only for uploads.
- **Fast2SMS API key** for OTP SMS. Needed only for the OTP flow.
- **Windows:** `bcrypt` is a native module. If `npm install` fails, install the "Desktop development with C++" workload from Visual Studio Build Tools, or use a prebuilt Node version.

---

## Setup

```powershell
# 1. Clone and enter the repo
git clone <repo-url> soldkart_api
cd soldkart_api

# 2. Install dependencies
npm install

# 3. Create your local env file (see the next section) and fill in values
New-Item -ItemType File .env

# 4. Start the dev server (no type-check, no reload)
npm run dev
```

You should see `🚀 Listening on port 8080` (or your `PORT_DEV`). Then open `http://localhost:8080/` and you'll get `Welcome to Soldkart`.

Check the API is mounted: `http://localhost:8080/api/v1/`.

For live reload while you edit:

```powershell
npm start
```

Before you commit, type-check the whole project:

```powershell
npx tsc --noEmit
```

---

## Environment variables

Create a `.env` file in the project root. It is git-ignored. Never commit it.

| Variable | Required | Example (placeholder) | Purpose |
| --- | --- | --- | --- |
| `NODE_ENV` | yes | `dev` | Environment: `dev`, `uat` or `prod`. Picks the Mongo URL and the S3 key prefix. |
| `PORT_DEV` | yes | `8080` | HTTP and Socket.IO port. The name is historical: it is used in every environment. |
| `MONGO_URL_DEV` | when `NODE_ENV=dev` | `mongodb://127.0.0.1:27017/soldkart_dev` | MongoDB connection string for dev. |
| `MONGO_URL_UAT` | when `NODE_ENV=uat` | `mongodb+srv://<user>:<pass>@<cluster>/soldkart_uat` | MongoDB connection string for UAT. |
| `MONGO_URL_PRO` | when `NODE_ENV=prod` | `mongodb+srv://<user>:<pass>@<cluster>/soldkart` | MongoDB connection string for production. |
| `JWT_KEY` | yes | `<long random string>` | Secret used to sign and verify JWTs. |
| `OTP_KEY` | yes | `<long random string>` | Secret used to encrypt the OTP hash. |
| `SMS_APP_KEY` | for OTP | `<fast2sms api key>` | Fast2SMS authorization key. |
| `AWS_S3_ACCESS_KEY` | for uploads | `<access key id>` | IAM access key id. |
| `AWS_S3_ACCESS_KEY_SECRET` | for uploads | `<secret>` | IAM secret access key. |
| `AWS_S3_BUCKET_NAME` | for uploads | `soldkart-assets` | S3 bucket name. |
| `AWS_S3_REGION` | for uploads | `ap-south-1` | S3 region. |

Example `.env` with placeholder values only:

```dotenv
NODE_ENV=dev
PORT_DEV=8080
MONGO_URL_DEV=mongodb://127.0.0.1:27017/soldkart_dev
JWT_KEY=replace-with-a-long-random-string
OTP_KEY=replace-with-another-long-random-string
SMS_APP_KEY=replace-with-fast2sms-key
AWS_S3_ACCESS_KEY=replace-me
AWS_S3_ACCESS_KEY_SECRET=replace-me
AWS_S3_BUCKET_NAME=replace-me
AWS_S3_REGION=ap-south-1
```

Generate a random secret:

```powershell
node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"
```

---

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Runs `src/index.ts` with `ts-node --transpile-only`. Fast start, no type-checking. |
| `npm start` | `nodemon --watch src` runs `ts-node src/index.ts`. Restarts on change. |
| `npm run format` | Formats the repo with Prettier. |
| `npx tsc --noEmit` | Type-checks the project. Use before committing. |

There is no `build` script yet. The `dist/` folder is an old compiled copy and is not used to run the server.

---

## System architecture

```mermaid
flowchart LR
    subgraph Clients
        A[Mobile app]
        B[Web app]
    end

    subgraph Backend["soldkart_api (Node.js, single process)"]
        direction TB
        H[HTTP server<br/>Express 4<br/>/api/v1/*]
        S[Socket.IO server<br/>chat events]
        M[Middleware<br/>cors, json, morgan,<br/>JWT auth, multer]
        F[Feature modules<br/>router → validator →<br/>controller → service]
    end

    DB[(MongoDB<br/>Mongoose models)]
    S3[(AWS S3<br/>images)]
    SMS[Fast2SMS<br/>OTP delivery]

    A -- REST / JSON --> H
    B -- REST / JSON --> H
    A -- WebSocket / polling --> S
    B -- WebSocket / polling --> S
    H --> M --> F
    F --> DB
    S --> DB
    F -- multer-s3 --> S3
    F -- OTP SMS --> SMS
    S -. emits to user sockets .-> A
    S -. emits to user sockets .-> B
```

### Components

- **HTTP server** (`src/index.ts`, `src/app.ts`): creates the Express app, connects to MongoDB, sets middleware, and mounts routes at `/api/v1`. Unknown paths return 404 JSON.
- **Socket.IO** (`src/socket-io.ts`): shares the HTTP server. Handles chat send, delivered, read, and presence events. Connections require a JWT in the `Authorization` header.
- **Feature modules** (`src/features/*`): one folder per business area, each with its own router, validator, controller and service.
- **Data layer** (`src/schema/*`, `src/interface/*`): Mongoose models and their TypeScript types.
- **Shared services** (`src/services/*`): response helper, S3 uploader, SMS sender.
- **Configuration** (`src/apiValue.ts`): picks the port and Mongo URL from `NODE_ENV`.

### Deployment view (environments)

| `NODE_ENV` | Mongo variable | S3 key prefix | Typical use |
| --- | --- | --- | --- |
| `dev` | `MONGO_URL_DEV` | `dev/` | local development |
| `uat` | `MONGO_URL_UAT` | `uat/` | client testing |
| `prod` | `MONGO_URL_PRO` | `prod/` | live traffic |

---

## Project structure

```
soldkart_api/
├── .claude/skills/          # task guides for AI agents (add endpoint, module, model, S3, socket)
├── AGENTS.md                # conventions, commands, known issues for contributors and agents
├── README.md                # this file
├── package.json             # scripts and dependencies
├── tsconfig.json            # strict TypeScript config (src → dist)
├── .prettierrc              # formatting rules
├── nodemon.json             # nodemon config (empty)
├── dist/                    # old compiled output (do not edit)
└── src/
    ├── index.ts             # entry point: HTTP server, Socket.IO, listen
    ├── app.ts               # Express app, Mongo connection, middleware, routes, 404
    ├── apiValue.ts          # config from env (port, Mongo URL per NODE_ENV)
    ├── socket-io.ts         # Socket.IO server, auth and chat event handlers
    ├── constant/
    │   └── defaultValues.js # chat event names, statuses, ad types
    ├── features/            # feature modules
    │   ├── index.v1.route.ts    # mounts every feature under /api/v1
    │   ├── home.routs.ts        # GET / (welcome)
    │   ├── login/               # OTP, sign-up, login, password
    │   ├── user/                # profile, follow, delete account
    │   ├── ads_post/            # posts (sellPost.*), images, search, likes and views
    │   ├── chats/               # chat rooms, messages, chat images
    │   └── std_data/            # categories, sub-categories, locations, brands
    ├── interface/           # TypeScript types per entity
    ├── schema/              # Mongoose schemas and models per entity
    ├── middleware/
    │   ├── userAuth.middleware.ts   # JWT checks (required and optional)
    │   └── error.middleware.ts      # error response helper
    ├── services/
    │   ├── response.service.ts      # JSON response envelope
    │   ├── s3Upload.service.ts      # S3 client for uploads
    │   └── sms.service.ts           # OTP SMS via Fast2SMS
    ├── utils/
    │   ├── aws.utils.ts             # multer-s3 uploaders (profile, post, chat images)
    │   ├── commonFunction.utils.ts  # shared helpers
    │   ├── file.utils.ts, randomNumber.utils.ts, rxgExpress.utils.ts, httpException.utils.ts
    │   └── errorCode.ts
    └── assets/images/cat_images/    # category icons, served at /assets/...
```

Files under `src/services/unUsed/` and the `.js` files in `src/services/` are legacy and not used by the app.

---

## Request lifecycle

```mermaid
sequenceDiagram
    participant C as Client
    participant A as app.ts middleware
    participant R as Feature router
    participant Au as userAuthToken
    participant V as Validator
    participant Ctl as Controller
    participant Svc as Service / Schema
    participant DB as MongoDB

    C->>A: POST /api/v1/ads_post/savePost (JSON)
    A->>A: morgan, express.json, cors
    A->>R: route to /ads_post
    R->>V: validate body (check rules)
    alt invalid
        V-->>C: 400 { status:false, message:{field:msg} }
    else valid
        R->>Ctl: savePost(req, res)
        Ctl->>Svc: AdsPostSchema.create(data)
        Svc->>DB: insert
        DB-->>Svc: saved document
        Ctl-->>C: 200 { status:true, message, data }
    end
```

Routes that need login add `userAuthToken` before the validator. It returns `401` when the token is missing or invalid.

---

## Data model

MongoDB collections, each defined in `src/schema/` with an interface in `src/interface/`:

| Model | Collection (Mongoose) | Purpose | Key fields |
| --- | --- | --- | --- |
| `User` | `users` | Accounts | `name`, `userId` (phone or email), `loginWith`, `password` (bcrypt), `profileImage`, `status`, `lastOnline`, `isDelete`, `isActive` |
| `AdsPost` | `adsposts` | Classified ads | `uid` → User, `postId` (auto-increment), `title`, `description`, `imageUrl[]`, `price`, `location`, `mainCatId` → Category, `subCatId` → SubCategory, `brandId` → Brand, `additionalDetails`, `isActive`, `isSoldOut`, `isDeleted` |
| `Category` | `categories` | Top-level categories | `name`, `imageUrl`, `orderNo`, `isActive` |
| `SubCategory` | `subcategories` | Sub-categories | `name`, `imageUrl`, `mainCatId` → Category, `isActive` |
| `Brand` | `brands` | Brands per category | `name`, `mainCatId` → Category, `isActive` |
| `AdditionalDetails` | `additionaldetails` | Extra attribute fields per category | `mainCatId` → Category, `subCatId[]`, `fields[]` |
| `Locations` | `locations` | States with their districts and cities | `name`, `locationsModel[]`, `cities[]` |
| `Follower` | `followers` | Who follows whom | `userId` → User, `followerUId` → User, `isRead` |
| `SearchAds` | `searchads` | Recorded search keywords | `keyword` |
| `ChatRoom` | `chatrooms` | A chat about one ad between buyer and seller | `postId` → AdsPost, `buyerId`, `sellerId` → User, `isBlock`, `blockBy`, `deleteUid[]`, `active` |
| `chats` | `chats` | Chat messages | `chatRoomId` → ChatRoom, `messageType`, `message`, `sendBy` → User, `status` (`send`, `delivered`, `read`) |

Collection names are Mongoose's default (lowercase plural of the model name). The schema files are the source of truth.

All models that track changes use `timestamps: true` (`createdAt`, `updatedAt`).

---

## API reference

All paths are prefixed with **`/api/v1`**. Example: `POST /api/v1/login/sendOTP`.

**Auth column:** `JWT` = needs `Authorization: Bearer <token>`. `Optional` = works without a token and uses one if sent. `—` = public.

### Home and reference data (`/std_data`, `/`)

| Method | Path | Auth | Description |
| --- | --- | --- | --- |
| GET | `/` | — | Welcome message (`/api/v1/`). |
| POST | `/std_data/addCategory` | — | Create a category. |
| POST | `/std_data/getCategory` | — | List categories. |
| POST | `/std_data/addSubCategory` | — | Create a sub-category. |
| POST | `/std_data/getSubCategory` | — | List sub-categories for a category. |
| POST | `/std_data/getState` | — | List states. |
| POST | `/std_data/getDistricts` | — | List districts for a state. |
| POST | `/std_data/getCities` | — | List cities for a district. |
| POST | `/std_data/getBrandName` | — | List brands. |
| POST | `/std_data/getAdditionalDetails` | — | Extra detail fields for a category. |

> `std_data` admin writes (`addCategory`, `addSubCategory`) are not authenticated. Restrict them before production.

### Login and sign-up (`/login`)

| Method | Path | Auth | Description |
| --- | --- | --- | --- |
| POST | `/login/isRegistered` | — | Check whether a phone or email is registered. |
| POST | `/login/sendOTP` | — | Generate a 4-digit OTP (phone only) and return an encrypted `hash`. **The SMS send is currently commented out**, so no OTP reaches the user yet. See Known issues. |
| POST | `/login/verifyOTP` | — | Verify the OTP against the `hash` (5-minute expiry). |
| POST | `/login/signUp` | — | Create an account (password hashed with bcrypt). |
| POST | `/login/signUpWithGoogle` | — | Register a Google sign-in account. |
| POST | `/login/loginWithPassword` | — | Log in with `userId` and `password`. Returns a JWT for password accounts. |
| POST | `/login/checkValidUser` | — | Check `userId` and `password` for phone accounts. |
| POST | `/login/changePassword` | JWT | Change password with `currentPassword` and `newPassword`. |

### User (`/user`)

| Method | Path | Auth | Description |
| --- | --- | --- | --- |
| POST | `/user/getUserData` | JWT | Profile of the logged-in user. |
| POST | `/user/saveUserData` | JWT | Update profile fields. |
| PUT | `/user/uploadProfile` | JWT | Upload a profile image (multipart, field `imageUrl`, 1 file). |
| POST | `/user/addFollowing` | JWT | Follow or unfollow a user. |
| POST | `/user/deleteAccount` | JWT | Delete (soft-delete) the account. |

### Ads (`/ads_post`)

| Method | Path | Auth | Description |
| --- | --- | --- | --- |
| POST | `/ads_post/uploadImages` | JWT | Upload up to 4 ad images (multipart, field `imageUrl`). Returns the URLs. |
| POST | `/ads_post/savePost` | — | Create an ad. Needs `title`, `description`, `imageUrl`, `price`, `location`, `mainCatId`, `subCatId`. |
| PATCH | `/ads_post/updatePost` | JWT | Update an ad. |
| POST | `/ads_post/getPost` | — | Get ads (feed or filtered). |
| POST | `/ads_post/getPostByUser` | Optional | Ads by a user (`myAds`, `otherAds`, `favorites`). |
| POST | `/ads_post/addViewAction` | — | Record a view. Needs `postId`, `userId`. |
| POST | `/ads_post/addLikeAction` | JWT | Like or unlike an ad. Needs `postId`, `userId`. |
| GET | `/ads_post/searchKeyword` | Optional | Keyword suggestions. |
| GET | `/ads_post/searchAds` | Optional | Search ads. |

### Chat (`/chat`)

| Method | Path | Auth | Description |
| --- | --- | --- | --- |
| POST | `/chat/createChatRoom` | JWT | Open a chat room for an ad. |
| GET | `/chat/getChatRooms` | JWT | List the user's chat rooms with unread counts. |
| PATCH | `/chat/updateChatRoom` | JWT | Update a chat room. |
| POST | `/chat/getChatDetails` | JWT | Latest messages in a room (up to 50). Read receipts are sent over the socket, not by this call. |
| POST | `/chat/sendImage` | JWT | Upload a chat image (multipart, field `image`, 1 file). Emits to the room. |

---

## Realtime (Socket.IO)

- **URL:** the same host and port as HTTP, default Socket.IO path `/socket.io`.
- **Transports:** `websocket`, then `polling`.
- **Auth:** send the header `Authorization: Bearer <jwt>` on connect. Also send `userId` in the query string, e.g. `?userId=<id>`.
- **Presence:** on connect the user is set to `online`. On disconnect they are set to `offline` and `lastOnline` is stored.

Event names come from `src/constant/defaultValues.js`:

| Direction | Event | Purpose |
| --- | --- | --- |
| Client → server | `send-text` | Send a text message to a chat room. |
| Client → server | `delivered-message` | Mark a message as delivered. |
| Client → server | `read-message` | Mark a message as read. |
| Server → client | `get-message` | New message in a room. |
| Server → client | `send-image` | New image message (after `sendImage`). |
| Server → client | `message-status-change` | Status of a message changed. |
| Server → client | `chatroom-updated` | Chat room list should refresh. |

> **Known issue:** the current token check in `socket-io.ts` always rejects connections. See [Known issues](#known-issues).

---

## Authentication

- **Login** returns a JWT signed with `JWT_KEY`. The payload has `id` (user `_id`), `userId` (phone or email), and `loginWith`.
- **Protected routes** read `Authorization: Bearer <token>`. The decoded payload goes into `req.body.userAuthId`.
- **Optional auth** (`userOrGuestAuthToken`) lets guests use a route. A guest gets `userAuthId = "guest"`.
- **OTP flow:** `sendOTP` returns an encrypted `hash` with the OTP and expiry inside. The client sends the `hash` and the OTP to `verifyOTP`. The server keeps no OTP state. Right now the SMS step is disabled in code, so this flow cannot complete for real users until it is re-enabled.

---

## File uploads

Uploads go directly to S3 with `multer-s3`. Object keys are prefixed with the environment:

| Purpose | Key pattern |
| --- | --- |
| Profile image | `<NODE_ENV>/usersProfile/<userId>/<file>` |
| Ad images | `<NODE_ENV>/postImage/<postId>/<index>__<file>` |
| Chat images | chat image path under `<NODE_ENV>/` |

Send uploads as `multipart/form-data`. The field names are in the API reference above. Use `imageUrl` for ads and profile, and `image` for chat.

---

## Responses and errors

Every JSON response uses one of these shapes:

```json
{ "status": true,  "message": "Success text", "data": { } }
{ "status": false, "message": "Error text" }
{ "status": false, "message": { "price": "Price is Required" } }
```

| HTTP | Used for |
| --- | --- |
| 200 | Success |
| 400 | Validation errors (`message` is an object of field errors) |
| 401 | Missing or invalid token |
| 404 | Unknown route (`Page not found`) |
| 500 | Server error (`Internal Server Error`) |

---

## Conventions

- **Layers:** router → validator → controller → service → schema. Keep routers free of business logic.
- **Controllers and routers** are classes whose handlers are arrow functions.
- **Response helpers only:** use `ResponseService`. Don't hand-write JSON.
- **Files:** `<feature>.<role>.ts` inside feature folders. Entities get one interface and one schema file each.
- **Formatting:** Prettier (`.prettierrc`): single quotes, semicolons, 2 spaces, width 100.
- **Secrets:** only in `.env`. Never in code, docs, or commits.

The full list and the "do not" rules are in [AGENTS.md](AGENTS.md).

---

## Troubleshooting

| Symptom | Likely cause and fix |
| --- | --- |
| `App starting error: ...` and exit | Mongo URL is wrong or the database is not reachable. Check `MONGO_URL_*` for your `NODE_ENV`. |
| Server starts but routes return 404 | Check the `/api/v1` prefix. Unknown paths always return 404. |
| `401 Invalid Token provide` | JWT was signed with another `JWT_KEY`, or it expired. Log in again. |
| `Auth header not provided` (500) | The route needs `Authorization: Bearer <token>`. |
| OTP SMS not received | Expected for now: the SMS call is commented out in `login.controller.ts`. Re-enable it before testing real SMS delivery, then check `SMS_APP_KEY` and the Fast2SMS balance. |
| Image upload fails | Check all `AWS_S3_*` variables and the bucket's IAM policy. |
| `npm install` fails on `bcrypt` (Windows) | Install Visual Studio Build Tools (C++), then run `npm install` again. |
| Socket connections are refused | Known issue: the socket auth check always fails. See below. |

---

## Known issues

These are open problems found while writing this README. Details and suggested fixes are in [AGENTS.md](AGENTS.md#known-issues-not-yet-fixed).

1. Socket.IO auth rejects every connection (`verifyToken` uses a callback-style `jwt.verify`).
2. The global error handler in `app.ts` has three arguments, so Express does not treat it as an error handler.
3. OTP encryption uses the removed `crypto.createCipher` with no IV.
4. `dist/` is committed but not ignored, and there is no build script.
5. Some files and folders use misspelled or mixed names (`sellPost`, `sdtData`, `interfase`, `.routs`).
6. **OTP SMS is disabled.** The call to `sendOtpSMS` in `login.controller.ts` is commented out.
7. **Password login security:** `loginWithPassword` returns the stored bcrypt `password` in the `user` object, and it skips the password check and issues no token for Google or Facebook accounts. Fix both before release.
8. `checkValidUser` compares the password in plain text inside the Mongo query, which never matches hashed passwords.
