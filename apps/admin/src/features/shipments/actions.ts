"use server";

import { revalidatePath } from "next/cache";
import { getRequestSupabaseClient, getCurrentStoreId } from "@/lib/request-context";

export interface ActionResult {
  success: boolean;
  error?: string;
}

export type ShipmentStatus = "preparing" | "shipped" | "in_transit" | "out_for_delivery" | "delivered";

export interface ShipmentFormValues {
  status: ShipmentStatus;
  carrier?: string | null;
  tracking_number?: string | null;
  estimated_delivery?: string | null;
}

export async function upsertShipment(orderId: string, values: ShipmentFormValues): Promise<ActionResult> {
  const supabase = await getRequestSupabaseClient();
  const storeId = await getCurrentStoreId();
  if (!storeId) return { success: false, error: "No store found for this account" };

  const { data: existing } = await supabase
    .from("shipments")
    .select("delivered_at")
    .eq("order_id", orderId)
    .maybeSingle();

  const deliveredAt =
    values.status === "delivered" ? (existing?.delivered_at ?? new Date().toISOString()) : null;

  const { error } = await supabase.from("shipments").upsert(
    {
      store_id: storeId,
      order_id: orderId,
      status: values.status,
      carrier: values.carrier || null,
      tracking_number: values.tracking_number || null,
      estimated_delivery: values.estimated_delivery || null,
      delivered_at: deliveredAt,
    },
    { onConflict: "order_id" }
  );

  if (error) return { success: false, error: error.message };

  revalidatePath(`/orders/${orderId}`);
  revalidatePath("/shipments");
  return { success: true };
}
