import { z } from "zod";

export const productStatusSchema = z.enum(["active", "draft", "archived"]);

export const categorySchema = z.object({
  name: z.string().min(1, "Name is required"),
  description: z.string().nullable().optional(),
});

export const productSchema = z.object({
  name: z.string().min(1, "Name is required"),
  description: z.string().nullable().optional(),
  category_id: z.string().uuid().nullable().optional(),
  supplier_id: z.string().uuid().nullable().optional(),
  photo_url: z.string().url().nullable().optional(),
  price_pesewas: z.number().int().min(0),
  cost_price_pesewas: z.number().int().min(0),
  stock_quantity: z.number().int().min(0).default(0),
  low_stock_threshold: z.number().int().min(0).default(5),
  status: productStatusSchema.default("draft"),
});

export type CategoryFormValues = z.infer<typeof categorySchema>;
export type ProductFormValues = z.infer<typeof productSchema>;
export type ProductStatus = z.infer<typeof productStatusSchema>;
