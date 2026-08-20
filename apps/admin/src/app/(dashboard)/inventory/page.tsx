import { getRequestSupabaseClient, getCurrentStoreId } from "@/lib/request-context";
import { StockTable } from "@/features/inventory/stock-table";
import { MovementHistory, type MovementRow } from "@/features/inventory/movement-history";

export default async function InventoryPage() {
  const supabase = await getRequestSupabaseClient();
  const storeId = await getCurrentStoreId();

  const [{ data: products }, { data: movements }] = await Promise.all([
    supabase
      .from("products")
      .select("id, name, stock_quantity, low_stock_threshold, status, supplier_id")
      .eq("store_id", storeId!)
      .neq("status", "archived")
      .order("stock_quantity", { ascending: true }),
    supabase
      .from("stock_movements")
      .select("id, delta, reason, created_at, products(name)")
      .eq("store_id", storeId!)
      .order("created_at", { ascending: false })
      .limit(50),
  ]);

  const movementRows: MovementRow[] = (movements ?? []).map((m) => ({
    id: m.id,
    delta: m.delta,
    reason: m.reason,
    created_at: m.created_at,
    product_name: m.products?.name ?? "Unknown product",
  }));

  return (
    <div className="flex flex-col gap-8 p-6">
      <div>
        <h1 className="text-xl font-semibold text-slate-800">Inventory</h1>
        <p className="text-sm text-slate-500">Monitor stock levels, restocking activity, and low-stock alerts for your products.</p>
      </div>

      <StockTable products={products ?? []} />

      <div>
        <h2 className="mb-3 text-sm font-semibold text-slate-700">Recent stock movements</h2>
        <MovementHistory movements={movementRows} />
      </div>
    </div>
  );
}
