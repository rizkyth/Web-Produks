"use client";

import { useState } from "react";
import { Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { QuantityStepper } from "@/components/shop/quantity-stepper";
import { addToCart, notify, notifyError, send } from "@/lib/client";
import type { Product } from "@/types";

export function PurchasePanel({ product, wished }: { product: Product; wished: boolean }) {
  const min = product.minimumOrderQuantity;
  const soldOut = product.stock < min;
  const [quantity, setQuantity] = useState(min);
  const [saved, setSaved] = useState(wished);
  const [sending, setSending] = useState(false);

  const run = async (action: () => Promise<void>) => {
    setSending(true);
    await action().catch(notifyError);
    setSending(false);
  };

  return (
    <div className="space-y-4 pt-2">
      {!soldOut && (
        <div className="flex items-center gap-3 text-sm">
          Jumlah
          <QuantityStepper
            title={product.title}
            quantity={quantity}
            min={min}
            max={product.stock}
            onChange={setQuantity}
          />
        </div>
      )}
      <div className="flex gap-3">
        <Button
          size="lg"
          className="h-11 flex-1 rounded-full font-semibold"
          disabled={soldOut || sending}
          onClick={() =>
            run(async () => {
              await addToCart(product.id, quantity, quantity);
              notify(`${product.title} masuk ke keranjang`);
            })
          }
        >
          {soldOut ? "Stok habis" : "Tambah ke keranjang"}
        </Button>
        <Button
          size="lg"
          variant="outline"
          className="h-11 rounded-full px-5 font-semibold"
          aria-pressed={saved}
          disabled={sending}
          onClick={() =>
            run(async () => {
              await send(saved ? "DELETE" : "PUT", `/api/wishlist/${product.id}`);
              setSaved(!saved);
              notify(saved ? "Dihapus dari wishlist" : "Disimpan ke wishlist");
            })
          }
        >
          <Heart className={saved ? "fill-current" : ""} />
          {saved ? "Tersimpan" : "Simpan"}
        </Button>
      </div>
    </div>
  );
}
