import type { Metadata } from "next";
import { EmptyState } from "@/components/shop/empty-state";

export const metadata: Metadata = { title: "Halaman tidak ditemukan" };

export default function NotFound() {
  return (
    <div className="container mx-auto max-w-3xl px-4 py-14 md:px-6">
      <h1 className="mb-8 text-3xl font-bold">Halaman tidak ditemukan</h1>
      <EmptyState message="Halaman atau produk ini tidak ada, atau sudah tidak dijual." />
    </div>
  );
}
