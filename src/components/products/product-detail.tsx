import { Star, Package, Clock, ShieldCheck, Truck } from "lucide-react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import Link from "next/link";
import type { Product } from "@/types";
import { cn, capitalize, getDiscountedPrice } from "@/lib/utils";

export function ProductDetail({ product }: { product: Product }) {
  const discountedPrice = getDiscountedPrice(product.price, product.discountPercentage);
  const savings = product.price - discountedPrice;
  const initials = product.brand
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const statusColor =
    product.availabilityStatus === "In Stock"
      ? "text-green-600 dark:text-green-400"
      : product.availabilityStatus === "Low Stock"
        ? "text-amber-600 dark:text-amber-400"
        : "text-red-600 dark:text-red-400";

  return (
    <div className="container mx-auto px-4 py-8 md:py-12 md:px-6 max-w-7xl">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-sm text-muted-foreground mb-8">
        <Link href="/" className="hover:text-foreground transition-colors">Home</Link>
        <span>/</span>
        <Link href="/products" className="hover:text-foreground transition-colors">Products</Link>
        <span>/</span>
        <span className="text-foreground font-medium truncate max-w-[200px]">{product.title}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
        {/* Image gallery */}
        <div className="space-y-4">
          <div className="relative aspect-square overflow-hidden rounded-xl border bg-muted">
            <Image
              src={product.images[0]}
              alt={product.title}
              fill
              className="object-contain p-4"
              sizes="(max-width: 768px) 100vw, 50vw"
            />
          </div>
          {product.images.length > 1 && (
            <div className="flex gap-3 overflow-x-auto pb-2">
              {product.images.map((img, i) => (
                <button
                  key={i}
                  className={cn(
                    "relative w-20 h-20 shrink-0 overflow-hidden rounded-lg border-2 transition-all",
                    i === 0
                      ? "border-primary"
                      : "border-transparent hover:border-accent"
                  )}
                >
                  <Image
                    src={img}
                    alt={`${product.title} view ${i + 1}`}
                    fill
                    className="object-contain p-1"
                    sizes="80px"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product info */}
        <div className="space-y-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Badge variant="secondary" className="text-xs">
                {capitalize(product.category.replace("-", " "))}
              </Badge>
              <Badge
                variant={product.availabilityStatus === "In Stock" ? "outline" : "destructive"}
                className="text-xs"
              >
                {product.availabilityStatus}
              </Badge>
            </div>
            <h1 className="text-2xl md:text-3xl font-bold leading-tight">{product.title}</h1>
            <p className="text-sm text-muted-foreground mt-2">Brand: <span className="font-medium text-foreground">{product.brand}</span></p>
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
                      ? "fill-amber-400 text-amber-400"
                      : "fill-muted text-muted-foreground"
                  )}
                />
              ))}
            </div>
            <span className="text-sm font-medium">{product.rating.toFixed(2)}</span>
            <span className="text-sm text-muted-foreground">({product.reviews.length} reviews)</span>
          </div>

          <Separator />

          {/* Price */}
          <div className="flex items-end gap-3">
            {product.discountPercentage > 0 ? (
              <>
                <span className="text-3xl font-bold text-primary">${discountedPrice.toFixed(2)}</span>
                <span className="text-xl text-muted-foreground line-through">${product.price.toFixed(2)}</span>
                <Badge variant="destructive" className="text-sm px-3 py-0.5">
                  Save ${savings.toFixed(2)}
                </Badge>
              </>
            ) : (
              <span className="text-3xl font-bold text-primary">${product.price.toFixed(2)}</span>
            )}
          </div>

          {/* Description */}
          <p className="text-sm text-muted-foreground leading-relaxed">{product.description}</p>

          {/* Features */}
          <div className="grid grid-cols-2 gap-3">
            {[
              { icon: Truck, label: "Shipping", value: product.shippingInformation },
              { icon: ShieldCheck, label: "Warranty", value: product.warrantyInformation },
              { icon: Package, label: "Stock", value: `${product.stock} units` },
              { icon: Clock, label: "Min Order", value: `${product.minimumOrderQuantity} pcs` },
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

          {/* Action buttons */}
          <div className="flex gap-3 pt-2">
            <Button size="lg" className="flex-1 rounded-full font-semibold">
              Add to Cart
            </Button>
            <Button size="lg" variant="outline" className="rounded-full font-semibold px-6">
              ❤️
            </Button>
          </div>

          <p className="text-xs text-muted-foreground text-center">
            {product.returnPolicy}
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
        <h2 className="text-2xl font-bold mb-8">Customer Reviews ({product.reviews.length})</h2>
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
                    {new Date(review.date).toLocaleDateString("en-US", {
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                    })}
                  </p>
                </div>
                <div className="ml-auto flex items-center gap-0.5">
                  {[...Array(5)].map((_, j) => (
                    <Star
                      key={j}
                      className={cn(
                        "h-4 w-4",
                        j < review.rating
                          ? "fill-amber-400 text-amber-400"
                          : "fill-muted text-muted-foreground"
                      )}
                    />
                  ))}
                </div>
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed">"{review.comment}"</p>
            </div>
          ))}
        </div>
      </section>

      {/* Related products - same category */}
      <section className="mt-16">
        <h2 className="text-2xl font-bold mb-6">Related Products</h2>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {[
            product.images[1],
            product.images[2],
          ]
            .filter(Boolean)
            .map((img, i) => (
              <div key={i} className="relative aspect-square rounded-xl overflow-hidden border bg-muted">
                <Image
                  src={img!}
                  alt={`Related ${i + 1}`}
                  fill
                  className="object-cover"
                  sizes="(max-width: 768px) 50vw, 25vw"
                />
              </div>
            ))}
        </div>
      </section>
    </div>
  );
}
