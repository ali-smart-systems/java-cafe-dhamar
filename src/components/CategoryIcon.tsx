"use client";

import {
  CakeSlice,
  Coffee,
  Croissant,
  CupSoda,
  Flame,
  LayoutGrid,
  Sparkles,
  Utensils,
} from "lucide-react";

interface CategoryIconProps {
  name: string;
  className?: string;
}

export function CategoryIcon({
  name,
  className = "h-4 w-4",
}: CategoryIconProps) {
  switch (name) {
    case "all":
      return <LayoutGrid className={className} />;
    case "featured":
      return <Sparkles className={className} />;
    case "coffee":
      return <Coffee className={className} />;
    case "flame":
      return <Flame className={className} />;
    case "cup-soda":
      return <CupSoda className={className} />;
    case "utensils":
      return <Utensils className={className} />;
    case "cake-slice":
      return <CakeSlice className={className} />;
    case "croissant":
      return <Croissant className={className} />;
    default:
      return <Coffee className={className} />;
  }
}
