import type {
  CafeSettings,
  DeliveryType,
  OrderItemPayload,
  PaymentMethod,
} from "@/types/database";

/**
 * تنسيق السعر بالريال اليمني بشكل واضح وسهل القراءة
 */
export function formatYER(amount: number): string {
  const formatted = new Intl.NumberFormat("en-US", {
    maximumFractionDigits: 0,
  }).format(Math.round(amount));
  return `${formatted} ر.ي`;
}

/**
 * تنظيف رقم الواتساب ليصبح صالحاً لرابط wa.me
 */
export function sanitizeWhatsAppNumber(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (digits.startsWith("00")) {
    return digits.slice(2);
  }
  if (digits.startsWith("7") && digits.length === 9) {
    return `967${digits}`;
  }
  return digits;
}

/**
 * اختصار معرف الطلب للعرض الأنيق للزبون
 */
export function formatOrderCode(orderId: string): string {
  return `#JC-${orderId.slice(0, 6).toUpperCase()}`;
}

export interface WhatsAppOrderSummaryParams {
  orderId: string;
  settings: CafeSettings;
  customerName: string;
  customerPhone: string;
  deliveryType: DeliveryType;
  deliveryAddress: string;
  items: OrderItemPayload[];
  subtotal: number;
  deliveryFee: number;
  totalAmount: number;
  paymentMethod: PaymentMethod | null;
  paymentReference: string;
  notes: string;
}

/**
 * إنشاء رابط واتساب مباشر يحتوي على ملخص الطلب منسقاً باللغة العربية
 */
export function buildWhatsAppOrderUrl(
  params: WhatsAppOrderSummaryParams,
): string {
  const waPhone = sanitizeWhatsAppNumber(params.settings.whatsapp_number);
  const orderCode = formatOrderCode(params.orderId);

  const itemsText = params.items
    .map(
      (item, idx) =>
        `${idx + 1}. ${item.name} × ${item.quantity} = ${formatYER(item.subtotal)}`,
    )
    .join("\n");

  const lines: string[] = [
    `☕ *طلب جديد - ${params.settings.cafe_name}*`,
    `📍 ${params.settings.location_text}`,
    `🧾 رقم الطلب: *${orderCode}*`,
    "──────────────────",
    `👤 الاسم: ${params.customerName}`,
    `📱 الجوال: ${params.customerPhone}`,
    `🚚 نوع الطلب: ${
      params.deliveryType === "delivery"
        ? "توصيل داخل ذمار"
        : "استلام من الكافتيريا (شرق محطة صوال)"
    }`,
  ];

  if (params.deliveryType === "delivery" && params.deliveryAddress.trim()) {
    lines.push(`🗺️ العنوان: ${params.deliveryAddress.trim()}`);
  }

  lines.push(
    "──────────────────",
    "🛍️ *تفاصيل الطلب:*",
    itemsText,
    "──────────────────",
    `المجموع الفرعي: ${formatYER(params.subtotal)}`,
    `رسوم التوصيل: ${
      params.deliveryFee > 0 ? formatYER(params.deliveryFee) : "مجاناً"
    }`,
    `💰 *الإجمالي الكلي: ${formatYER(params.totalAmount)}*`,
  );

  if (params.paymentMethod) {
    lines.push(`💳 طريقة الدفع: ${params.paymentMethod.provider_name}`);
  }

  if (params.paymentReference.trim()) {
    lines.push(`🔖 رقم الحوالة/الإشعار: ${params.paymentReference.trim()}`);
  }

  if (params.notes.trim()) {
    lines.push(`📝 ملاحظات: ${params.notes.trim()}`);
  }

  lines.push("", "شكراً لاختياركم كافتيريا جافا كافي ✨");

  return `https://wa.me/${waPhone}?text=${encodeURIComponent(lines.join("\n"))}`;
}

/**
 * رابط تواصل سريع عبر واتساب للاستفسار
 */
export function buildWhatsAppContactUrl(settings: CafeSettings): string {
  const waPhone = sanitizeWhatsAppNumber(settings.whatsapp_number);
  const text = `مرحباً ${settings.cafe_name} (${settings.location_text})، أود الاستفسار عن الطلبات.`;
  return `https://wa.me/${waPhone}?text=${encodeURIComponent(text)}`;
}

/**
 * رابط تواصل مباشر من لوحة التحكم إلى الزبون عبر واتساب بحسب حالة الطلب
 */
export function buildCustomerOrderWhatsAppUrl(params: {
  customerPhone: string;
  customerName: string;
  orderId: string;
  cafeName: string;
  status: string;
  deliveryType: DeliveryType;
  totalAmount: number;
}): string {
  const waPhone = sanitizeWhatsAppNumber(params.customerPhone);
  const code = formatOrderCode(params.orderId);

  const statusTextMap: Record<string, string> = {
    pending: "تم استلام طلبك وسنبدأ بتجهيزه حالاً.",
    preparing: "جاري تجهيز طلبك الآن بكل عناية.",
    ready:
      params.deliveryType === "delivery"
        ? "طلبك أصبح جاهزاً ومندوب التوصيل في طريقه إليك الآن."
        : "طلبك أصبح جاهزاً للاستلام من الكافتيريا (شرق محطة صوال).",
    completed: "تم تسليم طلبك بنجاح، بالعافية ونسعد بزيارتك دائماً!",
    cancelled: "نعتذر، تم إلغاء طلبك. لأي استفسار نحن في خدمتك.",
  };

  const statusLine =
    statusTextMap[params.status] ?? "نود التواصل معك بخصوص طلبك.";

  const message = [
    `مرحباً أ. ${params.customerName} ☕`,
    `معك *${params.cafeName}* (ذمار - شرق محطة صوال).`,
    `بخصوص طلبك رقم *${code}* بقيمة *${formatYER(params.totalAmount)}*:`,
    statusLine,
  ].join("\n");

  return `https://wa.me/${waPhone}?text=${encodeURIComponent(message)}`;
}

/**
 * تنسيق التاريخ والوقت بالعربية بشكل مختصر وواضح
 */
export function formatDateTimeAr(isoString: string): string {
  try {
    return new Intl.DateTimeFormat("ar-YE", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(isoString));
  } catch {
    return isoString;
  }
}
