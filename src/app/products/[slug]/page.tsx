import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ProductDetail } from "@/components/products/product-detail";
import { fetchProductById } from "@/lib/api";

interface Props {
  params: Promise<{ slug: string }>;
}

// Dynamic routes — cannot pre-render at build time since slugs come from external API
export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const id = parseInt(slug.split("-")[0], 10);
  if (isNaN(id)) return { title: "Product — ShopHub" };

  try {
    const product = await fetchProductById(id);
    return {
      title: `${product.title} — ShopHub`,
      description: product.description.slice(0, 150),
    };
  } catch {
    return { title: "Product — ShopHub" };
  }
}

export default async function ProductDetailPage({ params }: Props) {
  const { slug } = await params;
  const id = parseInt(slug.split("-")[0], 10);

  if (isNaN(id)) notFound();

  const product = await fetchProductById(id).catch(() => null);
  if (!product) notFound();

  return <ProductDetail product={product} />;
}
