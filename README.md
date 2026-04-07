# FeastFleet

> **For reviewers:** Local-first demo — clone → Postgres → `npm run db:seed` → `npm run dev`. Setup and demo flow are in this README.

**One line:** Multi-vendor food delivery marketplace — **Next.js 14**, **TypeScript**, **Prisma**, **PostgreSQL**, **NextAuth** — with **four roles** (customer, restaurant, driver, admin), **server actions**, and **order lifecycle + tracking**.

### Best demo path (~5 min)

1. **`npm run db:seed`** → **`npm run dev`** → sign in as **`alice@demo.feastfleet.app`** (`DemoPass123!`).  
2. **Restaurants** → open any venue → add items → **Cart** → **Checkout** → place order (COD or mock card).  
3. **Orders** → open the order → show **timeline** (and delivery **tracking** if you chose delivery).  
4. *(Optional)* Incognito: **`owner.{slug}@demo.feastfleet.app`** → **Partner** → advance the same order; then **driver** / **admin** accounts from [Demo accounts](#demo-accounts).

### What this project demonstrates

- **Full-stack** marketplace slice: discovery → menu (modifiers) → cart → checkout → orders → role-specific dashboards.  
- **Authorization:** JWT sessions with **`role`**, **middleware** on `/admin`, `/restaurant`, `/driver`, plus **server-side** staff checks on mutations.  
- **Data modeling:** Relational menus, carts, orders with **snapshots**, payments, driver assignments, reviews, favorites.  
- **Pragmatic scope:** **Polling** instead of sockets, **mock** payments and **simulated** map tracking—documented so scope reads as intentional.

### Core flows

| Flow | Path |
|------|------|
| **Customer purchase** | Restaurants → detail → cart → checkout → orders → order detail (timeline / tracking) |
| **Restaurant operations** | Partner → orders → accept / prep / ready; optional **Menu** & **Settings** |
| **Driver delivery** | Driver hub → online → deliveries → pool → claim → run detail |
| **Admin oversight** | Admin → users / restaurants / drivers / orders |

### Technical highlights

- **App Router** + **RSC** for reads; **server actions** + **Zod** for writes.  
- **Guest cart** (client store) + **DB cart** when signed in; checkout merges expectations at login.  
- **Revalidation** after mutations so public restaurant pages stay fresh after partner edits.  
- **Destructive seed** (12 restaurants, menus, demo users) for a **repeatable** reviewer experience.

### Screenshots

Add PNGs to [`docs/screenshots/`](./docs/screenshots/) (see **[`docs/screenshots/README.md`](./docs/screenshots/README.md)** for filenames). Until then, image links below may show as broken on GitHub—that is expected.

<p align="center">
  <img src="./docs/screenshots/01-homepage.png" alt="Homepage" width="920" />
</p>
<p align="center"><sub><strong>Homepage</strong> — Hero, promos, and entry into restaurant discovery.</sub></p>

<p align="center">
  <img src="./docs/screenshots/02-restaurants.png" alt="Restaurant listing" width="920" />
</p>
<p align="center"><sub><strong>Restaurant listing</strong> — Search, cuisine filter, sort, and Bay Area cards.</sub></p>

<p align="center">
  <img src="./docs/screenshots/03-restaurant-detail.png" alt="Restaurant detail" width="920" />
</p>
<p align="center"><sub><strong>Restaurant detail</strong> — Branding, fees, hours, and menu with modifiers.</sub></p>

<p align="center">
  <img src="./docs/screenshots/04-cart.png" alt="Cart" width="920" />
</p>
<p align="center"><sub><strong>Cart</strong> — Line items, quantities, and restaurant-scoped checkout entry.</sub></p>

<p align="center">
  <img src="./docs/screenshots/05-checkout.png" alt="Checkout" width="920" />
</p>
<p align="center"><sub><strong>Checkout</strong> — Delivery or pickup, address, and COD / mock card.</sub></p>

<p align="center">
  <img src="./docs/screenshots/06-order-tracking.png" alt="Order tracking" width="920" />
</p>
<p align="center"><sub><strong>Order tracking</strong> — Status timeline; delivery orders include simulated map progress.</sub></p>

<p align="center">
  <img src="./docs/screenshots/07-restaurant-dashboard.png" alt="Restaurant dashboard" width="920" />
</p>
<p align="center"><sub><strong>Restaurant dashboard</strong> — Partner metrics and shortcuts to orders, menu, settings.</sub></p>

<p align="center">
  <img src="./docs/screenshots/08-driver-dashboard.png" alt="Driver dashboard" width="920" />
</p>
<p align="center"><sub><strong>Driver dashboard</strong> — Online toggle and quick link into delivery runs.</sub></p>

<p align="center">
  <img src="./docs/screenshots/09-admin-overview.png" alt="Admin overview" width="920" />
</p>
<p align="center"><sub><strong>Admin overview</strong> — Platform counts and shortcuts to users, restaurants, drivers, orders.</sub></p>

---

## Table of contents

- [Best demo path](#best-demo-path)
- [Screenshots](#screenshots)
- [Overview](#overview)
- [Features](#features)
- [Tech stack](#tech-stack)
- [Prerequisites](#prerequisites)
- [Local setup](#local-setup)
- [Database & Prisma](#database--prisma)
- [Seeding & reset](#seeding--reset)
- [Environment variables](#environment-variables)
- [Demo accounts](#demo-accounts)
- [Role walkthrough](#role-walkthrough)
- [How to demo the app](#how-to-demo-the-app)
- [Demo script (step-by-step)](#demo-script-step-by-step)
- [Known limitations & future improvements](#known-limitations--future-improvements)
- [Production checklist](#production-checklist)
- [Deployment notes](#deployment-notes)
- [Scripts](#scripts)
- [Project layout](#project-layout)
- [License](#license)

---

## Overview

FeastFleet implements a vertical slice of a DoorDash-style product: **discovery → menu → cart → checkout → order lifecycle → tracking**, plus **favorites**, **reviews**, **offers**, partner **menu/settings** management, **driver** assignment, and **admin** oversight. Auth is **email + password** with **role-based** access to `/restaurant/*`, `/driver/*`, and `/admin/*`.

---

## Features

| Area | Highlights |
|------|------------|
| **Marketplace** | Restaurant listing, search, cuisine filter, sort, detail pages, menu with option groups |
| **Cart & checkout** | Guest and authenticated cart, single-restaurant cart, delivery vs pickup, saved addresses |
| **Payments** | Cash on delivery, mock card (no live processor webhooks) |
| **Orders** | Status timeline, polling for active orders, customer + staff + driver + admin views |
| **Tracking** | Simulated delivery map (restaurant → customer) driven by order status |
| **Engagement** | Favorites, post-order reviews, promo labels / offers surfacing |
| **Restaurant portal** | Order actions, menu CRUD, storefront & fee settings, role-scoped visibility edits |
| **Driver** | Online toggle, claim pool deliveries, run detail |
| **Admin** | Users, restaurants, drivers, orders overview |

---

## Tech stack

- **Framework:** Next.js 14 (App Router), React 18, TypeScript  
- **UI:** Tailwind CSS, shadcn-style primitives (Button, Dialog, Input, etc.)  
- **Data:** Prisma ORM, PostgreSQL  
- **Auth:** NextAuth (credentials, bcrypt, JWT), middleware route protection  
- **Validation:** Zod (forms and server actions)  

---

## Prerequisites

- **Node.js** 18+
- **PostgreSQL** 14+ (local Docker, Neon, RDS, etc.)
- **npm** (or pnpm/yarn)

---

## Local setup

1. **Enter the project**

   ```bash
   cd restaurant-delivery
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

   `postinstall` runs `prisma generate`.

3. **Environment**

   ```bash
   cp .env.example .env
   ```

   Set **`DATABASE_URL`**, **`NEXTAUTH_SECRET`** (`openssl rand -base64 32`), and **`NEXTAUTH_URL`** (e.g. `http://localhost:3000`). See [Environment variables](#environment-variables).

4. **Apply schema** — choose one:

   - **Migrations (recommended for real projects):** `npm run db:migrate`
   - **Quick push (prototypes):** `npm run db:push`

5. **Seed demo data** (destructive — see [Seeding & reset](#seeding--reset))

   ```bash
   npm run db:seed
   ```

6. **Run the app**

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000). Use **Sign in** → expand **Demo accounts** on the login page for emails and password.

---

## Database & Prisma

| Command | When to use |
|---------|-------------|
| `npm run db:migrate` | Create/apply migration files; use in teams and production pipelines. |
| `npm run db:push` | Push `schema.prisma` without migration history — fine for disposable DBs. |
| `npm run db:generate` | Regenerate the Prisma Client after schema changes. |
| `npm run db:studio` | Browse tables in the browser. |

**Production:** prefer `npx prisma migrate deploy` in CI/CD against a dedicated database — never run the **seed** against a DB with real users.

---

## Seeding & reset

- **`npm run db:seed`** deletes data in a fixed order (orders, menus, users, restaurants, etc.) then inserts **12 restaurants**, full **menus**, **demo users**, sample **addresses** for customers, and **driver profile**.
- **Password for every seeded user:** `DemoPass123!`
- Safe for **local** and **throwaway** databases only.

---

## Environment variables

| Variable | Required | Purpose |
|----------|----------|---------|
| `DATABASE_URL` | Yes | PostgreSQL connection string for Prisma |
| `NEXTAUTH_SECRET` | Yes | Signing / encryption for sessions (strong random per environment) |
| `NEXTAUTH_URL` | Yes | Canonical origin (`http://localhost:3000` locally, `https://…` in prod) |
| `NEXT_PUBLIC_APP_URL` | No | Reserved; not read by app code today |

Full template and comments: **`.env.example`**.

**Auth URLs:** `NEXTAUTH_URL` must match how users open the site (including `https` and no trailing slash issues on your host). Mismatch causes redirect or cookie problems after sign-in.

---

## Demo accounts

After **`npm run db:seed`**, all seeded users share password **`DemoPass123!`**.

| Role | Email | Notes |
|------|--------|--------|
| Customer | `alice@demo.feastfleet.app` | Has seeded addresses for checkout |
| Customer | `bob@demo.feastfleet.app` | Second customer persona |
| Admin | `admin@demo.feastfleet.app` | `/admin` |
| Driver | `driver@demo.feastfleet.app` | `/driver/dashboard` |
| Restaurant | `owner.{slug}@demo.feastfleet.app` | One per seeded restaurant; `{slug}` matches restaurant slug (e.g. from listing URL `/restaurants/[slug]`) |

**Public sign-up** creates **CUSTOMER** accounts with a `CustomerProfile` only.

---

## Role walkthrough

| Role | Entry | What to try |
|------|--------|-------------|
| **Customer** | Browse logged out or as Alice/Bob | Restaurants → cart → checkout → **Orders** for tracking |
| **Restaurant** | Sign in as `owner.{slug}@…` | Header **Partner** → **Orders**, **Menu**, **Settings** |
| **Driver** | `driver@demo.feastfleet.app` | **Driver hub** → go **online** → **Deliveries** → pool / claim |
| **Admin** | `admin@demo.feastfleet.app` | **Admin** → users, restaurants, drivers, orders |

Wrong role on a protected URL → middleware sends you to sign-in; use **`/unauthorized`** only if you link there manually.

---

## How to demo the app

1. **Reset data** so the story is clean: `npm run db:seed` (warn viewers it wipes demo tables).  
2. **Customer path (5 min):** Open site → pick a restaurant → add items → **Cart** → **Checkout** → place order (COD or mock card) → **Orders** → open the order → show **timeline** and, for delivery, **tracking panel**.  
3. **Engagement:** Heart a restaurant (**Favorites**), open **Offers**, complete an order later and leave a **Review** from the order page.  
4. **Restaurant path:** Sign in as an **owner** → **Partner** → accept/prepare/ready on the new order; optionally tweak **Menu** or **Settings**.  
5. **Driver path:** Sign in as **driver** → go **online** → **Deliveries** → claim from **pool** → advance status on the run detail page.  
6. **Admin path:** Sign in as **admin** → show **Overview** and an **order detail** with payment and lifecycle context.

Use the [Demo script](#demo-script-step-by-step) below for a tighter script.

---

## Demo script (step-by-step)

### A. Customer order flow

1. Sign in as **Alice** (or stay guest for cart-only, then sign in before checkout).  
2. **Restaurants** → open any venue → add menu items (options if required) → **Cart**.  
3. **Checkout** → choose **delivery** or **pickup** → select/create address if delivery → payment **COD** or **mock card** → place order.  
4. **Orders** → open the order → show status badges and timeline.

### B. Restaurant accept / prepare

1. Sign in as **`owner.{slug}@demo.feastfleet.app`** for the restaurant the customer ordered from (slug from URL).  
2. **Partner** → **Orders** → open the order → **Accept** → **Start preparing** → **Mark ready** (delivery orders then appear in the driver pool when ready).

### C. Driver claim / deliver

1. Sign in as **driver@demo.feastfleet.app** → **Driver hub** → toggle **Available / Online**.  
2. **Deliveries** → **Pool** tab → **claim** a ready delivery → open run → progress through picked up / out for delivery / delivered as the UI allows.

### D. Admin monitoring

1. Sign in as **admin@demo.feastfleet.app** → **Admin** → **Overview** → **Orders** → open an order (timeline, payment snapshot).

### E. Payment methods

- **Cash on delivery:** show pending payment state and copy.  
- **Mock card:** show success path without real charges (no Stripe webhooks).

### F. Favorites, reviews, offers

- **Favorites:** heart on card or restaurant page → **Favorites** list.  
- **Reviews:** after **delivered** (or allowed state), submit review from **order detail**.  
- **Offers:** **Offers** page and promo badges on restaurants with `promoLabel` / `promoHeadline`.

### G. Tracking

- Customer **order detail** for **delivery**: show map-style **simulated** courier progress (not live GPS); pickup orders stay timeline-only.

---

## Known limitations & future improvements

**Current scope (intentional)**

- **No** production Stripe charges, refunds, or webhooks (mock card + COD only).  
- **No** live GPS or paid maps APIs; delivery map is **status-simulated**.  
- **No** WebSockets or push; **polling** refreshes active orders.  
- **No** real address autocomplete in the header (placeholder UI).  
- **Seed** is **destructive** — never for production user data.  
- Seeded images use **`images.unsplash.com`**; config also allows **Pexels** for future URLs.

**Plausible next steps**

- Stripe PaymentIntents + webhooks; refunds and payout modeling.  
- SSE/WebSockets for order updates; optional mobile push.  
- Real maps + driver location stream; address autocomplete (Google/Mapbox).  
- E2E tests (Playwright) for multi-role golden paths; basic load testing.

---

## Production checklist

Use this before pointing a real domain at the app:

- [ ] **PostgreSQL** provisioned; **`DATABASE_URL`** set in the hosting environment (SSL where required).  
- [ ] **`NEXTAUTH_SECRET`** is a new, strong secret (never reuse the demo placeholder).  
- [ ] **`NEXTAUTH_URL`** is the exact public URL users use (scheme + host, production `https`).  
- [ ] Schema applied with **`prisma migrate deploy`** (not `db:push` unless you accept that workflow).  
- [ ] **`npm run build`** passes in CI or locally before deploy.  
- [ ] **Do not run `db:seed`** on a database with real customers.  
- [ ] **Images:** if you add CDNs or new hostnames, extend **`next.config.mjs`** `images.remotePatterns`.  
- [ ] Review **middleware** matchers and **role** rules if you add new route prefixes.  
- [ ] Set **`NODE_ENV=production`** on the host (Next.js and many hosts do this automatically).

---

## Deployment notes

1. Connect the repo to your host (**Vercel**, **Railway**, **Fly.io**, Docker, etc.).  
2. Configure env vars from **`.env.example`**.  
3. Build command: **`npm run build`**; start: **`npm run start`**.  
4. Run migrations against the production DB from CI or a one-off job: **`npx prisma migrate deploy`**.  

The sign-in page includes a collapsible **demo accounts** block (`#demo-accounts`) for reviewers; remove or hide that section if you ship a non-demo deployment.

---

## Scripts

| Script | Description |
|--------|-------------|
| `npm run dev` | Development server |
| `npm run build` | `prisma generate` + production Next.js build |
| `npm run start` | Production server |
| `npm run lint` | ESLint |
| `npm run db:generate` | Prisma Client |
| `npm run db:push` | Push schema (no migrations) |
| `npm run db:migrate` | Create/apply migrations (dev) |
| `npm run db:studio` | Prisma Studio |
| `npm run db:seed` | Destructive seed |

---

## Project layout

```
restaurant-delivery/
├── docs/
│   ├── README.md                 # What’s tracked vs local-only under docs/
│   └── screenshots/              # README gallery filenames (PNGs gitignored by default)
├── prisma/
│   ├── schema.prisma
│   ├── seed.ts
│   └── data/demo-restaurants.ts
├── src/
│   ├── app/                # App Router pages & API (incl. NextAuth route)
│   ├── actions/            # Server actions
│   ├── components/
│   ├── lib/                # prisma, auth, data loaders, helpers
│   ├── types/
│   └── validations/
├── .env.example
├── next.config.mjs         # Image remote patterns (Unsplash + Pexels)
└── README.md
```

---

## License

Private / portfolio use unless you add your own license.
