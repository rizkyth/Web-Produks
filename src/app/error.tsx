"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="container mx-auto max-w-xl px-4 py-20 text-center">
      <h1 className="text-3xl font-bold mb-4">Terjadi kesalahan</h1>
      <p className="text-muted-foreground mb-6">
        Halaman tidak dapat dimuat. Periksa koneksi internet atau coba kembali.
      </p>
      <Button type="button" className="rounded-full" onClick={reset}>
        Coba Lagi
      </Button>
    </div>
  );
}
