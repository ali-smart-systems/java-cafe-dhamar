import {
  SEED_CAFE_SETTINGS,
  SEED_CATEGORIES,
  SEED_MENU_ITEMS,
  SEED_PAYMENT_METHODS,
} from "@/data/seed";
import { getSupabaseClient, isSupabaseConfigured } from "@/lib/supabase";
import type {
  CafeSettings,
  Category,
  MenuItem,
  Order,
  OrderStatus,
  PaymentMethod,
} from "@/types/database";

export interface AdminDataset {
  categories: Category[];
  menuItems: MenuItem[];
  paymentMethods: PaymentMethod[];
  orders: Order[];
  settings: CafeSettings;
  mode: "supabase" | "demo";
}

export const DEMO_ORDERS: Order[] = [
  {
    id: "90000000-0000-0000-0000-000000000001",
    customer_name: "عبدالله الذماري",
    customer_phone: "775443322",
    delivery_type: "delivery",
    delivery_address: "شارع صنعاء - جوار جامعة ذمار - عمارة النور",
    items_json: [
      {
        menu_item_id: "30000000-0000-0000-0000-000000000001",
        name: "سبانيش لاتيه بارد جافا",
        price: 1400,
        quantity: 2,
        subtotal: 2800,
      },
      {
        menu_item_id: "30000000-0000-0000-0000-000000000014",
        name: "برجر جافا المشوي دبل تشيز",
        price: 2200,
        quantity: 1,
        subtotal: 2200,
      },
    ],
    total_amount: 5500,
    payment_method_id: "20000000-0000-0000-0000-000000000002",
    payment_reference: "KR-849201",
    status: "pending",
    notes: "بدون مخلل في البرجر، وسكر خفيف للاتيه",
    created_at: "2026-12-01T14:35:00.000Z",
  },
  {
    id: "90000000-0000-0000-0000-000000000002",
    customer_name: "سارة العمري",
    customer_phone: "771229988",
    delivery_type: "pickup",
    delivery_address: null,
    items_json: [
      {
        menu_item_id: "30000000-0000-0000-0000-000000000017",
        name: "تشيز كيك اللوتس الفاخر",
        price: 1600,
        quantity: 1,
        subtotal: 1600,
      },
      {
        menu_item_id: "30000000-0000-0000-0000-000000000006",
        name: "شاي عدني ملكي بالهيل",
        price: 400,
        quantity: 2,
        subtotal: 800,
      },
    ],
    total_amount: 2400,
    payment_method_id: "20000000-0000-0000-0000-000000000001",
    payment_reference: null,
    status: "preparing",
    notes: "سأصل للاستلام خلال 10 دقائق",
    created_at: "2026-12-01T14:15:00.000Z",
  },
  {
    id: "90000000-0000-0000-0000-000000000003",
    customer_name: "محمد الحداء",
    customer_phone: "777889900",
    delivery_type: "delivery",
    delivery_address: "حي المحطة - شرق محطة صوال بـ 200 متر",
    items_json: [
      {
        menu_item_id: "30000000-0000-0000-0000-000000000010",
        name: "كوكتيل جافا الخاص (طبقات)",
        price: 1200,
        quantity: 2,
        subtotal: 2400,
      },
    ],
    total_amount: 2900,
    payment_method_id: "20000000-0000-0000-0000-000000000003",
    payment_reference: "JW-55210",
    status: "ready",
    notes: null,
    created_at: "2026-12-01T13:50:00.000Z",
  },
];

export const ADMIN_DEMO_PASSCODE =
  process.env.NEXT_PUBLIC_ADMIN_DEMO_PASSCODE?.trim() || "java2026";

export const DEMO_SESSION_KEY = "java_cafe_admin_demo_session_v1";

export async function getAdminSession(): Promise<{
  authenticated: boolean;
  email: string | null;
  mode: "supabase" | "demo";
}> {
  const client = getSupabaseClient();
  if (!client) {
    const isDemoLoggedIn =
      typeof window !== "undefined" &&
      window.sessionStorage.getItem(DEMO_SESSION_KEY) === "1";
    return {
      authenticated: isDemoLoggedIn,
      email: isDemoLoggedIn ? "demo@javacafe-dhamar.local" : null,
      mode: "demo",
    };
  }

  const { data } = await client.auth.getSession();
  return {
    authenticated: Boolean(data.session),
    email: data.session?.user?.email ?? null,
    mode: "supabase",
  };
}

export async function signInAdminWithSupabase(
  email: string,
  password: string,
): Promise<{ ok: boolean; error?: string; email?: string | null }> {
  const client = getSupabaseClient();
  if (!client) {
    return { ok: false, error: "Supabase غير مهيأ حالياً." };
  }

  const { data, error } = await client.auth.signInWithPassword({
    email: email.trim(),
    password,
  });

  if (error) {
    return {
      ok: false,
      error: "بيانات الدخول غير صحيحة. تأكد من البريد الإلكتروني وكلمة المرور.",
    };
  }

  return { ok: true, email: data.user?.email ?? email.trim() };
}

export async function signOutAdmin(): Promise<void> {
  const client = getSupabaseClient();
  if (client) {
    await client.auth.signOut();
  }
  if (typeof window !== "undefined") {
    window.sessionStorage.removeItem(DEMO_SESSION_KEY);
  }
}

export async function fetchAdminDataset(): Promise<AdminDataset> {
  const client = getSupabaseClient();
  if (!client) {
    return {
      categories: SEED_CATEGORIES,
      menuItems: SEED_MENU_ITEMS,
      paymentMethods: SEED_PAYMENT_METHODS,
      orders: DEMO_ORDERS,
      settings: SEED_CAFE_SETTINGS,
      mode: "demo",
    };
  }

  const [catRes, itemsRes, payRes, ordersRes, settingsRes] = await Promise.all([
    client
      .from("categories")
      .select("*")
      .order("sort_order", { ascending: true }),
    client
      .from("menu_items")
      .select("*")
      .order("created_at", { ascending: false }),
    client.from("payment_methods").select("*").order("provider_name"),
    client
      .from("orders")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(100),
    client.from("cafe_settings").select("*").limit(1).maybeSingle(),
  ]);

  if (
    catRes.error ||
    itemsRes.error ||
    payRes.error ||
    ordersRes.error ||
    settingsRes.error
  ) {
    throw new Error(
      catRes.error?.message ||
        itemsRes.error?.message ||
        payRes.error?.message ||
        ordersRes.error?.message ||
        settingsRes.error?.message ||
        "تعذر تحميل بيانات لوحة التحكم من Supabase.",
    );
  }

  return {
    categories: catRes.data ?? [],
    menuItems: (itemsRes.data ?? []).map((item) => ({
      ...item,
      price: Number(item.price),
    })),
    paymentMethods: payRes.data ?? [],
    orders: (ordersRes.data ?? []).map((order) => ({
      ...order,
      total_amount: Number(order.total_amount),
      items_json: Array.isArray(order.items_json) ? order.items_json : [],
    })),
    settings: settingsRes.data
      ? {
          ...settingsRes.data,
          delivery_fee: Number(settingsRes.data.delivery_fee),
        }
      : SEED_CAFE_SETTINGS,
    mode: "supabase",
  };
}

// ============================================================================
// الأقسام (Categories)
// ============================================================================

export async function createAdminCategory(input: {
  name: string;
  icon_name: string;
  sort_order: number;
  is_active: boolean;
}): Promise<Category> {
  const client = getSupabaseClient();
  if (!client) {
    return {
      id: crypto.randomUUID(),
      ...input,
    };
  }

  const { data, error } = await client
    .from("categories")
    .insert(input)
    .select()
    .single();
  if (error || !data) {
    throw new Error(error?.message || "تعذر إضافة القسم.");
  }
  return data;
}

export async function updateAdminCategory(
  id: string,
  updates: Partial<Omit<Category, "id">>,
): Promise<Category> {
  const client = getSupabaseClient();
  if (!client) {
    return {
      id,
      name: updates.name ?? "",
      icon_name: updates.icon_name ?? "coffee",
      sort_order: updates.sort_order ?? 0,
      is_active: updates.is_active ?? true,
    };
  }

  const { data, error } = await client
    .from("categories")
    .update(updates)
    .eq("id", id)
    .select()
    .single();
  if (error || !data) {
    throw new Error(error?.message || "تعذر تحديث القسم.");
  }
  return data;
}

export async function deleteAdminCategory(id: string): Promise<void> {
  const client = getSupabaseClient();
  if (!client) return;
  const { error } = await client.from("categories").delete().eq("id", id);
  if (error) {
    throw new Error(error.message || "تعذر حذف القسم.");
  }
}

// ============================================================================
// الأصناف (Menu Items) + رفع الصور عبر Supabase Storage
// ============================================================================

export async function uploadMenuImage(file: File): Promise<string> {
  const client = getSupabaseClient();
  if (!client) {
    // في وضع المعاينة بدون Supabase نعيد Data URL محلي لمعاينة الصورة
    return await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(new Error("تعذر قراءة ملف الصورة."));
      reader.readAsDataURL(file);
    });
  }

  const extension = file.name.split(".").pop()?.toLowerCase() || "jpg";
  const safeExt = ["jpg", "jpeg", "png", "webp", "avif"].includes(extension)
    ? extension
    : "jpg";
  const filePath = `items/${Date.now()}-${crypto.randomUUID().slice(0, 8)}.${safeExt}`;

  const { error: uploadError } = await client.storage
    .from("menu-images")
    .upload(filePath, file, {
      cacheControl: "3600",
      upsert: false,
    });

  if (uploadError) {
    throw new Error(
      `تعذر رفع الصورة إلى Supabase Storage (${uploadError.message}). تأكد من إنشاء bucket باسم menu-images.`,
    );
  }

  const { data } = client.storage.from("menu-images").getPublicUrl(filePath);
  return data.publicUrl;
}

export async function createAdminMenuItem(input: {
  category_id: string;
  name: string;
  description: string;
  price: number;
  image_url: string;
  is_available: boolean;
  is_featured: boolean;
}): Promise<MenuItem> {
  const client = getSupabaseClient();
  if (!client) {
    return {
      id: crypto.randomUUID(),
      ...input,
      created_at: new Date().toISOString(),
    };
  }

  const { data, error } = await client
    .from("menu_items")
    .insert(input)
    .select()
    .single();
  if (error || !data) {
    throw new Error(error?.message || "تعذر إضافة الصنف.");
  }
  return { ...data, price: Number(data.price) };
}

export async function updateAdminMenuItem(
  id: string,
  updates: Partial<Omit<MenuItem, "id" | "created_at">>,
): Promise<MenuItem | null> {
  const client = getSupabaseClient();
  if (!client) return null;

  const { data, error } = await client
    .from("menu_items")
    .update(updates)
    .eq("id", id)
    .select()
    .single();
  if (error || !data) {
    throw new Error(error?.message || "تعذر تحديث الصنف.");
  }
  return { ...data, price: Number(data.price) };
}

export async function deleteAdminMenuItem(id: string): Promise<void> {
  const client = getSupabaseClient();
  if (!client) return;
  const { error } = await client.from("menu_items").delete().eq("id", id);
  if (error) {
    throw new Error(error.message || "تعذر حذف الصنف.");
  }
}

// ============================================================================
// حسابات وطرق الدفع (Payment Methods)
// ============================================================================

export async function createAdminPaymentMethod(input: {
  provider_name: string;
  account_name: string;
  account_number: string;
  instructions: string;
  is_active: boolean;
}): Promise<PaymentMethod> {
  const client = getSupabaseClient();
  if (!client) {
    return {
      id: crypto.randomUUID(),
      ...input,
    };
  }

  const { data, error } = await client
    .from("payment_methods")
    .insert(input)
    .select()
    .single();
  if (error || !data) {
    throw new Error(error?.message || "تعذر إضافة وسيلة الدفع.");
  }
  return data;
}

export async function updateAdminPaymentMethod(
  id: string,
  updates: Partial<Omit<PaymentMethod, "id">>,
): Promise<PaymentMethod | null> {
  const client = getSupabaseClient();
  if (!client) return null;

  const { data, error } = await client
    .from("payment_methods")
    .update(updates)
    .eq("id", id)
    .select()
    .single();
  if (error || !data) {
    throw new Error(error?.message || "تعذر تحديث وسيلة الدفع.");
  }
  return data;
}

export async function deleteAdminPaymentMethod(id: string): Promise<void> {
  const client = getSupabaseClient();
  if (!client) return;
  const { error } = await client.from("payment_methods").delete().eq("id", id);
  if (error) {
    throw new Error(error.message || "تعذر حذف وسيلة الدفع.");
  }
}

// ============================================================================
// الطلبات (Live Orders)
// ============================================================================

export async function updateAdminOrderStatus(
  id: string,
  status: OrderStatus,
): Promise<void> {
  const client = getSupabaseClient();
  if (!client) return;

  const { error } = await client
    .from("orders")
    .update({ status })
    .eq("id", id);
  if (error) {
    throw new Error(error.message || "تعذر تحديث حالة الطلب.");
  }
}

export function subscribeToLiveOrders(callbacks: {
  onInsert: (order: Order) => void;
  onUpdate: (order: Order) => void;
}): () => void {
  const client = getSupabaseClient();
  if (!client || !isSupabaseConfigured) {
    return () => {};
  }

  const channel = client
    .channel("java-cafe-admin-orders")
    .on(
      "postgres_changes",
      { event: "INSERT", schema: "public", table: "orders" },
      (payload) => {
        const raw = payload.new as Order;
        callbacks.onInsert({
          ...raw,
          total_amount: Number(raw.total_amount),
          items_json: Array.isArray(raw.items_json) ? raw.items_json : [],
        });
      },
    )
    .on(
      "postgres_changes",
      { event: "UPDATE", schema: "public", table: "orders" },
      (payload) => {
        const raw = payload.new as Order;
        callbacks.onUpdate({
          ...raw,
          total_amount: Number(raw.total_amount),
          items_json: Array.isArray(raw.items_json) ? raw.items_json : [],
        });
      },
    )
    .subscribe();

  return () => {
    void client.removeChannel(channel);
  };
}

// ============================================================================
// إعدادات الكافتيريا (Cafe Settings)
// ============================================================================

export async function saveAdminCafeSettings(
  settings: CafeSettings,
): Promise<CafeSettings> {
  const client = getSupabaseClient();
  if (!client) return settings;

  const { data, error } = await client
    .from("cafe_settings")
    .upsert(
      {
        id: settings.id,
        cafe_name: settings.cafe_name.trim(),
        location_text: settings.location_text.trim(),
        whatsapp_number: settings.whatsapp_number.trim(),
        opening_hours: settings.opening_hours.trim(),
        delivery_fee: Number(settings.delivery_fee),
        is_open: settings.is_open,
      },
      { onConflict: "id" },
    )
    .select()
    .single();

  if (error || !data) {
    throw new Error(error?.message || "تعذر حفظ إعدادات الكافتيريا.");
  }

  return {
    ...data,
    delivery_fee: Number(data.delivery_fee),
  };
}
