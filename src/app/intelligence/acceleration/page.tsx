"use client";

import React from "react";
import {
  Rocket,
  Gauge,
  Compass,
  Award,
  Clock,
  CheckCircle2,
  Layers,
} from "lucide-react";
import { IntelligenceSectionLayout } from "@/components/intelligence/IntelligenceSectionLayout";
import { useApp } from "@/context/AppContext";

interface RoadmapStage {
  step: number;
  titleAr: string;
  titleEn: string;
  descAr: string;
  descEn: string;
  outcomeAr: string;
  outcomeEn: string;
  icon: React.ReactNode;
  accent: string;
}

const ACCELERATION_STAGES: RoadmapStage[] = [
  {
    step: 1,
    titleAr: "تقييم الجاهزية الأولية",
    titleEn: "Initial Readiness Check",
    descAr:
      "فحص منهجي لمستوى الطالب في مهارات التفكير التحليلي وسرعة الاستيعاب قبل بدء خطة التسريع.",
    descEn:
      "A clear baseline check measuring analytical fluency and conceptual maturity before starting acceleration prep.",
    outcomeAr: "صورة واضحة لنقاط القوة والمهارات المطلوب تعزيزها",
    outcomeEn: "Clear map of strengths and target focus areas",
    icon: <Gauge className="w-5 h-5" />,
    accent: "bg-sky-600 text-white",
  },
  {
    step: 2,
    titleAr: "بناء المهارات المتقدمة",
    titleEn: "Accelerated Skill Building",
    descAr:
      "تدريبات منظمة تعزز الربط المنهجي وتوسّع أفق الطالب للتعامل بثقة مع مسائل المستوى الأعلى.",
    descEn:
      "Structured practice expanding cross-grade reasoning and multi-step analytical fluency.",
    outcomeAr: "تدرج متوازن يبني الثقة دون ضغط عشوائي",
    outcomeEn: "Balanced progression building deep confidence",
    icon: <Compass className="w-5 h-5" />,
    accent: "bg-brand-600 text-white",
  },
  {
    step: 3,
    titleAr: "محاكاة اختبار التسريع",
    titleEn: "Acceleration Exam Simulation",
    descAr:
      "اختبارات تقييمية متكاملة تقيس ثبات الأداء ودقة الحل وإدارة الوقت قبل التقديم للاختبار الرسمي.",
    descEn:
      "Full readiness simulations validating accuracy, composure, and pacing ahead of official exams.",
    outcomeAr: "استعداد عملي موثق قبل يوم الاختبار",
    outcomeEn: "Practical readiness ahead of exam day",
    icon: <Award className="w-5 h-5" />,
    accent: "bg-emerald-600 text-white",
  },
];

const FOCUS_DIMENSIONS = [
  {
    id: "dim-1",
    titleAr: "الاستدلال الرياضي والمنطقي السريع",
    titleEn: "Rapid Mathematical & Logical Deduction",
    descAr:
      "تجاوز الحلول النمطية إلى استيعاب العلاقات العميقة وحل المسائل متعددة الخطوات بدقة.",
    descEn:
      "Moving beyond rote steps toward deep structural insight and accurate multi-step deduction.",
  },
  {
    id: "dim-2",
    titleAr: "الاستيعاب والتحليل القرائي والبصري",
    titleEn: "Analytical Comprehension & Visual Insight",
    descAr:
      "استخراج المعطيات الأساسية بسرعة من المسائل الكلامية والأشكال والرسوم التوضيحية.",
    descEn:
      "Quickly identifying key facts from structured word problems and visual diagrams.",
  },
  {
    id: "dim-3",
    titleAr: "إدارة الوقت والثبات الذهني",
    titleEn: "Exam Pacing & Mental Composure",
    descAr:
      "التدرب على توزيع الوقت بذكاء والحفاظ على التركيز العالي طوال جلسة الاختبار.",
    descEn:
      "Practicing smart time allocation and calm focus throughout full assessment sessions.",
  },
];

export default function AccelerationPage() {
  const { language } = useApp();
  const isEn = language === "en";

  return (
    <IntelligenceSectionLayout slug="acceleration">
      {/* 3-Stage Acceleration Roadmap */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <h2 className="text-xl sm:text-2xl font-black text-[#1E1B3A] dark:text-white">
              {isEn
                ? "Three-Stage Acceleration Readiness Plan"
                : "خارطة الإعداد لاختبارات التسريع الدراسي"}
            </h2>
            <p className="text-xs sm:text-sm text-[#554E82] dark:text-[#CFC9F5] mt-1">
              {isEn
                ? "A disciplined pathway designed to prepare high-potential students step by step."
                : "مسار منظم يراعي نضج الطالب العقلي ويبني جاهزيته بثبات دون تشتت."}
            </p>
          </div>
          <span className="clay-pill px-3.5 py-1.5 text-xs font-extrabold text-sky-800 dark:text-sky-200 inline-flex items-center gap-1.5 self-start sm:self-auto">
            <Clock className="w-3.5 h-3.5" />
            <span>
              {isEn ? "Content In Preparation" : "قيد الإعداد المنهجي"}
            </span>
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {ACCELERATION_STAGES.map((stage) => (
            <div
              key={stage.step}
              className="rounded-[26px] border border-sky-200/80 dark:border-sky-700/40 bg-gradient-to-br from-[#F4FAFF] via-white to-[#E5F4FF] dark:from-[#12263F] dark:via-[#1A1A36] dark:to-[#10223A] p-6 flex flex-col justify-between gap-4 shadow-sm"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div
                    className={`w-11 h-11 rounded-2xl ${stage.accent} flex items-center justify-center shadow-md`}
                  >
                    {stage.icon}
                  </div>
                  <span className="px-3 py-1 rounded-full bg-white/85 dark:bg-white/10 text-xs font-black text-sky-800 dark:text-sky-200">
                    {isEn ? `Stage ${stage.step}` : `المرحلة ${stage.step}`}
                  </span>
                </div>

                <h3 className="text-base sm:text-lg font-black text-[#1E1B3A] dark:text-white">
                  {isEn ? stage.titleEn : stage.titleAr}
                </h3>

                <p className="text-xs sm:text-sm text-[#4A4375] dark:text-[#D5D0F6] leading-relaxed">
                  {isEn ? stage.descEn : stage.descAr}
                </p>
              </div>

              <div className="pt-3 border-t border-sky-200/70 dark:border-white/10 flex items-start gap-2 text-xs font-bold text-sky-900 dark:text-sky-200">
                <CheckCircle2 className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0 mt-0.5" />
                <span>{isEn ? stage.outcomeEn : stage.outcomeAr}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Core Readiness Dimensions */}
      <section className="clay-card p-6 sm:p-7 space-y-5">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-sky-100 dark:bg-sky-950/70 text-sky-700 dark:text-sky-300 flex items-center justify-center shrink-0">
            <Layers className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg sm:text-xl font-black text-[#1E1B3A] dark:text-white">
              {isEn
                ? "Core Capabilities Targeted for Acceleration"
                : "القدرات الأساسية التي يبنيها برنامج التسريع"}
            </h2>
            <p className="text-xs text-[#554E82] dark:text-[#CFC9F5]">
              {isEn
                ? "Extensible modules ready to host grade-specific acceleration packs."
                : "وحدات منظمة جاهزة لاحتضان حقائب التسريع لكل صف مستهدف عند اعتمادها."}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {FOCUS_DIMENSIONS.map((dim) => (
            <div
              key={dim.id}
              className="rounded-2xl bg-white/80 dark:bg-white/5 border border-sky-200/70 dark:border-white/10 p-4 sm:p-5 space-y-2"
            >
              <h3 className="text-sm sm:text-base font-black text-[#1E1B3A] dark:text-white">
                {isEn ? dim.titleEn : dim.titleAr}
              </h3>
              <p className="text-xs text-[#554E82] dark:text-[#CFC9F5] leading-relaxed">
                {isEn ? dim.descEn : dim.descAr}
              </p>
            </div>
          ))}
        </div>

        <div className="rounded-2xl bg-sky-50/90 dark:bg-sky-950/40 border border-sky-200/80 dark:border-sky-800/50 p-4 flex items-start gap-3">
          <Rocket className="w-5 h-5 text-sky-600 dark:text-sky-300 shrink-0 mt-0.5" />
          <p className="text-xs sm:text-sm text-sky-950 dark:text-sky-100 leading-relaxed">
            {isEn
              ? "This section's layout and structure are ready. Specialized acceleration benchmarks and guided exercises will be published here once finalized and reviewed."
              : "البنية التنظيمية لقسم التسريع الدراسي جاهزة للتوسع؛ وسيتم نشر حقائب التدريب ونماذج قياس الجاهزية فور إعدادها ومراجعتها علمياً دون عرض أي أسئلة عشوائية."}
          </p>
        </div>
      </section>
    </IntelligenceSectionLayout>
  );
}
