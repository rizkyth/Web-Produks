import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { ProductCard } from "@/components/products/product-card";
import {
  ArrowRight,
  Heart,
  PackageCheck,
  History,
  Star,
} from "lucide-react";
import { MotionCard } from "@/components/ui/motion-card";
import {
  MotionBlob,
  MotionIcon,
  MotionNumber,
} from "@/components/ui/animations";
import { getStoreStats, listProducts } from "@/lib/server/products";
import type { Product } from "@/types";

export const metadata = {
  title: "ShopHub — Temukan Produk yang Anda Suka",
  description:
    "Belanja lebih dari 190 produk dalam 24 kategori: kecantikan, parfum, furnitur, bahan makanan, dan lainnya.",
};

// Produk dibaca dari database pada setiap kunjungan, bukan saat build.
export const dynamic = "force-dynamic";

export default async function HomePage() {
  let featuredProducts: Product[] = [];
  let stats: { value: string; label: string }[] = [];
  try {
    const [data, store] = await Promise.all([
      listProducts({ q: "", category: "", limit: 8, skip: 0 }),
      getStoreStats(),
    ]);
    featuredProducts = data.products;
    stats = [
      { value: String(store.products), label: "Produk" },
      { value: String(store.categories), label: "Kategori" },
      { value: String(store.reviews), label: "Ulasan" },
      { value: `${store.rating.toFixed(1)}★`, label: "Rating Rata-rata" },
    ];
  } catch (error) {
    // Tanpa database, beranda tetap tampil tanpa produk dan angka toko.
    console.error(error);
  }

  const categories = [
    {
      slug: "beauty",
      name: "Kecantikan",
      icon: "💄",
      description: "Kosmetik & riasan",
      image:
        "https://cdn.dummyjson.com/product-images/beauty/essence-mascara-lash-princess/1.webp",
    },
    {
      slug: "fragrances",
      name: "Parfum",
      icon: "🌸",
      description: "Wewangian pilihan",
      image:
        "https://cdn.dummyjson.com/product-images/fragrances/calvin-klein-ck-one/1.webp",
    },
    {
      slug: "furniture",
      name: "Furnitur",
      icon: "🪑",
      description: "Rumah & kantor",
      image:
        "https://cdn.dummyjson.com/product-images/furniture/knoll-saarinen-executive-conference-chair/1.webp",
    },
    {
      slug: "groceries",
      name: "Bahan Makanan",
      icon: "🛒",
      description: "Segar setiap hari",
      image: "https://cdn.dummyjson.com/product-images/groceries/apple/1.webp",
    },
    {
      slug: "smartphones",
      name: "Ponsel",
      icon: "📱",
      description: "Perangkat terbaru",
      image:
        "https://cdn.dummyjson.com/product-images/smartphones/iphone-x/thumbnail.webp",
    },
    {
      slug: "womens-dresses",
      name: "Gaun Wanita",
      icon: "👗",
      description: "Gaya terkini",
      image:
        "https://cdn.dummyjson.com/product-images/womens-dresses/black-women's-gown/1.webp",
    },
  ];

  const features = [
    { icon: PackageCheck, title: "Stok Diperiksa", desc: "Setiap kali checkout" },
    { icon: History, title: "Riwayat Pesanan", desc: "Status bisa dipantau" },
    { icon: Heart, title: "Wishlist", desc: "Simpan produk favorit" },
    { icon: Star, title: "Ulasan Pelanggan", desc: "Rating 1 sampai 5" },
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
                🛍️ Belanja mudah di satu tempat
              </Badge>
            </MotionCard>

            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold leading-tight">
              <MotionCard as="span" variant="fade-up" delay={0.2} className="inline-block">
                Temukan Produk
              </MotionCard>
              <br />
              <span className="bg-gradient-to-r from-primary via-primary/80 to-primary/60 bg-clip-text text-transparent">
                <MotionCard as="span" variant="fade-up" delay={0.3} className="inline-block">
                  yang Anda Suka
                </MotionCard>
              </span>
            </h1>

            <MotionCard variant="fade-up" delay={0.4}>
              <p className="text-lg text-muted-foreground mb-10 leading-relaxed">
                Belanja lebih dari 190 produk dalam 24 kategori. Dari kecantikan dan
                parfum hingga furnitur dan bahan makanan, semuanya ada di satu
                tempat.
              </p>
            </MotionCard>

            <MotionCard variant="fade-up" delay={0.5}>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link href="/products">
                  <Button
                    size="lg"
                    className="rounded-full px-8 h-12 text-base font-semibold w-full sm:w-auto group"
                  >
                    Lihat Semua Produk{" "}
                    <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                  </Button>
                </Link>
                <Link href="/products?category=beauty">
                  <Button
                    size="lg"
                    variant="outline"
                    className="rounded-full px-8 h-12 text-base font-semibold w-full sm:w-auto"
                  >
                    Produk Kecantikan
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
                <div className="flex items-center gap-3 sm:gap-4 sm:p-4 h-full">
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
                <h2 className="text-2xl md:text-3xl font-bold mb-2">Belanja per Kategori</h2>
              </MotionCard>
              <MotionCard variant="fade-left" delay={0.1}>
                <p className="text-muted-foreground">
                  Jelajahi beragam kategori produk kami
                </p>
              </MotionCard>
            </div>
            <Link
              href="/products"
              className="hidden md:flex items-center gap-1 text-sm font-medium hover:text-primary transition-colors group"
            >
              Lihat Semua{" "}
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
                <h2 className="text-2xl md:text-3xl font-bold mb-2">Produk Pilihan</h2>
              </MotionCard>
              <MotionCard variant="fade-left" delay={0.1}>
                <p className="text-muted-foreground">
                  Sebagian produk dari katalog kami
                </p>
              </MotionCard>
            </div>
            <Link
              href="/products"
              className="hidden md:flex items-center gap-1 text-sm font-medium hover:text-primary transition-colors group"
            >
              Lihat Semua{" "}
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
                  Lihat Semua Produk{" "}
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
                  Rawat Diri dengan
                  <br />
                  Produk Kecantikan
                </h3>
              </MotionCard>
              <MotionCard variant="fade-right" delay={0.1}>
                <p className="text-primary-foreground/80 mb-6 max-w-sm">
                  Lihat maskara, lipstik, dan riasan lain di kategori Kecantikan.
                </p>
              </MotionCard>
              <MotionCard variant="fade-right" delay={0.2}>
                <Link href="/products?category=beauty">
                  <Button
                    className="bg-primary-foreground text-primary rounded-full px-6 h-10 font-semibold group"
                    size="lg"
                  >
                    Belanja Sekarang{" "}
                    <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
                  </Button>
                </Link>
              </MotionCard>
            </div>

            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-border to-muted">
              <div className="h-full p-8 md:p-12 flex flex-col justify-center">
                <MotionCard variant="fade-left" delay={0}>
                  <h3 className="text-2xl md:text-3xl font-bold mb-3">
                    Semua Kategori
                    <br />
                    dalam Satu Katalog
                  </h3>
                </MotionCard>
                <MotionCard variant="fade-left" delay={0.1}>
                  <p className="text-muted-foreground mb-6 max-w-sm">
                    Cari berdasarkan nama, lalu saring menurut kategori.
                  </p>
                </MotionCard>
                <MotionCard variant="fade-left" delay={0.2}>
                  <Link href="/products">
                    <Button
                      variant="outline"
                      className="rounded-full px-6 h-10 font-semibold bg-background group"
                      size="lg"
                    >
                      Buka Katalog{" "}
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
      {stats.length > 0 && (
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
      )}
    </div>
  );
}
