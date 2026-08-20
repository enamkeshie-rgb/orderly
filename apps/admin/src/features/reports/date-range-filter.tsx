"use client";

import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { Input } from "@orderly/ui/input";
import { Button } from "@orderly/ui/button";
import { cn } from "@orderly/ui/lib/utils";

function toIsoDate(date: Date) {
  return date.toISOString().slice(0, 10);
}

const PRESETS = [
  { label: "Today", days: 0 },
  { label: "7 days", days: 7 },
  { label: "30 days", days: 30 },
  { label: "90 days", days: 90 },
];

export function DateRangeFilter({ from, to }: { from: string; to: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  function applyRange(nextFrom: string, nextTo: string) {
    const params = new URLSearchParams(searchParams.toString());
    params.set("from", nextFrom);
    params.set("to", nextTo);
    router.push(`${pathname}?${params.toString()}`);
  }

  function applyPreset(days: number) {
    const end = new Date();
    const start = new Date();
    start.setDate(start.getDate() - days);
    applyRange(toIsoDate(start), toIsoDate(end));
  }

  return (
    <div className="flex flex-wrap items-end gap-3">
      <div className="flex gap-2">
        {PRESETS.map((preset) => (
          <Button
            key={preset.label}
            type="button"
            size="sm"
            variant="outline"
            className={cn("h-8")}
            onClick={() => applyPreset(preset.days)}
          >
            {preset.label}
          </Button>
        ))}
      </div>
      <div className="flex items-end gap-2">
        <div className="flex flex-col gap-1">
          <label className="text-xs text-slate-500">From</label>
          <Input
            type="date"
            value={from}
            onChange={(e) => applyRange(e.target.value, to)}
            className="h-8 w-36 text-sm"
          />
        </div>
        <div className="flex flex-col gap-1">
          <label className="text-xs text-slate-500">To</label>
          <Input type="date" value={to} onChange={(e) => applyRange(from, e.target.value)} className="h-8 w-36 text-sm" />
        </div>
      </div>
    </div>
  );
}
