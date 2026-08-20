"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { onboardStoreSchema, type OnboardStoreValues } from "@orderly/validators";
import { Button } from "@orderly/ui/button";
import { Input, Label, Textarea } from "@orderly/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@orderly/ui/card";
import { toast } from "@orderly/ui/toast";
import { createStoreAction } from "./actions";
import { PayoutFields } from "@/features/settings/payout-fields";

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export default function OnboardingPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [slugTouched, setSlugTouched] = useState(false);
  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<OnboardStoreValues>({ resolver: zodResolver(onboardStoreSchema) });

  async function onSubmit(values: OnboardStoreValues) {
    setLoading(true);
    const result = await createStoreAction(values);
    setLoading(false);

    if (!result.success) {
      toast.error(result.error ?? "Something went wrong");
      return;
    }

    if (result.paystackLinked) {
      toast.success("Store created and payout account linked!");
    } else {
      toast.warning("Store created — finish linking your payout account in Settings to go live.");
    }
    router.push("/dashboard");
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-10">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Set up your business</CardTitle>
          <CardDescription>
            Build a simple dashboard for your importation or preorder business. Track orders, payments, stock,
            and profit with a tool tailored for student entrepreneurs in Ghana.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="name">Store name</Label>
              <Input
                id="name"
                {...register("name", {
                  onChange: (e) => {
                    if (!slugTouched) setValue("slug", slugify(e.target.value));
                  },
                })}
              />
              {errors.name && <p className="text-xs text-red-600">{errors.name.message}</p>}
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="slug">Store URL</Label>
              <div className="flex items-center gap-1 text-sm text-slate-500">
                <span className="whitespace-nowrap">orderly.com/store/</span>
                <Input
                  id="slug"
                  {...register("slug", { onChange: () => setSlugTouched(true) })}
                />
              </div>
              {errors.slug && <p className="text-xs text-red-600">{errors.slug.message}</p>}
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="description">Description</Label>
              <Textarea id="description" {...register("description")} />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="contact_phone">WhatsApp / contact phone</Label>
              <Input id="contact_phone" {...register("contact_phone")} />
            </div>

            <div className="mt-2 border-t border-slate-100 pt-4">
              <p className="mb-3 text-sm font-medium text-slate-700">Payout account (Paystack)</p>
              <PayoutFields register={register} setValue={setValue} errors={errors} />
            </div>

            <Button type="submit" disabled={loading} className="mt-2">
              {loading ? "Creating store..." : "Create store"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
