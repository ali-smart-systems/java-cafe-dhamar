"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import {
  Coffee,
  Home,
  MessageCircle,
  SearchX,
  ShoppingBag,
  Sparkles,
  UtensilsCrossed,
} from "lucide-react";
import { CartDrawer } from "@/components/CartDrawer";
import { CategoryBar, type CategoryFilterId } from "@/components/CategoryBar";
import { Footer } from "@/components/Footer";
import { HeroSection } from "@/components/HeroSection";
import { MenuCard } from "@/components/MenuCard";
import { Navbar } from "@/components/Navbar";
import { buildWhatsAppContactUrl, formatYER } from "@/lib/format";
import type { CartItem, MenuItem, StorefrontData } from "@/types/database";

const CART_STORAGE_KEY = "java_cafe_dhamar_cart_v1";
const EMPTY_CART_JSON = "[]";

type StoredCartEntry = {
  id: string;
  quantity: number;
};

const cartListeners = new Set<() => void>();

function subscribeToCart(callback: () => void) {
  cartListeners.add(callback);
  const handleStorage = (event: StorageEvent) => {
    if (event.key === CART_STORAGE_KEY) {
      callback();
    }
  };
  window.addEventListener("storage", handleStorage);
  return () => {
    cartListeners.delete(callback);
    window.removeEventListener("storage", handleStorage);
  };
}

function getCartSnapshot(): string {
  try {
    return window.localStorage.getItem(CART_STORAGE_KEY) ?? EMPTY_CART_JSON;
  } catch {
    return EMPTY_CART_JSON;
  }
}

function getServerCartSnapshot(): string {
  return EMPTY_CART_JSON;
}

function writeStoredCart(entries: StoredCartEntry[]) {
  try {
    window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(entries));
  } catch {
    // تجاهل أخطاء التخزين المحلي
  }
  cartListeners.forEach((listener) => listener());
}

interface StorefrontClientProps {
  initialData: StorefrontData;
}

export function StorefrontClient({ initialData }: StorefrontClientProps) {
  const { settings, categories, menuItems, paymentMethods } = initialData;

  const [selectedCategory, setSelectedCategory] =
    useState<CategoryFilterId>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [isCartOpen, setIsCartOpen] = useState(false);

  const storedCartJson = useSyncExternalStore(
    subscribeToCart,
    getCartSnapshot,
    getServerCartSnapshot,
  );

  // مزامنة السلة المحفوظة مع الأسعار والتوافر الحالي من القائمة
  const cart = useMemo<CartItem[]>(() => {
    try {
      const parsed = JSON.parse(storedCartJson) as StoredCartEntry[];
      if (!Array.isArray(parsed)) return [];
      const itemMap = new Map(menuItems.map((item) => [item.id, item]));
      const resolved: CartItem[] = [];
      for (const entry of parsed) {
        const freshItem = itemMap.get(entry.id);
        if (freshItem && freshItem.is_available && entry.quantity > 0) {
          resolved.push({ item: freshItem, quantity: entry.quantity });
        }
      }
      return resolved;
    } catch {
      return [];
    }
  }, [storedCartJson, menuItems]);

  const categoryNameById = useMemo(
    () => new Map(categories.map((cat) => [cat.id, cat.name])),
    [categories],
  );

  const countsByCategory = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const item of menuItems) {
      counts[item.category_id] = (counts[item.category_id] ?? 0) + 1;
    }
    return counts;
  }, [menuItems]);

  const featuredCount = useMemo(
    () => menuItems.filter((item) => item.is_featured).length,
    [menuItems],
  );

  const cartQuantityById = useMemo(
    () => new Map(cart.map((entry) => [entry.item.id, entry.quantity])),
    [cart],
  );

  const cartCount = useMemo(
    () => cart.reduce((sum, entry) => sum + entry.quantity, 0),
    [cart],
  );

  const cartSubtotal = useMemo(
    () =>
      cart.reduce((sum, entry) => sum + entry.item.price * entry.quantity, 0),
    [cart],
  );

  const filteredItems = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();

    return menuItems.filter((item) => {
      if (selectedCategory === "featured" && !item.is_featured) {
        return false;
      }
      if (
        selectedCategory !== "all" &&
        selectedCategory !== "featured" &&
        item.category_id !== selectedCategory
      ) {
        return false;
      }

      if (!normalizedQuery) return true;

      const catName = categoryNameById.get(item.category_id) ?? "";
      return (
        item.name.toLowerCase().includes(normalizedQuery) ||
        item.description.toLowerCase().includes(normalizedQuery) ||
        catName.toLowerCase().includes(normalizedQuery)
      );
    });
  }, [menuItems, selectedCategory, searchQuery, categoryNameById]);

  const groupedSections = useMemo(() => {
    if (selectedCategory !== "all" || searchQuery.trim().length > 0) {
      return null;
    }

    return categories
      .map((category) => ({
        category,
        items: menuItems.filter((item) => item.category_id === category.id),
      }))
      .filter((section) => section.items.length > 0);
  }, [categories, menuItems, selectedCategory, searchQuery]);

  function updateCart(updater: (prev: CartItem[]) => CartItem[]) {
    const next = updater(cart);
    writeStoredCart(
      next.map((entry) => ({ id: entry.item.id, quantity: entry.quantity })),
    );
  }

  function handleAddToCart(item: MenuItem) {
    updateCart((prev) => {
      const existing = prev.find((entry) => entry.item.id === item.id);
      if (existing) {
        return prev.map((entry) =>
          entry.item.id === item.id
            ? { ...entry, quantity: entry.quantity + 1 }
            : entry,
        );
      }
      return [...prev, { item, quantity: 1 }];
    });
  }

  function handleUpdateQuantity(itemId: string, nextQuantity: number) {
    updateCart((prev) => {
      if (nextQuantity <= 0) {
        return prev.filter((entry) => entry.item.id !== itemId);
      }
      return prev.map((entry) =>
        entry.item.id === itemId ? { ...entry, quantity: nextQuantity } : entry,
      );
    });
  }

  function handleRemoveItem(itemId: string) {
    updateCart((prev) => prev.filter((entry) => entry.item.id !== itemId));
  }

  function handleClearCart() {
    writeStoredCart([]);
  }

  const whatsappContactUrl = buildWhatsAppContactUrl(settings);

  const activeTitle =
    selectedCategory === "all"
      ? "قائمة كافتيريا جافا كافي"
      : selectedCategory === "featured"
        ? "الأصناف الأكثر طلباً"
        : (categoryNameById.get(selectedCategory) ?? "القائمة");

  return (
    <div className="flex min-h-screen flex-col bg-[#FAF6F2]">
      <Navbar
        settings={settings}
        cartCount={cartCount}
        cartSubtotal={cartSubtotal}
        onOpenCart={() => setIsCartOpen(true)}
      />

      <HeroSection settings={settings} totalItemsCount={menuItems.length} />

      <CategoryBar
        categories={categories}
        selectedCategory={selectedCategory}
        onSelectCategory={setSelectedCategory}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        countsByCategory={countsByCategory}
        featuredCount={featuredCount}
        totalCount={menuItems.length}
      />

      {/* محتوى القائمة */}
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pt-7 pb-8 sm:px-6">
        {groupedSections ? (
          <div className="space-y-11">
            {groupedSections.map(({ category, items }) => (
              <section key={category.id} aria-labelledby={`cat-${category.id}`}>
                <div className="mb-4 flex items-end justify-between gap-3">
                  <div>
                    <h2
                      id={`cat-${category.id}`}
                      className="text-xl font-extrabold text-[#2C1810] sm:text-2xl"
                    >
                      {category.name}
                    </h2>
                    <div className="mt-1.5 h-1 w-12 rounded-full bg-[#C88A4B]" />
                  </div>
                  <span className="rounded-full bg-[#F3EBE2] px-3 py-1 text-xs font-bold text-[#6F5544]">
                    {items.length} أصناف
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {items.map((item) => (
                    <MenuCard
                      key={item.id}
                      item={item}
                      quantity={cartQuantityById.get(item.id) ?? 0}
                      isCafeOpen={settings.is_open}
                      onAdd={handleAddToCart}
                      onUpdateQuantity={handleUpdateQuantity}
                    />
                  ))}
                </div>
              </section>
            ))}
          </div>
        ) : (
          <section>
            <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-xl font-extrabold text-[#2C1810] sm:text-2xl">
                  {searchQuery.trim()
                    ? `نتائج البحث عن "${searchQuery.trim()}"`
                    : activeTitle}
                </h2>
                <div className="mt-1.5 h-1 w-12 rounded-full bg-[#C88A4B]" />
              </div>

              <span className="rounded-full bg-[#F3EBE2] px-3 py-1 text-xs font-bold text-[#6F5544]">
                {filteredItems.length} صنف
              </span>
            </div>

            {filteredItems.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-[#DFD1C2] bg-white px-6 py-14 text-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#FAF6F2] text-[#C88A4B]">
                  <SearchX className="h-8 w-8" />
                </div>
                <h3 className="mt-4 text-base font-extrabold text-[#2C1810]">
                  لم نجد أصنافاً مطابقة لبحثك
                </h3>
                <p className="mt-1 text-xs text-[#7D5E4C]">
                  جرب البحث بكلمة أخرى أو استعرض جميع أقسام القائمة.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery("");
                    setSelectedCategory("all");
                  }}
                  className="mt-4 rounded-2xl bg-[#2C1810] px-5 py-2.5 text-xs font-extrabold text-white transition-colors hover:bg-[#43261A] cursor-pointer"
                >
                  عرض جميع الأصناف
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {filteredItems.map((item) => (
                  <MenuCard
                    key={item.id}
                    item={item}
                    categoryName={categoryNameById.get(item.category_id)}
                    quantity={cartQuantityById.get(item.id) ?? 0}
                    isCafeOpen={settings.is_open}
                    onAdd={handleAddToCart}
                    onUpdateQuantity={handleUpdateQuantity}
                  />
                ))}
              </div>
            )}
          </section>
        )}
      </main>

      <Footer settings={settings} />

      {/* شريط سلة عائم سريع للموبايل والتابلت عند وجود أصناف */}
      {cartCount > 0 && !isCartOpen && (
        <div className="fixed inset-x-4 bottom-[74px] z-30 md:right-auto md:bottom-6 md:left-6 md:w-80">
          <button
            type="button"
            onClick={() => setIsCartOpen(true)}
            className="flex w-full items-center justify-between rounded-2xl bg-[#2C1810] px-4 py-3.5 text-white shadow-xl shadow-[#2C1810]/30 ring-1 ring-[#C88A4B]/35 transition-transform hover:scale-[1.01] active:scale-[0.98] cursor-pointer"
          >
            <div className="flex items-center gap-2.5">
              <span className="flex h-7 min-w-7 items-center justify-center rounded-xl bg-[#C88A4B] px-2 text-xs font-extrabold text-[#2C1810]">
                {cartCount}
              </span>
              <span className="text-sm font-extrabold">عرض السلة وإتمام الطلب</span>
            </div>
            <span className="text-sm font-extrabold text-[#F2C38B]">
              {formatYER(cartSubtotal)}
            </span>
          </button>
        </div>
      )}

      {/* شريط التنقل السفلي الثابت للهواتف (Mobile-First Navigation) */}
      <nav
        aria-label="التنقل السريع"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-[#E9DED2] bg-white/95 backdrop-blur-md md:hidden"
      >
        <div className="grid grid-cols-4 py-1.5">
          <a
            href="#top"
            className="flex flex-col items-center justify-center gap-0.5 py-1 text-[11px] font-bold text-[#6F5544] hover:text-[#2C1810]"
          >
            <Home className="h-5 w-5" />
            <span>الرئيسية</span>
          </a>

          <a
            href="#menu"
            onClick={() => setSelectedCategory("all")}
            className={`flex flex-col items-center justify-center gap-0.5 py-1 text-[11px] font-bold ${
              selectedCategory !== "featured"
                ? "text-[#2C1810]"
                : "text-[#6F5544]"
            }`}
          >
            <UtensilsCrossed className="h-5 w-5" />
            <span>القائمة</span>
          </a>

          <a
            href="#menu"
            onClick={() => setSelectedCategory("featured")}
            className={`flex flex-col items-center justify-center gap-0.5 py-1 text-[11px] font-bold ${
              selectedCategory === "featured"
                ? "text-[#C88A4B]"
                : "text-[#6F5544]"
            }`}
          >
            <Sparkles className="h-5 w-5" />
            <span>المميز</span>
          </a>

          <button
            type="button"
            onClick={() => setIsCartOpen(true)}
            className="relative flex flex-col items-center justify-center gap-0.5 py-1 text-[11px] font-bold text-[#2C1810] cursor-pointer"
          >
            <div className="relative">
              <ShoppingBag className="h-5 w-5 text-[#C88A4B]" />
              {cartCount > 0 && (
                <span className="absolute -top-1.5 -left-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#2C1810] px-1 text-[10px] font-extrabold text-white">
                  {cartCount}
                </span>
              )}
            </div>
            <span>السلة</span>
          </button>
        </div>
      </nav>

      {/* زر واتساب عائم على الشاشات الكبيرة */}
      <a
        href={whatsappContactUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="تواصل واتساب مع جافا كافي"
        className="fixed right-6 bottom-6 z-30 hidden h-13 w-13 items-center justify-center rounded-full bg-emerald-600 text-white shadow-lg shadow-emerald-600/30 transition-transform hover:scale-105 hover:bg-emerald-500 md:flex"
      >
        <MessageCircle className="h-6 w-6" />
      </a>

      {/* درج السلة الجانبي */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        items={cart}
        settings={settings}
        paymentMethods={paymentMethods}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onClearCart={handleClearCart}
      />

      {/* شارة مخفية للاستخدام المستقبلي إن لزم */}
      <span className="sr-only">
        <Coffee /> {settings.cafe_name} - {settings.location_text}
      </span>
    </div>
  );
}
