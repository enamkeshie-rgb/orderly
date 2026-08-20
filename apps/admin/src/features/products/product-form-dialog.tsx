"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ghsToPesewas, pesewasToGhs } from "@orderly/billing";
import { Button } from "@orderly/ui/button";
import { Input, Label, Textarea, Select } from "@orderly/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@orderly/ui/dialog";
import { toast } from "@orderly/ui/toast";
import { createProduct, updateProduct, createCategory } from "./actions";
import { uploadProductPhoto } from "./upload-photo";

const productFormSchema = z.object({
  name: z.string().min(1, "Name is required"),
  description: z.string().optional(),
  category_id: z.string().optional(),
  supplier_id: z.string().optional(),
  price_ghs: z.coerce.number().min(0, "Price is required"),
  cost_price_ghs: z.coerce.number().min(0, "Cost price is required"),
  stock_quantity: z.coerce.number().int().min(0),
  low_stock_threshold: z.coerce.number().int().min(0),
  status: z.enum(["active", "draft", "archived"]),
});
type ProductFormInput = z.infer<typeof productFormSchema>;

export interface ProductRow {
  id: string;
  name: string;
  description: string | null;
  category_id: string | null;
  supplier_id: string | null;
  photo_url: string | null;
  price_pesewas: number;
  cost_price_pesewas: number;
  stock_quantity: number;
  low_stock_threshold: number;
  status: "active" | "draft" | "archived";
}

interface Option {
  id: string;
  name: string;
}

interface ProductFormDialogProps {
  product?: ProductRow;
  storeId: string;
  categories: Option[];
  suppliers: Option[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ProductFormDialog({
  product,
  storeId,
  categories: initialCategories,
  suppliers,
  open,
  onOpenChange,
}: ProductFormDialogProps) {
  const [loading, setLoading] = useState(false);
  const [categories, setCategories] = useState(initialCategories);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [addingCategory, setAddingCategory] = useState(false);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(product?.photo_url ?? null);
  const isEdit = Boolean(product);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<ProductFormInput>({
    resolver: zodResolver(productFormSchema),
    values: product
      ? {
          name: product.name,
          description: product.description ?? "",
          category_id: product.category_id ?? "",
          supplier_id: product.supplier_id ?? "",
          price_ghs: Number(pesewasToGhs(product.price_pesewas)),
          cost_price_ghs: Number(pesewasToGhs(product.cost_price_pesewas)),
          stock_quantity: product.stock_quantity,
          low_stock_threshold: product.low_stock_threshold,
          status: product.status,
        }
      : {
          name: "",
          status: "draft",
          stock_quantity: 0,
          low_stock_threshold: 5,
          price_ghs: 0,
          cost_price_ghs: 0,
          description: "",
          category_id: "",
          supplier_id: "",
        },
  });

  function onPhotoChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoFile(file);
    setPhotoPreview(URL.createObjectURL(file));
  }

  async function handleAddCategory() {
    if (!newCategoryName.trim()) return;
    setAddingCategory(true);
    const result = await createCategory(newCategoryName.trim());
    setAddingCategory(false);
    if (!result.success || !result.category) {
      toast.error(result.error ?? "Couldn't add category");
      return;
    }
    setCategories((prev) => [...prev, result.category!]);
    setValue("category_id", result.category.id);
    setNewCategoryName("");
  }

  async function onSubmit(values: ProductFormInput) {
    setLoading(true);
    try {
      let photo_url = product?.photo_url ?? null;
      if (photoFile) {
        photo_url = await uploadProductPhoto(photoFile, storeId);
      }

      const payload = {
        name: values.name,
        description: values.description || null,
        category_id: values.category_id || null,
        supplier_id: values.supplier_id || null,
        photo_url,
        price_pesewas: ghsToPesewas(values.price_ghs),
        cost_price_pesewas: ghsToPesewas(values.cost_price_ghs),
        stock_quantity: values.stock_quantity,
        low_stock_threshold: values.low_stock_threshold,
        status: values.status,
      };

      const result = isEdit && product ? await updateProduct(product.id, payload) : await createProduct(payload);
      if (!result.success) {
        toast.error(result.error ?? "Something went wrong");
        return;
      }

      toast.success(isEdit ? "Product updated" : "Product added");
      onOpenChange(false);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Photo upload failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{isEdit ? "Edit product" : "Add product"}</DialogTitle>
          <DialogDescription>What you&apos;re selling, priced in GHS.</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="photo">Photo</Label>
            <div className="flex items-center gap-3">
              {photoPreview ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={photoPreview}
                  alt=""
                  className="h-16 w-16 rounded-md border border-slate-200 object-cover"
                />
              ) : (
                <div className="h-16 w-16 rounded-md border border-dashed border-slate-200 bg-slate-50" />
              )}
              <Input id="photo" type="file" accept="image/*" onChange={onPhotoChange} className="max-w-xs" />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="name">Name</Label>
            <Input id="name" {...register("name")} />
            {errors.name && <p className="text-xs text-red-600">{errors.name.message}</p>}
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="description">Description</Label>
            <Textarea id="description" {...register("description")} />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="price_ghs">Selling price (GHS)</Label>
              <Input id="price_ghs" type="number" step="0.01" min={0} {...register("price_ghs")} />
              {errors.price_ghs && <p className="text-xs text-red-600">{errors.price_ghs.message}</p>}
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="cost_price_ghs">Cost price (GHS)</Label>
              <Input id="cost_price_ghs" type="number" step="0.01" min={0} {...register("cost_price_ghs")} />
              {errors.cost_price_ghs && <p className="text-xs text-red-600">{errors.cost_price_ghs.message}</p>}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="stock_quantity">Stock quantity</Label>
              <Input id="stock_quantity" type="number" min={0} {...register("stock_quantity")} />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="low_stock_threshold">Low stock threshold</Label>
              <Input id="low_stock_threshold" type="number" min={0} {...register("low_stock_threshold")} />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="category_id">Category</Label>
            <Select id="category_id" {...register("category_id")}>
              <option value="">No category</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </Select>
            <div className="flex items-center gap-2">
              <Input
                placeholder="New category name"
                value={newCategoryName}
                onChange={(e) => setNewCategoryName(e.target.value)}
                className="text-sm"
              />
              <Button type="button" variant="outline" size="sm" disabled={addingCategory} onClick={handleAddCategory}>
                {addingCategory ? "Adding..." : "Add"}
              </Button>
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="supplier_id">Supplier</Label>
            <Select id="supplier_id" {...register("supplier_id")}>
              <option value="">No supplier</option>
              {suppliers.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </Select>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="status">Status</Label>
            <Select id="status" {...register("status")}>
              <option value="draft">Draft</option>
              <option value="active">Active (visible on catalogue)</option>
              <option value="archived">Archived</option>
            </Select>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? "Saving..." : isEdit ? "Save changes" : "Add product"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
