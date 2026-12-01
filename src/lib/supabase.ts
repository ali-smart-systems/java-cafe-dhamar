import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import {
  SEED_CAFE_SETTINGS,
  SEED_CATEGORIES,
  SEED_MENU_ITEMS,
  SEED_PAYMENT_METHODS,
} from "@/data/seed";
import type {
  CafeSettings,
  Category,
  Database,
  MenuItem,
  NewOrderInput,
  PaymentMethod,
  StorefrontData,
} from "@/types/database";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() ?? "";
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() ?? "";

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

let cachedClient: SupabaseClient<Database> | null = null;

export function getSupabaseClient(): SupabaseClient<Database> | null {
  if (!isSupabaseConfigured) {
    return null;
  }

  if (!cachedClient) {
    cachedClient = createClient<Database>(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: typeof window !== "undefined",
      },
    });
  }

  return cachedClient;
}

export const supabase = getSupabaseClient();

/**
 * جلب بيانات الواجهة الرئيسية للمتجر من Supabase مع عودة آمنة للبيانات التجريبية
 * في حال لم يتم ربط مشروع Supabase بعد.
 */
export async function getStorefrontData(): Promise<StorefrontData> {
  const client = getSupabaseClient();

  if (!client) {
    return {
      settings: SEED_CAFE_SETTINGS,
      categories: SEED_CATEGORIES,
      menuItems: SEED_MENU_ITEMS,
      paymentMethods: SEED_PAYMENT_METHODS,
      source: "seed",
    };
  }

  try {
    const [settingsRes, categoriesRes, itemsRes, paymentRes] =
      await Promise.all([
        client.from("cafe_settings").select("*").limit(1).maybeSingle(),
        client
          .from("categories")
          .select("*")
          .eq("is_active", true)
          .order("sort_order", { ascending: true }),
        client
          .from("menu_items")
          .select("*")
          .order("is_featured", { ascending: false })
          .order("created_at", { ascending: true }),
        client.from("payment_methods").select("*").eq("is_active", true),
      ]);

    const hasError =
      settingsRes.error ||
      categoriesRes.error ||
      itemsRes.error ||
      paymentRes.error;

    if (hasError) {
      return {
        settings: SEED_CAFE_SETTINGS,
        categories: SEED_CATEGORIES,
        menuItems: SEED_MENU_ITEMS,
        paymentMethods: SEED_PAYMENT_METHODS,
        source: "seed",
      };
    }

    const settings: CafeSettings = settingsRes.data
      ? {
          ...settingsRes.data,
          delivery_fee: Number(settingsRes.data.delivery_fee),
        }
      : SEED_CAFE_SETTINGS;

    const categories: Category[] =
      categoriesRes.data && categoriesRes.data.length > 0
        ? categoriesRes.data
        : SEED_CATEGORIES;

    const menuItems: MenuItem[] =
      itemsRes.data && itemsRes.data.length > 0
        ? itemsRes.data.map((item) => ({
            ...item,
            price: Number(item.price),
          }))
        : SEED_MENU_ITEMS;

    const paymentMethods: PaymentMethod[] =
      paymentRes.data && paymentRes.data.length > 0
        ? paymentRes.data
        : SEED_PAYMENT_METHODS;

    return {
      settings,
      categories,
      menuItems,
      paymentMethods,
      source: "supabase",
    };
  } catch {
    return {
      settings: SEED_CAFE_SETTINGS,
      categories: SEED_CATEGORIES,
      menuItems: SEED_MENU_ITEMS,
      paymentMethods: SEED_PAYMENT_METHODS,
      source: "seed",
    };
  }
}

export interface CreateOrderResult {
  success: boolean;
  orderId: string;
  savedToSupabase: boolean;
  errorMessage?: string;
}

/**
 * حفظ الطلب في جدول orders بقاعدة بيانات Supabase.
 * نولد معرف UUID للطلب من العميل حتى لا نحتاج سياسة SELECT عامة على جدول الطلبات.
 */
export async function submitOrder(
  input: NewOrderInput,
): Promise<CreateOrderResult> {
  const generatedId =
    typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
      ? crypto.randomUUID()
      : `jc-${Date.now()}`;

  const client = getSupabaseClient();

  if (!client) {
    return {
      success: true,
      orderId: generatedId,
      savedToSupabase: false,
    };
  }

  try {
    const { error } = await client.from("orders").insert({
      id: generatedId,
      customer_name: input.customer_name.trim(),
      customer_phone: input.customer_phone.trim(),
      delivery_type: input.delivery_type,
      delivery_address: input.delivery_address?.trim() || null,
      items_json: input.items_json,
      total_amount: input.total_amount,
      payment_method_id: input.payment_method_id,
      payment_reference: input.payment_reference?.trim() || null,
      status: "pending",
      notes: input.notes?.trim() || null,
    });

    if (error) {
      return {
        success: false,
        orderId: generatedId,
        savedToSupabase: false,
        errorMessage:
          "تعذر حفظ الطلب في قاعدة البيانات حالياً. يمكنك إرساله مباشرة عبر واتساب لتجهيزه فوراً.",
      };
    }

    return {
      success: true,
      orderId: generatedId,
      savedToSupabase: true,
    };
  } catch {
    return {
      success: false,
      orderId: generatedId,
      savedToSupabase: false,
      errorMessage:
        "حدث خطأ في الاتصال بالخادم. يمكنك إرسال الطلب عبر واتساب لتأكيده فوراً.",
    };
  }
}
