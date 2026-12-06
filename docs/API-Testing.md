# API Testing Report — Track 11

**Project:** E-Commerce Backend (Core Team 6)  
**Branch:** `feature/track-11-testing`  
**Base URL:** `http://localhost:5000`  
**Database:** MongoDB Local (`127.0.0.1:27017`)

> **Status Legend:** `Passed` = Executed and verified | `Failed` = Executed with error/mismatch | `Not Tested` = Not executed yet | `Blocked` = Could not reach/execute due to unmounted route or dependency

## 1. Core & Health Endpoints (Track 01)

| Endpoint | Method | Scenario Tested | Actual Result | Status | Notes / Bugs |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `/` | `GET` | Root API status check | `200 OK` (`success: true`, `"E-Commerce API is running successfully for Core Team 6"`) | `Passed` | Server root responder active |
| `/health` | `GET` | Health & environment check | `200 OK` (`status: "ok"`, `environment: "development"`) | `Passed` | Service and uptime verified |
| `/not-a-real-route` | `GET` | Unknown route handling | `404 Not Found` | `Passed` | Global 404 handler triggered |

## 2. Authentication Endpoints (Track 02 — `/auth`)

| Endpoint | Method | Scenario Tested | Actual Result | Status | Notes / Bugs |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `/auth/auth/register/send-otp` | `POST` | Send OTP with missing `username` | `400 Bad Request` (Validation error) | `Failed` | Request payload missing required `username` field |
| `/auth/auth/register/send-otp` | `POST` | Send OTP with already registered email | `409 Conflict` | `Failed` | Duplicate email rejected by registration flow |
| `/auth/auth/register/send-otp` | `POST` | Send OTP when `OTP_SECRET` is missing in `.env` | `500 Internal Server Error` | `Failed` | `OTP_SECRET` not configured in local `.env` |
| `/auth/auth/register/send-otp` | `POST` | Repeated OTP requests hitting rate limit | `429 Too Many Requests` | `Failed` | Hit `otpSendLimiter` rate limit window |
| `/auth/auth/register/send-otp` | `POST` | Send OTP with invalid/non-App-Password Gmail SMTP | `500 Internal Server Error` (`535-5.7.8 BadCredentials`) | `Failed` | Resolved locally via `.env` cleanup and dev mock email logging in `utils/sendEmail.js` |
| `/auth/auth/register/send-otp` | `POST` | Send registration OTP with valid payload & local config | `201 Created` (OTP sent / logged in dev mock email) | `Passed` | Pending registration staged in MongoDB `otps` collection (`purpose: "register"`, hashed OTP, `expiresAt`) |
| `/auth/auth/register/verify-otp` | `POST` | Verify OTP using `/auth/auth/register/verify-otp` path | `404 Not Found` | `Failed` | Path mismatch against active auth router mount (`/auth/verify-otp` under `/auth`) |
| `/auth/verify-otp` | `POST` | Verify OTP code and complete account creation | `201 Created` (OTP verified) | `Passed` | User created in MongoDB `users` with `isVerified: true` and `bcrypt`-hashed password |
| `/auth/*` (Login / Logout / Current User / Password Reset) | `POST` / `GET` | Full login, logout, `/me`, and forgot/change password flows | Pending re-verification on clean branch | `Not Tested` | Re-run full auth suite once all feature routes are mounted on `develop` |

## 3. Products Endpoints (Track 05 — `/api/v1/products`)

| Endpoint | Method | Scenario Tested | Actual Result | Status | Notes / Bugs |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `/api/v1/products` | `GET` | List products (Public) | `404 Not Found` (`Can't find this route`) | `Failed` | Router not mounted under `/api/v1/products` in `index.js` |
| `/api/v1/products/invalid-id` | `GET` | Fetch product with invalid ObjectId format | `404 Not Found` (`Can't find this route`) | `Failed` | Blocked by unmounted router before reaching `getProductValidator` (`400` expected) |
| `/api/v1/products/:id` | `GET` | Get single product by ID | Not reached | `Blocked` | Dependent on `/api/v1/products` mount in `index.js` |
| `/api/v1/products` | `POST` | Create product (Admin) | Not reached | `Blocked` | Dependent on `/api/v1/products` mount in `index.js` |
| `/api/v1/products/:id` | `PUT` | Update product (Admin) | Not reached | `Blocked` | Dependent on `/api/v1/products` mount in `index.js` |
| `/api/v1/products/:id` | `DELETE` | Delete product (Admin) | Not reached | `Blocked` | Dependent on `/api/v1/products` mount in `index.js` |

## 4. Remaining Feature Endpoints (Tracks 03, 04, 06–10)

| Endpoint | Track | Method | Scenario Tested | Actual Result | Status | Notes / Bugs |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `/api/v1/users/*` | Track 03 & 10 | Various | User profile & admin user management endpoints | Not executed | `Not Tested` | Pending route mount in `index.js` |
| `/api/v1/categories/*` | Track 04 | Various | Category CRUD & media upload endpoints | Not executed | `Not Tested` | Pending route mount in `index.js` |
| `/api/v1/brands/*` | Track 04 | Various | Brand CRUD & media upload endpoints | Not executed | `Not Tested` | Pending route mount in `index.js` |
| `/api/v1/products/:productId/reviews` | Track 05 | Various | Product review endpoints | Not executed | `Not Tested` | `review.routes.js` module & nested route mount pending |
| `/api/v1/carts/*` | Track 06 | Various | Shopping cart & coupon application endpoints | Not executed | `Not Tested` | Pending route mount in `index.js` |
| `/api/v1/wishlists/*` | Track 07 | Various | User wishlist endpoints | Not executed | `Not Tested` | Pending route mount in `index.js` |
| `/api/v1/orders/*` | Track 08 | Various | Cash & checkout order endpoints | Not executed | `Not Tested` | Pending route mount in `index.js` |
| `/api/v1/payment/*` | Track 09 | Various | Stripe session & webhook endpoints | Not executed | `Not Tested` | Pending route mount in `index.js` |