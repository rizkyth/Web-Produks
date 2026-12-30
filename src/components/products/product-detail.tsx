import { Star, Package, Clock, ShieldCheck, Truck } from "lucide-react";
import { ProductCard } from "@/components/products/product-card";
import { PurchasePanel } from "@/components/shop/purchase-panel";
import { ReviewForm } from "@/components/shop/review-form";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { ProductGallery } from "@/components/products/product-gallery";
import Link from "next/link";
import { categoryLabel, infoLabel } from "@/lib/labels";
import type { Product, ProductDetail as Detail } from "@/types";
import { cn, formatDate, formatPrice, productPath } from "@/lib/utils";

interface ProductDetailProps {
  product: Detail;
  related: Product[];
  role: "customer" | "admin" | null;
  wished: boolean;
  reviewed: boolean;
}

export function ProductDetail({ product, related, role, wished, reviewed }: ProductDetailProps) {
  const soldOut = product.stock < product.minimumOrderQuantity;
  const stockLabel = soldOut
    ? "Stok habis"
    : product.availabilityStatus === "Low Stock"
      ? "Stok menipis"
      : "Stok tersedia";


  return (
    <div className="container mx-auto px-4 py-8 md:py-12 md:px-6 max-w-7xl">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-sm text-muted-foreground mb-8">
        <Link href="/" className="hover:text-foreground transition-colors">Beranda</Link>
        <span>/</span>
        <Link href="/products" className="hover:text-foreground transition-colors">Produk</Link>
        <span>/</span>
        <span className="text-foreground font-medium truncate max-w-[200px]">{product.title}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
        {/* Image gallery */}
        <ProductGallery
          key={product.id}
          images={product.images.length > 0 ? product.images : [product.thumbnail]}
          title={product.title}
        />

        {/* Product info */}
        <div className="space-y-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Badge variant="secondary" className="text-xs">
                {categoryLabel(product.category)}
              </Badge>
              <Badge
                variant={stockLabel === "Stok tersedia" ? "outline" : "destructive"}
                className="text-xs"
              >
                {stockLabel}
              </Badge>
            </div>
            <h1 className="text-2xl md:text-3xl font-bold leading-tight">{product.title}</h1>
            {product.brand && (
              <p className="text-sm text-muted-foreground mt-2">Brand: <span className="font-medium text-foreground">{product.brand}</span></p>
            )}
            <p className="text-sm text-muted-foreground">SKU: <code className="bg-muted px-1.5 py-0.5 rounded text-xs font-mono">{product.sku}</code></p>
          </div>

          <Separator />

          {/* Rating */}
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  className={cn(
                    "h-5 w-5",
                    i < Math.round(product.rating)
                      ? "fill-current text-[#d97706] dark:text-amber-400"
                      : "fill-muted text-muted-foreground"
                  )}
                />
              ))}
            </div>
            <span className="text-sm font-medium">{product.rating.toFixed(2)}</span>
            <span className="text-sm text-muted-foreground">({product.reviews.length} ulasan)</span>
          </div>

          <Separator />

          {/* Price */}
          <div className="flex items-end gap-3">
            {product.discountPercentage > 0 ? (
              <>
                <span className="text-3xl font-bold text-primary">{formatPrice(product.finalPrice)}</span>
                <span className="text-xl text-muted-foreground line-through">{formatPrice(product.price)}</span>
                <Badge variant="destructive" className="text-sm px-3 py-0.5">
                  Hemat {formatPrice(product.price - product.finalPrice)}
                </Badge>
              </>
            ) : (
              <span className="text-3xl font-bold text-primary">{formatPrice(product.price)}</span>
            )}
          </div>

          {/* Description */}
          <p className="text-sm text-muted-foreground leading-relaxed">{product.description}</p>

          {/* Features */}
          <div className="grid grid-cols-2 gap-3">
            {[
              { icon: Truck, label: "Pengiriman", value: infoLabel(product.shippingInformation) },
              { icon: ShieldCheck, label: "Garansi", value: infoLabel(product.warrantyInformation) },
              { icon: Package, label: "Stok", value: `${product.stock} buah` },
              { icon: Clock, label: "Minimal Pembelian", value: `${product.minimumOrderQuantity} buah` },
            ].map(({ icon: Icon, label, value }) => (
              <div key={label} className="flex items-start gap-2 rounded-lg border p-3">
                <Icon className="h-4 w-4 mt-0.5 text-primary shrink-0" />
                <div>
                  <p className="text-xs text-muted-foreground">{label}</p>
                  <p className="text-sm font-medium">{value}</p>
                </div>
              </div>
            ))}
          </div>

          <PurchasePanel product={product} wished={wished} />

          <p className="text-xs text-muted-foreground text-center">
            {product.returnPolicy && infoLabel(product.returnPolicy)}
          </p>

          {/* Tags */}
          {product.tags.length > 0 && (
            <div className="flex flex-wrap gap-2 pt-2">
              {product.tags.map((tag) => (
                <Badge key={tag} variant="secondary" className="text-xs">
                  #{tag}
                </Badge>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Reviews Section */}
      <section className="mt-16">
        <h2 className="text-2xl font-bold mb-8">Ulasan Pelanggan ({product.reviews.length})</h2>
        <div className="grid gap-4 md:grid-cols-2">
          {product.reviews.map((review, i) => (
            <div key={i} className="rounded-xl border p-5 space-y-3">
              <div className="flex items-center gap-3">
                <Avatar>
                  <AvatarFallback className="bg-primary/10 text-primary text-sm font-semibold">
                    {review.reviewerName
                      .split(" ")
                      .map((n) => n[0])
                      .join("")}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-semibold text-sm">{review.reviewerName}</p>
                  <p className="text-xs text-muted-foreground">
                    {formatDate(review.date)}
                  </p>
                </div>
                <div className="ml-auto flex items-center gap-0.5">
                  {[...Array(5)].map((_, j) => (
                    <Star
                      key={j}
                      className={cn(
                        "h-4 w-4",
                        j < review.rating
                          ? "fill-current text-[#d97706] dark:text-amber-400"
                          : "fill-muted text-muted-foreground"
                      )}
                    />
                  ))}
                </div>
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed">
                &ldquo;{review.comment}&rdquo;
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-12">
        <h2 className="mb-4 text-xl font-bold">Tulis ulasan</h2>
        {role === null && (
          <p className="text-sm text-muted-foreground">
            <Link
              href={`/login?next=${encodeURIComponent(productPath(product))}`}
              className="font-medium text-foreground underline"
            >
              Masuk
            </Link>{" "}
            untuk menulis ulasan.
          </p>
        )}
        {role === "admin" && (
          <p className="text-sm text-muted-foreground">Ulasan hanya dapat ditulis oleh pelanggan.</p>
        )}
        {role === "customer" &&
          (reviewed ? (
            <p className="text-sm text-muted-foreground">Terima kasih, ulasan Anda sudah tampil.</p>
          ) : (
            <ReviewForm productId={product.id} />
          ))}
      </section>

      {related.length > 0 && (
        <section className="mt-16">
          <h2 className="text-2xl font-bold mb-6">Produk Terkait</h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
