import { redirect } from "next/navigation";
import { getCurrentStoreId, getCurrentUserIsPlatformAdmin } from "@/lib/request-context";
import { Sidebar } from "@/components/sidebar";
import { Topbar } from "@/components/topbar";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const storeId = await getCurrentStoreId();

  if (!storeId) {
    const isPlatformAdmin = await getCurrentUserIsPlatformAdmin();
    if (isPlatformAdmin) {
      redirect("/stores");
    }

    redirect("/onboarding");
  }

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      <div className="flex flex-1 flex-col overflow-hidden">
        <Topbar />
        <main className="flex-1 overflow-y-auto bg-slate-50">{children}</main>
      </div>
    </div>
  );
}
