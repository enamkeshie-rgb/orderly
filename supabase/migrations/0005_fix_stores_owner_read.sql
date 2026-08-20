-- =====================================================================
-- A store's owner must be able to read it immediately after creating it —
-- before it's active and before their store_members row exists (that's
-- created in a second, separate insert during onboarding). Without this,
-- `insert into stores(...).select()` fails: the INSERT's WITH CHECK passes,
-- but Postgres also requires the newly-inserted row to satisfy a SELECT
-- policy for the RETURNING clause PostgREST generates for .select().
-- =====================================================================
drop policy if exists stores_public_read on stores;
create policy stores_public_read on stores
  for select using (is_active or owner_id = auth.uid() or is_store_member(id) or is_platform_admin());
