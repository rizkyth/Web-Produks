import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { ProductCard } from "@/components/products/product-card";
import {
  ArrowRight,
  ShieldCheck,
  Truck,
  Headphones,
  RotateCcw,
} from "lucide-react";
import { fetchProducts } from "@/lib/api";
import type { Product } from "@/types";

export const metadata = {
  title: "ShopHub — Discover Products You'll Love",
  description:
    "Shop over 190+ quality products across 25 categories. Beauty, fragrances, furniture, groceries and more.",
};

export default async function HomePage() {
  let featuredProducts: Product[] = [];
  try {
    const data = await fetchProducts({ limit: 8, skip: 0 });
    featuredProducts = data.products;
  } catch {
    featuredProducts = [];
  }

  const categories = [
    {
      slug: "beauty",
      name: "Beauty",
      icon: "💄",
      description: "Skincare & Cosmetics",
      image:
        "https://cdn.dummyjson.com/product-images/beauty/essence-mascara-lash-princess/1.webp",
    },
    {
      slug: "fragrances",
      name: "Fragrances",
      icon: "🌸",
      description: "Perfumes & Body Spray",
      image:
        "https://cdn.dummyjson.com/product-images/fragrances/calvin-klein-ck-one/1.webp",
    },
    {
      slug: "furniture",
      name: "Furniture",
      icon: "🪑",
      description: "Home & Office",
      image:
        "https://cdn.dummyjson.com/product-images/furniture/knoll-saarinen-executive-conference-chair/1.webp",
    },
    {
      slug: "groceries",
      name: "Groceries",
      icon: "🛒",
      description: "Fresh & Everyday",
      image: "https://cdn.dummyjson.com/product-images/groceries/apple/1.webp",
    },
    {
      slug: "smartphones",
      name: "Smartphones",
      icon: "📱",
      description: "Latest Devices",
      image:
        "https://cdn.dummyjson.com/product-images/smartphones/iphone-x/thumbnail.webp",
    },
    {
      slug: "womens-dresses",
      name: "Womens Dresses",
      icon: "👗",
      description: "Trending Styles",
      image:
        "https://cdn.dummyjson.com/product-images/womens-dresses/black-women's-gown/1.webp",
    },
  ];

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-primary/5 via-background to-primary/10">
        <div className="container mx-auto px-4 py-16 md:px-6 md:py-24 lg:py-32">
          <div className="mx-auto max-w-3xl text-center">
            <Badge
              variant="secondary"
              className="mb-6 px-4 py-1.5 text-sm rounded-full border-0 bg-primary/10 text-primary"
            >
              🎉 New Arrivals Every Week
            </Badge>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold leading-tight mb-6">
              Discover Products
              <br />
              <span className="bg-gradient-to-r from-primary via-primary/80 to-primary/60 bg-clip-text text-transparent">
                You&apos;ll Love
              </span>
            </h1>
            <p className="text-lg text-muted-foreground mb-10 leading-relaxed">
              Shop over 190+ quality products across 25 categories. From beauty
              and fragrances to furniture and groceries — everything you need in
              one place.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/products">
                <Button
                  size="lg"
                  className="rounded-full px-8 h-12 text-base font-semibold w-full sm:w-auto"
                >
                  Browse All Products <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
              <Link href="/products?category=beauty">
                <Button
                  size="lg"
                  variant="outline"
                  className="rounded-full px-8 h-12 text-base font-semibold w-full sm:w-auto"
                >
                  Explore Beauty
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="border-y bg-muted/30">
        <div className="container mx-auto px-4 py-10 md:px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {[
              { icon: Truck, title: "Free Shipping", desc: "Orders above $50" },
              { icon: ShieldCheck, title: "Secure Payment", desc: "100% protected" },
              { icon: RotateCcw, title: "Easy Returns", desc: "30-day policy" },
              { icon: Headphones, title: "24/7 Support", desc: "Always here for you" },
            ].map(({ icon: Icon, title, desc }) => (
              <div key={title} className="flex items-center gap-4 p-4">
                <div className="rounded-xl bg-primary/10 p-3">
                  <Icon className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <p className="font-semibold text-sm">{title}</p>
                  <p className="text-xs text-muted-foreground">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="py-16 md:py-24">
        <div className="container mx-auto px-4 md:px-6">
          <div className="flex items-end justify-between mb-10">
            <div>
              <h2 className="text-2xl md:text-3xl font-bold mb-2">Shop by Category</h2>
              <p className="text-muted-foreground">
                Browse our wide range of product categories
              </p>
            </div>
            <Link
              href="/products"
              className="hidden md:flex items-center gap-1 text-sm font-medium hover:text-primary transition-colors"
            >
              View All <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {categories.map((cat) => (
              <Link key={cat.slug} href={`/products?category=${cat.slug}`}>
                <Card className="group cursor-pointer overflow-hidden border hover:border-primary/40 hover:shadow-md transition-all h-full p-0">
                  <div className="relative aspect-square overflow-hidden">
                    <Image
                      src={cat.image}
                      alt={cat.name}
                      fill
                      className="object-cover transition-transform duration-300 group-hover:scale-110"
                      sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 16.66vw"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
                    <div className="absolute bottom-0 left-0 right-0 p-4">
                      <span className="text-2xl">{cat.icon}</span>
                      <p className="text-white font-semibold mt-1">{cat.name}</p>
                      <p className="text-white/70 text-xs">{cat.description}</p>
                    </div>
                  </div>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-16 md:py-24 bg-muted/20">
        <div className="container mx-auto px-4 md:px-6">
          <div className="flex items-end justify-between mb-10">
            <div>
              <h2 className="text-2xl md:text-3xl font-bold mb-2">Featured Products</h2>
              <p className="text-muted-foreground">
                Hand-picked best sellers just for you
              </p>
            </div>
            <Link
              href="/products"
              className="hidden md:flex items-center gap-1 text-sm font-medium hover:text-primary transition-colors"
            >
              View All <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {featuredProducts.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
              {featuredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <p className="text-center text-muted-foreground py-12">
              Gagal memuat produk. Coba lagi nanti.
            </p>
          )}

          <div className="mt-10 text-center">
            <Link href="/products">
              <Button variant="outline" size="lg" className="rounded-full px-8 h-12 text-base">
                See All Products <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Promo Banner */}
      <section className="py-16 md:py-24">
        <div className="container mx-auto px-4 md:px-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary to-primary/80 p-8 md:p-12">
              <h3 className="text-2xl md:text-3xl font-bold text-primary-foreground mb-3">
                Up to 30% Off
                <br />
                Beauty Products
              </h3>
              <p className="text-primary-foreground/80 mb-6 max-w-sm">
                Refresh your beauty routine with our biggest sale of the season.
              </p>
              <Link href="/products?category=beauty">
                <Button
                  className="bg-primary-foreground text-primary rounded-full px-6 h-10 font-semibold"
                  size="lg"
                >
                  Shop Beauty
                </Button>
              </Link>
            </div>
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-muted-foreground to-muted">
              <div className="h-full p-8 md:p-12 flex flex-col justify-center">
                <h3 className="text-2xl md:text-3xl font-bold mb-3">
                  New Arrivals
                  <br />
                  Every Week
                </h3>
                <p className="text-muted-foreground mb-6 max-w-sm">
                  Stay ahead of the trend with our weekly curated drops.
                </p>
                <Link href="/products">
                  <Button
                    variant="outline"
                    className="rounded-full px-6 h-10 font-semibold bg-background"
                    size="lg"
                  >
                    Explore New
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="border-y bg-primary/5 py-16 md:py-20">
        <div className="container mx-auto px-4 md:px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            {[
              { value: "190+", label: "Products" },
              { value: "25+", label: "Categories" },
              { value: "10k+", label: "Happy Customers" },
              { value: "4.8★", label: "Average Rating" },
            ].map((stat) => (
              <div key={stat.label}>
                <p className="text-3xl md:text-4xl font-bold text-primary">
                  {stat.value}
                </p>
                <p className="text-muted-foreground text-sm mt-1">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
