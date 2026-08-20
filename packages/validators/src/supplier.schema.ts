import { z } from "zod";

export const supplierSchema = z.object({
  name: z.string().min(1, "Supplier name is required"),
  contact: z.string().nullable().optional(),
  email: z.string().email().nullable().optional(),
  phone: z.string().nullable().optional(),
  country: z.string().nullable().optional(),
  address: z.string().nullable().optional(),
  lead_time_days: z.number().int().min(0).nullable().optional(),
});

export type SupplierFormValues = z.infer<typeof supplierSchema>;
