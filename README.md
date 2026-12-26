# Thriftly

Thriftly is a mobile-first storefront template for Philippine pre-loved clothing shops. It replaces comment-mining and direct-message ordering with a browseable catalog, reservation flow, and owner dashboard.

## Buyer experience

- Search, category, size, condition, and price filters
- Product pages with images, measurements, condition notes, and availability
- Reservation flow for one-of-a-kind items
- Status cues for available, reserved, sold, and laundered pieces
- A catalog-grounded shopping assistant that replies in English and also understands Taglish questions

## Owner tools

- Seller sign-in and dashboard
- Product, image, inventory-status, and reservation management
- Storefront configuration in one file
- Supabase storage, database, and authentication support for a live store

## Run locally

Prerequisites: Node.js and npm.

```bash
npm ci
npm run dev
```

Open <http://localhost:3000>. The application falls back to built-in sample inventory when Supabase is not configured, so the storefront can be explored without a database.

## Configure a live store

1. Create a Supabase project.
2. Run [supabase/schema.sql](supabase/schema.sql), then optionally [supabase/seed.sql](supabase/seed.sql).
3. Add `.env.local` with `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
4. Create the seller account in Supabase Authentication.
5. Update [src/lib/config.ts](src/lib/config.ts) with the store identity, contact details, payments, shipping, and reservation policy.

### How a reservation works

Each piece exists once, so `reserve_items()` in the schema claims a whole bag or nothing. It locks the product rows, takes titles and prices from the shop, writes the order and marks the pieces as reserved in one transaction. Buyers cannot write orders directly. If you set up a store before this function existed, run `supabase/schema.sql` again.

`npm test` runs the schema on a local Postgres (PGlite) and covers 20 buyers asking for the same piece.

For richer chatbot responses, the optional `ANTHROPIC_API_KEY` and `ANTHROPIC_MODEL` environment variables can be configured server-side. Without them, the catalog-aware rule-based assistant remains available. Never commit real secrets.

## Commands

```bash
npm run dev
npm run lint
npm test
npm run build
npm start
```

## Project layout

```text
src/app/          Storefront, checkout, admin, and chat routes
src/components/   Buyer and admin interface components
src/lib/          Store configuration, catalog access, reservations, and chat logic
supabase/         Schema and optional sample inventory
```

## Stack

- Next.js, React, TypeScript, and Tailwind CSS
- Supabase for the live catalog, seller access, storage, and reservations
- Zustand for the reservation bag
