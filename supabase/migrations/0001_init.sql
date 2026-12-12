-- NOIR Gaming Store initial schema + RLS + atomic stock reservation

create extension if not exists "pgcrypto";

create table if not exists public.brands (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null
);

create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null
);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  brand_id uuid not null references public.brands(id) on delete restrict,
  category_id uuid not null references public.categories(id) on delete restrict,
  price_idr integer not null check (price_idr >= 0),
  stock integer not null default 0 check (stock >= 0),
  images text[] not null default '{}',
  specs jsonb not null default '{}'::jsonb,
  tagline text not null default '',
  featured boolean not null default false,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'customer' check (role in ('customer', 'admin')),
  full_name text,
  phone text,
  address jsonb default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.cart_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete cascade,
  qty integer not null check (qty > 0),
  created_at timestamptz not null default now(),
  unique (user_id, product_id)
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete restrict,
  status text not null default 'pending' check (status in ('pending', 'paid', 'failed', 'shipped', 'cancelled')),
  subtotal_idr integer not null check (subtotal_idr >= 0),
  shipping_idr integer not null check (shipping_idr >= 0),
  total_idr integer not null check (total_idr >= 0),
  shipping_address jsonb not null default '{}'::jsonb,
  payment_ref text unique,
  stock_deducted boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete restrict,
  qty integer not null check (qty > 0),
  unit_price_idr integer not null check (unit_price_idr >= 0)
);

-- Storage bucket for admin-uploaded product photos
insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do nothing;

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, role, full_name, phone)
  values (
    new.id,
    'customer',
    coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name'),
    new.phone
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Role helper
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

-- Prevent non-admin users from escalating their own role
create or replace function public.guard_profile_role()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  if new.role is distinct from old.role and not public.is_admin() then
    raise exception 'Only admins may change roles';
  end if;
  return new;
end;
$$;

drop trigger if exists guard_profile_role_trigger on public.profiles;
create trigger guard_profile_role_trigger
  before update on public.profiles
  for each row execute procedure public.guard_profile_role();

-- Atomic stock reservation for webhook idempotency and concurrency safety
create or replace function public.reserve_stock(p_order uuid)
returns boolean
language plpgsql
security definer set search_path = public
as $$
declare
  v_order public.orders%rowtype;
  v_item record;
  v_stock integer;
begin
  select * into v_order from public.orders where id = p_order for update;
  if not found then
    return false;
  end if;

  -- Idempotent: duplicate webhook delivery does not deduct twice
  if v_order.stock_deducted then
    return true;
  end if;

  if v_order.status in ('cancelled', 'failed') then
    return false;
  end if;

  -- Lock products in deterministic order and verify availability
  for v_item in
    select oi.product_id, oi.qty
    from public.order_items oi
    where oi.order_id = p_order
    order by oi.product_id
  loop
    select stock into v_stock
    from public.products
    where id = v_item.product_id
    for update;

    if not found or v_stock < v_item.qty then
      update public.orders set status = 'failed' where id = p_order;
      return false;
    end if;
  end loop;

  -- All items available: deduct atomically
  for v_item in
    select oi.product_id, oi.qty
    from public.order_items oi
    where oi.order_id = p_order
  loop
    update public.products
    set stock = stock - v_item.qty
    where id = v_item.product_id;
  end loop;

  update public.orders
  set stock_deducted = true, status = 'paid'
  where id = p_order;

  return true;
end;
$$;

-- Enable Row Level Security
alter table public.brands enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.profiles enable row level security;
alter table public.cart_items enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;

-- Brands & Categories policies
create policy "Public read brands" on public.brands for select using (true);
create policy "Admin write brands" on public.brands for all using (public.is_admin()) with check (public.is_admin());

create policy "Public read categories" on public.categories for select using (true);
create policy "Admin write categories" on public.categories for all using (public.is_admin()) with check (public.is_admin());

-- Products policies
create policy "Public read active products" on public.products for select using (active = true or public.is_admin());
create policy "Admin write products" on public.products for all using (public.is_admin()) with check (public.is_admin());

-- Profiles policies
create policy "Read own or admin profile" on public.profiles for select using (auth.uid() = id or public.is_admin());
create policy "Update own profile" on public.profiles for update using (auth.uid() = id or public.is_admin()) with check (auth.uid() = id or public.is_admin());

-- Cart items policies
create policy "Manage own cart" on public.cart_items for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Orders policies
create policy "Read own or admin orders" on public.orders for select using (auth.uid() = user_id or public.is_admin());
create policy "Insert own orders" on public.orders for insert with check (auth.uid() = user_id);
create policy "Admin update orders" on public.orders for update using (public.is_admin()) with check (public.is_admin());

-- Order items policies
create policy "Read own or admin order items" on public.order_items
  for select using (
    exists (
      select 1 from public.orders o
      where o.id = order_id and (o.user_id = auth.uid() or public.is_admin())
    )
  );
create policy "Insert own order items" on public.order_items
  for insert with check (
    exists (
      select 1 from public.orders o
      where o.id = order_id and o.user_id = auth.uid()
    )
  );

-- Storage policies
create policy "Public read product images" on storage.objects for select using (bucket_id = 'product-images');
create policy "Admin upload product images" on storage.objects for insert with check (bucket_id = 'product-images' and public.is_admin());
create policy "Admin update product images" on storage.objects for update using (bucket_id = 'product-images' and public.is_admin());
create policy "Admin delete product images" on storage.objects for delete using (bucket_id = 'product-images' and public.is_admin());
