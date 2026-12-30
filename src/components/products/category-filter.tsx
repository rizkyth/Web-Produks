"use client";

import { Button } from "@/components/ui/button";
import { CATEGORY_LABELS } from "@/lib/labels";

const ALL_CATEGORIES = [
  { value: "all", label: "Semua Produk" },
  ...Object.entries(CATEGORY_LABELS).map(([value, label]) => ({ value, label })),
];

interface CategoryFilterProps {
  selected: string;
  onSelect: (category: string) => void;
}

export function CategoryFilter({ selected, onSelect }: CategoryFilterProps) {
  return (
    <div className="flex flex-wrap gap-2">
      {ALL_CATEGORIES.map((cat) => (
        <Button
          key={cat.value}
          variant={selected === cat.value ? "default" : "outline"}
          size="sm"
          className="rounded-full text-xs font-normal h-8 px-4 transition-all"
          onClick={() => onSelect(cat.value)}
        >
          {cat.label}
        </Button>
      ))}
    </div>
  );
}
