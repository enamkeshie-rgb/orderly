import Link from "next/link";
import { Plus } from "lucide-react";
import { getRequestSupabaseClient, getCurrentStoreId } from "@/lib/request-context";
import { buttonVariants } from "@orderly/ui/button";
import { cn } from "@orderly/ui/lib/utils";
import { PurchaseOrderTable, type PurchaseOrderRow } from "@/features/purchase-orders/po-table";
import { PurchaseOrderFilters } from "@/features/purchase-orders/po-filters";

interface PurchaseOrdersPageProps {
  searchParams: Promise<{ status?: string }>;
}

export default async function PurchaseOrdersPage({ searchParams }: PurchaseOrdersPageProps) {
  const params = await searchParams;
  const supabase = await getRequestSupabaseClient();
  const storeId = await getCurrentStoreId();

  let query = supabase
    .from("purchase_orders")
    .select("id, status, expected_at, received_at, created_at, suppliers(name), purchase_order_items(quantity, unit_cost_pesewas)")
    .eq("store_id", storeId!)
    .order("created_at", { ascending: false });

  if (params.status) query = query.eq("status", params.status as "draft" | "ordered" | "received");

  const { data } = await query;

  const purchaseOrders: PurchaseOrderRow[] = (data ?? []).map((po) => {
    const items = po.purchase_order_items ?? [];
    return {
      id: po.id,
      status: po.status,
      expected_at: po.expected_at,
      received_at: po.received_at,
      created_at: po.created_at,
      supplier_name: po.suppliers?.name ?? "Unknown supplier",
      total_pesewas: items.reduce((sum, item) => sum + item.quantity * item.unit_cost_pesewas, 0),
      item_count: items.length,
    };
  });

  return (
    <div className="p-6">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-slate-800">Purchase orders</h1>
          <p className="text-sm text-slate-500">Stock ordered from suppliers, and its arrival status.</p>
        </div>
        <Link href="/purchase-orders/new" className={cn(buttonVariants())}>
          <Plus size={16} />
          New purchase order
        </Link>
      </div>
      <PurchaseOrderFilters />
      <PurchaseOrderTable purchaseOrders={purchaseOrders} />
    </div>
  );
}
