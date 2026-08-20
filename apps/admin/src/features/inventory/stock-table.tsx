"use client";

import { useState } from "react";
import Link from "next/link";
import { Warehouse } from "lucide-react";
import { Button, buttonVariants } from "@orderly/ui/button";
import { Badge } from "@orderly/ui/badge";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@orderly/ui/table";
import { cn } from "@orderly/ui/lib/utils";
import { AdjustStockDialog, type InventoryProductRow } from "./adjust-stock-dialog";

interface StockRow extends InventoryProductRow {
  low_stock_threshold: number;
  status: "active" | "draft" | "archived";
  supplier_id: string | null;
}

export function StockTable({ products }: { products: StockRow[] }) {
  const [adjusting, setAdjusting] = useState<StockRow | null>(null);

  if (products.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-slate-200 py-16 text-center">
        <Warehouse className="text-slate-300" size={32} />
        <p className="text-sm font-medium text-slate-600">No products yet</p>
        <p className="text-sm text-slate-400">Add products to start tracking stock.</p>
      </div>
    );
  }

  return (
    <>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Product</TableHead>
            <TableHead>Stock</TableHead>
            <TableHead>Low stock threshold</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="w-56" />
          </TableRow>
        </TableHeader>
        <TableBody>
          {products.map((product) => {
            const lowStock = product.stock_quantity <= product.low_stock_threshold;
            const suggestedQty = Math.max(1, product.low_stock_threshold - product.stock_quantity) || 10;
            const reorderHref = `/purchase-orders/new?product_id=${product.id}&quantity=${suggestedQty}${
              product.supplier_id ? `&supplier_id=${product.supplier_id}` : ""
            }`;

            return (
              <TableRow key={product.id}>
                <TableCell className="font-medium text-slate-800">{product.name}</TableCell>
                <TableCell>
                  <span className={lowStock ? "font-medium text-amber-600" : ""}>{product.stock_quantity}</span>
                  {lowStock && (
                    <Badge variant="warning" className="ml-2">
                      Low stock
                    </Badge>
                  )}
                </TableCell>
                <TableCell>{product.low_stock_threshold}</TableCell>
                <TableCell>
                  <Badge variant={product.status === "active" ? "success" : "secondary"}>{product.status}</Badge>
                </TableCell>
                <TableCell>
                  <div className="flex justify-end gap-2">
                    {lowStock && (
                      <Link href={reorderHref} className={cn(buttonVariants({ variant: "outline", size: "sm" }))}>
                        Reorder
                      </Link>
                    )}
                    <Button variant="outline" size="sm" onClick={() => setAdjusting(product)}>
                      Adjust
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>

      {adjusting && (
        <AdjustStockDialog
          product={adjusting}
          open={Boolean(adjusting)}
          onOpenChange={(open) => !open && setAdjusting(null)}
        />
      )}
    </>
  );
}
