import { TrendingUp, DollarSign, Percent, Package, ShoppingBag } from "lucide-react";
import { getRequestSupabaseClient, getCurrentStoreId } from "@/lib/request-context";
import { pesewasToGhs } from "@orderly/billing";
import { Card, CardContent, CardHeader, CardTitle } from "@orderly/ui/card";
import { DateRangeFilter } from "@/features/reports/date-range-filter";
import { RevenueChart } from "@/features/reports/revenue-chart";

interface ReportsPageProps {
  searchParams: Promise<{ from?: string; to?: string }>;
}

function toIsoDate(date: Date) {
  return date.toISOString().slice(0, 10);
}

export default async function ReportsPage({ searchParams }: ReportsPageProps) {
  const params = await searchParams;
  const now = new Date();
  const defaultTo = toIsoDate(now);
  const defaultFrom = toIsoDate(new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000));
  const from = params.from ?? defaultFrom;
  const to = params.to ?? defaultTo;

  const supabase = await getRequestSupabaseClient();
  const storeId = await getCurrentStoreId();

  const [{ data: summaryRows }, { data: dailyRevenue }, { data: topProducts }, { data: byCategory }, { data: stockRows }] =
    await Promise.all([
      supabase.rpc("get_sales_summary", { p_store_id: storeId!, p_from: from, p_to: to }),
      supabase.rpc("get_daily_revenue", { p_store_id: storeId!, p_from: from, p_to: to }),
      supabase.rpc("get_top_products", { p_store_id: storeId!, p_from: from, p_to: to, p_limit: 5 }),
      supabase.rpc("get_sales_by_category", { p_store_id: storeId!, p_from: from, p_to: to }),
      supabase.from("products").select("cost_price_pesewas, stock_quantity").eq("store_id", storeId!).neq("status", "archived"),
    ]);

  const summary = summaryRows?.[0] ?? {
    order_count: 0,
    total_revenue_pesewas: 0,
    total_cost_pesewas: 0,
    net_profit_pesewas: 0,
    commission_pesewas: 0,
  };

  const stockValuePesewas = (stockRows ?? []).reduce(
    (sum, row) => sum + row.cost_price_pesewas * row.stock_quantity,
    0
  );

  const kpis = [
    {
      label: "Revenue",
      value: `GH₵${pesewasToGhs(summary.total_revenue_pesewas)}`,
      icon: TrendingUp,
      color: "text-indigo-600 bg-indigo-50",
    },
    {
      label: "Net profit",
      value: `GH₵${pesewasToGhs(summary.net_profit_pesewas)}`,
      icon: DollarSign,
      color: "text-emerald-600 bg-emerald-50",
    },
    {
      label: "Commission paid",
      value: `GH₵${pesewasToGhs(summary.commission_pesewas)}`,
      icon: Percent,
      color: "text-amber-600 bg-amber-50",
    },
    {
      label: "Delivered orders",
      value: String(summary.order_count),
      icon: ShoppingBag,
      color: "text-blue-600 bg-blue-50",
    },
    {
      label: "Stock value on hand",
      value: `GH₵${pesewasToGhs(stockValuePesewas)}`,
      icon: Package,
      color: "text-slate-600 bg-slate-100",
    },
  ];

  return (
    <div className="flex flex-col gap-6 p-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold text-slate-800">Reports</h1>
          <p className="text-sm text-slate-500">Simple sales summaries, profit tracking, and product insights for your business.</p>
        </div>
        <DateRangeFilter from={from} to={to} />
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        {kpis.map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4">
            <div className={`${color} rounded-lg p-2.5`}>
              <Icon size={18} />
            </div>
            <div>
              <p className="text-xs text-slate-500">{label}</p>
              <p className="text-lg font-bold text-slate-800">{value}</p>
            </div>
          </div>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Revenue by day</CardTitle>
        </CardHeader>
        <CardContent>
          <RevenueChart data={dailyRevenue ?? []} />
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Top products</CardTitle>
          </CardHeader>
          <CardContent>
            {(topProducts ?? []).length === 0 ? (
              <p className="text-sm text-slate-400">No delivered orders in this range yet.</p>
            ) : (
              <ul className="flex flex-col gap-3">
                {topProducts!.map((product) => (
                  <li key={product.product_name} className="flex items-center justify-between text-sm">
                    <div>
                      <p className="font-medium text-slate-800">{product.product_name}</p>
                      <p className="text-xs text-slate-500">{product.total_quantity} sold</p>
                    </div>
                    <span className="font-medium text-slate-700">GH₵{pesewasToGhs(product.total_revenue_pesewas)}</span>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Sales by category</CardTitle>
          </CardHeader>
          <CardContent>
            {(byCategory ?? []).length === 0 ? (
              <p className="text-sm text-slate-400">No delivered orders in this range yet.</p>
            ) : (
              <ul className="flex flex-col gap-3">
                {byCategory!.map((category) => (
                  <li key={category.category_name} className="flex items-center justify-between text-sm">
                    <p className="font-medium text-slate-800">{category.category_name}</p>
                    <span className="font-medium text-slate-700">GH₵{pesewasToGhs(category.total_revenue_pesewas)}</span>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
