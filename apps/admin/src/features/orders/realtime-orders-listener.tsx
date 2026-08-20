"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

/**
 * Polls rather than holding open a Supabase Realtime WebSocket. A
 * postgres_changes subscription that keeps failing/reconnecting on a flaky
 * connection is worse than no live updates at all — it can bog down the
 * whole tab. Polling degrades gracefully instead.
 */
const POLL_INTERVAL_MS = 15_000;

export function RealtimeOrdersListener() {
  const router = useRouter();

  useEffect(() => {
    const interval = setInterval(() => router.refresh(), POLL_INTERVAL_MS);
    return () => clearInterval(interval);
  }, [router]);

  return null;
}
