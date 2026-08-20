"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@orderly/ui/button";
import { Input, Label, Select } from "@orderly/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@orderly/ui/dialog";
import { toast } from "@orderly/ui/toast";
import { adjustStock, type AdjustmentReason } from "./actions";

const adjustSchema = z.object({
  delta: z.coerce.number().int().refine((v) => v !== 0, "Enter a non-zero amount"),
  reason: z.enum(["restock", "damaged", "correction"]),
});
type AdjustValues = z.infer<typeof adjustSchema>;

export interface InventoryProductRow {
  id: string;
  name: string;
  stock_quantity: number;
}

export function AdjustStockDialog({
  product,
  open,
  onOpenChange,
}: {
  product: InventoryProductRow;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [loading, setLoading] = useState(false);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<AdjustValues>({
    resolver: zodResolver(adjustSchema),
    defaultValues: { delta: 0, reason: "correction" },
  });

  async function onSubmit(values: AdjustValues) {
    setLoading(true);
    const result = await adjustStock(product.id, values.delta, values.reason as AdjustmentReason);
    setLoading(false);

    if (!result.success) {
      toast.error(result.error ?? "Couldn't adjust stock");
      return;
    }

    toast.success("Stock adjusted");
    reset();
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Adjust stock — {product.name}</DialogTitle>
          <DialogDescription>
            Current stock: {product.stock_quantity}. Enter a positive number to add stock, negative to remove.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="delta">Adjustment</Label>
            <Input id="delta" type="number" placeholder="e.g. 10 or -3" {...register("delta")} />
            {errors.delta && <p className="text-xs text-red-600">{errors.delta.message}</p>}
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="reason">Reason</Label>
            <Select id="reason" {...register("reason")}>
              <option value="restock">Restock</option>
              <option value="damaged">Damaged</option>
              <option value="correction">Correction</option>
            </Select>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? "Saving..." : "Adjust stock"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
