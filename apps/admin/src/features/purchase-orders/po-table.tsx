import Link from "next/link";
import { ClipboardList } from "lucide-react";
import { Badge } from "@orderly/ui/badge";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@orderly/ui/table";
import { pesewasToGhs } from "@orderly/billing";

const STATUS_VARIANT = {
  draft: "secondary",
  ordered: "warning",
  received: "success",
} as const;

export interface PurchaseOrderRow {
  id: string;
  status: "draft" | "ordered" | "received";
  expected_at: string | null;
  received_at: string | null;
  created_at: string;
  supplier_name: string;
  total_pesewas: number;
  item_count: number;
}

export function PurchaseOrderTable({ purchaseOrders }: { purchaseOrders: PurchaseOrderRow[] }) {
  if (purchaseOrders.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-slate-200 py-16 text-center">
        <ClipboardList className="text-slate-300" size={32} />
        <p className="text-sm font-medium text-slate-600">No purchase orders yet</p>
        <p className="text-sm text-slate-400">Order stock from a supplier to restock your products.</p>
      </div>
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Supplier</TableHead>
          <TableHead>Items</TableHead>
          <TableHead>Total</TableHead>
          <TableHead>Expected</TableHead>
          <TableHead>Status</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {purchaseOrders.map((po) => (
          <TableRow key={po.id} className="cursor-pointer">
            <TableCell className="font-medium text-slate-800">
              <Link href={`/purchase-orders/${po.id}`} className="block">
                {po.supplier_name}
              </Link>
            </TableCell>
            <TableCell>{po.item_count}</TableCell>
            <TableCell>GH₵{pesewasToGhs(po.total_pesewas)}</TableCell>
            <TableCell>{po.expected_at ? new Date(po.expected_at).toLocaleDateString() : "—"}</TableCell>
            <TableCell>
              <Badge variant={STATUS_VARIANT[po.status]}>{po.status}</Badge>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
