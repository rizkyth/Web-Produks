import Image from "next/image";
import { formatPrice } from "@/lib/utils";

interface Item {
  productId: number;
  title: string;
  thumbnail: string;
  quantity: number;
  subtotal: number;
}

export function OrderItems({ items, total }: { items: Item[]; total: number }) {
  return (
    <div className="space-y-3 text-sm">
      {items.map((item) => (
        <div key={item.productId} className="flex items-center gap-3">
          <div className="relative size-12 shrink-0 overflow-hidden rounded-md bg-muted">
            <Image src={item.thumbnail} alt="" fill sizes="48px" className="object-cover" />
          </div>
          <span className="min-w-0 flex-1 break-words">{item.title} × {item.quantity}</span>
          <span className="tabular-nums">{formatPrice(item.subtotal)}</span>
        </div>
      ))}
      <p className="flex justify-between border-t pt-3 text-base font-bold">
        <span>Total</span>
        <span>{formatPrice(total)}</span>
      </p>
    </div>
  );
}
