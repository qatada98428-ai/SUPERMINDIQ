"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Crown,
  Lock,
  CheckCircle2,
  MessageCircle,
  LogIn,
  ArrowRight,
  Sparkles,
  Loader2,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { getSupabaseClient } from "@/lib/supabase/client";
import { getWhatsAppLink } from "@/lib/constants";
import {
  ExtendedUserProfile,
  SUBSCRIPTION_PLANS,
  checkFeatureAccess,
  evaluateSubscription,
  getExtendedProfile,
  syncExtendedProfileFromSupabase,
} from "@/lib/platform-store";

interface PaidToolGateProps {
  feature: "worksheets" | "competition_timer" | "competition";
  toolTitle: string;
  toolSubtitle: string;
  nextPath: string;
  children: React.ReactNode;
}

const ADMIN_EMAIL = "qatada98@gmail.com";

export default function PaidToolGate({
  feature,
  toolTitle,
  toolSubtitle,
  nextPath,
  children,
}: PaidToolGateProps) {
  const {
    user,
    profile,
    extendedProfile: authExtProfile,
    role: authRole,
    isSubscribed: authIsSubscribed,
    isVerifiedTrainer: authIsVerifiedTrainer,
    isLoading: authLoading,
  } = useAuth();

  const [liveExtProfile, setLiveExtProfile] = useState<ExtendedUserProfile | null>(null);
  const [serverTrainerAllowed, setServerTrainerAllowed] = useState<boolean>(false);
  const [checkingCloud, setCheckingCloud] = useState<boolean>(false);

  useEffect(() => {
    let active = true;
    const uid = user?.id;

    if (!uid) {
      setLiveExtProfile(null);
      setServerTrainerAllowed(false);
      setCheckingCloud(false);
      return;
    }

    const local = getExtendedProfile(uid, {
      email: user.email || profile?.email,
      name: profile?.name,
      role: (profile?.role as "student" | "trainer" | "admin") || "student",
    });
    setLiveExtProfile(local);

    const alreadyAllowedLocally =
      authIsSubscribed ||
      authIsVerifiedTrainer ||
      authRole === "admin" ||
      authRole === "trainer" ||
      profile?.role === "admin" ||
      profile?.role === "trainer" ||
      local.isVerifiedTrainer === true ||
      user.email?.toLowerCase() === ADMIN_EMAIL ||
      evaluateSubscription(local.subscription).isActive;

    if (!alreadyAllowedLocally) {
      setCheckingCloud(true);
      const checkEntitlements = async () => {
        try {
          const [fresh] = await Promise.all([
            syncExtendedProfileFromSupabase(uid),
            (async () => {
              const supabase = getSupabaseClient();
              if (!supabase) return;
              const { data: sData } = await supabase.auth.getSession();
              const token = sData?.session?.access_token;
              if (!token) return;
              const resp = await fetch("/api/auth/entitlements", {
                headers: { Authorization: `Bearer ${token}` },
                cache: "no-store",
              });
              if (resp.ok) {
                const ent = (await resp.json()) as {
                  isVerifiedTrainer?: boolean;
                  isSubscribed?: boolean;
                  role?: string;
                };
                if (
                  active &&
                  (ent.isVerifiedTrainer ||
                    ent.isSubscribed ||
                    ent.role === "trainer" ||
                    ent.role === "admin")
                ) {
                  setServerTrainerAllowed(true);
                }
              }
            })(),
          ]);
          if (active && fresh) {
            setLiveExtProfile(fresh);
          }
        } finally {
          if (active) setCheckingCloud(false);
        }
      };
      void checkEntitlements();
    }

    const onProfileUpdated = () => {
      if (!active) return;
      setLiveExtProfile(getExtendedProfile(uid));
    };
    window.addEventListener("supermind:profile-updated", onProfileUpdated);
    return () => {
      active = false;
      window.removeEventListener("supermind:profile-updated", onProfileUpdated);
    };
  }, [
    user?.id,
    user?.email,
    profile?.email,
    profile?.name,
    profile?.role,
    authIsSubscribed,
    authIsVerifiedTrainer,
    authRole,
  ]);

  const extProf = liveExtProfile || authExtProfile || (user?.id ? getExtendedProfile(user.id) : null);
  const resolvedRole =
    user?.email?.toLowerCase() === ADMIN_EMAIL ||
    authRole === "admin" ||
    profile?.role === "admin"
      ? "admin"
      : authIsVerifiedTrainer ||
        serverTrainerAllowed ||
        authRole === "trainer" ||
        profile?.role === "trainer" ||
        extProf?.role === "trainer" ||
        extProf?.isVerifiedTrainer === true
      ? "trainer"
      : "student";

  const subActive =
    authIsSubscribed ||
    authIsVerifiedTrainer ||
    serverTrainerAllowed ||
    Boolean(extProf && evaluateSubscription(extProf.subscription).isActive);

  const decision = checkFeatureAccess({
    role: resolvedRole,
    subscriptionStatus: extProf?.subscription?.status,
    subscription: extProf?.subscription,
    isSubscribed: subActive,
    feature,
    userId: user?.id,
  });

  if (decision.allowed) {
    return <>{children}</>;
  }

  if (authLoading || checkingCloud) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3 p-6">
        <Loader2 className="w-8 h-8 animate-spin text-brand-600" />
        <p className="text-sm font-black text-slate-600 dark:text-slate-300">
          جاري التحقق من صلاحية الاشتراك...
        </p>
      </div>
    );
  }

  const waActivateUrl = getWhatsAppLink(
    `مرحباً إدارة منصة العقل الخارق (SUPER MIND)، أرغب بتفعيل الاشتراك لفتح الأدوات الاحترافية (${toolTitle}، محاكي المسابقة، ومؤقت المسابقة).${
      user?.email ? `\nالبريد الإلكتروني: ${user.email}` : ""
    }`
  );

  return (
    <div dir="rtl" className="max-w-4xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
      <div className="rounded-[2rem] bg-white dark:bg-slate-900 border-2 border-amber-400/70 shadow-2xl overflow-hidden">
        {/* Top Premium Header */}
        <div className="p-6 sm:p-8 bg-gradient-to-br from-slate-950 via-indigo-950 to-purple-950 text-white space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400 text-slate-950 text-xs font-black">
              <Crown className="w-3.5 h-3.5" />
              <span>أداة احترافية مخصّصة للمشتركين والمدربين</span>
            </span>
            <Link
              href="/mental-arithmetic"
              className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white/10 hover:bg-white/20 text-xs font-bold text-white transition-colors"
            >
              <ArrowRight className="w-3.5 h-3.5" />
              <span>العودة للأدوات المجانية</span>
            </Link>
          </div>

          <div className="flex items-start gap-3.5 pt-1">
            <div className="w-12 h-12 rounded-2xl bg-amber-400/20 border border-amber-300/40 flex items-center justify-center shrink-0">
              <Lock className="w-6 h-6 text-amber-300" />
            </div>
            <div className="space-y-1">
              <h1 className="text-xl sm:text-2xl font-black">{toolTitle}</h1>
              <p className="text-xs sm:text-sm text-indigo-100/90 leading-relaxed">
                {toolSubtitle}
              </p>
            </div>
          </div>
        </div>

        {/* Body */}
        <div className="p-6 sm:p-8 space-y-6">
          <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/60 flex items-start gap-3">
            <Sparkles className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
            <div className="text-xs sm:text-sm font-bold text-emerald-900 dark:text-emerald-200 leading-relaxed">
              جميع أقسام المنصة وتدريباتها الأخرى (العداد، فلاش أنزان، مولّد أسئلة السماع، تحدي البالونات، تحدي الفرق، أسرار الرياضيات، والقدرات العقلية) <strong className="font-black">مجانية 100% للجميع</strong>؛ ويقتصر الاشتراك على الأدوات الاحترافية الثلاث:
              <span className="block mt-1.5 font-black text-indigo-800 dark:text-indigo-200">
                1. محاكي المسابقة • 2. مولّد أوراق التدريب (PDF / Word / Excel) • 3. مؤقت المسابقة المباشر
              </span>
            </div>
          </div>

          {/* Student Plans Overview */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {SUBSCRIPTION_PLANS.student.map((plan) => (
              <div
                key={plan.id}
                className={`p-3.5 rounded-2xl border text-center space-y-1 ${
                  plan.popular
                    ? "bg-amber-50/80 dark:bg-amber-950/30 border-amber-400 shadow-xs"
                    : "bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700"
                }`}
              >
                <div className="text-xs font-black text-slate-900 dark:text-white">
                  {plan.name}
                </div>
                <div className="text-base font-black text-brand-700 dark:text-brand-300 font-mono">
                  {plan.priceFormatted}
                </div>
                <div className="text-[10px] font-bold text-slate-500">
                  مع المنهج المطبوع: {plan.withCurriculumPriceFormatted}
                </div>
              </div>
            ))}
          </div>

          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs font-bold text-slate-700 dark:text-slate-300">
            <li className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>فتح غير محدود لمحاكي المسابقة (حتى 1000 سؤال)</span>
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>مولّد أوراق التدريب الاحترافية بصيغ PDF وWord وExcel</span>
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>مؤقت المسابقة المباشر وحساب الفائزين والتصدير الرسمي</span>
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>تفعيل فوري من لوحة الإدارة لحسابك على جميع الأجهزة</span>
            </li>
          </ul>

          {/* CTA Buttons */}
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Link
              href="/subscriptions"
              className="flex-1 min-w-[200px] py-3.5 px-5 rounded-2xl bg-gradient-to-r from-amber-400 to-orange-400 hover:from-amber-300 hover:to-orange-300 text-slate-950 font-black text-xs sm:text-sm inline-flex items-center justify-center gap-2 shadow-lg"
            >
              <Crown className="w-4 h-4" />
              <span>عرض باقات الاشتراك والتفعيل</span>
            </Link>

            <a
              href={waActivateUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 min-w-[200px] py-3.5 px-5 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs sm:text-sm inline-flex items-center justify-center gap-2 shadow-lg"
            >
              <MessageCircle className="w-4 h-4" />
              <span>تفعيل الاشتراك عبر واتساب</span>
            </a>

            {!user && (
              <Link
                href={`/login?next=${encodeURIComponent(nextPath)}`}
                className="w-full sm:w-auto py-3.5 px-5 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white font-black text-xs sm:text-sm inline-flex items-center justify-center gap-2"
              >
                <LogIn className="w-4 h-4" />
                <span>لدي اشتراك — تسجيل الدخول</span>
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
