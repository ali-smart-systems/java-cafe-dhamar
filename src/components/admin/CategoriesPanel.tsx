"use client";

import { useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Check,
  Eye,
  EyeOff,
  Pencil,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import { CategoryIcon } from "@/components/CategoryIcon";
import type { Category } from "@/types/database";

const ICON_OPTIONS = [
  { value: "coffee", label: "قهوة" },
  { value: "flame", label: "ساخن" },
  { value: "cup-soda", label: "عصائر" },
  { value: "utensils", label: "وجبات" },
  { value: "cake-slice", label: "حلويات" },
  { value: "croissant", label: "معجنات" },
];

interface CategoriesPanelProps {
  categories: Category[];
  itemCounts: Record<string, number>;
  onCreate: (input: {
    name: string;
    icon_name: string;
    sort_order: number;
    is_active: boolean;
  }) => Promise<void>;
  onUpdate: (
    id: string,
    updates: Partial<Omit<Category, "id">>,
  ) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

export function CategoriesPanel({
  categories,
  itemCounts,
  onCreate,
  onUpdate,
  onDelete,
}: CategoriesPanelProps) {
  const [newName, setNewName] = useState("");
  const [newIcon, setNewIcon] = useState("coffee");
  const [newOrder, setNewOrder] = useState(categories.length + 1);
  const [isCreating, setIsCreating] = useState(false);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [editIcon, setEditIcon] = useState("coffee");
  const [editOrder, setEditOrder] = useState(1);
  const [busyId, setBusyId] = useState<string | null>(null);

  const sortedCategories = [...categories].sort(
    (a, b) => a.sort_order - b.sort_order,
  );

  async function handleCreateSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!newName.trim()) return;
    setIsCreating(true);
    try {
      await onCreate({
        name: newName.trim(),
        icon_name: newIcon,
        sort_order: Number(newOrder) || categories.length + 1,
        is_active: true,
      });
      setNewName("");
      setNewOrder(categories.length + 2);
    } finally {
      setIsCreating(false);
    }
  }

  function startEditing(category: Category) {
    setEditingId(category.id);
    setEditName(category.name);
    setEditIcon(category.icon_name);
    setEditOrder(category.sort_order);
  }

  async function saveEdit(id: string) {
    if (!editName.trim()) return;
    setBusyId(id);
    try {
      await onUpdate(id, {
        name: editName.trim(),
        icon_name: editIcon,
        sort_order: Number(editOrder) || 0,
      });
      setEditingId(null);
    } finally {
      setBusyId(null);
    }
  }

  async function handleToggleActive(category: Category) {
    setBusyId(category.id);
    try {
      await onUpdate(category.id, { is_active: !category.is_active });
    } finally {
      setBusyId(null);
    }
  }

  async function handleMove(category: Category, delta: number) {
    setBusyId(category.id);
    try {
      await onUpdate(category.id, {
        sort_order: Math.max(0, category.sort_order + delta),
      });
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(category: Category) {
    const count = itemCounts[category.id] ?? 0;
    const confirmMsg =
      count > 0
        ? `تنبيه: يوجد ${count} أصناف مرتبطة بقسم "${category.name}". هل أنت متأكد من حذفه؟`
        : `هل تريد حذف قسم "${category.name}"؟`;
    if (!window.confirm(confirmMsg)) return;
    setBusyId(category.id);
    try {
      await onDelete(category.id);
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-extrabold text-[#2C1810]">إدارة الأقسام</h2>
        <p className="text-xs text-[#7D5E4C]">
          أضف أقسام القائمة الجديدة، رتّب ظهورها، أو أخفِ أي قسم مؤقتاً بضغطة
          زر.
        </p>
      </div>

      {/* نموذج إضافة قسم جديد */}
      <form
        onSubmit={handleCreateSubmit}
        className="rounded-3xl border border-[#EFE5DA] bg-white p-4 shadow-xs sm:p-5"
      >
        <h3 className="mb-3 text-sm font-extrabold text-[#2C1810]">
          إضافة قسم جديد
        </h3>

        <div className="grid gap-3 sm:grid-cols-12">
          <div className="sm:col-span-5">
            <label className="mb-1 block text-xs font-bold text-[#5C4030]">
              اسم القسم
            </label>
            <input
              type="text"
              required
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="مثال: المشروبات الباردة، الفطور الصباحي..."
              className="w-full rounded-xl border border-[#E6D8C9] bg-[#FAF6F2]/60 px-3.5 py-2.5 text-sm text-[#2C1810] placeholder:text-[#A88E7B] focus:border-[#C88A4B] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="sm:col-span-3">
            <label className="mb-1 block text-xs font-bold text-[#5C4030]">
              الأيقونة
            </label>
            <select
              value={newIcon}
              onChange={(e) => setNewIcon(e.target.value)}
              className="w-full rounded-xl border border-[#E6D8C9] bg-[#FAF6F2]/60 px-3 py-2.5 text-sm text-[#2C1810] focus:border-[#C88A4B] focus:bg-white focus:outline-none"
            >
              {ICON_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-bold text-[#5C4030]">
              الترتيب
            </label>
            <input
              type="number"
              min={0}
              value={newOrder}
              onChange={(e) => setNewOrder(Number(e.target.value))}
              className="w-full rounded-xl border border-[#E6D8C9] bg-[#FAF6F2]/60 px-3 py-2.5 text-sm text-[#2C1810] focus:border-[#C88A4B] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="flex items-end sm:col-span-2">
            <button
              type="submit"
              disabled={isCreating}
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#2C1810] px-4 py-2.5 text-sm font-extrabold text-white transition-colors hover:bg-[#43261A] disabled:opacity-50 cursor-pointer"
            >
              <Plus className="h-4 w-4 text-[#C88A4B]" />
              <span>إضافة</span>
            </button>
          </div>
        </div>
      </form>

      {/* قائمة الأقسام الحالية */}
      <div className="space-y-2.5">
        {sortedCategories.map((category) => {
          const isEditing = editingId === category.id;
          const isBusy = busyId === category.id;
          const count = itemCounts[category.id] ?? 0;

          return (
            <div
              key={category.id}
              className={`rounded-2xl border bg-white p-4 shadow-2xs transition-all ${
                category.is_active
                  ? "border-[#EFE5DA]"
                  : "border-dashed border-[#DFD1C2] opacity-75"
              }`}
            >
              {isEditing ? (
                <div className="grid gap-3 sm:grid-cols-12">
                  <div className="sm:col-span-5">
                    <input
                      type="text"
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      className="w-full rounded-xl border border-[#C88A4B] bg-[#FAF6F2]/50 px-3 py-2 text-sm font-bold text-[#2C1810] focus:outline-none"
                    />
                  </div>
                  <div className="sm:col-span-3">
                    <select
                      value={editIcon}
                      onChange={(e) => setEditIcon(e.target.value)}
                      className="w-full rounded-xl border border-[#E6D8C9] bg-white px-3 py-2 text-sm text-[#2C1810]"
                    >
                      {ICON_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="sm:col-span-2">
                    <input
                      type="number"
                      min={0}
                      value={editOrder}
                      onChange={(e) => setEditOrder(Number(e.target.value))}
                      className="w-full rounded-xl border border-[#E6D8C9] bg-white px-3 py-2 text-sm text-[#2C1810]"
                    />
                  </div>
                  <div className="flex items-center gap-1.5 sm:col-span-2">
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => saveEdit(category.id)}
                      className="flex flex-1 items-center justify-center gap-1 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-extrabold text-white hover:bg-emerald-500 cursor-pointer"
                    >
                      <Check className="h-3.5 w-3.5" />
                      <span>حفظ</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingId(null)}
                      aria-label="إلغاء التعديل"
                      className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FAF6F2] text-[#6F5544] hover:bg-[#EFE5DA] cursor-pointer"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#FAF6F2] text-[#C88A4B] ring-1 ring-[#E9DED2]">
                      <CategoryIcon
                        name={category.icon_name}
                        className="h-5 w-5"
                      />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="text-sm font-extrabold text-[#2C1810]">
                          {category.name}
                        </h4>
                        <span className="rounded-full bg-[#F3EBE2] px-2 py-0.5 text-[11px] font-bold text-[#6F5544]">
                          {count} صنف
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs text-[#8C6A54]">
                        الترتيب: #{category.sort_order} •{" "}
                        {category.is_active ? "ظاهر للزبائن" : "مخفي مؤقتاً"}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleMove(category, -1)}
                      aria-label="تقديم الترتيب"
                      className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#E9DED2] bg-[#FAF6F2] text-[#2C1810] hover:bg-[#EFE5DA] cursor-pointer"
                    >
                      <ArrowUp className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleMove(category, 1)}
                      aria-label="تأخير الترتيب"
                      className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#E9DED2] bg-[#FAF6F2] text-[#2C1810] hover:bg-[#EFE5DA] cursor-pointer"
                    >
                      <ArrowDown className="h-4 w-4" />
                    </button>

                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleToggleActive(category)}
                      className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-extrabold transition-colors cursor-pointer ${
                        category.is_active
                          ? "bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200 hover:bg-emerald-100"
                          : "bg-slate-100 text-slate-700 ring-1 ring-slate-200 hover:bg-slate-200"
                      }`}
                    >
                      {category.is_active ? (
                        <>
                          <Eye className="h-3.5 w-3.5" />
                          <span>ظاهر</span>
                        </>
                      ) : (
                        <>
                          <EyeOff className="h-3.5 w-3.5" />
                          <span>مخفي</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => startEditing(category)}
                      aria-label={`تعديل ${category.name}`}
                      className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#E9DED2] bg-white text-[#2C1810] hover:bg-[#FAF6F2] cursor-pointer"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>

                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleDelete(category)}
                      aria-label={`حذف ${category.name}`}
                      className="flex h-9 w-9 items-center justify-center rounded-xl border border-rose-200 bg-rose-50 text-rose-600 hover:bg-rose-100 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
