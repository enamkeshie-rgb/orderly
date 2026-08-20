"use client";

import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { Input, Select } from "@orderly/ui/input";

export function OrderFilters() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  function update(next: Record<string, string>) {
    const params = new URLSearchParams(searchParams.toString());
    for (const [key, value] of Object.entries(next)) {
      if (value) params.set(key, value);
      else params.delete(key);
    }
    router.push(`${pathname}?${params.toString()}`);
  }

  return (
    <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
      <Select
        defaultValue={searchParams.get("status") ?? ""}
        onChange={(e) => update({ status: e.target.value })}
        className="sm:w-44"
      >
        <option value="">All statuses</option>
        <option value="pending">Pending</option>
        <option value="confirmed">Confirmed</option>
        <option value="paid">Paid</option>
        <option value="in_transit">In transit</option>
        <option value="arrived">Arrived</option>
        <option value="ready">Ready</option>
        <option value="delivered">Delivered</option>
        <option value="cancelled">Cancelled</option>
        <option value="refunded">Refunded</option>
      </Select>
      <Select
        defaultValue={searchParams.get("payment_status") ?? ""}
        onChange={(e) => update({ payment_status: e.target.value })}
        className="sm:w-40"
      >
        <option value="">All payments</option>
        <option value="unpaid">Unpaid</option>
        <option value="partial">Partial</option>
        <option value="paid">Paid</option>
        <option value="refunded">Refunded</option>
      </Select>
      <Input
        type="date"
        defaultValue={searchParams.get("from") ?? ""}
        onChange={(e) => update({ from: e.target.value })}
        className="sm:w-40"
      />
      <Input
        type="date"
        defaultValue={searchParams.get("to") ?? ""}
        onChange={(e) => update({ to: e.target.value })}
        className="sm:w-40"
      />
    </div>
  );
}
