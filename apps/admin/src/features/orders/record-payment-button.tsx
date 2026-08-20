"use client";

import { useState } from "react";
import { Button } from "@orderly/ui/button";
import { RecordPaymentDialog } from "./record-payment-dialog";

export function RecordPaymentButton({ orderId }: { orderId: string }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>
        Record payment
      </Button>
      <RecordPaymentDialog orderId={orderId} open={open} onOpenChange={setOpen} />
    </>
  );
}
