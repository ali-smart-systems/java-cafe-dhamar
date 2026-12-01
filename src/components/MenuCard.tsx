"use client";

import { useState } from "react";
import Image from "next/image";
import { Coffee, Minus, Plus, Sparkles, Trash2 } from "lucide-react";
import { formatYER } from "@/lib/format";
import type { MenuItem } from "@/types/database";

interface MenuCardProps {
  item: MenuItem;
  categoryName?: string;
  quantity: number;
  isCafeOpen: boolean;
  onAdd: (item: MenuItem) => void;
  onUpdateQuantity: (itemId: string, nextQuantity: number) => void;
}

export function MenuCard({
  item,
  categoryName,
  quantity,
  isCafeOpen,
  onAdd,
  onUpdateQuantity,
}: MenuCardProps) {
  const [imgError, setImgError] = useState(false);
  const canOrder = item.is_available && isCafeOpen;

  return (
    <article
      className={`group flex flex-col overflow-hidden rounded-3xl border bg-white shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md ${
        quantity > 0
          ? "border-[#C88A4B] ring-2 ring-[#C88A4B]/20"
          : "border-[#EFE5DA]"
      } ${!item.is_available ? "opacity-75" : ""}`}
    >
      {/* صورة الصنف */}
      <div className="relative aspect-[16/11] w-full overflow-hidden bg-[#F3EBE2]">
        {item.image_url && !imgError ? (
          <Image
            src={item.image_url}
            alt={item.name}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            onError={() => setImgError(true)}
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#3A2116] to-[#2C1810] text-[#E6B37C]">
            <Coffee className="h-10 w-10 opacity-85" />
            <span className="mt-2 text-xs font-bold text-[#F5DFC8]">
              جافا كافي ذمار
            </span>
          </div>
        )}

        {/* تدرج خفيف أسفل الصورة */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/45 to-transparent" />

        {/* شارات فوق الصورة */}
        <div className="absolute top-3 right-3 left-3 flex items-start justify-between gap-2">
          {item.is_featured ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-[#2C1810]/90 px-2.5 py-1 text-[11px] font-bold text-[#F2C38B] backdrop-blur-xs shadow-xs">
              <Sparkles className="h-3 w-3 text-[#C88A4B]" />
              مميز
            </span>
          ) : (
            <span />
          )}

          {quantity > 0 && (
            <span className="inline-flex h-7 min-w-7 items-center justify-center rounded-full bg-[#C88A4B] px-2 text-xs font-extrabold text-[#2C1810] shadow-md">
              {quantity} في السلة
            </span>
          )}
        </div>

        {!item.is_available && (
          <div className="absolute inset-0 flex items-center justify-center bg-[#2C1810]/55 backdrop-blur-[1px]">
            <span className="rounded-full bg-white px-3.5 py-1 text-xs font-extrabold text-[#2C1810] shadow-sm">
              غير متوفر حالياً
            </span>
          </div>
        )}

        {categoryName && (
          <span className="absolute right-3 bottom-2.5 rounded-full bg-white/90 px-2.5 py-0.5 text-[11px] font-bold text-[#2C1810] backdrop-blur-xs">
            {categoryName}
          </span>
        )}
      </div>

      {/* تفاصيل الصنف */}
      <div className="flex flex-1 flex-col p-4">
        <h3 className="text-base font-extrabold leading-snug text-[#2C1810]">
          {item.name}
        </h3>

        {item.description && (
          <p className="mt-1.5 line-clamp-2 flex-1 text-xs leading-6 text-[#6F5544] sm:text-[13px]">
            {item.description}
          </p>
        )}

        {/* السعر وزر الإضافة / التحكم بالكمية */}
        <div className="mt-4 flex items-center justify-between gap-3 border-t border-[#F4ECE3] pt-3.5">
          <div>
            <span className="block text-[10px] font-semibold text-[#8C6A54]">
              السعر
            </span>
            <span className="text-base font-extrabold text-[#2C1810] sm:text-lg">
              {formatYER(item.price)}
            </span>
          </div>

          {!item.is_available ? (
            <span className="rounded-xl bg-[#F3EBE2] px-3 py-2 text-xs font-bold text-[#8C6A54]">
              نفذت الكمية
            </span>
          ) : !isCafeOpen ? (
            <span className="rounded-xl bg-[#F3EBE2] px-3 py-2 text-xs font-bold text-[#8C6A54]">
              مغلق الآن
            </span>
          ) : quantity === 0 ? (
            <button
              type="button"
              onClick={() => onAdd(item)}
              disabled={!canOrder}
              className="inline-flex items-center gap-1.5 rounded-2xl bg-[#2C1810] px-4 py-2.5 text-xs font-extrabold text-white shadow-xs transition-all hover:bg-[#43261A] active:scale-95 cursor-pointer"
            >
              <Plus className="h-4 w-4 text-[#C88A4B]" strokeWidth={2.6} />
              <span>أضف للسلة</span>
            </button>
          ) : (
            <div className="inline-flex items-center gap-1.5 rounded-2xl border border-[#C88A4B]/40 bg-[#FAF6F2] p-1">
              <button
                type="button"
                onClick={() => onUpdateQuantity(item.id, quantity + 1)}
                aria-label={`زيادة كمية ${item.name}`}
                className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#2C1810] text-white transition-colors hover:bg-[#43261A] active:scale-95 cursor-pointer"
              >
                <Plus className="h-4 w-4 text-[#C88A4B]" />
              </button>

              <span className="min-w-7 text-center text-sm font-extrabold text-[#2C1810]">
                {quantity}
              </span>

              <button
                type="button"
                onClick={() => onUpdateQuantity(item.id, quantity - 1)}
                aria-label={`تقليل كمية ${item.name}`}
                className="flex h-8 w-8 items-center justify-center rounded-xl bg-white text-[#2C1810] ring-1 ring-[#E6D8C9] transition-colors hover:bg-rose-50 hover:text-rose-700 active:scale-95 cursor-pointer"
              >
                {quantity === 1 ? (
                  <Trash2 className="h-3.5 w-3.5" />
                ) : (
                  <Minus className="h-4 w-4" />
                )}
              </button>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
