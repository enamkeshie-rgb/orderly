"use server";

import { createClient } from "@orderly/database/server";
import { submitOrderSchema, type SubmitOrderValues } from "@orderly/validators";

export interface SubmitOrderResult {
  success: boolean;
  error?: string;
  orderNumber?: string;
}

export async function submitOrder(storeSlug: string, values: SubmitOrderValues): Promise<SubmitOrderResult> {
  const parsed = submitOrderSchema.safeParse(values);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "Invalid form data" };
  }

  const supabase = await createClient();
  const { data: orderNumber, error } = await supabase.rpc("submit_customer_order", {
    p_store_slug: storeSlug,
    p_product_id: parsed.data.product_id,
    p_quantity: parsed.data.quantity,
    p_customer_name: parsed.data.customer_name,
    p_customer_phone: parsed.data.customer_phone,
    p_delivery_address: parsed.data.delivery_address ?? null,
    p_notes: parsed.data.notes ?? null,
  });

  if (error || !orderNumber) {
    return { success: false, error: error?.message ?? "Couldn't submit order — please try again." };
  }

  return { success: true, orderNumber };
}
