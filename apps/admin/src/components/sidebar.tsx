"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  LayoutDashboard,
  Package,
  Warehouse,
  Truck,
  ShoppingCart,
  BarChart2,
  Settings,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { cn } from "@orderly/ui/lib/utils";
import { useUiStore } from "@/stores/ui-store";

const links = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/orders", label: "Orders", icon: ShoppingCart },
  { href: "/products", label: "Products", icon: Package },
  { href: "/inventory", label: "Inventory", icon: Warehouse },
  { href: "/reports", label: "Reports", icon: BarChart2 },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const mobileOpen = useUiStore((state) => state.mobileSidebarOpen);
  const closeMobileSidebar = useUiStore((state) => state.closeMobileSidebar);

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 md:hidden"
          onClick={closeMobileSidebar}
          aria-hidden="true"
        />
      )}

      <aside
        aria-label="Main navigation"
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex h-screen flex-col bg-slate-900 text-slate-100 transition-transform duration-300 md:static md:translate-x-0",
          collapsed ? "md:w-16" : "md:w-56",
          "w-56",
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        {/* Logo */}
        <div className="flex items-center gap-2 border-b border-slate-700 px-4 py-5">
          <div className="h-7 w-7 shrink-0 rounded-md bg-indigo-500" />
          {!collapsed && <span className="text-sm font-semibold truncate">Orderly</span>}
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto py-4">
          {links.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              onClick={closeMobileSidebar}
              aria-current={pathname.startsWith(href) ? "page" : undefined}
              className={cn(
                "mx-2 flex items-center gap-3 rounded-md px-4 py-2.5 text-sm font-medium transition-colors hover:bg-slate-800",
                pathname.startsWith(href) ? "bg-indigo-600 text-white" : "text-slate-300"
              )}
            >
              <Icon size={18} className="shrink-0" />
              {!collapsed && <span>{label}</span>}
            </Link>
          ))}
        </nav>

        {/* Collapse toggle — desktop only, mobile uses the drawer's own open/close */}
        <button
          onClick={() => setCollapsed((c) => !c)}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          className="absolute -right-3 top-6 hidden rounded-full bg-slate-700 p-0.5 hover:bg-slate-600 md:block"
        >
          {collapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
        </button>
      </aside>
    </>
  );
}
