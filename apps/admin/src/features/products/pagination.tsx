import Link from "next/link";
import { buttonVariants } from "@orderly/ui/button";
import { cn } from "@orderly/ui/lib/utils";

function PageLink({
  href,
  disabled,
  children,
}: {
  href: string;
  disabled: boolean;
  children: React.ReactNode;
}) {
  const className = cn(buttonVariants({ variant: "outline", size: "sm" }), disabled && "pointer-events-none opacity-50");
  if (disabled) {
    return (
      <span className={className} aria-disabled="true">
        {children}
      </span>
    );
  }
  return (
    <Link href={href} className={className}>
      {children}
    </Link>
  );
}

export function Pagination({
  page,
  pageSize,
  total,
  searchParams,
}: {
  page: number;
  pageSize: number;
  total: number;
  searchParams: Record<string, string | undefined>;
}) {
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  if (totalPages <= 1) return null;

  function hrefFor(targetPage: number) {
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(searchParams)) {
      if (value) params.set(key, value);
    }
    params.set("page", String(targetPage));
    return `?${params.toString()}`;
  }

  return (
    <div className="mt-4 flex items-center justify-between text-sm text-slate-500">
      <p>
        Page {page} of {totalPages} — {total} products
      </p>
      <div className="flex gap-2">
        <PageLink href={hrefFor(Math.max(1, page - 1))} disabled={page <= 1}>
          Previous
        </PageLink>
        <PageLink href={hrefFor(Math.min(totalPages, page + 1))} disabled={page >= totalPages}>
          Next
        </PageLink>
      </div>
    </div>
  );
}
