"use client";

import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

const COPY = {
  login: {
    title: "Masuk",
    submit: "Masuk",
    sending: "Memproses…",
    question: "Belum punya akun?",
    other: "Daftar",
    otherPath: "/register",
  },
  register: {
    title: "Daftar akun",
    submit: "Daftar",
    sending: "Memproses…",
    question: "Sudah punya akun?",
    other: "Masuk",
    otherPath: "/login",
  },
};

export function AuthForm({ mode, next }: { mode: "login" | "register"; next: string }) {
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const copy = COPY[mode];
  const isRegister = mode === "register";

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (sending) return;
    const body = JSON.stringify(Object.fromEntries(new FormData(e.currentTarget)));
    setSending(true);
    setError(null);
    try {
      const res = await fetch(`/api/auth/${mode}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body,
        signal: AbortSignal.timeout(20_000),
      });
      if (res.ok) {
        // Muat ulang penuh agar seluruh halaman memakai sesi yang baru.
        const { user } = await res.json();
        window.location.assign(next === "/" && user.role === "admin" ? "/admin/products" : next);
        return;
      }
      const data = await res.json().catch(() => null);
      setError(data?.error ?? "Permintaan gagal. Silakan coba lagi.");
    } catch {
      setError("Permintaan gagal. Periksa koneksi internet lalu coba lagi.");
    }
    setSending(false);
  };

  return (
    <div className="container mx-auto max-w-md px-4 py-14">
      <Card className="border">
        <CardContent className="p-6 md:p-8">
          <h1 className="mb-6 text-3xl font-bold">{copy.title}</h1>
          {/* method="post" mencegah password masuk ke URL jika JavaScript belum siap. */}
          <form method="post" onSubmit={handleSubmit} className="space-y-5">
            {isRegister && (
              <div className="space-y-2">
                <label htmlFor="name" className="text-sm font-medium">
                  Nama lengkap
                </label>
                <Input id="name" name="name" autoComplete="name" required maxLength={100} className="h-11" />
              </div>
            )}
            <div className="space-y-2">
              <label htmlFor="email" className="text-sm font-medium">
                Email
              </label>
              <Input id="email" name="email" type="email" autoComplete="email" required maxLength={254} className="h-11" />
            </div>
            <div className="space-y-2">
              <label htmlFor="password" className="text-sm font-medium">
                Password
              </label>
              <Input
                id="password"
                name="password"
                type="password"
                autoComplete={isRegister ? "new-password" : "current-password"}
                required
                minLength={isRegister ? 8 : undefined}
                maxLength={128}
                aria-describedby={isRegister ? "password-hint" : undefined}
                className="h-11"
              />
              {isRegister && (
                <p id="password-hint" className="text-xs text-muted-foreground">
                  Minimal 8 karakter.
                </p>
              )}
            </div>
            {error && (
              <p role="alert" className="text-sm text-[#b91c1c] dark:text-destructive">
                {error}
              </p>
            )}
            <Button type="submit" size="lg" disabled={sending} className="h-11 w-full rounded-full font-semibold">
              {sending ? copy.sending : copy.submit}
            </Button>
          </form>
          <p className="mt-6 text-sm text-muted-foreground">
            {copy.question}{" "}
            <Link
              href={next === "/" ? copy.otherPath : `${copy.otherPath}?next=${encodeURIComponent(next)}`}
              className="font-medium text-foreground underline"
            >
              {copy.other}
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
