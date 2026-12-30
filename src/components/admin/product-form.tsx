"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { notify, send } from "@/lib/client";
import { shrinkImage } from "@/lib/image";
import { categoryLabel } from "@/lib/labels";
import type { AdminProduct } from "@/lib/server/admin";
import type { Category } from "@/types";

const NUMBERS = [
  { name: "price", label: "Harga ($)", min: 0.01, max: 1_000_000, step: "0.01", initial: "" },
  { name: "discountPercentage", label: "Diskon (%)", min: 0, max: 100, step: "0.01", initial: 0 },
  { name: "stock", label: "Stok", min: 0, max: 1_000_000, step: "1", initial: "" },
  { name: "minimumOrderQuantity", label: "Minimal beli", min: 1, max: 10_000, step: "1", initial: 1 },
] as const;

export function ProductForm({
  product,
  categories,
  onClose,
  onSaved,
}: {
  product: AdminProduct | null;
  categories: Category[];
  onClose: () => void;
  onSaved: () => void;
}) {
  const formRef = useRef<HTMLFormElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    formRef.current?.scrollIntoView({ block: "center" });
    formRef.current?.querySelector("input")?.focus();
  }, []);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const text = (name: string) => String(data.get(name)).trim();
    setSending(true);
    setError(null);
    try {
      const values = {
        title: text("title"),
        category: text("category"),
        brand: text("brand"),
        description: text("description"),
        price: Number(text("price")),
        discountPercentage: Number(text("discountPercentage")),
        stock: Number(text("stock")),
        minimumOrderQuantity: Number(text("minimumOrderQuantity")),
        isActive: data.get("isActive") === "on",
      };
      const photo = data.get("photo") as File;
      const image = photo.size > 0 ? { image: await shrinkImage(photo) } : {};

      if (product) {
        // Hanya kirim yang berubah, agar stok yang baru berkurang tidak tertimpa.
        const changes = Object.fromEntries(
          Object.entries(values).filter(([key, value]) => product[key as keyof typeof values] !== value)
        );
        if (Object.keys({ ...changes, ...image }).length > 0) {
          await send("PATCH", `/api/admin/products/${product.id}`, { ...changes, ...image });
        }
      } else {
        await send("POST", "/api/admin/products", { ...values, ...image });
      }
      notify("Produk disimpan");
      onSaved();
    } catch (caught) {
      setError((caught as Error).message);
      setSending(false);
    }
  };

  return (
    <form ref={formRef} method="post" onSubmit={handleSubmit} className="space-y-4 rounded-xl border p-5">
      <h2 className="text-lg font-semibold">{product ? "Ubah" : "Tambah"} produk</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="space-y-2 text-sm font-medium">
          Nama produk
          <Input name="title" defaultValue={product?.title} required maxLength={200} className="h-11" />
        </label>
        <label className="space-y-2 text-sm font-medium">
          Kategori
          <select
            name="category"
            defaultValue={product?.category}
            className="block h-11 w-full rounded-lg border border-input bg-background px-2.5"
          >
            {categories.map((category) => (
              <option key={category.slug} value={category.slug}>{categoryLabel(category.slug)}</option>
            ))}
          </select>
        </label>
      </div>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {NUMBERS.map(({ name, label, initial, ...limits }) => (
          <label key={name} className="space-y-2 text-sm font-medium">
            {label}
            <Input type="number" name={name} defaultValue={product?.[name] ?? initial} required {...limits} className="h-11" />
          </label>
        ))}
      </div>
      <label className="block space-y-2 text-sm font-medium">
        Brand (opsional)
        <Input name="brand" defaultValue={product?.brand} maxLength={100} className="h-11" />
      </label>
      <label className="block space-y-2 text-sm font-medium">
        Deskripsi
        <Textarea name="description" defaultValue={product?.description} required maxLength={5000} className="min-h-24" />
      </label>
      <label className="block space-y-2 text-sm font-medium">
        {product ? "Ganti foto utama (opsional)" : "Foto produk"}
        <input
          type="file"
          name="photo"
          accept="image/png,image/jpeg,image/webp"
          required={!product}
          className="block w-full text-sm file:mr-3 file:h-10 file:rounded-lg file:border file:bg-muted file:px-3"
        />
      </label>
      <label className="flex items-center gap-2 text-sm font-medium">
        <input type="checkbox" name="isActive" defaultChecked={product?.isActive ?? true} className="size-4" />
        Tampilkan di toko
      </label>
      {error && <p role="alert" className="text-sm text-[#b91c1c] dark:text-destructive">{error}</p>}
      <div className="flex gap-3">
        <Button type="submit" size="lg" disabled={sending} className="h-11 rounded-full px-6">
          {sending ? "Menyimpan…" : "Simpan"}
        </Button>
        <Button type="button" variant="outline" size="lg" className="h-11 rounded-full px-6" onClick={onClose}>
          Batal
        </Button>
      </div>
    </form>
  );
}
