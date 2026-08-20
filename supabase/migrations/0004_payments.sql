-- =====================================================================
-- Prevent duplicate payment rows on webhook redelivery. NULL is allowed to
-- repeat (Postgres treats NULLs as distinct for uniqueness), so cash/manual
-- payments with no paystack_reference are unaffected.
-- =====================================================================
alter table payments add constraint payments_paystack_reference_key unique (paystack_reference);

-- =====================================================================
-- Everything a Server Action needs to price and initiate a Paystack
-- transaction for an order, without exposing cost_price to the browser
-- (this is called server-side only; the action forwards just the
-- resulting authorization_url to the client). security definer because
-- the customer has no auth session to hang RLS off of, same as
-- submit_customer_order / get_order_tracking.
-- =====================================================================
create function get_order_payment_details(p_order_number text)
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
  select o.id, s.slug, s.paystack_subaccount_code, s.commission_rate,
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

-- =====================================================================
-- Marks an order paid after a Paystack webhook confirms charge.success.
-- NOT granted to anon/authenticated — only the service-role client may call
-- this, and only from the webhook route after verifying the Paystack
-- signature. Idempotent: a redelivered webhook for an already-paid order,
-- or a payments row with a paystack_reference we've already recorded, is a
-- silent no-op rather than double-booking anything.
-- =====================================================================
create function mark_order_paid(
  p_order_number text,
  p_amount_pesewas integer,
  p_method payment_method,
  p_paystack_reference text,
  p_paid_at timestamptz
) returns void
language plpgsql security definer set search_path = public as $$
declare
  v_order_id uuid;
  v_store_id uuid;
  v_payment_status order_payment_status;
begin
  select o.id, o.store_id, o.payment_status
    into v_order_id, v_store_id, v_payment_status
    from orders o
    where o.order_number = p_order_number
    for update;

  if v_order_id is null then
    raise exception 'order % not found', p_order_number;
  end if;

  if v_payment_status = 'paid' then
    return;
  end if;

  insert into payments (store_id, order_id, amount_pesewas, method, status, paystack_reference, paid_at)
  values (v_store_id, v_order_id, p_amount_pesewas, p_method, 'success', p_paystack_reference, p_paid_at)
  on conflict (paystack_reference) do nothing;

  update orders
    set payment_status = 'paid',
        status = case when status in ('pending', 'confirmed') then 'paid' else status end
    where id = v_order_id;
end;
$$;

grant execute on function mark_order_paid(text, integer, payment_method, text, timestamptz) to service_role;
