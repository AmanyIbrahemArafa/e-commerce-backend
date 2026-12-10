# 📦 Products & Reviews Module (Track 5)

> **Module Owner:** Eng. Amany Ibrahim Arafa (`@AmanyIbrahemArafa`)  
> **Branch:** `feature/track-05-products`  
> **Scope:** Complete Products & Reviews Lifecycle (8 Core Files)

---

## 📌 Module Overview
The **Products & Reviews Module** provides a complete, scalable RESTful API for managing store products, media uploads, search/filtering queries, pagination, and customer reviews with automatic average rating synchronization.

---

## 📂 Architecture & File Structure (8 Core Files)
The module is structured following clean MVC and separation-of-concerns principles:

- **Models (`models/`):**
  - `product.model.js` — Product schema with pricing, stock tracking, category/subcategory references, Cloudinary image metadata, `isActive` soft-visibility flag, `ratingsAverage`, and `ratingsQuantity`.
  - `review.model.js` — Review schema linking users and products with rating constraints (`1–5`), unique user-per-product review enforcement, and post-save/post-delete aggregation hooks (`calcAverageRating`).
- **Controllers (`controllers/`):**
  - `product.controller.js` — Business logic for creating, updating, deleting, listing, filtering, sorting, paginating, and searching active products (`/search`).
  - `review.controller.js` — Business logic for adding, updating, deleting, and retrieving product reviews with ownership verification.
- **Routes (`routes/`):**
  - `product.routes.js` — Public read/search endpoints and Admin-protected write endpoints integrated with Multer/Cloudinary image upload middlewares.
  - `review.routes.js` — Nested and standalone RESTful routes for product reviews protected by JWT authentication and role/ownership guards.
- **Validations (`validations/`):**
  - `product.validation.js` — Request body, query, and parameter validation schemas for product operations.
  - `review.validation.js` — Input validation rules for review ratings, comments, and MongoDB ObjectId parameters.

---

## 🔗 API Endpoints Reference

### 🛍️ Products Endpoints (`/api/v1/products`)

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/products` | Public | Get all active products with filtering, sorting, field selection, and pagination |
| `GET` | `/api/v1/products/search` | Public | Search active products by keyword (`isActive: true`) with pagination metadata |
| `GET` | `/api/v1/products/:id` | Public | Retrieve single product details along with populated category and reviews |
| `POST` | `/api/v1/products` | Admin | Create a new product and upload product images to Cloudinary |
| `PUT` / `PATCH` | `/api/v1/products/:id` | Admin | Update product details, stock, pricing, or replace uploaded media |
| `DELETE` | `/api/v1/products/:id` | Admin | Delete/deactivate a product and clean up associated Cloudinary assets |

### ⭐ Reviews Endpoints (`/api/v1/reviews` & `/api/v1/products/:productId/reviews`)

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/products/:productId/reviews` | Public | Get all reviews for a specific product |
| `POST` | `/api/v1/products/:productId/reviews` | Authenticated User | Submit a new review and recalculate product `ratingsAverage` |
| `PUT` / `PATCH` | `/api/v1/reviews/:id` | Review Owner | Update own review rating or comment and sync product rating stats |
| `DELETE` | `/api/v1/reviews/:id` | Owner / Admin | Delete a review and automatically recalculate product rating averages |

---

## ⚙️ Key Technical Features
- **Advanced Querying & Search:** Supports dynamic query building (`mongooseQuery`), keyword search on active products, price range filtering, sorting, and pagination.
- **Automatic Rating Aggregation:** Mongoose middleware hooks (`calcAverageRating`) automatically compute and update `ratingsAverage` and `ratingsQuantity` on the parent Product whenever a review is created, updated, or deleted.
- **Media Management:** Integrated with **Multer** and **Cloudinary** for multi-image product uploads and automated image cleanup upon deletion/update.
- **Validation & Security:** Enforces strict schema validation, ObjectId verification, JWT authentication, and role/ownership authorization guards.

---

## 🛠️ Tech Stack
- **Runtime & Framework:** Node.js, Express.js
- **Database & ODM:** MongoDB, Mongoose
- **Validation & Security:** Joi / express-validator, JWT
- **Media Storage:** Multer, Cloudinary

---

**Prepared & Delivered by:** أماني عرفة (Amany Arafa)
