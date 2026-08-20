-- =====================================================================
-- Orderly: Business Order Management SaaS for Ghanaian student entrepreneurs.
-- Pooled multi-tenancy: one shared DB, every business-owned table carries
-- store_id (denormalized onto child tables so RLS never joins).
-- Money is stored as integers in the smallest currency unit (pesewas).
-- Storefront has no customer accounts — customers order via a public form
-- and track by order_number; commission is 5% of NET PROFIT, not gross.
-- =====================================================================

-- =========================
-- ENUMS
-- =========================
create type store_member_role as enum ('owner', 'admin', 'staff');
create type product_status as enum ('active', 'draft', 'archived');
create type order_status as enum (
  'pending', 'confirmed', 'paid', 'in_transit', 'arrived', 'ready', 'delivered', 'cancelled', 'refunded'
);
create type order_payment_status as enum ('unpaid', 'partial', 'paid', 'refunded');
create type po_status as enum ('draft', 'ordered', 'received');
create type shipment_status as enum ('preparing', 'shipped', 'in_transit', 'out_for_delivery', 'delivered');
create type payment_method as enum ('mobile_money', 'card', 'bank_transfer', 'cash');
create type payment_txn_status as enum ('pending', 'success', 'failed');
-- 'pending' = commission owed but not yet collected (cash orders); 'settled' = collected
-- (automatically via Paystack split, or manually reconciled for cash orders).
create type commission_status as enum ('pending', 'settled');

-- =========================
-- STORES (tenant root)
-- =========================
create table stores (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text unique not null,
  description text,
  logo_url text,
  contact_phone text,
  owner_id uuid references auth.users(id) on delete set null,
  commission_rate numeric(5,4) not null default 0.05,
  paystack_subaccount_code text,
  is_active boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- =========================
-- PROFILES (extends auth.users)
-- =========================
create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  email text unique not null,
  phone text,
  is_platform_admin boolean not null default false,
  created_at timestamptz not null default now()
);

-- =========================
-- STORE MEMBERS (who can administer a store)
-- =========================
create table store_members (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references stores(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role store_member_role not null default 'staff',
  created_at timestamptz not null default now(),
  unique (store_id, user_id)
);

-- =========================
-- CATEGORIES
-- =========================
create table categories (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references stores(id) on delete cascade,
  name text not null,
  description text,
  created_at timestamptz not null default now()
);

-- =========================
-- SUPPLIERS
-- =========================
create table suppliers (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references stores(id) on delete cascade,
  name text not null,
  contact text,
  email text,
  phone text,
  country text,
  address text,
  lead_time_days integer,
  created_at timestamptz not null default now()
);

-- =========================
-- PRODUCTS
-- =========================
create table products (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references stores(id) on delete cascade,
  category_id uuid references categories(id) on delete set null,
  supplier_id uuid references suppliers(id) on delete set null,
  name text not null,
  description text,
  photo_url text,
  price_pesewas integer not null default 0,
  cost_price_pesewas integer not null default 0,
  stock_quantity integer not null default 0,
  low_stock_threshold integer not null default 5,
  status product_status not null default 'draft',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- =========================
-- ORDERS (customer orders — no customer account required)
-- =========================
create table orders (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references stores(id) on delete cascade,
  order_number text not null,
  customer_name text not null,
  customer_phone text not null,
  delivery_address text,
  notes text,
  status order_status not null default 'pending',
  payment_status order_payment_status not null default 'unpaid',
  total_pesewas integer not null default 0,
  shipping_cost_pesewas integer not null default 0,
  discount_pesewas integer not null default 0,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (store_id, order_number)
);

create table order_items (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references stores(id) on delete cascade,
  order_id uuid not null references orders(id) on delete cascade,
  product_id uuid references products(id) on delete set null,
  product_name text not null,
  quantity integer not null,
  unit_price_pesewas integer not null,
  cost_price_pesewas integer not null
);

-- =========================
-- PURCHASE ORDERS (stock coming in from suppliers)
-- =========================
create table purchase_orders (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references stores(id) on delete cascade,
  supplier_id uuid not null references suppliers(id) on delete restrict,
  status po_status not null default 'draft',
  expected_at date,
  received_at timestamptz,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

create table purchase_order_items (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references stores(id) on delete cascade,
  purchase_order_id uuid not null references purchase_orders(id) on delete cascade,
  product_id uuid not null references products(id) on delete restrict,
  quantity integer not null,
  unit_cost_pesewas integer not null
);

-- =========================
-- SHIPMENTS (orders going out to customers)
-- =========================
create table shipments (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references stores(id) on delete cascade,
  order_id uuid not null references orders(id) on delete cascade,
  status shipment_status not null default 'preparing',
  carrier text,
  tracking_number text,
  estimated_delivery date,
  delivered_at timestamptz,
  created_at timestamptz not null default now()
);

-- =========================
-- STOCK MOVEMENTS (full audit log of every stock change)
-- =========================
create table stock_movements (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references stores(id) on delete cascade,
  product_id uuid not null references products(id) on delete cascade,
  delta integer not null,
  reason text not null,
  reference_id uuid,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

-- =========================
-- PAYMENTS (payment records per order)
-- =========================
create table payments (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references stores(id) on delete cascade,
  order_id uuid not null references orders(id) on delete cascade,
  amount_pesewas integer not null,
  method payment_method not null,
  status payment_txn_status not null default 'pending',
  paystack_reference text,
  paid_at timestamptz,
  created_at timestamptz not null default now()
);

-- =========================
-- COMMISSIONS (platform 5% of net profit ledger)
-- =========================
create table commissions (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references stores(id) on delete cascade,
  order_id uuid not null references orders(id) on delete cascade,
  profit_pesewas integer not null,
  commission_rate numeric(5,4) not null,
  commission_pesewas integer not null,
  net_to_seller_pesewas integer not null,
  status commission_status not null default 'pending',
  created_at timestamptz not null default now(),
  unique (order_id)
);

-- =========================
-- INDEXES
-- =========================
create index idx_store_members_store on store_members(store_id);
create index idx_store_members_user on store_members(user_id);
create index idx_categories_store on categories(store_id);
create index idx_suppliers_store on suppliers(store_id);
create index idx_products_store on products(store_id);
create index idx_products_store_status on products(store_id, status);
create index idx_products_low_stock on products(store_id) where stock_quantity <= low_stock_threshold;
create index idx_orders_store on orders(store_id);
create index idx_orders_store_status on orders(store_id, status);
create index idx_order_items_order on order_items(order_id);
create index idx_purchase_orders_store on purchase_orders(store_id);
create index idx_purchase_order_items_po on purchase_order_items(purchase_order_id);
create index idx_shipments_order on shipments(order_id);
create index idx_stock_movements_store on stock_movements(store_id);
create index idx_stock_movements_product on stock_movements(product_id);
create index idx_payments_order on payments(order_id);
create index idx_commissions_store on commissions(store_id);

-- =========================
-- updated_at trigger helper
-- =========================
create function set_updated_at() returns trigger
language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger trg_stores_updated_at before update on stores
  for each row execute function set_updated_at();
create trigger trg_products_updated_at before update on products
  for each row execute function set_updated_at();
create trigger trg_orders_updated_at before update on orders
  for each row execute function set_updated_at();

-- =========================
-- Auto-create profile on signup
-- =========================
create function handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, full_name)
  values (new.id, new.email, new.raw_user_meta_data ->> 'full_name')
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger trg_on_auth_user_created
  after insert on auth.users
  for each row execute function handle_new_user();

-- =====================================================================
-- HELPER FUNCTIONS (used by RLS policies)
-- =====================================================================
create function is_platform_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((select is_platform_admin from profiles where id = auth.uid()), false);
$$;

create function is_store_member(target_store_id uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from store_members
    where store_id = target_store_id and user_id = auth.uid()
  );
$$;

-- Owner or admin (the 'staff' role is a store member but not store "staff" in this sense).
create function is_store_staff(target_store_id uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from store_members
    where store_id = target_store_id
      and user_id = auth.uid()
      and role in ('owner', 'admin')
  );
$$;

-- =====================================================================
-- ORDER NUMBER GENERATION
-- =====================================================================
create sequence order_number_seq;

create function generate_order_number() returns text
language sql as $$
  select 'ORD-' || lpad(nextval('order_number_seq')::text, 6, '0');
$$;

-- =====================================================================
-- PUBLIC CATALOGUE ORDER SUBMISSION (no customer account)
-- Runs as security definer since the customer has no auth session; it
-- validates the store/product itself rather than trusting RLS/the client.
-- =====================================================================
create function submit_customer_order(
  p_store_slug text,
  p_product_id uuid,
  p_quantity integer,
  p_customer_name text,
  p_customer_phone text,
  p_delivery_address text default null,
  p_notes text default null
) returns text
language plpgsql security definer set search_path = public as $$
declare
  v_store record;
  v_product record;
  v_order_id uuid;
  v_order_number text;
begin
  if p_quantity is null or p_quantity < 1 then
    raise exception 'quantity must be at least 1';
  end if;

  select id, is_active into v_store from stores where slug = p_store_slug;
  if v_store.id is null or not v_store.is_active then
    raise exception 'store % not found', p_store_slug;
  end if;

  select id, price_pesewas, cost_price_pesewas into v_product
    from products
    where id = p_product_id and store_id = v_store.id and status = 'active';
  if v_product.id is null then
    raise exception 'product % not available', p_product_id;
  end if;

  v_order_number := generate_order_number();

  insert into orders (
    store_id, order_number, customer_name, customer_phone, delivery_address, notes,
    status, payment_status, total_pesewas
  ) values (
    v_store.id, v_order_number, p_customer_name, p_customer_phone, p_delivery_address, p_notes,
    'pending', 'unpaid', v_product.price_pesewas * p_quantity
  ) returning id into v_order_id;

  insert into order_items (store_id, order_id, product_id, product_name, quantity, unit_price_pesewas, cost_price_pesewas)
  select v_store.id, v_order_id, v_product.id, p.name, p_quantity, v_product.price_pesewas, v_product.cost_price_pesewas
  from products p where p.id = v_product.id;

  return v_order_number;
end;
$$;

grant execute on function submit_customer_order(text, uuid, integer, text, text, text, text) to anon, authenticated;

-- =====================================================================
-- PUBLIC ORDER TRACKING (orderly.com/track/[order-number]) — no
-- customer account, so a customer's own order is looked up by number
-- rather than enforced via a row-level auth.uid() check.
-- =====================================================================
create function get_order_tracking(p_store_slug text, p_order_number text)
returns table (
  order_number text,
  status order_status,
  payment_status order_payment_status,
  created_at timestamptz,
  shipment_status shipment_status,
  carrier text,
  tracking_number text,
  estimated_delivery date,
  delivered_at timestamptz
)
language sql stable security definer set search_path = public as $$
  select o.order_number, o.status, o.payment_status, o.created_at,
         sh.status, sh.carrier, sh.tracking_number, sh.estimated_delivery, sh.delivered_at
  from orders o
  join stores st on st.id = o.store_id
  left join shipments sh on sh.order_id = o.id
  where st.slug = p_store_slug and o.order_number = p_order_number;
$$;

grant execute on function get_order_tracking(text, text) to anon, authenticated;

-- =====================================================================
-- DB LOGIC: receive_purchase_order / fulfill_order
-- =====================================================================

create function receive_purchase_order(po_id uuid) returns void
language plpgsql security definer set search_path = public as $$
declare
  item record;
  po_store_id uuid;
begin
  select store_id into po_store_id from purchase_orders where id = po_id;
  if po_store_id is null then
    raise exception 'purchase order % not found', po_id;
  end if;

  for item in
    select product_id, quantity from purchase_order_items where purchase_order_id = po_id
  loop
    update products
      set stock_quantity = stock_quantity + item.quantity
      where id = item.product_id;

    insert into stock_movements (store_id, product_id, delta, reason, reference_id)
    values (po_store_id, item.product_id, item.quantity, 'purchase_order', po_id);
  end loop;

  update purchase_orders
    set status = 'received', received_at = now()
    where id = po_id;
end;
$$;

create function fulfill_order(p_order_id uuid) returns void
language plpgsql security definer set search_path = public as $$
declare
  item record;
  ord record;
  v_revenue integer := 0;
  v_cost integer := 0;
  v_profit integer;
  v_commission integer;
  v_net_to_seller integer;
  v_status commission_status;
begin
  select o.id, o.store_id, o.shipping_cost_pesewas, s.commission_rate
    into ord
    from orders o join stores s on s.id = o.store_id
    where o.id = p_order_id;

  if ord.id is null then
    raise exception 'order % not found', p_order_id;
  end if;

  for item in
    select product_id, quantity, unit_price_pesewas, cost_price_pesewas
    from order_items where order_id = p_order_id
  loop
    update products
      set stock_quantity = stock_quantity - item.quantity
      where id = item.product_id;

    insert into stock_movements (store_id, product_id, delta, reason, reference_id)
    values (ord.store_id, item.product_id, -item.quantity, 'sale', p_order_id);

    v_revenue := v_revenue + (item.unit_price_pesewas * item.quantity);
    v_cost := v_cost + (item.cost_price_pesewas * item.quantity);
  end loop;

  v_profit := v_revenue - v_cost - ord.shipping_cost_pesewas;
  v_commission := round(v_profit * ord.commission_rate);
  v_net_to_seller := v_profit - v_commission;

  -- Paystack-routed payments are split at source (already settled); cash/manual
  -- payments leave the commission owed until collected separately.
  select case when exists (
    select 1 from payments
    where order_id = p_order_id and method != 'cash' and status = 'success'
  ) then 'settled' else 'pending' end into v_status;

  update orders set status = 'delivered' where id = p_order_id;

  insert into commissions (store_id, order_id, profit_pesewas, commission_rate, commission_pesewas, net_to_seller_pesewas, status)
  values (ord.store_id, p_order_id, v_profit, ord.commission_rate, v_commission, v_net_to_seller, v_status)
  on conflict (order_id) do update set
    profit_pesewas = excluded.profit_pesewas,
    commission_rate = excluded.commission_rate,
    commission_pesewas = excluded.commission_pesewas,
    net_to_seller_pesewas = excluded.net_to_seller_pesewas,
    status = excluded.status;
end;
$$;

-- =====================================================================
-- ROW LEVEL SECURITY
-- =====================================================================
alter table stores enable row level security;
alter table profiles enable row level security;
alter table store_members enable row level security;
alter table categories enable row level security;
alter table suppliers enable row level security;
alter table products enable row level security;
alter table orders enable row level security;
alter table order_items enable row level security;
alter table purchase_orders enable row level security;
alter table purchase_order_items enable row level security;
alter table shipments enable row level security;
alter table stock_movements enable row level security;
alter table payments enable row level security;
alter table commissions enable row level security;

-- stores: public read of active stores only; any signed-in user can onboard (create) a
-- store they own; owner/admin update; platform admin all
create policy stores_public_read on stores
  for select using (is_active or owner_id = auth.uid() or is_store_member(id) or is_platform_admin());
create policy stores_owner_insert on stores
  for insert with check (owner_id = auth.uid());
create policy stores_staff_write on stores
  for update using (is_store_staff(id) or is_platform_admin());
create policy stores_platform_admin on stores
  for all using (is_platform_admin());

-- profiles: users see/update their own; store owners see their store's members; platform admin all
create policy profiles_self_read on profiles
  for select using (id = auth.uid());
create policy profiles_self_update on profiles
  for update using (id = auth.uid());
create policy profiles_store_owner_read on profiles
  for select using (
    exists (
      select 1 from store_members sm_owner
      join store_members sm_target on sm_target.store_id = sm_owner.store_id
      where sm_owner.user_id = auth.uid() and sm_owner.role = 'owner'
        and sm_target.user_id = profiles.id
    )
  );
create policy profiles_platform_admin on profiles
  for all using (is_platform_admin());

-- store_members: users see their own membership; store owners see/manage their store's members; platform admin all
create policy store_members_self on store_members
  for select using (user_id = auth.uid());
-- Uses the is_store_staff() security-definer helper rather than an inline
-- self-join subquery on store_members — a policy on store_members that
-- queries store_members directly (not through a security-definer function
-- that bypasses RLS internally) causes Postgres to re-evaluate this same
-- policy for the subquery's rows, and so on: infinite recursion.
create policy store_members_owner_read on store_members
  for select using (is_store_staff(store_id));
create policy store_members_owner_write on store_members
  for insert with check (
    -- Bootstrap: the store's owner_id can seat themselves as 'owner' with no
    -- existing members row yet (this is how a seller's very first membership
    -- row gets created during onboarding).
    (
      role = 'owner' and user_id = auth.uid()
      and exists (select 1 from stores where id = store_members.store_id and owner_id = auth.uid())
    )
    or is_store_staff(store_id)
  );
create policy store_members_platform_admin on store_members
  for all using (is_platform_admin());

-- categories: public read; any store member can write
create policy categories_public_read on categories
  for select using (true);
create policy categories_member_write on categories
  for insert with check (is_store_member(store_id));
create policy categories_member_update on categories
  for update using (is_store_member(store_id));
create policy categories_member_delete on categories
  for delete using (is_store_member(store_id));
create policy categories_platform_admin on categories
  for all using (is_platform_admin());

-- products: public read of active products only; any store member can write
create policy products_public_read on products
  for select using (status = 'active' or is_store_member(store_id) or is_platform_admin());
create policy products_member_write on products
  for insert with check (is_store_member(store_id));
create policy products_member_update on products
  for update using (is_store_member(store_id));
create policy products_member_delete on products
  for delete using (is_store_member(store_id));
create policy products_platform_admin on products
  for all using (is_platform_admin());

-- orders, order_items: no public read/write (customers order + track via the
-- submit_customer_order/get_order_tracking security-definer functions above);
-- any store member manages; platform admin reads all
create policy orders_member_all on orders
  for all using (is_store_member(store_id));
create policy orders_platform_admin_read on orders
  for select using (is_platform_admin());

create policy order_items_member_all on order_items
  for all using (is_store_member(store_id));
create policy order_items_platform_admin_read on order_items
  for select using (is_platform_admin());

-- payments, shipments: no public access; any store member manages; platform admin reads all
create policy payments_member_all on payments
  for all using (is_store_member(store_id));
create policy payments_platform_admin_read on payments
  for select using (is_platform_admin());

create policy shipments_member_all on shipments
  for all using (is_store_member(store_id));
create policy shipments_platform_admin_read on shipments
  for select using (is_platform_admin());

-- suppliers, purchase_orders, purchase_order_items, stock_movements: store staff (owner/admin) only, no customer access
create policy suppliers_staff_all on suppliers
  for all using (is_store_staff(store_id));
create policy suppliers_platform_admin_read on suppliers
  for select using (is_platform_admin());

create policy purchase_orders_staff_all on purchase_orders
  for all using (is_store_staff(store_id));
create policy purchase_orders_platform_admin_read on purchase_orders
  for select using (is_platform_admin());

create policy purchase_order_items_staff_all on purchase_order_items
  for all using (is_store_staff(store_id));
create policy purchase_order_items_platform_admin_read on purchase_order_items
  for select using (is_platform_admin());

create policy stock_movements_staff_all on stock_movements
  for all using (is_store_staff(store_id));
create policy stock_movements_platform_admin_read on stock_movements
  for select using (is_platform_admin());

-- commissions: no client write policy at all (server function only, via
-- security definer fulfill_order); store staff (owner/admin) read own; platform admin read/write all
create policy commissions_staff_read on commissions
  for select using (is_store_staff(store_id));
create policy commissions_platform_admin_all on commissions
  for all using (is_platform_admin());
