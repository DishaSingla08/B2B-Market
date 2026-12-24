## NexTrade — The Global Hub for Markets, Shops & Raw Materials

**Selected Domains:** Software Engineering and Application Development · Business, Entrepreneurship and Management

---

## Inspiration & Motivation

Small manufacturers, workshops, exporters, and growing businesses face the same everyday bottleneck on both sides of trade: **finding reliable buyers for their finished products** and **finding trustworthy suppliers for raw materials**.

Normally, connecting a recycling plant in Brazil with a food distributor in London takes weeks of middlemen, endless cold emails, and inquiry forms that hide real prices, minimum order quantities (MOQs), and contact details. **NexTrade** was built to remove that friction and put complete, transparent business details in one simple, global platform.

---

## The Problem

1. **Fragmented discovery:** Businesses have to search separate platforms to *sell* finished products and *buy* raw materials.
2. **Hidden details:** Most B2B directories hide pricing, currency, MOQ, lead times, and direct contact info behind locked quote forms.
3. **Lack of trust & structure:** Comparing suppliers across countries is difficult without consistent fields for company addresses, tax/registration IDs, ISO certifications, payment terms, and Incoterms.

---

## Target Audience

- **Manufacturers & Factories** sourcing bulk raw materials and looking for wholesale/export markets.
- **Raw Material Suppliers, Mills & Recyclers** publishing upfront prices, specs, MOQs, and lead times.
- **Wholesalers, Distributors & Retail Buyers** posting active buy requirements to attract direct quotes.
- **Small & Mid-Size Shops** wanting a clean public profile with full contact details and customer reviews.

---

## Our Solution & Key Objectives

**NexTrade** is a full-stack, global, multi-industry B2B web platform built around one strict engineering rule: **zero hardcoded data**. Every business, category, currency, listing, inquiry, review, bookmark, and live statistic comes straight from a real relational database via authenticated REST APIs.

### Core Objectives
- Unify **Where to Sell** (Find Markets), **Where to Buy** (Raw Material Suppliers), and **Shops & Companies** (Directory) in one interface.
- Show complete, upfront business identity and trade details before either side reaches out.
- Enable direct buyer–supplier messaging, replies, and bookmarking without leaving the platform.
- Support global multi-currency trade across all industries with admin-managed categories, currencies, and bulk CSV/JSON import.

---

## Screenshots

![NexTrade Homepage — Global B2B search across markets, raw materials, and companies](https://raw.githubusercontent.com/DishaSingla08/B2B-Market/main/docs/screenshots/nextrade-home.png)

![NexTrade Listing Detail — Upfront pricing, MOQ, technical specs, and full company contact info](https://raw.githubusercontent.com/DishaSingla08/B2B-Market/main/docs/screenshots/nextrade-listing-detail.png)

---

## Major Features & Functionalities

- **Unified Global Search (`/`)** — Tabbed hero search for *Where to Sell*, *Buy Raw Materials*, and *Shops & Companies* with live database country filters, live counts, industry cards, and side-by-side supply & demand feeds.
- **Find Markets (`/markets`) & Raw Materials (`/raw-materials`)** — Dedicated discovery pages with dynamic filters for industry, country, city/region, business type, currency, price range, maximum MOQ, and verified-only status, plus sorting and pagination.
- **Shops & Companies Directory (`/directory`)** — Searchable global directory sorted by newest, verified first, highest rated, or alphabetical order.
- **Complete Business Profile (`/businesses/[slug]`)** — Full shop/company name, description, business types, address, phone, email, website, WhatsApp, contact person, business hours/timezone, tax/registration ID, certifications, payment & shipping Incoterms, verified/featured badges, complete catalog, related matches, bookmarks, reviews/ratings, and an embedded quote inquiry form.
- **Listing Detail & Smart Matching (`/listings/[id]`)** — Technical specs, upfront multi-currency price range, MOQ, lead time, shipping scope, related complementary demands/suppliers in the same industry, save/bookmark toggle, and direct inquiry form.
- **Real Accounts & Auth (`/login`, `/register`)** — `bcryptjs` password hashing with SHA-256 hashed, DB-backed `HttpOnly` session cookies and `USER` / `ADMIN` role-based access control.
- **4-in-1 Posting Hub (`/post`)** — Guided forms to register/edit a business profile or post a raw material supply, finished product for sale, or active buy requirement.
- **Business Dashboard (`/dashboard`)** — Manage businesses, toggle listing statuses (`ACTIVE`, `PAUSED`, `CLOSED`), track saved bookmarks, and read/reply to received and sent inquiries.
- **Admin Console & Bulk Import (`/admin`)** — Dynamically manage global categories/industries and currencies, verify/feature/suspend businesses, moderate listings, and bulk-import up to 500 records per batch via **CSV or JSON** with row-by-row Zod validation.
- **Built-In `TEST_DATA_FLAG` Toggle** — Seeded demo data is tagged with `isTestData: true`. Setting `TEST_DATA_FLAG="0"` exposes test data for evaluation; setting `TEST_DATA_FLAG="1"` hides all test data completely across every page, API route, and sitemap without deleting anything.
- **SEO & Resilience** — Dynamic `sitemap.xml`, `robots.txt`, per-page metadata, custom `404` and error boundaries, and responsive mobile drawers.

---

## How NexTrade Differs from Existing Approaches

| Aspect | Typical B2B Directories | NexTrade |
| :--- | :--- | :--- |
| Sell & Buy Discovery | Separate portals or cluttered ads | Unified *Where to Sell*, *Raw Materials*, and *Directory* |
| Pricing & MOQ Visibility | Hidden behind "Request Quote" walls | Upfront price range, currency, MOQ & lead time on every card |
| Company Transparency | Minimal name/city blurbs | Full address, contacts, tax ID, certifications & Incoterms |
| Data Architecture | Often static or hardcoded demos | 100% live database-driven with dynamic categories & currencies |
| Evaluation Toggle | Manual DB wipes | Single `TEST_DATA_FLAG` env variable (`0` = show, `1` = hide) |

---

## Built With (Tech Stack)

- **Framework:** Next.js 16 (App Router, Turbopack), React 19, TypeScript
- **Styling & Icons:** Tailwind CSS v4, Lucide React
- **Database & ORM:** SQLite with Prisma ORM v6 (PostgreSQL-ready schema)
- **Validation & Security:** Zod v4, `bcryptjs`, SHA-256 database sessions (`HttpOnly` cookies)
- **Data Utilities:** Custom RFC-4180 CSV parser for bulk import, safe URL & input sanitization
- **Demo Video Pipeline:** Playwright Core + FFmpeg (automated 1080p synced walkthrough)

**Devpost "Built with" tags to paste:** `nextjs`, `react`, `typescript`, `tailwindcss`, `prisma`, `sqlite`, `zod`, `bcryptjs`, `nodejs`, `lucide-react`

---

## Challenges & What I Learned

- **Tailwind CSS v4 Cascade Layers:** Unlayered custom `.app-input` styles overrode utility classes like `pl-9`, causing icon/text overlap in search bars. Moving shared classes inside `@layer components` and adding proper button variants (`outlineLight`, `dangerGhost`) resolved contrast and spacing issues permanently across the app.
- **Global Rating Sort Pagination:** Sorting by average review rating in JS after `skip`/`take` broke cross-page order. Updated the API route to rank all matching records globally before slicing pages.
- **Zero-Hardcoding Discipline:** Designing every filter dropdown, industry card, currency selector, and stat badge to stay graceful and helpful even when the database starts completely empty.

---

## Current Status & Future Improvements

**Status:** Fully functional full-stack MVP built and tested end-to-end across 14 dynamic routes and 20 REST API endpoints, with a live `TEST_DATA_FLAG=0` global demo dataset (8 businesses across 8 countries, 6 industries, 6 currencies, 14 listings, 5 reviews, and 2 inquiries) and a narrated `1080p` demo walkthrough video.

**Planned Improvements:**
1. Smart keyword/spec-based buyer–supplier matching recommendations and notifications.
2. Live multi-currency conversion so quotes can be compared side by side in any local currency.
3. Automated business identity and trade-document verification workflows.
4. Cloud database migration (PostgreSQL) and public hosting deployment.
5. Real-time chat updates inside the Inquiries Inbox.

---

## Real-World Applications & Impact

- Helps small manufacturers and artisans discover direct buyers instead of losing margin to multiple brokers.
- Supports **sustainable and circular supply chains** (e.g., connecting plastic recycling plants directly with food/packaging distributors looking for recycled HDPE/PET).
- Gives emerging-market businesses global visibility with multi-currency pricing and standardized trade details.

---

## Originality, External Resources & AI Disclosure

- **Open-Source Libraries Used:** Next.js, React, TypeScript, Tailwind CSS, Prisma ORM, SQLite, Zod, `bcryptjs`, Lucide React, Playwright Core, and FFmpeg (used strictly within their respective open-source licenses).
- **Synthetic Demo Dataset:** All seeded businesses, contacts, emails (`.test` domain), tax IDs, and prices are fictional sample records tagged with `isTestData: true` for safe evaluation and can be hidden or deleted via `TEST_DATA_FLAG="1"` or `npm run db:clear-test`.
- **AI Assistance Disclosure:** An AI coding assistant (Antigravity / Gemini) was used to help scaffold code, troubleshoot bugs, generate the synthetic test dataset, and automate screen-recording/editing of the walkthrough video aligned to the project narration. Project concept, requirements, naming (`NexTrade`), visual direction, UX reviews, testing, and final submission curation were guided and approved by the author.

---

## Supporting Materials

- **GitHub Repository:** https://github.com/DishaSingla08/B2B-Market
- **Demo Video:** `nextrade-demo.mp4` (`1920×1080`, `03:23` narrated live walkthrough — upload directly on Devpost)
- **Planning Doc:** [docs/phase-1-plan.md](https://github.com/DishaSingla08/B2B-Market/blob/main/docs/phase-1-plan.md)
- **Project Checklist:** [task-list.md](https://github.com/DishaSingla08/B2B-Market/blob/main/task-list.md)
