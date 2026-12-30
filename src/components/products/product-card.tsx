"use client";

import Link from "next/link";
import Image from "next/image";
import { Star, ShoppingCart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import type { Product } from "@/types";
import { cn, getDiscountedPrice } from "@/lib/utils";
import { motion } from "framer-motion";

export function ProductCard({ product }: { product: Product }) {
  const discountedPrice = getDiscountedPrice(product.price, product.discountPercentage);
  const slug = `${product.id}-${product.title.toLowerCase().replace(/\s+/g, "-")}`;

  return (
    <Link href={`/products/${slug}`}>
      <motion.div
        whileHover={{ y: -6 }}
        transition={{ type: "spring", stiffness: 300, damping: 15 }}
      >
        <Card className="group overflow-hidden border border-border/50 transition-all hover:border-primary/40 hover:shadow-xl cursor-pointer h-full">
          <div className="relative aspect-square overflow-hidden bg-muted">
            <Image
              src={product.thumbnail}
              alt={product.title}
              fill
              className="object-cover transition-transform duration-500 group-hover:scale-110"
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            />

            {/* Overlay on hover */}
            <motion.div
              initial={{ opacity: 0 }}
              whileHover={{ opacity: 1 }}
              transition={{ duration: 0.2 }}
              className="absolute inset-0 bg-black/20 flex items-center justify-center gap-2"
            >
              <Button
                size="icon"
                variant="secondary"
                className="rounded-full h-10 w-10 shadow-lg"
                onClick={(e) => e.preventDefault()}
                aria-label="Add to cart"
              >
                <ShoppingCart className="h-4 w-4" />
              </Button>
            </motion.div>

            {product.discountPercentage > 0 && (
              <Badge
                variant="destructive"
                className="absolute top-3 right-3 text-xs font-semibold shadow-sm"
              >
                -{Math.round(product.discountPercentage)}%
              </Badge>
            )}
            {product.stock < 10 && (
              <Badge
                variant="outline"
                className="absolute top-3 left-3 text-xs shadow-sm"
              >
                Only {product.stock} left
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
            <div className="flex items-center justify-between">
              <div className="flex flex-wrap items-center gap-2">
                {product.discountPercentage > 0 ? (
                  <>
                    <span className="text-lg font-bold text-primary">
                      ${discountedPrice.toFixed(2)}
                    </span>
                    <span className="text-sm text-muted-foreground line-through">
                      ${product.price.toFixed(2)}
                    </span>
                  </>
                ) : (
                  <span className="text-lg font-bold text-primary">
                    ${product.price.toFixed(2)}
                  </span>
                )}
              </div>
              <motion.div
                whileHover={{ scale: 1.15 }}
                whileTap={{ scale: 0.9 }}
              >
                <Button
                  size="icon"
                  className="rounded-full shrink-0 opacity-0 group-hover:opacity-100 transition-opacity"
                  aria-label="Add to cart"
                >
                  <ShoppingCart className="h-4 w-4" />
                </Button>
              </motion.div>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </Link>
  );
}
