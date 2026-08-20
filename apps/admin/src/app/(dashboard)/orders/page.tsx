import Link from "next/link";
import { Plus } from "lucide-react";
import { getRequestSupabaseClient, getCurrentStoreId } from "@/lib/request-context";
import { buttonVariants } from "@orderly/ui/button";
import { cn } from "@orderly/ui/lib/utils";
import { OrderTable } from "@/features/orders/order-table";
import { OrderFilters } from "@/features/orders/order-filters";
import { RealtimeOrdersListener } from "@/features/orders/realtime-orders-listener";

interface OrdersPageProps {
  searchParams: Promise<{ status?: string; payment_status?: string; from?: string; to?: string }>;
}

export default async function OrdersPage({ searchParams }: OrdersPageProps) {
  const params = await searchParams;
  const supabase = await getRequestSupabaseClient();
  const storeId = await getCurrentStoreId();

  let query = supabase
    .from("orders")
    .select("id, order_number, customer_name, customer_phone, status, payment_status, total_pesewas, created_at")
    .eq("store_id", storeId!)
    .order("created_at", { ascending: false });

  if (params.status) {
    query = query.eq(
      "status",
      params.status as "pending" | "confirmed" | "paid" | "in_transit" | "arrived" | "ready" | "delivered" | "cancelled" | "refunded"
    );
  }
  if (params.payment_status) {
    query = query.eq("payment_status", params.payment_status as "unpaid" | "partial" | "paid" | "refunded");
  }
  if (params.from) query = query.gte("created_at", params.from);
  if (params.to) query = query.lte("created_at", `${params.to}T23:59:59`);

  const { data: orders } = await query;

  return (
    <div className="p-6">
      <RealtimeOrdersListener />
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-slate-800">Orders</h1>
          <p className="text-sm text-slate-500">Log and track customer orders from WhatsApp, phone, or your social media sales.</p>
        </div>
        <Link href="/orders/new" className={cn(buttonVariants())}>
          <Plus size={16} />
          Log order
        </Link>
      </div>
      <OrderFilters />
      <OrderTable orders={orders ?? []} />
    </div>
  );
}
