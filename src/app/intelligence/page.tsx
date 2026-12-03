"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Clock, CheckCircle2, GraduationCap, ArrowLeft, Sparkles, FlaskConical } from "lucide-react";
import { INTELLIGENCE_BRANCHES } from "@/lib/kangaroo-data";
import ClayIcon from "@/components/design-system/ClayIcon";
import { ClayActionCircle } from "@/components/design-system/ClayMotion";
import { useApp } from "@/context/AppContext";
import ModuleLockedGate from "@/components/common/ModuleLockedGate";

export default function IntelligencePage() {
  const { playFx } = useApp();
  const [isLocalHost, setIsLocalHost] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const h = window.location.hostname.toLowerCase();
    setIsLocalHost(h === "localhost" || h === "127.0.0.1" || h === "::1");
  }, []);

  return (
    <ModuleLockedGate moduleId="intelligence" moduleNameAr="أسئلة وتحديات الذكاء" moduleIcon="🧩">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-10">
      {/* Soft 3D Lavender Hero Banner */}
      <div className="clay-banner-lavender relative overflow-hidden text-white p-7 sm:p-11">
        <div className="absolute -top-12 -right-12 w-72 h-72 bg-white/15 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
          <div className="max-w-3xl space-y-4 text-right">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/20 border border-white/30 text-amber-200 text-xs sm:text-sm font-extrabold">
              <ClayIcon name="trophy" tone="none" size="xs" />
              <span>بإشراف وتدريب الأستاذ قتادة كريم — مدرب حساب ذهني معتمد وأستاذ رياضيات</span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-white leading-tight flex flex-wrap items-center gap-3">
              <span>بنك أسئلة الذكاء والتفكير المنطقي</span>
              <span className="text-xs font-black px-3 py-1 rounded-full bg-amber-300 text-[#1E1B3A]">
                تجريبي
              </span>
            </h1>

            <p className="text-white/90 text-sm sm:text-base leading-relaxed">
              تمارين واختبارات تفاعلية حية لتنمية مهارات التفكير المنطقي، حل المشكلات، والبديهة الرياضية، مقسمة إلى فروع متدرجة حسب الصفوف المدرسية مع توضيح خطوات الحل خطوة بخطوة.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link
                href="/intelligence/quiz"
                onClick={() => playFx("pop")}
                className="clay-btn-amber px-7 py-3.5 font-black text-sm sm:text-base inline-flex items-center gap-2.5"
              >
                <ClayIcon name="sparkles" tone="none" size="xs" />
                <span>بدء تدريب الذكاء الشامل</span>
                <ArrowLeft className="w-4 h-4" />
              </Link>

              {isLocalHost && (
                <Link
                  href="/intelligence/challenge-l1/dev-preview"
                  onClick={() => playFx("pop")}
                  className="px-6 py-3.5 rounded-2xl bg-white/95 text-[#261E58] hover:bg-white font-black text-sm sm:text-base inline-flex items-center gap-2.5 shadow-lg border-2 border-amber-300 transition-transform hover:-translate-y-0.5 active:scale-95"
                >
                  <FlaskConical className="w-4 h-4 text-brand-600" />
                  <span>المستوى الأول الجديد — نسخة تجريبية</span>
                  <ArrowLeft className="w-4 h-4 text-brand-600" />
                </Link>
              )}
            </div>
          </div>

          <div className="hidden lg:flex items-center gap-4 shrink-0">
            <ClayIcon name="brain" tone="pink" size="xl" className="scale-125" />
            <ClayIcon name="shapes" tone="mint" size="xl" className="translate-y-4" />
          </div>
        </div>
      </div>

      {/* Temporary Local-Only Entry Card for SUPER MIND CHALLENGE L1 (Batch 2 NUM) */}
      {isLocalHost && (
        <div className="clay-card p-6 sm:p-7 bg-gradient-to-l from-[#FFF8E6] via-white to-[#F2EEFF] dark:from-[#261E3A] dark:via-[#1C1A3A] dark:to-[#221B4D] border-2 border-amber-400/80 dark:border-amber-500/50 shadow-xl">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-3 text-right">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400 text-slate-950 text-xs font-black shadow-xs">
                  <FlaskConical className="w-3.5 h-3.5" />
                  <span>مدخل معاينة محلي مؤقت</span>
                </span>
                <span className="px-3 py-1 rounded-full bg-brand-100 dark:bg-brand-900/60 text-brand-800 dark:text-brand-200 text-xs font-black">
                  SUPER MIND CHALLENGE • الصف 1 و 2 ابتدائي
                </span>
                <span className="px-2.5 py-1 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 text-xs font-black">
                  الدفعة 2 — محور التفكير العددي (NUM)
                </span>
              </div>

              <div>
                <h2 className="text-xl sm:text-2xl font-black text-[#1E1B3A] dark:text-white flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-amber-500 shrink-0" />
                  <span>المستوى الأول الجديد — نسخة تجريبية</span>
                </h2>
                <p className="text-xs sm:text-sm text-[#5E5985] dark:text-[#C5BFEE] mt-1 leading-relaxed max-w-3xl">
                  جرّب الآن القوالب الرياضية الخمسة الجديدة بالرسومات التفاعلية الديناميكية (الميزان، سلال الفواكه، السيارات، الروبوتات، والخراف والعصافير) مع 15 سيناريو متجدداً و3 مستويات صعوبة وتلميحات متدرجة وشرح خطوة بخطوة، دون المساس بالبنك القديم.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                {[
                  "L1-NUM-01 مقارنة الأعداد",
                  "L1-NUM-02 المجهول بالميزان",
                  "L1-NUM-03 المجموع والفرق",
                  "L1-NUM-04 التوزيع والباقي",
                  "L1-NUM-05 مجموعتان",
                ].map((label) => (
                  <span
                    key={label}
                    className="px-2.5 py-1 rounded-xl bg-white dark:bg-[#242146] border border-[#E3DEF9] dark:border-[#393372] text-[11px] font-extrabold text-[#3F3A66] dark:text-[#E2DFF7]"
                  >
                    {label}
                  </span>
                ))}
              </div>
            </div>

            <div className="shrink-0">
              <Link
                href="/intelligence/challenge-l1/dev-preview"
                onClick={() => playFx("pop")}
                className="clay-btn-purple px-6 py-4 font-black text-sm sm:text-base inline-flex items-center justify-center gap-2.5 w-full lg:w-auto shadow-lg"
              >
                <Sparkles className="w-4 h-4 text-amber-300" />
                <span>دخول المستوى الأول الجديد — نسخة تجريبية</span>
                <ArrowLeft className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Grade Level Branches */}
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <ClayIcon name="shapes" tone="sky" size="md" />
            <div>
              <span className="text-xs font-extrabold text-brand-600 dark:text-brand-300 block">
                المستويات والفروع المدرسية
              </span>
              <h2 className="text-2xl sm:text-3xl font-black text-[#1E1B3A] dark:text-white">
                اختر المرحلة الدراسية لبدء تدريب الذكاء
              </h2>
            </div>
          </div>
          <span className="clay-pill px-4 py-1.5 text-xs text-[#5E5985] dark:text-[#BEB9E2] font-bold">
            كل فرع مصمم بمسائل ملائمة لقدرات الفئة العمرية
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {INTELLIGENCE_BRANCHES.map((branch, idx) => (
            <div
              key={branch.id}
              className="clay-card p-6 sm:p-7 flex flex-col justify-between group space-y-5 hover:-translate-y-1"
            >
              <div className="space-y-4 text-right">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <ClayIcon
                      name={idx % 2 === 0 ? "brain" : "shapes"}
                      tone={idx % 2 === 0 ? "lavender" : "mint"}
                      size="md"
                    />
                    <span className="clay-pill px-3.5 py-1 text-brand-700 dark:text-brand-200 text-xs font-extrabold flex items-center gap-1.5">
                      <GraduationCap className="w-3.5 h-3.5" />
                      <span>{branch.gradesText}</span>
                    </span>
                  </div>
                  <span className="clay-pill px-3 py-1 text-xs text-[#56517A] dark:text-[#D5D0F2] font-black flex items-center gap-1 font-mono">
                    <Clock className="w-3.5 h-3.5 text-amber-500" />
                    {branch.durationMinutes} دقيقة
                  </span>
                </div>

                <div>
                  <h3 className="text-xl sm:text-2xl font-black text-[#1E1B3A] dark:text-white group-hover:text-brand-600 transition-colors">
                    {branch.title}
                  </h3>
                  <p className="text-xs text-brand-600 dark:text-brand-300 font-bold mt-1">
                    {branch.subtitle}
                  </p>
                </div>

                <p className="text-[#5E5985] dark:text-[#BEB9E2] text-xs sm:text-sm leading-relaxed">
                  {branch.description}
                </p>

                <div className="pt-3 border-t border-[#EEEBFA] dark:border-[#2E2B57] space-y-2">
                  <span className="text-[11px] font-bold text-[#6E6A94] dark:text-[#A19CC7] block">
                    المهارات والمحاور المستهدفة:
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {branch.sampleTopics.map((topic, i) => (
                      <span
                        key={i}
                        className="px-2.5 py-1 rounded-xl bg-[#F5F3FE] dark:bg-[#242146] border border-[#E6E1FB] dark:border-[#363268] text-[#3F3A66] dark:text-[#E2DFF7] text-[11px] font-bold flex items-center gap-1"
                      >
                        <CheckCircle2 className="w-3 h-3 text-emerald-500" />
                        <span>{topic}</span>
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-[#EEEBFA] dark:border-[#2E2B57]">
                <Link
                  href={`/intelligence/quiz?level=${branch.gradeCode}`}
                  onClick={() => playFx("pop")}
                  className="clay-btn-purple w-full py-3 px-5 font-extrabold text-xs sm:text-sm flex items-center justify-between"
                >
                  <span className="flex items-center gap-2">
                    <ClayIcon name="sparkles" tone="none" size="xs" />
                    <span>بدء أسئلة {branch.gradesText}</span>
                  </span>
                  <ClayActionCircle variant="play" size="sm" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  </ModuleLockedGate>
  );
}
