"use client";

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { pesewasToGhs } from "@orderly/billing";

export interface DailyRevenuePoint {
  day: string;
  revenue_pesewas: number;
}

export function RevenueChart({ data }: { data: DailyRevenuePoint[] }) {
  if (data.length === 0) {
    return (
      <div className="flex h-64 items-center justify-center text-sm text-slate-400">
        No delivered orders in this range yet.
      </div>
    );
  }

  const chartData = data.map((point) => ({
    day: new Date(point.day).toLocaleDateString(undefined, { month: "short", day: "numeric" }),
    revenue: Number(pesewasToGhs(point.revenue_pesewas)),
  }));

  return (
    <ResponsiveContainer width="100%" height={260}>
      <BarChart data={chartData}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
        <XAxis dataKey="day" tick={{ fontSize: 12 }} stroke="#94a3b8" />
        <YAxis tick={{ fontSize: 12 }} stroke="#94a3b8" tickFormatter={(v) => `GH₵${v}`} />
        <Tooltip formatter={(value: number) => [`GH₵${value.toFixed(2)}`, "Revenue"]} />
        <Bar dataKey="revenue" fill="#4f46e5" radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}
