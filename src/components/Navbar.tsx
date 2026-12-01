"use client";

import { Coffee, MapPin, MessageCircle, ShoppingBag } from "lucide-react";
import { buildWhatsAppContactUrl, formatYER } from "@/lib/format";
import type { CafeSettings } from "@/types/database";

interface NavbarProps {
  settings: CafeSettings;
  cartCount: number;
  cartSubtotal: number;
  onOpenCart: () => void;
}

export function Navbar({
  settings,
  cartCount,
  cartSubtotal,
  onOpenCart,
}: NavbarProps) {
  const whatsappUrl = buildWhatsAppContactUrl(settings);

  return (
    <header className="sticky top-0 z-40 border-b border-[#E9DED2]/90 bg-[#FAF6F2]/92 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:h-[72px] sm:px-6">
        {/* الشعار والاسم */}
        <a
          href="#top"
          className="flex min-w-0 items-center gap-2.5 group focus:outline-none"
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#2C1810] text-[#C88A4B] shadow-sm transition-transform duration-200 group-hover:scale-105 sm:h-11 sm:w-11">
            <Coffee className="h-5 w-5 sm:h-6 sm:w-6" strokeWidth={2.2} />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="truncate text-base font-extrabold tracking-tight text-[#2C1810] sm:text-lg">
                {settings.cafe_name}
              </span>
              <span
                className={`hidden items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-bold sm:inline-flex ${
                  settings.is_open
                    ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200"
                    : "bg-rose-50 text-rose-700 ring-1 ring-rose-200"
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    settings.is_open
                      ? "bg-emerald-500 animate-pulse"
                      : "bg-rose-500"
                  }`}
                />
                {settings.is_open ? "مفتوح الآن" : "مغلق حالياً"}
              </span>
            </div>
            <p className="flex items-center gap-1 truncate text-xs text-[#6B4E3D]">
              <MapPin className="h-3 w-3 shrink-0 text-[#C88A4B]" />
              <span className="truncate">{settings.location_text}</span>
            </p>
          </div>
        </a>

        {/* أزرار الإجراءات السريعة */}
        <div className="flex items-center gap-2 sm:gap-3">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden items-center gap-1.5 rounded-xl border border-[#E9DED2] bg-white px-3.5 py-2 text-xs font-bold text-[#2C1810] shadow-xs transition-all hover:border-emerald-300 hover:bg-emerald-50/70 hover:text-emerald-800 md:inline-flex"
          >
            <MessageCircle className="h-4 w-4 text-emerald-600" />
            <span>واتساب الكافتيريا</span>
          </a>

          <button
            type="button"
            onClick={onOpenCart}
            aria-label="فتح سلة المشتريات"
            className="relative flex items-center gap-2.5 rounded-2xl bg-[#2C1810] px-3.5 py-2 text-white shadow-sm transition-all hover:bg-[#43261A] active:scale-[0.98] sm:px-4 sm:py-2.5 cursor-pointer"
          >
            <div className="relative">
              <ShoppingBag className="h-5 w-5 text-[#C88A4B]" />
              {cartCount > 0 && (
                <span className="absolute -top-2 -left-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#C88A4B] px-1 text-[11px] font-extrabold text-[#2C1810] ring-2 ring-[#2C1810]">
                  {cartCount}
                </span>
              )}
            </div>
            <div className="hidden text-right sm:block">
              <div className="text-[11px] leading-none text-[#E9DED2]">
                سلة الطلب
              </div>
              <div className="mt-0.5 text-xs font-extrabold text-white">
                {cartCount > 0 ? formatYER(cartSubtotal) : "فارغة"}
              </div>
            </div>
          </button>
        </div>
      </div>
    </header>
  );
}
