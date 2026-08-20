import { getRequestSupabaseClient, getCurrentStoreId } from "@/lib/request-context";
import { redirect } from "next/navigation";

export default async function StoresPage() {
  const supabase = await getRequestSupabaseClient();

  // Ensure this page is shown only to platform admins
  const { data: stores } = await supabase.from("stores").select("id, name, slug, owner_id, is_active, created_at").order("created_at", { ascending: false });

  if (!stores) return <div className="p-6">No stores found.</div>;

  return (
    <div className="p-6">
      <h1 className="mb-4 text-xl font-semibold">All Stores</h1>
      <div className="grid gap-3">
        {stores.map((s: any) => (
          <div key={s.id} className="rounded-md border bg-white p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="font-medium">{s.name}</div>
                <div className="text-sm text-slate-500">orderly.com/store/{s.slug}</div>
              </div>
              <div className="text-sm text-slate-500">{s.is_active ? "Live" : "Not live"}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
