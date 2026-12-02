"use client";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const ALL_CATEGORIES = [
  { value: "all", label: "All Products" },
  { value: "beauty", label: "Beauty" },
  { value: "fragrances", label: "Fragrances" },
  { value: "furniture", label: "Furniture" },
  { value: "groceries", label: "Groceries" },
  { value: "home-decoration", label: "Home Decor" },
  { value: "kitchen-accessories", label: "Kitchen" },
  { value: "laptops", label: "Laptops" },
  { value: "mens-shirts", label: "Mens Shirts" },
  { value: "mens-shoes", label: "Mens Shoes" },
  { value: "mens-watches", label: "Mens Watches" },
  { value: "mobile-accessories", label: "Mobile Acc." },
  { value: "motorcycle", label: "Motorcycle" },
  { value: "skin-care", label: "Skin Care" },
  { value: "smartphones", label: "Smartphones" },
  { value: "sports-accessories", label: "Sports" },
  { value: "sunglasses", label: "Sunglasses" },
  { value: "tablets", label: "Tablets" },
  { value: "tops", label: "Tops" },
  { value: "vehicle", label: "Vehicle" },
  { value: "womens-bags", label: "Womens Bags" },
  { value: "womens-dresses", label: "Womens Dresses" },
  { value: "womens-jewellery", label: "Jewellery" },
  { value: "womens-shoes", label: "Womens Shoes" },
  { value: "womens-watches", label: "Womens Watches" },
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
