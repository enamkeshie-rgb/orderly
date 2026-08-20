import { CheckCircle2, AlertCircle } from "lucide-react";
import { getRequestSupabaseClient, getCurrentStoreId } from "@/lib/request-context";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@orderly/ui/card";
import { Badge } from "@orderly/ui/badge";
import { PayoutForm } from "@/features/settings/payout-form";
import { StoreDetailsForm } from "@/features/settings/store-details-form";

export default async function SettingsPage() {
  const supabase = await getRequestSupabaseClient();
  const storeId = await getCurrentStoreId();

  const { data: store } = await supabase
    .from("stores")
    .select("name, slug, description, contact_phone, is_active, paystack_subaccount_code, commission_rate")
    .eq("id", storeId!)
    .single();

  if (!store) return null;

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6 p-6">
      <div>
        <h1 className="text-xl font-semibold text-slate-800">Settings</h1>
        <p className="text-sm text-slate-500">orderly.com/store/{store.slug}</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            Payouts
            {store.is_active ? (
              <Badge variant="success" className="gap-1">
                <CheckCircle2 size={14} /> Live
              </Badge>
            ) : (
              <Badge variant="secondary" className="gap-1">
                <AlertCircle size={14} /> Not live yet
              </Badge>
            )}
          </CardTitle>
          <CardDescription>
            {store.is_active
              ? "Your store is active and can accept payments. Orderly takes " +
                (store.commission_rate * 100).toFixed(0) +
                "% of the profit on each delivered order."
              : "Link a bank or mobile money account with Paystack to start accepting payments and go live."}
          </CardDescription>
        </CardHeader>
        {!store.is_active && (
          <CardContent>
            <PayoutForm />
          </CardContent>
        )}
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Store details</CardTitle>
        </CardHeader>
        <CardContent>
          <StoreDetailsForm
            defaultValues={{
              name: store.name,
              description: store.description,
              contact_phone: store.contact_phone,
            }}
          />
        </CardContent>
      </Card>
    </div>
  );
}
