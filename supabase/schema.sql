-- ============================================================
-- BBS — Production Supabase schema
-- Run this in the Supabase SQL editor (or via `supabase db push`)
-- for a fresh project. Safe to re-run: uses IF NOT EXISTS guards.
-- ============================================================

create extension if not exists "uuid-ossp";

-- ------------------------------------------------------------
-- Profiles (mirrors auth.users, extended with app-specific data)
-- ------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text,
  full_name text,
  avatar_url text,
  role text not null default 'customer' check (role in ('customer', 'admin')),
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "profiles are viewable by owner" on public.profiles
  for select using (auth.uid() = id);

create policy "profiles are editable by owner" on public.profiles
  for update using (auth.uid() = id);

-- Auto-create a profile row whenever a new auth user signs up via OAuth
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, avatar_url)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name'),
    coalesce(new.raw_user_meta_data ->> 'avatar_url', new.raw_user_meta_data ->> 'picture')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ------------------------------------------------------------
-- Catalog
-- ------------------------------------------------------------
create table if not exists public.categories (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  slug text not null unique,
  created_at timestamptz not null default now()
);

create table if not exists public.products (
  id uuid primary key default uuid_generate_v4(),
  category_id uuid references public.categories (id) on delete set null,
  name text not null,
  slug text not null unique,
  description text,
  price_cents integer not null check (price_cents >= 0),
  compare_at_price_cents integer,
  currency text not null default 'usd',
  images text[] not null default '{}',
  sizes text[] not null default '{}',
  colors text[] not null default '{}',
  stock integer not null default 0,
  is_featured boolean not null default false,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists products_category_idx on public.products (category_id);
create index if not exists products_active_idx on public.products (is_active);

alter table public.categories enable row level security;
alter table public.products enable row level security;

create policy "categories are publicly readable" on public.categories
  for select using (true);

create policy "active products are publicly readable" on public.products
  for select using (is_active = true);

create policy "admins manage categories" on public.categories
  for all using (
    exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
  );

create policy "admins manage products" on public.products
  for all using (
    exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
  );

-- ------------------------------------------------------------
-- IMPORTANT — identity mapping note
-- ------------------------------------------------------------
-- This app uses Auth.js (NextAuth) for real OAuth sign-in, with the
-- @auth/supabase-adapter persisting users/sessions into Supabase's
-- Postgres. That means the authenticated identity lives in NextAuth's
-- session (server-side, via auth()), NOT in Supabase's own GoTrue
-- auth system — so `auth.uid()` below is NOT automatically populated
-- for requests made with the anon key from the browser.
--
-- The cart_items/orders RLS policies are written against auth.uid()
-- as defense-in-depth and as the correct shape if you later switch to
-- Supabase's native "third-party auth" JWT verification (Supabase
-- supports accepting a NextAuth-signed JWT as of 2024/2025 — see
-- https://supabase.com/docs/guides/auth/third-party/overview). Until
-- you wire that up, all cart/order reads and writes in this app go
-- through server-only Route Handlers using the service-role client,
-- which check `auth()` session identity in application code instead
-- of relying on Postgres RLS. Never expose the service-role key to
-- the client, and never let a Route Handler trust a client-supplied
-- user id — always take it from the verified server-side session.
-- ------------------------------------------------------------

-- ------------------------------------------------------------
-- Cart
-- ------------------------------------------------------------
create table if not exists public.cart_items (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users (id) on delete cascade,
  product_id uuid not null references public.products (id) on delete cascade,
  size text,
  color text,
  quantity integer not null default 1 check (quantity > 0),
  created_at timestamptz not null default now(),
  unique (user_id, product_id, size, color)
);

alter table public.cart_items enable row level security;

create policy "users manage their own cart" on public.cart_items
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ------------------------------------------------------------
-- Orders
-- ------------------------------------------------------------
create table if not exists public.orders (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users (id) on delete cascade,
  stripe_checkout_session_id text unique,
  stripe_payment_intent_id text,
  status text not null default 'pending'
    check (status in ('pending', 'paid', 'fulfilled', 'cancelled', 'refunded')),
  subtotal_cents integer not null,
  shipping_cents integer not null default 0,
  total_cents integer not null,
  currency text not null default 'usd',
  shipping_address jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.order_items (
  id uuid primary key default uuid_generate_v4(),
  order_id uuid not null references public.orders (id) on delete cascade,
  product_id uuid references public.products (id) on delete set null,
  product_name text not null,
  unit_price_cents integer not null,
  size text,
  color text,
  quantity integer not null check (quantity > 0)
);

alter table public.orders enable row level security;
alter table public.order_items enable row level security;

create policy "users view their own orders" on public.orders
  for select using (auth.uid() = user_id);

create policy "users view their own order items" on public.order_items
  for select using (
    exists (select 1 from public.orders o where o.id = order_id and o.user_id = auth.uid())
  );

create policy "admins view all orders" on public.orders
  for select using (
    exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
  );

create policy "admins view all order items" on public.order_items
  for select using (
    exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
  );

-- Orders/order_items are otherwise written only by the server using the
-- service-role key (see app/api/checkout and app/api/webhooks/stripe),
-- which bypasses RLS by design — never expose that key to the client.

-- ------------------------------------------------------------
-- Seed data (safe sample catalog so the storefront isn't empty)
-- ------------------------------------------------------------
insert into public.categories (name, slug) values
  ('Dresses', 'dresses'),
  ('Outerwear', 'outerwear'),
  ('Accessories', 'accessories')
on conflict (slug) do nothing;

insert into public.products (category_id, name, slug, description, price_cents, images, sizes, colors, stock, is_featured)
select
  (select id from public.categories where slug = 'dresses'),
  'Aurora Silk Slip Dress',
  'aurora-silk-slip-dress',
  'Liquid-drape silk dress with a hand-finished hem, cut for movement and light.',
  24800,
  array['/images/placeholder-1.jpg'],
  array['XS','S','M','L'],
  array['Champagne','Noir'],
  18,
  true
where not exists (select 1 from public.products where slug = 'aurora-silk-slip-dress');
