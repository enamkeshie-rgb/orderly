import Link from "next/link";

export default function Home() {
  return (
    <main className="min-h-screen bg-zinc-50 p-8 text-zinc-950">
      <div className="mx-auto flex max-w-3xl flex-col gap-4">
        <p className="text-sm font-medium uppercase tracking-[0.2em] text-zinc-500">Orderly</p>
        <h1 className="text-3xl font-semibold tracking-tight">Order management for Ghana&apos;s student sellers</h1>
        <p className="max-w-xl text-base text-zinc-600">
          Browse an entrepreneur&apos;s catalogue, log orders, track payments, and keep inventory updates all in one place.
          Already ordered?{" "}
          <Link href="/track" className="font-medium text-indigo-600 hover:underline">
            Track your order
          </Link>
          .
        </p>
      </div>
    </main>
  );
}
