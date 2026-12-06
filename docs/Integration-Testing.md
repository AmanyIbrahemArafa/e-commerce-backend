# Integration Testing & Tracks 01–10 Audit Report

> **Project:** E-Commerce Backend (`Core Team 6`)  
> **Track & Branch:** Track 11 (`feature/track-11-testing` → `develop`)  
> **Test Environment:** `http://localhost:5000` • Node.js / Express • MongoDB (`127.0.0.1:27017`)

---

## Quick Navigation
- [1. Cross-Module Integration Scenarios](#1-cross-module-integration-scenarios)
- [2. Tracks 01–10 Executive Summary Matrix](#2-tracks-0110-executive-summary-matrix)
- [3. Detailed Track-by-Track Audit (Tracks 01–10)](#3-detailed-track-by-track-audit-tracks-0110)

---

## 1. Cross-Module Integration Scenarios

### Scenario 1: Server Startup, Database Connectivity & Core Middlewares
- **Integrated Components:** `index.js` / `server.js`, MongoDB local instance (`127.0.0.1:27017`), `/health` route, security middlewares, and global `404` / error handlers.
- **Execution Steps:**
  1. Start local Node server (`node server.js` / `npm run dev`) with active MongoDB service.
  2. Send `GET /`, `GET /health`, and `GET /not-a-real-route`.
- **Actual Outcome:** `/` returned `200 OK`, `/health` returned `200 OK` (`status: "ok"`), and `/not-a-real-route` returned `404 Not Found`.
- **Status:** ✅ `Passed`
- **Notes:** Occasional `EADDRINUSE` on port `5000` occurred when a leftover `node.exe` process remained active; terminating lingering processes resolved the conflict.

### Scenario 2: Registration OTP Staging → Verification → User Persistence
- **Integrated Components:** Auth router, OTP generator/hasher, mailer (`utils/sendEmail.js`), MongoDB `otps` staging collection, and `users` collection.
- **Execution Steps:**
  1. Send registration request to stage pending document in `otps` (`purpose: "register"`, hashed `otp`, `expiresAt`, `userData`).
  2. Submit verification payload to `/auth/verify-otp` and inspect persisted document in `users`.
- **Actual Outcome:** OTP staged (`201 Created`) and verified user record created in `users` with `isVerified: true` and a `bcrypt`-hashed password.
- **Status:** ✅ `Passed`
- **Notes:** Calling `/auth/auth/register/verify-otp` returned `404 Not Found` due to path mismatch; `/auth/verify-otp` succeeded. Initial setup required `OTP_SECRET` in `.env`, respecting rate limits (`429`), and configuring a valid SMTP App Password (`535`).

### Scenario 3: `index.js` Feature Route Mounting & Products Integration (`feature/track-05-products`)
- **Integrated Components:** `index.js` (`4. Feature Routes Mounting`), `routes/product.routes.js`, `validations/product.validation.js`, `controllers/product.controller.js`, and `./review.routes.js`.
- **Execution Steps:**
  1. Audited `routes/` directory (11 route files) and `index.js` router mounting configuration.
  2. Sent `GET /api/v1/products` and `GET /api/v1/products/invalid-id`.
- **Actual Outcome:** Both endpoints returned `404 Not Found` (`Can't find this route`) before reaching `getProductValidator` (`400`).
- **Status:** ❌ `Failed`
- **Notes:**
  - Feature router imports and `app.use(...)` mounts in `index.js` were commented out (`//`).
  - Commented `productRoutes` mount used `/products` rather than `/api/v1/products`.
  - `routes/product.routes.js` imports `./review.routes.js`, which was not yet available/merged in the tested state.

### Scenario 4: End-to-End Cross-Track Flows (Auth → Catalog → Cart → Orders → Payment)
- **Integrated Components:** Auth, Users, Categories, Brands, Products, Reviews, Cart, Wishlist, Orders, and Payment.
- **Execution Steps:** Pending full route mounting and cross-track merge into `develop`.
- **Actual Outcome:** Awaiting active route mounts in `index.js` and dependency merges.
- **Status:** ⏳ `Not Tested`

---

## 2. Tracks 01–10 Executive Summary Matrix

| Track | Branch | Module Scope | Status | Executive Summary |
| :--- | :--- | :--- | :--- | :--- |
| **Track 01** | `feature/track-01-infra` | Core Infra, DB, Middlewares & `ApiFeatures` | ✅ `Passed` | Server bootstrap, MongoDB connection, `/health`, error/404 handlers, and `ApiFeatures` verified; route mounts in `index.js` pending merges. |
| **Track 02** | `feature/track-02-auth` | Authentication, OTP & JWT Security | ✅ `Passed` *(Partial)* | OTP staging & `/auth/verify-otp` → `users` verified; `.env` & SMTP setup noted; login/logout/reset clean re-run pending. |
| **Track 03** | `feature/track-03-profile` | User Profile & Addresses | ⏳ `Not Tested` | Route module exists in `routes/`; unmounted in `index.js` and awaiting integration execution. |
| **Track 04** | `feature/track-04-media` | Cloudinary Config, Categories & Brands | ⏳ `Not Tested` | `config/cloudinary.js` verified and reused by Track 05; Category and Brand routes unmounted in `index.js`. |
| **Track 05** | `feature/track-05-products` | Products & Reviews | ❌ `Failed` *(Updated)* | Route unmounted in `index.js` (`404`) & missing `./review.routes.js`; fixes merged in branch & re-review requested on **PR #37**. |
| **Track 06** | `feature/track-06-cart` | Shopping Cart & Coupons | ⏳ `Not Tested` | Route module present; unmounted in `index.js`; depends on mounted Auth & Products routes. |
| **Track 07** | `feature/track-07-wishlist` | User Wishlist | ⏳ `Not Tested` | Route module present; unmounted in `index.js`; depends on Auth & Products integration. |
| **Track 08** | `feature/track-08-orders` | Orders Management | ⏳ `Not Tested` | Route module present; unmounted in `index.js`; depends on Cart & Products stock/sold updates. |
| **Track 09** | `feature/track-09-payments` | Payment Gateways (Stripe & Webhooks) | ⏳ `Not Tested` | Route module present; unmounted in `index.js`; requires raw body webhook ordering before JSON parser. |
| **Track 10** | `feature/track-10-admin` | Admin Dashboard & System Controls | ⏳ `Not Tested` | Route module present; unmounted in `index.js`; depends on `admin` role authorization across modules. |

---

## 3. Detailed Track-by-Track Audit (Tracks 01–10)

### Track 01 — Core Infrastructure (`feature/track-01-infra`)
- **Status:** ✅ `Passed`
- **Findings:** Express server startup, MongoDB connectivity, `/health` endpoint, global error/404 handling, and `utils/apiFeatures.js` (`filter`, `sort`, `limitFields`, `search`, `paginate`) behaved as expected.
- **Action Item:** Keep feature route mounts in `index.js` aligned as track pull requests merge into `develop`.

### Track 02 — Authentication & OTP (`feature/track-02-auth`)
- **Status:** ✅ `Passed` *(Partial)*
- **Findings:** Registration OTP flow staged records in `otps` and persisted verified users into `users` (`isVerified: true`, hashed password) via `/auth/verify-otp`.
- **Action Item:** Ensure `OTP_SECRET` and valid SMTP App Password are set in `.env`, respect rate limits, and complete clean re-testing for login, logout, and password reset flows.

### Track 03 — User Profile & Addresses (`feature/track-03-profile`)
- **Status:** ⏳ `Not Tested`
- **Findings:** Profile route module exists under `routes/` but is commented out/unmounted in `index.js`.
- **Action Item:** Mount router under `/api/v1/...` once ready and execute authenticated profile & address CRUD tests.

### Track 04 — Media, Categories & Brands (`feature/track-04-media`)
- **Status:** ⏳ `Not Tested`
- **Findings:** `config/cloudinary.js` is functional and reused by Track 05; Category and Brand routes remain unmounted in `index.js`.
- **Action Item:** Mount Category and Brand routers and execute CRUD, validation, and media upload verification.

### Track 05 — Products & Reviews (`feature/track-05-products`)
- **Status:** ❌ `Failed` *(Fixes Merged — Re-review Requested on PR #37)*
- **Findings:** Integration testing observed `404` when unmounted in `index.js` and dependency on `./review.routes.js` in `routes/product.routes.js`. Fixes for Cloudinary cleanup on update/delete, `Product.calcAverageRating`, and `search('Products')` / `paginate(countDocuments)` were merged into `feature/track-05-products` and re-review was requested on **PR #37**.
- **Action Item:** Verify route mounting in `index.js` and `review.routes.js` availability in `develop` during full integration testing.

### Track 06 — Shopping Cart & Coupons (`feature/track-06-cart`)
- **Status:** ⏳ `Not Tested`
- **Findings:** Cart route module is present in `routes/` but unmounted in `index.js`.
- **Action Item:** Test add/update/remove cart items, coupon application, and total calculation once Auth and Products routes are mounted.

### Track 07 — Wishlist (`feature/track-07-wishlist`)
- **Status:** ⏳ `Not Tested`
- **Findings:** Wishlist route module is present in `routes/` but unmounted in `index.js`.
- **Action Item:** Test adding/removing products and retrieving user wishlist with authenticated requests.

### Track 08 — Orders (`feature/track-08-orders`)
- **Status:** ⏳ `Not Tested`
- **Findings:** Orders route module is present in `routes/` but unmounted in `index.js`.
- **Action Item:** Test order creation from cart, status transitions, and product stock/sold updates.

### Track 09 — Payments (`feature/track-09-payments`)
- **Status:** ⏳ `Not Tested`
- **Findings:** Payments route module is present in `routes/` but unmounted in `index.js`.
- **Action Item:** Verify Stripe checkout/session handling and ensure webhook raw-body middleware precedes `express.json()`.

### Track 10 — Admin Controls (`feature/track-10-admin`)
- **Status:** ⏳ `Not Tested`
- **Findings:** Admin route module is present in `routes/` but unmounted in `index.js`.
- **Action Item:** Verify role-based access control (`admin` vs `user`) and administrative endpoints once underlying modules are active.

---

**By: Amany Arafa**
