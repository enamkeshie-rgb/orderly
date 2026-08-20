"use client";

import { useState } from "react";
import { MoreHorizontal, Truck } from "lucide-react";
import { Button } from "@orderly/ui/button";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@orderly/ui/table";
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from "@orderly/ui/dropdown";
import { toast } from "@orderly/ui/toast";
import { SupplierFormDialog, type SupplierRow } from "./supplier-form-dialog";
import { deleteSupplier } from "./actions";

export function SupplierTable({ suppliers }: { suppliers: SupplierRow[] }) {
  const [editing, setEditing] = useState<SupplierRow | null>(null);

  async function onDelete(supplier: SupplierRow) {
    if (!confirm(`Remove ${supplier.name}? This can't be undone.`)) return;
    const result = await deleteSupplier(supplier.id);
    if (!result.success) {
      toast.error(result.error ?? "Couldn't delete supplier");
      return;
    }
    toast.success("Supplier removed");
  }

  if (suppliers.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-slate-200 py-16 text-center">
        <Truck className="text-slate-300" size={32} />
        <p className="text-sm font-medium text-slate-600">No suppliers yet</p>
        <p className="text-sm text-slate-400">Add who you buy stock from to start logging purchase orders.</p>
      </div>
    );
  }

  return (
    <>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Contact</TableHead>
            <TableHead>Phone</TableHead>
            <TableHead>Country</TableHead>
            <TableHead>Lead time</TableHead>
            <TableHead className="w-10" />
          </TableRow>
        </TableHeader>
        <TableBody>
          {suppliers.map((supplier) => (
            <TableRow key={supplier.id}>
              <TableCell className="font-medium text-slate-800">{supplier.name}</TableCell>
              <TableCell>{supplier.contact ?? "—"}</TableCell>
              <TableCell>{supplier.phone ?? "—"}</TableCell>
              <TableCell>{supplier.country ?? "—"}</TableCell>
              <TableCell>{supplier.lead_time_days != null ? `${supplier.lead_time_days} days` : "—"}</TableCell>
              <TableCell>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon">
                      <MoreHorizontal size={16} />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => setEditing(supplier)}>Edit</DropdownMenuItem>
                    <DropdownMenuItem onClick={() => onDelete(supplier)} className="text-red-600">
                      Delete
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      {editing && (
        <SupplierFormDialog
          supplier={editing}
          open={Boolean(editing)}
          onOpenChange={(open) => !open && setEditing(null)}
        />
      )}
    </>
  );
}
