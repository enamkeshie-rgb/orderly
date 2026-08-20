"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ghsToPesewas } from "@orderly/billing";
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
import { recordPayment } from "./actions";

const paymentFormSchema = z.object({
  amount_ghs: z.coerce.number().min(0.01, "Enter an amount"),
  method: z.enum(["mobile_money", "card", "bank_transfer", "cash"]),
  paystack_reference: z.string().optional(),
});
type PaymentFormInput = z.infer<typeof paymentFormSchema>;

export function RecordPaymentDialog({
  orderId,
  open,
  onOpenChange,
}: {
  orderId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [loading, setLoading] = useState(false);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<PaymentFormInput>({
    resolver: zodResolver(paymentFormSchema),
    defaultValues: { amount_ghs: 0, method: "cash", paystack_reference: "" },
  });

  async function onSubmit(values: PaymentFormInput) {
    setLoading(true);
    const result = await recordPayment(orderId, {
      amount_pesewas: ghsToPesewas(values.amount_ghs),
      method: values.method,
      paystack_reference: values.paystack_reference || null,
    });
    setLoading(false);

    if (!result.success) {
      toast.error(result.error ?? "Couldn't record payment");
      return;
    }

    toast.success("Payment recorded");
    reset();
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Record a payment</DialogTitle>
          <DialogDescription>Log money received against this order (partial or full).</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="amount_ghs">Amount (GHS)</Label>
            <Input id="amount_ghs" type="number" step="0.01" min={0} {...register("amount_ghs")} />
            {errors.amount_ghs && <p className="text-xs text-red-600">{errors.amount_ghs.message}</p>}
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="method">Method</Label>
            <Select id="method" {...register("method")}>
              <option value="cash">Cash</option>
              <option value="mobile_money">Mobile money</option>
              <option value="card">Card</option>
              <option value="bank_transfer">Bank transfer</option>
            </Select>
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="paystack_reference">Reference (optional)</Label>
            <Input id="paystack_reference" {...register("paystack_reference")} />
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? "Saving..." : "Record payment"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
