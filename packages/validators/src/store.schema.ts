import { z } from "zod";

export const onboardStoreSchema = z.object({
  name: z.string().min(1, "Store name is required"),
  slug: z
    .string()
    .min(1, "Store URL is required")
    .regex(/^[a-z0-9-]+$/, "Use lowercase letters, numbers and hyphens only"),
  description: z.string().nullable().optional(),
  contact_phone: z.string().nullable().optional(),
  settlement_bank: z.string().min(1, "Bank code is required"),
  account_number: z.string().min(1, "Account number is required"),
});

export type OnboardStoreValues = z.infer<typeof onboardStoreSchema>;

export const linkPayoutSchema = z.object({
  settlement_bank: z.string().min(1, "Bank code is required"),
  account_number: z.string().min(1, "Account number is required"),
});
export type LinkPayoutValues = z.infer<typeof linkPayoutSchema>;

export const updateStoreSettingsSchema = z.object({
  name: z.string().min(1, "Store name is required"),
  description: z.string().nullable().optional(),
  contact_phone: z.string().nullable().optional(),
});
export type UpdateStoreSettingsValues = z.infer<typeof updateStoreSettingsSchema>;
