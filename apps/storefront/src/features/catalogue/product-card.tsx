"use client";

import { useState } from "react";
import { Package } from "lucide-react";
import { Button } from "@orderly/ui/button";
import { Badge } from "@orderly/ui/badge";
import { Card, CardContent } from "@orderly/ui/card";
import { pesewasToGhs } from "@orderly/billing";
import { OrderDialog } from "@/features/orders/order-dialog";

export interface ProductCardData {
  id: string;
  name: string;
  description: string | null;
  photo_url: string | null;
  price_pesewas: number;
  stock_quantity: number;
}

export function ProductCard({ storeSlug, product }: { storeSlug: string; product: ProductCardData }) {
  const [open, setOpen] = useState(false);
  const inStock = product.stock_quantity > 0;

  return (
    <Card className="flex flex-col overflow-hidden">
      <div className="flex h-40 items-center justify-center bg-zinc-100">
        {product.photo_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={product.photo_url} alt={product.name} className="h-full w-full object-cover" />
        ) : (
          <Package className="text-zinc-300" size={32} />
        )}
      </div>
      <CardContent className="flex flex-1 flex-col gap-2 pt-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-medium text-zinc-900">{product.name}</h3>
          <Badge variant={inStock ? "success" : "secondary"}>{inStock ? "In stock" : "Out of stock"}</Badge>
        </div>
        {product.description && <p className="line-clamp-2 text-sm text-zinc-500">{product.description}</p>}
        <div className="mt-auto flex items-center justify-between pt-2">
          <span className="text-lg font-semibold text-zinc-900">GH₵{pesewasToGhs(product.price_pesewas)}</span>
          <Button size="sm" onClick={() => setOpen(true)}>
            Order now
          </Button>
        </div>
      </CardContent>

      <OrderDialog
        storeSlug={storeSlug}
        productId={product.id}
        productName={product.name}
        open={open}
        onOpenChange={setOpen}
      />
    </Card>
  );
}
