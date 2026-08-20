-- =====================================================================
-- One shipment per order ("attach a shipment to an order" is 1:1), needed
-- for clean upsert semantics from the admin shipment form.
-- =====================================================================
alter table shipments add constraint shipments_order_id_key unique (order_id);

-- =====================================================================
-- Simplify public order tracking to a bare order_number lookup, matching
-- the guide's orderly.com/track/[order-number] URL (no store slug in the
-- path). order_number is generated from a single global sequence, so it
-- is unique in practice even though the DB constraint is scoped per store.
-- =====================================================================
drop function if exists get_order_tracking(text, text);

create function get_order_tracking(p_order_number text)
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
  left join shipments sh on sh.order_id = o.id
  where o.order_number = p_order_number;
$$;

grant execute on function get_order_tracking(text) to anon, authenticated;
