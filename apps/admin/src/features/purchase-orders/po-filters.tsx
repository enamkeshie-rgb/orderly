"use client";

import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { Select } from "@orderly/ui/input";

export function PurchaseOrderFilters() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  function updateStatus(status: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (status) params.set("status", status);
    else params.delete("status");
    router.push(`${pathname}?${params.toString()}`);
  }

  return (
    <Select
      defaultValue={searchParams.get("status") ?? ""}
      onChange={(e) => updateStatus(e.target.value)}
      className="mb-4 sm:w-48"
    >
      <option value="">All statuses</option>
      <option value="draft">Draft</option>
      <option value="ordered">Ordered</option>
      <option value="received">Received</option>
    </Select>
  );
}
