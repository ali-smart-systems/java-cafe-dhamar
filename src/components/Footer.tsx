"use client";

import Link from "next/link";
import { Clock, Coffee, Lock, MapPin, MessageCircle } from "lucide-react";
import { buildWhatsAppContactUrl } from "@/lib/format";
import type { CafeSettings } from "@/types/database";

interface FooterProps {
  settings: CafeSettings;
}

export function Footer({ settings }: FooterProps) {
  const whatsappUrl = buildWhatsAppContactUrl(settings);

  return (
    <footer className="mt-16 border-t border-[#3E2419] bg-[#2C1810] pb-24 text-[#E8D9CC] md:pb-10">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="grid gap-8 md:grid-cols-3">
          <div>
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#C88A4B]/20 text-[#E6B37C] ring-1 ring-[#C88A4B]/30">
                <Coffee className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-base font-extrabold text-white">
                  {settings.cafe_name}
                </h2>
                <p className="text-xs text-[#C88A4B]">Java Cafe — Dhamar</p>
              </div>
            </div>
            <p className="mt-3 text-xs leading-6 text-[#D8C4B2]">
              وجهتك المفضلة للقهوة المختصة والمشروبات الدافئة والوجبات السريعة
              الطازجة في مدينة ذمار. جودة عالية، طعم أصيل، وتوصيل سريع.
            </p>
          </div>

          <div className="space-y-2.5 text-xs">
            <h3 className="text-sm font-extrabold text-white">
              العنوان وساعات الدوام
            </h3>
            <p className="flex items-center gap-2 text-[#DECBB9]">
              <MapPin className="h-4 w-4 shrink-0 text-[#C88A4B]" />
              <span>{settings.location_text}</span>
            </p>
            <p className="flex items-center gap-2 text-[#DECBB9]">
              <Clock className="h-4 w-4 shrink-0 text-[#C88A4B]" />
              <span>{settings.opening_hours}</span>
            </p>
          </div>

          <div className="space-y-3">
            <h3 className="text-sm font-extrabold text-white">
              للطلبات السريعة والاستفسار
            </h3>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-2xl bg-emerald-600 px-4 py-2.5 text-xs font-extrabold text-white transition-colors hover:bg-emerald-500"
            >
              <MessageCircle className="h-4 w-4" />
              <span>تواصل معنا عبر واتساب</span>
            </a>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-center justify-between gap-2 border-t border-white/10 pt-5 text-center text-xs text-[#B9A18E] sm:flex-row">
          <span>
            © 2026 {settings.cafe_name} — {settings.location_text}. جميع الحقوق
            محفوظة.
          </span>
          <Link
            href="/admin"
            className="inline-flex items-center gap-1 text-[#C88A4B]/80 transition-colors hover:text-[#E6B37C]"
          >
            <Lock className="h-3 w-3" />
            <span>لوحة الإدارة</span>
          </Link>
        </div>
      </div>
    </footer>
  );
}
