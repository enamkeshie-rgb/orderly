import Link from "next/link";
import { Truck } from "lucide-react";
import { Badge } from "@orderly/ui/badge";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@orderly/ui/table";

const STATUS_VARIANT = {
  preparing: "secondary",
  shipped: "warning",
  in_transit: "warning",
  out_for_delivery: "warning",
  delivered: "success",
} as const;

export interface ShipmentTableRow {
  order_id: string;
  order_number: string;
  customer_name: string;
  status: keyof typeof STATUS_VARIANT;
  carrier: string | null;
  tracking_number: string | null;
  estimated_delivery: string | null;
}

export function ShipmentTable({ shipments }: { shipments: ShipmentTableRow[] }) {
  if (shipments.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-slate-200 py-16 text-center">
        <Truck className="text-slate-300" size={32} />
        <p className="text-sm font-medium text-slate-600">No shipments yet</p>
        <p className="text-sm text-slate-400">Attach a shipment from an order to start tracking delivery.</p>
      </div>
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Order</TableHead>
          <TableHead>Customer</TableHead>
          <TableHead>Carrier</TableHead>
          <TableHead>Tracking</TableHead>
          <TableHead>Estimated delivery</TableHead>
          <TableHead>Status</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {shipments.map((shipment) => (
          <TableRow key={shipment.order_id}>
            <TableCell className="font-medium text-slate-800">
              <Link href={`/orders/${shipment.order_id}`} className="block">
                {shipment.order_number}
              </Link>
            </TableCell>
            <TableCell>{shipment.customer_name}</TableCell>
            <TableCell>{shipment.carrier ?? "—"}</TableCell>
            <TableCell>{shipment.tracking_number ?? "—"}</TableCell>
            <TableCell>
              {shipment.estimated_delivery ? new Date(shipment.estimated_delivery).toLocaleDateString() : "—"}
            </TableCell>
            <TableCell>
              <Badge variant={STATUS_VARIANT[shipment.status]}>{shipment.status.replace(/_/g, " ")}</Badge>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
