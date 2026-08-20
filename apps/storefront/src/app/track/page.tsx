"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { Button } from "@orderly/ui/button";
import { Input, Label } from "@orderly/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@orderly/ui/card";

export default function TrackPage() {
  const router = useRouter();
  const [orderNumber, setOrderNumber] = useState("");

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!orderNumber.trim()) return;
    router.push(`/track/${encodeURIComponent(orderNumber.trim())}`);
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-50 px-4">
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle>Track your order</CardTitle>
          <CardDescription>Enter the order number from your confirmation to see its status.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={onSubmit} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="order_number">Order number</Label>
              <Input
                id="order_number"
                placeholder="ORD-000123"
                value={orderNumber}
                onChange={(e) => setOrderNumber(e.target.value)}
              />
            </div>
            <Button type="submit">
              <Search size={16} />
              Track order
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
