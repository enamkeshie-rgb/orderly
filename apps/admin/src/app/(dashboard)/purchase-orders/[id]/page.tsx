import { notFound } from "next/navigation";
import { createClient } from "@orderly/database/server";
import { Badge } from "@orderly/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@orderly/ui/card";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@orderly/ui/table";
import { pesewasToGhs } from "@orderly/billing";
import { PurchaseOrderStatusActions } from "@/features/purchase-orders/status-actions";

const STATUS_VARIANT = {
  draft: "secondary",
  ordered: "warning",
  received: "success",
} as const;

interface PurchaseOrderDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function PurchaseOrderDetailPage({ params }: PurchaseOrderDetailPageProps) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: po } = await supabase
    .from("purchase_orders")
    .select(
      "id, status, expected_at, received_at, created_at, suppliers(name, lead_time_days), purchase_order_items(quantity, unit_cost_pesewas, products(name))"
    )
    .eq("id", id)
    .maybeSingle();

  if (!po) notFound();

  const supplier = po.suppliers;
  const items = po.purchase_order_items ?? [];
  const total = items.reduce((sum, item) => sum + item.quantity * item.unit_cost_pesewas, 0);

  return (
    <div className="mx-auto max-w-3xl p-6">
      <div className="mb-6 flex items-start justify-between">
        <div>
          <h1 className="text-xl font-semibold text-slate-800">{supplier?.name ?? "Unknown supplier"}</h1>
          <p className="text-sm text-slate-500">Created {new Date(po.created_at).toLocaleDateString()}</p>
        </div>
        <Badge variant={STATUS_VARIANT[po.status]}>{po.status}</Badge>
      </div>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Arrival</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-slate-500">Expected date</p>
            <p className="font-medium text-slate-800">
              {po.expected_at ? new Date(po.expected_at).toLocaleDateString() : "Not set"}
            </p>
            {supplier?.lead_time_days != null && (
              <p className="mt-1 text-xs text-slate-400">Typical lead time: {supplier.lead_time_days} days</p>
            )}
          </div>
          <div>
            <p className="text-slate-500">Received date</p>
            <p className="font-medium text-slate-800">
              {po.received_at ? new Date(po.received_at).toLocaleDateString() : "Not yet received"}
            </p>
          </div>
        </CardContent>
      </Card>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Line items</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Product</TableHead>
                <TableHead>Qty</TableHead>
                <TableHead>Unit cost</TableHead>
                <TableHead>Subtotal</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((item, index) => (
                <TableRow key={index}>
                  <TableCell className="font-medium text-slate-800">{item.products?.name ?? "Unknown product"}</TableCell>
                  <TableCell>{item.quantity}</TableCell>
                  <TableCell>GH₵{pesewasToGhs(item.unit_cost_pesewas)}</TableCell>
                  <TableCell>GH₵{pesewasToGhs(item.quantity * item.unit_cost_pesewas)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <div className="mt-4 flex justify-end border-t border-slate-100 pt-4 text-sm font-medium text-slate-700">
            Total: GH₵{pesewasToGhs(total)}
          </div>
        </CardContent>
      </Card>

      <PurchaseOrderStatusActions id={po.id} status={po.status} />
    </div>
  );
}
