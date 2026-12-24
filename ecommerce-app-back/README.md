# E-commerce API — built from the Node.js course (Negm Courses)

Backend-only build of the project taught in **كورس Node.js بالعربي** (channel: Negm Courses), starting at
«NPM و Express.js وبناء أول REST API — المحاضرة 2 الجزء 1» (`AY4cb-272qw`) and running to
«تسجيل الدخول و JWT وحماية الـ Routes — المحاضرة 5 الجزء 2» (`ddTk9MCUrxY`).

The file names, folders, route paths and the shapes of the service classes follow what is written on
screen in those videos. Anything I could not read on screen is listed at the end under **Assumptions**.

## Stack

Node.js (CommonJS) · Express 5 · MongoDB + Mongoose · slugify · bcrypt · jsonwebtoken ·
express-validator · Multer + Cloudinary (`multer-storage-cloudinary`) · helmet · cors ·
express-rate-limit · morgan · nodemailer · dotenv

## Structure

```
ecommerce-api/
├── app.js                          # express app: middlewares, routers, 404, globalError
├── server.js                       # connectDB() then app.listen(PORT)
├── config/
│   ├── connectDB.js                # mongoose.connect(MONGO_URI), sanitizeFilter
│   └── cloudinary.js               # cloudinary config + multer upload (single image)
├── features/
│   ├── auth/
│   │   ├── auth.controller.js      # signup, resendOtp, confirmEmail, login, forgetPassword, resetPassword
│   │   ├── auth.route.js           # /signup /resend-otp /confirm-email /login /forget-password /reset-password/:token
│   │   └── auth.service.js         # class AuthService (static methods)
│   ├── products/
│   │   ├── products.controller.js
│   │   ├── products.model.js       # slug hook, pre-find soft delete filter, image {url, public_id}
│   │   ├── products.route.js
│   │   └── products.service.js     # class ProductsService (static methods)
│   └── users/
│       ├── users.controller.js
│       ├── users.model.js          # slug, comparePassword, generateToken, toJSON, tokenVersion
│       ├── users.route.js
│       └── users.service.js
├── middlewares/
│   ├── authMiddleware.js           # Bearer token, jwtVerify, tokenVersion check
│   ├── globalError.js              # CastError, 11000, ValidationError, JWT, Multer; dev vs prod
│   ├── restrictTo.js               # restrictTo("admin")
│   └── validate.js                 # express-validator chains -> 400
├── utils/
│   ├── ApiFeatures.js              # filter / search / sort / fields / pagination + filterFields
│   ├── AppError.js
│   ├── cleanupImage.js             # cloudinary.uploader.destroy(public_id)
│   ├── emailTemplate.js
│   └── sendEmail.js
├── validations/
│   ├── auth.validations.js
│   ├── products.validations.js
│   └── users.validations.js
├── public/
├── tests/                          # NOT in the videos - added so the build can be verified
├── .env / .env.example
└── package.json
```

## Endpoints

Base URL in the videos is `http://localhost:3000`.

### Products (`/products`)

| Method | Path | Auth | Notes |
| --- | --- | --- | --- |
| GET | `/products` | public | Query string through `ApiFeatures`: `category`, `price[gt]`, `price[gte]`, `price[lt]`, `price[lte]`, `search`, `sort`, `fields`, `page`, `limit` |
| POST | `/products` | admin | `multipart/form-data`: `name`, `description`, `price`, `category`, `image` (file) |
| GET | `/products/deleted-products` | admin | Soft-deleted products |
| GET | `/products/get-states` | public | Aggregation: count / avg / min / max price per category |
| GET | `/products/slug/:slug` | public | |
| GET | `/products/:id` | public | |
| PATCH | `/products/:id` | admin | |
| PATCH | `/products/:id/soft-delete` | admin | Sets `isDeleted: true` |

### Auth (`/auth`)

| Method | Path | Body |
| --- | --- | --- |
| POST | `/auth/signup` | `name`, `email`, `password` |
| POST | `/auth/resend-otp` | `email` |
| POST | `/auth/confirm-email` | `email`, `code` |
| POST | `/auth/login` | `email`, `password` → returns the JWT |
| POST | `/auth/forget-password` | `email` |
| POST | `/auth/reset-password/:token` | `password` |

### Users (`/users`, admin only)

| Method | Path |
| --- | --- |
| GET | `/users` |
| GET | `/users/deleted-users` |
| GET | `/users/statistics` |
| GET | `/users/:id` |

## Behaviour

- **Soft delete**: `isDeleted` is `select: false` and a `pre(/^find/)` hook hides deleted products from
  every read; `ApiFeatures.filterFields` strips `isDeleted` from responses.
- **Slug**: generated from the name on `save` and on `findOneAndUpdate`.
- **OTP**: `crypto.randomBytes` (6 chars, 10 minutes). **Reset token**: random 32 bytes, stored as a
  sha256 hash with a 10 minute expiry; a reset bumps `tokenVersion`, so every old JWT dies.
- **Passwords**: bcrypt, `select: false`, removed from JSON by `toJSON`.
- **Uploads**: Multer + Cloudinary storage (`ecommerce/products`), image deleted from Cloudinary when it
  is replaced; `utils/cleanupImage.js` handles the product delete path.
- **Errors**: everything goes through `AppError` + `middlewares/globalError.js`.

## Setup

```bash
npm install
cp .env.example .env      # fill MONGO_URI, JWT_SECRET, Cloudinary keys, email settings
npm start                 # nodemon server.js -> http://localhost:3000
npm test                  # 14 Jest + Supertest tests on an in-memory MongoDB
```

`EMAIL_TRANSPORT=json` prints the OTP / reset link to the console instead of sending mail, so the whole
auth flow works locally without SMTP.

## Assumptions (not readable on screen, please check against the videos)

1. `server.js` as the entry file that calls `connectDB()` then `app.listen` — the videos show `app.js`
   without a `listen`, and `package.json` is never opened on screen in the frames I read.
2. `/users` sub-paths `deleted-users` and `statistics` — the description names the three endpoints
   ("كل المستخدمين، المحذوفين، والإحصائيات") but I did not read `users.route.js` on screen.
3. `express-validator` for `validations/*.js` + `middlewares/validate.js`. The folder and the middleware
   name are confirmed; the validation library is not.
4. `nodemailer` inside `utils/sendEmail.js`; `utils/emailTemplate.js` is confirmed by the tab bar, its
   content is mine.
5. Exact product fields: `name`, `slug`, `description`, `price`, `category`, `image {url, public_id}`,
   `isDeleted` (Postman body: name, price, category, image, description).
6. `users.deleted-users` returns an empty list: the users model in the videos has no soft delete.
7. `tests/` does not exist in the course; it is here so the build can be verified.
