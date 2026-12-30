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
