"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Script from "next/script";
import { Button } from "@orderly/ui/button";
import { toast } from "@orderly/ui/toast";
import { initiatePayment } from "./actions";

declare global {
  interface Window {
    PaystackPop?: {
      resumeTransaction: (accessCode: string) => void;
    };
  }
}

export function PayNowButton({ orderNumber }: { orderNumber: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [scriptReady, setScriptReady] = useState(false);

  async function handlePay() {
    setLoading(true);
    const result = await initiatePayment(orderNumber);
    setLoading(false);

    if (!result.success) {
      toast.error(result.error ?? "Payment could not be started.");
      return;
    }

    // Inline popup needs Paystack's script loaded; fall back to the
    // full-page redirect if it hasn't (or couldn't) finish loading.
    if (scriptReady && window.PaystackPop && result.access_code) {
      window.PaystackPop.resumeTransaction(result.access_code);
      // The webhook marks the order paid asynchronously once Paystack
      // confirms the charge; the tracking page already polls for updates,
      // but nudge it once the popup closes so it doesn't wait a full cycle.
      const poll = setInterval(() => router.refresh(), 3000);
      setTimeout(() => clearInterval(poll), 60_000);
      return;
    }

    if (result.authorization_url) {
      window.location.href = result.authorization_url;
    }
  }

  return (
    <>
      <Script
        src="https://js.paystack.co/v1/inline.js"
        strategy="lazyOnload"
        onReady={() => setScriptReady(true)}
        onError={() => setScriptReady(false)}
      />
      <Button className="w-full" onClick={handlePay} disabled={loading}>
        {loading ? "Starting payment..." : "Pay now"}
      </Button>
    </>
  );
}
