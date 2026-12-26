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
--  • Public can READ products and reserve them through reserve_items().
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

-- Orders: buyers have no direct insert. They go through reserve_items() below.
drop policy if exists "orders_public_insert" on public.orders;

-- Orders: only staff can read / update / delete
drop policy if exists "orders_staff_read" on public.orders;
create policy "orders_staff_read" on public.orders
  for select to authenticated using (true);

drop policy if exists "orders_staff_update" on public.orders;
create policy "orders_staff_update" on public.orders
  for update to authenticated using (true) with check (true);

-- Order items: written by reserve_items(), read by staff
drop policy if exists "order_items_public_insert" on public.order_items;

drop policy if exists "order_items_staff_read" on public.order_items;
create policy "order_items_staff_read" on public.order_items
  for select to authenticated using (true);

-- ════════════════════════════════════════════════════════════════
--  RESERVATIONS
--  Every piece exists once, so a bag is reserved whole or not at all.
--  The row locks make a second buyer wait, then see the piece as taken.
--  Titles and prices come from the products table, never from the buyer.
-- ════════════════════════════════════════════════════════════════
create or replace function public.reserve_items(
  p_product_ids     uuid[],
  p_buyer_name      text,
  p_buyer_contact   text,
  p_contact_method  text,
  p_payment_method  text,
  p_delivery_method text,
  p_address         text default null,
  p_note            text default null
) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  v_ids      uuid[] := array(select distinct unnest(p_product_ids));
  v_order_id uuid;
  v_taken    text;
begin
  if cardinality(v_ids) = 0 then
    raise exception 'Your bag is empty.' using errcode = 'P0001';
  end if;
  if coalesce(btrim(p_buyer_name), '') = '' or coalesce(btrim(p_buyer_contact), '') = '' then
    raise exception 'Please enter your name and contact.' using errcode = 'P0001';
  end if;

  -- A fixed order stops two bags with the same pieces from deadlocking.
  perform 1 from public.products where id = any (v_ids) order by id for update;

  select string_agg(title, ', ' order by title) into v_taken
  from public.products where id = any (v_ids) and status <> 'available';
  if v_taken is not null then
    raise exception 'Already reserved: %', v_taken using errcode = 'P0001';
  end if;
  if (select count(*) from public.products where id = any (v_ids)) <> cardinality(v_ids) then
    raise exception 'An item in your bag is no longer listed.' using errcode = 'P0001';
  end if;

  insert into public.orders (buyer_name, buyer_contact, contact_method, payment_method, delivery_method, address, note, subtotal)
  select btrim(p_buyer_name), btrim(p_buyer_contact), p_contact_method, p_payment_method, p_delivery_method,
         nullif(btrim(p_address), ''), nullif(btrim(p_note), ''), sum(price)
  from public.products where id = any (v_ids)
  returning id into v_order_id;

  insert into public.order_items (order_id, product_id, title, price, image)
  select v_order_id, id, title, price, images[1] from public.products where id = any (v_ids);

  update public.products set status = 'reserved' where id = any (v_ids);
  return v_order_id;
end $$;

revoke all on function public.reserve_items from public;
grant execute on function public.reserve_items to anon, authenticated;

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
