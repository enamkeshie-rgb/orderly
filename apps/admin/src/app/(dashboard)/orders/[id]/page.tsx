import { notFound } from "next/navigation";
import { createClient } from "@orderly/database/server";
import { Badge } from "@orderly/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@orderly/ui/card";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@orderly/ui/table";
import { pesewasToGhs } from "@orderly/billing";
import { OrderStatusActions } from "@/features/orders/order-status-actions";
import { RealtimeOrdersListener } from "@/features/orders/realtime-orders-listener";
import { PaymentsList } from "@/features/orders/payments-list";
import { ShipmentCard } from "@/features/shipments/shipment-card";

interface OrderDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function OrderDetailPage({ params }: OrderDetailPageProps) {
  const { id } = await params;
  const supabase = await createClient();

  const [{ data: order }, { data: payments }, { data: shipment }] = await Promise.all([
    supabase
      .from("orders")
      .select(
        "id, order_number, customer_name, customer_phone, delivery_address, notes, status, payment_status, total_pesewas, shipping_cost_pesewas, discount_pesewas, created_at, order_items(product_name, quantity, unit_price_pesewas, cost_price_pesewas)"
      )
      .eq("id", id)
      .maybeSingle(),
    supabase
      .from("payments")
      .select("id, amount_pesewas, method, status, paid_at, created_at")
      .eq("order_id", id)
      .order("created_at", { ascending: false }),
    supabase.from("shipments").select("status, carrier, tracking_number, estimated_delivery").eq("order_id", id).maybeSingle(),
  ]);

  if (!order) notFound();

  const items = order.order_items ?? [];
  const profit =
    items.reduce((sum, item) => sum + (item.unit_price_pesewas - item.cost_price_pesewas) * item.quantity, 0) -
    order.shipping_cost_pesewas;

  return (
    <div className="mx-auto max-w-3xl p-6">
      <RealtimeOrdersListener />
      <div className="mb-6 flex items-start justify-between">
        <div>
          <h1 className="text-xl font-semibold text-slate-800">{order.order_number}</h1>
          <p className="text-sm text-slate-500">Placed {new Date(order.created_at).toLocaleString()}</p>
        </div>
        <div className="flex gap-2">
          <Badge variant="secondary">{order.status.replace(/_/g, " ")}</Badge>
          <Badge variant="outline">{order.payment_status}</Badge>
        </div>
      </div>

      <div className="mb-6">
        <OrderStatusActions id={order.id} status={order.status} />
      </div>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Customer</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-slate-500">Name</p>
            <p className="font-medium text-slate-800">{order.customer_name}</p>
          </div>
          <div>
            <p className="text-slate-500">Phone</p>
            <p className="font-medium text-slate-800">{order.customer_phone}</p>
          </div>
          <div className="col-span-2">
            <p className="text-slate-500">Delivery address</p>
            <p className="font-medium text-slate-800">{order.delivery_address ?? "—"}</p>
          </div>
          {order.notes && (
            <div className="col-span-2">
              <p className="text-slate-500">Notes</p>
              <p className="font-medium text-slate-800">{order.notes}</p>
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Items</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Product</TableHead>
                <TableHead className="text-right">Qty</TableHead>
                <TableHead className="text-right">Price</TableHead>
                <TableHead className="text-right">Subtotal</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((item, index) => (
                <TableRow key={index}>
                  <TableCell className="font-medium text-slate-800">{item.product_name}</TableCell>
                  <TableCell className="text-right">{item.quantity}</TableCell>
                  <TableCell className="text-right">GH₵{pesewasToGhs(item.unit_price_pesewas)}</TableCell>
                  <TableCell className="text-right">GH₵{pesewasToGhs(item.unit_price_pesewas * item.quantity)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <div className="mt-4 flex flex-col items-end gap-1 border-t border-slate-100 pt-4 text-sm">
            <div className="text-slate-500">Shipping: GH₵{pesewasToGhs(order.shipping_cost_pesewas)}</div>
            <div className="text-slate-500">Discount: GH₵{pesewasToGhs(order.discount_pesewas)}</div>
            <div className="font-medium text-slate-800">Total: GH₵{pesewasToGhs(order.total_pesewas)}</div>
            <div className="font-medium text-emerald-600">Profit: GH₵{pesewasToGhs(profit)}</div>
          </div>
        </CardContent>
      </Card>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Payments</CardTitle>
        </CardHeader>
        <CardContent>
          <PaymentsList orderId={order.id} payments={payments ?? []} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Shipment</CardTitle>
        </CardHeader>
        <CardContent>
          <ShipmentCard orderId={order.id} shipment={shipment ?? null} />
        </CardContent>
      </Card>
    </div>
  );
}
