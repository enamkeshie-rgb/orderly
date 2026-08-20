"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@orderly/database/server";
import { getRequestSupabaseClient, getCurrentStoreId } from "@/lib/request-context";
import { createPurchaseOrderSchema, type CreatePurchaseOrderValues } from "@orderly/validators";

export interface ActionResult {
  success: boolean;
  error?: string;
}

export async function createPurchaseOrder(values: CreatePurchaseOrderValues): Promise<ActionResult> {
  const parsed = createPurchaseOrderSchema.safeParse(values);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "Invalid form data" };
  }

  const supabase = await getRequestSupabaseClient();
  const storeId = await getCurrentStoreId();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!storeId || !user) return { success: false, error: "No store found for this account" };

  const { data: po, error: poError } = await supabase
    .from("purchase_orders")
    .insert({
      store_id: storeId,
      supplier_id: parsed.data.supplier_id,
      expected_at: parsed.data.expected_at || null,
      created_by: user.id,
    })
    .select("id")
    .single();

  if (poError || !po) return { success: false, error: poError?.message ?? "Couldn't create purchase order" };

  const { error: itemsError } = await supabase.from("purchase_order_items").insert(
    parsed.data.items.map((item) => ({
      store_id: storeId,
      purchase_order_id: po.id,
      product_id: item.product_id,
      quantity: item.quantity,
      unit_cost_pesewas: item.unit_cost_pesewas,
    }))
  );

  if (itemsError) return { success: false, error: itemsError.message };

  revalidatePath("/purchase-orders");
  redirect(`/purchase-orders/${po.id}`);
}

export async function markPurchaseOrderOrdered(id: string): Promise<ActionResult> {
  const supabase = await createClient();
  const { error } = await supabase.from("purchase_orders").update({ status: "ordered" }).eq("id", id);
  if (error) return { success: false, error: error.message };

  revalidatePath(`/purchase-orders/${id}`);
  revalidatePath("/purchase-orders");
  return { success: true };
}

export async function receivePurchaseOrder(id: string): Promise<ActionResult> {
  const supabase = await createClient();
  const { error } = await supabase.rpc("receive_purchase_order", { po_id: id });
  if (error) return { success: false, error: error.message };

  revalidatePath(`/purchase-orders/${id}`);
  revalidatePath("/purchase-orders");
  revalidatePath("/inventory");
  revalidatePath("/products");
  return { success: true };
}
