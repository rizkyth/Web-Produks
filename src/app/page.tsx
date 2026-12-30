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
import { MotionCard } from "@/components/ui/motion-card";
import {
  MotionBlob,
  MotionIcon,
  MotionNumber,
} from "@/components/ui/animations";
import { listProducts } from "@/lib/server/products";
import type { Product } from "@/types";

export const metadata = {
  title: "ShopHub — Discover Products You'll Love",
  description:
    "Shop over 190+ quality products across 25 categories. Beauty, fragrances, furniture, groceries and more.",
};

// Produk dibaca dari database pada setiap kunjungan, bukan saat build.
export const dynamic = "force-dynamic";

export default async function HomePage() {
  let featuredProducts: Product[] = [];
  try {
    const data = await listProducts({ q: "", category: "", limit: 8, skip: 0 });
    featuredProducts = data.products;
  } catch (error) {
    console.error(error);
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

  const features = [
    { icon: Truck, title: "Free Shipping", desc: "Orders above $50" },
    { icon: ShieldCheck, title: "Secure Payment", desc: "100% protected" },
    { icon: RotateCcw, title: "Easy Returns", desc: "30-day policy" },
    { icon: Headphones, title: "24/7 Support", desc: "Always here for you" },
  ];

  const stats = [
    { value: "190+", label: "Products" },
    { value: "25+", label: "Categories" },
    { value: "10k+", label: "Happy Customers" },
    { value: "4.8★", label: "Average Rating" },
  ];

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-primary/5 via-background to-primary/10">
        <MotionBlob className="absolute -top-20 -right-20 w-[500px] h-[500px] rounded-full bg-primary/10 blur-3xl" />
        <MotionBlob
          delay={1}
          duration={10}
          className="absolute -bottom-32 -left-20 w-[600px] h-[600px] rounded-full bg-accent/30 blur-3xl"
        />

        <div className="container mx-auto px-4 py-16 md:px-6 md:py-24 lg:py-32 relative z-10">
          <div className="mx-auto max-w-3xl text-center space-y-6">
            <MotionCard variant="fade-down" delay={0.1}>
              <Badge
                variant="secondary"
                className="mb-4 px-4 py-1.5 text-sm rounded-full border-0 bg-primary/10 text-primary"
              >
                🎉 New Arrivals Every Week
              </Badge>
            </MotionCard>

            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold leading-tight">
              <MotionCard as="span" variant="fade-up" delay={0.2} className="inline-block">
                Discover Products
              </MotionCard>
              <br />
              <span className="bg-gradient-to-r from-primary via-primary/80 to-primary/60 bg-clip-text text-transparent">
                <MotionCard as="span" variant="fade-up" delay={0.3} className="inline-block">
                  You&apos;ll Love
                </MotionCard>
              </span>
            </h1>

            <MotionCard variant="fade-up" delay={0.4}>
              <p className="text-lg text-muted-foreground mb-10 leading-relaxed">
                Shop over 190+ quality products across 25 categories. From beauty
                and fragrances to furniture and groceries — everything you need in
                one place.
              </p>
            </MotionCard>

            <MotionCard variant="fade-up" delay={0.5}>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link href="/products">
                  <Button
                    size="lg"
                    className="rounded-full px-8 h-12 text-base font-semibold w-full sm:w-auto group"
                  >
                    Browse All Products{" "}
                    <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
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
            </MotionCard>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="border-y bg-muted/30">
        <div className="container mx-auto px-4 py-10 md:px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {features.map(({ icon: Icon, title, desc }, i) => (
              <MotionCard key={title} variant="fade-up" delay={i * 0.1}>
                <div className="flex items-center gap-4 p-4 h-full">
                  <MotionIcon className="rounded-xl bg-primary/10 p-3 shrink-0">
                    <Icon className="h-6 w-6 text-primary" />
                  </MotionIcon>
                  <div>
                    <p className="font-semibold text-sm">{title}</p>
                    <p className="text-xs text-muted-foreground">{desc}</p>
                  </div>
                </div>
              </MotionCard>
            ))}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="py-16 md:py-24">
        <div className="container mx-auto px-4 md:px-6">
          <div className="flex items-end justify-between mb-10">
            <div>
              <MotionCard variant="fade-left" delay={0}>
                <h2 className="text-2xl md:text-3xl font-bold mb-2">Shop by Category</h2>
              </MotionCard>
              <MotionCard variant="fade-left" delay={0.1}>
                <p className="text-muted-foreground">
                  Browse our wide range of product categories
                </p>
              </MotionCard>
            </div>
            <Link
              href="/products"
              className="hidden md:flex items-center gap-1 text-sm font-medium hover:text-primary transition-colors group"
            >
              View All{" "}
              <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {categories.map((cat, i) => (
              <MotionCard key={cat.slug} variant="scale" delay={i * 0.06}>
                <Link href={`/products?category=${cat.slug}`}>
                  <Card className="group cursor-pointer overflow-hidden border hover:border-primary/40 hover:shadow-lg transition-all h-full p-0">
                    <div className="relative aspect-square overflow-hidden">
                      <Image
                        src={cat.image}
                        alt={cat.name}
                        fill
                        className="object-cover transition-transform duration-500 group-hover:scale-110"
                        sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 16.66vw"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
                      <div className="absolute bottom-0 left-0 right-0 p-4">
                        <span className="text-2xl inline-block">{cat.icon}</span>
                        <p className="text-white font-semibold mt-1">{cat.name}</p>
                        <p className="text-white/70 text-xs">{cat.description}</p>
                      </div>
                    </div>
                  </Card>
                </Link>
              </MotionCard>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-16 md:py-24 bg-muted/20">
        <div className="container mx-auto px-4 md:px-6">
          <div className="flex items-end justify-between mb-10">
            <div>
              <MotionCard variant="fade-left" delay={0}>
                <h2 className="text-2xl md:text-3xl font-bold mb-2">Featured Products</h2>
              </MotionCard>
              <MotionCard variant="fade-left" delay={0.1}>
                <p className="text-muted-foreground">
                  Hand-picked best sellers just for you
                </p>
              </MotionCard>
            </div>
            <Link
              href="/products"
              className="hidden md:flex items-center gap-1 text-sm font-medium hover:text-primary transition-colors group"
            >
              View All{" "}
              <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>

          {featuredProducts.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
              {featuredProducts.map((product, i) => (
                <MotionCard key={product.id} variant="fade-up" delay={(i % 4) * 0.08}>
                  <ProductCard product={product} />
                </MotionCard>
              ))}
            </div>
          ) : (
            <p className="text-center text-muted-foreground py-12">
              Gagal memuat produk. Coba lagi nanti.
            </p>
          )}

          <MotionCard variant="fade-up" delay={0.3}>
            <div className="mt-10 text-center">
              <Link href="/products">
                <Button
                  variant="outline"
                  size="lg"
                  className="rounded-full px-8 h-12 text-base group"
                >
                  See All Products{" "}
                  <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                </Button>
              </Link>
            </div>
          </MotionCard>
        </div>
      </section>

      {/* Promo Banner */}
      <section className="py-16 md:py-24">
        <div className="container mx-auto px-4 md:px-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary to-primary/80 p-8 md:p-12">
              <div className="absolute top-0 right-0 w-48 h-48 rounded-full bg-white/10 -mr-12 -mt-12 pointer-events-none" />
              <MotionCard variant="fade-right" delay={0}>
                <h3 className="text-2xl md:text-3xl font-bold text-primary-foreground mb-3">
                  Up to 30% Off
                  <br />
                  Beauty Products
                </h3>
              </MotionCard>
              <MotionCard variant="fade-right" delay={0.1}>
                <p className="text-primary-foreground/80 mb-6 max-w-sm">
                  Refresh your beauty routine with our biggest sale of the season.
                </p>
              </MotionCard>
              <MotionCard variant="fade-right" delay={0.2}>
                <Link href="/products?category=beauty">
                  <Button
                    className="bg-primary-foreground text-primary rounded-full px-6 h-10 font-semibold group"
                    size="lg"
                  >
                    Shop Beauty{" "}
                    <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
                  </Button>
                </Link>
              </MotionCard>
            </div>

            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-border to-muted">
              <div className="h-full p-8 md:p-12 flex flex-col justify-center">
                <MotionCard variant="fade-left" delay={0}>
                  <h3 className="text-2xl md:text-3xl font-bold mb-3">
                    New Arrivals
                    <br />
                    Every Week
                  </h3>
                </MotionCard>
                <MotionCard variant="fade-left" delay={0.1}>
                  <p className="text-muted-foreground mb-6 max-w-sm">
                    Stay ahead of the trend with our weekly curated drops.
                  </p>
                </MotionCard>
                <MotionCard variant="fade-left" delay={0.2}>
                  <Link href="/products">
                    <Button
                      variant="outline"
                      className="rounded-full px-6 h-10 font-semibold bg-background group"
                      size="lg"
                    >
                      Explore New{" "}
                      <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
                    </Button>
                  </Link>
                </MotionCard>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="border-y bg-primary/5 py-16 md:py-20">
        <div className="container mx-auto px-4 md:px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            {stats.map((stat, i) => (
              <div key={stat.label}>
                <MotionNumber
                  delay={i * 0.1}
                  className="text-3xl md:text-4xl font-bold text-primary"
                >
                  {stat.value}
                </MotionNumber>
                <MotionCard variant="fade-up" delay={0.15 + i * 0.1}>
                  <p className="text-muted-foreground text-sm mt-1">{stat.label}</p>
                </MotionCard>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
