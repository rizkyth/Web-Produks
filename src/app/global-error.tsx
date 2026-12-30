"use client";

import { Button } from "@/components/ui/button";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="id">
      <body className="min-h-screen flex items-center justify-center p-6 text-center">
        <main className="max-w-xl space-y-5">
          <h1 className="text-3xl font-bold">Aplikasi mengalami gangguan</h1>
          <p>Silakan coba muat ulang aplikasi.</p>
          <Button type="button" className="rounded-full" onClick={reset}>
            Muat Ulang
          </Button>
        </main>
      </body>
    </html>
  );
}
