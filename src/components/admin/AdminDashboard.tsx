"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  BellRing,
  CheckCircle2,
  Coffee,
  CreditCard,
  ExternalLink,
  FolderKanban,
  Loader2,
  LogOut,
  RefreshCw,
  Settings,
  UtensilsCrossed,
  XCircle,
} from "lucide-react";
import { AdminLogin } from "@/components/admin/AdminLogin";
import { CafeSettingsPanel } from "@/components/admin/CafeSettingsPanel";
import { CategoriesPanel } from "@/components/admin/CategoriesPanel";
import { MenuItemsPanel } from "@/components/admin/MenuItemsPanel";
import { OrdersPanel } from "@/components/admin/OrdersPanel";
import { PaymentMethodsPanel } from "@/components/admin/PaymentMethodsPanel";
import { SEED_CAFE_SETTINGS } from "@/data/seed";
import {
  createAdminCategory,
  createAdminMenuItem,
  createAdminPaymentMethod,
  deleteAdminCategory,
  deleteAdminMenuItem,
  deleteAdminPaymentMethod,
  fetchAdminDataset,
  getAdminSession,
  saveAdminCafeSettings,
  signOutAdmin,
  subscribeToLiveOrders,
  updateAdminCategory,
  updateAdminMenuItem,
  updateAdminOrderStatus,
  updateAdminPaymentMethod,
} from "@/lib/admin";
import { getSupabaseClient } from "@/lib/supabase";
import type {
  CafeSettings,
  Category,
  MenuItem,
  Order,
  OrderStatus,
  PaymentMethod,
} from "@/types/database";

type AdminTab = "orders" | "menu" | "categories" | "payments" | "settings";

interface ToastMessage {
  type: "success" | "error";
  text: string;
}

export function AdminDashboard() {
  const [authStatus, setAuthStatus] = useState<
    "checking" | "unauthenticated" | "authenticated"
  >("checking");
  const [adminEmail, setAdminEmail] = useState<string | null>(null);
  const [dataMode, setDataMode] = useState<"supabase" | "demo">("demo");

  const [activeTab, setActiveTab] = useState<AdminTab>("orders");
  const [isLoadingData, setIsLoadingData] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const [categories, setCategories] = useState<Category[]>([]);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [settings, setSettings] = useState<CafeSettings>(SEED_CAFE_SETTINGS);

  const showToast = useCallback((text: string, type: "success" | "error" = "success") => {
    setToast({ text, type });
    window.setTimeout(() => {
      setToast((current) => (current?.text === text ? null : current));
    }, 3200);
  }, []);

  const loadDataset = useCallback(async () => {
    setIsLoadingData(true);
    try {
      const data = await fetchAdminDataset();
      setCategories(data.categories);
      setMenuItems(data.menuItems);
      setPaymentMethods(data.paymentMethods);
      setOrders(data.orders);
      setSettings(data.settings);
      setDataMode(data.mode);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "تعذر تحميل بيانات لوحة التحكم.",
        "error",
      );
    } finally {
      setIsLoadingData(false);
    }
  }, [showToast]);

  // التحقق من الجلسة ومراقبة تغيّر حالة تسجيل الدخول
  useEffect(() => {
    let active = true;

    async function checkAuth() {
      const session = await getAdminSession();
      if (!active) return;
      setAdminEmail(session.email);
      setDataMode(session.mode);
      setAuthStatus(
        session.authenticated ? "authenticated" : "unauthenticated",
      );
      if (session.authenticated) {
        await loadDataset();
      }
    }

    void checkAuth();

    const client = getSupabaseClient();
    const subscription = client
      ? client.auth.onAuthStateChange((_event, session) => {
          if (!active) return;
          if (session) {
            setAdminEmail(session.user.email ?? null);
            setAuthStatus("authenticated");
          } else {
            setAdminEmail(null);
            setAuthStatus("unauthenticated");
          }
        }).data.subscription
      : null;

    return () => {
      active = false;
      subscription?.unsubscribe();
    };
  }, [loadDataset]);

  // الاشتراك الفوري في الطلبات الجديدة عبر Supabase Realtime
  useEffect(() => {
    if (authStatus !== "authenticated" || dataMode !== "supabase") {
      return;
    }

    const unsubscribe = subscribeToLiveOrders({
      onInsert: (newOrder) => {
        setOrders((prev) => {
          if (prev.some((o) => o.id === newOrder.id)) return prev;
          return [newOrder, ...prev];
        });
        showToast(`وصل طلب جديد من ${newOrder.customer_name}!`);
      },
      onUpdate: (updatedOrder) => {
        setOrders((prev) =>
          prev.map((order) =>
            order.id === updatedOrder.id ? updatedOrder : order,
          ),
        );
      },
    });

    return unsubscribe;
  }, [authStatus, dataMode, showToast]);

  const pendingOrdersCount = useMemo(
    () => orders.filter((order) => order.status === "pending").length,
    [orders],
  );

  const itemCountsByCategory = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const item of menuItems) {
      counts[item.category_id] = (counts[item.category_id] ?? 0) + 1;
    }
    return counts;
  }, [menuItems]);

  async function handleLoginSuccess(email: string) {
    setAdminEmail(email);
    setAuthStatus("authenticated");
    await loadDataset();
  }

  async function handleLogout() {
    await signOutAdmin();
    setAdminEmail(null);
    setAuthStatus("unauthenticated");
  }

  // معالجات الطلبات
  async function handleUpdateOrderStatus(
    orderId: string,
    nextStatus: OrderStatus,
  ) {
    try {
      await updateAdminOrderStatus(orderId, nextStatus);
      setOrders((prev) =>
        prev.map((order) =>
          order.id === orderId ? { ...order, status: nextStatus } : order,
        ),
      );
      showToast("تم تحديث حالة الطلب بنجاح.");
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "تعذر تحديث حالة الطلب.",
        "error",
      );
    }
  }

  // معالجات الأقسام
  async function handleCreateCategory(input: {
    name: string;
    icon_name: string;
    sort_order: number;
    is_active: boolean;
  }) {
    try {
      const created = await createAdminCategory(input);
      setCategories((prev) => [...prev, created]);
      showToast(`تمت إضافة قسم "${created.name}".`);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "تعذر إضافة القسم.",
        "error",
      );
    }
  }

  async function handleUpdateCategory(
    id: string,
    updates: Partial<Omit<Category, "id">>,
  ) {
    try {
      await updateAdminCategory(id, updates);
      setCategories((prev) =>
        prev.map((cat) => (cat.id === id ? { ...cat, ...updates } : cat)),
      );
      showToast("تم تحديث القسم بنجاح.");
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "تعذر تحديث القسم.",
        "error",
      );
    }
  }

  async function handleDeleteCategory(id: string) {
    try {
      await deleteAdminCategory(id);
      setCategories((prev) => prev.filter((cat) => cat.id !== id));
      setMenuItems((prev) => prev.filter((item) => item.category_id !== id));
      showToast("تم حذف القسم.");
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "تعذر حذف القسم.",
        "error",
      );
    }
  }

  // معالجات الأصناف
  async function handleCreateMenuItem(input: {
    category_id: string;
    name: string;
    description: string;
    price: number;
    image_url: string;
    is_available: boolean;
    is_featured: boolean;
  }) {
    try {
      const created = await createAdminMenuItem(input);
      setMenuItems((prev) => [created, ...prev]);
      showToast(`تمت إضافة "${created.name}" إلى القائمة.`);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "تعذر إضافة الصنف.",
        "error",
      );
    }
  }

  async function handleUpdateMenuItem(
    id: string,
    updates: Partial<Omit<MenuItem, "id" | "created_at">>,
  ) {
    try {
      await updateAdminMenuItem(id, updates);
      setMenuItems((prev) =>
        prev.map((item) => (item.id === id ? { ...item, ...updates } : item)),
      );
      showToast("تم تحديث الصنف بنجاح.");
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "تعذر تحديث الصنف.",
        "error",
      );
    }
  }

  async function handleDeleteMenuItem(id: string) {
    try {
      await deleteAdminMenuItem(id);
      setMenuItems((prev) => prev.filter((item) => item.id !== id));
      showToast("تم حذف الصنف من القائمة.");
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "تعذر حذف الصنف.",
        "error",
      );
    }
  }

  // معالجات حسابات الدفع
  async function handleCreatePaymentMethod(input: {
    provider_name: string;
    account_name: string;
    account_number: string;
    instructions: string;
    is_active: boolean;
  }) {
    try {
      const created = await createAdminPaymentMethod(input);
      setPaymentMethods((prev) => [...prev, created]);
      showToast(`تمت إضافة وسيلة الدفع "${created.provider_name}".`);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "تعذر إضافة وسيلة الدفع.",
        "error",
      );
    }
  }

  async function handleUpdatePaymentMethod(
    id: string,
    updates: Partial<Omit<PaymentMethod, "id">>,
  ) {
    try {
      await updateAdminPaymentMethod(id, updates);
      setPaymentMethods((prev) =>
        prev.map((m) => (m.id === id ? { ...m, ...updates } : m)),
      );
      showToast("تم تحديث وسيلة الدفع بنجاح.");
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "تعذر تحديث وسيلة الدفع.",
        "error",
      );
    }
  }

  async function handleDeletePaymentMethod(id: string) {
    try {
      await deleteAdminPaymentMethod(id);
      setPaymentMethods((prev) => prev.filter((m) => m.id !== id));
      showToast("تم حذف وسيلة الدفع.");
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "تعذر حذف وسيلة الدفع.",
        "error",
      );
    }
  }

  // معالج إعدادات الكافتيريا
  async function handleSaveSettings(nextSettings: CafeSettings) {
    try {
      const saved = await saveAdminCafeSettings(nextSettings);
      setSettings(saved);
      showToast("تم حفظ إعدادات الكافتيريا بنجاح.");
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "تعذر حفظ الإعدادات.",
        "error",
      );
    }
  }

  if (authStatus === "checking") {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#FAF6F2] text-[#2C1810]">
        <Loader2 className="h-8 w-8 animate-spin text-[#C88A4B]" />
        <p className="mt-3 text-sm font-bold">
          جاري التحقق من جلسة الإدارة...
        </p>
      </div>
    );
  }

  if (authStatus === "unauthenticated") {
    return <AdminLogin onSuccess={handleLoginSuccess} />;
  }

  const navItems: Array<{
    id: AdminTab;
    label: string;
    shortLabel: string;
    icon: typeof BellRing;
    badge?: number;
  }> = [
    {
      id: "orders",
      label: "الطلبات الواردة",
      shortLabel: "الطلبات",
      icon: BellRing,
      badge: pendingOrdersCount > 0 ? pendingOrdersCount : undefined,
    },
    {
      id: "menu",
      label: "الأكلات والمشروبات",
      shortLabel: "الأصناف",
      icon: UtensilsCrossed,
    },
    {
      id: "categories",
      label: "الأقسام",
      shortLabel: "الأقسام",
      icon: FolderKanban,
    },
    {
      id: "payments",
      label: "حسابات الدفع",
      shortLabel: "الدفع",
      icon: CreditCard,
    },
    {
      id: "settings",
      label: "إعدادات الكافتيريا",
      shortLabel: "الإعدادات",
      icon: Settings,
    },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-[#FAF6F2] pb-20 lg:pb-0">
      {/* الشريط العلوي */}
      <header className="sticky top-0 z-30 border-b border-[#E9DED2] bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#2C1810] text-[#C88A4B]">
              <Coffee className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="truncate text-sm font-extrabold text-[#2C1810] sm:text-base">
                  إدارة {settings.cafe_name}
                </h1>
                <span
                  className={`hidden rounded-full px-2 py-0.5 text-[10px] font-extrabold sm:inline-block ${
                    settings.is_open
                      ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200"
                      : "bg-rose-50 text-rose-700 ring-1 ring-rose-200"
                  }`}
                >
                  {settings.is_open ? "مفتوح" : "مغلق"}
                </span>
              </div>
              <p className="truncate text-[11px] text-[#7D5E4C]">
                {adminEmail ?? "المسؤول"} •{" "}
                {dataMode === "supabase" ? "متصل بـ Supabase" : "وضع المعاينة"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => void loadDataset()}
              disabled={isLoadingData}
              title="تحديث البيانات"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#E9DED2] bg-[#FAF6F2] text-[#2C1810] transition-colors hover:bg-[#EFE5DA] cursor-pointer"
            >
              <RefreshCw
                className={`h-4 w-4 ${isLoadingData ? "animate-spin text-[#C88A4B]" : ""}`}
              />
            </button>

            <Link
              href="/"
              target="_blank"
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#E9DED2] bg-white px-3 py-2 text-xs font-bold text-[#2C1810] hover:bg-[#FAF6F2]"
            >
              <ExternalLink className="h-3.5 w-3.5 text-[#C88A4B]" />
              <span className="hidden sm:inline">معاينة المتجر</span>
            </Link>

            <button
              type="button"
              onClick={() => void handleLogout()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-rose-50 px-3 py-2 text-xs font-extrabold text-rose-700 ring-1 ring-rose-200 hover:bg-rose-100 cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">خروج</span>
            </button>
          </div>
        </div>
      </header>

      {/* الهيكل الرئيسي: قائمة جانبية على الكمبيوتر + محتوى */}
      <div className="mx-auto flex w-full max-w-7xl flex-1 gap-6 px-4 py-6 sm:px-6">
        {/* القائمة الجانبية لسطح المكتب */}
        <aside className="hidden w-64 shrink-0 lg:block">
          <nav
            aria-label="أقسام لوحة التحكم"
            className="sticky top-22 space-y-1.5 rounded-3xl border border-[#EFE5DA] bg-white p-3 shadow-xs"
          >
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`flex w-full items-center justify-between rounded-2xl px-3.5 py-3 text-sm font-extrabold transition-all cursor-pointer ${
                    isActive
                      ? "bg-[#2C1810] text-white shadow-sm"
                      : "text-[#5C4030] hover:bg-[#FAF6F2] hover:text-[#2C1810]"
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon
                      className={`h-4 w-4 ${
                        isActive ? "text-[#C88A4B]" : "text-[#8C6A54]"
                      }`}
                    />
                    <span>{item.label}</span>
                  </span>
                  {item.badge !== undefined && (
                    <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#C88A4B] px-1.5 text-[11px] font-extrabold text-[#2C1810]">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </aside>

        {/* المحتوى النشط */}
        <main className="min-w-0 flex-1">
          {dataMode === "demo" && (
            <div className="mb-5 rounded-2xl border border-amber-200 bg-amber-50/90 px-4 py-3 text-xs font-semibold text-amber-900">
              أنت تتصفح لوحة التحكم في <strong>وضع المعاينة المحلي</strong>؛
              أضف مفاتيح مشروع Supabase في{" "}
              <code className="rounded bg-amber-100 px-1 font-mono">
                .env.local
              </code>{" "}
              لحفظ التغييرات في قاعدة البيانات الحقيقية واستقبال الطلبات الفورية.
            </div>
          )}

          {activeTab === "orders" && (
            <OrdersPanel
              orders={orders}
              paymentMethods={paymentMethods}
              settings={settings}
              isRealtimeConnected={dataMode === "supabase"}
              onUpdateStatus={handleUpdateOrderStatus}
            />
          )}

          {activeTab === "menu" && (
            <MenuItemsPanel
              items={menuItems}
              categories={categories}
              onCreate={handleCreateMenuItem}
              onUpdate={handleUpdateMenuItem}
              onDelete={handleDeleteMenuItem}
            />
          )}

          {activeTab === "categories" && (
            <CategoriesPanel
              categories={categories}
              itemCounts={itemCountsByCategory}
              onCreate={handleCreateCategory}
              onUpdate={handleUpdateCategory}
              onDelete={handleDeleteCategory}
            />
          )}

          {activeTab === "payments" && (
            <PaymentMethodsPanel
              paymentMethods={paymentMethods}
              onCreate={handleCreatePaymentMethod}
              onUpdate={handleUpdatePaymentMethod}
              onDelete={handleDeletePaymentMethod}
            />
          )}

          {activeTab === "settings" && (
            <CafeSettingsPanel
              key={settings.id}
              settings={settings}
              onSave={handleSaveSettings}
            />
          )}
        </main>
      </div>

      {/* شريط التنقل السفلي للهواتف والتابلت */}
      <nav
        aria-label="تنقل لوحة التحكم للهاتف"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-[#E9DED2] bg-white/95 backdrop-blur-md lg:hidden"
      >
        <div className="grid grid-cols-5 py-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`relative flex flex-col items-center justify-center gap-0.5 py-1 text-[10px] font-extrabold cursor-pointer ${
                  isActive ? "text-[#2C1810]" : "text-[#8C6A54]"
                }`}
              >
                <div className="relative">
                  <Icon
                    className={`h-5 w-5 ${isActive ? "text-[#C88A4B]" : ""}`}
                  />
                  {item.badge !== undefined && (
                    <span className="absolute -top-1.5 -left-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-600 px-1 text-[9px] font-extrabold text-white">
                      {item.badge}
                    </span>
                  )}
                </div>
                <span>{item.shortLabel}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* إشعار عائم (Toast) */}
      {toast && (
        <div
          role="status"
          className={`fixed bottom-20 left-4 z-50 flex items-center gap-2 rounded-2xl px-4 py-3 text-xs font-extrabold shadow-xl lg:bottom-6 ${
            toast.type === "error"
              ? "bg-rose-600 text-white"
              : "bg-[#2C1810] text-white ring-1 ring-[#C88A4B]/40"
          }`}
        >
          {toast.type === "error" ? (
            <XCircle className="h-4 w-4 shrink-0" />
          ) : (
            <CheckCircle2 className="h-4 w-4 shrink-0 text-[#C88A4B]" />
          )}
          <span>{toast.text}</span>
        </div>
      )}
    </div>
  );
}
