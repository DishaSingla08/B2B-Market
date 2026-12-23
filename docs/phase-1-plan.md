# A2Zmarket.disha — Phase 1: Design & Architecture Plan

This document captures our approved plan for **A2Zmarket.disha** before writing application code.

---

## 1. Product Summary
- **Website Name:** `A2Zmarket.disha`
- **Target Region:** Global (all countries, regions/states, and cities)
- **Currency:** Multi-currency (stored per listing from a dynamic `Currency` database table)
- **Industries:** Open to all industries (managed dynamically via a `Category` database table)
- **Accounts & Login (v1):** Yes — real email/password authentication with HTTP-only sessions and roles (`USER`, `ADMIN`)
- **Core Rule — Zero Hardcoding:** No businesses, shops, products, raw materials, categories, currencies, locations, reviews, stats, or credentials are hardcoded in the frontend or API code. Every piece of dynamic data lives in the database and is served via real backend APIs. When the database is empty, pages show clean empty states with clear actions to add data.

---

## 2. Visual Direction & Design System
A clean, modern, trustworthy global B2B marketplace aesthetic.

- **Theme:** Light, crisp, high-readability layout with clear visual contrast
- **Color Palette:**
  - Page Background: `#F8FAFC` (Soft Slate)
  - Card / Surface: `#FFFFFF` (White) with subtle `#E2E8F0` borders
  - Primary Text / Headers: `#0F172A` (Deep Navy Slate)
  - Secondary Text: `#475569` (Muted Slate)
  - Primary Brand Accent: `#1D4ED8` (Royal Blue — primary buttons, links, active tabs)
  - **Where to Buy / Raw Materials** Badge: `#059669` (Emerald Green)
  - **Where to Sell / Market Demand** Badge: `#7C3AED` (Deep Violet)
  - **Verified / Rating / Warning** Accent: `#D97706` (Amber)
  - Error / Destructive: `#DC2626` (Crimson)
- **Typography:** `Inter` (clean sans-serif for crisp tables, numbers, prices, and company details)
- **Layout Principles:**
  - Fully responsive (mobile, tablet, desktop)
  - Clear card hierarchy showing **company/shop name**, **country/city**, **business type**, **verified status**, **price + currency**, and **MOQ** at a glance
  - Reusable UI badges, empty states, loading skeletons, and accessible forms

---

## 3. Complete Shop / Company Details
Every shop or company profile will store and display full real-world B2B details:

### Basic Information
- Company / Shop Name & unique URL slug
- Tagline & Full Description
- Logo image & optional cover banner
- Business Type(s): Manufacturer, Wholesaler, Distributor, Retailer, Exporter, Importer, Raw Material Supplier, Corporate Buyer, Service Provider
- Year Established & Company Size (e.g., team range)
- Verification Status (`verified` badge managed by Admin)

### Complete Contact & Global Location Details
- Primary Contact Person Name & Role
- Street Address, City, State/Province, Postal Code, Country
- Phone Number (with country code)
- Business Email
- Website URL (optional)
- Business Hours & Timezone (optional)
- Social / Messaging Link (e.g., WhatsApp / LinkedIn, optional)

### Trade & Trust Details
- Optional Business Registration / Tax ID (global — e.g., GST, VAT, EIN, CRN)
- Certifications (optional text/tags)
- Payment Terms (e.g., Wire/TT, LC, Net 30, Card — entered per business)
- Shipping / Incoterms Notes (e.g., EXW, FOB, CIF, Worldwide / Regional)
- Average Rating & Total Review Count (calculated dynamically from `Review` records)

### Catalog Linked to Each Company
- **Finished Products for Sale** (`PRODUCT_FOR_SALE`)
- **Raw Materials Supplied** (`RAW_MATERIAL_SUPPLY`)
- **Buy Requirements / Looking to Buy** (`BUY_REQUIREMENT`)

Each listing includes: title, category, description, specifications, unit (kg, ton, piece, meter, liter, etc.), min price, max price, currency, MOQ (minimum order quantity), lead time, shipping region, stock/active status, and optional image URL.

---

## 4. Pages & Routes

| Route | Purpose | Access |
| :--- | :--- | :--- |
| `/` | Home page: dual search bar (Sell / Buy), live stats, dynamic categories, featured businesses, latest demands & raw material offers | Public |
| `/markets` | **Find Markets (Where to Sell):** buyers, wholesalers, distributors, retailers, and active buy requirements | Public |
| `/raw-materials` | **Raw Material Suppliers (Where to Buy):** suppliers, mills, dealers, and raw material listings | Public |
| `/directory` | **All Businesses Directory:** complete global list of registered shops & companies with search and filters | Public |
| `/businesses/[slug]` | Complete shop/company profile with contact details, full catalog, matched buyers/suppliers, reviews, bookmark, and inquiry form | Public (inquiry/bookmark/review require login or sender details — inquiry requires login or verified email) |
| `/listings/[id]` | Full product, raw material, or buy requirement page with specs, pricing, MOQ, company card, and related matches | Public |
| `/login` | Sign in to an account | Public |
| `/register` | Create a new user / business account | Public |
| `/post` | Guided form to register a business/shop or post a product, raw material, or buy requirement | Logged-in |
| `/dashboard` | Manage own businesses, edit/delete listings, view sent & received inquiries, manage saved bookmarks, edit account profile | Logged-in |
| `/admin` | Manage global categories & currencies, verify/unverify businesses, moderate listings, view users, bulk CSV/JSON import | Admin only |

---

## 5. Database Schema Blueprint (Prisma + SQLite)
Designed cleanly so it works locally with zero external setup and can switch to PostgreSQL later by changing the datasource provider.

- **`User`**: `id`, `name`, `email` (unique), `passwordHash`, `role` (`USER` | `ADMIN`), `createdAt`, `updatedAt`
- **`Session`**: `id`, `tokenHash` (unique), `userId`, `expiresAt`, `createdAt`
- **`Category`**: `id`, `name` (unique), `slug` (unique), `description`, `parentId` (optional for subcategories), `createdAt`
- **`Currency`**: `id`, `code` (unique, e.g. USD/EUR/INR), `name`, `symbol`, `isActive`, `createdAt`
- **`Business`**: `id`, `ownerId`, `name`, `slug` (unique), `tagline`, `description`, `logoUrl`, `coverUrl`, `businessTypes` (JSON/string list), `yearEstablished`, `companySize`, `contactPerson`, `contactRole`, `phone`, `email`, `website`, `whatsapp`, `addressLine`, `city`, `stateRegion`, `postalCode`, `country`, `timezone`, `businessHours`, `taxId`, `certifications`, `paymentTerms`, `shippingTerms`, `isVerified`, `isFeatured`, `status` (`ACTIVE` | `PENDING` | `SUSPENDED`), `createdAt`, `updatedAt`
- **`Listing`**: `id`, `businessId`, `categoryId`, `currencyId`, `type` (`PRODUCT_FOR_SALE` | `RAW_MATERIAL_SUPPLY` | `BUY_REQUIREMENT`), `title`, `slug`, `description`, `specifications`, `tags` (comma-separated/JSON keywords for smart buyer/supplier matching), `imageUrl`, `unit`, `minPrice`, `maxPrice`, `moq`, `leadTime`, `shippingScope`, `status` (`ACTIVE` | `PAUSED` | `CLOSED`), `createdAt`, `updatedAt`
- **`Inquiry`**: `id`, `senderId`, `recipientBusinessId`, `listingId` (optional), `subject`, `message`, `quantity`, `targetUnit`, `contactEmail`, `contactPhone`, `status` (`NEW` | `READ` | `REPLIED` | `CLOSED`), `replyMessage`, `repliedAt`, `createdAt`
- **`Review`**: `id`, `businessId`, `authorId`, `rating` (1–5), `title`, `comment`, `createdAt` (unique per `businessId` + `authorId`)
- **`Bookmark`**: `id`, `userId`, `businessId` (optional), `listingId` (optional), `createdAt`

---

## 6. Security & Dynamic Admin Bootstrap
- Passwords hashed with `bcryptjs` (never stored or returned in plain text).
- Sessions stored in DB using hashed random tokens inside `HttpOnly`, `SameSite=Lax` cookies (`Secure` in production).
- Input validation on every API route using `zod`.
- Role & ownership checks on every create/edit/delete endpoint.
- No hardcoded admin password in code: the admin bootstrap uses environment variables or a one-time CLI script (`scripts/make-admin.mjs`) to promote a registered user email to `ADMIN`.

---

## 7. Tech Stack
- **Framework:** Next.js (App Router) + TypeScript
- **Styling:** Tailwind CSS + `lucide-react` icons
- **Database:** SQLite via Prisma ORM (PostgreSQL-ready schema)
- **Validation:** Zod
- **Authentication:** `bcryptjs` + database-backed HTTP-only sessions
- **CSV Import:** Safe CSV parser (`papaparse` or built-in RFC 4180 parser)
- **API Style:** Next.js Route Handlers (`/api/...`)

