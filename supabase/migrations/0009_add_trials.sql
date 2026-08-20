-- 0009_add_trials.sql
-- Add trial support: record when a store's 2-week free trial starts,
-- and return a commission_rate of 0 while the trial is active.

alter table stores add column if not exists trial_started_at timestamptz;

-- Replace get_order_payment_details to consider trial period when returning commission_rate
create or replace function get_order_payment_details(p_order_number text)
returns table (
  order_id uuid,
  store_slug text,
  subaccount_code text,
  commission_rate numeric,
  status order_status,
  payment_status order_payment_status,
  total_pesewas integer,
  shipping_cost_pesewas integer,
  customer_phone text,
  items jsonb
)
language sql stable security definer set search_path = public as $$
  select o.id, s.slug, s.paystack_subaccount_code,
         case when s.trial_started_at is not null and now() < s.trial_started_at + interval '14 days' then 0 else s.commission_rate end,
         o.status, o.payment_status, o.total_pesewas, o.shipping_cost_pesewas, o.customer_phone,
         (
           select jsonb_agg(jsonb_build_object(
             'unit_price_pesewas', oi.unit_price_pesewas,
             'cost_price_pesewas', oi.cost_price_pesewas,
             'quantity', oi.quantity
           ))
           from order_items oi where oi.order_id = o.id
         )
  from orders o
  join stores s on s.id = o.store_id
  where o.order_number = p_order_number;
$$;

grant execute on function get_order_payment_details(text) to anon, authenticated;

-- Replace fulfill_order to consider trial window when computing commission
create or replace function fulfill_order(p_order_id uuid) returns void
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
  v_commission_rate numeric;
begin
  select o.id, o.store_id, o.shipping_cost_pesewas, s.commission_rate, s.trial_started_at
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

  -- If the store is in its 14-day trial window, commission_rate is 0
  if ord.trial_started_at is not null and now() < ord.trial_started_at + interval '14 days' then
    v_commission_rate := 0;
  else
    v_commission_rate := ord.commission_rate;
  end if;

  v_commission := round(v_profit * v_commission_rate);
  v_net_to_seller := v_profit - v_commission;

  select case when exists (
    select 1 from payments
    where order_id = p_order_id and method != 'cash' and status = 'success'
  ) then 'settled' else 'pending' end into v_status;

  update orders set status = 'delivered' where id = p_order_id;

  insert into commissions (store_id, order_id, profit_pesewas, commission_rate, commission_pesewas, net_to_seller_pesewas, status)
  values (ord.store_id, p_order_id, v_profit, v_commission_rate, v_commission, v_net_to_seller, v_status)
  on conflict (order_id) do update set
    profit_pesewas = excluded.profit_pesewas,
    commission_rate = excluded.commission_rate,
    commission_pesewas = excluded.commission_pesewas,
    net_to_seller_pesewas = excluded.net_to_seller_pesewas,
    status = excluded.status;
end;
$$;
