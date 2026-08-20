"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@orderly/database/server";
import { getRequestSupabaseClient, getCurrentStoreId } from "@/lib/request-context";
import {
  createOrderSchema,
  recordPaymentSchema,
  type CreateOrderValues,
  type RecordPaymentValues,
  type OrderStatus,
} from "@orderly/validators";

export interface ActionResult {
  success: boolean;
  error?: string;
}

export async function createOrder(values: CreateOrderValues): Promise<ActionResult> {
  const parsed = createOrderSchema.safeParse(values);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "Invalid form data" };
  }

  const supabase = await getRequestSupabaseClient();
  const storeId = await getCurrentStoreId();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!storeId || !user) return { success: false, error: "No store found for this account" };

  // cost_price_pesewas drives profit/commission math, so it's re-read from the
  // product record here rather than trusted from the client.
  const productIds = parsed.data.items.map((item) => item.product_id);
  const { data: products, error: productsError } = await supabase
    .from("products")
    .select("id, name, cost_price_pesewas")
    .eq("store_id", storeId)
    .in("id", productIds);

  if (productsError) return { success: false, error: productsError.message };
  const productById = new Map((products ?? []).map((p) => [p.id, p]));

  const subtotal = parsed.data.items.reduce((sum, item) => sum + item.unit_price_pesewas * item.quantity, 0);
  const totalPesewas = subtotal + parsed.data.shipping_cost_pesewas - parsed.data.discount_pesewas;

  const { data: orderNumber, error: orderNumberError } = await supabase.rpc("generate_order_number");
  if (orderNumberError || !orderNumber) {
    return { success: false, error: orderNumberError?.message ?? "Couldn't generate order number" };
  }

  const { data: order, error: orderError } = await supabase
    .from("orders")
    .insert({
      store_id: storeId,
      order_number: orderNumber,
      customer_name: parsed.data.customer_name,
      customer_phone: parsed.data.customer_phone,
      delivery_address: parsed.data.delivery_address ?? null,
      notes: parsed.data.notes ?? null,
      total_pesewas: totalPesewas,
      shipping_cost_pesewas: parsed.data.shipping_cost_pesewas,
      discount_pesewas: parsed.data.discount_pesewas,
      created_by: user.id,
    })
    .select("id")
    .single();

  if (orderError || !order) return { success: false, error: orderError?.message ?? "Couldn't create order" };

  const { error: itemsError } = await supabase.from("order_items").insert(
    parsed.data.items.map((item) => {
      const product = productById.get(item.product_id);
      return {
        store_id: storeId,
        order_id: order.id,
        product_id: item.product_id,
        product_name: product?.name ?? "Unknown product",
        quantity: item.quantity,
        unit_price_pesewas: item.unit_price_pesewas,
        cost_price_pesewas: product?.cost_price_pesewas ?? 0,
      };
    })
  );

  if (itemsError) return { success: false, error: itemsError.message };

  revalidatePath("/orders");
  redirect(`/orders/${order.id}`);
}

export async function updateOrderStatus(id: string, status: Exclude<OrderStatus, "delivered">): Promise<ActionResult> {
  const supabase = await createClient();
  const { error } = await supabase.from("orders").update({ status }).eq("id", id);
  if (error) return { success: false, error: error.message };

  revalidatePath(`/orders/${id}`);
  revalidatePath("/orders");
  return { success: true };
}

export async function markOrderDelivered(id: string): Promise<ActionResult> {
  const supabase = await createClient();
  const { error } = await supabase.rpc("fulfill_order", { p_order_id: id });
  if (error) return { success: false, error: error.message };

  revalidatePath(`/orders/${id}`);
  revalidatePath("/orders");
  revalidatePath("/inventory");
  revalidatePath("/products");
  return { success: true };
}

export async function recordPayment(orderId: string, values: RecordPaymentValues): Promise<ActionResult> {
  const parsed = recordPaymentSchema.safeParse(values);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "Invalid form data" };
  }

  const supabase = await getRequestSupabaseClient();
  const storeId = await getCurrentStoreId();
  if (!storeId) return { success: false, error: "No store found for this account" };

  const { data: order, error: orderError } = await supabase
    .from("orders")
    .select("total_pesewas")
    .eq("id", orderId)
    .single();
  if (orderError || !order) return { success: false, error: orderError?.message ?? "Order not found" };

  const { error: paymentError } = await supabase.from("payments").insert({
    store_id: storeId,
    order_id: orderId,
    amount_pesewas: parsed.data.amount_pesewas,
    method: parsed.data.method,
    status: "success",
    paystack_reference: parsed.data.paystack_reference ?? null,
    paid_at: new Date().toISOString(),
  });
  if (paymentError) return { success: false, error: paymentError.message };

  const { data: payments } = await supabase
    .from("payments")
    .select("amount_pesewas")
    .eq("order_id", orderId)
    .eq("status", "success");

  const totalPaid = (payments ?? []).reduce((sum, p) => sum + p.amount_pesewas, 0);
  const paymentStatus = totalPaid >= order.total_pesewas ? "paid" : totalPaid > 0 ? "partial" : "unpaid";

  const { error: updateError } = await supabase.from("orders").update({ payment_status: paymentStatus }).eq("id", orderId);
  if (updateError) return { success: false, error: updateError.message };

  revalidatePath(`/orders/${orderId}`);
  revalidatePath("/orders");
  return { success: true };
}
