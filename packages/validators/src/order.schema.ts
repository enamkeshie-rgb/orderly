import { z } from "zod";

export const orderStatusSchema = z.enum([
  "pending", "confirmed", "paid", "in_transit", "arrived", "ready", "delivered", "cancelled", "refunded",
]);

export const paymentStatusSchema = z.enum(["unpaid", "partial", "paid", "refunded"]);

export const orderItemSchema = z.object({
  product_id: z.string().uuid(),
  quantity: z.number().int().min(1),
  unit_price_pesewas: z.number().int().min(0),
  cost_price_pesewas: z.number().int().min(0),
});

/** Seller manually logging an order in the dashboard (§3.2 — can have multiple products). */
export const createOrderSchema = z.object({
  customer_name: z.string().min(1, "Customer name is required"),
  customer_phone: z.string().min(1, "Phone is required"),
  delivery_address: z.string().nullable().optional(),
  notes: z.string().nullable().optional(),
  items: z.array(orderItemSchema).min(1, "Order must have at least one item"),
  shipping_cost_pesewas: z.number().int().min(0).default(0),
  discount_pesewas: z.number().int().min(0).default(0),
});

/** Public storefront order form (§4 — one product per "Order Now" submission, no account). */
export const submitOrderSchema = z.object({
  product_id: z.string().uuid(),
  quantity: z.number().int().min(1),
  customer_name: z.string().min(1, "Name is required"),
  customer_phone: z.string().min(1, "Phone number is required"),
  delivery_address: z.string().nullable().optional(),
  notes: z.string().nullable().optional(),
});

export const recordPaymentSchema = z.object({
  amount_pesewas: z.number().int().min(1),
  method: z.enum(["mobile_money", "card", "bank_transfer", "cash"]),
  paystack_reference: z.string().nullable().optional(),
});

export type CreateOrderValues = z.infer<typeof createOrderSchema>;
export type SubmitOrderValues = z.infer<typeof submitOrderSchema>;
export type RecordPaymentValues = z.infer<typeof recordPaymentSchema>;
export type OrderStatus = z.infer<typeof orderStatusSchema>;
export type PaymentStatus = z.infer<typeof paymentStatusSchema>;
