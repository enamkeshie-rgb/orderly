import { getRequestSupabaseClient, getCurrentStoreId } from "@/lib/request-context";
import { PurchaseOrderForm } from "@/features/purchase-orders/po-form";

interface NewPurchaseOrderPageProps {
  searchParams: Promise<{ supplier_id?: string; product_id?: string; quantity?: string }>;
}

export default async function NewPurchaseOrderPage({ searchParams }: NewPurchaseOrderPageProps) {
  const params = await searchParams;
  const supabase = await getRequestSupabaseClient();
  const storeId = await getCurrentStoreId();

  const [{ data: suppliers }, { data: products }] = await Promise.all([
    supabase.from("suppliers").select("id, name").eq("store_id", storeId!).order("name"),
    supabase
      .from("products")
      .select("id, name, cost_price_pesewas")
      .eq("store_id", storeId!)
      .neq("status", "archived")
      .order("name"),
  ]);

  return (
    <div className="mx-auto max-w-3xl p-6">
      <div className="mb-6">
        <h1 className="text-xl font-semibold text-slate-800">New purchase order</h1>
        <p className="text-sm text-slate-500">Order stock from a supplier and track its arrival.</p>
      </div>
      <PurchaseOrderForm
        suppliers={suppliers ?? []}
        products={products ?? []}
        defaultSupplierId={params.supplier_id}
        defaultProductId={params.product_id}
        defaultQuantity={params.quantity ? Number(params.quantity) : undefined}
      />
    </div>
  );
}
