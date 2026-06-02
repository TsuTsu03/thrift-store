-- ════════════════════════════════════════════════════════════════
--  THRIFT STORE — Supabase schema
--  Run this in the Supabase SQL Editor (one time per project).
--  Safe to re-run: uses IF NOT EXISTS / CREATE OR REPLACE.
-- ════════════════════════════════════════════════════════════════

-- ---------- PRODUCTS ----------
create table if not exists public.products (
  id            uuid primary key default gen_random_uuid(),
  slug          text unique not null,
  title         text not null,
  brand         text,
  description   text,
  category      text not null default 'tops',
  size          text,
  dimensions    text,
  condition     text not null default 'Good',
  issue         text,
  price         numeric not null check (price >= 0),
  compare_price numeric check (compare_price >= 0),
  images        text[] not null default '{}',
  status        text not null default 'available'
                  check (status in ('available','reserved','sold')),
  laundered     boolean not null default false,
  featured      boolean not null default false,
  created_at    timestamptz not null default now()
);

create index if not exists products_category_idx on public.products (category);
create index if not exists products_status_idx   on public.products (status);
create index if not exists products_created_idx   on public.products (created_at desc);

-- ---------- ORDERS (reservations) ----------
create table if not exists public.orders (
  id              uuid primary key default gen_random_uuid(),
  buyer_name      text not null,
  buyer_contact   text not null,
  contact_method  text not null default 'instagram',
  payment_method  text not null default 'gcash',
  delivery_method text not null default 'ship',
  address         text,
  note            text,
  subtotal        numeric not null default 0,
  status          text not null default 'pending'
                    check (status in ('pending','confirmed','paid','shipped','completed','cancelled')),
  created_at      timestamptz not null default now()
);

create table if not exists public.order_items (
  id         uuid primary key default gen_random_uuid(),
  order_id   uuid not null references public.orders(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  title      text not null,
  price      numeric not null,
  image      text
);

create index if not exists order_items_order_idx on public.order_items (order_id);

-- ════════════════════════════════════════════════════════════════
--  ROW LEVEL SECURITY
--  • Public can READ products and CREATE a reservation (order).
--  • Only authenticated staff (logged-in users) can manage inventory
--    and view/update orders.
-- ════════════════════════════════════════════════════════════════
alter table public.products    enable row level security;
alter table public.orders      enable row level security;
alter table public.order_items enable row level security;

-- Products: anyone can read
drop policy if exists "products_public_read" on public.products;
create policy "products_public_read" on public.products
  for select using (true);

-- Products: authenticated users (staff) can do everything
drop policy if exists "products_staff_all" on public.products;
create policy "products_staff_all" on public.products
  for all to authenticated using (true) with check (true);

-- Orders: anyone can create a reservation
drop policy if exists "orders_public_insert" on public.orders;
create policy "orders_public_insert" on public.orders
  for insert with check (true);

-- Orders: only staff can read / update / delete
drop policy if exists "orders_staff_read" on public.orders;
create policy "orders_staff_read" on public.orders
  for select to authenticated using (true);

drop policy if exists "orders_staff_update" on public.orders;
create policy "orders_staff_update" on public.orders
  for update to authenticated using (true) with check (true);

-- Order items: anyone can insert (part of placing a reservation), staff can read
drop policy if exists "order_items_public_insert" on public.order_items;
create policy "order_items_public_insert" on public.order_items
  for insert with check (true);

drop policy if exists "order_items_staff_read" on public.order_items;
create policy "order_items_staff_read" on public.order_items
  for select to authenticated using (true);

-- ════════════════════════════════════════════════════════════════
--  STORAGE — product images bucket (public read, staff write)
-- ════════════════════════════════════════════════════════════════
insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do nothing;

drop policy if exists "product_images_public_read" on storage.objects;
create policy "product_images_public_read" on storage.objects
  for select using (bucket_id = 'product-images');

drop policy if exists "product_images_staff_write" on storage.objects;
create policy "product_images_staff_write" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'product-images');

drop policy if exists "product_images_staff_delete" on storage.objects;
create policy "product_images_staff_delete" on storage.objects
  for delete to authenticated
  using (bucket_id = 'product-images');
