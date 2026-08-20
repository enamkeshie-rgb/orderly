import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@orderly/ui/table";
import { pesewasToGhs } from "@orderly/billing";
import { RecordPaymentButton } from "./record-payment-button";

export interface PaymentRow {
  id: string;
  amount_pesewas: number;
  method: string;
  status: string;
  paid_at: string | null;
  created_at: string;
}

export function PaymentsList({ orderId, payments }: { orderId: string; payments: PaymentRow[] }) {
  if (payments.length === 0) {
    return (
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-400">No payments recorded yet.</p>
        <RecordPaymentButton orderId={orderId} />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="text-right">Amount</TableHead>
            <TableHead>Method</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Date</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {payments.map((payment) => (
            <TableRow key={payment.id}>
              <TableCell className="text-right font-medium text-slate-800">
                GH₵{pesewasToGhs(payment.amount_pesewas)}
              </TableCell>
              <TableCell className="capitalize">{payment.method.replace(/_/g, " ")}</TableCell>
              <TableCell className="capitalize">{payment.status}</TableCell>
              <TableCell>{new Date(payment.paid_at ?? payment.created_at).toLocaleString()}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <div className="flex justify-end">
        <RecordPaymentButton orderId={orderId} />
      </div>
    </div>
  );
}
