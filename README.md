# 🌿 Thriftly — Online Thrift Store Platform

A modern, mobile-first storefront for Filipino pre-loved / thrift clothing shops.
Built to **lessen the owner's workload** and **attract more buyers** — replacing
the "comment mine / DM us" Instagram workflow with an organized, searchable shop.

Designed as a **rebrandable template** you can sell and deploy for any local
thrift store: change one config file + the colors, connect a free Supabase
project, and it's ready.

---

## ✨ Features

**For buyers**
- Responsive, modern UI (desktop + mobile) with a calming, trust-building palette
- 🔎 Instant search + sort (price / newest) + filters (category, size, condition)
- 🛍️ One-of-a-kind reservation flow ("Reserve / Claim", PH-friendly — GCash / bank / COD)
- 🤖 AI chatbot that answers about stock, sizes, prices & shipping (English + Taglish)
- Product detail with image gallery, measurements, condition & known issues
- "Laundered", "Reserved", "Sold", and discount badges

**For the owner (admin dashboard)**
- Secure seller login (Supabase Auth)
- Product CRUD with drag-free image upload to Supabase Storage
- One-tap status changes (available / reserved / sold)
- Order/reservation management with buyer contact, delivery & payment, status flow
- Dashboard with inventory value, revenue, and pending-order stats

**Color psychology** (see `src/app/globals.css`)
- 🌿 **Sage green** → trust, sustainability, eco — the heart of "pre-loved"
- 🔶 **Terracotta** → warmth + gentle urgency, used only on CTAs
- 🤍 **Warm cream** → premium, calm, easy on the eyes

---

## 🚀 Quick start (runs in DEMO mode, no setup)

```bash
npm install
npm run dev
```

Open <http://localhost:3000>. The app runs on built-in demo inventory so you can
click through everything — storefront, reservation flow, chatbot, and the admin
dashboard (visit `/admin`) — **without configuring anything**.

---

## 🔌 Connect a real database (Supabase)

1. Create a free project at [supabase.com](https://supabase.com).
2. In **SQL Editor**, paste & run [`supabase/schema.sql`](supabase/schema.sql)
   (optionally [`supabase/seed.sql`](supabase/seed.sql) for sample items).
3. Copy `.env.example` → `.env.local` and fill in from **Project Settings → API**:
   ```
   NEXT_PUBLIC_SUPABASE_URL=...
   NEXT_PUBLIC_SUPABASE_ANON_KEY=...
   ```
4. Create the seller's login: **Authentication → Users → Add user** (email + password).
5. Restart `npm run dev`. The app now reads/writes real data, and `/admin`
   requires login.

> The schema enables Row Level Security: the public can browse products and
> create reservations; only the logged-in seller can manage inventory & orders.

---

## 🤖 AI chatbot

Works out of the box with a **rule-based engine** grounded in your live catalog
(understands English + Taglish: *magkano, meron ba, presyo, size, padala…*).

For richer answers, add a Claude API key to `.env.local`:

```
ANTHROPIC_API_KEY=sk-ant-...
ANTHROPIC_MODEL=claude-haiku-4-5-20251001
```

Either way, the bot only recommends items that are actually in stock.

---

## 🎨 Rebrand for a new client (≈5 minutes)

1. **`src/lib/config.ts`** — store name, tagline, contact, socials, GCash / bank
   details, shipping note, payment toggles. *(This is the only file most rebrands
   need.)*
2. **`src/app/globals.css`** — change the `--color-brand-*` and `--color-accent-*`
   tokens to match their brand. Everything else recolors automatically.
3. **`src/lib/categories.ts`** — tailor categories to their inventory.
4. Drop a logo in `/public` and set `logo` in the config (or keep the text logo).
5. New Supabase project + seller account → deploy.

---

## ☁️ Deploy

Push to GitHub and import into [Vercel](https://vercel.com). Add the same
environment variables in the Vercel project settings. Done.

---

## 🧱 Tech stack

- **Next.js 16** (App Router, Server Components, Server Actions) + **React 19**
- **Tailwind CSS v4**
- **Supabase** (Postgres + Auth + Storage, with RLS)
- **Zustand** (persisted reservation bag)
- **lucide-react** icons · Plus Jakarta Sans + Fraunces fonts

## 📁 Project structure

```
src/
  app/                 routes (home, shop, product, bag, checkout, order, admin, api/chat)
  components/          UI (Header, Footer, ProductCard, Chatbot, admin/*)
  lib/
    config.ts          ← rebrand here
    data.ts            product access (Supabase + demo fallback)
    actions.ts         server actions (reservations + admin mutations)
    chat-engine.ts     grounded AI assistant logic
    supabase/          browser & server clients
supabase/
  schema.sql           run once in Supabase
  seed.sql             optional demo data
```
