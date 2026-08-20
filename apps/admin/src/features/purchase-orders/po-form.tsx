"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Plus, Trash2 } from "lucide-react";
import { ghsToPesewas, pesewasToGhs } from "@orderly/billing";
import { Button } from "@orderly/ui/button";
import { Input, Label, Select } from "@orderly/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@orderly/ui/card";
import { toast } from "@orderly/ui/toast";
import { createPurchaseOrder } from "./actions";

const lineItemSchema = z.object({
  product_id: z.string().uuid({ message: "Pick a product" }),
  quantity: z.coerce.number().int().min(1, "Qty must be at least 1"),
  unit_cost_ghs: z.coerce.number().min(0, "Cost is required"),
});

const poFormSchema = z.object({
  supplier_id: z.string().uuid({ message: "Supplier is required" }),
  expected_at: z.string().optional(),
  items: z.array(lineItemSchema).min(1, "Add at least one item"),
});
type PoFormInput = z.infer<typeof poFormSchema>;

interface Option {
  id: string;
  name: string;
}

export function PurchaseOrderForm({
  suppliers,
  products,
  defaultSupplierId,
  defaultProductId,
  defaultQuantity,
}: {
  suppliers: Option[];
  products: (Option & { cost_price_pesewas: number })[];
  defaultSupplierId?: string;
  defaultProductId?: string;
  defaultQuantity?: number;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const productById = new Map(products.map((p) => [p.id, p]));

  const {
    register,
    control,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<PoFormInput>({
    resolver: zodResolver(poFormSchema),
    defaultValues: {
      supplier_id: defaultSupplierId ?? "",
      expected_at: "",
      items: defaultProductId
        ? [
            {
              product_id: defaultProductId,
              quantity: defaultQuantity ?? 1,
              unit_cost_ghs: Number(pesewasToGhs(productById.get(defaultProductId)?.cost_price_pesewas ?? 0)),
            },
          ]
        : [{ product_id: "", quantity: 1, unit_cost_ghs: 0 }],
    },
  });

  const { fields, append, remove } = useFieldArray({ control, name: "items" });
  const items = watch("items");
  const total = items.reduce((sum, item) => sum + (Number(item.quantity) || 0) * (Number(item.unit_cost_ghs) || 0), 0);

  async function onSubmit(values: PoFormInput) {
    setLoading(true);
    const result = await createPurchaseOrder({
      supplier_id: values.supplier_id,
      expected_at: values.expected_at || null,
      items: values.items.map((item) => ({
        product_id: item.product_id,
        quantity: item.quantity,
        unit_cost_pesewas: ghsToPesewas(item.unit_cost_ghs),
      })),
    });
    setLoading(false);

    // createPurchaseOrder redirects on success, so a resolved result here means it failed.
    if (result && !result.success) {
      toast.error(result.error ?? "Something went wrong");
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Order details</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-2 gap-4">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="supplier_id">Supplier</Label>
            <Select id="supplier_id" {...register("supplier_id")}>
              <option value="">Select a supplier</option>
              {suppliers.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </Select>
            {errors.supplier_id && <p className="text-xs text-red-600">{errors.supplier_id.message}</p>}
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="expected_at">Expected arrival</Label>
            <Input id="expected_at" type="date" {...register("expected_at")} />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Line items</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          {fields.map((field, index) => (
            <div key={field.id} className="flex items-end gap-3">
              <div className="flex flex-1 flex-col gap-1.5">
                <Label htmlFor={`items.${index}.product_id`}>Product</Label>
                <Select id={`items.${index}.product_id`} {...register(`items.${index}.product_id` as const)}>
                  <option value="">Select a product</option>
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </Select>
              </div>
              <div className="flex w-24 flex-col gap-1.5">
                <Label htmlFor={`items.${index}.quantity`}>Qty</Label>
                <Input
                  id={`items.${index}.quantity`}
                  type="number"
                  min={1}
                  {...register(`items.${index}.quantity` as const)}
                />
              </div>
              <div className="flex w-32 flex-col gap-1.5">
                <Label htmlFor={`items.${index}.unit_cost_ghs`}>Unit cost (GHS)</Label>
                <Input
                  id={`items.${index}.unit_cost_ghs`}
                  type="number"
                  step="0.01"
                  min={0}
                  {...register(`items.${index}.unit_cost_ghs` as const)}
                />
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => remove(index)}
                disabled={fields.length === 1}
              >
                <Trash2 size={16} />
              </Button>
            </div>
          ))}
          {errors.items?.message && <p className="text-xs text-red-600">{errors.items.message}</p>}

          <Button
            type="button"
            variant="outline"
            size="sm"
            className="w-fit"
            onClick={() => append({ product_id: "", quantity: 1, unit_cost_ghs: 0 })}
          >
            <Plus size={16} />
            Add item
          </Button>

          <div className="flex justify-end border-t border-slate-100 pt-4 text-sm font-medium text-slate-700">
            Total: GH₵{total.toFixed(2)}
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={() => router.push("/purchase-orders")}>
          Cancel
        </Button>
        <Button type="submit" disabled={loading}>
          {loading ? "Creating..." : "Create purchase order"}
        </Button>
      </div>
    </form>
  );
}
