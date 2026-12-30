import type { ApiResponse, Product } from "@/types";

const BASE_URL = "https://dummyjson.com";
const REQUEST_TIMEOUT_MS = 10_000;

export async function fetchJson<T>(
  url: string,
  init: RequestInit & { next?: { revalidate: number } } = {}
): Promise<T> {
  // Node.js also defines `navigator`, but without `onLine`, so compare with false.
  if (typeof navigator !== "undefined" && navigator.onLine === false) {
    throw new Error("Kamu sedang offline. Periksa koneksi internet lalu coba lagi.");
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const res = await fetch(url, { ...init, signal: controller.signal });
    if (!res.ok) {
      throw new Error(
        res.status === 404
          ? "Data tidak ditemukan."
          : "Layanan sedang bermasalah. Silakan coba lagi."
      );
    }

    const contentType = res.headers.get("content-type") ?? "";
    if (!contentType.includes("application/json")) {
      throw new Error("Respons dari server tidak valid.");
    }

    return await res.json();
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") {
      throw new Error("Permintaan terlalu lama. Silakan coba lagi.");
    }
    if (error instanceof SyntaxError) {
      throw new Error("Respons server tidak dapat dibaca.");
    }
    throw error;
  } finally {
    clearTimeout(timeout);
  }
}

export async function fetchProducts(
  params: { limit?: number; skip?: number; category?: string; search?: string } = {}
): Promise<ApiResponse> {
  const searchParams = new URLSearchParams();
  if (params.limit) searchParams.set("limit", String(params.limit));
  if (params.skip) searchParams.set("skip", String(params.skip));
  if (params.search) searchParams.set("q", params.search);

  const baseUrl = params.category
    ? `${BASE_URL}/products/category/${params.category}`
    : params.search
      ? `${BASE_URL}/products/search`
      : `${BASE_URL}/products`;
  const url = `${baseUrl}?${searchParams.toString()}`;
  return fetchJson<ApiResponse>(url, {
    cache: "force-cache",
    next: { revalidate: 3600 },
  });
}

export async function fetchCategories(): Promise<
  Array<{ slug: string; name: string; url: string }>
> {
  return fetchJson<Array<{ slug: string; name: string; url: string }>>(
    `${BASE_URL}/products/categories`,
    {
    cache: "force-cache",
    next: { revalidate: 86400 },
    }
  );
}

export async function fetchProductById(id: number): Promise<Product> {
  return fetchJson<Product>(`${BASE_URL}/products/${id}`, {
    cache: "no-store",
  });
}

export async function fetchProductsByCategory(
  category: string,
  limit = 30,
  skip = 0
): Promise<ApiResponse> {
  return fetchJson<ApiResponse>(
    `${BASE_URL}/products/category/${category}?limit=${limit}&skip=${skip}`,
    { cache: "force-cache", next: { revalidate: 3600 } }
  );
}
