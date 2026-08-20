import { getRequestSupabaseClient, getCurrentStoreId } from "@/lib/request-context";
import { SupplierTable } from "@/features/suppliers/supplier-table";
import { AddSupplierButton } from "@/features/suppliers/add-supplier-button";

export default async function SuppliersPage() {
  const supabase = await getRequestSupabaseClient();
  const storeId = await getCurrentStoreId();

  const { data: suppliers } = await supabase
    .from("suppliers")
    .select("id, name, contact, email, phone, country, address, lead_time_days")
    .eq("store_id", storeId!)
    .order("name");

  return (
    <div className="p-6">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-slate-800">Suppliers</h1>
          <p className="text-sm text-slate-500">Who you buy stock from, and their typical lead times.</p>
        </div>
        <AddSupplierButton />
      </div>
      <SupplierTable suppliers={suppliers ?? []} />
    </div>
  );
}
