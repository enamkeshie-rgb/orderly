"use client";

import { useState } from "react";
import { MoreHorizontal, Package } from "lucide-react";
import { Button } from "@orderly/ui/button";
import { Badge } from "@orderly/ui/badge";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@orderly/ui/table";
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from "@orderly/ui/dropdown";
import { toast } from "@orderly/ui/toast";
import { pesewasToGhs } from "@orderly/billing";
import { ProductFormDialog, type ProductRow } from "./product-form-dialog";
import { archiveProduct } from "./actions";

const STATUS_VARIANT = {
  active: "success",
  draft: "secondary",
  archived: "outline",
} as const;

interface Option {
  id: string;
  name: string;
}

export function ProductTable({
  products,
  storeId,
  categories,
  suppliers,
}: {
  products: ProductRow[];
  storeId: string;
  categories: Option[];
  suppliers: Option[];
}) {
  const [editing, setEditing] = useState<ProductRow | null>(null);
  const categoryById = new Map(categories.map((c) => [c.id, c.name]));

  async function onArchive(product: ProductRow) {
    if (!confirm(`Archive ${product.name}? It will no longer be visible on your catalogue.`)) return;
    const result = await archiveProduct(product.id);
    if (!result.success) {
      toast.error(result.error ?? "Couldn't archive product");
      return;
    }
    toast.success("Product archived");
  }

  if (products.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-slate-200 py-16 text-center">
        <Package className="text-slate-300" size={32} />
        <p className="text-sm font-medium text-slate-600">No products found</p>
        <p className="text-sm text-slate-400">Add your first product to start selling.</p>
      </div>
    );
  }

  return (
    <>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Product</TableHead>
            <TableHead>Category</TableHead>
            <TableHead>Price</TableHead>
            <TableHead>Cost</TableHead>
            <TableHead>Stock</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="w-10" />
          </TableRow>
        </TableHeader>
        <TableBody>
          {products.map((product) => {
            const lowStock = product.stock_quantity <= product.low_stock_threshold;
            return (
              <TableRow key={product.id}>
                <TableCell>
                  <div className="flex items-center gap-3">
                    {product.photo_url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={product.photo_url}
                        alt=""
                        className="h-9 w-9 rounded-md border border-slate-200 object-cover"
                      />
                    ) : (
                      <div className="flex h-9 w-9 items-center justify-center rounded-md border border-dashed border-slate-200 bg-slate-50">
                        <Package className="text-slate-300" size={16} />
                      </div>
                    )}
                    <span className="font-medium text-slate-800">{product.name}</span>
                  </div>
                </TableCell>
                <TableCell>{product.category_id ? categoryById.get(product.category_id) ?? "—" : "—"}</TableCell>
                <TableCell>GH₵{pesewasToGhs(product.price_pesewas)}</TableCell>
                <TableCell>GH₵{pesewasToGhs(product.cost_price_pesewas)}</TableCell>
                <TableCell>
                  <span className={lowStock ? "font-medium text-amber-600" : ""}>{product.stock_quantity}</span>
                </TableCell>
                <TableCell>
                  <Badge variant={STATUS_VARIANT[product.status]}>{product.status}</Badge>
                </TableCell>
                <TableCell>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon">
                        <MoreHorizontal size={16} />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => setEditing(product)}>Edit</DropdownMenuItem>
                      {product.status !== "archived" && (
                        <DropdownMenuItem onClick={() => onArchive(product)} className="text-red-600">
                          Archive
                        </DropdownMenuItem>
                      )}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>

      {editing && (
        <ProductFormDialog
          product={editing}
          storeId={storeId}
          categories={categories}
          suppliers={suppliers}
          open={Boolean(editing)}
          onOpenChange={(open) => !open && setEditing(null)}
        />
      )}
    </>
  );
}
