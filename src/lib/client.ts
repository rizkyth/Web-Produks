// Fungsi untuk komponen di browser yang memanggil API ShopHub.
import type { Cart } from "@/lib/server/cart";

const TIMEOUT_MS = 20_000;

/** Memanggil API. Jika sesi sudah berakhir, pengguna diarahkan ke halaman masuk. */
export async function send<T = unknown>(method: string, url: string, body?: unknown): Promise<T> {
  let res: Response;
  try {
    res = await fetch(url, {
      method,
      headers: body === undefined ? undefined : { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch {
    throw new Error("Permintaan gagal. Periksa koneksi internet lalu coba lagi.");
  }
  if (res.status === 401) {
    const { pathname, search } = window.location;
    // Muat ulang penuh, agar navbar dan halaman tidak memakai sesi lama.
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    window.location.href = `/login?next=${encodeURIComponent(pathname + search)}`;
    return new Promise(() => {}); // halaman sedang berpindah
  }
  const data = await res.json().catch(() => null);
  if (!res.ok) throw new Error(data?.error ?? "Permintaan gagal. Silakan coba lagi.");
  return data as T;
}

export const NOTICE_EVENT = "shophub:notice";
export const CART_EVENT = "shophub:cart";

export function notify(message: string) {
  window.dispatchEvent(new CustomEvent(NOTICE_EVENT, { detail: message }));
}

export function notifyError(error: unknown) {
  notify(error instanceof Error ? error.message : "Permintaan gagal. Silakan coba lagi.");
}

/** Menambah ke jumlah yang sudah ada di keranjang; `first` dipakai jika produknya belum ada. */
export async function addToCart(productId: number, first: number, more: number): Promise<void> {
  const cart = await send<Cart>("GET", "/api/cart");
  const current = cart.items.find((item) => item.productId === productId)?.quantity;
  await send("PUT", `/api/cart/${productId}`, { quantity: current ? current + more : first });
  window.dispatchEvent(new Event(CART_EVENT));
}
