import { getRequestSupabaseClient, getCurrentStoreId } from "@/lib/request-context";
import { OrderForm } from "@/features/orders/order-form";

export default async function NewOrderPage() {
  const supabase = await getRequestSupabaseClient();
  const storeId = await getCurrentStoreId();

  const { data: products } = await supabase
    .from("products")
    .select("id, name, price_pesewas")
    .eq("store_id", storeId!)
    .eq("status", "active")
    .order("name");

  return (
    <div className="mx-auto max-w-3xl p-6">
      <div className="mb-6">
        <h1 className="text-xl font-semibold text-slate-800">Log a new order</h1>
        <p className="text-sm text-slate-500">Record an order taken by phone, WhatsApp, or in person.</p>
      </div>
      <OrderForm products={products ?? []} />
    </div>
  );
}
