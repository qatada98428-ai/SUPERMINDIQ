"use client";

import React from "react";
import Link from "next/link";
import {
  TrendingUp,
  Award,
  History,
  Compass,
  ArrowLeft,
  ArrowRight,
  UserCheck,
  ShieldCheck,
} from "lucide-react";
import { IntelligenceSectionLayout } from "@/components/intelligence/IntelligenceSectionLayout";
import { useApp } from "@/context/AppContext";
import { useAuth } from "@/context/AuthContext";

export default function MyJourneyPage() {
  const { language, playFx } = useApp();
  const { profile, user } = useAuth();
  const isEn = language === "en";
  const DirArrow = isEn ? ArrowRight : ArrowLeft;

  const displayName =
    profile?.name ||
    (user?.user_metadata?.full_name as string | undefined) ||
    null;

  return (
    <IntelligenceSectionLayout slug="my-journey">
      {/* Authentic Personal Greeting Banner */}
      <section className="clay-card p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-brand-600 to-purple-600 text-white flex items-center justify-center shrink-0 shadow-md">
            <UserCheck className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <h2 className="text-base sm:text-lg font-black text-[#1E1B3A] dark:text-white">
              {displayName
                ? isEn
                  ? `Welcome, ${displayName}`
                  : `أهلاً بك يا ${displayName}`
                : isEn
                  ? "Your Personal Growth Workspace"
                  : "مساحتك الشخصية لمتابعة التطور"}
            </h2>
            <p className="text-xs sm:text-sm text-[#554E82] dark:text-[#CFC9F5] leading-relaxed">
              {isEn
                ? "This dashboard only records genuine sessions, verified exam attempts, and earned milestones — never synthetic numbers."
                : "تعرض هذه المساحة تقدمك الفعلي فقط بعد خوض الدروس والتدريبات والاختبارات المعتمدة، دون أي نسب أو نقاط وهمية."}
            </p>
          </div>
        </div>

        <span className="clay-pill px-3.5 py-2 text-xs font-black text-brand-700 dark:text-brand-200 inline-flex items-center gap-1.5 self-start sm:self-auto shrink-0">
          <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          <span>{isEn ? "Real Activity Only" : "بيانات حقيقية فقط"}</span>
        </span>
      </section>

      {/* 4 Extensible Progress Panels — Honest Empty States */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Panel 1: Cognitive Skills Snapshot */}
        <div className="clay-card-sm p-6 space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-brand-100 dark:bg-brand-900/60 text-brand-700 dark:text-brand-200 flex items-center justify-center">
              <TrendingUp className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-black text-[#1E1B3A] dark:text-white">
                {isEn ? "Cognitive Skills Progress" : "ملخص المهارات العقلية"}
              </h3>
              <p className="text-[11px] text-[#6E6899] dark:text-[#B4AEDB]">
                {isEn
                  ? "Numerical, Visual, Spatial & Logical Growth"
                  : "التفكير العددي والبصري والمكاني والمنطقي"}
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-dashed border-brand-300/80 dark:border-brand-700/50 bg-white/60 dark:bg-white/5 p-5 text-center space-y-1.5">
            <p className="text-xs sm:text-sm font-black text-[#1E1B3A] dark:text-white">
              {isEn
                ? "No skill measurements recorded yet"
                : "لا توجد قياسات مهارية مسجلة بعد"}
            </p>
            <p className="text-xs text-[#554E82] dark:text-[#CFC9F5] leading-relaxed">
              {isEn
                ? "Your personal skill map will build automatically as you complete lessons and exercises."
                : "ستُبنى خريطة مهاراتك تلقائياً فور إتمامك أولى جلسات التدريب في المنظومة الجديدة."}
            </p>
          </div>
        </div>

        {/* Panel 2: Practice & Exam History */}
        <div className="clay-card-sm p-6 space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 flex items-center justify-center">
              <History className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-black text-[#1E1B3A] dark:text-white">
                {isEn
                  ? "Training & Competition Log"
                  : "سجل التدريبات والاختبارات"}
              </h3>
              <p className="text-[11px] text-[#6E6899] dark:text-[#B4AEDB]">
                {isEn
                  ? "Recent sessions, accuracy & review links"
                  : "الجلسات المكتملة والنتائج الموثقة"}
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-dashed border-amber-300/80 dark:border-amber-700/50 bg-white/60 dark:bg-white/5 p-5 text-center space-y-1.5">
            <p className="text-xs sm:text-sm font-black text-[#1E1B3A] dark:text-white">
              {isEn
                ? "No completed sessions yet"
                : "لا توجد جلسات تدريب أو محاكاة مكتملة بعد"}
            </p>
            <p className="text-xs text-[#554E82] dark:text-[#CFC9F5] leading-relaxed">
              {isEn
                ? "Every completed practice session or timed simulation will be archived here for review."
                : "سيُحفظ هنا سجل كل تدريب أو اختبار محاكاة تنهيه لتتمكن من مراجعة تطورك بسهولة."}
            </p>
          </div>
        </div>

        {/* Panel 3: Earned Badges & Milestones */}
        <div className="clay-card-sm p-6 space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 flex items-center justify-center">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-black text-[#1E1B3A] dark:text-white">
                {isEn ? "Milestones & Badges" : "الأوسمة والإنجازات"}
              </h3>
              <p className="text-[11px] text-[#6E6899] dark:text-[#B4AEDB]">
                {isEn
                  ? "Earned through steady learning and mastery"
                  : "تُمنح تقديراً للاستمرارية والإتقان الحقيقي"}
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-dashed border-emerald-300/80 dark:border-emerald-700/50 bg-white/60 dark:bg-white/5 p-5 text-center space-y-1.5">
            <p className="text-xs sm:text-sm font-black text-[#1E1B3A] dark:text-white">
              {isEn
                ? "Your trophy shelf is waiting for your first milestone"
                : "خزانة إنجازاتك بانتظار أول وسام حقيقي"}
            </p>
            <p className="text-xs text-[#554E82] dark:text-[#CFC9F5] leading-relaxed">
              {isEn
                ? "Badges unlock naturally when you reach real learning goals and challenge completions."
                : "تُفتح الأوسمة والشهادات التشجيعية تلقائياً عند تحقيقك إنجازات فعلية في المسارات."}
            </p>
          </div>
        </div>

        {/* Panel 4: Next Learning Step */}
        <div className="clay-card-sm p-6 flex flex-col justify-between gap-4 bg-gradient-to-br from-[#FAF8FF] via-white to-[#FFF7ED] dark:from-[#231C48] dark:via-[#1B1838] dark:to-[#2B2030]">
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-purple-100 dark:bg-purple-950/60 text-purple-700 dark:text-purple-200 flex items-center justify-center">
                <Compass className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-black text-[#1E1B3A] dark:text-white">
                  {isEn ? "Start Exploring the Ecosystem" : "ابدأ استكشاف المنظومة"}
                </h3>
                <p className="text-[11px] text-[#6E6899] dark:text-[#B4AEDB]">
                  {isEn
                    ? "Jump right into the core learning pathways"
                    : "انتقل مباشرة إلى الأقسام التعليمية الأساسية"}
                </p>
              </div>
            </div>

            <p className="text-xs sm:text-sm text-[#554E82] dark:text-[#CFC9F5] leading-relaxed">
              {isEn
                ? "Explore the Cognitive Abilities pathway or visit the Competition Simulator to see how the upcoming ecosystem is organized."
                : "تصفّح برنامج تنمية القدرات العقلية أو ساحة محاكي المسابقات للتعرف على البنية التعليمية المتدرجة."}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              href="/intelligence/cognitive-abilities"
              onClick={() => playFx("pop")}
              className="clay-btn-purple px-4 py-2.5 text-xs inline-flex items-center gap-2"
            >
              <span>
                {isEn ? "Cognitive Abilities" : "تنمية القدرات العقلية"}
              </span>
              <DirArrow className="w-3.5 h-3.5" />
            </Link>

            <Link
              href="/intelligence/competitions-simulator"
              onClick={() => playFx("pop")}
              className="clay-pill px-4 py-2.5 text-xs font-black text-[#1E1B3A] dark:text-white inline-flex items-center gap-2"
            >
              <span>
                {isEn ? "Competition Simulator" : "محاكي المسابقات"}
              </span>
              <DirArrow className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </section>
    </IntelligenceSectionLayout>
  );
}
