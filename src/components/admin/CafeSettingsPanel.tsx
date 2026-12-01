"use client";

import { useState } from "react";
import {
  Clock,
  Loader2,
  MapPin,
  MessageCircle,
  Power,
  Save,
  Store,
  Truck,
} from "lucide-react";
import { formatYER } from "@/lib/format";
import type { CafeSettings } from "@/types/database";

interface CafeSettingsPanelProps {
  settings: CafeSettings;
  onSave: (nextSettings: CafeSettings) => Promise<void>;
}

export function CafeSettingsPanel({
  settings,
  onSave,
}: CafeSettingsPanelProps) {
  const [form, setForm] = useState<CafeSettings>(settings);
  const [isSaving, setIsSaving] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSaving(true);
    try {
      await onSave({
        ...form,
        delivery_fee: Math.max(0, Math.round(Number(form.delivery_fee) || 0)),
      });
    } finally {
      setIsSaving(false);
    }
  }

  async function handleQuickToggleOpen() {
    const updated = { ...form, is_open: !form.is_open };
    setForm(updated);
    setIsSaving(true);
    try {
      await onSave(updated);
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-extrabold text-[#2C1810]">
          إعدادات الكافتيريا
        </h2>
        <p className="text-xs text-[#7D5E4C]">
          تحكم بحالة فتح/إغلاق الطلبات، رقم الواتساب، رسوم التوصيل داخل ذمار،
          وساعات العمل.
        </p>
      </div>

      {/* بطاقة التحكم الفوري بحالة الكافتيريا */}
      <div
        className={`flex flex-wrap items-center justify-between gap-4 rounded-3xl border p-5 shadow-xs ${
          form.is_open
            ? "border-emerald-200 bg-emerald-50/70"
            : "border-rose-200 bg-rose-50/70"
        }`}
      >
        <div className="flex items-center gap-3.5">
          <div
            className={`flex h-12 w-12 items-center justify-center rounded-2xl ${
              form.is_open
                ? "bg-emerald-600 text-white"
                : "bg-rose-600 text-white"
            }`}
          >
            <Power className="h-6 w-6" />
          </div>
          <div>
            <h3 className="text-base font-extrabold text-[#2C1810]">
              {form.is_open
                ? "الكافتيريا مفتوحة الآن لاستقبال الطلبات"
                : "الكافتيريا مغلقة مؤقتاً"}
            </h3>
            <p className="text-xs text-[#5C4030]">
              {form.is_open
                ? "يمكن للزبائن تصفح القائمة وإرسال الطلبات حالياً."
                : "سيظهر للزبائن أن الكافتيريا مغلقة ولن يتمكنوا من إتمام طلب جديد."}
            </p>
          </div>
        </div>

        <button
          type="button"
          disabled={isSaving}
          onClick={handleQuickToggleOpen}
          className={`rounded-2xl px-5 py-3 text-sm font-extrabold text-white shadow-sm transition-all cursor-pointer disabled:opacity-60 ${
            form.is_open
              ? "bg-rose-600 hover:bg-rose-500"
              : "bg-emerald-600 hover:bg-emerald-500"
          }`}
        >
          {form.is_open ? "إغلاق استقبال الطلبات" : "فتح استقبال الطلبات"}
        </button>
      </div>

      {/* نموذج تفاصيل الإعدادات */}
      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-3xl border border-[#EFE5DA] bg-white p-5 shadow-xs sm:p-6"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="setting_cafe_name"
              className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-[#5C4030]"
            >
              <Store className="h-3.5 w-3.5 text-[#C88A4B]" />
              <span>اسم الكافتيريا</span>
            </label>
            <input
              id="setting_cafe_name"
              type="text"
              required
              value={form.cafe_name}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, cafe_name: e.target.value }))
              }
              className="w-full rounded-xl border border-[#E6D8C9] bg-[#FAF6F2]/50 px-3.5 py-2.5 text-sm font-bold text-[#2C1810] focus:border-[#C88A4B] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="setting_location"
              className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-[#5C4030]"
            >
              <MapPin className="h-3.5 w-3.5 text-[#C88A4B]" />
              <span>الموقع / العنوان</span>
            </label>
            <input
              id="setting_location"
              type="text"
              required
              value={form.location_text}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, location_text: e.target.value }))
              }
              className="w-full rounded-xl border border-[#E6D8C9] bg-[#FAF6F2]/50 px-3.5 py-2.5 text-sm text-[#2C1810] focus:border-[#C88A4B] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="setting_whatsapp"
              className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-[#5C4030]"
            >
              <MessageCircle className="h-3.5 w-3.5 text-emerald-600" />
              <span>رقم واتساب الكافتيريا (بالمفتاح الدولي 967)</span>
            </label>
            <input
              id="setting_whatsapp"
              type="tel"
              dir="ltr"
              required
              value={form.whatsapp_number}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  whatsapp_number: e.target.value,
                }))
              }
              placeholder="967775123456"
              className="w-full rounded-xl border border-[#E6D8C9] bg-[#FAF6F2]/50 px-3.5 py-2.5 text-right font-mono text-sm font-bold text-[#2C1810] focus:border-[#C88A4B] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="setting_delivery_fee"
              className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-[#5C4030]"
            >
              <Truck className="h-3.5 w-3.5 text-[#C88A4B]" />
              <span>رسوم التوصيل داخل ذمار (ريال يمني)</span>
            </label>
            <input
              id="setting_delivery_fee"
              type="number"
              min={0}
              step={50}
              required
              value={form.delivery_fee}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  delivery_fee: Number(e.target.value),
                }))
              }
              className="w-full rounded-xl border border-[#E6D8C9] bg-[#FAF6F2]/50 px-3.5 py-2.5 text-sm font-extrabold text-[#2C1810] focus:border-[#C88A4B] focus:bg-white focus:outline-none"
            />
            <span className="mt-1 block text-[11px] font-bold text-[#8C6A54]">
              الرسوم المعروضة للزبائن: {formatYER(Number(form.delivery_fee) || 0)}
            </span>
          </div>

          <div className="sm:col-span-2">
            <label
              htmlFor="setting_hours"
              className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-[#5C4030]"
            >
              <Clock className="h-3.5 w-3.5 text-[#C88A4B]" />
              <span>ساعات العمل</span>
            </label>
            <input
              id="setting_hours"
              type="text"
              required
              value={form.opening_hours}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, opening_hours: e.target.value }))
              }
              placeholder="يومياً من 7:00 صباحاً حتى 11:30 مساءً"
              className="w-full rounded-xl border border-[#E6D8C9] bg-[#FAF6F2]/50 px-3.5 py-2.5 text-sm text-[#2C1810] focus:border-[#C88A4B] focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        <div className="flex justify-end border-t border-[#F4ECE3] pt-4">
          <button
            type="submit"
            disabled={isSaving}
            className="inline-flex items-center gap-2 rounded-2xl bg-[#2C1810] px-6 py-3 text-sm font-extrabold text-white shadow-sm transition-colors hover:bg-[#43261A] disabled:opacity-60 cursor-pointer"
          >
            {isSaving ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin text-[#C88A4B]" />
                <span>جاري الحفظ...</span>
              </>
            ) : (
              <>
                <Save className="h-4 w-4 text-[#C88A4B]" />
                <span>حفظ إعدادات الكافتيريا</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
