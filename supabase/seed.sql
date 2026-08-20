-- =====================================================================
-- Seed: exactly ONE store, demo categories + products.
-- Run with: supabase db push then psql -f supabase/seed.sql (or via the
-- Supabase SQL editor). Safe to re-run (idempotent via fixed UUIDs).
-- =====================================================================

insert into stores (id, name, slug, description, contact_phone, commission_rate, is_active)
values (
  '7364661e-91da-4896-9361-864dd3274914',
  'Yayra Imports',
  'yayra-imports',
  'Quality electronics and fashion accessories, imported and delivered across campus.',
  '+233200000000',
  0.05,
  true
)
on conflict (id) do nothing;

insert into categories (id, store_id, name, description)
values
  ('11111111-1111-1111-1111-111111111111', '7364661e-91da-4896-9361-864dd3274914', 'Electronics', 'Gadgets and accessories'),
  ('22222222-2222-2222-2222-222222222222', '7364661e-91da-4896-9361-864dd3274914', 'Fashion', 'Bags, clothing and accessories')
on conflict (id) do nothing;

insert into suppliers (id, store_id, name, contact, phone, country, lead_time_days)
values
  ('33333333-3333-3333-3333-333333333333', '7364661e-91da-4896-9361-864dd3274914', 'Guangzhou Trading Co.', 'Wei Zhang', '+8613800000000', 'China', 21)
on conflict (id) do nothing;

insert into products (id, store_id, category_id, supplier_id, name, description, price_pesewas, cost_price_pesewas, stock_quantity, low_stock_threshold, status)
values
  ('44444444-4444-4444-4444-444444444444', '7364661e-91da-4896-9361-864dd3274914', '11111111-1111-1111-1111-111111111111', '33333333-3333-3333-3333-333333333333', 'Wireless Earbuds', 'Bluetooth 5.3 earbuds with charging case', 8000, 3500, 40, 10, 'active'),
  ('55555555-5555-5555-5555-555555555555', '7364661e-91da-4896-9361-864dd3274914', '11111111-1111-1111-1111-111111111111', '33333333-3333-3333-3333-333333333333', 'Phone Case', 'Shockproof clear phone case', 2500, 500, 8, 15, 'active'),
  ('66666666-6666-6666-6666-666666666666', '7364661e-91da-4896-9361-864dd3274914', '22222222-2222-2222-2222-222222222222', null, 'Ankara Tote Bag', 'Handmade Ankara print tote bag', 6000, 2000, 25, 5, 'active')
on conflict (id) do nothing;

-- =====================================================================
-- To link yourself as the store owner:
-- 1. Sign up through the admin app (creates an auth.users + profiles row).
-- 2. Run, substituting your user id (select id from auth.users where email = '...'):
--
--   insert into store_members (store_id, user_id, role)
--   values ('7364661e-91da-4896-9361-864dd3274914', '<your-auth-user-id>', 'owner');
-- =====================================================================
