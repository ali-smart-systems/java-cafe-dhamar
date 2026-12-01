"use client";

import { useState } from "react";
import {
  Check,
  Copy,
  CreditCard,
  Loader2,
  Pencil,
  Plus,
  Power,
  Trash2,
  X,
} from "lucide-react";
import type { PaymentMethod } from "@/types/database";

const PROVIDER_PRESETS = [
  "كريمي جوال (حاسب)",
  "محفظة جوالي",
  "ون كاش (OneCash)",
  "محفظة فلوسك",
  "كاش عند الاستلام",
  "تحويل بنكي",
];

interface PaymentMethodsPanelProps {
  paymentMethods: PaymentMethod[];
  onCreate: (input: {
    provider_name: string;
    account_name: string;
    account_number: string;
    instructions: string;
    is_active: boolean;
  }) => Promise<void>;
  onUpdate: (
    id: string,
    updates: Partial<Omit<PaymentMethod, "id">>,
  ) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

interface PaymentFormState {
  id: string | null;
  provider_name: string;
  account_name: string;
  account_number: string;
  instructions: string;
  is_active: boolean;
}

export function PaymentMethodsPanel({
  paymentMethods,
  onCreate,
  onUpdate,
  onDelete,
}: PaymentMethodsPanelProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const [form, setForm] = useState<PaymentFormState>({
    id: null,
    provider_name: "",
    account_name: "كافتيريا جافا كافي - ذمار",
    account_number: "",
    instructions: "",
    is_active: true,
  });

  function openCreateModal(presetName = "") {
    setForm({
      id: null,
      provider_name: presetName,
      account_name:
        presetName === "كاش عند الاستلام"
          ? "الدفع نقداً"
          : "كافتيريا جافا كافي - ذمار",
      account_number: "",
      instructions:
        presetName === "كاش عند الاستلام"
          ? "ادفع نقداً عند الاستلام من الكافتيريا أو لمندوب التوصيل."
          : "قم بالتحويل إلى الحساب الموضح أعلاه ثم أدخل رقم الإشعار أو أرسله عبر واتساب.",
      is_active: true,
    });
    setIsModalOpen(true);
  }

  function openEditModal(method: PaymentMethod) {
    setForm({
      id: method.id,
      provider_name: method.provider_name,
      account_name: method.account_name,
      account_number: method.account_number,
      instructions: method.instructions,
      is_active: method.is_active,
    });
    setIsModalOpen(true);
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form.provider_name.trim() || !form.account_name.trim()) return;
    setIsSaving(true);
    try {
      const payload = {
        provider_name: form.provider_name.trim(),
        account_name: form.account_name.trim(),
        account_number: form.account_number.trim(),
        instructions: form.instructions.trim(),
        is_active: form.is_active,
      };
      if (form.id) {
        await onUpdate(form.id, payload);
      } else {
        await onCreate(payload);
      }
      setIsModalOpen(false);
    } finally {
      setIsSaving(false);
    }
  }

  async function handleToggleActive(method: PaymentMethod) {
    setBusyId(method.id);
    try {
      await onUpdate(method.id, { is_active: !method.is_active });
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(method: PaymentMethod) {
    if (!window.confirm(`هل تريد حذف وسيلة الدفع "${method.provider_name}"؟`)) {
      return;
    }
    setBusyId(method.id);
    try {
      await onDelete(method.id);
    } finally {
      setBusyId(null);
    }
  }

  async function handleCopy(method: PaymentMethod) {
    if (!method.account_number) return;
    try {
      await navigator.clipboard.writeText(method.account_number);
      setCopiedId(method.id);
      setTimeout(() => setCopiedId((prev) => (prev === method.id ? null : prev)), 1800);
    } catch {
      // تجاهل
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-extrabold text-[#2C1810]">
            إدارة حسابات وطرق الدفع
          </h2>
          <p className="text-xs text-[#7D5E4C]">
            أضف أو عدّل حسابات الكريمي، جوالي، ون كاش، فلوسك، أو الدفع النقدي
            وفعّلها بضغطة زر.
          </p>
        </div>

        <button
          type="button"
          onClick={() => openCreateModal()}
          className="inline-flex items-center gap-2 rounded-2xl bg-[#2C1810] px-4 py-2.5 text-sm font-extrabold text-white shadow-sm hover:bg-[#43261A] cursor-pointer"
        >
          <Plus className="h-4 w-4 text-[#C88A4B]" />
          <span>إضافة حساب دفع جديد</span>
        </button>
      </div>

      {/* اختصارات سريعة لإضافة وسائل الدفع الشائعة في اليمن */}
      <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-[#EFE5DA] bg-white p-3.5">
        <span className="text-xs font-extrabold text-[#7D5E4C]">
          إضافة سريعة:
        </span>
        {PROVIDER_PRESETS.map((preset) => (
          <button
            key={preset}
            type="button"
            onClick={() => openCreateModal(preset)}
            className="rounded-xl border border-[#E9DED2] bg-[#FAF6F2] px-3 py-1.5 text-xs font-bold text-[#2C1810] transition-colors hover:border-[#C88A4B] hover:bg-[#F3EBE2] cursor-pointer"
          >
            + {preset}
          </button>
        ))}
      </div>

      {/* بطاقات حسابات الدفع */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {paymentMethods.map((method) => {
          const isBusy = busyId === method.id;
          return (
            <div
              key={method.id}
              className={`flex flex-col justify-between rounded-3xl border bg-white p-4 shadow-2xs transition-all sm:p-5 ${
                method.is_active
                  ? "border-[#EFE5DA]"
                  : "border-dashed border-[#DFD1C2] opacity-75"
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#FAF6F2] text-[#C88A4B] ring-1 ring-[#E9DED2]">
                      <CreditCard className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="text-sm font-extrabold text-[#2C1810]">
                        {method.provider_name}
                      </h3>
                      <p className="text-xs text-[#7D5E4C]">
                        {method.account_name}
                      </p>
                    </div>
                  </div>

                  <span
                    className={`rounded-full px-2.5 py-1 text-[11px] font-extrabold ${
                      method.is_active
                        ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200"
                        : "bg-slate-100 text-slate-600 ring-1 ring-slate-200"
                    }`}
                  >
                    {method.is_active ? "مفعّل" : "معطّل"}
                  </span>
                </div>

                {method.account_number && (
                  <div className="mt-3.5 flex items-center justify-between gap-2 rounded-2xl bg-[#FAF6F2] px-3.5 py-2.5 ring-1 ring-[#ECE1D5]">
                    <div>
                      <span className="block text-[10px] font-bold text-[#8C6A54]">
                        رقم الحساب / المحفظة
                      </span>
                      <span
                        dir="ltr"
                        className="inline-block font-mono text-sm font-extrabold text-[#2C1810]"
                      >
                        {method.account_number}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopy(method)}
                      className="inline-flex items-center gap-1 rounded-xl bg-white px-2.5 py-1.5 text-xs font-bold text-[#2C1810] ring-1 ring-[#E6D8C9] hover:bg-[#F3EBE2] cursor-pointer"
                    >
                      {copiedId === method.id ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-600" />
                          <span>نُسخ</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5 text-[#C88A4B]" />
                          <span>نسخ</span>
                        </>
                      )}
                    </button>
                  </div>
                )}

                {method.instructions && (
                  <p className="mt-3 text-xs leading-6 text-[#6F5544]">
                    {method.instructions}
                  </p>
                )}
              </div>

              <div className="mt-4 flex items-center justify-between gap-2 border-t border-[#F4ECE3] pt-3.5">
                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => handleToggleActive(method)}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-extrabold transition-colors cursor-pointer ${
                    method.is_active
                      ? "bg-amber-50 text-amber-900 ring-1 ring-amber-200 hover:bg-amber-100"
                      : "bg-emerald-600 text-white hover:bg-emerald-500"
                  }`}
                >
                  <Power className="h-3.5 w-3.5" />
                  <span>{method.is_active ? "تعطيل مؤقت" : "تفعيل الحساب"}</span>
                </button>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => openEditModal(method)}
                    className="inline-flex items-center gap-1 rounded-xl border border-[#E9DED2] bg-white px-3 py-2 text-xs font-bold text-[#2C1810] hover:bg-[#FAF6F2] cursor-pointer"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    <span>تعديل</span>
                  </button>
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => handleDelete(method)}
                    aria-label={`حذف ${method.provider_name}`}
                    className="flex h-9 w-9 items-center justify-center rounded-xl border border-rose-200 bg-rose-50 text-rose-600 hover:bg-rose-100 cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* نافذة إضافة / تعديل حساب الدفع */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1D0F0A]/60 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-3xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#EFE5DA] px-5 py-4">
              <h3 className="text-base font-extrabold text-[#2C1810]">
                {form.id ? "تعديل حساب الدفع" : "إضافة وسيلة / حساب دفع"}
              </h3>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#FAF6F2] text-[#2C1810] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 p-5">
              <div>
                <label className="mb-1 block text-xs font-bold text-[#5C4030]">
                  اسم مزود الخدمة / الوسيلة{" "}
                  <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={form.provider_name}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      provider_name: e.target.value,
                    }))
                  }
                  placeholder="مثال: كريمي جوال (حاسب)"
                  className="w-full rounded-xl border border-[#E6D8C9] bg-[#FAF6F2]/50 px-3.5 py-2.5 text-sm text-[#2C1810] focus:border-[#C88A4B] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-[#5C4030]">
                  اسم صاحب الحساب <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={form.account_name}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      account_name: e.target.value,
                    }))
                  }
                  placeholder="مثال: كافتيريا جافا كافي - ذمار"
                  className="w-full rounded-xl border border-[#E6D8C9] bg-[#FAF6F2]/50 px-3.5 py-2.5 text-sm text-[#2C1810] focus:border-[#C88A4B] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-[#5C4030]">
                  رقم الحساب / المحفظة{" "}
                  <span className="font-normal text-[#8C6A54]">
                    (اتركه فارغاً للدفع النقدي)
                  </span>
                </label>
                <input
                  type="text"
                  dir="ltr"
                  value={form.account_number}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      account_number: e.target.value,
                    }))
                  }
                  placeholder="3014589210"
                  className="w-full rounded-xl border border-[#E6D8C9] bg-[#FAF6F2]/50 px-3.5 py-2.5 text-right font-mono text-sm font-bold text-[#2C1810] focus:border-[#C88A4B] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-[#5C4030]">
                  تعليمات التحويل للزبون
                </label>
                <textarea
                  rows={3}
                  value={form.instructions}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      instructions: e.target.value,
                    }))
                  }
                  placeholder="اكتب تعليمات واضحة للزبون حول كيفية التحويل..."
                  className="w-full rounded-xl border border-[#E6D8C9] bg-[#FAF6F2]/50 px-3.5 py-2.5 text-sm text-[#2C1810] focus:border-[#C88A4B] focus:bg-white focus:outline-none"
                />
              </div>

              <label className="inline-flex items-center gap-2 text-xs font-bold text-[#2C1810] cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.is_active}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      is_active: e.target.checked,
                    }))
                  }
                  className="h-4 w-4 accent-[#2C1810]"
                />
                <span>تفعيل وسيلة الدفع وإظهارها للزبائن</span>
              </label>

              <div className="flex items-center gap-2.5 border-t border-[#EFE5DA] pt-4">
                <button
                  type="submit"
                  disabled={isSaving}
                  className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-[#2C1810] px-5 py-3 text-sm font-extrabold text-white hover:bg-[#43261A] disabled:opacity-60 cursor-pointer"
                >
                  {isSaving ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin text-[#C88A4B]" />
                      <span>جاري الحفظ...</span>
                    </>
                  ) : (
                    <span>{form.id ? "حفظ التعديلات" : "إضافة الحساب"}</span>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="rounded-2xl border border-[#E6D8C9] bg-white px-5 py-3 text-sm font-bold text-[#6F5544] hover:bg-[#FAF6F2] cursor-pointer"
                >
                  إلغاء
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
