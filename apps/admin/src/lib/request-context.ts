import { cache } from "react";
import { createClient } from "@orderly/database/server";
import { getStoreIdForMember as resolveStoreIdForMember } from "@orderly/database/store-context";

/**
 * Every dashboard page (plus the layout, plus any Server Action on that
 * page) was independently calling createClient() + getStoreIdForMember(),
 * each one a fresh auth.getUser() network round-trip — several times per
 * single page load. Besides the redundant latency, a flaky connection on
 * any one of those calls silently returns null rather than erroring (a
 * query filtered by a null store_id just comes back empty), which is what
 * made orders intermittently "disappear" after a fresh login.
 *
 * React's cache() memoizes per-request, but only when called with the same
 * argument reference — so the client itself has to be cached too, not just
 * the store-id lookup, otherwise every caller's own fresh createClient()
 * instance would still miss the cache.
 */
export const getRequestSupabaseClient = cache(async () => createClient());

export const getCurrentStoreId = cache(async () => {
  const supabase = await getRequestSupabaseClient();
  return resolveStoreIdForMember(supabase);
});

export const getCurrentUserIsPlatformAdmin = cache(async () => {
  const supabase = await getRequestSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return false;

  const { data } = await supabase
    .from("profiles")
    .select("is_platform_admin")
    .eq("id", user.id)
    .single();

  return !!data?.is_platform_admin;
});
