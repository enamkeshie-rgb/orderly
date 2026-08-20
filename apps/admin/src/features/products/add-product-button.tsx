"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@orderly/ui/button";
import { ProductFormDialog } from "./product-form-dialog";

interface Option {
  id: string;
  name: string;
}

export function AddProductButton({
  storeId,
  categories,
  suppliers,
}: {
  storeId: string;
  categories: Option[];
  suppliers: Option[];
}) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button onClick={() => setOpen(true)}>
        <Plus size={16} />
        Add product
      </Button>
      <ProductFormDialog storeId={storeId} categories={categories} suppliers={suppliers} open={open} onOpenChange={setOpen} />
    </>
  );
}
