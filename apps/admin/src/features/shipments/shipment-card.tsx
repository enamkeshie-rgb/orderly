"use client";

import { useState } from "react";
import { Button } from "@orderly/ui/button";
import { Badge } from "@orderly/ui/badge";
import { ShipmentFormDialog, type ShipmentRecord } from "./shipment-form-dialog";

const STATUS_VARIANT = {
  preparing: "secondary",
  shipped: "warning",
  in_transit: "warning",
  out_for_delivery: "warning",
  delivered: "success",
} as const;

export function ShipmentCard({ orderId, shipment }: { orderId: string; shipment: ShipmentRecord | null }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="flex flex-col gap-3 text-sm">
      {shipment ? (
        <div className="flex items-start justify-between">
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-2">
              <Badge variant={STATUS_VARIANT[shipment.status]}>{shipment.status.replace(/_/g, " ")}</Badge>
            </div>
            {shipment.carrier && <p className="text-slate-500">Carrier: {shipment.carrier}</p>}
            {shipment.tracking_number && <p className="text-slate-500">Tracking: {shipment.tracking_number}</p>}
            {shipment.estimated_delivery && (
              <p className="text-slate-500">
                Estimated delivery: {new Date(shipment.estimated_delivery).toLocaleDateString()}
              </p>
            )}
          </div>
          <Button variant="outline" size="sm" onClick={() => setOpen(true)}>
            Update
          </Button>
        </div>
      ) : (
        <div className="flex items-center justify-between">
          <p className="text-slate-400">No shipment logged yet.</p>
          <Button variant="outline" size="sm" onClick={() => setOpen(true)}>
            Attach shipment
          </Button>
        </div>
      )}

      <ShipmentFormDialog orderId={orderId} shipment={shipment ?? undefined} open={open} onOpenChange={setOpen} />
    </div>
  );
}
