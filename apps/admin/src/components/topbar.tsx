"use client";

import { createClient } from "@orderly/database/client";
import { useRouter } from "next/navigation";
import { LogOut, Bell, Menu } from "lucide-react";
import { useUiStore } from "@/stores/ui-store";

export function Topbar() {
  const router = useRouter();
  const supabase = createClient();
  const toggleMobileSidebar = useUiStore((state) => state.toggleMobileSidebar);

  async function signOut() {
    await supabase.auth.signOut();
    router.push("/login");
  }

  return (
    <header className="flex items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 py-4 sm:px-6">
      <button
        onClick={toggleMobileSidebar}
        aria-label="Toggle navigation menu"
        className="text-slate-500 hover:text-slate-700 md:hidden"
      >
        <Menu size={20} />
      </button>
      <div className="flex flex-1 items-center justify-end gap-3">
        <button className="text-slate-500 hover:text-slate-700" aria-label="Notifications">
          <Bell size={18} />
        </button>
        <button
          onClick={signOut}
          className="flex items-center gap-1.5 text-sm text-slate-500 transition-colors hover:text-red-500"
        >
          <LogOut size={16} />
          <span className="hidden sm:inline">Sign out</span>
        </button>
      </div>
    </header>
  );
}
