import Link from "next/link";
import { PackageSearch } from "lucide-react";
import { createClient } from "@orderly/database/server";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@orderly/ui/card";
import { Badge } from "@orderly/ui/badge";
import { PayNowButton } from "@/features/payments/pay-now-button";
import { RealtimeTrackingListener } from "@/features/orders/realtime-tracking-listener";

interface TrackOrderPageProps {
  params: Promise<{ orderNumber: string }>;
}

const ORDER_STATUS_LABEL: Record<string, string> = {
  pending: "Order received",
  confirmed: "Confirmed by seller",
  paid: "Payment received",
  in_transit: "Stock in transit",
  arrived: "Stock arrived",
  ready: "Ready to ship",
  delivered: "Delivered",
  cancelled: "Cancelled",
  refunded: "Refunded",
};

export default async function TrackOrderPage({ params }: TrackOrderPageProps) {
  const { orderNumber } = await params;
  const supabase = await createClient();

  const { data } = await supabase.rpc("get_order_tracking", { p_order_number: orderNumber });
  const tracking = data?.[0];

  if (!tracking) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-zinc-50 px-4 text-center">
        <PackageSearch className="text-zinc-300" size={40} />
        <h1 className="text-lg font-semibold text-zinc-800">Order not found</h1>
        <p className="max-w-sm text-sm text-zinc-500">
          We couldn&apos;t find an order with that number. Double-check it and try again.
        </p>
        <Link href="/track" className="text-sm font-medium text-indigo-600 hover:underline">
          Try another order number
        </Link>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-50 px-4 py-10">
      <RealtimeTrackingListener />
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>{tracking.order_number}</CardTitle>
          <CardDescription>Placed {new Date(tracking.created_at).toLocaleString()}</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4 text-sm">
          <div className="flex items-center justify-between">
            <span className="text-zinc-500">Order status</span>
            <Badge>{ORDER_STATUS_LABEL[tracking.status] ?? tracking.status}</Badge>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-zinc-500">Payment</span>
            <Badge variant="secondary">{tracking.payment_status}</Badge>
          </div>

          {tracking.status === "confirmed" && tracking.payment_status === "unpaid" && (
            <div className="border-t border-zinc-100 pt-4">
              <p className="mb-2 text-zinc-600">Your order is confirmed — pay to get it moving.</p>
              <PayNowButton orderNumber={tracking.order_number} />
            </div>
          )}

          {tracking.shipment_status && (
            <div className="border-t border-zinc-100 pt-4">
              <p className="mb-2 font-medium text-zinc-700">Delivery</p>
              <div className="flex flex-col gap-1 text-zinc-600">
                <p>Status: {tracking.shipment_status.replace(/_/g, " ")}</p>
                {tracking.carrier && <p>Carrier: {tracking.carrier}</p>}
                {tracking.tracking_number && <p>Tracking number: {tracking.tracking_number}</p>}
                {tracking.estimated_delivery && (
                  <p>Estimated delivery: {new Date(tracking.estimated_delivery).toLocaleDateString()}</p>
                )}
                {tracking.delivered_at && <p>Delivered: {new Date(tracking.delivered_at).toLocaleString()}</p>}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
