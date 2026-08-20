import { z } from "zod";

export const purchaseOrderItemSchema = z.object({
  product_id: z.string().uuid(),
  quantity: z.number().int().min(1),
  unit_cost_pesewas: z.number().int().min(0),
});

export const createPurchaseOrderSchema = z.object({
  supplier_id: z.string().uuid({ message: "Supplier is required" }),
  expected_at: z.string().nullable().optional(),
  items: z.array(purchaseOrderItemSchema).min(1, "Add at least one item"),
});

export const updatePurchaseOrderStatusSchema = z.object({
  status: z.enum(["draft", "ordered", "received"]),
});

export type PurchaseOrderItemValues = z.infer<typeof purchaseOrderItemSchema>;
export type CreatePurchaseOrderValues = z.infer<typeof createPurchaseOrderSchema>;
