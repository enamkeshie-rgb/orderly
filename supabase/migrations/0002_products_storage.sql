-- =====================================================================
-- Product photo storage + atomic manual stock adjustments (Phase 3).
-- =====================================================================

-- =========================
-- STORAGE: product photos
-- Public bucket (storefront catalogue needs public image URLs); writes are
-- scoped by folder-per-store (product-photos/{store_id}/...) so only that
-- store's members can upload/replace/delete their own photos.
-- =========================
insert into storage.buckets (id, name, public)
values ('product-photos', 'product-photos', true)
on conflict (id) do nothing;

create policy product_photos_public_read on storage.objects
  for select using (bucket_id = 'product-photos');

create policy product_photos_member_insert on storage.objects
  for insert with check (
    bucket_id = 'product-photos' and is_store_member((storage.foldername(name))[1]::uuid)
  );

create policy product_photos_member_update on storage.objects
  for update using (
    bucket_id = 'product-photos' and is_store_member((storage.foldername(name))[1]::uuid)
  );

create policy product_photos_member_delete on storage.objects
  for delete using (
    bucket_id = 'product-photos' and is_store_member((storage.foldername(name))[1]::uuid)
  );

-- =====================================================================
-- Manual stock adjustment (§3.3 — restock, damaged, correction), kept
-- atomic with its stock_movements audit row like receive_purchase_order
-- and fulfill_order.
-- =====================================================================
create function adjust_stock_manual(p_product_id uuid, p_delta integer, p_reason text) returns void
language plpgsql security definer set search_path = public as $$
declare
  v_store_id uuid;
begin
  select store_id into v_store_id from products where id = p_product_id;
  if v_store_id is null then
    raise exception 'product % not found', p_product_id;
  end if;

  if not is_store_staff(v_store_id) then
    raise exception 'not authorized to adjust stock for this store';
  end if;

  update products set stock_quantity = stock_quantity + p_delta where id = p_product_id;

  insert into stock_movements (store_id, product_id, delta, reason, created_by)
  values (v_store_id, p_product_id, p_delta, coalesce(p_reason, 'adjustment'), auth.uid());
end;
$$;

grant execute on function adjust_stock_manual(uuid, integer, text) to authenticated;
