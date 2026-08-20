"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Plus, Trash2 } from "lucide-react";
import { ghsToPesewas, pesewasToGhs } from "@orderly/billing";
import { Button } from "@orderly/ui/button";
import { Input, Label, Textarea, Select } from "@orderly/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@orderly/ui/card";
import { toast } from "@orderly/ui/toast";
import { createOrder } from "./actions";

const lineItemSchema = z.object({
  product_id: z.string().uuid({ message: "Pick a product" }),
  quantity: z.coerce.number().int().min(1, "Qty must be at least 1"),
  unit_price_ghs: z.coerce.number().min(0, "Price is required"),
});

const orderFormSchema = z.object({
  customer_name: z.string().min(1, "Customer name is required"),
  customer_phone: z.string().min(1, "Phone is required"),
  delivery_address: z.string().optional(),
  notes: z.string().optional(),
  shipping_cost_ghs: z.coerce.number().min(0).default(0),
  discount_ghs: z.coerce.number().min(0).default(0),
  items: z.array(lineItemSchema).min(1, "Add at least one item"),
});
type OrderFormInput = z.infer<typeof orderFormSchema>;

interface ProductOption {
  id: string;
  name: string;
  price_pesewas: number;
}

export function OrderForm({ products }: { products: ProductOption[] }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const productById = new Map(products.map((p) => [p.id, p]));

  const {
    register,
    control,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<OrderFormInput>({
    resolver: zodResolver(orderFormSchema),
    defaultValues: {
      customer_name: "",
      customer_phone: "",
      delivery_address: "",
      notes: "",
      shipping_cost_ghs: 0,
      discount_ghs: 0,
      items: [{ product_id: "", quantity: 1, unit_price_ghs: 0 }],
    },
  });

  const { fields, append, remove } = useFieldArray({ control, name: "items" });
  const items = watch("items");
  const shippingGhs = watch("shipping_cost_ghs");
  const discountGhs = watch("discount_ghs");
  const subtotal = items.reduce((sum, item) => sum + (Number(item.quantity) || 0) * (Number(item.unit_price_ghs) || 0), 0);
  const total = subtotal + (Number(shippingGhs) || 0) - (Number(discountGhs) || 0);

  function onProductSelect(index: number, productId: string) {
    setValue(`items.${index}.product_id`, productId);
    const product = productById.get(productId);
    if (product) {
      setValue(`items.${index}.unit_price_ghs`, Number(pesewasToGhs(product.price_pesewas)));
    }
  }

  async function onSubmit(values: OrderFormInput) {
    setLoading(true);
    const result = await createOrder({
      customer_name: values.customer_name,
      customer_phone: values.customer_phone,
      delivery_address: values.delivery_address || null,
      notes: values.notes || null,
      shipping_cost_pesewas: ghsToPesewas(values.shipping_cost_ghs),
      discount_pesewas: ghsToPesewas(values.discount_ghs),
      items: values.items.map((item) => ({
        product_id: item.product_id,
        quantity: item.quantity,
        unit_price_pesewas: ghsToPesewas(item.unit_price_ghs),
        cost_price_pesewas: 0,
      })),
    });
    setLoading(false);

    // createOrder redirects on success, so a resolved result here means it failed.
    if (result && !result.success) {
      toast.error(result.error ?? "Something went wrong");
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Customer</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-2 gap-4">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="customer_name">Name</Label>
            <Input id="customer_name" {...register("customer_name")} />
            {errors.customer_name && <p className="text-xs text-red-600">{errors.customer_name.message}</p>}
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="customer_phone">Phone</Label>
            <Input id="customer_phone" {...register("customer_phone")} />
            {errors.customer_phone && <p className="text-xs text-red-600">{errors.customer_phone.message}</p>}
          </div>
          <div className="col-span-2 flex flex-col gap-1.5">
            <Label htmlFor="delivery_address">Delivery address</Label>
            <Input id="delivery_address" {...register("delivery_address")} />
          </div>
          <div className="col-span-2 flex flex-col gap-1.5">
            <Label htmlFor="notes">Notes</Label>
            <Textarea id="notes" {...register("notes")} />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Items</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          {fields.map((field, index) => (
            <div key={field.id} className="flex items-end gap-3">
              <div className="flex flex-1 flex-col gap-1.5">
                <Label htmlFor={`items.${index}.product_id`}>Product</Label>
                <Select
                  id={`items.${index}.product_id`}
                  value={items[index]?.product_id ?? ""}
                  onChange={(e) => onProductSelect(index, e.target.value)}
                >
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
                <Label htmlFor={`items.${index}.unit_price_ghs`}>Price (GHS)</Label>
                <Input
                  id={`items.${index}.unit_price_ghs`}
                  type="number"
                  step="0.01"
                  min={0}
                  {...register(`items.${index}.unit_price_ghs` as const)}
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
            onClick={() => append({ product_id: "", quantity: 1, unit_price_ghs: 0 })}
          >
            <Plus size={16} />
            Add item
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Shipping & discount</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-2 gap-4">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="shipping_cost_ghs">Shipping cost (GHS)</Label>
            <Input id="shipping_cost_ghs" type="number" step="0.01" min={0} {...register("shipping_cost_ghs")} />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="discount_ghs">Discount (GHS)</Label>
            <Input id="discount_ghs" type="number" step="0.01" min={0} {...register("discount_ghs")} />
          </div>
          <div className="col-span-2 flex justify-end border-t border-slate-100 pt-4 text-sm font-medium text-slate-700">
            Total: GH₵{total.toFixed(2)}
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={() => router.push("/orders")}>
          Cancel
        </Button>
        <Button type="submit" disabled={loading}>
          {loading ? "Creating..." : "Create order"}
        </Button>
      </div>
    </form>
  );
}
