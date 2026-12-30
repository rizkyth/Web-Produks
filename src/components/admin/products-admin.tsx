"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { AdminTable } from "@/components/admin/admin-table";
import { ProductForm } from "@/components/admin/product-form";
import { Button } from "@/components/ui/button";
import { categoryLabel } from "@/lib/labels";
import type { AdminProduct } from "@/lib/server/admin";
import { formatPrice } from "@/lib/utils";
import type { Category } from "@/types";

export function ProductsAdmin({
  products,
  categories,
}: {
  products: AdminProduct[];
  categories: Category[];
}) {
  const router = useRouter();
  const [editing, setEditing] = useState<AdminProduct | "new" | null>(null);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-bold">Kelola produk</h1>
        <Button size="lg" className="h-11 rounded-full px-5" onClick={() => setEditing("new")}>
          + Tambah produk
        </Button>
      </div>
      {editing && (
        <ProductForm
          key={editing === "new" ? "new" : editing.id}
          product={editing === "new" ? null : editing}
          categories={categories}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            router.refresh();
          }}
        />
      )}
      <AdminTable
        rows={products}
        columns={["Produk", "Kategori", "Harga", "Stok", "Status", "Aksi"]}
        text={(p) => `${p.title} ${categoryLabel(p.category)} ${p.brand} ${p.isActive ? "aktif" : "nonaktif"}`}
        render={(p) => (
          <>
            <td className="min-w-48 font-medium">{p.title}</td>
            <td className="whitespace-nowrap">{categoryLabel(p.category)}</td>
            <td className="tabular-nums">{formatPrice(p.price)}</td>
            <td className="tabular-nums">{p.stock}</td>
            <td>{p.isActive ? "Aktif" : <span className="text-muted-foreground">Nonaktif</span>}</td>
            <td>
              <Button variant="outline" className="h-9" onClick={() => setEditing(p)} aria-label={`Ubah ${p.title}`}>
                Ubah
              </Button>
            </td>
          </>
        )}
      />
    </div>
  );
}
