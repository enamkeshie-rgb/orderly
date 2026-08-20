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
import { upsertShipment } from "./actions";

const shipmentFormSchema = z.object({
  status: z.enum(["preparing", "shipped", "in_transit", "out_for_delivery", "delivered"]),
  carrier: z.string().optional(),
  tracking_number: z.string().optional(),
  estimated_delivery: z.string().optional(),
});
type ShipmentFormInput = z.infer<typeof shipmentFormSchema>;

export interface ShipmentRecord {
  status: "preparing" | "shipped" | "in_transit" | "out_for_delivery" | "delivered";
  carrier: string | null;
  tracking_number: string | null;
  estimated_delivery: string | null;
}

export function ShipmentFormDialog({
  orderId,
  shipment,
  open,
  onOpenChange,
}: {
  orderId: string;
  shipment?: ShipmentRecord;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [loading, setLoading] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ShipmentFormInput>({
    resolver: zodResolver(shipmentFormSchema),
    values: {
      status: shipment?.status ?? "preparing",
      carrier: shipment?.carrier ?? "",
      tracking_number: shipment?.tracking_number ?? "",
      estimated_delivery: shipment?.estimated_delivery ?? "",
    },
  });

  async function onSubmit(values: ShipmentFormInput) {
    setLoading(true);
    const result = await upsertShipment(orderId, values);
    setLoading(false);

    if (!result.success) {
      toast.error(result.error ?? "Couldn't save shipment");
      return;
    }

    toast.success("Shipment saved");
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{shipment ? "Update shipment" : "Attach shipment"}</DialogTitle>
          <DialogDescription>Delivery carrier and tracking info for this order.</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="status">Status</Label>
            <Select id="status" {...register("status")}>
              <option value="preparing">Preparing</option>
              <option value="shipped">Shipped</option>
              <option value="in_transit">In transit</option>
              <option value="out_for_delivery">Out for delivery</option>
              <option value="delivered">Delivered</option>
            </Select>
            {errors.status && <p className="text-xs text-red-600">{errors.status.message}</p>}
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="carrier">Carrier</Label>
            <Input id="carrier" placeholder="e.g. DHL, Bolt, self-delivery" {...register("carrier")} />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="tracking_number">Tracking number</Label>
            <Input id="tracking_number" {...register("tracking_number")} />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="estimated_delivery">Estimated delivery</Label>
            <Input id="estimated_delivery" type="date" {...register("estimated_delivery")} />
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? "Saving..." : "Save shipment"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
