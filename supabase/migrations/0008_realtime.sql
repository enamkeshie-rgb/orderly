-- =====================================================================
-- Enable Realtime for the admin order list. Supabase does not stream
-- changes for a table until it's added to the supabase_realtime
-- publication. (The customer tracking page can't safely use Realtime here
-- since anon has no RLS-granted read on orders — see
-- realtime-tracking-listener.tsx for why it polls instead.)
-- =====================================================================
alter publication supabase_realtime add table orders;
alter table orders replica identity full;
