"use client";

import {
  ArrowDown,
  Clock,
  Coffee,
  MapPin,
  MessageCircle,
  Sparkles,
  Truck,
} from "lucide-react";
import { buildWhatsAppContactUrl, formatYER } from "@/lib/format";
import type { CafeSettings } from "@/types/database";

interface HeroSectionProps {
  settings: CafeSettings;
  totalItemsCount: number;
}

export function HeroSection({ settings, totalItemsCount }: HeroSectionProps) {
  const whatsappUrl = buildWhatsAppContactUrl(settings);
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    `${settings.cafe_name} ${settings.location_text}`,
  )}`;

  return (
    <section
      id="top"
      className="relative overflow-hidden bg-[#2C1810] text-white"
    >
      {/* خلفية دافئة متدرجة مستوحاة من القهوة والكراميل */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 18% 22%, rgba(200, 138, 75, 0.28) 0%, transparent 48%), radial-gradient(circle at 86% 78%, rgba(200, 138, 75, 0.18) 0%, transparent 52%), linear-gradient(135deg, #2C1810 0%, #3B2015 55%, #23120B 100%)",
        }}
      />

      {/* زخرفة ناعمة */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -left-24 h-72 w-72 rounded-full border border-[#C88A4B]/15"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-32 -right-16 h-80 w-80 rounded-full border border-[#C88A4B]/10"
      />

      <div className="relative mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14 lg:py-16">
        <div className="grid items-center gap-8 lg:grid-cols-12">
          {/* العمود الرئيسي */}
          <div className="lg:col-span-8">
            {/* شارة الحالة والموقع */}
            <div className="mb-4 flex flex-wrap items-center gap-2.5">
              <span
                className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-bold shadow-xs ${
                  settings.is_open
                    ? "bg-emerald-500/20 text-emerald-200 ring-1 ring-emerald-400/35"
                    : "bg-rose-500/20 text-rose-200 ring-1 ring-rose-400/35"
                }`}
              >
                <span
                  className={`h-2 w-2 rounded-full ${
                    settings.is_open
                      ? "bg-emerald-400 animate-pulse"
                      : "bg-rose-400"
                  }`}
                />
                {settings.is_open
                  ? "مفتوح الآن لاستقبال الطلبات"
                  : "الكافتيريا مغلقة حالياً"}
              </span>

              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-[#F5DFC8] ring-1 ring-white/15">
                <Sparkles className="h-3.5 w-3.5 text-[#C88A4B]" />
                <span>أكثر من {totalItemsCount} صنف طازج يومياً</span>
              </span>
            </div>

            {/* العنوان الرئيسي */}
            <h1 className="text-3xl font-extrabold leading-tight tracking-tight text-white sm:text-4xl lg:text-5xl">
              {settings.cafe_name}
              <span className="mt-1.5 block text-xl font-bold text-[#E6B37C] sm:text-2xl lg:text-3xl">
                {settings.location_text}
              </span>
            </h1>

            <p className="mt-4 max-w-2xl text-sm leading-7 text-[#E8D9CC] sm:text-base">
              مذاق القهوة اليمنية المختصة والمشروبات الساخنة والعصائر الطازجة، مع
              تشكيلة مميزة من البرجر والحلويات والمعجنات المخبوزة يومياً. اطلب
              الآن بضغطة زر للاستلام الفوري أو التوصيل السريع داخل مدينة ذمار.
            </p>

            {/* أزرار الإجراء */}
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <a
                href="#menu"
                className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#C88A4B] px-6 py-3 text-sm font-extrabold text-[#2C1810] shadow-lg shadow-black/20 transition-all hover:bg-[#D59A5D] active:scale-[0.98]"
              >
                <span>تصفح القائمة واطلب الآن</span>
                <ArrowDown className="h-4 w-4" />
              </a>

              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-2xl bg-white/12 px-5 py-3 text-sm font-bold text-white ring-1 ring-white/20 backdrop-blur-xs transition-all hover:bg-white/20"
              >
                <MessageCircle className="h-4 w-4 text-emerald-300" />
                <span>تواصل واتساب</span>
              </a>

              <a
                href={mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-2xl bg-white/8 px-4 py-3 text-sm font-semibold text-[#F5DFC8] ring-1 ring-white/15 transition-all hover:bg-white/15"
              >
                <MapPin className="h-4 w-4 text-[#C88A4B]" />
                <span>موقعنا</span>
              </a>
            </div>
          </div>

          {/* بطاقة معلومات الكافتيريا السريعة */}
          <div className="lg:col-span-4">
            <div className="rounded-3xl border border-white/12 bg-white/8 p-5 backdrop-blur-md shadow-xl shadow-black/15">
              <div className="mb-4 flex items-center gap-3 border-b border-white/10 pb-3.5">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#C88A4B]/20 text-[#E6B37C] ring-1 ring-[#C88A4B]/30">
                  <Coffee className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs font-medium text-[#D9C5B2]">
                    Java Cafe — Dhamar
                  </p>
                  <p className="text-sm font-extrabold text-white">
                    معلومات الكافتيريا والتوصيل
                  </p>
                </div>
              </div>

              <div className="space-y-3 text-xs sm:text-sm">
                <div className="flex items-start gap-2.5">
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#C88A4B]" />
                  <div>
                    <p className="font-bold text-white">ساعات العمل</p>
                    <p className="text-[#DECBB9]">{settings.opening_hours}</p>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#C88A4B]" />
                  <div>
                    <p className="font-bold text-white">العنوان</p>
                    <p className="text-[#DECBB9]">{settings.location_text}</p>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <Truck className="mt-0.5 h-4 w-4 shrink-0 text-[#C88A4B]" />
                  <div>
                    <p className="font-bold text-white">الاستلام والتوصيل</p>
                    <p className="text-[#DECBB9]">
                      استلام مجاني من الكافتيريا • توصيل داخل ذمار بـ{" "}
                      <span className="font-extrabold text-[#E6B37C]">
                        {formatYER(settings.delivery_fee)}
                      </span>
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
