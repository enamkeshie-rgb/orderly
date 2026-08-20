"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { linkPayoutSchema, type LinkPayoutValues } from "@orderly/validators";
import { Button } from "@orderly/ui/button";
import { toast } from "@orderly/ui/toast";
import { linkPayoutAccount } from "./actions";
import { PayoutFields } from "./payout-fields";

export function PayoutForm() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<LinkPayoutValues>({ resolver: zodResolver(linkPayoutSchema) });

  async function onSubmit(values: LinkPayoutValues) {
    setLoading(true);
    const result = await linkPayoutAccount(values);
    setLoading(false);

    if (!result.success) {
      toast.error(result.error ?? "Couldn't link payout account");
      return;
    }
    toast.success("Payout account linked — your store is live!");
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
      <PayoutFields register={register} setValue={setValue} errors={errors} />
      <Button type="submit" disabled={loading} className="w-fit">
        {loading ? "Linking..." : "Link payout account"}
      </Button>
    </form>
  );
}
