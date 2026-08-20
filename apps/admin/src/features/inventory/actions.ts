"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@orderly/database/server";

export interface ActionResult {
  success: boolean;
  error?: string;
}

const ADJUSTMENT_REASONS = ["restock", "damaged", "correction"] as const;
export type AdjustmentReason = (typeof ADJUSTMENT_REASONS)[number];

export async function adjustStock(productId: string, delta: number, reason: AdjustmentReason): Promise<ActionResult> {
  if (!Number.isInteger(delta) || delta === 0) {
    return { success: false, error: "Enter a non-zero whole number" };
  }
  if (!ADJUSTMENT_REASONS.includes(reason)) {
    return { success: false, error: "Invalid reason" };
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("adjust_stock_manual", {
    p_product_id: productId,
    p_delta: delta,
    p_reason: reason,
  });
  if (error) return { success: false, error: error.message };

  revalidatePath("/inventory");
  revalidatePath("/products");
  return { success: true };
}
