import type { Metadata } from "next";
import { AdminDashboard } from "@/components/admin/AdminDashboard";

export const metadata: Metadata = {
  title: "لوحة التحكم | كافتيريا جافا كافي - ذمار",
  description:
    "إدارة الأقسام، الأكلات والمشروبات، حسابات الدفع، الطلبات الواردة، وإعدادات كافتيريا جافا كافي.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminPage() {
  return <AdminDashboard />;
}
