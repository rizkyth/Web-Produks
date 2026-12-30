import type { Metadata } from "next";
import { EmptyState } from "@/components/shop/empty-state";
import { getCurrentUser } from "@/lib/server/auth";

export const metadata: Metadata = { title: "Akses ditolak" };

export default async function DeniedPage() {
  const isAdmin = (await getCurrentUser())?.role === "admin";
  return (
    <div className="container mx-auto max-w-3xl px-4 py-10 md:px-6">
      <h1 className="mb-8 text-3xl font-bold">{isAdmin ? "Khusus pelanggan" : "Akses ditolak"}</h1>
      {isAdmin ? (
        <EmptyState message="Akun admin tidak dipakai untuk berbelanja." href="/admin/products" action="Buka halaman admin" />
      ) : (
        <EmptyState message="Halaman ini hanya untuk admin." href="/" action="Ke beranda" />
      )}
    </div>
  );
}
