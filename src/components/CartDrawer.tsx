"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import {
  AlertCircle,
  ArrowRight,
  Check,
  CheckCircle2,
  Coffee,
  Copy,
  CreditCard,
  Loader2,
  MapPin,
  MessageCircle,
  Minus,
  Phone,
  Plus,
  ShoppingBag,
  Store,
  Trash2,
  Truck,
  User,
  X,
} from "lucide-react";
import {
  buildWhatsAppOrderUrl,
  formatOrderCode,
  formatYER,
} from "@/lib/format";
import { submitOrder } from "@/lib/supabase";
import type {
  CafeSettings,
  CartItem,
  DeliveryType,
  OrderItemPayload,
  PaymentMethod,
} from "@/types/database";

type DrawerStep = "cart" | "checkout" | "success";

interface CompletedOrderSummary {
  orderId: string;
  savedToSupabase: boolean;
  whatsappUrl: string;
  customerName: string;
  deliveryType: DeliveryType;
  totalAmount: number;
  paymentMethodName: string;
  warningMessage?: string;
}

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  settings: CafeSettings;
  paymentMethods: PaymentMethod[];
  onUpdateQuantity: (itemId: string, nextQuantity: number) => void;
  onRemoveItem: (itemId: string) => void;
  onClearCart: () => void;
}

export function CartDrawer({
  isOpen,
  onClose,
  items,
  settings,
  paymentMethods,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
}: CartDrawerProps) {
  const [step, setStep] = useState<DrawerStep>("cart");
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [deliveryType, setDeliveryType] = useState<DeliveryType>("pickup");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [selectedPaymentId, setSelectedPaymentId] = useState<string>(
    paymentMethods[0]?.id ?? "",
  );
  const [paymentReference, setPaymentReference] = useState("");
  const [notes, setNotes] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [completedOrder, setCompletedOrder] =
    useState<CompletedOrderSummary | null>(null);

  // إغلاق السلة بزر Escape ومنع تمرير الصفحة بالخلفية
  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  const activePaymentMethod = useMemo(() => {
    return (
      paymentMethods.find((method) => method.id === selectedPaymentId) ??
      paymentMethods[0] ??
      null
    );
  }, [paymentMethods, selectedPaymentId]);

  const subtotal = useMemo(
    () => items.reduce((sum, entry) => sum + entry.item.price * entry.quantity, 0),
    [items],
  );

  const totalItemsCount = useMemo(
    () => items.reduce((sum, entry) => sum + entry.quantity, 0),
    [items],
  );

  const deliveryFee =
    deliveryType === "delivery" && items.length > 0 ? settings.delivery_fee : 0;
  const grandTotal = subtotal + deliveryFee;

  async function handleCopyAccount(method: PaymentMethod) {
    if (!method.account_number) return;
    try {
      await navigator.clipboard.writeText(method.account_number);
      setCopiedId(method.id);
      setTimeout(() => setCopiedId((prev) => (prev === method.id ? null : prev)), 2200);
    } catch {
      // بديل للنسخ في حال عدم توفر Clipboard API
      const textarea = document.createElement("textarea");
      textarea.value = method.account_number;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
      setCopiedId(method.id);
      setTimeout(() => setCopiedId((prev) => (prev === method.id ? null : prev)), 2200);
    }
  }

  async function handleSubmitOrder(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);

    if (!settings.is_open) {
      setFormError("عذراً، الكافتيريا مغلقة حالياً ولا تستقبل طلبات جديدة.");
      return;
    }

    if (items.length === 0) {
      setFormError("سلة المشتريات فارغة.");
      return;
    }

    if (customerName.trim().length < 2) {
      setFormError("يرجى إدخال الاسم الكامل.");
      return;
    }

    const cleanedPhone = customerPhone.replace(/\s+/g, "");
    if (cleanedPhone.length < 7) {
      setFormError("يرجى إدخال رقم هاتف صحيح للتواصل.");
      return;
    }

    if (deliveryType === "delivery" && deliveryAddress.trim().length < 4) {
      setFormError("يرجى كتابة عنوان التوصيل داخل ذمار بوضوح.");
      return;
    }

    setIsSubmitting(true);

    const payloadItems: OrderItemPayload[] = items.map((entry) => ({
      menu_item_id: entry.item.id,
      name: entry.item.name,
      price: entry.item.price,
      quantity: entry.quantity,
      subtotal: entry.item.price * entry.quantity,
    }));

    const result = await submitOrder({
      customer_name: customerName.trim(),
      customer_phone: cleanedPhone,
      delivery_type: deliveryType,
      delivery_address:
        deliveryType === "delivery" ? deliveryAddress.trim() : null,
      items_json: payloadItems,
      total_amount: grandTotal,
      payment_method_id: activePaymentMethod?.id ?? null,
      payment_reference: paymentReference.trim() || null,
      notes: notes.trim() || null,
    });

    const whatsappUrl = buildWhatsAppOrderUrl({
      orderId: result.orderId,
      settings,
      customerName: customerName.trim(),
      customerPhone: cleanedPhone,
      deliveryType,
      deliveryAddress: deliveryAddress.trim(),
      items: payloadItems,
      subtotal,
      deliveryFee,
      totalAmount: grandTotal,
      paymentMethod: activePaymentMethod,
      paymentReference: paymentReference.trim(),
      notes: notes.trim(),
    });

    setCompletedOrder({
      orderId: result.orderId,
      savedToSupabase: result.savedToSupabase,
      whatsappUrl,
      customerName: customerName.trim(),
      deliveryType,
      totalAmount: grandTotal,
      paymentMethodName: activePaymentMethod?.provider_name ?? "كاش",
      warningMessage: result.success ? undefined : result.errorMessage,
    });

    onClearCart();
    setPaymentReference("");
    setNotes("");
    setIsSubmitting(false);
    setStep("success");
  }

  function handleCloseAndReset() {
    if (step === "success") {
      setStep("cart");
      setCompletedOrder(null);
    }
    setFormError(null);
    onClose();
  }

  if (!isOpen) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#1D0F0A]/60 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="سلة المشتريات وإتمام الطلب"
    >
      {/* النقر خارج الدرج لإغلاقه */}
      <button
        type="button"
        aria-label="إغلاق السلة"
        onClick={handleCloseAndReset}
        className="flex-1 cursor-default"
      />

      {/* محتوى السلة الجانبية / السفلية */}
      <div className="relative flex h-full w-full max-w-md flex-col bg-[#FAF6F2] shadow-2xl">
        {/* رأس الدرج */}
        <div className="flex items-center justify-between border-b border-[#E9DED2] bg-white px-5 py-4">
          <div className="flex items-center gap-2.5">
            {step === "checkout" && (
              <button
                type="button"
                onClick={() => {
                  setStep("cart");
                  setFormError(null);
                }}
                aria-label="العودة للسلة"
                className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#FAF6F2] text-[#2C1810] transition-colors hover:bg-[#F0E6DA] cursor-pointer"
              >
                <ArrowRight className="h-4 w-4" />
              </button>
            )}
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#2C1810] text-[#C88A4B]">
              <ShoppingBag className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-[#2C1810]">
                {step === "cart" && "سلة طلباتك"}
                {step === "checkout" && "إتمام الطلب"}
                {step === "success" && "تم تسجيل طلبك بنجاح"}
              </h2>
              <p className="text-xs text-[#7D5E4C]">
                {step === "cart" &&
                  (totalItemsCount > 0
                    ? `${totalItemsCount} أصناف جاهزة للطلب`
                    : "اختر أصنافك المفضلة من القائمة")}
                {step === "checkout" && settings.cafe_name}
                {step === "success" && "شكراً لطلبك من جافا كافي ذمار"}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleCloseAndReset}
            aria-label="إغلاق"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#E9DED2] bg-[#FAF6F2] text-[#2C1810] transition-colors hover:bg-[#F0E6DA] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* جسم الدرج */}
        <div className="flex-1 overflow-y-auto px-5 py-4">
          {/* 1. عرض السلة */}
          {step === "cart" && (
            <>
              {items.length === 0 ? (
                <div className="flex h-full min-h-[340px] flex-col items-center justify-center text-center">
                  <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-[#F3EBE2] text-[#C88A4B]">
                    <Coffee className="h-10 w-10" />
                  </div>
                  <h3 className="mt-4 text-lg font-extrabold text-[#2C1810]">
                    سلتك فارغة حالياً
                  </h3>
                  <p className="mt-1.5 max-w-xs text-xs leading-6 text-[#7D5E4C]">
                    تصفح قائمة القهوة المختصة والعصائر والحلويات في جافا كافي
                    وأضف ما تشتهيه بضغطة زر.
                  </p>
                  <button
                    type="button"
                    onClick={handleCloseAndReset}
                    className="mt-5 rounded-2xl bg-[#2C1810] px-6 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#43261A] cursor-pointer"
                  >
                    استعراض القائمة
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#7D5E4C]">
                      الأصناف المختارة ({totalItemsCount})
                    </span>
                    <button
                      type="button"
                      onClick={onClearCart}
                      className="inline-flex items-center gap-1 text-xs font-bold text-rose-600 hover:text-rose-700 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>إفراغ السلة</span>
                    </button>
                  </div>

                  {items.map(({ item, quantity }) => (
                    <div
                      key={item.id}
                      className="flex items-center gap-3 rounded-2xl border border-[#EFE5DA] bg-white p-3 shadow-2xs"
                    >
                      <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-[#F3EBE2]">
                        {item.image_url ? (
                          <Image
                            src={item.image_url}
                            alt={item.name}
                            fill
                            sizes="64px"
                            className="object-cover"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-[#C88A4B]">
                            <Coffee className="h-6 w-6" />
                          </div>
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <h4 className="truncate text-sm font-extrabold text-[#2C1810]">
                            {item.name}
                          </h4>
                          <button
                            type="button"
                            onClick={() => onRemoveItem(item.id)}
                            aria-label={`حذف ${item.name}`}
                            className="rounded-lg p-1 text-[#9A7E6A] hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        <p className="mt-0.5 text-xs font-semibold text-[#8C6A54]">
                          {formatYER(item.price)} للقطعة
                        </p>

                        <div className="mt-2 flex items-center justify-between">
                          <div className="inline-flex items-center gap-1.5 rounded-xl border border-[#E9DED2] bg-[#FAF6F2] p-0.5">
                            <button
                              type="button"
                              onClick={() =>
                                onUpdateQuantity(item.id, quantity + 1)
                              }
                              aria-label="زيادة الكمية"
                              className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#2C1810] text-white cursor-pointer"
                            >
                              <Plus className="h-3.5 w-3.5 text-[#C88A4B]" />
                            </button>
                            <span className="min-w-6 text-center text-xs font-extrabold text-[#2C1810]">
                              {quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                onUpdateQuantity(item.id, quantity - 1)
                              }
                              aria-label="تقليل الكمية"
                              className="flex h-7 w-7 items-center justify-center rounded-lg bg-white text-[#2C1810] ring-1 ring-[#E6D8C9] cursor-pointer"
                            >
                              <Minus className="h-3.5 w-3.5" />
                            </button>
                          </div>

                          <span className="text-sm font-extrabold text-[#2C1810]">
                            {formatYER(item.price * quantity)}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}

                  {/* اختيار نوع الاستلام السريع لمعاينة الرسوم */}
                  <div className="rounded-2xl border border-[#EFE5DA] bg-white p-3.5">
                    <p className="mb-2.5 text-xs font-extrabold text-[#2C1810]">
                      طريقة استلام الطلب
                    </p>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setDeliveryType("pickup")}
                        className={`flex flex-col items-start gap-1 rounded-xl border p-2.5 text-right transition-all cursor-pointer ${
                          deliveryType === "pickup"
                            ? "border-[#C88A4B] bg-[#FAF6F2] ring-2 ring-[#C88A4B]/20"
                            : "border-[#E9DED2] bg-white hover:bg-[#FAF6F2]/60"
                        }`}
                      >
                        <div className="flex w-full items-center justify-between">
                          <Store className="h-4 w-4 text-[#C88A4B]" />
                          <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-extrabold text-emerald-700">
                            مجاناً
                          </span>
                        </div>
                        <span className="text-xs font-extrabold text-[#2C1810]">
                          استلام من الكافتيريا
                        </span>
                        <span className="text-[10px] text-[#7D5E4C]">
                          شرق محطة صوال
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setDeliveryType("delivery")}
                        className={`flex flex-col items-start gap-1 rounded-xl border p-2.5 text-right transition-all cursor-pointer ${
                          deliveryType === "delivery"
                            ? "border-[#C88A4B] bg-[#FAF6F2] ring-2 ring-[#C88A4B]/20"
                            : "border-[#E9DED2] bg-white hover:bg-[#FAF6F2]/60"
                        }`}
                      >
                        <div className="flex w-full items-center justify-between">
                          <Truck className="h-4 w-4 text-[#C88A4B]" />
                          <span className="rounded-full bg-[#F3EBE2] px-2 py-0.5 text-[10px] font-extrabold text-[#2C1810]">
                            +{formatYER(settings.delivery_fee)}
                          </span>
                        </div>
                        <span className="text-xs font-extrabold text-[#2C1810]">
                          توصيل داخل ذمار
                        </span>
                        <span className="text-[10px] text-[#7D5E4C]">
                          لباب منزلك أو عملك
                        </span>
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}

          {/* 2. نموذج إتمام الطلب */}
          {step === "checkout" && (
            <form
              id="java-cafe-checkout-form"
              onSubmit={handleSubmitOrder}
              className="space-y-4"
            >
              {formError && (
                <div className="flex items-start gap-2 rounded-2xl border border-rose-200 bg-rose-50 p-3 text-xs font-semibold text-rose-700">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              {/* بيانات الزبون */}
              <div className="space-y-3 rounded-2xl border border-[#EFE5DA] bg-white p-4">
                <h3 className="text-xs font-extrabold text-[#2C1810]">
                  بيانات التواصل
                </h3>

                <div>
                  <label
                    htmlFor="customer_name"
                    className="mb-1 block text-xs font-bold text-[#5C4030]"
                  >
                    الاسم الكامل <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <User className="pointer-events-none absolute top-1/2 right-3.5 h-4 w-4 -translate-y-1/2 text-[#9A7E6A]" />
                    <input
                      id="customer_name"
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="مثال: أحمد محمد"
                      className="w-full rounded-xl border border-[#E6D8C9] bg-[#FAF6F2]/50 py-2.5 pr-10 pl-3 text-sm text-[#2C1810] placeholder:text-[#A88E7B] focus:border-[#C88A4B] focus:bg-white focus:outline-none focus:ring-3 focus:ring-[#C88A4B]/15"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="customer_phone"
                    className="mb-1 block text-xs font-bold text-[#5C4030]"
                  >
                    رقم الهاتف / واتساب <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <Phone className="pointer-events-none absolute top-1/2 right-3.5 h-4 w-4 -translate-y-1/2 text-[#9A7E6A]" />
                    <input
                      id="customer_phone"
                      type="tel"
                      dir="ltr"
                      required
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder="77xxxxxxx"
                      className="w-full rounded-xl border border-[#E6D8C9] bg-[#FAF6F2]/50 py-2.5 pr-10 pl-3 text-right text-sm text-[#2C1810] placeholder:text-[#A88E7B] focus:border-[#C88A4B] focus:bg-white focus:outline-none focus:ring-3 focus:ring-[#C88A4B]/15"
                    />
                  </div>
                </div>
              </div>

              {/* نوع الطلب والعنوان */}
              <div className="space-y-3 rounded-2xl border border-[#EFE5DA] bg-white p-4">
                <h3 className="text-xs font-extrabold text-[#2C1810]">
                  الاستلام أو التوصيل
                </h3>

                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setDeliveryType("pickup")}
                    className={`flex flex-col items-start gap-1 rounded-xl border p-3 text-right transition-all cursor-pointer ${
                      deliveryType === "pickup"
                        ? "border-[#C88A4B] bg-[#FAF6F2] ring-2 ring-[#C88A4B]/20"
                        : "border-[#E9DED2] bg-white"
                    }`}
                  >
                    <Store className="h-4 w-4 text-[#C88A4B]" />
                    <span className="text-xs font-extrabold text-[#2C1810]">
                      استلام من الكافتيريا
                    </span>
                    <span className="text-[11px] font-bold text-emerald-700">
                      مجاناً — شرق محطة صوال
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setDeliveryType("delivery")}
                    className={`flex flex-col items-start gap-1 rounded-xl border p-3 text-right transition-all cursor-pointer ${
                      deliveryType === "delivery"
                        ? "border-[#C88A4B] bg-[#FAF6F2] ring-2 ring-[#C88A4B]/20"
                        : "border-[#E9DED2] bg-white"
                    }`}
                  >
                    <Truck className="h-4 w-4 text-[#C88A4B]" />
                    <span className="text-xs font-extrabold text-[#2C1810]">
                      توصيل داخل ذمار
                    </span>
                    <span className="text-[11px] font-bold text-[#8C6A54]">
                      رسوم التوصيل {formatYER(settings.delivery_fee)}
                    </span>
                  </button>
                </div>

                {deliveryType === "delivery" && (
                  <div>
                    <label
                      htmlFor="delivery_address"
                      className="mb-1 block text-xs font-bold text-[#5C4030]"
                    >
                      العنوان التفصيلي في ذمار{" "}
                      <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <MapPin className="pointer-events-none absolute top-3 right-3.5 h-4 w-4 text-[#9A7E6A]" />
                      <textarea
                        id="delivery_address"
                        rows={2}
                        required
                        value={deliveryAddress}
                        onChange={(e) => setDeliveryAddress(e.target.value)}
                        placeholder="مثال: شارع صنعاء، جوار جامعة ذمار، عمارة..."
                        className="w-full rounded-xl border border-[#E6D8C9] bg-[#FAF6F2]/50 py-2.5 pr-10 pl-3 text-sm text-[#2C1810] placeholder:text-[#A88E7B] focus:border-[#C88A4B] focus:bg-white focus:outline-none focus:ring-3 focus:ring-[#C88A4B]/15"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* طرق الدفع وحسابات التحويل */}
              <div className="space-y-3 rounded-2xl border border-[#EFE5DA] bg-white p-4">
                <div className="flex items-center gap-2">
                  <CreditCard className="h-4 w-4 text-[#C88A4B]" />
                  <h3 className="text-xs font-extrabold text-[#2C1810]">
                    طريقة الدفع
                  </h3>
                </div>

                <div className="grid gap-2">
                  {paymentMethods.map((method) => {
                    const isSelected = activePaymentMethod?.id === method.id;
                    return (
                      <button
                        key={method.id}
                        type="button"
                        onClick={() => setSelectedPaymentId(method.id)}
                        className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-right transition-all cursor-pointer ${
                          isSelected
                            ? "border-[#C88A4B] bg-[#FAF6F2] ring-2 ring-[#C88A4B]/20"
                            : "border-[#E9DED2] bg-white hover:bg-[#FAF6F2]/50"
                        }`}
                      >
                        <div>
                          <div className="text-xs font-extrabold text-[#2C1810]">
                            {method.provider_name}
                          </div>
                          <div className="text-[11px] text-[#7D5E4C]">
                            {method.account_name}
                          </div>
                        </div>
                        <span
                          className={`flex h-5 w-5 items-center justify-center rounded-full border ${
                            isSelected
                              ? "border-[#2C1810] bg-[#2C1810] text-[#C88A4B]"
                              : "border-[#D8C9B8]"
                          }`}
                        >
                          {isSelected && <Check className="h-3 w-3" strokeWidth={3} />}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* تفاصيل الحساب المختار وزر نسخ الرقم بضغطة زر */}
                {activePaymentMethod && (
                  <div className="rounded-2xl border border-[#E6D6C3] bg-[#FAF6F2] p-3.5">
                    <p className="text-xs leading-6 text-[#5C4030]">
                      {activePaymentMethod.instructions}
                    </p>

                    {activePaymentMethod.account_number && (
                      <div className="mt-3 flex items-center justify-between gap-2 rounded-xl border border-[#E6D6C3] bg-white px-3 py-2.5">
                        <div className="min-w-0">
                          <span className="block text-[10px] font-semibold text-[#8C6A54]">
                            رقم الحساب / المحفظة ({activePaymentMethod.account_name})
                          </span>
                          <span
                            dir="ltr"
                            className="inline-block font-mono text-sm font-extrabold tracking-wider text-[#2C1810]"
                          >
                            {activePaymentMethod.account_number}
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleCopyAccount(activePaymentMethod)}
                          className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-extrabold transition-all cursor-pointer ${
                            copiedId === activePaymentMethod.id
                              ? "bg-emerald-600 text-white"
                              : "bg-[#2C1810] text-white hover:bg-[#43261A]"
                          }`}
                        >
                          {copiedId === activePaymentMethod.id ? (
                            <>
                              <Check className="h-3.5 w-3.5" />
                              <span>تم النسخ</span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-3.5 w-3.5 text-[#C88A4B]" />
                              <span>نسخ الرقم</span>
                            </>
                          )}
                        </button>
                      </div>
                    )}

                    {/* حقل رقم الحوالة / الإشعار (اختياري) */}
                    {activePaymentMethod.account_number && (
                      <div className="mt-3">
                        <label
                          htmlFor="payment_reference"
                          className="mb-1 block text-xs font-bold text-[#5C4030]"
                        >
                          رقم الحوالة / الإشعار{" "}
                          <span className="font-normal text-[#8C6A54]">
                            (اختياري)
                          </span>
                        </label>
                        <input
                          id="payment_reference"
                          type="text"
                          value={paymentReference}
                          onChange={(e) => setPaymentReference(e.target.value)}
                          placeholder="أدخل رقم العملية أو الإشعار لتسريع التأكيد"
                          className="w-full rounded-xl border border-[#E6D8C9] bg-white px-3 py-2 text-sm text-[#2C1810] placeholder:text-[#A88E7B] focus:border-[#C88A4B] focus:outline-none focus:ring-3 focus:ring-[#C88A4B]/15"
                        />
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* ملاحظات إضافية */}
              <div className="rounded-2xl border border-[#EFE5DA] bg-white p-4">
                <label
                  htmlFor="order_notes"
                  className="mb-1.5 block text-xs font-extrabold text-[#2C1810]"
                >
                  ملاحظات على الطلب{" "}
                  <span className="font-normal text-[#8C6A54]">(اختياري)</span>
                </label>
                <textarea
                  id="order_notes"
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="مثال: سكر خفيف، بدون ثلج، شطة جانبية..."
                  className="w-full rounded-xl border border-[#E6D8C9] bg-[#FAF6F2]/50 px-3 py-2 text-sm text-[#2C1810] placeholder:text-[#A88E7B] focus:border-[#C88A4B] focus:bg-white focus:outline-none focus:ring-3 focus:ring-[#C88A4B]/15"
                />
              </div>
            </form>
          )}

          {/* 3. شاشة تأكيد الطلب ورابط واتساب */}
          {step === "success" && completedOrder && (
            <div className="flex flex-col items-center py-6 text-center">
              <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-emerald-100 text-emerald-600 shadow-xs">
                <CheckCircle2 className="h-11 w-11" />
              </div>

              <h3 className="mt-4 text-xl font-extrabold text-[#2C1810]">
                شكراً لك يا {completedOrder.customerName}!
              </h3>

              <p className="mt-1.5 max-w-xs text-xs leading-6 text-[#6F5544]">
                تم تجهيز ملخص طلبك بنجاح. أرسل الملخص عبر واتساب الكافتيريا الآن
                لتأكيد التجهيز الفوري.
              </p>

              <div className="mt-5 w-full rounded-2xl border border-[#EFE5DA] bg-white p-4 text-right shadow-2xs">
                <div className="flex items-center justify-between border-b border-[#F3EBE2] pb-3">
                  <span className="text-xs font-semibold text-[#7D5E4C]">
                    رقم الطلب
                  </span>
                  <span
                    dir="ltr"
                    className="rounded-lg bg-[#FAF6F2] px-2.5 py-1 font-mono text-sm font-extrabold text-[#2C1810]"
                  >
                    {formatOrderCode(completedOrder.orderId)}
                  </span>
                </div>

                <div className="mt-3 space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-[#7D5E4C]">طريقة الاستلام</span>
                    <span className="font-bold text-[#2C1810]">
                      {completedOrder.deliveryType === "delivery"
                        ? "توصيل داخل ذمار"
                        : "استلام من الكافتيريا"}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[#7D5E4C]">طريقة الدفع</span>
                    <span className="font-bold text-[#2C1810]">
                      {completedOrder.paymentMethodName}
                    </span>
                  </div>
                  <div className="flex items-center justify-between border-t border-[#F3EBE2] pt-2.5 text-sm">
                    <span className="font-bold text-[#2C1810]">
                      الإجمالي الكلي
                    </span>
                    <span className="font-extrabold text-[#C88A4B]">
                      {formatYER(completedOrder.totalAmount)}
                    </span>
                  </div>
                </div>

                {completedOrder.savedToSupabase && (
                  <p className="mt-3 rounded-xl bg-emerald-50 px-3 py-2 text-[11px] font-bold text-emerald-700">
                    ✓ تم حفظ الطلب في نظام الكافتيريا بنجاح.
                  </p>
                )}

                {completedOrder.warningMessage && (
                  <p className="mt-3 rounded-xl bg-amber-50 px-3 py-2 text-[11px] font-semibold text-amber-800">
                    {completedOrder.warningMessage}
                  </p>
                )}
              </div>

              <a
                href={completedOrder.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 flex w-full items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-5 py-3.5 text-sm font-extrabold text-white shadow-lg shadow-emerald-600/20 transition-all hover:bg-emerald-500 active:scale-[0.98]"
              >
                <MessageCircle className="h-5 w-5" />
                <span>إرسال ملخص الطلب عبر واتساب</span>
              </a>

              <button
                type="button"
                onClick={handleCloseAndReset}
                className="mt-3 w-full rounded-2xl border border-[#E6D8C9] bg-white px-5 py-3 text-sm font-bold text-[#2C1810] transition-colors hover:bg-[#F3EBE2] cursor-pointer"
              >
                العودة إلى القائمة
              </button>
            </div>
          )}
        </div>

        {/* تذييل السلة (ملخص الأسعار وزر المتابعة / التأكيد) */}
        {step !== "success" && items.length > 0 && (
          <div className="border-t border-[#E9DED2] bg-white px-5 py-4 shadow-[0_-8px_24px_-12px_rgba(44,24,16,0.12)]">
            <div className="space-y-1.5 text-xs">
              <div className="flex items-center justify-between text-[#6F5544]">
                <span>المجموع الفرعي</span>
                <span className="font-bold text-[#2C1810]">
                  {formatYER(subtotal)}
                </span>
              </div>
              <div className="flex items-center justify-between text-[#6F5544]">
                <span>
                  {deliveryType === "delivery"
                    ? "رسوم التوصيل (ذمار)"
                    : "استلام من الكافتيريا (شرق محطة صوال)"}
                </span>
                <span
                  className={`font-bold ${
                    deliveryFee === 0 ? "text-emerald-700" : "text-[#2C1810]"
                  }`}
                >
                  {deliveryFee === 0 ? "مجاناً" : formatYER(deliveryFee)}
                </span>
              </div>
              <div className="flex items-center justify-between border-t border-[#F3EBE2] pt-2 text-base font-extrabold text-[#2C1810]">
                <span>الإجمالي النهائي</span>
                <span className="text-[#C88A4B]">{formatYER(grandTotal)}</span>
              </div>
            </div>

            {step === "cart" ? (
              <button
                type="button"
                onClick={() => setStep("checkout")}
                disabled={!settings.is_open}
                className="mt-3.5 flex w-full items-center justify-center gap-2 rounded-2xl bg-[#2C1810] px-5 py-3.5 text-sm font-extrabold text-white shadow-md transition-all hover:bg-[#43261A] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
              >
                <span>
                  {settings.is_open
                    ? "متابعة لإتمام الطلب"
                    : "الكافتيريا مغلقة حالياً"}
                </span>
              </button>
            ) : (
              <button
                type="submit"
                form="java-cafe-checkout-form"
                disabled={isSubmitting || !settings.is_open}
                className="mt-3.5 flex w-full items-center justify-center gap-2 rounded-2xl bg-[#C88A4B] px-5 py-3.5 text-sm font-extrabold text-[#2C1810] shadow-md transition-all hover:bg-[#D59A5D] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>جاري تأكيد الطلب...</span>
                  </>
                ) : (
                  <span>تأكيد الطلب الآن ({formatYER(grandTotal)})</span>
                )}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
