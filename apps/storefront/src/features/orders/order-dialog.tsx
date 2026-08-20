"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { CheckCircle2, X } from "lucide-react";
import { Button } from "@orderly/ui/button";
import { Input, Label, Textarea } from "@orderly/ui/input";
import { toast } from "@orderly/ui/toast";
import { submitOrder } from "./actions";

const orderFormSchema = z.object({
  quantity: z.coerce.number().int().min(1, "Quantity must be at least 1"),
  customer_name: z.string().min(1, "Name is required"),
  customer_phone: z.string().min(1, "Phone number is required"),
  delivery_address: z.string().optional(),
  notes: z.string().optional(),
});
type OrderFormInput = z.infer<typeof orderFormSchema>;

function Modal({ onClose, children }: { onClose: () => void; children: React.ReactNode }) {
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div role="dialog" aria-modal="true" className="relative z-10 w-full max-w-lg rounded-xl border border-slate-200 bg-white p-6 shadow-lg">
        <button
          onClick={onClose}
          className="absolute right-4 top-4 rounded-sm opacity-70 transition-opacity hover:opacity-100"
        >
          <X className="size-4" />
          <span className="sr-only">Close</span>
        </button>
        {children}
      </div>
    </div>
  );
}

export function OrderDialog({
  storeSlug,
  productId,
  productName,
  open,
  onOpenChange,
}: {
  storeSlug: string;
  productId: string;
  productName: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [loading, setLoading] = useState(false);
  const [orderNumber, setOrderNumber] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<OrderFormInput>({
    resolver: zodResolver(orderFormSchema),
    defaultValues: { quantity: 1, customer_name: "", customer_phone: "", delivery_address: "", notes: "" },
  });

  async function onSubmit(values: OrderFormInput) {
    setLoading(true);
    const result = await submitOrder(storeSlug, {
      product_id: productId,
      quantity: values.quantity,
      customer_name: values.customer_name,
      customer_phone: values.customer_phone,
      delivery_address: values.delivery_address || null,
      notes: values.notes || null,
    });
    setLoading(false);

    if (!result.success || !result.orderNumber) {
      toast.error(result.error ?? "Couldn't submit order — please try again.");
      return;
    }

    setOrderNumber(result.orderNumber);
  }

  function handleClose() {
    reset();
    setOrderNumber(null);
    onOpenChange(false);
  }

  if (!open) return null;

  if (orderNumber) {
    return (
      <Modal onClose={handleClose}>
        <div className="flex flex-col items-center gap-3 py-4 text-center">
          <CheckCircle2 className="text-emerald-500" size={40} />
          <h2 className="text-lg font-semibold text-slate-800">Order submitted!</h2>
          <p className="text-sm text-slate-500">
            The seller will review your order and confirm it. You&apos;ll pay once it&apos;s confirmed.
          </p>
          <p className="rounded-md bg-zinc-100 px-4 py-2 font-mono text-sm text-zinc-700">{orderNumber}</p>
          <div className="flex gap-2">
            <Button variant="outline" onClick={handleClose}>
              Close
            </Button>
            <Button asChild>
              <Link href={`/track/${orderNumber}`}>Track order</Link>
            </Button>
          </div>
        </div>
      </Modal>
    );
  }

  return (
    <Modal onClose={handleClose}>
      <div className="mb-4">
        <h2 className="text-lg font-semibold text-slate-800">Order {productName}</h2>
        <p className="text-sm text-slate-500">The seller will confirm before you pay. No account needed.</p>
      </div>
      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="quantity">Quantity</Label>
          <Input id="quantity" type="number" min={1} {...register("quantity")} />
          {errors.quantity && <p className="text-xs text-red-600">{errors.quantity.message}</p>}
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="customer_name">Your name</Label>
          <Input id="customer_name" {...register("customer_name")} />
          {errors.customer_name && <p className="text-xs text-red-600">{errors.customer_name.message}</p>}
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="customer_phone">Phone number</Label>
          <Input id="customer_phone" type="tel" {...register("customer_phone")} />
          {errors.customer_phone && <p className="text-xs text-red-600">{errors.customer_phone.message}</p>}
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="delivery_address">Delivery address</Label>
          <Input id="delivery_address" {...register("delivery_address")} />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="notes">Notes (optional)</Label>
          <Textarea id="notes" {...register("notes")} />
        </div>
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button type="button" variant="outline" onClick={handleClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={loading}>
            {loading ? "Submitting..." : "Place order"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
