"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { updateStoreSettingsSchema, type UpdateStoreSettingsValues } from "@orderly/validators";
import { Button } from "@orderly/ui/button";
import { Input, Label, Textarea } from "@orderly/ui/input";
import { toast } from "@orderly/ui/toast";
import { updateStoreSettings } from "./actions";

export function StoreDetailsForm({ defaultValues }: { defaultValues: UpdateStoreSettingsValues }) {
  const [loading, setLoading] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<UpdateStoreSettingsValues>({ resolver: zodResolver(updateStoreSettingsSchema), defaultValues });

  async function onSubmit(values: UpdateStoreSettingsValues) {
    setLoading(true);
    const result = await updateStoreSettings(values);
    setLoading(false);

    if (!result.success) {
      toast.error(result.error ?? "Couldn't save changes");
      return;
    }
    toast.success("Store details updated");
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="name">Store name</Label>
        <Input id="name" {...register("name")} />
        {errors.name && <p className="text-xs text-red-600">{errors.name.message}</p>}
      </div>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="description">Description</Label>
        <Textarea id="description" {...register("description")} />
      </div>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="contact_phone">WhatsApp / contact phone</Label>
        <Input id="contact_phone" {...register("contact_phone")} />
      </div>
      <Button type="submit" disabled={loading} className="w-fit">
        {loading ? "Saving..." : "Save changes"}
      </Button>
    </form>
  );
}
