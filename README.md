# NexTrade — Global B2B Market, Shops & Raw Material Finder

**NexTrade** is a full-stack, multi-industry global B2B marketplace and business directory that unifies **Where to Sell** (finished products & active buyer demands), **Where to Buy** (raw material suppliers & mills), and **Shops & Companies** in one transparent platform.

Every business, category, currency, listing, inquiry, review, bookmark, and live statistic is stored in a relational database and served via authenticated REST APIs — **zero hardcoded data**.

---

## Demo Video

> **Full 1080p Walkthrough (`03:23`, MP4):** [`docs/media/nextrade-demo.mp4`](docs/media/nextrade-demo.mp4)

[![Watch the NexTrade Demo Video](docs/screenshots/nextrade-home.png)](docs/media/nextrade-demo.mp4)

Click the preview above (or open [`docs/media/nextrade-demo.mp4`](docs/media/nextrade-demo.mp4)) to watch the end-to-end walkthrough covering:
1. Unified global search on the homepage (`/`).
2. Filtering raw material suppliers (`/raw-materials`) and inspecting full listing specs, MOQ, and company details (`/listings/[id]`).
3. Discovering buyer demands in **Find Markets** (`/markets`) and exploring the **Shops & Companies Directory** (`/directory`).
4. Posting a business profile or trade requirement (`/post`) and managing listings & direct quote replies in the **Business Dashboard** (`/dashboard`).

---

## Screenshots

### 1. Homepage & Unified Global Search (`/`)
Search across *Where to Sell*, *Buy Raw Materials*, and *Shops & Companies* with live database counts, industry cards, and side-by-side supply & demand feeds.

![NexTrade Homepage](docs/screenshots/nextrade-home.png)

### 2. Raw Material Suppliers — Where to Buy (`/raw-materials`)
Filter raw material suppliers by industry, country, city/region, business type, currency, price range, maximum MOQ, and verified status.

![NexTrade Raw Material Suppliers](docs/screenshots/nextrade-raw-materials.png)

### 3. Find Markets & Buyers — Where to Sell (`/markets`)
Discover active buyer demands, wholesalers, distributors, and retail importers seeking bulk supply.

![NexTrade Find Markets](docs/screenshots/nextrade-markets.png)

### 4. Listing Detail, Specs & Direct Quote Inquiry (`/listings/[id]`)
View upfront pricing, currency, MOQ, lead time, shipping scope, technical specifications, related market matches, and an inline quote request form.

![NexTrade Listing Detail](docs/screenshots/nextrade-listing-detail.png)

### 5. Global Shops & Companies Directory (`/directory`)
Browse registered businesses worldwide with verified badges, business types, active listing counts, and review ratings.

![NexTrade Business Directory](docs/screenshots/nextrade-directory.png)

### 6. 4-in-1 Posting Hub (`/post`)
Register or edit a business profile and publish raw material supplies, finished products for sale, or active buy requirements.

![NexTrade Post Hub](docs/screenshots/nextrade-post-hub.png)

### 7. Business Dashboard & Inquiries Inbox (`/dashboard`)
Manage owned businesses, toggle listing statuses (`ACTIVE`, `PAUSED`, `CLOSED`), track saved bookmarks, and reply to buyer/supplier inquiries directly.

![NexTrade Business Dashboard](docs/screenshots/nextrade-dashboard.png)

---

## Key Features

- **Unified Discovery (`/`, `/markets`, `/raw-materials`, `/directory`):** Search and filter across finished products (`PRODUCT_FOR_SALE`), raw material offers (`RAW_MATERIAL_SUPPLY`), active buyer demands (`BUY_REQUIREMENT`), and registered companies.
- **Complete Business Profiles (`/businesses/[slug]`):** Displays company description, business types, full street address, phone, email, website, WhatsApp, contact person/role, business hours & timezone, tax/registration ID, certifications, payment terms, shipping Incoterms, verified/featured badges, catalog, related matches, reviews/ratings, bookmarks, and an embedded inquiry form.
- **Listing Detail & Complementary Matching (`/listings/[id]`):** Shows technical specs, upfront multi-currency price range, MOQ, lead time, shipping scope, and related listings in the same industry.
- **Authentication & Role-Based Access (`/login`, `/register`):** Real email/password accounts using `bcryptjs` password hashing and SHA-256 hashed, database-backed `HttpOnly` session cookies (`USER` and `ADMIN` roles).
- **Business Dashboard (`/dashboard`):** Manage businesses, update or remove listings, view saved bookmarks, and send/reply to inquiries (`NEW`, `READ`, `REPLIED`, `CLOSED`).
- **Admin Console & Bulk Import (`/admin`):** Manage dynamic categories/industries and currencies, verify/feature/suspend businesses, moderate listings, and bulk-import up to 500 records per batch (`businesses`, `categories`, `currencies`, or `listings`) via **CSV (RFC-4180)** or **JSON** with row-level Zod validation.
- **`TEST_DATA_FLAG` Visibility Toggle:** Seeded demo data is tagged with `isTestData: true`. Set `TEST_DATA_FLAG="0"` to display demo data for evaluation, or `TEST_DATA_FLAG="1"` to hide all demo records across pages, API routes, and `sitemap.xml` without deleting them.
- **SEO & App Resilience:** Dynamic `sitemap.xml` and `robots.txt`, per-page metadata, loading states, custom `404` & error boundaries, and responsive navigation.

---

## Tech Stack

- **Framework:** Next.js 16 (App Router), React 19, TypeScript 5.8
- **Styling & Icons:** Tailwind CSS v4, Lucide React
- **Database & ORM:** SQLite with Prisma ORM v6 (PostgreSQL-ready schema)
- **Validation & Security:** Zod v4, `bcryptjs`, SHA-256 database sessions (`HttpOnly` cookies)

---

## Project Structure

```text
├── docs/
│   ├── media/
│   │   └── nextrade-demo.mp4          # Full 1080p walkthrough video
│   ├── screenshots/                   # Application UI screenshots
│   └── phase-1-plan.md                # Architecture & design plan
├── prisma/
│   └── schema.prisma                  # 9 relational models (User, Business, Listing, etc.)
├── scripts/
│   ├── seed-test-data.mjs             # Seeds tagged demo dataset (isTestData = true)
│   ├── clear-test-data.mjs            # Removes all tagged demo records
│   └── make-admin.mjs                 # Promotes an existing user email to ADMIN
└── src/
    ├── app/
    │   ├── api/                       # REST Route Handlers (auth, businesses, listings, etc.)
    │   ├── admin/                     # Admin console page
    │   ├── businesses/[slug]/         # Shop / company profile page
    │   ├── dashboard/                 # User & business management dashboard
    │   ├── directory/                 # Global businesses directory
    │   ├── listings/[id]/             # Listing detail & inquiry page
    │   ├── login/ & register/         # Auth pages
    │   ├── markets/                   # Find Markets (Where to Sell)
    │   ├── post/                      # 4-in-1 business & listing creation hub
    │   ├── raw-materials/             # Raw Material Suppliers (Where to Buy)
    │   ├── robots.ts & sitemap.ts     # Dynamic SEO endpoints
    │   └── page.tsx                   # Homepage
    ├── components/
    │   ├── features/                  # Explorer, forms, dashboard, admin client UI
    │   ├── layout/                    # Navbar and footer
    │   └── ui/                        # Reusable UI primitives
    ├── lib/                           # Auth, Prisma client, CSV parser, Zod validators, env
    └── types/                         # Shared TypeScript types
```

---

## Getting Started (Local Setup)

### Prerequisites
- **Node.js** 20+ and **npm**

### 1. Clone and Install Dependencies
```bash
git clone https://github.com/DishaSingla08/B2B-Market.git
cd B2B-Market
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```
Review `.env` settings (defaults from `.env.example`):
```env
DATABASE_URL="file:./dev.db"
NEXT_PUBLIC_APP_NAME="NexTrade"
NEXT_PUBLIC_APP_URL="http://localhost:3000"
SESSION_COOKIE_NAME="nextrade_session"
SESSION_TTL_DAYS="30"
TEST_DATA_FLAG="1"
```
- Set `TEST_DATA_FLAG="0"` if you want to view the seeded demo dataset, or keep `"1"` for a clean production-style database showing only real user/admin entries.

### 3. Initialize the Database
Generate the Prisma client and push the schema to SQLite:
```bash
npm run db:generate
npm run db:push
```

### 4. (Optional) Seed Demo Data
Populate sample global businesses, categories, currencies, listings, reviews, and inquiries (all tagged with `isTestData = true`):
```bash
npm run db:seed-test
```
Ensure `TEST_DATA_FLAG="0"` is set in `.env` to make seeded records visible. You can remove all demo records anytime with:
```bash
npm run db:clear-test
```

### 5. Run the Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

### Useful Scripts
| Script | Description |
| :--- | :--- |
| `npm run dev` | Start Next.js development server |
| `npm run build` | Generate Prisma client and build for production |
| `npm run start` | Start production server |
| `npm run lint` | Run TypeScript type-checking (`tsc --noEmit`) |
| `npm run db:generate` | Generate Prisma client |
| `npm run db:push` | Push Prisma schema to the database |
| `npm run db:studio` | Open Prisma Studio GUI |
| `npm run db:seed-test` | Seed tagged demo dataset (`isTestData: true`) |
| `npm run db:clear-test` | Delete all tagged demo records |
| `npm run make-admin -- <email>` | Promote a registered user to `ADMIN` |

---

## Adding Real Business Data & Admin Setup

1. **Create an Admin Account:**
   - Start the app and register an account at `/register`.
   - Promote that user to `ADMIN` from the terminal:
     ```bash
     npm run make-admin -- your-email@example.com
     ```
2. **Configure Categories & Currencies (`/admin`):**
   - Sign in as Admin and open `/admin` to add real industry categories and active currencies (e.g., `USD`, `EUR`, `INR`, `GBP`).
3. **Add Businesses & Listings (`/post` or Bulk Import):**
   - Use `/post` to register shops/companies and publish `RAW_MATERIAL_SUPPLY`, `PRODUCT_FOR_SALE`, or `BUY_REQUIREMENT` listings.
   - Or use the **Bulk Import** tool in `/admin` (`POST /api/admin/import`) to upload **CSV** or **JSON** files (up to 500 records per request).

---

## Database & API Overview

### Prisma Models (`prisma/schema.prisma`)
- `User` & `Session` — Accounts (`USER` / `ADMIN`) and hashed `HttpOnly` session tokens.
- `Category` & `Currency` — Admin-managed global industries (with optional parent hierarchy) and currencies.
- `Business` — Company profile, contact details, trade terms, verification/featured flags, and status.
- `Listing` — `PRODUCT_FOR_SALE`, `RAW_MATERIAL_SUPPLY`, or `BUY_REQUIREMENT` with pricing, MOQ, lead time, and specifications.
- `Inquiry` — Direct buyer–supplier messages, target quantities, and replies.
- `Review` — 1–5 star business ratings (one review per author per business).
- `Bookmark` — Saved businesses and listings per user.

### REST API Routes (`src/app/api/`)
- **Auth:** `/api/auth/register`, `/api/auth/login`, `/api/auth/logout`, `/api/auth/me`
- **Businesses:** `/api/businesses`, `/api/businesses/[idOrSlug]`
- **Listings:** `/api/listings`, `/api/listings/[id]`
- **Taxonomy & Stats:** `/api/categories`, `/api/categories/[id]`, `/api/currencies`, `/api/currencies/[id]`, `/api/stats`
- **Engagement:** `/api/inquiries`, `/api/inquiries/[id]`, `/api/reviews`, `/api/reviews/[id]`, `/api/bookmarks`, `/api/bookmarks/[id]`
- **Admin:** `/api/admin/import`

---

## Deployment Guide

1. **Switch to a Cloud Database (Recommended for Hosted Environments):**
   - Local development uses SQLite (`file:./dev.db`). For serverless platforms such as Vercel, update `datasource db` in `prisma/schema.prisma` from `sqlite` to `postgresql` (e.g., Neon, Supabase, or Railway Postgres) and set `DATABASE_URL` accordingly.
2. **Set Production Environment Variables:**
   - Configure `DATABASE_URL`, `NEXT_PUBLIC_APP_NAME`, `NEXT_PUBLIC_APP_URL` (your live domain), `SESSION_COOKIE_NAME`, `SESSION_TTL_DAYS`, and `TEST_DATA_FLAG="1"` in your hosting provider's environment settings.
3. **Build & Push Schema:**
   - Run `npx prisma db push` against your production database, then deploy with `npm run build` and `npm run start`.
4. **Promote Your Production Admin:**
   - Register your admin account on the live site and run `node scripts/make-admin.mjs <your-email>` with the production `DATABASE_URL`.

---

## Additional Documentation

- [Phase 1 Design & Architecture Plan](docs/phase-1-plan.md)
- [Devpost Project Overview](DEVPOST.md)
- [Project Build Checklist](task-list.md)
