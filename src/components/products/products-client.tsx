"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Search, Loader2, SlidersHorizontal, X, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ProductCard } from "@/components/products/product-card";
import { CategoryFilter } from "@/components/products/category-filter";
import { MotionCard } from "@/components/ui/motion-card";
import { fetchJson } from "@/lib/api";
import type { ApiResponse, Product } from "@/types";

const PAGE_SIZE = 12;

const API_URL = "https://dummyjson.com/products";

interface ProductsResult {
  key: string;
  products: Product[];
  total: number;
  error: string | null;
}

async function fetchPage(
  query: string,
  category: string,
  skip: number
): Promise<{ products: Product[]; total: number }> {
  const params = new URLSearchParams({
    limit: String(PAGE_SIZE),
    skip: String(skip),
  });
  let url = API_URL;
  if (query) {
    url = `${API_URL}/search`;
    params.set("q", query);
    // The API cannot search within a category, so fetch every match and filter here.
    if (category !== "all") params.set("limit", "0");
  } else if (category !== "all") {
    url = `${API_URL}/category/${encodeURIComponent(category)}`;
  }

  const data = await fetchJson<ApiResponse>(`${url}?${params.toString()}`);
  if (!Array.isArray(data?.products) || typeof data?.total !== "number") {
    throw new Error("Format respons produk tidak valid.");
  }

  if (query && category !== "all") {
    const products = data.products.filter((p) => p.category === category);
    return { products, total: products.length };
  }
  return { products: data.products, total: data.total };
}

function errorMessage(caught: unknown, fallback: string): string {
  // fetch() reports network failures as a TypeError with a browser-specific message.
  if (caught instanceof TypeError || !(caught instanceof Error)) return fallback;
  return caught.message;
}

export function ProductsClient() {
  const searchParams = useSearchParams();
  // Remount when the URL changes so the search and category always match it.
  return (
    <ProductsCatalog
      key={searchParams.toString()}
      initialQuery={searchParams.get("q") ?? ""}
      initialCategory={searchParams.get("category") ?? "all"}
    />
  );
}

function ProductsCatalog({
  initialQuery,
  initialCategory,
}: {
  initialQuery: string;
  initialCategory: string;
}) {
  const [result, setResult] = useState<ProductsResult | null>(null);
  const [loadingMore, setLoadingMore] = useState(false);
  const [query, setQuery] = useState(initialQuery);
  const [debouncedQuery, setDebouncedQuery] = useState(initialQuery.trim());
  const [category, setCategory] = useState(initialCategory);
  const [showFilters, setShowFilters] = useState(false);
  const [retryKey, setRetryKey] = useState(0);

  // Debounce search
  useEffect(() => {
    const t = setTimeout(() => setDebouncedQuery(query.trim()), 400);
    return () => clearTimeout(t);
  }, [query]);

  // A result only counts if it belongs to the current filters; otherwise we are loading.
  const requestKey = JSON.stringify([debouncedQuery, category, retryKey]);
  const current = result?.key === requestKey ? result : null;
  const loading = current === null;
  const products = current?.products ?? [];
  const total = current?.total ?? 0;
  const error = current?.error ?? null;

  useEffect(() => {
    let cancelled = false;

    fetchPage(debouncedQuery, category, 0)
      .then((data) => {
        if (!cancelled) setResult({ key: requestKey, ...data, error: null });
      })
      .catch((caught) => {
        if (cancelled) return;
        setResult({
          key: requestKey,
          products: [],
          total: 0,
          error: errorMessage(caught, "Gagal memuat produk. Periksa koneksi internet."),
        });
      });

    return () => {
      cancelled = true;
    };
  }, [debouncedQuery, category, requestKey]);

  const loadMore = async () => {
    if (loadingMore) return;
    setLoadingMore(true);
    // Ignore the response if the filters changed while it was loading.
    const update = (change: (prev: ProductsResult) => ProductsResult) =>
      setResult((prev) => (prev?.key === requestKey ? change(prev) : prev));
    try {
      const data = await fetchPage(debouncedQuery, category, products.length);
      update((prev) => ({
        ...prev,
        products: [...prev.products, ...data.products],
        error: null,
      }));
    } catch (caught) {
      update((prev) => ({
        ...prev,
        error: errorMessage(caught, "Gagal memuat produk tambahan."),
      }));
    } finally {
      setLoadingMore(false);
    }
  };

  const hasMore = products.length > 0 && products.length < total;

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
          <p className="text-[#b91c1c] dark:text-destructive">{error}</p>
          <Button
            type="button"
            variant="outline"
            className="rounded-full"
            disabled={loadingMore}
            onClick={products.length > 0 ? loadMore : () => setRetryKey((k) => k + 1)}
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
        !error && (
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
        )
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
