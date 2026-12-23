# Business Market & Raw Material Finder — Task List

A simple, step-by-step checklist to build our website phase by phase.

## How We Will Work
- I will **only** work on the phase or task you tell me to do.
- As each task is finished, I will check it off (`[x]`) in this file.
- At the **end of every phase**, I will commit the changes and push them to your **GitHub repository**.

## Project Notes (Fill in before Phase 1)
- **GitHub Repo URL:** `https://github.com/DishaSingla08/B2B-Market.git`
- **Important Rule — Fully Dynamic (No Hardcoding):** Every shop/company, product, raw material, category, location, stat, inquiry, and review must come from the real database via backend APIs — never hardcoded in pages or UI components.
- **Website Name:** _(to be decided)_
- **Target Region & Currency:** _(e.g., India / INR, or global)_
- **Industries to Start With:** _(e.g., all industries, or specific ones)_
- **Tech Stack:** Next.js + TypeScript + Tailwind CSS + SQLite/Prisma _(default — can change)_
- **Login & Accounts in v1:** _(yes / no — can decide in Phase 1)_

---

## Phase 0: GitHub Connection & Setup
- [x] You create a new GitHub repository and send me the repo URL
- [x] Initialize Git in this project folder
- [x] Connect this folder to your GitHub repository
- [x] Add a `.gitignore` file (so unnecessary files are not uploaded)
- [x] Push `task-list.md` to GitHub as our first commit

---

## Phase 1: Planning & Design Basics
- [ ] Confirm target region, currency, and starting industries
- [ ] Pick a website name, colors, and clean visual style
- [ ] Decide all details to show for each shop/company (name, address, phone, email, website, products, prices, minimum order, etc.)
- [ ] Confirm the list of pages we need
- [ ] Write a short plan/summary of the design and data structure
- [ ] **GitHub Update:** Commit and push Phase 1 changes

---

## Phase 2: Project Setup
- [ ] Set up the starter website project (Next.js, TypeScript, Tailwind CSS)
- [ ] Create clean folders for pages, components, database, and helpers
- [ ] Set up shared styles (fonts, colors, buttons, cards, spacing)
- [ ] Run the website locally to verify everything starts smoothly
- [ ] **GitHub Update:** Commit and push Phase 2 changes

---

## Phase 3: Database & Backend APIs (No Hardcoded Data)
- [ ] Set up and connect the local database (SQLite + Prisma)
- [ ] Create database tables for:
  - [ ] Shops / Companies
  - [ ] Products (what they sell)
  - [ ] Raw Materials (what they supply or need)
  - [ ] Categories / Industries
  - [ ] Locations (city / state)
  - [ ] Inquiries (messages between businesses)
  - [ ] Reviews & Ratings
- [ ] Build real backend API routes to create, read, update, and delete (CRUD) businesses, products, raw materials, categories, locations, inquiries, and reviews
- [ ] Make sure zero business listings, categories, or stats are hardcoded in the frontend
- [ ] _(Optional)_ Add a separate seed/import script so you can load initial records into the database (or start completely empty and add via forms / CSV)
- [ ] Test that all API endpoints save, update, filter, and load real database records
- [ ] **GitHub Update:** Commit and push Phase 3 changes

---

## Phase 4: Main Layout & Home Page
- [ ] Build the top navigation bar (Home, Find Markets, Raw Materials, Directory, Post Business)
- [ ] Make the navigation menu work smoothly on mobile phones
- [ ] Build the Home Page hero section with a dual search bar ("Where to Sell" / "Buy Raw Materials")
- [ ] Add category / industry cards to browse quickly
- [ ] Add a "Featured Shops & Companies" section
- [ ] Add a clean footer with useful links
- [ ] **GitHub Update:** Commit and push Phase 4 changes

---

## Phase 5: Search & Discovery Pages
- [ ] Build the **Find Markets (Where to Sell)** page showing buyers, wholesalers, distributors, and retailers
- [ ] Build the **Raw Material Suppliers (Where to Buy)** page showing suppliers, mills, and dealers
- [ ] Build the **All Businesses Directory** page
- [ ] Add keyword search (by product, raw material, or shop/company name)
- [ ] Add filters:
  - [ ] Category / industry
  - [ ] Location (city / state)
  - [ ] Business type (manufacturer, wholesaler, retailer, distributor, exporter)
  - [ ] Price range & minimum order quantity (MOQ)
  - [ ] Verified businesses only
- [ ] Add sorting options (newest, highest rated, lowest MOQ, name A–Z)
- [ ] Add clear loading states and "No results found" messages
- [ ] **GitHub Update:** Commit and push Phase 5 changes

---

## Phase 6: Complete Shop / Company Detail Pages
- [ ] Build a dedicated profile page for every shop or company
- [ ] Show company/shop basics (name, logo, description, business type, verified badge)
- [ ] Show complete contact details (full address, city/state, phone, email, website, opening hours)
- [ ] Show all products sold and raw materials supplied (with price range, MOQ, lead time)
- [ ] Show related matches (e.g., raw material suppliers for a product, or markets that buy it)
- [ ] Add a Save / Bookmark button
- [ ] Add a "Send Inquiry / Request Quote" form right on the profile page
- [ ] **GitHub Update:** Commit and push Phase 6 changes

---

## Phase 7: Posting Businesses, Requirements & Inquiries
- [ ] Build a form to add a new shop or company profile
- [ ] Build a form to add products sold or raw materials supplied
- [ ] Build a "Looking to Buy" form so businesses can post real market demand
- [ ] Save all inquiries to the database with clear confirmation messages
- [ ] _(Optional)_ Add simple login and a business dashboard to manage listings and view inquiries
- [ ] **GitHub Update:** Commit and push Phase 7 changes

---

## Phase 8: Admin & Bulk Data Tools _(Optional)_
- [ ] Build a simple admin page to view, edit, or approve listings
- [ ] Add a "Verified" switch for trusted shops and companies
- [ ] Add a CSV / JSON upload tool to import many real shops and companies at once
- [ ] **GitHub Update:** Commit and push Phase 8 changes

---

## Phase 9: Testing, Fixes & Mobile Polish
- [ ] Check layout on phone, tablet, and desktop screens
- [ ] Test all forms with missing/invalid info and verify helpful error messages
- [ ] Test search, filters, sorting, profile pages, bookmarks, and inquiries end to end
- [ ] Add page titles and descriptions for search engines (basic SEO)
- [ ] Fix any bugs, broken links, or design glitches
- [ ] Run a full build check to confirm there are zero errors
- [ ] **GitHub Update:** Commit and push Phase 9 changes

---

## Phase 10: Documentation & Launch Guide
- [ ] Write a clear `README.md` explaining how to run the site and add real business data
- [ ] Add simple step-by-step instructions to deploy the website online
- [ ] Do a final walkthrough of the completed website with you
- [ ] **GitHub Update:** Final commit and push for Phase 10

---

## Status Tracker
| Phase | Name | Status | Pushed to GitHub |
| :--- | :--- | :--- | :--- |
| 0 | GitHub Connection & Setup | Done | Yes |
| 1 | Planning & Design Basics | Pending | No |
| 2 | Project Setup | Pending | No |
| 3 | Database & Sample Data | Pending | No |
| 4 | Main Layout & Home Page | Pending | No |
| 5 | Search & Discovery Pages | Pending | No |
| 6 | Complete Shop / Company Detail Pages | Pending | No |
| 7 | Posting Businesses, Requirements & Inquiries | Pending | No |
| 8 | Admin & Bulk Data Tools (Optional) | Pending | No |
| 9 | Testing, Fixes & Mobile Polish | Pending | No |
| 10 | Documentation & Launch Guide | Pending | No |

