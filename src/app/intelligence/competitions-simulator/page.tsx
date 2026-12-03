"use client";

import React from "react";
import Link from "next/link";
import {
  Timer,
  BarChart3,
  ClipboardCheck,
  ShieldCheck,
  ArrowLeft,
  ArrowRight,
  Clock,
  Archive,
} from "lucide-react";
import { IntelligenceSectionLayout } from "@/components/intelligence/IntelligenceSectionLayout";
import { useApp } from "@/context/AppContext";

interface AgeBandArena {
  id: string;
  bandAr: string;
  bandEn: string;
  gradesAr: string;
  gradesEn: string;
  formatAr: string;
  formatEn: string;
  statusAr: string;
  statusEn: string;
}

const AGE_BAND_ARENAS: AgeBandArena[] = [
  {
    id: "band-1",
    bandAr: "الفئة الأولى — التأسيس",
    bandEn: "Category 1 — Early Juniors",
    gradesAr: "الصفان الأول والثاني الابتدائي",
    gradesEn: "Grades 1 & 2",
    formatAr: "أسئلة بصرية متدرجة بتوقيت مرن يناسب صغار السن",
    formatEn: "Visual progressive items with child-friendly pacing",
    statusAr: "قيد التجهيز",
    statusEn: "In Preparation",
  },
  {
    id: "band-2",
    bandAr: "الفئة الثانية — البراعم",
    bandEn: "Category 2 — Juniors",
    gradesAr: "الصفان الثالث والرابع الابتدائي",
    gradesEn: "Grades 3 & 4",
    formatAr: "محاكاة متكاملة بأسئلة متفاوتة الصعوبة ومؤقت اختبار",
    formatEn: "Balanced multi-tier exam simulation with countdown timer",
    statusAr: "قيد التجهيز",
    statusEn: "In Preparation",
  },
  {
    id: "band-3",
    bandAr: "الفئة الثالثة — المتقدمون",
    bandEn: "Category 3 — Upper Primary",
    gradesAr: "الصفان الخامس والسادس الابتدائي",
    gradesEn: "Grades 5 & 6",
    formatAr: "نماذج تنافسية مع مراجعة الأسئلة وتحليل الأداء بعد التسليم",
    formatEn: "Competitive timed sets with question review & score breakdown",
    statusAr: "قيد التجهيز",
    statusEn: "In Preparation",
  },
  {
    id: "band-4",
    bandAr: "الفئة الرابعة — الناشئة",
    bandEn: "Category 4 — Middle School",
    gradesAr: "المرحلة المتوسطة",
    gradesEn: "Middle School",
    formatAr: "محاكاة مسابقات فكرية ورياضية بمستوى استدلالي متقدم",
    formatEn: "Higher-order timed reasoning & math olympiad simulations",
    statusAr: "قيد التجهيز",
    statusEn: "In Preparation",
  },
];

export default function CompetitionsSimulatorPage() {
  const { language, playFx } = useApp();
  const isEn = language === "en";
  const DirArrow = isEn ? ArrowRight : ArrowLeft;

  return (
    <IntelligenceSectionLayout slug="competitions-simulator">
      {/* Simulator Experience Guarantees */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="clay-card-sm p-5 space-y-2.5">
          <div className="w-11 h-11 rounded-2xl bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 flex items-center justify-center">
            <Timer className="w-5 h-5" />
          </div>
          <h2 className="text-base font-black text-[#1E1B3A] dark:text-white">
            {isEn ? "Realistic Timed Mode" : "توقيت اختبار واقعي"}
          </h2>
          <p className="text-xs text-[#554E82] dark:text-[#CFC9F5] leading-relaxed">
            {isEn
              ? "Calm, clear time tracking that builds exam composure without distracting clutter."
              : "مؤقت منظم يدرّب الطالب على إدارة الوقت بهدوء وثقة داخل أجواء المسابقة."}
          </p>
        </div>

        <div className="clay-card-sm p-5 space-y-2.5">
          <div className="w-11 h-11 rounded-2xl bg-brand-100 dark:bg-brand-900/60 text-brand-700 dark:text-brand-300 flex items-center justify-center">
            <ClipboardCheck className="w-5 h-5" />
          </div>
          <h2 className="text-base font-black text-[#1E1B3A] dark:text-white">
            {isEn ? "Review Before Submit" : "مراجعة منظمة للأسئلة"}
          </h2>
          <p className="text-xs text-[#554E82] dark:text-[#CFC9F5] leading-relaxed">
            {isEn
              ? "Navigate smoothly between questions and mark items to double-check before finishing."
              : "تنقل سلس بين الأسئلة مع إمكانية تعليم السؤال والعودة إليه قبل تسليم الورقة."}
          </p>
        </div>

        <div className="clay-card-sm p-5 space-y-2.5">
          <div className="w-11 h-11 rounded-2xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 flex items-center justify-center">
            <BarChart3 className="w-5 h-5" />
          </div>
          <h2 className="text-base font-black text-[#1E1B3A] dark:text-white">
            {isEn ? "Post-Exam Analytics" : "تقرير وتحليل بعد التسليم"}
          </h2>
          <p className="text-xs text-[#554E82] dark:text-[#CFC9F5] leading-relaxed">
            {isEn
              ? "Immediate review of strengths, timing insights, and step-by-step explanations after submission."
              : "عرض فوري للنتيجة ونقاط القوة والمهارات التي تحتاج تعزيزاً مع شرح الحلول."}
          </p>
        </div>
      </section>

      {/* Age-Band Simulation Arenas */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <h2 className="text-xl sm:text-2xl font-black text-[#1E1B3A] dark:text-white">
              {isEn
                ? "Competition Categories by Age Band"
                : "ساحات المحاكاة حسب الفئات العمرية"}
            </h2>
            <p className="text-xs sm:text-sm text-[#554E82] dark:text-[#CFC9F5] mt-1">
              {isEn
                ? "Each category will host balanced competition sets tailored to its grade level."
                : "تُجهَّز نماذج المحاكاة التفاعلية بدقة لكل فئة عمرية لتعكس مستوى المسابقات الحقيقية."}
            </p>
          </div>
          <span className="clay-pill px-3.5 py-1.5 text-xs font-extrabold text-amber-800 dark:text-amber-200 self-start sm:self-auto">
            {isEn ? "4 Age Categories" : "4 فئات عمرية"}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {AGE_BAND_ARENAS.map((arena) => (
            <div
              key={arena.id}
              className="rounded-[24px] p-5 sm:p-6 bg-gradient-to-br from-[#FFFDF7] via-white to-[#FFF4DF] dark:from-[#292118] dark:via-[#1C1836] dark:to-[#241E2D] border border-amber-200/80 dark:border-amber-700/40 shadow-sm flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span className="text-xs font-black text-amber-700 dark:text-amber-300">
                    {isEn ? arena.bandEn : arena.bandAr}
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-100/90 dark:bg-amber-950/70 text-amber-900 dark:text-amber-200 text-[11px] font-black">
                    <Clock className="w-3 h-3" />
                    {isEn ? arena.statusEn : arena.statusAr}
                  </span>
                </div>

                <h3 className="text-base sm:text-lg font-black text-[#1E1B3A] dark:text-white">
                  {isEn ? arena.gradesEn : arena.gradesAr}
                </h3>

                <p className="text-xs sm:text-sm text-[#554E82] dark:text-[#CFC9F5] leading-relaxed">
                  {isEn ? arena.formatEn : arena.formatAr}
                </p>
              </div>

              <div className="pt-2.5 border-t border-amber-200/60 dark:border-white/10 flex items-center gap-2 text-[11px] font-bold text-[#746B9A] dark:text-[#B4AEDB]">
                <ShieldCheck className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                <span>
                  {isEn
                    ? "Verified competition sets will be unlocked once quality assurance is complete."
                    : "ستُفعّل نماذج هذه الفئة فور اكتمال بنائها ومراجعتها رياضياً وتعليمياً."}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Continuity Bridge to Existing Legacy Timed Quiz Bank */}
      <section className="clay-card p-5 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border border-brand-200/80 dark:border-brand-700/40">
        <div className="flex items-start gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-brand-100 dark:bg-brand-900/60 text-brand-700 dark:text-brand-200 flex items-center justify-center shrink-0">
            <Archive className="w-5 h-5" />
          </div>
          <div className="space-y-1">
            <h3 className="text-sm sm:text-base font-black text-[#1E1B3A] dark:text-white">
              {isEn
                ? "Classic Timed Practice Bank Remains Available"
                : "بنك الاختبار الزمني السابق ما زال متاحاً للتجربة"}
            </h3>
            <p className="text-xs text-[#554E82] dark:text-[#CFC9F5] leading-relaxed max-w-2xl">
              {isEn
                ? "While the redesigned multi-category simulator is being built, you can continue using the original timed practice bank without any interruption."
                : "حرصاً على عدم فقدان أي محتوى سابق أثناء بناء المحاكي الجديد، يمكنك متابعة استخدام بنك التدريب الزمني السابق متى شئت."}
            </p>
          </div>
        </div>

        <Link
          href="/intelligence/quiz"
          onClick={() => playFx("pop")}
          className="clay-btn-amber px-5 py-2.5 text-xs sm:text-sm inline-flex items-center gap-2 shrink-0"
        >
          <span>
            {isEn ? "Open Classic Quiz" : "فتح بنك الاختبار السابق"}
          </span>
          <DirArrow className="w-4 h-4" />
        </Link>
      </section>
    </IntelligenceSectionLayout>
  );
}
