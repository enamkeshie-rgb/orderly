"use client";

import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { cn } from "@orderly/ui/lib/utils";

export interface CategoryOption {
  id: string;
  name: string;
}

export function CategoryFilter({ categories }: { categories: CategoryOption[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const active = searchParams.get("category") ?? "";

  function select(categoryId: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (categoryId) params.set("category", categoryId);
    else params.delete("category");
    router.push(`${pathname}?${params.toString()}`);
  }

  if (categories.length === 0) return null;

  return (
    <div className="flex flex-wrap gap-2">
      <button
        onClick={() => select("")}
        className={cn(
          "rounded-full border px-4 py-1.5 text-sm font-medium transition-colors",
          active === "" ? "border-indigo-600 bg-indigo-600 text-white" : "border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-50"
        )}
      >
        All
      </button>
      {categories.map((category) => (
        <button
          key={category.id}
          onClick={() => select(category.id)}
          className={cn(
            "rounded-full border px-4 py-1.5 text-sm font-medium transition-colors",
            active === category.id
              ? "border-indigo-600 bg-indigo-600 text-white"
              : "border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-50"
          )}
        >
          {category.name}
        </button>
      ))}
    </div>
  );
}
