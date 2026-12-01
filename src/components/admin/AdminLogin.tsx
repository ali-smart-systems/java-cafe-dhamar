"use client";

import { useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  Coffee,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
} from "lucide-react";
import {
  ADMIN_DEMO_PASSCODE,
  DEMO_SESSION_KEY,
  signInAdminWithSupabase,
} from "@/lib/admin";
import { isSupabaseConfigured } from "@/lib/supabase";

interface AdminLoginProps {
  onSuccess: (email: string) => void;
}

export function AdminLogin({ onSuccess }: AdminLoginProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passcode, setPasscode] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setIsLoading(true);

    if (isSupabaseConfigured) {
      const result = await signInAdminWithSupabase(email, password);
      setIsLoading(false);
      if (!result.ok) {
        setError(result.error ?? "تعذر تسجيل الدخول.");
        return;
      }
      onSuccess(result.email ?? email.trim());
      return;
    }

    // وضع المعاينة المحلي (قبل ربط متغيرات Supabase)
    if (passcode.trim() !== ADMIN_DEMO_PASSCODE) {
      setIsLoading(false);
      setError("كلمة مرور الإدارة غير صحيحة.");
      return;
    }

    window.sessionStorage.setItem(DEMO_SESSION_KEY, "1");
    setIsLoading(false);
    onSuccess("admin@javacafe-dhamar.local");
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#FAF6F2] px-4 py-10">
      <div className="w-full max-w-md">
        <Link
          href="/"
          className="mb-5 inline-flex items-center gap-1.5 text-xs font-bold text-[#6F5544] transition-colors hover:text-[#2C1810]"
        >
          <ArrowRight className="h-4 w-4" />
          <span>العودة إلى واجهة المتجر</span>
        </Link>

        <div className="overflow-hidden rounded-3xl border border-[#E9DED2] bg-white shadow-xl shadow-[#2C1810]/8">
          {/* ترويسة داكنة أنيقة */}
          <div className="bg-[#2C1810] px-6 py-7 text-center text-white">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#C88A4B]/20 text-[#E6B37C] ring-1 ring-[#C88A4B]/40">
              <Coffee className="h-7 w-7" />
            </div>
            <h1 className="mt-3.5 text-xl font-extrabold">
              لوحة تحكم كافتيريا جافا كافي
            </h1>
            <p className="mt-1 text-xs text-[#DECBB9]">
              ذمار - شرق محطة صوال • بوابة إدارة المتجر والطلبات
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4 p-6">
            {!isSupabaseConfigured && (
              <div className="rounded-2xl border border-amber-200 bg-amber-50/90 p-3.5 text-xs leading-6 text-amber-900">
                <p className="font-extrabold">وضع المعاينة المحلي مفعّل</p>
                <p className="mt-0.5 text-amber-800">
                  لم يتم ربط مفاتيح Supabase في{" "}
                  <code className="rounded bg-amber-100 px-1 font-mono">
                    .env.local
                  </code>{" "}
                  بعد. لتجربة لوحة التحكم الآن استخدم رمز الدخول:{" "}
                  <code className="rounded bg-amber-200/80 px-1.5 py-0.5 font-mono font-extrabold">
                    {ADMIN_DEMO_PASSCODE}
                  </code>
                </p>
              </div>
            )}

            {error && (
              <div className="flex items-start gap-2 rounded-2xl border border-rose-200 bg-rose-50 p-3 text-xs font-bold text-rose-700">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {isSupabaseConfigured ? (
              <>
                <div>
                  <label
                    htmlFor="admin-email"
                    className="mb-1.5 block text-xs font-bold text-[#4A2F21]"
                  >
                    البريد الإلكتروني للمسؤول
                  </label>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute top-1/2 right-3.5 h-4 w-4 -translate-y-1/2 text-[#9A7E6A]" />
                    <input
                      id="admin-email"
                      type="email"
                      dir="ltr"
                      required
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="owner@javacafe.com"
                      className="w-full rounded-xl border border-[#E6D8C9] bg-[#FAF6F2]/60 py-3 pr-10 pl-3 text-right text-sm text-[#2C1810] placeholder:text-[#A88E7B] focus:border-[#C88A4B] focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#C88A4B]/15"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="admin-password"
                    className="mb-1.5 block text-xs font-bold text-[#4A2F21]"
                  >
                    كلمة المرور
                  </label>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute top-1/2 right-3.5 h-4 w-4 -translate-y-1/2 text-[#9A7E6A]" />
                    <input
                      id="admin-password"
                      type={showPassword ? "text" : "password"}
                      dir="ltr"
                      required
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full rounded-xl border border-[#E6D8C9] bg-[#FAF6F2]/60 py-3 pr-10 pl-10 text-right text-sm text-[#2C1810] placeholder:text-[#A88E7B] focus:border-[#C88A4B] focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#C88A4B]/15"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={
                        showPassword ? "إخفاء كلمة المرور" : "إظهار كلمة المرور"
                      }
                      className="absolute top-1/2 left-3 -translate-y-1/2 text-[#8C6A54] hover:text-[#2C1810] cursor-pointer"
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <div>
                <label
                  htmlFor="admin-passcode"
                  className="mb-1.5 block text-xs font-bold text-[#4A2F21]"
                >
                  كلمة مرور الإدارة
                </label>
                <div className="relative">
                  <KeyRound className="pointer-events-none absolute top-1/2 right-3.5 h-4 w-4 -translate-y-1/2 text-[#9A7E6A]" />
                  <input
                    id="admin-passcode"
                    type={showPassword ? "text" : "password"}
                    dir="ltr"
                    required
                    value={passcode}
                    onChange={(e) => setPasscode(e.target.value)}
                    placeholder="أدخل رمز الدخول"
                    className="w-full rounded-xl border border-[#E6D8C9] bg-[#FAF6F2]/60 py-3 pr-10 pl-10 text-right text-sm text-[#2C1810] placeholder:text-[#A88E7B] focus:border-[#C88A4B] focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#C88A4B]/15"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={
                      showPassword ? "إخفاء كلمة المرور" : "إظهار كلمة المرور"
                    }
                    className="absolute top-1/2 left-3 -translate-y-1/2 text-[#8C6A54] hover:text-[#2C1810] cursor-pointer"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#2C1810] px-5 py-3.5 text-sm font-extrabold text-white shadow-md transition-all hover:bg-[#43261A] active:scale-[0.98] disabled:opacity-60 cursor-pointer"
            >
              {isLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin text-[#C88A4B]" />
                  <span>جاري التحقق...</span>
                </>
              ) : (
                <>
                  <ShieldCheck className="h-4 w-4 text-[#C88A4B]" />
                  <span>دخول إلى لوحة التحكم</span>
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
