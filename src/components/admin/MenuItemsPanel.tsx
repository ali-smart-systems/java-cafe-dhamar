"use client";

import { useMemo, useRef, useState } from "react";
import {
  Check,
  Coffee,
  ImagePlus,
  Loader2,
  Pencil,
  Plus,
  Search,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { uploadMenuImage } from "@/lib/admin";
import { formatYER } from "@/lib/format";
import type { Category, MenuItem } from "@/types/database";

interface MenuItemsPanelProps {
  items: MenuItem[];
  categories: Category[];
  onCreate: (input: {
    category_id: string;
    name: string;
    description: string;
    price: number;
    image_url: string;
    is_available: boolean;
    is_featured: boolean;
  }) => Promise<void>;
  onUpdate: (
    id: string,
    updates: Partial<Omit<MenuItem, "id" | "created_at">>,
  ) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

interface ItemFormState {
  id: string | null;
  name: string;
  category_id: string;
  price: string;
  description: string;
  image_url: string;
  is_available: boolean;
  is_featured: boolean;
}

export function MenuItemsPanel({
  items,
  categories,
  onCreate,
  onUpdate,
  onDelete,
}: MenuItemsPanelProps) {
  const [filterCategory, setFilterCategory] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [quickPrices, setQuickPrices] = useState<Record<string, string>>({});
  const [busyId, setBusyId] = useState<string | null>(null);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSavingModal, setIsSavingModal] = useState(false);
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [form, setForm] = useState<ItemFormState>({
    id: null,
    name: "",
    category_id: categories[0]?.id ?? "",
    price: "",
    description: "",
    image_url: "",
    is_available: true,
    is_featured: false,
  });

  const categoryNameById = useMemo(
    () => new Map(categories.map((c) => [c.id, c.name])),
    [categories],
  );

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      if (filterCategory !== "all" && item.category_id !== filterCategory) {
        return false;
      }
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q)
      );
    });
  }, [items, filterCategory, searchQuery]);

  function openCreateModal() {
    setUploadError(null);
    setForm({
      id: null,
      name: "",
      category_id: categories[0]?.id ?? "",
      price: "",
      description: "",
      image_url: "",
      is_available: true,
      is_featured: false,
    });
    setIsModalOpen(true);
  }

  function openEditModal(item: MenuItem) {
    setUploadError(null);
    setForm({
      id: item.id,
      name: item.name,
      category_id: item.category_id,
      price: String(item.price),
      description: item.description,
      image_url: item.image_url,
      is_available: item.is_available,
      is_featured: item.is_featured,
    });
    setIsModalOpen(true);
  }

  async function handleImageFileSelected(
    event: React.ChangeEvent<HTMLInputElement>,
  ) {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploadError(null);

    if (file.size > 5 * 1024 * 1024) {
      setUploadError("حجم الصورة يتجاوز 5 ميجابايت، يرجى اختيار صورة أصغر.");
      return;
    }

    setIsUploadingImage(true);
    try {
      const publicUrl = await uploadMenuImage(file);
      setForm((prev) => ({ ...prev, image_url: publicUrl }));
    } catch (err) {
      setUploadError(
        err instanceof Error ? err.message : "تعذر رفع الصورة حالياً.",
      );
    } finally {
      setIsUploadingImage(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  }

  async function handleModalSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const numericPrice = Number(form.price);
    if (!form.name.trim() || !form.category_id || Number.isNaN(numericPrice)) {
      return;
    }

    setIsSavingModal(true);
    try {
      const payload = {
        category_id: form.category_id,
        name: form.name.trim(),
        description: form.description.trim(),
        price: Math.max(0, Math.round(numericPrice)),
        image_url: form.image_url.trim(),
        is_available: form.is_available,
        is_featured: form.is_featured,
      };

      if (form.id) {
        await onUpdate(form.id, payload);
      } else {
        await onCreate(payload);
      }
      setIsModalOpen(false);
    } finally {
      setIsSavingModal(false);
    }
  }

  async function handleSaveQuickPrice(item: MenuItem) {
    const raw = quickPrices[item.id];
    if (raw === undefined) return;
    const nextPrice = Math.round(Number(raw));
    if (Number.isNaN(nextPrice) || nextPrice < 0 || nextPrice === item.price) {
      setQuickPrices((prev) => {
        const next = { ...prev };
        delete next[item.id];
        return next;
      });
      return;
    }

    setBusyId(item.id);
    try {
      await onUpdate(item.id, { price: nextPrice });
      setQuickPrices((prev) => {
        const next = { ...prev };
        delete next[item.id];
        return next;
      });
    } finally {
      setBusyId(null);
    }
  }

  async function handleToggleAvailability(item: MenuItem) {
    setBusyId(item.id);
    try {
      await onUpdate(item.id, { is_available: !item.is_available });
    } finally {
      setBusyId(null);
    }
  }

  async function handleToggleFeatured(item: MenuItem) {
    setBusyId(item.id);
    try {
      await onUpdate(item.id, { is_featured: !item.is_featured });
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(item: MenuItem) {
    if (!window.confirm(`هل أنت متأكد من حذف الصنف "${item.name}" نهائياً؟`)) {
      return;
    }
    setBusyId(item.id);
    try {
      await onDelete(item.id);
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-5">
      {/* ترويسة القسم */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-extrabold text-[#2C1810]">
            الأكلات والمشروبات والأسعار
          </h2>
          <p className="text-xs text-[#7D5E4C]">
            أضف الأصناف، عدّل السعر بالريال اليمني مباشرة، أو أوقف التوفر مؤقتاً
            بضغطة زر.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 rounded-2xl bg-[#2C1810] px-4 py-2.5 text-sm font-extrabold text-white shadow-sm transition-colors hover:bg-[#43261A] cursor-pointer"
        >
          <Plus className="h-4 w-4 text-[#C88A4B]" />
          <span>إضافة صنف جديد</span>
        </button>
      </div>

      {/* البحث وتصفية الأقسام */}
      <div className="flex flex-col gap-3 rounded-2xl border border-[#EFE5DA] bg-white p-3.5 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 right-3.5 h-4 w-4 -translate-y-1/2 text-[#9A7E6A]" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="ابحث عن صنف لتعديل سعره أو حالته..."
            className="w-full rounded-xl border border-[#E6D8C9] bg-[#FAF6F2]/60 py-2.5 pr-10 pl-3 text-sm text-[#2C1810] placeholder:text-[#9A7E6A] focus:border-[#C88A4B] focus:bg-white focus:outline-none"
          />
        </div>

        <select
          value={filterCategory}
          onChange={(e) => setFilterCategory(e.target.value)}
          className="rounded-xl border border-[#E6D8C9] bg-[#FAF6F2]/60 px-3.5 py-2.5 text-sm font-bold text-[#2C1810] focus:border-[#C88A4B] focus:bg-white focus:outline-none"
        >
          <option value="all">كل الأقسام ({items.length})</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.name}
            </option>
          ))}
        </select>
      </div>

      {/* بطاقات الأصناف مع تعديل السعر المباشر وزر نفذت الكمية */}
      <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-2">
        {filteredItems.map((item) => {
          const isBusy = busyId === item.id;
          const draftPrice = quickPrices[item.id] ?? String(item.price);
          const hasPriceChanged =
            quickPrices[item.id] !== undefined &&
            Number(quickPrices[item.id]) !== item.price;

          return (
            <div
              key={item.id}
              className={`flex flex-col gap-3 rounded-2xl border bg-white p-3.5 shadow-2xs transition-all sm:flex-row sm:items-center ${
                item.is_available
                  ? "border-[#EFE5DA]"
                  : "border-rose-200 bg-rose-50/30"
              }`}
            >
              {/* صورة مصغرة */}
              <div className="relative h-20 w-full shrink-0 overflow-hidden rounded-2xl bg-[#F3EBE2] sm:h-24 sm:w-24">
                {item.image_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={item.image_url}
                    alt={item.name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-[#C88A4B]">
                    <Coffee className="h-7 w-7" />
                  </div>
                )}
                {!item.is_available && (
                  <span className="absolute inset-0 flex items-center justify-center bg-[#2C1810]/65 text-[11px] font-extrabold text-white">
                    نفذت الكمية
                  </span>
                )}
              </div>

              {/* التفاصيل والتحكم السريع */}
              <div className="min-w-0 flex-1 space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <h3 className="truncate text-sm font-extrabold text-[#2C1810]">
                        {item.name}
                      </h3>
                      <span className="rounded-full bg-[#FAF6F2] px-2 py-0.5 text-[10px] font-bold text-[#7D5E4C] ring-1 ring-[#E9DED2]">
                        {categoryNameById.get(item.category_id) ?? "قسم"}
                      </span>
                    </div>
                    {item.description && (
                      <p className="mt-0.5 line-clamp-1 text-xs text-[#7D5E4C]">
                        {item.description}
                      </p>
                    )}
                  </div>

                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleToggleFeatured(item)}
                      title={
                        item.is_featured ? "إزالة من المميز" : "تعيين كصنف مميز"
                      }
                      className={`flex h-8 w-8 items-center justify-center rounded-xl transition-colors cursor-pointer ${
                        item.is_featured
                          ? "bg-[#C88A4B]/20 text-[#A96D32]"
                          : "bg-[#FAF6F2] text-[#A88E7B] hover:text-[#2C1810]"
                      }`}
                    >
                      <Sparkles className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => openEditModal(item)}
                      aria-label={`تعديل ${item.name}`}
                      className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#FAF6F2] text-[#2C1810] hover:bg-[#EFE5DA] cursor-pointer"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleDelete(item)}
                      aria-label={`حذف ${item.name}`}
                      className="flex h-8 w-8 items-center justify-center rounded-xl bg-rose-50 text-rose-600 hover:bg-rose-100 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                {/* تعديل السعر المباشر + زر التوفر (متوفر / نفذت الكمية) */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <div className="flex items-center gap-1.5">
                    <div className="relative flex items-center">
                      <input
                        type="number"
                        min={0}
                        step={50}
                        aria-label={`سعر ${item.name}`}
                        value={draftPrice}
                        onChange={(e) =>
                          setQuickPrices((prev) => ({
                            ...prev,
                            [item.id]: e.target.value,
                          }))
                        }
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            void handleSaveQuickPrice(item);
                          }
                        }}
                        className="w-28 rounded-xl border border-[#E6D8C9] bg-[#FAF6F2] py-1.5 pr-2.5 pl-9 text-xs font-extrabold text-[#2C1810] focus:border-[#C88A4B] focus:bg-white focus:outline-none"
                      />
                      <span className="pointer-events-none absolute left-2.5 text-[10px] font-bold text-[#8C6A54]">
                        ر.ي
                      </span>
                    </div>

                    {hasPriceChanged && (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleSaveQuickPrice(item)}
                        className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-2.5 py-1.5 text-[11px] font-extrabold text-white hover:bg-emerald-500 cursor-pointer"
                      >
                        <Check className="h-3.5 w-3.5" />
                        <span>حفظ</span>
                      </button>
                    )}
                  </div>

                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => handleToggleAvailability(item)}
                    className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-extrabold transition-all cursor-pointer ${
                      item.is_available
                        ? "bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200 hover:bg-emerald-100"
                        : "bg-rose-100 text-rose-800 ring-1 ring-rose-300 hover:bg-rose-200"
                    }`}
                  >
                    <span
                      className={`h-2 w-2 rounded-full ${
                        item.is_available ? "bg-emerald-500" : "bg-rose-500"
                      }`}
                    />
                    <span>{item.is_available ? "متوفر" : "نفذت الكمية"}</span>
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* نافذة إضافة / تعديل الصنف */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1D0F0A]/60 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#EFE5DA] px-5 py-4">
              <h3 className="text-base font-extrabold text-[#2C1810]">
                {form.id ? "تعديل بيانات الصنف" : "إضافة صنف جديد للقائمة"}
              </h3>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#FAF6F2] text-[#2C1810] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleModalSubmit} className="space-y-4 p-5">
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-bold text-[#5C4030]">
                    اسم الصنف <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, name: e.target.value }))
                    }
                    placeholder="مثال: آيس لاتيه فانيليا"
                    className="w-full rounded-xl border border-[#E6D8C9] bg-[#FAF6F2]/50 px-3.5 py-2.5 text-sm text-[#2C1810] focus:border-[#C88A4B] focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold text-[#5C4030]">
                    القسم <span className="text-rose-500">*</span>
                  </label>
                  <select
                    required
                    value={form.category_id}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        category_id: e.target.value,
                      }))
                    }
                    className="w-full rounded-xl border border-[#E6D8C9] bg-[#FAF6F2]/50 px-3 py-2.5 text-sm text-[#2C1810] focus:border-[#C88A4B] focus:bg-white focus:outline-none"
                  >
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold text-[#5C4030]">
                    السعر (بالريال اليمني) <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="number"
                    min={0}
                    step={50}
                    required
                    value={form.price}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, price: e.target.value }))
                    }
                    placeholder="1200"
                    className="w-full rounded-xl border border-[#E6D8C9] bg-[#FAF6F2]/50 px-3.5 py-2.5 text-sm font-bold text-[#2C1810] focus:border-[#C88A4B] focus:bg-white focus:outline-none"
                  />
                  {form.price && !Number.isNaN(Number(form.price)) && (
                    <span className="mt-1 block text-[11px] font-bold text-[#8C6A54]">
                      سيظهر للزبون: {formatYER(Number(form.price))}
                    </span>
                  )}
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-[#5C4030]">
                  وصف مختصر للصنف
                </label>
                <textarea
                  rows={2}
                  value={form.description}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      description: e.target.value,
                    }))
                  }
                  placeholder="مكونات الصنف وطريقة التقديم..."
                  className="w-full rounded-xl border border-[#E6D8C9] bg-[#FAF6F2]/50 px-3.5 py-2.5 text-sm text-[#2C1810] focus:border-[#C88A4B] focus:bg-white focus:outline-none"
                />
              </div>

              {/* رفع صورة عبر Supabase Storage أو وضع رابط مباشر */}
              <div className="space-y-2.5 rounded-2xl border border-[#EFE5DA] bg-[#FAF6F2]/70 p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-extrabold text-[#2C1810]">
                    صورة الصنف
                  </span>
                  <button
                    type="button"
                    disabled={isUploadingImage}
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#2C1810] px-3 py-1.5 text-xs font-extrabold text-white hover:bg-[#43261A] disabled:opacity-60 cursor-pointer"
                  >
                    {isUploadingImage ? (
                      <>
                        <Loader2 className="h-3.5 w-3.5 animate-spin text-[#C88A4B]" />
                        <span>جاري الرفع...</span>
                      </>
                    ) : (
                      <>
                        <ImagePlus className="h-3.5 w-3.5 text-[#C88A4B]" />
                        <span>رفع صورة من الجهاز</span>
                      </>
                    )}
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleImageFileSelected}
                    className="hidden"
                  />
                </div>

                {uploadError && (
                  <p className="text-xs font-bold text-rose-600">
                    {uploadError}
                  </p>
                )}

                <input
                  type="url"
                  dir="ltr"
                  value={form.image_url}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, image_url: e.target.value }))
                  }
                  placeholder="أو الصق رابط الصورة المباشر https://..."
                  className="w-full rounded-xl border border-[#E6D8C9] bg-white px-3 py-2 text-left text-xs text-[#2C1810] placeholder:text-right placeholder:text-[#A88E7B] focus:border-[#C88A4B] focus:outline-none"
                />

                {form.image_url && (
                  <div className="relative h-36 w-full overflow-hidden rounded-xl border border-[#E9DED2] bg-white">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={form.image_url}
                      alt="معاينة الصورة"
                      className="h-full w-full object-cover"
                    />
                  </div>
                )}
              </div>

              {/* خيارات التوفر والتمييز */}
              <div className="flex flex-wrap items-center gap-4">
                <label className="inline-flex items-center gap-2 text-xs font-bold text-[#2C1810] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.is_available}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        is_available: e.target.checked,
                      }))
                    }
                    className="h-4 w-4 accent-[#2C1810]"
                  />
                  <span>متوفر للطلب حالياً</span>
                </label>

                <label className="inline-flex items-center gap-2 text-xs font-bold text-[#2C1810] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.is_featured}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        is_featured: e.target.checked,
                      }))
                    }
                    className="h-4 w-4 accent-[#C88A4B]"
                  />
                  <span>إظهار في &quot;الأكثر طلباً&quot; (مميز)</span>
                </label>
              </div>

              <div className="flex items-center gap-2.5 border-t border-[#EFE5DA] pt-4">
                <button
                  type="submit"
                  disabled={isSavingModal || isUploadingImage}
                  className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-[#2C1810] px-5 py-3 text-sm font-extrabold text-white hover:bg-[#43261A] disabled:opacity-60 cursor-pointer"
                >
                  {isSavingModal ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin text-[#C88A4B]" />
                      <span>جاري الحفظ...</span>
                    </>
                  ) : (
                    <span>{form.id ? "حفظ التعديلات" : "إضافة الصنف"}</span>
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
