import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "./types";

type Client = SupabaseClient<Database>;

/**
 * Admin app: resolves the logged-in user's store from store_members. One
 * store per user for the MVP.
 *
 * This file stays environment-agnostic (takes a client rather than
 * constructing one), since it's re-exported from the general barrel that
 * both client and server code import — so request-level memoization
 * (dedeuping the auth.getUser() round-trip across a page's layout + page +
 * any actions) lives in the admin app itself, see lib/request-context.ts.
 */
export async function getStoreIdForMember(supabase: Client): Promise<string | null> {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data } = await supabase
    .from("store_members")
    .select("store_id")
    .eq("user_id", user.id)
    .limit(1)
    .maybeSingle();

  return data?.store_id ?? null;
}

export interface ResolvedStore {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  logo_url: string | null;
  contact_phone: string | null;
  commission_rate: number;
  is_active: boolean;
}

/**
 * Storefront: resolves a store from its URL slug, e.g. orderly.com/store/yayra-imports.
 * With one store today this always resolves to that single store; the
 * mechanism is already multi-tenant.
 */
export async function resolveStoreBySlug(supabase: Client, slug: string): Promise<ResolvedStore | null> {
  const { data } = await supabase
    .from("stores")
    .select("id, name, slug, description, logo_url, contact_phone, commission_rate, is_active")
    .eq("slug", slug)
    .eq("is_active", true)
    .maybeSingle();

  return data ?? null;
}
