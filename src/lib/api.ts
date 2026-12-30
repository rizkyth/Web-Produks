import type { ApiResponse, Product } from "@/types";

const BASE_URL = "https://dummyjson.com";

export async function fetchProducts(
  params: { limit?: number; skip?: number; category?: string; search?: string } = {}
): Promise<ApiResponse> {
  const searchParams = new URLSearchParams();
  if (params.limit) searchParams.set("limit", String(params.limit));
  if (params.skip) searchParams.set("skip", String(params.skip));
  if (params.category) searchParams.set("category", params.category);
  if (params.search) searchParams.set("q", params.search);

  const path = params.search ? "/products/search" : "/products";
  const url = `${BASE_URL}${path}?${searchParams.toString()}`;
  const res = await fetch(url, { cache: "force-cache", next: { revalidate: 3600 } });
  if (!res.ok) throw new Error("Failed to fetch products");
  return res.json();
}

export async function fetchCategories(): Promise<
  Array<{ slug: string; name: string; url: string }>
> {
  const res = await fetch(`${BASE_URL}/products/categories`, {
    cache: "force-cache",
    next: { revalidate: 86400 },
  });
  if (!res.ok) throw new Error("Failed to fetch categories");
  return res.json();
}

export async function fetchProductById(id: number): Promise<Product> {
  const res = await fetch(`${BASE_URL}/products/${id}`, {
    cache: "no-store",
  });
  if (!res.ok) throw new Error("Failed to fetch product");
  return res.json();
}

export async function fetchProductsByCategory(
  category: string,
  limit = 30,
  skip = 0
): Promise<ApiResponse> {
  const res = await fetch(
    `${BASE_URL}/products/category/${category}?limit=${limit}&skip=${skip}`,
    { cache: "force-cache", next: { revalidate: 3600 } }
  );
  if (!res.ok) throw new Error("Failed to fetch products by category");
  return res.json();
}
