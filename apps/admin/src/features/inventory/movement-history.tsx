import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@orderly/ui/table";

export interface MovementRow {
  id: string;
  delta: number;
  reason: string;
  created_at: string;
  product_name: string;
}

export function MovementHistory({ movements }: { movements: MovementRow[] }) {
  if (movements.length === 0) {
    return <p className="text-sm text-slate-400">No stock movements logged yet.</p>;
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Product</TableHead>
          <TableHead>Change</TableHead>
          <TableHead>Reason</TableHead>
          <TableHead>Date</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {movements.map((movement) => (
          <TableRow key={movement.id}>
            <TableCell className="font-medium text-slate-800">{movement.product_name}</TableCell>
            <TableCell className={movement.delta >= 0 ? "text-emerald-600" : "text-red-600"}>
              {movement.delta >= 0 ? `+${movement.delta}` : movement.delta}
            </TableCell>
            <TableCell className="capitalize">{movement.reason.replace(/_/g, " ")}</TableCell>
            <TableCell>{new Date(movement.created_at).toLocaleString()}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
