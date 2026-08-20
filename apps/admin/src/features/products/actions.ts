"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@orderly/database/server";
import { getRequestSupabaseClient, getCurrentStoreId } from "@/lib/request-context";
import { productSchema, categorySchema, type ProductFormValues } from "@orderly/validators";

export interface ActionResult {
  success: boolean;
  error?: string;
}

export async function createProduct(values: ProductFormValues): Promise<ActionResult> {
  const parsed = productSchema.safeParse(values);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "Invalid form data" };
  }

  const supabase = await getRequestSupabaseClient();
  const storeId = await getCurrentStoreId();
  if (!storeId) return { success: false, error: "No store found for this account" };

  const { error } = await supabase.from("products").insert({ ...parsed.data, store_id: storeId });
  if (error) return { success: false, error: error.message };

  revalidatePath("/products");
  revalidatePath("/inventory");
  return { success: true };
}

export async function updateProduct(id: string, values: ProductFormValues): Promise<ActionResult> {
  const parsed = productSchema.safeParse(values);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "Invalid form data" };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("products").update(parsed.data).eq("id", id);
  if (error) return { success: false, error: error.message };

  revalidatePath("/products");
  revalidatePath("/inventory");
  return { success: true };
}

/** Products are archived rather than hard-deleted — stock_movements audit rows reference them. */
export async function archiveProduct(id: string): Promise<ActionResult> {
  const supabase = await createClient();
  const { error } = await supabase.from("products").update({ status: "archived" }).eq("id", id);
  if (error) return { success: false, error: error.message };

  revalidatePath("/products");
  return { success: true };
}

export interface CreateCategoryResult extends ActionResult {
  category?: { id: string; name: string };
}

export async function createCategory(name: string): Promise<CreateCategoryResult> {
  const parsed = categorySchema.pick({ name: true }).safeParse({ name });
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "Invalid category name" };
  }

  const supabase = await getRequestSupabaseClient();
  const storeId = await getCurrentStoreId();
  if (!storeId) return { success: false, error: "No store found for this account" };

  const { data, error } = await supabase
    .from("categories")
    .insert({ name: parsed.data.name, store_id: storeId })
    .select("id, name")
    .single();

  if (error) return { success: false, error: error.message };

  revalidatePath("/products");
  return { success: true, category: data };
}
