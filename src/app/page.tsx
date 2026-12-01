import { Suspense } from "react";
import { Coffee } from "lucide-react";
import { StorefrontClient } from "@/components/StorefrontClient";
import { getStorefrontData } from "@/lib/supabase";

async function StorefrontLoader() {
  const data = await getStorefrontData();
  return <StorefrontClient initialData={data} />;
}

function StorefrontSkeleton() {
  return (
    <div className="min-h-screen bg-[#FAF6F2]">
      <div className="h-16 border-b border-[#E9DED2] bg-white/80" />
      <div className="bg-[#2C1810] py-16">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-center px-4 text-center text-white">
          <div className="flex h-14 w-14 animate-pulse items-center justify-center rounded-2xl bg-[#C88A4B]/20 text-[#C88A4B]">
            <Coffee className="h-7 w-7" />
          </div>
          <p className="mt-4 text-lg font-extrabold">
            جاري تحميل قائمة كافتيريا جافا كافي...
          </p>
          <p className="mt-1 text-xs text-[#DECBB9]">ذمار - شرق محطة صوال</p>
        </div>
      </div>
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-4 px-4 py-8 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, index) => (
          <div
            key={index}
            className="h-72 animate-pulse rounded-3xl border border-[#EFE5DA] bg-white"
          />
        ))}
      </div>
    </div>
  );
}

export default function HomePage() {
  return (
    <Suspense fallback={<StorefrontSkeleton />}>
      <StorefrontLoader />
    </Suspense>
  );
}
