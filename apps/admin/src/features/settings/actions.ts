"use server";

import { revalidatePath } from "next/cache";
import { getRequestSupabaseClient, getCurrentStoreId } from "@/lib/request-context";
import { createSubaccount } from "@orderly/billing";
import {
  linkPayoutSchema,
  updateStoreSettingsSchema,
  type LinkPayoutValues,
  type UpdateStoreSettingsValues,
} from "@orderly/validators";

export interface ActionResult {
  success: boolean;
  error?: string;
}

export async function linkPayoutAccount(values: LinkPayoutValues): Promise<ActionResult> {
  const parsed = linkPayoutSchema.safeParse(values);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "Invalid form data" };
  }

  const supabase = await getRequestSupabaseClient();
  const storeId = await getCurrentStoreId();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!storeId || !user) return { success: false, error: "No store found for this account" };

  const { data: store, error: storeError } = await supabase
    .from("stores")
    .select("name")
    .eq("id", storeId)
    .single();
  if (storeError || !store) return { success: false, error: storeError?.message ?? "Store not found" };

  try {
    const subaccount = await createSubaccount({
      business_name: store.name,
      settlement_bank: parsed.data.settlement_bank,
      account_number: parsed.data.account_number,
      percentage_charge: 5,
      primary_contact_email: user.email,
      primary_contact_name: store.name,
    });

    const { error: updateError } = await supabase
      .from("stores")
      .update({ paystack_subaccount_code: subaccount.subaccount_code, is_active: true })
      .eq("id", storeId);

    if (updateError) return { success: false, error: updateError.message };
  } catch (e) {
    return { success: false, error: e instanceof Error ? e.message : "Couldn't link payout account with Paystack" };
  }

  revalidatePath("/settings");
  return { success: true };
}

export async function updateStoreSettings(values: UpdateStoreSettingsValues): Promise<ActionResult> {
  const parsed = updateStoreSettingsSchema.safeParse(values);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "Invalid form data" };
  }

  const supabase = await getRequestSupabaseClient();
  const storeId = await getCurrentStoreId();
  if (!storeId) return { success: false, error: "No store found for this account" };

  const { error } = await supabase
    .from("stores")
    .update({
      name: parsed.data.name,
      description: parsed.data.description ?? null,
      contact_phone: parsed.data.contact_phone ?? null,
    })
    .eq("id", storeId);

  if (error) return { success: false, error: error.message };

  revalidatePath("/settings");
  return { success: true };
}
