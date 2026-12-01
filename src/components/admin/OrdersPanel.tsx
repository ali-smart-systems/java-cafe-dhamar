"use client";

import { useMemo, useState } from "react";
import {
  CheckCircle2,
  ChefHat,
  Clock,
  CreditCard,
  MapPin,
  MessageCircle,
  PackageCheck,
  Phone,
  Receipt,
  Search,
  Store,
  Truck,
  XCircle,
} from "lucide-react";
import {
  buildCustomerOrderWhatsAppUrl,
  formatDateTimeAr,
  formatOrderCode,
  formatYER,
} from "@/lib/format";
import type {
  CafeSettings,
  Order,
  OrderStatus,
  PaymentMethod,
} from "@/types/database";

const STATUS_META: Record<
  OrderStatus,
  {
    label: string;
    badgeClass: string;
    nextStatus?: OrderStatus;
    nextLabel?: string;
  }
> = {
  pending: {
    label: "قيد الانتظار",
    badgeClass: "bg-amber-100 text-amber-900 ring-1 ring-amber-300",
    nextStatus: "preparing",
    nextLabel: "بدء التجهيز",
  },
  preparing: {
    label: "جاري التجهيز",
    badgeClass: "bg-sky-100 text-sky-900 ring-1 ring-sky-300",
    nextStatus: "ready",
    nextLabel: "الطلب جاهز",
  },
  ready: {
    label: "جاهز للاستلام/التوصيل",
    badgeClass: "bg-violet-100 text-violet-900 ring-1 ring-violet-300",
    nextStatus: "completed",
    nextLabel: "تم التسليم (مكتمل)",
  },
  completed: {
    label: "مكتمل",
    badgeClass: "bg-emerald-100 text-emerald-900 ring-1 ring-emerald-300",
  },
  cancelled: {
    label: "ملغي",
    badgeClass: "bg-rose-100 text-rose-900 ring-1 ring-rose-300",
  },
};

const ALL_STATUSES: OrderStatus[] = [
  "pending",
  "preparing",
  "ready",
  "completed",
  "cancelled",
];

interface OrdersPanelProps {
  orders: Order[];
  paymentMethods: PaymentMethod[];
  settings: CafeSettings;
  isRealtimeConnected: boolean;
  onUpdateStatus: (orderId: string, nextStatus: OrderStatus) => Promise<void>;
}

export function OrdersPanel({
  orders,
  paymentMethods,
  settings,
  isRealtimeConnected,
  onUpdateStatus,
}: OrdersPanelProps) {
  const [statusFilter, setStatusFilter] = useState<"all" | OrderStatus>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const paymentNameById = useMemo(
    () => new Map(paymentMethods.map((m) => [m.id, m.provider_name])),
    [paymentMethods],
  );

  const stats = useMemo(() => {
    let pending = 0;
    let preparing = 0;
    let ready = 0;
    let revenue = 0;
    for (const order of orders) {
      if (order.status === "pending") pending++;
      if (order.status === "preparing") preparing++;
      if (order.status === "ready") ready++;
      if (order.status !== "cancelled") {
        revenue += Number(order.total_amount);
      }
    }
    return { pending, preparing, ready, revenue };
  }, [orders]);

  const filteredOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return orders.filter((order) => {
      if (statusFilter !== "all" && order.status !== statusFilter) {
        return false;
      }
      if (!q) return true;
      const code = formatOrderCode(order.id).toLowerCase();
      return (
        order.customer_name.toLowerCase().includes(q) ||
        order.customer_phone.toLowerCase().includes(q) ||
        code.includes(q) ||
        (order.payment_reference?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [orders, statusFilter, searchQuery]);

  async function handleStatusChange(orderId: string, nextStatus: OrderStatus) {
    setUpdatingId(orderId);
    try {
      await onUpdateStatus(orderId, nextStatus);
    } finally {
      setUpdatingId(null);
    }
  }

  return (
    <div className="space-y-5">
      {/* ترويسة القسم وحالة البث المباشر */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-extrabold text-[#2C1810]">
            الطلبات الواردة
          </h2>
          <p className="text-xs text-[#7D5E4C]">
            تابع طلبات الزبائن لحظة بلحظة وحدّث حالتها وتواصل معهم عبر واتساب.
          </p>
        </div>

        <span
          className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-bold ${
            isRealtimeConnected
              ? "bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200"
              : "bg-amber-50 text-amber-800 ring-1 ring-amber-200"
          }`}
        >
          <span
            className={`h-2 w-2 rounded-full ${
              isRealtimeConnected
                ? "bg-emerald-500 animate-pulse"
                : "bg-amber-500"
            }`}
          />
          {isRealtimeConnected ? "تحديث مباشر (Realtime)" : "وضع المعاينة"}
        </span>
      </div>

      {/* بطاقات الإحصائيات السريعة */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-2xl border border-amber-200/80 bg-amber-50/70 p-4">
          <div className="flex items-center justify-between text-amber-800">
            <span className="text-xs font-bold">طلبات جديدة</span>
            <Clock className="h-4 w-4" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-[#2C1810]">
            {stats.pending}
          </p>
        </div>

        <div className="rounded-2xl border border-sky-200/80 bg-sky-50/70 p-4">
          <div className="flex items-center justify-between text-sky-800">
            <span className="text-xs font-bold">جاري التجهيز</span>
            <ChefHat className="h-4 w-4" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-[#2C1810]">
            {stats.preparing}
          </p>
        </div>

        <div className="rounded-2xl border border-violet-200/80 bg-violet-50/70 p-4">
          <div className="flex items-center justify-between text-violet-800">
            <span className="text-xs font-bold">جاهزة للتسليم</span>
            <PackageCheck className="h-4 w-4" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-[#2C1810]">
            {stats.ready}
          </p>
        </div>

        <div className="rounded-2xl border border-[#E9DED2] bg-white p-4">
          <div className="flex items-center justify-between text-[#8C6A54]">
            <span className="text-xs font-bold">إجمالي المبيعات</span>
            <Receipt className="h-4 w-4 text-[#C88A4B]" />
          </div>
          <p className="mt-2 text-xl font-extrabold text-[#2C1810] sm:text-2xl">
            {formatYER(stats.revenue)}
          </p>
        </div>
      </div>

      {/* البحث والفلترة */}
      <div className="flex flex-col gap-3 rounded-2xl border border-[#EFE5DA] bg-white p-3.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 right-3.5 h-4 w-4 -translate-y-1/2 text-[#9A7E6A]" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="بحث باسم الزبون، رقم الجوال، رقم الطلب، أو رقم الحوالة..."
            className="w-full rounded-xl border border-[#E6D8C9] bg-[#FAF6F2]/60 py-2.5 pr-10 pl-3 text-xs text-[#2C1810] placeholder:text-[#9A7E6A] focus:border-[#C88A4B] focus:bg-white focus:outline-none sm:text-sm"
          />
        </div>

        <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-0.5">
          <button
            type="button"
            onClick={() => setStatusFilter("all")}
            className={`shrink-0 rounded-xl px-3 py-2 text-xs font-bold transition-colors cursor-pointer ${
              statusFilter === "all"
                ? "bg-[#2C1810] text-white"
                : "bg-[#FAF6F2] text-[#6F5544] hover:bg-[#F0E6DA]"
            }`}
          >
            الكل ({orders.length})
          </button>

          {ALL_STATUSES.map((status) => {
            const count = orders.filter((o) => o.status === status).length;
            return (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                className={`shrink-0 rounded-xl px-3 py-2 text-xs font-bold transition-colors cursor-pointer ${
                  statusFilter === status
                    ? "bg-[#C88A4B] text-[#2C1810]"
                    : "bg-[#FAF6F2] text-[#6F5544] hover:bg-[#F0E6DA]"
                }`}
              >
                {STATUS_META[status].label} ({count})
              </button>
            );
          })}
        </div>
      </div>

      {/* قائمة الطلبات */}
      {filteredOrders.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-[#DFD1C2] bg-white px-6 py-14 text-center">
          <Receipt className="mx-auto h-10 w-10 text-[#C88A4B]/70" />
          <h3 className="mt-3 text-base font-extrabold text-[#2C1810]">
            لا توجد طلبات في هذا التصنيف حالياً
          </h3>
          <p className="mt-1 text-xs text-[#7D5E4C]">
            سيظهر أي طلب جديد يرسله الزبون هنا تلقائياً.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
          {filteredOrders.map((order) => {
            const meta = STATUS_META[order.status];
            const paymentName = order.payment_method_id
              ? (paymentNameById.get(order.payment_method_id) ?? "غير محدد")
              : "كاش";
            const waUrl = buildCustomerOrderWhatsAppUrl({
              customerPhone: order.customer_phone,
              customerName: order.customer_name,
              orderId: order.id,
              cafeName: settings.cafe_name,
              status: order.status,
              deliveryType: order.delivery_type,
              totalAmount: order.total_amount,
            });
            const isBusy = updatingId === order.id;

            return (
              <article
                key={order.id}
                className={`flex flex-col justify-between rounded-3xl border bg-white p-4 shadow-xs transition-all sm:p-5 ${
                  order.status === "pending"
                    ? "border-amber-300 ring-2 ring-amber-200/50"
                    : "border-[#EFE5DA]"
                }`}
              >
                <div>
                  {/* ترويسة الطلب */}
                  <div className="flex flex-wrap items-start justify-between gap-2 border-b border-[#F4ECE3] pb-3.5">
                    <div>
                      <div className="flex items-center gap-2">
                        <span
                          dir="ltr"
                          className="rounded-lg bg-[#2C1810] px-2.5 py-1 font-mono text-xs font-extrabold text-[#F2C38B]"
                        >
                          {formatOrderCode(order.id)}
                        </span>
                        <span
                          className={`rounded-full px-2.5 py-1 text-[11px] font-extrabold ${meta.badgeClass}`}
                        >
                          {meta.label}
                        </span>
                      </div>
                      <p className="mt-1.5 text-[11px] font-semibold text-[#8C6A54]">
                        {formatDateTimeAr(order.created_at)}
                      </p>
                    </div>

                    <div className="text-left">
                      <span className="block text-[10px] font-semibold text-[#8C6A54]">
                        الإجمالي
                      </span>
                      <span className="text-lg font-extrabold text-[#2C1810]">
                        {formatYER(order.total_amount)}
                      </span>
                    </div>
                  </div>

                  {/* بيانات الزبون والاستلام */}
                  <div className="mt-3.5 grid gap-2 rounded-2xl bg-[#FAF6F2] p-3 text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-extrabold text-[#2C1810]">
                        {order.customer_name}
                      </span>
                      <a
                        href={`tel:${order.customer_phone}`}
                        dir="ltr"
                        className="inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1 font-mono font-bold text-[#2C1810] ring-1 ring-[#E9DED2] hover:bg-[#F3EBE2]"
                      >
                        <Phone className="h-3 w-3 text-[#C88A4B]" />
                        {order.customer_phone}
                      </a>
                    </div>

                    <div className="flex items-start gap-1.5 text-[#5C4030]">
                      {order.delivery_type === "delivery" ? (
                        <>
                          <Truck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#C88A4B]" />
                          <span>
                            <strong>توصيل داخل ذمار:</strong>{" "}
                            {order.delivery_address || "لم يُذكر عنوان"}
                          </span>
                        </>
                      ) : (
                        <>
                          <Store className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                          <span>
                            <strong>استلام من الكافتيريا</strong> (شرق محطة
                            صوال)
                          </span>
                        </>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2 border-t border-[#ECE1D5] pt-2 text-[#5C4030]">
                      <span className="inline-flex items-center gap-1 font-bold">
                        <CreditCard className="h-3.5 w-3.5 text-[#C88A4B]" />
                        {paymentName}
                      </span>
                      {order.payment_reference && (
                        <span className="rounded-lg bg-emerald-50 px-2 py-0.5 font-mono text-[11px] font-extrabold text-emerald-800 ring-1 ring-emerald-200">
                          رقم الحوالة: {order.payment_reference}
                        </span>
                      )}
                    </div>

                    {order.notes && (
                      <div className="flex items-start gap-1.5 rounded-xl bg-amber-50/90 px-2.5 py-1.5 text-amber-950">
                        <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" />
                        <span>
                          <strong>ملاحظة:</strong> {order.notes}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* الأصناف المطلوبة */}
                  <div className="mt-3.5 space-y-1.5">
                    <p className="text-[11px] font-extrabold text-[#7D5E4C]">
                      الأصناف المطلوبة ({order.items_json.length})
                    </p>
                    <ul className="divide-y divide-[#F4ECE3] rounded-2xl border border-[#F0E6DA] bg-white px-3">
                      {order.items_json.map((item, idx) => (
                        <li
                          key={`${order.id}-${item.menu_item_id}-${idx}`}
                          className="flex items-center justify-between gap-2 py-2 text-xs"
                        >
                          <div className="flex items-center gap-2">
                            <span className="flex h-6 min-w-6 items-center justify-center rounded-lg bg-[#FAF6F2] px-1.5 font-extrabold text-[#2C1810]">
                              {item.quantity}×
                            </span>
                            <span className="font-bold text-[#2C1810]">
                              {item.name}
                            </span>
                          </div>
                          <span className="font-bold text-[#6F5544]">
                            {formatYER(item.subtotal)}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* أزرار تغيير الحالة والتواصل عبر واتساب */}
                <div className="mt-4 space-y-2.5 border-t border-[#F4ECE3] pt-3.5">
                  <div className="flex flex-wrap items-center gap-2">
                    {meta.nextStatus && meta.nextLabel && (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() =>
                          handleStatusChange(order.id, meta.nextStatus!)
                        }
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#2C1810] px-3.5 py-2.5 text-xs font-extrabold text-white transition-all hover:bg-[#43261A] disabled:opacity-50 cursor-pointer"
                      >
                        <CheckCircle2 className="h-4 w-4 text-[#C88A4B]" />
                        <span>{meta.nextLabel}</span>
                      </button>
                    )}

                    <a
                      href={waUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2.5 text-xs font-extrabold text-white transition-colors hover:bg-emerald-500"
                    >
                      <MessageCircle className="h-4 w-4" />
                      <span>واتساب الزبون</span>
                    </a>
                  </div>

                  {/* اختيار مباشر لأي حالة */}
                  <div className="flex flex-wrap items-center justify-between gap-1.5">
                    <div className="flex flex-wrap items-center gap-1">
                      {(
                        [
                          "pending",
                          "preparing",
                          "ready",
                          "completed",
                        ] as OrderStatus[]
                      ).map((st) => (
                        <button
                          key={st}
                          type="button"
                          disabled={isBusy || order.status === st}
                          onClick={() => handleStatusChange(order.id, st)}
                          className={`rounded-lg px-2 py-1 text-[11px] font-bold transition-colors cursor-pointer disabled:cursor-default ${
                            order.status === st
                              ? "bg-[#C88A4B]/25 text-[#2C1810] ring-1 ring-[#C88A4B]"
                              : "bg-[#FAF6F2] text-[#7D5E4C] hover:bg-[#EFE5DA]"
                          }`}
                        >
                          {STATUS_META[st].label}
                        </button>
                      ))}
                    </div>

                    {order.status !== "cancelled" &&
                      order.status !== "completed" && (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() =>
                            handleStatusChange(order.id, "cancelled")
                          }
                          className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-bold text-rose-600 hover:bg-rose-50 cursor-pointer"
                        >
                          <XCircle className="h-3.5 w-3.5" />
                          <span>إلغاء</span>
                        </button>
                      )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
