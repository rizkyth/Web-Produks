"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { notify, send } from "@/lib/client";

export function ReviewForm({ productId }: { productId: number }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    if (!data.get("rating")) return setError("Pilih rating 1 sampai 5.");
    setSending(true);
    setError(null);
    try {
      await send("POST", `/api/products/${productId}/reviews`, {
        rating: Number(data.get("rating")),
        comment: data.get("comment"),
      });
      notify("Ulasan terkirim");
      router.refresh();
    } catch (caught) {
      setError((caught as Error).message);
    }
    setSending(false);
  };

  return (
    <form method="post" onSubmit={handleSubmit} className="max-w-xl space-y-4">
      <fieldset className="flex flex-wrap gap-2">
        <legend className="mb-2 text-sm font-medium">Rating</legend>
        {[1, 2, 3, 4, 5].map((value) => (
          <label
            key={value}
            className="flex h-11 cursor-pointer items-center gap-2 rounded-lg border px-3 text-sm has-checked:border-primary has-checked:bg-muted"
          >
            <input type="radio" name="rating" value={value} /> {value} ★
          </label>
        ))}
      </fieldset>
      <div className="space-y-2">
        <label htmlFor="comment" className="text-sm font-medium">
          Ulasan
        </label>
        <Textarea id="comment" name="comment" required maxLength={1000} className="min-h-24" />
      </div>
      {error && (
        <p role="alert" className="text-sm text-[#b91c1c] dark:text-destructive">
          {error}
        </p>
      )}
      <Button type="submit" size="lg" disabled={sending} className="h-11 rounded-full px-6">
        {sending ? "Mengirim…" : "Kirim ulasan"}
      </Button>
    </form>
  );
}
