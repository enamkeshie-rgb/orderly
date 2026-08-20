import { getRequestSupabaseClient, getCurrentStoreId } from "@/lib/request-context";
import { ShipmentTable, type ShipmentTableRow } from "@/features/shipments/shipment-table";

export default async function ShipmentsPage() {
  const supabase = await getRequestSupabaseClient();
  const storeId = await getCurrentStoreId();

  const { data } = await supabase
    .from("shipments")
    .select("order_id, status, carrier, tracking_number, estimated_delivery, orders(order_number, customer_name)")
    .eq("store_id", storeId!)
    .order("estimated_delivery", { ascending: true, nullsFirst: false });

  const shipments: ShipmentTableRow[] = (data ?? []).map((s) => ({
    order_id: s.order_id,
    order_number: s.orders?.order_number ?? "—",
    customer_name: s.orders?.customer_name ?? "—",
    status: s.status,
    carrier: s.carrier,
    tracking_number: s.tracking_number,
    estimated_delivery: s.estimated_delivery,
  }));

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-xl font-semibold text-slate-800">Shipments</h1>
        <p className="text-sm text-slate-500">Delivery tracking for every order going out to a customer.</p>
      </div>
      <ShipmentTable shipments={shipments} />
    </div>
  );
}
