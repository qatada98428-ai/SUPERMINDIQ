"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Lock,
  LogIn,
  UserPlus,
  Sparkles,
  Loader2,
  Construction,
  X,
  Trophy,
  FileText,
  ArrowLeft,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { checkModuleAccess, isLocalAdminAutoEnabled, ProgramModuleId } from "@/lib/module-access";

const ADMIN_EMAIL = "qatada98@gmail.com";

/**
 * Only account-bound routes require signing in.
 * All browsing, learning, abacus, flash anzan, games (duel/tug/teams/balloon),
 * intelligence, kangaroo, math secrets, and competitions are freely browsable without login.
 */
const LOGIN_REQUIRED_PREFIXES = [
  "/dashboard",
  "/trainer",
  "/admin",
  "/mental-arithmetic/worksheets",
];

/**
 * Incomplete modules locked for non-admin users (including Rubik's Cube).
 */
const INCOMPLETE_MODULE_PREFIXES: Array<{ prefix: string; moduleId: ProgramModuleId; label: string }> = [
  { prefix: "/rubiks-cube", moduleId: "rubiks-cube", label: "قسم مكعب روبيك" },
  { prefix: "/brain-games", moduleId: "brain-games", label: "قسم ألعاب العقل" },
  { prefix: "/kids-coding", moduleId: "kids-coding", label: "قسم برمجة الأطفال" },
];

function requiresLoginForPath(pathname: string): boolean {
  const clean = pathname.replace(/\/+$/, "") || "/";
  return LOGIN_REQUIRED_PREFIXES.some(
    (p) => clean === p || clean.startsWith(`${p}/`)
  );
}

function getIncompleteModuleForPath(pathname: string) {
  const clean = pathname.replace(/\/+$/, "") || "/";
  return INCOMPLETE_MODULE_PREFIXES.find(
    (m) => clean === m.prefix || clean.startsWith(`${m.prefix}/`)
  );
}

export default function PlatformAccessGate({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname() || "/";
  const router = useRouter();
  const {
    user,
    profile,
    role,
    isLoading: authLoading,
  } = useAuth();

  // Gentle non-blocking registration nudge every 10 solved questions for guests
  const [nudgeData, setNudgeData] = useState<{ totalSolved: number; milestone: number } | null>(null);

  const isAdmin = useMemo(() => {
    const emailLower = (user?.email || profile?.email || "").toLowerCase();
    return (
      role === "admin" ||
      profile?.role === "admin" ||
      emailLower === ADMIN_EMAIL ||
      isLocalAdminAutoEnabled()
    );
  }, [role, profile?.role, profile?.email, user?.email]);

  const needsLogin = requiresLoginForPath(pathname);
  const incompleteModule = getIncompleteModuleForPath(pathname);

  useEffect(() => {
    if (user) {
      setNudgeData(null);
      return;
    }

    const onGuestNudge = (event: Event) => {
      const custom = event as CustomEvent<{ totalSolved?: number; milestone?: number }>;
      const totalSolved = custom.detail?.totalSolved ?? 10;
      const milestone = custom.detail?.milestone ?? totalSolved;
      setNudgeData({ totalSolved, milestone });
    };

    window.addEventListener("supermind:guest-nudge", onGuestNudge);
    return () => window.removeEventListener("supermind:guest-nudge", onGuestNudge);
  }, [user]);

  const navigateWithReturn = (target: "/login" | "/register") => {
    if (typeof window !== "undefined") {
      try {
        sessionStorage.setItem(
          "supermind_post_login_redirect",
          `${window.location.pathname}${window.location.search}`
        );
      } catch {}
    }
    setNudgeData(null);
    router.push(target);
  };

  // 1. Lock incomplete modules (e.g. Rubik's Cube, Brain Games, Kids Coding) for everyone except Admin
  if (incompleteModule) {
    const access = checkModuleAccess(
      incompleteModule.moduleId,
      isAdmin ? "admin" : role,
      user?.email || profile?.email
    );
    if (!access.isAccessible) {
      return (
        <div dir="rtl" className="max-w-2xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
          <div className="clay-card p-6 sm:p-10 text-center space-y-5 border-2 border-slate-200 dark:border-slate-700">
            <div className="w-16 h-16 mx-auto rounded-2xl bg-amber-100 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center">
              <Construction className="w-8 h-8" />
            </div>
            <div className="space-y-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 text-xs font-black">
                قريباً في التحديث القادم 🔒
              </span>
              <h1 className="text-2xl font-black text-slate-900 dark:text-white">
                {incompleteModule.label} قيد التطوير حالياً
              </h1>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed max-w-md mx-auto">
                نعمل حالياً على استكمال هذا القسم بأعلى جودة تدريبية وتفاعلية، وسيُفتح تلقائياً لجميع الطلاب فور اكتماله.
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <Link
                href="/mental-arithmetic"
                className="px-5 py-2.5 rounded-2xl bg-brand-600 hover:bg-brand-700 text-white text-sm font-black shadow-md transition-all"
              >
                استكشف الأقسام المتاحة الآن
              </Link>
              <Link
                href="/"
                className="px-5 py-2.5 rounded-2xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-sm font-bold transition-all"
              >
                العودة للرئيسية
              </Link>
            </div>
          </div>
        </div>
      );
    }
  }

  // 2. For account-bound routes only (Dashboard, Trainer, Admin, Worksheets): require login
  if (needsLogin) {
    if (authLoading) {
      return (
        <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3 p-6">
          <Loader2 className="w-8 h-8 animate-spin text-brand-600" />
          <p className="text-sm font-black text-slate-600 dark:text-slate-300">
            جاري التحقق من الحساب...
          </p>
        </div>
      );
    }

    if (!user && !isAdmin) {
      const isWorksheetsRoute = pathname.startsWith("/mental-arithmetic/worksheets");
      return (
        <div dir="rtl" className="max-w-2xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
          <div className="rounded-[2rem] bg-white dark:bg-slate-900 border-2 border-brand-400/50 shadow-2xl overflow-hidden">
            <div className="p-6 sm:p-8 bg-gradient-to-br from-brand-700 via-indigo-700 to-purple-800 text-white space-y-3">
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/15 text-xs font-black">
                {isWorksheetsRoute ? <FileText className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
                <span>{isWorksheetsRoute ? "مجاني بحسابك — 100 سؤال يومياً" : "يتطلب تسجيل الدخول"}</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-black leading-snug">
                {isWorksheetsRoute
                  ? "سجّل دخولك لاستخدام مولّد أوراق الاختبارات"
                  : "سجّل دخولك للوصول إلى لوحة حسابك"}
              </h1>
              <p className="text-sm text-indigo-100 leading-relaxed max-w-xl">
                {isWorksheetsRoute
                  ? "مولّد أوراق التدريب والاختبارات متاح مجاناً للطلاب والمدربين بحد 100 سؤال يومياً لحفظ جودة الخوادم. سجّل دخولك الآن للبدء فوراً."
                  : "يمكنك تصفح المنصة والتدريب بحرية دون تسجيل، لكن هذه الصفحة خاصة بحسابك الشخصي لحفظ تقدمك ونتائجك."}
              </p>
            </div>

            <div className="p-6 sm:p-8 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => navigateWithReturn("/register")}
                  className="w-full py-3.5 px-5 rounded-2xl bg-brand-600 hover:bg-brand-700 text-white font-black text-sm shadow-lg shadow-brand-500/25 transition-all flex items-center justify-center gap-2"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>إنشاء حساب مجاني الآن</span>
                </button>

                <button
                  type="button"
                  onClick={() => navigateWithReturn("/login")}
                  className="w-full py-3.5 px-5 rounded-2xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-900 dark:text-white font-black text-sm transition-all flex items-center justify-center gap-2"
                >
                  <LogIn className="w-4 h-4 text-brand-600 dark:text-brand-400" />
                  <span>لدي حساب — تسجيل الدخول</span>
                </button>
              </div>

              <div className="text-center pt-1">
                <Link
                  href="/mental-arithmetic"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-brand-600 transition-colors"
                >
                  <span>العودة للتدريب المجاني بدون تسجيل</span>
                  <ArrowLeft className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      );
    }
  }

  // 3. Open browsing & training — render children + optional gentle guest signup nudge every 10 questions
  return (
    <>
      {children}

      {!user && nudgeData && (
        <div
          dir="rtl"
          role="dialog"
          aria-live="polite"
          className="no-print fixed bottom-4 left-4 right-4 sm:left-auto sm:right-6 sm:max-w-md z-50 animate-in slide-in-from-bottom-5 fade-in duration-300"
        >
          <div className="rounded-3xl bg-white dark:bg-slate-900 border-2 border-brand-400/70 shadow-2xl shadow-brand-900/20 p-4 sm:p-5 space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-brand-500 to-indigo-600 text-white flex items-center justify-center shrink-0 shadow-md">
                  <Trophy className="w-5 h-5" />
                </div>
                <div className="space-y-1">
                  <div className="inline-flex items-center gap-1 text-[11px] font-black text-amber-600 dark:text-amber-400">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>إنجاز رائع • {nudgeData.totalSolved} أسئلة محلولة!</span>
                  </div>
                  <h3 className="text-sm font-black text-slate-900 dark:text-white leading-snug">
                    سجّل حسابك مجاناً لحفظ نقاطك وتقدمك
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    بإنشاء حساب مجاني ستحتفظ بسجل إنجازاتك وتفتح مولّد أوراق الاختبارات (100 سؤال يومياً) ومبارزات الأونلاين.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setNudgeData(null)}
                aria-label="إغلاق"
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => navigateWithReturn("/register")}
                className="flex-1 py-2.5 px-4 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-black shadow-md shadow-brand-500/25 transition-all flex items-center justify-center gap-1.5"
              >
                <UserPlus className="w-3.5 h-3.5" />
                <span>سجّل مجاناً الآن</span>
              </button>
              <button
                type="button"
                onClick={() => setNudgeData(null)}
                className="py-2.5 px-3.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold transition-colors"
              >
                متابعة بدون تسجيل
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
