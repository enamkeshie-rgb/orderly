"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@orderly/ui/button";
import { SupplierFormDialog } from "./supplier-form-dialog";

export function AddSupplierButton() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button onClick={() => setOpen(true)}>
        <Plus size={16} />
        Add supplier
      </Button>
      <SupplierFormDialog open={open} onOpenChange={setOpen} />
    </>
  );
}
