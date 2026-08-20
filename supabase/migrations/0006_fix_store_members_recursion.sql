-- =====================================================================
-- Fix "infinite recursion detected in policy for relation store_members".
-- The original policies queried store_members directly from inside a
-- policy defined ON store_members — Postgres re-evaluates that same policy
-- for the subquery's candidate rows, and so on, forever. is_store_staff()
-- is a security-definer function, so calling it instead bypasses RLS
-- internally rather than re-triggering it.
-- =====================================================================
drop policy if exists store_members_owner_read on store_members;
create policy store_members_owner_read on store_members
  for select using (is_store_staff(store_id));

drop policy if exists store_members_owner_write on store_members;
create policy store_members_owner_write on store_members
  for insert with check (
    (
      role = 'owner' and user_id = auth.uid()
      and exists (select 1 from stores where id = store_members.store_id and owner_id = auth.uid())
    )
    or is_store_staff(store_id)
  );
