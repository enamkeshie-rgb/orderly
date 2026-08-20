"use server";

import { createClient } from "@orderly/database/server";
import { createSubaccount } from "@orderly/billing";
import { onboardStoreSchema, type OnboardStoreValues } from "@orderly/validators";

export interface OnboardResult {
  success: boolean;
  error?: string;
  paystackLinked?: boolean;
}

export async function createStoreAction(values: OnboardStoreValues): Promise<OnboardResult> {
  const parsed = onboardStoreSchema.safeParse(values);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "Invalid form data" };
  }
  const { name, slug, description, contact_phone, settlement_bank, account_number } = parsed.data;

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return { success: false, error: "You must be signed in" };
  }

  const { data: store, error: storeError } = await supabase
    .from("stores")
    .insert({
      name,
      slug,
      description: description ?? null,
      contact_phone: contact_phone ?? null,
      owner_id: user.id,
      trial_started_at: new Date().toISOString(),
    })
    .select("id")
    .single();

  if (storeError) {
    const message =
      storeError.code === "23505" ? "That store URL is already taken — try another." : storeError.message;
    return { success: false, error: message };
  }

  const { error: memberError } = await supabase
    .from("store_members")
    .insert({ store_id: store.id, user_id: user.id, role: "owner" });

  if (memberError) {
    return { success: false, error: memberError.message };
  }

  // Paystack linking is best-effort: a flaky/misconfigured Paystack call
  // shouldn't strand a seller without a dashboard. They can finish linking
  // payouts later in Settings if this fails.
  try {
    const subaccount = await createSubaccount({
      business_name: name,
      settlement_bank,
      account_number,
      percentage_charge: 5,
      primary_contact_email: user.email,
      primary_contact_name: name,
    });

    await supabase
      .from("stores")
      .update({ paystack_subaccount_code: subaccount.subaccount_code, is_active: true })
      .eq("id", store.id);

    return { success: true, paystackLinked: true };
  } catch {
    return { success: true, paystackLinked: false };
  }
}
