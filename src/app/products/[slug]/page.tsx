import { cache } from "react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ProductDetail } from "@/components/products/product-detail";
import { getCurrentUser } from "@/lib/server/auth";
import { orNull } from "@/lib/server/page";
import { getProduct, hasReviewed, listProducts } from "@/lib/server/products";
import { parseId } from "@/lib/server/validation";
import { isInWishlist } from "@/lib/server/wishlist";

interface Props {
  params: Promise<{ slug: string }>;
}

const RELATED = 4;

// Dipakai metadata dan halaman, tetapi database hanya dibaca sekali.
const loadProduct = cache((slug: string) =>
  orNull(async () => getProduct(parseId(slug.split("-")[0])))
);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const product = await loadProduct((await params).slug);
  if (!product) return { title: "Produk tidak ditemukan" };
  return { title: product.title, description: product.description.slice(0, 150) };
}

export default async function ProductDetailPage({ params }: Props) {
  const product = await loadProduct((await params).slug);
  if (!product) notFound();

  const [user, sameCategory] = await Promise.all([
    getCurrentUser(),
    listProducts({ q: "", category: product.category, limit: RELATED + 1, skip: 0 }),
  ]);
  const [wished, reviewed] = user
    ? await Promise.all([isInWishlist(user.id, product.id), hasReviewed(user.id, product.id)])
    : [false, false];

  return (
    <ProductDetail
      product={product}
      related={sameCategory.products.filter((p) => p.id !== product.id).slice(0, RELATED)}
      role={user?.role ?? null}
      wished={wished}
      reviewed={reviewed}
    />
  );
}
