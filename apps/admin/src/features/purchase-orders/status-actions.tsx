"use client";

import { useState } from "react";
import { Button } from "@orderly/ui/button";
import { toast } from "@orderly/ui/toast";
import { markPurchaseOrderOrdered, receivePurchaseOrder } from "./actions";

export function PurchaseOrderStatusActions({ id, status }: { id: string; status: "draft" | "ordered" | "received" }) {
  const [loading, setLoading] = useState(false);

  async function handleMarkOrdered() {
    setLoading(true);
    const result = await markPurchaseOrderOrdered(id);
    setLoading(false);
    if (!result.success) toast.error(result.error ?? "Couldn't update status");
    else toast.success("Marked as ordered");
  }

  async function handleReceive() {
    if (!confirm("Mark this order as received? This will add the stock to your inventory.")) return;
    setLoading(true);
    const result = await receivePurchaseOrder(id);
    setLoading(false);
    if (!result.success) toast.error(result.error ?? "Couldn't mark as received");
    else toast.success("Stock received and added to inventory");
  }

  if (status === "received") return null;

  return (
    <div className="flex gap-2">
      {status === "draft" && (
        <Button onClick={handleMarkOrdered} disabled={loading} variant="outline">
          Mark as ordered
        </Button>
      )}
      <Button onClick={handleReceive} disabled={loading}>
        Mark as received
      </Button>
    </div>
  );
}
