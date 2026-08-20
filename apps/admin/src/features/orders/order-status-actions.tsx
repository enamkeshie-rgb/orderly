"use client";

import { useState } from "react";
import { Button } from "@orderly/ui/button";
import { Select } from "@orderly/ui/input";
import { toast } from "@orderly/ui/toast";
import { updateOrderStatus, markOrderDelivered } from "./actions";

type Status = "pending" | "confirmed" | "paid" | "in_transit" | "arrived" | "ready" | "delivered" | "cancelled" | "refunded";
type TransitionableStatus = Exclude<Status, "delivered">;

const NEXT_STAGES: TransitionableStatus[] = ["paid", "in_transit", "arrived", "ready"];
const TERMINAL: Status[] = ["delivered", "cancelled", "refunded"];

export function OrderStatusActions({ id, status }: { id: string; status: Status }) {
  const [loading, setLoading] = useState(false);
  const [nextStage, setNextStage] = useState<TransitionableStatus>(NEXT_STAGES[0]);

  async function transition(next: Exclude<Status, "delivered">) {
    setLoading(true);
    const result = await updateOrderStatus(id, next);
    setLoading(false);
    if (!result.success) toast.error(result.error ?? "Couldn't update status");
    else toast.success(`Order marked ${next.replace(/_/g, " ")}`);
  }

  async function handleDeliver() {
    if (!confirm("Mark this order delivered? This decrements stock and calculates commission — it can't be undone.")) return;
    setLoading(true);
    const result = await markOrderDelivered(id);
    setLoading(false);
    if (!result.success) toast.error(result.error ?? "Couldn't mark as delivered");
    else toast.success("Order delivered — stock and commission updated");
  }

  if (TERMINAL.includes(status)) return null;

  if (status === "pending") {
    return (
      <div className="flex gap-2">
        <Button onClick={() => transition("confirmed")} disabled={loading}>
          Confirm order
        </Button>
        <Button onClick={() => transition("cancelled")} disabled={loading} variant="outline">
          Reject
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-end gap-3">
      <div className="flex flex-col gap-1.5">
        <Select value={nextStage} onChange={(e) => setNextStage(e.target.value as TransitionableStatus)} className="w-40">
          {NEXT_STAGES.map((stage) => (
            <option key={stage} value={stage}>
              {stage.replace(/_/g, " ")}
            </option>
          ))}
        </Select>
      </div>
      <Button variant="outline" disabled={loading} onClick={() => transition(nextStage)}>
        Update status
      </Button>
      <Button disabled={loading} onClick={handleDeliver}>
        Mark delivered
      </Button>
      <Button variant="outline" disabled={loading} onClick={() => transition("cancelled")}>
        Cancel order
      </Button>
    </div>
  );
}
