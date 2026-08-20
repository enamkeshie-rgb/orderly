"use client";

import { MessageCircle } from "lucide-react";

export interface StoreHeaderInfo {
  name: string;
  description: string | null;
  logo_url: string | null;
  contact_phone: string | null;
}

export function StoreHeader({ store }: { store: StoreHeaderInfo }) {
  const whatsappHref = store.contact_phone
    ? `https://wa.me/${store.contact_phone.replace(/[^0-9]/g, "")}`
    : null;

  return (
    <div className="border-b border-zinc-200 bg-white">
      <div className="mx-auto flex max-w-5xl flex-col gap-4 px-4 py-8 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          {store.logo_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={store.logo_url} alt="" className="h-14 w-14 rounded-full border border-zinc-200 object-cover" />
          ) : (
            <div className="h-14 w-14 rounded-full bg-indigo-100" />
          )}
          <div>
            <h1 className="text-xl font-semibold text-zinc-900">{store.name}</h1>
            {store.description && <p className="max-w-md text-sm text-zinc-500">{store.description}</p>}
          </div>
        </div>
        {whatsappHref && (
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 self-start rounded-md border border-emerald-200 bg-emerald-50 px-4 py-2 text-sm font-medium text-emerald-700 hover:bg-emerald-100"
          >
            <MessageCircle size={16} />
            WhatsApp us
          </a>
        )}
      </div>
    </div>
  );
}
