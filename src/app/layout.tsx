import type { Metadata, Viewport } from "next";
import { Cairo } from "next/font/google";
import "./globals.css";

const cairo = Cairo({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-cairo",
  display: "swap",
});

export const metadata: Metadata = {
  title: "كافتيريا جافا كافي | ذمار - شرق محطة صوال",
  description:
    "اطلب أشهى أنواع القهوة المختصة، المشروبات الساخنة، العصائر الطازجة، البرجر، الحلويات والمعجنات من كافتيريا جافا كافي في ذمار - شرق محطة صوال. استلام فوري أو توصيل داخل ذمار.",
  keywords: [
    "كافتيريا جافا كافي",
    "جافا كافي ذمار",
    "Java Cafe Dhamar",
    "شرق محطة صوال",
    "قهوة مختصة ذمار",
    "توصيل طلبات ذمار",
  ],
};

export const viewport: Viewport = {
  themeColor: "#2C1810",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ar" dir="rtl" className={`${cairo.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-[#FAF6F2] text-[#2C1810] font-sans selection:bg-[#C88A4B]/25 selection:text-[#2C1810]">
        {children}
      </body>
    </html>
  );
}
