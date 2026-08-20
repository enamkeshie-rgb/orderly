import { NextResponse, type NextRequest } from "next/server";
import { verifyPaystackWebhook } from "@orderly/billing";
import { createServiceClient } from "@orderly/database/service";
import type { Database } from "@orderly/database/types";

type PaymentMethod = Database["public"]["Enums"]["payment_method"];

// Paystack's `channel` values don't match our payment_method enum 1:1
// (e.g. it reports "bank" for what we store as "bank_transfer").
function toPaymentMethod(channel: string): PaymentMethod {
  if (channel === "mobile_money") return "mobile_money";
  if (channel === "card") return "card";
  return "bank_transfer";
}

export async function POST(request: NextRequest) {
  const rawBody = await request.text();
  const signature = request.headers.get("x-paystack-signature");

  if (!signature || !verifyPaystackWebhook(rawBody, signature)) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
  }

  const event = JSON.parse(rawBody);

  if (event.event !== "charge.success") {
    return NextResponse.json({ received: true });
  }

  const orderNumber: string | undefined = event.data?.metadata?.order_number;
  if (!orderNumber) {
    return NextResponse.json({ error: "Missing order_number in metadata" }, { status: 400 });
  }

  const supabase = createServiceClient();
  const { error } = await supabase.rpc("mark_order_paid", {
    p_order_number: orderNumber,
    p_amount_pesewas: event.data.amount,
    p_method: toPaymentMethod(event.data.channel),
    p_paystack_reference: event.data.reference,
    p_paid_at: event.data.paid_at ?? new Date().toISOString(),
  });

  if (error) {
    // Non-2xx tells Paystack to retry — appropriate for a transient DB error.
    console.error("mark_order_paid failed", orderNumber, error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ received: true });
}
