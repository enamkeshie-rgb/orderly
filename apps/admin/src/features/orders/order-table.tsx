import Link from "next/link";
import { ShoppingCart } from "lucide-react";
import { Badge } from "@orderly/ui/badge";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@orderly/ui/table";
import { pesewasToGhs } from "@orderly/billing";

const STATUS_VARIANT = {
  pending: "secondary",
  confirmed: "default",
  paid: "success",
  in_transit: "warning",
  arrived: "warning",
  ready: "warning",
  delivered: "success",
  cancelled: "destructive",
  refunded: "outline",
} as const;

const PAYMENT_VARIANT = {
  unpaid: "destructive",
  partial: "warning",
  paid: "success",
  refunded: "outline",
} as const;

export interface OrderRow {
  id: string;
  order_number: string;
  customer_name: string;
  customer_phone: string;
  status: keyof typeof STATUS_VARIANT;
  payment_status: keyof typeof PAYMENT_VARIANT;
  total_pesewas: number;
  created_at: string;
}

export function OrderTable({ orders }: { orders: OrderRow[] }) {
  if (orders.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-slate-200 py-16 text-center">
        <ShoppingCart className="text-slate-300" size={32} />
        <p className="text-sm font-medium text-slate-600">No orders found</p>
        <p className="text-sm text-slate-400">Orders you log or receive from your catalogue will show up here.</p>
      </div>
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Order</TableHead>
          <TableHead>Customer</TableHead>
          <TableHead>Total</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Payment</TableHead>
          <TableHead>Date</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {orders.map((order) => (
          <TableRow key={order.id}>
            <TableCell className="font-medium text-slate-800">
              <Link href={`/orders/${order.id}`} className="block">
                {order.order_number}
              </Link>
            </TableCell>
            <TableCell>
              <div>{order.customer_name}</div>
              <div className="text-xs text-slate-400">{order.customer_phone}</div>
            </TableCell>
            <TableCell>GH₵{pesewasToGhs(order.total_pesewas)}</TableCell>
            <TableCell>
              <Badge variant={STATUS_VARIANT[order.status]}>{order.status.replace(/_/g, " ")}</Badge>
            </TableCell>
            <TableCell>
              <Badge variant={PAYMENT_VARIANT[order.payment_status]}>{order.payment_status}</Badge>
            </TableCell>
            <TableCell>{new Date(order.created_at).toLocaleDateString()}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
