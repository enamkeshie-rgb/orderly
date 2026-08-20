"use server";

import { createClient } from "@orderly/database/server";
import { initializeTransaction, calculateCommission } from "@orderly/billing";

export interface InitiatePaymentResult {
  success: boolean;
  error?: string;
  authorization_url?: string;
  access_code?: string;
}

export async function initiatePayment(orderNumber: string): Promise<InitiatePaymentResult> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .rpc("get_order_payment_details", { p_order_number: orderNumber })
    .maybeSingle();

  if (error || !data) {
    return { success: false, error: "We couldn't find that order." };
  }
  if (data.status !== "confirmed") {
    return { success: false, error: "This order hasn't been confirmed by the seller yet." };
  }
  if (data.payment_status === "paid") {
    return { success: false, error: "This order has already been paid." };
  }
  if (!data.subaccount_code) {
    return { success: false, error: "This seller hasn't finished setting up payouts yet — try again shortly." };
  }

  const items = (data.items ?? []).map((item) => ({
    unitPricePesewas: item.unit_price_pesewas,
    costPricePesewas: item.cost_price_pesewas,
    quantity: item.quantity,
  }));
  const { commission_pesewas } = calculateCommission(items, data.shipping_cost_pesewas, data.commission_rate);

  // Paystack requires an email even for mobile money — customers don't have
  // accounts/emails in Orderly, so synthesize one from their phone number.
  const pseudoEmail = `${data.customer_phone.replace(/[^0-9]/g, "")}@guest.orderly.app`;

  try {
    const tx = await initializeTransaction({
      email: pseudoEmail,
      amount: data.total_pesewas,
      subaccount: data.subaccount_code,
      transaction_charge: Math.max(0, commission_pesewas),
      channels: ["mobile_money", "card", "bank"],
      callback_url: `${process.env.NEXT_PUBLIC_SITE_URL}/track/${orderNumber}`,
      metadata: { order_number: orderNumber, order_id: data.order_id },
    });
    return { success: true, authorization_url: tx.authorization_url, access_code: tx.access_code };
  } catch (e) {
    return { success: false, error: e instanceof Error ? e.message : "Payment could not be started." };
  }
}
