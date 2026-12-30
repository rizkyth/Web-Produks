"use client";

import { useState } from "react";
import { ShoppingCart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { addToCart, notify, notifyError } from "@/lib/client";
import type { Product } from "@/types";

export function AddToCartButton({ product }: { product: Product }) {
  const [sending, setSending] = useState(false);
  const soldOut = product.stock < product.minimumOrderQuantity;

  const handleClick = async () => {
    setSending(true);
    try {
      await addToCart(product.id, product.minimumOrderQuantity, 1);
      notify(`${product.title} masuk ke keranjang`);
    } catch (error) {
      notifyError(error);
    }
    setSending(false);
  };

  return (
    <Button
      size="icon"
      className="size-10 shrink-0 rounded-full"
      disabled={soldOut || sending}
      onClick={handleClick}
      aria-label={soldOut ? `${product.title}: stok habis` : `Tambah ${product.title} ke keranjang`}
    >
      <ShoppingCart className="h-4 w-4" />
    </Button>
  );
}
