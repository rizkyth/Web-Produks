import type { Metadata } from "next";
import { CheckoutForm } from "@/components/shop/checkout-form";
import { EmptyState } from "@/components/shop/empty-state";
import { getCart } from "@/lib/server/cart";
import { requirePageUser } from "@/lib/server/page";

export const metadata: Metadata = { title: "Checkout" };

export default async function CheckoutPage() {
  const user = await requirePageUser("customer", "/checkout");
  const cart = await getCart(user.id);
  return (
    <div className="container mx-auto max-w-6xl px-4 py-10 md:px-6">
      <h1 className="mb-8 text-3xl font-bold">Checkout</h1>
      {cart.items.length > 0 ? (
        <CheckoutForm cart={cart} name={user.name} />
      ) : (
        <EmptyState message="Tidak ada produk untuk dipesan." />
      )}
    </div>
  );
}
