"use client";

import { Minus, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";

export function QuantityStepper({
  title,
  quantity,
  min,
  max,
  disabled = false,
  onChange,
}: {
  title: string;
  quantity: number;
  min: number;
  max: number;
  disabled?: boolean;
  onChange: (quantity: number) => void;
}) {
  return (
    <div className="inline-flex items-center gap-1 rounded-lg border p-1">
      <Button
        variant="ghost"
        size="icon"
        className="size-9"
        disabled={disabled || quantity <= min}
        // Jika stok turun di bawah jumlah sekarang, langsung turun ke stok yang ada.
        onClick={() => onChange(Math.min(quantity - 1, Math.max(max, min)))}
        aria-label={`Kurangi jumlah ${title}`}
      >
        <Minus className="h-4 w-4" />
      </Button>
      <span className="min-w-8 text-center text-sm font-semibold tabular-nums">{quantity}</span>
      <Button
        variant="ghost"
        size="icon"
        className="size-9"
        disabled={disabled || quantity >= max}
        onClick={() => onChange(quantity + 1)}
        aria-label={`Tambah jumlah ${title}`}
      >
        <Plus className="h-4 w-4" />
      </Button>
    </div>
  );
}
