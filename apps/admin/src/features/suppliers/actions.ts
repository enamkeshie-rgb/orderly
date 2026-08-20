"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@orderly/database/server";
import { getRequestSupabaseClient, getCurrentStoreId } from "@/lib/request-context";
import { supplierSchema, type SupplierFormValues } from "@orderly/validators";

export interface ActionResult {
  success: boolean;
  error?: string;
}

export async function createSupplier(values: SupplierFormValues): Promise<ActionResult> {
  const parsed = supplierSchema.safeParse(values);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "Invalid form data" };
  }

  const supabase = await getRequestSupabaseClient();
  const storeId = await getCurrentStoreId();
  if (!storeId) return { success: false, error: "No store found for this account" };

  const { error } = await supabase.from("suppliers").insert({ ...parsed.data, store_id: storeId });
  if (error) return { success: false, error: error.message };

  revalidatePath("/suppliers");
  return { success: true };
}

export async function updateSupplier(id: string, values: SupplierFormValues): Promise<ActionResult> {
  const parsed = supplierSchema.safeParse(values);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "Invalid form data" };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("suppliers").update(parsed.data).eq("id", id);
  if (error) return { success: false, error: error.message };

  revalidatePath("/suppliers");
  return { success: true };
}

export async function deleteSupplier(id: string): Promise<ActionResult> {
  const supabase = await createClient();
  const { error } = await supabase.from("suppliers").delete().eq("id", id);
  if (error) return { success: false, error: error.message };

  revalidatePath("/suppliers");
  return { success: true };
}
