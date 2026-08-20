import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Orderly",
  description: "Browse, order, and track deliveries from Orderly sellers.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-white text-zinc-950">{children}</body>
    </html>
  );
}
