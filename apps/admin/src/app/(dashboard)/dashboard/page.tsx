import { getRequestSupabaseClient, getCurrentStoreId } from "@/lib/request-context";
import { Package, ShoppingCart, Users, AlertTriangle, DollarSign } from "lucide-react";
import { pesewasToGhs } from "@orderly/billing";

export default async function DashboardPage() {
  const supabase = await getRequestSupabaseClient();
  const store_id = await getCurrentStoreId();
  const now = new Date();
  const from = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
  const to = now.toISOString().slice(0, 10);

  const [
    { count: orders },
    { count: unpaidOrders },
    { data: summaryRows },
    { data: customerPhones },
    { count: lowStock },
  ] = await Promise.all([
    supabase.from("products").select("*", { count: "exact", head: true }).eq("store_id", store_id!),
    supabase.from("orders").select("*", { count: "exact", head: true }).eq("store_id", store_id!),
    supabase
      .from("orders")
      .select("*", { count: "exact", head: true })
      .eq("store_id", store_id!)
      .eq("payment_status", "unpaid"),
    supabase.rpc("get_sales_summary", { p_store_id: store_id!, p_from: from, p_to: to }),
    supabase.from("orders").select("customer_phone").eq("store_id", store_id!),
    supabase
      .from("products")
      .select("*", { count: "exact", head: true })
      .eq("store_id", store_id!)
      .filter("stock_quantity", "lte", "low_stock_threshold"),
  ]);

  const customers = new Set((customerPhones ?? []).map((row) => row.customer_phone)).size;
  const summary = (summaryRows ?? [])[0] ?? { net_profit_pesewas: 0 };
  const netProfit = pesewasToGhs(summary.net_profit_pesewas ?? 0);

  const stats = [
    { label: "Orders", value: orders ?? 0, icon: ShoppingCart, color: "text-emerald-600 bg-emerald-50" },
    { label: "Unpaid orders", value: unpaidOrders ?? 0, icon: AlertTriangle, color: "text-amber-600 bg-amber-50" },
    { label: "Net profit", value: `GH₵${netProfit.toFixed(2)}`, icon: DollarSign, color: "text-emerald-600 bg-emerald-50" },
    { label: "Customers", value: customers ?? 0, icon: Users, color: "text-blue-600 bg-blue-50" },
    { label: "Low stock alerts", value: lowStock ?? 0, icon: AlertTriangle, color: "text-amber-600 bg-amber-50" },
  ];

  return (
    <div className="p-6">
      <h1 className="mb-2 text-xl font-semibold text-slate-800">Dashboard</h1>
      <p className="mb-6 text-sm text-slate-500">
        Track your orders, payments, inventory, and profit in one place for your student business.
      </p>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        {stats.map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-5">
            <div className={`${color} rounded-lg p-3`}>
              <Icon size={20} />
            </div>
            <div>
              <p className="text-sm text-slate-500">{label}</p>
              <p className="text-2xl font-bold text-slate-800">{value}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
