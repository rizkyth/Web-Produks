"use client";

import Link from "next/link";
import Image from "next/image";
import { Star } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import type { Product } from "@/types";
import { AddToCartButton } from "@/components/shop/add-to-cart-button";
import { cn, formatPrice, productPath } from "@/lib/utils";
import { motion } from "framer-motion";

export function ProductCard({ product }: { product: Product }) {
  const soldOut = product.stock < product.minimumOrderQuantity;

  return (
    <motion.div
      className="relative h-full"
      whileHover={{ y: -6 }}
      transition={{ type: "spring", stiffness: 300, damping: 15 }}
    >
      <Link href={productPath(product)} className="block h-full rounded-xl">
        <Card className="group overflow-hidden border border-border/50 transition-all hover:border-primary/40 hover:shadow-xl cursor-pointer h-full">
          <div className="relative aspect-square overflow-hidden bg-muted">
            <Image
              src={product.thumbnail}
              alt={product.title}
              fill
              className="object-cover transition-transform duration-500 group-hover:scale-110"
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            />

            {product.discountPercentage > 0 && (
              <Badge
                variant="destructive"
                className="absolute top-3 right-3 text-xs font-semibold shadow-sm"
              >
                -{Math.round(product.discountPercentage)}%
              </Badge>
            )}
            {(soldOut || product.stock < 10) && (
              <Badge
                variant="outline"
                className="absolute top-3 left-3 text-xs shadow-sm"
              >
                {soldOut ? "Stok habis" : `Only ${product.stock} left`}
              </Badge>
            )}
          </div>
          <CardContent className="p-4 space-y-3">
            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              {product.brand}
            </p>
            <h3 className="font-semibold text-base leading-tight line-clamp-2 min-h-[2.5em]">
              {product.title}
            </h3>
            <div className="flex items-center gap-1">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  className={cn(
                    "h-4 w-4",
                    i < Math.round(product.rating)
                      ? "fill-current text-[#d97706] dark:text-amber-400"
                      : "fill-muted text-muted-foreground"
                  )}
                />
              ))}
              <span className="ml-1 text-xs text-muted-foreground">
                {product.rating.toFixed(1)}
              </span>
            </div>
            <div className="flex min-h-10 items-center pr-12">
              <div className="flex flex-wrap items-center gap-x-2">
                {product.discountPercentage > 0 ? (
                  <>
                    <span className="text-lg font-bold text-primary">
                      {formatPrice(product.finalPrice)}
                    </span>
                    <span className="text-sm text-muted-foreground line-through">
                      {formatPrice(product.price)}
                    </span>
                  </>
                ) : (
                  <span className="text-lg font-bold text-primary">
                    {formatPrice(product.price)}
                  </span>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      </Link>
      {/* Di luar tautan, karena tombol tidak boleh berada di dalam tautan. */}
      <div className="absolute bottom-4 right-4">
        <AddToCartButton product={product} />
      </div>
    </motion.div>
  );
}
