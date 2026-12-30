"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Button, buttonVariants } from "@/components/ui/button";
import { EmptyState } from "@/components/shop/empty-state";
import { QuantityStepper } from "@/components/shop/quantity-stepper";
import { CART_EVENT, notify, notifyError, send } from "@/lib/client";
import type { Cart } from "@/lib/server/cart";
import { cn, formatPrice, productPath } from "@/lib/utils";

export function CartView({ cart }: { cart: Cart }) {
  const router = useRouter();
  const [sending, setSending] = useState(false);
  const [refreshing, startTransition] = useTransition();
  const busy = sending || refreshing;

  const change = async (method: "PUT" | "DELETE", productId: number, quantity?: number) => {
    setSending(true);
    try {
      await send(method, `/api/cart/${productId}`, quantity && { quantity });
      if (method === "DELETE") notify("Produk dihapus dari keranjang");
    } catch (error) {
      notifyError(error);
    }
    window.dispatchEvent(new Event(CART_EVENT));
    startTransition(() => router.refresh());
    setSending(false);
  };

  if (cart.items.length === 0) return <EmptyState message="Keranjang Anda masih kosong." />;
  const blocked = cart.items.some((item) => item.problem);

  return (
    <div className="grid items-start gap-8 lg:grid-cols-[1fr_320px]">
      <div>
        <ul className="divide-y border-y">
          {cart.items.map((item) => (
            <li key={item.productId} className="flex flex-wrap items-center gap-4 py-4">
              <div className="relative size-20 shrink-0 overflow-hidden rounded-lg bg-muted">
                <Image src={item.thumbnail} alt="" fill sizes="80px" className="object-cover" />
              </div>
              <div className="min-w-40 flex-1 space-y-1">
                <Link href={productPath({ id: item.productId, title: item.title })} className="font-semibold hover:underline">
                  {item.title}
                </Link>
                <p className="text-sm text-muted-foreground">{formatPrice(item.unitPrice)} per buah</p>
                {item.problem && (
                  <p className="text-sm font-medium text-[#b91c1c] dark:text-destructive">{item.problem}</p>
                )}
              </div>
              <QuantityStepper
                title={item.title}
                quantity={item.quantity}
                min={item.minimumOrderQuantity}
                max={item.stock}
                disabled={busy}
                onChange={(quantity) => change("PUT", item.productId, quantity)}
              />
              <span className="min-w-20 text-right font-semibold tabular-nums">{formatPrice(item.subtotal)}</span>
              <Button
                variant="ghost"
                className="h-9"
                disabled={busy}
                onClick={() => change("DELETE", item.productId)}
                aria-label={`Hapus ${item.title}`}
              >
                Hapus
              </Button>
            </li>
          ))}
        </ul>
        <Link href="/products" className="mt-5 inline-block text-sm font-medium underline">
          ← Lanjut belanja
        </Link>
      </div>

      <section className="space-y-4 rounded-xl border p-5">
        <h2 className="text-lg font-semibold">Ringkasan</h2>
        <p className="flex justify-between text-sm">
          <span>Jumlah barang</span>
          <span>{cart.count}</span>
        </p>
        <p className="flex justify-between border-t pt-4 font-bold">
          <span>Total</span>
          <span>{formatPrice(cart.total)}</span>
        </p>
        {blocked ? (
          <p className="text-sm text-[#b91c1c] dark:text-destructive">
            Perbaiki produk yang ditandai sebelum checkout.
          </p>
        ) : (
          <Link href="/checkout" className={cn(buttonVariants({ size: "lg" }), "h-11 w-full rounded-full")}>
            Checkout
          </Link>
        )}
      </section>
    </div>
  );
}
