# 🕌 MadrashaJobs.bd — Backend API

A production-ready, bilingual (Bengali/English) Islamic education job hiring platform backend built with Node.js, Express, MongoDB, and Redis.

---

## 📋 Table of Contents

- [🕌 MadrashaJobs.bd — Backend API](#-madrashajobsbd--backend-api)
  - [📋 Table of Contents](#-table-of-contents)
  - [🛠 Tech Stack](#-tech-stack)
  - [📁 Project Structure](#-project-structure)
  - [🚀 Getting Started](#-getting-started)
    - [Prerequisites](#prerequisites)
    - [Installation](#installation)
  - [🔑 Environment Variables](#-environment-variables)
  - [🌐 API Overview](#-api-overview)
    - [Health Check](#health-check)
    - [Base Route Groups](#base-route-groups)
  - [🔐 Authentication](#-authentication)
    - [Token Payload](#token-payload)
    - [Magic Link (Admin)](#magic-link-admin)
    - [Password Reset](#password-reset)
  - [📦 Modules](#-modules)
    - [adminAuth](#adminauth)
    - [adminManagement _(Super Admin only)_](#adminmanagement-super-admin-only)
    - [hirerAuth](#hirerauth)
    - [teacherAuth](#teacherauth)
    - [userManagement _(Admin / Moderator)_](#usermanagement-admin--moderator)
    - [jobPost](#jobpost)
    - [notice](#notice)
    - [successStory](#successstory)
    - [contact](#contact)
    - [analytics](#analytics)
  - [👤 Roles \& Permissions](#-roles--permissions)
    - [Teacher Subscription States](#teacher-subscription-states)
  - [⚡ Caching Strategy](#-caching-strategy)
  - [🚦 Rate Limiting](#-rate-limiting)
  - [🖼 File Uploads](#-file-uploads)
  - [📊 Analytics](#-analytics)
    - [Visitor Tracking](#visitor-tracking)
    - [Page View Tracking](#page-view-tracking)
    - [Dashboard Charts](#dashboard-charts)
  - [📧 Email System](#-email-system)
  - [🌱 Scripts](#-scripts)
    - [Seed Super Admin](#seed-super-admin)
  - [📐 Coding Standards](#-coding-standards)
  - [📄 License](#-license)

---

## 🛠 Tech Stack

| Category              | Technology                           |
| --------------------- | ------------------------------------ |
| Runtime               | Node.js (ES Modules)                 |
| Framework             | Express.js                           |
| Database              | MongoDB + Mongoose                   |
| Cache / Session Store | Redis (ioredis)                      |
| Auth                  | JWT (httpOnly cookies)               |
| File Storage          | ImageKit                             |
| Email                 | Brevo (Sendinblue) Transactional API |
| Validation            | Zod                                  |
| Rate Limiting         | express-rate-limit + RedisStore      |
| Security              | Helmet, HPP, CORS, reCAPTCHA v3      |
| Logging               | Morgan + Chalk                       |
| Pagination            | mongoose-paginate-v2                 |
| Image Sanitization    | xss                                  |
| Date Handling         | Day.js                               |

---

## 📁 Project Structure

```
madrasha-jobs-backend/
├── src/
│   ├── config/
│   │   ├── db.js                   # MongoDB connection
│   │   ├── redis.js                # Redis client + cache helpers
│   │   ├── imagekit.js             # ImageKit SDK init
│   │   ├── brevo.js                # Brevo email API init
│   │   └── emailTemplates.js       # All HTML email templates
│   │
│   ├── modules/
│   │   ├── adminAuth/              # Admin login, magic link, password reset
│   │   ├── adminManagement/        # Create/list/delete Admin & Moderator accounts
│   │   ├── hirerAuth/              # Madrasha hirer registration & auth
│   │   ├── teacherAuth/            # Teacher registration & auth
│   │   ├── userManagement/         # Admin management of hirers & teachers
│   │   ├── jobPost/                # Job posting, approval, reporting
│   │   ├── notice/                 # Bilingual notices with categories & tags
│   │   ├── successStory/           # Teacher success stories (moderated)
│   │   ├── contact/                # Contact form with admin notification
│   │   └── analytics/              # Visitor tracking & page view stats
│   │
│   ├── middlewares/
│   │   ├── protect.js              # JWT auth guards (admin / hirer / teacher)
│   │   ├── authorize.js            # Role-based access + subscription check
│   │   ├── validate.js             # Zod schema validation middleware
│   │   ├── recaptcha.js            # Google reCAPTCHA v3 verification
│   │   ├── upload.js               # Multer memory storage (5MB, images only)
│   │   ├── rateLimiter.js          # Per-route Redis-backed rate limiters
│   │   └── errorHandler.js         # Global error handler + 404
│   │
│   ├── utils/
│   │   ├── AppError.js             # Operational error class
│   │   ├── asyncHandler.js         # Async route wrapper
│   │   ├── generateToken.js        # JWT generators (admin / hirer / teacher)
│   │   ├── generateCryptoToken.js  # Crypto token + SHA-256 hash
│   │   ├── generateAdminPassword.js# Random hex password generator
│   │   ├── hashPassword.js         # bcrypt hash & compare
│   │   ├── setCookie.js            # Secure httpOnly cookie setter
│   │   ├── imageKitUpload.js       # Upload buffer to ImageKit
│   │   ├── imageKitDelete.js       # Delete file from ImageKit
│   │   ├── sendEmail.js            # Brevo transactional email sender
│   │   ├── verifyRecaptcha.js      # reCAPTCHA v3 score verification
│   │   ├── ipGeoLookup.js          # IP geolocation (ipwho.is)
│   │   └── paginateOptions.js      # Paginate query parser
│   │
│   └── app.js                      # Express app setup
│
├── scripts/
│   └── seedSuperAdmin.js           # One-time Super Admin seed
├── server.js                       # HTTP server entry point
├── .env.example                    # Environment variable template
├── eslint.config.js
└── package.json
```

---

## 🚀 Getting Started

### Prerequisites

- Node.js v18+
- MongoDB (local or Atlas)
- Redis (local or managed)
- ImageKit account
- Brevo account
- Google reCAPTCHA v3 keys

### Installation

```bash
# Clone the repository
git clone https://github.com/your-org/madrasha-jobs-backend.git
cd madrasha-jobs-backend

# Install dependencies
npm install

# Copy environment file
cp .env.example .env
# → Fill in all values in .env

# Seed the Super Admin account
npm run seed

# Start development server
npm run dev
```

---

## 🔑 Environment Variables

Copy `.env.example` to `.env` and fill in every field.

| Variable                  | Description                                             |
| ------------------------- | ------------------------------------------------------- |
| `PORT`                    | Server port (default: 5000)                             |
| `NODE_ENV`                | `development` or `production`                           |
| `CLIENT_URL`              | Public frontend origin (for CORS + email links)         |
| `DASHBOARD_URL`           | Admin dashboard origin (for CORS + magic links)         |
| `MONGO_URI`               | MongoDB connection string                               |
| `REDIS_URL`               | Redis connection string                                 |
| `JWT_SECRET`              | JWT secret for hirer & teacher tokens                   |
| `JWT_EXPIRES_IN`          | Token expiry (e.g. `7d`)                                |
| `JWT_ADMIN_SECRET`        | Separate JWT secret for admin tokens                    |
| `JWT_ADMIN_EXPIRES_IN`    | Admin token expiry                                      |
| `MAGIC_TOKEN_EXPIRES_MIN` | Magic link TTL in minutes                               |
| `RESET_TOKEN_EXPIRES_MIN` | Password reset link TTL in minutes                      |
| `IMAGEKIT_PUBLIC_KEY`     | ImageKit public key                                     |
| `IMAGEKIT_PRIVATE_KEY`    | ImageKit private key                                    |
| `IMAGEKIT_URL_ENDPOINT`   | ImageKit URL endpoint                                   |
| `BREVO_API_KEY`           | Brevo transactional email API key                       |
| `BREVO_SENDER_EMAIL`      | From address for all emails                             |
| `BREVO_SENDER_NAME`       | Sender display name                                     |
| `ADMIN_NOTIFY_EMAIL`      | Email to receive contact form notifications             |
| `RECAPTCHA_SECRET_KEY`    | Google reCAPTCHA v3 server-side secret                  |
| `IP_GEO_API`              | IP geolocation base URL (default: `https://ipwho.is`)   |
| `APP_NAME`                | Application name used in emails                         |
| `APP_URL`                 | Public app URL used in emails                           |
| `SUPER_ADMIN_EMAIL`       | Super Admin seed email                                  |
| `SUPER_ADMIN_NAME`        | Super Admin display name                                |
| `SUPER_ADMIN_PASSWORD`    | Super Admin initial password (change after first login) |

---

## 🌐 API Overview

All routes are prefixed with `/api/v1`.

### Health Check

```
GET /api/v1/health
```

Returns server uptime and timestamp. No auth required.

### Base Route Groups

| Prefix                    | Description                                          |
| ------------------------- | ---------------------------------------------------- |
| `/api/v1/admin/auth`      | Admin login, logout, password reset, magic link      |
| `/api/v1/admin/admins`    | Super Admin: manage Admin/Moderator accounts         |
| `/api/v1/admin/users`     | Admin: manage hirers and teachers                    |
| `/api/v1/admin/jobs`      | Admin: review, approve, reject, expire job posts     |
| `/api/v1/admin/notices`   | Admin: manage notices and categories                 |
| `/api/v1/admin/stories`   | Admin: moderate success stories                      |
| `/api/v1/admin/contact`   | Admin: view and delete contact messages              |
| `/api/v1/admin/analytics` | Admin: visitor stats, page views, job/teacher trends |
| `/api/v1/hirer/auth`      | Hirer register, login, logout, password reset        |
| `/api/v1/hirer`           | Hirer profile, own job listings                      |
| `/api/v1/teacher/auth`    | Teacher register, login, logout, password reset      |
| `/api/v1/teacher`         | Teacher profile, favourites                          |
| `/api/v1/teachers`        | Hirer: browse accepted teacher profiles              |
| `/api/v1/jobs`            | Public job listing + teacher favourites + reporting  |
| `/api/v1/notices`         | Public notices list and detail                       |
| `/api/v1/stories`         | Public approved success stories                      |
| `/api/v1/contact`         | Public contact form submission                       |
| `/api/v1/analytics`       | Public visitor/pageview tracking                     |

---

## 🔐 Authentication

The platform uses **three separate JWT flows** with **httpOnly cookies**:

| Cookie Name     | User Type                       | Secret             |
| --------------- | ------------------------------- | ------------------ |
| `admin_token`   | Admin / Moderator / Super Admin | `JWT_ADMIN_SECRET` |
| `hirer_token`   | Madrasha hirers                 | `JWT_SECRET`       |
| `teacher_token` | Teachers                        | `JWT_SECRET`       |

### Token Payload

```json
// Hirer & Teacher
{ "id": "<userId>", "userType": "hirer" | "teacher" }

// Admin
{ "id": "<adminId>", "role": "Super_Admin" | "Admin" | "Moderator" }
```

### Magic Link (Admin)

When a new admin account is created, a one-time magic login link is emailed. The link token is stored as a **SHA-256 hash** in the database. Clicking the link logs the admin in and clears the token.

### Password Reset

Reset tokens are generated with `crypto.randomBytes(32)`, stored as **SHA-256 hashes** in the DB, and sent as raw tokens in email links. Expiry is configurable via env (`RESET_TOKEN_EXPIRES_MIN`).

---

## 📦 Modules

### adminAuth

| Method | Route                               | Description            |
| ------ | ----------------------------------- | ---------------------- |
| POST   | `/admin/auth/login`                 | Email + password login |
| POST   | `/admin/auth/forgot-password`       | Send reset email       |
| POST   | `/admin/auth/reset-password/:token` | Reset with token       |
| GET    | `/admin/auth/magic-login/:token`    | One-click magic login  |
| POST   | `/admin/auth/logout`                | Clear cookie           |
| PUT    | `/admin/auth/change-password`       | Change own password    |

---

### adminManagement _(Super Admin only)_

| Method | Route                          | Description                                                    |
| ------ | ------------------------------ | -------------------------------------------------------------- |
| POST   | `/admin/admins`                | Create Admin or Moderator (auto password + magic link emailed) |
| GET    | `/admin/admins`                | List all Admins and Moderators (paginated)                     |
| PATCH  | `/admin/admins/:id/deactivate` | Deactivate an account                                          |
| DELETE | `/admin/admins/:id`            | Permanently delete an account                                  |

---

### hirerAuth

| Method | Route                               | Description                   |
| ------ | ----------------------------------- | ----------------------------- |
| POST   | `/hirer/auth/register`              | Register (reCAPTCHA required) |
| POST   | `/hirer/auth/login`                 | Login (reCAPTCHA required)    |
| POST   | `/hirer/auth/forgot-password`       | Send reset email              |
| POST   | `/hirer/auth/reset-password/:token` | Reset password                |
| GET    | `/hirer/auth/magic-login/:token`    | Magic login                   |
| POST   | `/hirer/auth/logout`                | Clear cookie                  |
| PUT    | `/hirer/auth/change-password`       | Change password               |
| GET    | `/hirer/me`                         | Own profile                   |
| PUT    | `/hirer/me`                         | Update profile                |
| GET    | `/hirer/me/jobs`                    | Own job posts (paginated)     |

---

### teacherAuth

| Method | Route                                 | Description                               |
| ------ | ------------------------------------- | ----------------------------------------- |
| POST   | `/teacher/auth/register`              | Register with mobile wallet payment proof |
| POST   | `/teacher/auth/login`                 | Login (blocked if not yet accepted)       |
| POST   | `/teacher/auth/forgot-password`       | Send reset email                          |
| POST   | `/teacher/auth/reset-password/:token` | Reset password                            |
| GET    | `/teacher/auth/magic-login/:token`    | Magic login                               |
| POST   | `/teacher/auth/logout`                | Clear cookie                              |
| PUT    | `/teacher/auth/change-password`       | Change password                           |
| GET    | `/teacher/me`                         | Own profile                               |
| PUT    | `/teacher/me`                         | Update profile                            |
| GET    | `/teacher/me/favourites`              | Favourite job posts                       |
| POST   | `/teacher/me/favourites/:jobId`       | Add to favourites                         |
| DELETE | `/teacher/me/favourites/:jobId`       | Remove from favourites                    |

---

### userManagement _(Admin / Moderator)_

| Method | Route                                    | Description                               |
| ------ | ---------------------------------------- | ----------------------------------------- |
| GET    | `/admin/users/hirers`                    | List all hirers (paginated)               |
| GET    | `/admin/users/hirers/:id`                | Single hirer detail                       |
| DELETE | `/admin/users/hirers/:id`                | Delete hirer                              |
| GET    | `/admin/users/teachers`                  | List teachers (filter by accepted status) |
| GET    | `/admin/users/teachers/:id`              | Single teacher detail                     |
| POST   | `/admin/users/teachers/:id/accept`       | Accept teacher + assign subscription days |
| PATCH  | `/admin/users/teachers/:id/subscription` | Add subscription days                     |
| DELETE | `/admin/users/teachers/:id`              | Delete teacher                            |
| GET    | `/admin/users/teachers/search`           | Search by phone, email, or trxId          |

---

### jobPost

| Method | Route                     | Access                         | Description                                        |
| ------ | ------------------------- | ------------------------------ | -------------------------------------------------- |
| GET    | `/jobs`                   | Public (optional teacher auth) | List approved jobs (content gated by subscription) |
| GET    | `/jobs/:id`               | Public (optional teacher auth) | Single approved job                                |
| POST   | `/jobs`                   | Hirer                          | Create job post (image optional)                   |
| PUT    | `/jobs/:id`               | Hirer (owner)                  | Update own job post                                |
| DELETE | `/jobs/:id`               | Hirer (owner)                  | Soft-delete own job post                           |
| POST   | `/jobs/:id/report`        | Teacher                        | Report a job post                                  |
| GET    | `/admin/jobs`             | Admin                          | All jobs with status filter                        |
| GET    | `/admin/jobs/:id`         | Admin                          | Full job detail with reports                       |
| PATCH  | `/admin/jobs/:id/approve` | Admin                          | Approve job post                                   |
| PATCH  | `/admin/jobs/:id/reject`  | Admin                          | Reject job post                                    |
| PATCH  | `/admin/jobs/:id/expire`  | Admin                          | Mark job as expired                                |
| DELETE | `/admin/jobs/:id`         | Super Admin                    | Hard delete job post                               |

> **Content Gating:** Unauthenticated users and non-subscribed teachers see only: madrasha name, district, teacher gender, hiring count, image, and post date. Full contact details are shown only to active subscribers.

---

### notice

| Method | Route                           | Access | Description                                     |
| ------ | ------------------------------- | ------ | ----------------------------------------------- |
| GET    | `/notices`                      | Public | List published notices (search/filter/paginate) |
| GET    | `/notices/:slug`                | Public | Single notice by slug                           |
| GET    | `/notices/categories`           | Public | List all categories                             |
| POST   | `/admin/notices`                | Admin  | Create notice (with optional image)             |
| PUT    | `/admin/notices/:id`            | Admin  | Update notice                                   |
| DELETE | `/admin/notices/:id`            | Admin  | Delete notice                                   |
| POST   | `/admin/notices/categories`     | Admin  | Create category                                 |
| PUT    | `/admin/notices/categories/:id` | Admin  | Update category                                 |
| DELETE | `/admin/notices/categories/:id` | Admin  | Delete category                                 |

---

### successStory

| Method | Route                        | Access             | Description                       |
| ------ | ---------------------------- | ------------------ | --------------------------------- |
| GET    | `/stories`                   | Public             | List approved stories (paginated) |
| GET    | `/stories/:id`               | Public             | Single approved story             |
| POST   | `/stories`                   | Teacher (accepted) | Submit story (one per teacher)    |
| PUT    | `/stories/:id`               | Teacher (owner)    | Update own story                  |
| DELETE | `/stories/:id`               | Teacher (owner)    | Delete own story                  |
| GET    | `/admin/stories`             | Admin              | All stories with status filter    |
| PATCH  | `/admin/stories/:id/approve` | Admin              | Approve story                     |
| DELETE | `/admin/stories/:id`         | Super Admin        | Hard delete story                 |

---

### contact

| Method | Route                 | Access | Description                                 |
| ------ | --------------------- | ------ | ------------------------------------------- |
| POST   | `/contact`            | Public | Submit contact message (reCAPTCHA required) |
| GET    | `/admin/contact`      | Admin  | List all messages (paginated)               |
| DELETE | `/admin/contact/:id`  | Admin  | Delete single message                       |
| DELETE | `/admin/contact/bulk` | Admin  | Bulk delete messages                        |

---

### analytics

| Method | Route                        | Access | Description                                     |
| ------ | ---------------------------- | ------ | ----------------------------------------------- |
| POST   | `/analytics/visit`           | Public | Track unique visitor (sets `visitor_id` cookie) |
| POST   | `/analytics/pageview`        | Public | Track page view                                 |
| GET    | `/admin/analytics/visitors`  | Admin  | Visitor stats by timeframe + group              |
| GET    | `/admin/analytics/pageviews` | Admin  | Page view stats by timeframe                    |
| GET    | `/admin/analytics/jobs`      | Admin  | Daily job post trend (30 days)                  |
| GET    | `/admin/analytics/teachers`  | Admin  | Daily teacher registration trend (30 days)      |

---

## 👤 Roles & Permissions

| Role            | Access Level                                                                    |
| --------------- | ------------------------------------------------------------------------------- |
| **Super_Admin** | Full access to everything including admin management and hard deletes           |
| **Admin**       | Manage users, jobs, notices, stories, contacts. Cannot manage other admins      |
| **Moderator**   | Read and moderate content. No delete access                                     |
| **Hirer**       | Create and manage own job posts. Browse accepted teachers                       |
| **Teacher**     | View jobs (gated by subscription). Submit story, report jobs, manage favourites |

### Teacher Subscription States

| State                                          | Description                                 |
| ---------------------------------------------- | ------------------------------------------- |
| `isAccepted: false`                            | Pending admin review — cannot login         |
| `isAccepted: true` + active `subscriptionEnd`  | Full access to job details and contact info |
| `isAccepted: true` + expired `subscriptionEnd` | Login allowed, but job details are gated    |

---

## ⚡ Caching Strategy

All caching uses Redis via helper functions in `src/config/redis.js`.

| Resource               | Cache Key Pattern       | TTL                                         |
| ---------------------- | ----------------------- | ------------------------------------------- |
| Public job listings    | `jobs:*`                | Invalidated on create/update/delete/approve |
| Notice listings        | `notices:*`             | 5 minutes                                   |
| Single notice          | `notice:<slug>`         | 10 minutes                                  |
| Public success stories | `stories:*`             | 5 minutes                                   |
| Visitor stats          | `analytics:visitors:*`  | 30 minutes                                  |
| Page view stats        | `analytics:pageviews:*` | 30 minutes                                  |

Cache is invalidated using pattern-based deletion (`cacheDelPattern`) on any write operation.

---

## 🚦 Rate Limiting

All rate limiters use Redis store for distributed environments.

| Limiter                 | Limit        | Window | Applied To                   |
| ----------------------- | ------------ | ------ | ---------------------------- |
| `authLimiter`           | 10 requests  | 15 min | Login, register, magic login |
| `forgotPasswordLimiter` | 5 requests   | 60 min | Forgot password routes       |
| `contactLimiter`        | 5 requests   | 60 min | Contact form submission      |
| `analyticsLimiter`      | 60 requests  | 1 min  | Visit/pageview tracking      |
| `generalLimiter`        | 200 requests | 15 min | All routes (global)          |

---

## 🖼 File Uploads

All images are uploaded to **ImageKit** via `uploadToImageKit()`.

- **Allowed types:** `image/jpeg`, `image/png`, `image/webp`
- **Max file size:** 5MB
- **Storage format:** `{ url: String, fileId: String }` stored on each document
- **Replacement rule:** Old `fileId` is always deleted from ImageKit before uploading a new image
- **Folder structure:** Each module uses its own ImageKit folder (e.g. `/jobs`, `/notices`, `/stories`)
- **Filename:** `<uuid>-<originalname>` to avoid collisions

---

## 📊 Analytics

The analytics system tracks visitors and page views without requiring user accounts.

### Visitor Tracking

1. On first visit, a UUID `visitor_id` cookie is set (1 year, accessible to JS).
2. IP geolocation is fetched once from `ipwho.is` and stored.
3. Subsequent visits with the same cookie are not re-fetched or re-stored.

### Page View Tracking

- Sent from the frontend on each route change.
- Records: `visitorId`, `page`, `isAuthenticated`, `userId`, `userType`.
- Used for per-page traffic analysis in the admin dashboard.

### Dashboard Charts

All chart responses follow the Chart.js data format:

```json
{
  "labels": ["2025-01-01", "2025-01-02"],
  "datasets": [{ "label": "Visitors", "data": [12, 34] }]
}
```

---

## 📧 Email System

Emails are sent via **Brevo Transactional API** (`@getbrevo/brevo`).

All templates are in `src/config/emailTemplates.js` with:

- Fully inline-styled HTML
- Islamic green color theme (`#00520A`)
- Bengali/Arabic friendly font declarations
- Mobile-responsive layout

| Template                      | Trigger                     |
| ----------------------------- | --------------------------- |
| `adminWelcomeEmail`           | New Admin/Moderator created |
| `adminPasswordResetEmail`     | Admin forgot password       |
| `teacherPasswordResetEmail`   | Teacher forgot password     |
| `hirerPasswordResetEmail`     | Hirer forgot password       |
| `teacherAccountAcceptedEmail` | Teacher account approved    |
| `contactMessageNotification`  | New contact form submission |
| `magicLoginEmail`             | Magic link login request    |

> Email failures are caught and logged with `chalk.red` but never crash the request.

---

## 🌱 Scripts

### Seed Super Admin

```bash
npm run seed
```

Creates the Super Admin account using `SUPER_ADMIN_EMAIL`, `SUPER_ADMIN_NAME`, and `SUPER_ADMIN_PASSWORD` from `.env`. Safe to run multiple times — skips if already exists.

> ⚠️ Change `SUPER_ADMIN_PASSWORD` immediately after first login.

---

## 📐 Coding Standards

| Rule                 | Detail                                                               |
| -------------------- | -------------------------------------------------------------------- |
| Module system        | ES Modules only (`import/export`) — no `require()`                   |
| HTTP status codes    | Always use `StatusCodes.X` from `http-status-codes` — no raw numbers |
| Async routes         | Always wrapped with `asyncHandler`                                   |
| Validation           | All request bodies validated with Zod via `validate()` middleware    |
| XSS sanitization     | All user-supplied strings sanitized with `xss()` before DB save      |
| Passwords            | `bcrypt` with `saltRounds=12` — never stored plain                   |
| Date math            | `dayjs` only — no native `Date` arithmetic                           |
| Slugs                | `slugify({ lower: true, strict: true })` — auto-generated and unique |
| Bilingual content    | Stored as `{ en: String, bn: String }` on all content models         |
| Reset / magic tokens | SHA-256 hashed in DB — raw token in email only                       |
| Service layer        | Class with static methods — controllers are plain functions          |
| Error responses      | `next(new AppError(message, statusCode))` inside `asyncHandler`      |
| Pagination response  | `{ success: true, data: { docs, totalDocs, totalPages, page } }`     |
| Single item response | `{ success: true, message: '...', data: { ... } }`                   |
| Logs                 | `chalk` for server-side logs only — never in HTTP responses          |

---

## 📄 License

Private — All rights reserved. MadrashaJobs.bd © 2025.
