"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

/**
 * Customers have no auth session (anon role), and orders/shipments RLS
 * deliberately doesn't grant anon direct table reads — that's the whole
 * reason get_order_tracking() exists as a security-definer RPC. Supabase's
 * postgres_changes stream respects those same RLS policies, so a true
 * Realtime subscription here would just silently receive nothing. Polling
 * is the safe equivalent without weakening RLS for a nice-to-have.
 */
const POLL_INTERVAL_MS = 20_000;

export function RealtimeTrackingListener() {
  const router = useRouter();

  useEffect(() => {
    const interval = setInterval(() => router.refresh(), POLL_INTERVAL_MS);
    return () => clearInterval(interval);
  }, [router]);

  return null;
}
