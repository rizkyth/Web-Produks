"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { OrderItems } from "@/components/shop/order-items";
import { CART_EVENT, send } from "@/lib/client";
import type { Cart } from "@/lib/server/cart";

export function CheckoutForm({ cart, name }: { cart: Cart; name: string }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const problems = cart.items.filter((item) => item.problem);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (sending) return;
    const data = Object.fromEntries(new FormData(e.currentTarget));
    setSending(true);
    setError(null);
    try {
      const order = await send<{ id: string }>("POST", "/api/orders", data);
      window.dispatchEvent(new Event(CART_EVENT));
      router.replace(`/orders/${order.id}?new=1`);
    } catch (caught) {
      setError((caught as Error).message);
      setSending(false);
    }
  };

  return (
    <form method="post" onSubmit={handleSubmit} className="grid items-start gap-8 lg:grid-cols-[1fr_360px]">
      <section className="space-y-5 rounded-xl border p-5">
        <h2 className="text-lg font-semibold">Data penerima</h2>
        <div className="space-y-2">
          <label htmlFor="recipientName" className="text-sm font-medium">Nama penerima</label>
          <Input id="recipientName" name="recipientName" defaultValue={name} autoComplete="name" required maxLength={100} className="h-11" />
        </div>
        <div className="space-y-2">
          <label htmlFor="phone" className="text-sm font-medium">Nomor telepon</label>
          <Input id="phone" name="phone" type="tel" autoComplete="tel" placeholder="0800-0000-0000" required maxLength={20} className="h-11" />
        </div>
        <div className="space-y-2">
          <label htmlFor="address" className="text-sm font-medium">Alamat lengkap</label>
          <Textarea id="address" name="address" autoComplete="street-address" placeholder="Jalan, nomor, kota, kode pos" required maxLength={500} className="min-h-24" />
        </div>
      </section>

      <section className="space-y-4 rounded-xl border p-5">
        <h2 className="text-lg font-semibold">Pesanan Anda</h2>
        <OrderItems items={cart.items} total={cart.total} />
        {(error || problems.length > 0) && (
          <div role="alert" className="space-y-1 text-sm text-[#b91c1c] dark:text-destructive">
            {error ? <p>{error}</p> : problems.map((item) => <p key={item.productId}>{item.title}: {item.problem}.</p>)}
            <Link href="/cart" className="font-medium underline">Kembali ke keranjang</Link>
          </div>
        )}
        <Button type="submit" size="lg" disabled={sending || problems.length > 0} className="h-11 w-full rounded-full">
          {sending ? "Memproses…" : "Buat pesanan"}
        </Button>
        <p className="text-xs text-muted-foreground">Tidak ada pembayaran sungguhan.</p>
      </section>
    </form>
  );
}
