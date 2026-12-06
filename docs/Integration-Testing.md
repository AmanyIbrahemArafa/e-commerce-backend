# Integration Testing & Tracks Audit Report — Track 11

**Project:** E-Commerce Backend (Core Team 6)  
**Branch:** `feature/track-11-testing`  
**Target Base Branch:** `develop`  
**Environment:** `http://localhost:5000` • Node.js / Express • MongoDB (`127.0.0.1:27017`)

---

## 1. Cross-Module Integration Scenarios

### Scenario 1: Server Startup, Database Connectivity & Core Middleware Integration
- **Integrated Parts:** Express app entry point (`index.js` / `server.js`), MongoDB local connection (`127.0.0.1:27017`), health check route, security middlewares, and global 404/error handlers.
- **Steps Executed:**
  1. Start local Node server (`node server.js` / `npm run dev`) with MongoDB running on `127.0.0.1:27017`.
  2. Send `GET /`, `GET /health`, and `GET /not-a-real-route`.
- **Actual Result:** `/` returned `200 OK`, `/health` returned `200 OK` (`status: "ok"`), and `/not-a-real-route` returned `404 Not Found`.
- **Status:** `Passed`
- **Issues / Notes:** Port `5000` occasionally encountered `EADDRINUSE` when a previous `node.exe` process remained active; terminating leftover `node` processes resolved the port conflict.

### Scenario 2: Registration OTP Staging → Verification → User Persistence Integration
- **Integrated Parts:** Auth router, OTP generation/hashing, email/dev-mock mailer (`utils/sendEmail.js`), MongoDB `otps` staging collection, and `users` collection persistence.
- **Steps Executed:**
  1. Submit registration request to send OTP and verify pending record in MongoDB `otps` (`purpose: "register"`, hashed `otp`, `expiresAt`, `userData`).
  2. Submit OTP verification request against `/auth/verify-otp` and inspect created record in MongoDB `users`.
- **Actual Result:** OTP was staged in `otps` (`201 Created` on send-otp) and verification created the user in `users` with `isVerified: true` and a `bcrypt`-hashed password.
- **Status:** `Passed`
- **Issues / Notes:** Calling `/auth/auth/register/verify-otp` returned `404 Not Found` due to route path mismatch; using `/auth/verify-otp` succeeded. Missing `OTP_SECRET` (`500`), rate limiting (`429`), and non-App-Password SMTP auth (`535 BadCredentials`) were encountered during initial setup before `.env` configuration.

### Scenario 3: `index.js` Feature Route Mounting & Products Module Integration (`feature/track-05-products`)
- **Integrated Parts:** `index.js` (`4. Feature Routes Mounting`), `routes/product.routes.js`, `validations/product.validation.js`, `controllers/product.controller.js`, and `./review.routes.js`.
- **Steps Executed:**
  1. Inspected `routes/` directory (11 route files present) and `index.js` mounting configuration.
  2. Sent `GET /api/v1/products` and `GET /api/v1/products/invalid-id`.
- **Actual Result:** Both requests returned `404 Not Found` (`Can't find this route`) instead of reaching `getProductValidator` (`400`).
- **Status:** `Failed`
- **Issues / Notes:**
  - Feature route imports and `app.use(...)` mounts under `4. Feature Routes Mounting` in `index.js` were commented out (`//`).
  - The commented `productRoutes` mount used `/products` rather than `/api/v1/products`.
  - `routes/product.routes.js` imports `./review.routes.js`, which was not yet implemented/merged in the tested state.

### Scenario 4: End-to-End Cross-Track Flows (Auth → Catalog/Products → Cart → Orders → Payment)
- **Integrated Parts:** Auth, Users, Categories, Brands, Products, Reviews, Cart, Wishlist, Orders, and Payment modules.
- **Steps Executed:** Not executed end-to-end yet.
- **Actual Result:** Pending full route mounting and module integration in `develop`.
- **Status:** `Not Tested`
- **Issues / Notes:** Blocked/pending until feature routers are mounted cleanly in `index.js` and dependent track branches are merged.

---

## 2. Tracks 01–10 Audit & Integration Summary

| Track | Branch | Module Scope | Integration Status | Key Audit Findings & Action Items |
| :--- | :--- | :--- | :--- | :--- |
| **Track 01** | `feature/track-01-infra` | Core Infrastructure, DB, Middlewares & `ApiFeatures` | `Passed` | Server bootstrap, MongoDB connection, `/health`, global error/404 handling, and `utils/apiFeatures.js` (`filter`, `sort`, `limitFields`, `search`, `paginate`) verified. Feature route mounts in `index.js` remain commented out pending track merges. |
| **Track 02** | `feature/track-02-auth` | Authentication, OTP Registration & JWT Security | `Passed` *(Partial)* | Registration OTP staging (`otps` collection) and verification (`/auth/verify-otp` → `users` collection) verified. Requires `OTP_SECRET` in `.env` and valid App Password SMTP; login/logout/reset endpoints pending clean re-run. |
| **Track 03** | `feature/track-03-profile` | User Profile & Addresses | `Not Tested` | Route file present in `routes/`; unmounted in `index.js` and awaiting integration execution. |
| **Track 04** | `feature/track-04-media` | Cloudinary Config, Categories & Brands | `Not Tested` | `config/cloudinary.js` verified and reused by Track 05; Category and Brand routes unmounted in `index.js` and awaiting API/integration tests. |
| **Track 05** | `feature/track-05-products` | Products & Reviews | `Failed` *(In Review)* | Route unmounted in `index.js` (`404`), and `routes/product.routes.js` depends on missing `./review.routes.js`. Cloudinary cleanup (`deleteProduct`/`updateProduct`), `Product.calcAverageRating`, and `search('Products')`/`paginate(countDocuments)` fixes submitted in **PR #67**. |
| **Track 06** | `feature/track-06-cart` | Shopping Cart & Coupons | `Not Tested` | Route file present; unmounted in `index.js` and dependent on mounted Auth & Products routes for end-to-end flow. |
| **Track 07** | `feature/track-07-wishlist` | User Wishlist | `Not Tested` | Route file present; unmounted in `index.js` and dependent on Auth & Products integration. |
| **Track 08** | `feature/track-08-orders` | Orders Management | `Not Tested` | Route file present; unmounted in `index.js` and dependent on Cart & Products stock/sold updates. |
| **Track 09** | `feature/track-09-payments` | Payment Gateways (Stripe & Webhooks) | `Not Tested` | Route file present; unmounted in `index.js` and requires raw body webhook route ordering before JSON body parser. |
| **Track 10** | `feature/track-10-admin` | Admin Dashboard & User/System Controls | `Not Tested` | Route file present; unmounted in `index.js` and dependent on role-based authorization (`admin`) across feature modules. |