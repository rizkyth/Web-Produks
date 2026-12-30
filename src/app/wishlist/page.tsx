import type { Metadata } from "next";
import { ProductCard } from "@/components/products/product-card";
import { EmptyState } from "@/components/shop/empty-state";
import { RemoveWishButton } from "@/components/shop/remove-wish-button";
import { requirePageUser } from "@/lib/server/page";
import { getWishlist } from "@/lib/server/wishlist";

export const metadata: Metadata = { title: "Wishlist" };

export default async function WishlistPage() {
  const user = await requirePageUser("customer", "/wishlist");
  const products = await getWishlist(user.id);
  return (
    <div className="container mx-auto px-4 py-10 md:px-6">
      <h1 className="mb-8 text-3xl font-bold">Wishlist</h1>
      {products.length === 0 ? (
        <EmptyState message="Belum ada produk yang disimpan." />
      ) : (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 md:gap-6 lg:grid-cols-4">
          {products.map((product) => (
            <div key={product.id} className="flex flex-col gap-2">
              <div className="flex-1">
                <ProductCard product={product} />
              </div>
              <RemoveWishButton productId={product.id} title={product.title} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
