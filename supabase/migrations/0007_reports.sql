-- =====================================================================
-- Reporting aggregations. Scoped to DELIVERED orders only, matching how
-- profit/commission are only realized at delivery (fulfill_order()) per
-- the guide's model — an order isn't "sold" for reporting purposes until
-- stock has actually left and the commissions row exists.
--
-- Not security definer: these run as the calling (authenticated) user, so
-- the existing RLS policies on orders/order_items/commissions/products
-- (staff-only read, scoped to store membership) apply naturally. Passing
-- an arbitrary p_store_id can't leak another store's data — RLS still
-- gates every row by the caller's actual store_members membership.
-- =====================================================================

create function get_sales_summary(p_store_id uuid, p_from date, p_to date)
returns table (
  order_count bigint,
  total_revenue_pesewas bigint,
  total_cost_pesewas bigint,
  net_profit_pesewas bigint,
  commission_pesewas bigint
)
language sql stable as $$
  select
    count(distinct o.id),
    coalesce(sum(oi.unit_price_pesewas * oi.quantity), 0),
    coalesce(sum(oi.cost_price_pesewas * oi.quantity), 0),
    coalesce(sum(oi.unit_price_pesewas * oi.quantity), 0) - coalesce(sum(oi.cost_price_pesewas * oi.quantity), 0),
    coalesce((
      select sum(c.commission_pesewas) from commissions c
      where c.store_id = p_store_id and c.created_at::date between p_from and p_to
    ), 0)
  from orders o
  join order_items oi on oi.order_id = o.id
  where o.store_id = p_store_id
    and o.status = 'delivered'
    and o.created_at::date between p_from and p_to;
$$;

create function get_daily_revenue(p_store_id uuid, p_from date, p_to date)
returns table (
  day date,
  revenue_pesewas bigint
)
language sql stable as $$
  select o.created_at::date as day, sum(oi.unit_price_pesewas * oi.quantity)
  from orders o
  join order_items oi on oi.order_id = o.id
  where o.store_id = p_store_id
    and o.status = 'delivered'
    and o.created_at::date between p_from and p_to
  group by o.created_at::date
  order by o.created_at::date;
$$;

create function get_top_products(p_store_id uuid, p_from date, p_to date, p_limit int default 5)
returns table (
  product_name text,
  total_quantity bigint,
  total_revenue_pesewas bigint
)
language sql stable as $$
  select oi.product_name, sum(oi.quantity), sum(oi.unit_price_pesewas * oi.quantity)
  from orders o
  join order_items oi on oi.order_id = o.id
  where o.store_id = p_store_id
    and o.status = 'delivered'
    and o.created_at::date between p_from and p_to
  group by oi.product_name
  order by sum(oi.quantity) desc
  limit p_limit;
$$;

create function get_sales_by_category(p_store_id uuid, p_from date, p_to date)
returns table (
  category_name text,
  total_revenue_pesewas bigint
)
language sql stable as $$
  select coalesce(c.name, 'Uncategorized'), sum(oi.unit_price_pesewas * oi.quantity)
  from orders o
  join order_items oi on oi.order_id = o.id
  left join products p on p.id = oi.product_id
  left join categories c on c.id = p.category_id
  where o.store_id = p_store_id
    and o.status = 'delivered'
    and o.created_at::date between p_from and p_to
  group by c.name
  order by sum(oi.unit_price_pesewas * oi.quantity) desc;
$$;

grant execute on function get_sales_summary(uuid, date, date) to authenticated;
grant execute on function get_daily_revenue(uuid, date, date) to authenticated;
grant execute on function get_top_products(uuid, date, date, int) to authenticated;
grant execute on function get_sales_by_category(uuid, date, date) to authenticated;
