import type { Metadata } from "next";
import { CartView } from "@/components/shop/cart-view";
import { getCart } from "@/lib/server/cart";
import { requirePageUser } from "@/lib/server/page";

export const metadata: Metadata = { title: "Keranjang" };

export default async function CartPage() {
  const user = await requirePageUser("customer", "/cart");
  return (
    <div className="container mx-auto max-w-6xl px-4 py-10 md:px-6">
      <h1 className="mb-8 text-3xl font-bold">Keranjang</h1>
      <CartView cart={await getCart(user.id)} />
    </div>
  );
}
