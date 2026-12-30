"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { notify, notifyError, send } from "@/lib/client";

export function RemoveWishButton({ productId, title }: { productId: number; title: string }) {
  const router = useRouter();
  const [sending, setSending] = useState(false);

  const handleClick = async () => {
    setSending(true);
    try {
      await send("DELETE", `/api/wishlist/${productId}`);
      notify("Dihapus dari wishlist");
      router.refresh();
    } catch (error) {
      notifyError(error);
      setSending(false);
    }
  };

  return (
    <Button
      variant="outline"
      className="h-10 w-full"
      disabled={sending}
      onClick={handleClick}
      aria-label={`Hapus ${title} dari wishlist`}
    >
      Hapus
    </Button>
  );
}
