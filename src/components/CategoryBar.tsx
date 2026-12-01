"use client";

import { Search, X } from "lucide-react";
import { CategoryIcon } from "@/components/CategoryIcon";
import type { Category } from "@/types/database";

export type CategoryFilterId = "all" | "featured" | string;

interface CategoryBarProps {
  categories: Category[];
  selectedCategory: CategoryFilterId;
  onSelectCategory: (categoryId: CategoryFilterId) => void;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  countsByCategory: Record<string, number>;
  featuredCount: number;
  totalCount: number;
}

export function CategoryBar({
  categories,
  selectedCategory,
  onSelectCategory,
  searchQuery,
  onSearchChange,
  countsByCategory,
  featuredCount,
  totalCount,
}: CategoryBarProps) {
  return (
    <div
      id="menu"
      className="sticky top-16 z-30 border-b border-[#E9DED2] bg-[#FAF6F2]/95 py-3.5 backdrop-blur-md sm:top-[72px]"
    >
      <div className="mx-auto max-w-6xl space-y-3 px-4 sm:px-6">
        {/* شريط البحث الفوري */}
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 right-4 h-4 w-4 -translate-y-1/2 text-[#8C6A54]" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="ابحث عن قهوة، شاي عدني، برجر، عصير، تشيز كيك..."
            aria-label="البحث في القائمة"
            className="w-full rounded-2xl border border-[#E6D8C9] bg-white py-3 pr-11 pl-10 text-sm text-[#2C1810] placeholder:text-[#9A7E6A] shadow-xs transition-all focus:border-[#C88A4B] focus:outline-none focus:ring-4 focus:ring-[#C88A4B]/15"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange("")}
              aria-label="مسح البحث"
              className="absolute top-1/2 left-3 -translate-y-1/2 rounded-full p-1 text-[#8C6A54] transition-colors hover:bg-[#F3ebe2] hover:text-[#2C1810] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* شريط الأقسام الأفقي */}
        <div
          role="tablist"
          aria-label="أقسام القائمة"
          className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-0.5"
        >
          <button
            type="button"
            role="tab"
            aria-selected={selectedCategory === "all"}
            onClick={() => onSelectCategory("all")}
            className={`inline-flex shrink-0 items-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-bold transition-all sm:text-sm cursor-pointer ${
              selectedCategory === "all"
                ? "bg-[#2C1810] text-white shadow-sm"
                : "border border-[#E9DED2] bg-white text-[#4A2F21] hover:border-[#C88A4B]/60 hover:bg-[#F7EFE6]"
            }`}
          >
            <CategoryIcon
              name="all"
              className={`h-4 w-4 ${
                selectedCategory === "all" ? "text-[#C88A4B]" : "text-[#8C6A54]"
              }`}
            />
            <span>الكل</span>
            <span
              className={`rounded-full px-1.5 py-0.5 text-[10px] font-extrabold ${
                selectedCategory === "all"
                  ? "bg-white/15 text-[#F5DFC8]"
                  : "bg-[#F3EBE2] text-[#6B4E3D]"
              }`}
            >
              {totalCount}
            </span>
          </button>

          {featuredCount > 0 && (
            <button
              type="button"
              role="tab"
              aria-selected={selectedCategory === "featured"}
              onClick={() => onSelectCategory("featured")}
              className={`inline-flex shrink-0 items-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-bold transition-all sm:text-sm cursor-pointer ${
                selectedCategory === "featured"
                  ? "bg-[#C88A4B] text-[#2C1810] shadow-sm"
                  : "border border-[#E9DED2] bg-white text-[#4A2F21] hover:border-[#C88A4B]/60 hover:bg-[#F7EFE6]"
              }`}
            >
              <CategoryIcon
                name="featured"
                className={`h-4 w-4 ${
                  selectedCategory === "featured"
                    ? "text-[#2C1810]"
                    : "text-[#C88A4B]"
                }`}
              />
              <span>الأكثر طلباً</span>
              <span
                className={`rounded-full px-1.5 py-0.5 text-[10px] font-extrabold ${
                  selectedCategory === "featured"
                    ? "bg-[#2C1810]/15 text-[#2C1810]"
                    : "bg-[#F3EBE2] text-[#6B4E3D]"
                }`}
              >
                {featuredCount}
              </span>
            </button>
          )}

          {categories.map((category) => {
            const isActive = selectedCategory === category.id;
            const count = countsByCategory[category.id] ?? 0;

            return (
              <button
                key={category.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => onSelectCategory(category.id)}
                className={`inline-flex shrink-0 items-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-bold transition-all sm:text-sm cursor-pointer ${
                  isActive
                    ? "bg-[#2C1810] text-white shadow-sm"
                    : "border border-[#E9DED2] bg-white text-[#4A2F21] hover:border-[#C88A4B]/60 hover:bg-[#F7EFE6]"
                }`}
              >
                <CategoryIcon
                  name={category.icon_name}
                  className={`h-4 w-4 ${
                    isActive ? "text-[#C88A4B]" : "text-[#8C6A54]"
                  }`}
                />
                <span>{category.name}</span>
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] font-extrabold ${
                    isActive
                      ? "bg-white/15 text-[#F5DFC8]"
                      : "bg-[#F3EBE2] text-[#6B4E3D]"
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
