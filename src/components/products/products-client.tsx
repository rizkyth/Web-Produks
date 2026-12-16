"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Search, Loader2, SlidersHorizontal, X, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ProductCard } from "@/components/products/product-card";
import { CategoryFilter } from "@/components/products/category-filter";
import { MotionCard } from "@/components/ui/motion-card";
import type { Product } from "@/types";

const PAGE_SIZE = 12;

export function ProductsClient() {
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get("q") ?? "";
  const initialCategory = searchParams.get("category") ?? "all";

  const [products, setProducts] = useState<Product[]>([]);
  const [total, setTotal] = useState(0);
  const [skip, setSkip] = useState(0);
  const [loadingMore, setLoadingMore] = useState(false);
  const [loadedKey, setLoadedKey] = useState<string | null>(null);
  const [failure, setFailure] = useState<{ key: string; message: string } | null>(null);
  const [query, setQuery] = useState(initialQuery);
  const [debouncedQuery, setDebouncedQuery] = useState(initialQuery);
  const [category, setCategory] = useState(initialCategory);
  const [showFilters, setShowFilters] = useState(false);
  const [retryKey, setRetryKey] = useState(0);

  // Identifies the active filter combination. `loading` and `error` are derived
  // from it instead of being reset synchronously inside the fetch effect.
  const requestKey = useMemo(
    () => `${debouncedQuery}|${category}|${retryKey}`,
    [debouncedQuery, category, retryKey]
  );
  const loading = loadedKey !== requestKey && failure?.key !== requestKey;
  const error = failure?.key === requestKey ? failure.message : null;

  // Debounce search
  useEffect(() => {
    const t = setTimeout(() => setDebouncedQuery(query), 400);
    return () => clearTimeout(t);
  }, [query]);

  const buildUrl = useCallback(
    (currentSkip: number) => {
      const params = new URLSearchParams();
      params.set("limit", String(PAGE_SIZE));
      params.set("skip", String(currentSkip));
      if (debouncedQuery) params.set("q", debouncedQuery);

      let base = debouncedQuery
        ? "https://dummyjson.com/products/search"
        : "https://dummyjson.com/products";
      if (category !== "all" && !debouncedQuery) {
        base = `https://dummyjson.com/products/category/${category}`;
      }
      return `${base}?${params.toString()}`;
    },
    [debouncedQuery, category]
  );

  // Fetch when filters change; all state updates happen asynchronously in the
  // promise callbacks so the effect body never calls setState synchronously.
  useEffect(() => {
    let cancelled = false;

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10_000);

    fetch(buildUrl(0), { signal: controller.signal })
      .then((res) => {
        if (!res.ok) {
          throw new Error(
            res.status === 404
              ? "Produk tidak ditemukan."
              : "Layanan sedang bermasalah. Silakan coba lagi."
          );
        }
        const contentType = res.headers.get("content-type") ?? "";
        if (!contentType.includes("application/json")) {
          throw new SyntaxError("Respons server tidak valid.");
        }
        return res.json();
      })
      .then((data) => {
        if (cancelled) return;
        if (!Array.isArray(data?.products) || typeof data?.total !== "number") {
          throw new SyntaxError("Format respons produk tidak valid.");
        }
        setLoadedKey(requestKey);
        setFailure(null);
        setProducts(data.products);
        setTotal(data.total);
        setSkip(data.products.length);
      })
      .catch((caught) => {
        if (cancelled) return;
        let msg = "Gagal memuat produk.";
        if (!navigator.onLine) {
          msg = "Kamu sedang offline. Periksa koneksi internet lalu coba lagi.";
        } else if (caught instanceof DOMException && caught.name === "AbortError") {
          msg = "Permintaan terlalu lama. Silakan coba lagi.";
        } else if (caught instanceof SyntaxError) {
          msg = "Respons server tidak dapat dibaca.";
        } else if (caught instanceof Error) {
          msg = caught.message;
        }
        setFailure({
          key: requestKey,
          message: msg,
        });
      })
      .finally(() => {
        clearTimeout(timeout);
      });

    return () => {
      cancelled = true;
      clearTimeout(timeout);
      controller.abort();
    };
  }, [buildUrl, requestKey]);

  const loadMore = async () => {
    if (loadingMore) return;
    setLoadingMore(true);
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10_000);
    try {
      const res = await fetch(buildUrl(skip), { signal: controller.signal });
      if (!res.ok) throw new Error("Gagal memuat produk tambahan.");
      const contentType = res.headers.get("content-type") ?? "";
      if (!contentType.includes("application/json")) {
        throw new SyntaxError("Format respons produk tidak valid.");
      }
      const data = await res.json();
      if (!Array.isArray(data?.products) || typeof data?.total !== "number") {
        throw new SyntaxError("Format respons produk tidak valid.");
      }
      setProducts((prev) => [...prev, ...data.products]);
      setSkip((prev) => prev + data.products.length);
    } catch (caught) {
      let msg = "Gagal memuat produk tambahan.";
      if (!navigator.onLine) {
        msg = "Kamu sedang offline. Periksa koneksi internet lalu coba lagi.";
      } else if (caught instanceof DOMException && caught.name === "AbortError") {
        msg = "Permintaan produk tambahan terlalu lama. Silakan coba lagi.";
      } else if (caught instanceof SyntaxError) {
        msg = "Respons server tidak dapat dibaca.";
      } else if (caught instanceof Error) {
        msg = caught.message;
      }
      setFailure({ key: requestKey, message: msg });
    } finally {
      clearTimeout(timeout);
      setLoadingMore(false);
    }
  };

  const hasMore = skip < total && products.length > 0;

  const handleCategory = (cat: string) => {
    setCategory(cat);
  };

  const resetAll = () => {
    setCategory("all");
    setQuery("");
    setDebouncedQuery("");
  };

  const activeFilters = useMemo(() => {
    let count = 0;
    if (category !== "all") count++;
    if (debouncedQuery) count++;
    return count;
  }, [category, debouncedQuery]);

  return (
    <div className="container mx-auto px-4 py-10 md:py-14 md:px-6">
      {/* Header */}
      <MotionCard variant="fade-down" delay={0}>
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold mb-2">All Products</h1>
          <p className="text-muted-foreground">
            {loading ? "Loading products…" : `${total} products found`}
            {category !== "all" && ` in "${category.replace("-", " ")}"`}
            {debouncedQuery && ` for "${debouncedQuery}"`}
          </p>
        </div>
      </MotionCard>

      {/* Search + filter toggle */}
      <MotionCard variant="fade-up" delay={0.1}>
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search products by name…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="pl-9 h-11 rounded-lg"
            />
          </div>
          <Button
            variant="outline"
            className="h-11 rounded-lg gap-2 sm:w-auto"
            onClick={() => setShowFilters((v) => !v)}
          >
            <SlidersHorizontal className="h-4 w-4" />
            Filters
            {activeFilters > 0 && (
              <span className="ml-1 rounded-full bg-primary text-primary-foreground text-xs px-2 py-0.5">
                {activeFilters}
              </span>
            )}
          </Button>
          {activeFilters > 0 && (
            <Button
              variant="ghost"
              className="h-11 rounded-lg gap-2 text-muted-foreground"
              onClick={resetAll}
            >
              <X className="h-4 w-4" /> Reset
            </Button>
          )}
        </div>
      </MotionCard>

      {/* Category filters */}
      <AnimatePresence>
        {showFilters && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: "easeInOut" }}
            className="overflow-hidden mb-8"
          >
            <CategoryFilter selected={category} onSelect={handleCategory} />
          </motion.div>
        )}
      </AnimatePresence>

      {/* States */}
      {error && (
        <div className="rounded-xl border border-destructive/40 bg-destructive/5 p-6 text-center mb-8 space-y-4">
          <p className="text-destructive">{error}</p>
          <Button
            type="button"
            variant="outline"
            className="rounded-full"
            onClick={() => setRetryKey((value) => value + 1)}
          >
            Coba Lagi
          </Button>
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="space-y-3">
              <div className="aspect-square rounded-xl bg-muted animate-pulse" />
              <div className="h-4 w-3/4 rounded bg-muted animate-pulse" />
              <div className="h-4 w-1/2 rounded bg-muted animate-pulse" />
            </div>
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="text-center py-20">
          <p className="text-5xl mb-4">🔍</p>
          <h3 className="text-xl font-semibold mb-2">No products found</h3>
          <p className="text-muted-foreground mb-6">
            Coba kata kunci lain atau reset filter.
          </p>
          <Button onClick={resetAll} className="rounded-full">
            Reset Filters
          </Button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
            {products.map((product, i) => (
              <MotionCard key={product.id} variant="fade-up" delay={(i % 4) * 0.06}>
                <ProductCard product={product} />
              </MotionCard>
            ))}
          </div>

          {hasMore && (
            <motion.div
              className="mt-12 text-center"
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.96 }}
            >
              <Button
                size="lg"
                variant="outline"
                onClick={loadMore}
                disabled={loadingMore}
                className="rounded-full px-8 h-12"
              >
                {loadingMore ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Loading…
                  </>
                ) : (
                  <>
                    Load More ({products.length}/{total}){" "}
                    <ChevronDown className="ml-2 h-4 w-4" />
                  </>
                )}
              </Button>
            </motion.div>
          )}
        </>
      )}
    </div>
  );
}
