"use client";

import React, { useState } from "react";
import {
  Award,
  Sparkles,
  Target,
  CheckCircle2,
  ClipboardList,
  BookMarked,
  FileCheck2,
  Clock,
  GitBranch,
} from "lucide-react";
import { IntelligenceSectionLayout } from "@/components/intelligence/IntelligenceSectionLayout";
import { useApp } from "@/context/AppContext";

type GiftedTrackKey = "distinguished" | "gifted";

interface TrackSpec {
  key: GiftedTrackKey;
  titleAr: string;
  titleEn: string;
  subtitleAr: string;
  subtitleEn: string;
  missionAr: string;
  missionEn: string;
  accentGradient: string;
  accentBadge: string;
  competenciesAr: string[];
  competenciesEn: string[];
  modules: {
    id: string;
    titleAr: string;
    titleEn: string;
    descAr: string;
    descEn: string;
    icon: "diagnostic" | "guided" | "mock";
  }[];
}

const TRACKS: Record<GiftedTrackKey, TrackSpec> = {
  distinguished: {
    key: "distinguished",
    titleAr: "مسار مدارس المتميزين",
    titleEn: "Distinguished Schools Track",
    subtitleAr: "تأهيل منهجي لاختبارات الذكاء والقبول في مدارس المتميزين",
    subtitleEn:
      "Structured admission preparation for Distinguished Schools IQ & aptitude tests",
    missionAr:
      "يركّز هذا المسار على بناء سرعة البديهة والاستدلال المنطقي والربط اللفظي والعددي والبصري وفق طبيعة اختبارات القبول في مدارس المتميزين.",
    missionEn:
      "Focuses on rapid analytical reasoning, numerical and visual patterns, and disciplined time management aligned with Distinguished Schools admission exams.",
    accentGradient:
      "from-[#F0FDF9] via-white to-[#DFFAF1] dark:from-[#122D2B] dark:via-[#191B36] dark:to-[#102725] border-emerald-300/80 dark:border-emerald-700/50",
    accentBadge:
      "bg-emerald-100 text-emerald-900 dark:bg-emerald-950/70 dark:text-emerald-200",
    competenciesAr: [
      "الأنماط البصرية والمصفوفات المنطقية المتدرجة",
      "الاستنتاج العددي السريع والعلاقات الرياضية",
      "مهارة قراءة السؤال بدقة وتنظيم وقت الاختبار",
    ],
    competenciesEn: [
      "Visual matrices and structured logical sequences",
      "Fast numerical deduction and quantitative relations",
      "Careful prompt analysis and disciplined exam pacing",
    ],
    modules: [
      {
        id: "dist-diag",
        titleAr: "التقييم التشخيصي للمسار",
        titleEn: "Track Diagnostic Assessment",
        descAr:
          "تحديد نقطة البداية الفعلية للطالب ومعرفة المهارات الجاهزة والتي تحتاج تدريباً مكثفاً.",
        descEn:
          "Pinpoints the student's current baseline across key reasoning domains.",
        icon: "diagnostic",
      },
      {
        id: "dist-guided",
        titleAr: "الوحدات التدريبية الموجهة",
        titleEn: "Targeted Training Units",
        descAr:
          "تمارين منظمة تتدرج في الصعوبة وتشرح أسلوب التفكير السليم في كل نوع من الأسئلة.",
        descEn:
          "Graduated drills explaining how to unpack each category of admission question.",
        icon: "guided",
      },
      {
        id: "dist-mock",
        titleAr: "نماذج القبول التجريبية",
        titleEn: "Admission Mock Exams",
        descAr:
          "اختبارات تجريبية محاكية لأجواء اختبار القبول مع تقرير تفصيلي للنتائج.",
        descEn:
          "Timed mock assessments mirroring admission standards with clear feedback.",
        icon: "mock",
      },
    ],
  },
  gifted: {
    key: "gifted",
    titleAr: "مسار مدارس الموهوبين",
    titleEn: "Gifted Schools Track",
    subtitleAr: "تأهيل معمّق للتفكير الإبداعي والاستدلال غير التقليدي",
    subtitleEn:
      "In-depth preparation for Gifted Schools creative deduction & high-ceiling problem solving",
    missionAr:
      "يركّز هذا المسار على المسائل العميقة غير المألوفة والتفكير التحليلي المرن وتكوين الاستراتيجيات الذكية بما يناسب طبيعة اختبارات مدارس الموهوبين.",
    missionEn:
      "Designed for deeper non-routine problems, multi-layered deduction, and flexible insight tailored to Gifted Schools admission standards.",
    accentGradient:
      "from-[#F6F2FF] via-white to-[#EBE3FF] dark:from-[#231C4A] dark:via-[#1B183B] dark:to-[#281E56] border-brand-300/80 dark:border-brand-700/50",
    accentBadge:
      "bg-brand-100 text-brand-900 dark:bg-brand-900/70 dark:text-brand-200",
    competenciesAr: [
      "تحليل المسائل غير التقليدية متعددة الخطوات",
      "الاستنباط الهندسي والمكاني عالي الدقة",
      "ابتكار أكثر من مسار منطقي للوصول للحل الصحيح",
    ],
    competenciesEn: [
      "Unpacking non-routine multi-step reasoning challenges",
      "High-precision spatial and geometric deduction",
      "Flexible strategy generation for unfamiliar problems",
    ],
    modules: [
      {
        id: "gift-diag",
        titleAr: "استكشاف الموهبة والاستعداد",
        titleEn: "Aptitude & Readiness Discovery",
        descAr:
          "قياس عمق التفكير التحليلي وبناء خطة تدريبية تتناسب مع قدرات الطالب العالية.",
        descEn:
          "Measures analytical depth to guide an individualized enrichment pathway.",
        icon: "diagnostic",
      },
      {
        id: "gift-guided",
        titleAr: "مختبر المسائل العميقة",
        titleEn: "Deep Problem-Solving Lab",
        descAr:
          "مسائل تحدٍّ مختارة بعناية تنمّي التفكير الإبداعي والربط بين أكثر من فكرة.",
        descEn:
          "Curated high-ceiling challenges cultivating original logical connections.",
        icon: "guided",
      },
      {
        id: "gift-mock",
        titleAr: "اختبارات المحاكاة التخصصية",
        titleEn: "Specialized Gifted Simulations",
        descAr:
          "جلسات تقييم شاملة تحاكي طبيعة اختبارات الموهوبين وتبرز مؤشرات التطور.",
        descEn:
          "Comprehensive simulation rounds highlighting analytical growth indicators.",
        icon: "mock",
      },
    ],
  },
};

export default function GiftedPrepPage() {
  const { language, playFx } = useApp();
  const isEn = language === "en";
  const [activeTrack, setActiveTrack] =
    useState<GiftedTrackKey>("distinguished");

  const track = TRACKS[activeTrack];

  const renderModuleIcon = (icon: "diagnostic" | "guided" | "mock") => {
    if (icon === "diagnostic") return <ClipboardList className="w-5 h-5" />;
    if (icon === "guided") return <BookMarked className="w-5 h-5" />;
    return <FileCheck2 className="w-5 h-5" />;
  };

  return (
    <IntelligenceSectionLayout slug="gifted-prep">
      {/* Architectural Dual-Track Selector */}
      <section className="clay-card p-5 sm:p-6 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-black text-emerald-700 dark:text-emerald-300">
              <GitBranch className="w-3.5 h-3.5" />
              <span>
                {isEn
                  ? "Modular Dual-Track Architecture"
                  : "بنية مرنة بمسارين منفصلين"}
              </span>
            </div>
            <h2 className="text-lg sm:text-xl font-black text-[#1E1B3A] dark:text-white">
              {isEn
                ? "Choose Your Target Admission Track"
                : "اختر مسار التأهيل الذي ترغب باستعراضه"}
            </h2>
          </div>

          <div
            role="tablist"
            aria-label={isEn ? "Admission Prep Tracks" : "مسارات التأهيل"}
            className="grid grid-cols-2 gap-2 p-1.5 rounded-2xl bg-[#EFEBF9] dark:bg-white/10"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTrack === "distinguished"}
              onClick={() => {
                playFx("click");
                setActiveTrack("distinguished");
              }}
              className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-black transition-all flex items-center justify-center gap-2 ${
                activeTrack === "distinguished"
                  ? "bg-emerald-600 text-white shadow-md"
                  : "text-[#4D4678] dark:text-[#D5CFF8] hover:bg-white/60 dark:hover:bg-white/10"
              }`}
            >
              <Award className="w-4 h-4 shrink-0" />
              <span>{isEn ? "Distinguished" : "مدارس المتميزين"}</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTrack === "gifted"}
              onClick={() => {
                playFx("click");
                setActiveTrack("gifted");
              }}
              className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-black transition-all flex items-center justify-center gap-2 ${
                activeTrack === "gifted"
                  ? "bg-brand-600 text-white shadow-md"
                  : "text-[#4D4678] dark:text-[#D5CFF8] hover:bg-white/60 dark:hover:bg-white/10"
              }`}
            >
              <Sparkles className="w-4 h-4 shrink-0" />
              <span>{isEn ? "Gifted" : "مدارس الموهوبين"}</span>
            </button>
          </div>
        </div>
      </section>

      {/* Active Track Blueprint Panel */}
      <section
        className={`rounded-[28px] border p-6 sm:p-8 bg-gradient-to-br ${track.accentGradient} shadow-sm space-y-6`}
      >
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
          <div className="space-y-2 max-w-3xl">
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black ${track.accentBadge}`}
            >
              <Target className="w-3.5 h-3.5" />
              <span>{isEn ? track.subtitleEn : track.subtitleAr}</span>
            </span>
            <h3 className="text-xl sm:text-2xl font-black text-[#1E1B3A] dark:text-white">
              {isEn ? track.titleEn : track.titleAr}
            </h3>
            <p className="text-xs sm:text-sm text-[#4A4375] dark:text-[#D5D0F6] leading-relaxed">
              {isEn ? track.missionEn : track.missionAr}
            </p>
          </div>

          <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/85 dark:bg-white/10 border border-slate-200/80 dark:border-white/15 text-xs font-black text-[#4B4476] dark:text-[#DCD6FA] self-start shrink-0">
            <Clock className="w-3.5 h-3.5" />
            <span>
              {isEn ? "Content In Preparation" : "قيد الإعداد المنهجي"}
            </span>
          </span>
        </div>

        {/* Core Focus Competencies */}
        <div className="rounded-2xl bg-white/80 dark:bg-white/5 border border-white/80 dark:border-white/10 p-4 sm:p-5 space-y-3">
          <h4 className="text-sm font-black text-[#1E1B3A] dark:text-white">
            {isEn
              ? "Key Skills Developed in This Track"
              : "أبرز المهارات المستهدفة في هذا المسار"}
          </h4>
          <ul className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {(isEn ? track.competenciesEn : track.competenciesAr).map(
              (item) => (
                <li
                  key={item}
                  className="flex items-start gap-2 text-xs sm:text-sm text-[#4A4375] dark:text-[#D5D0F6]"
                >
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              )
            )}
          </ul>
        </div>

        {/* Extensible Track Module Slots */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {track.modules.map((mod, idx) => (
            <div
              key={mod.id}
              className="rounded-2xl bg-white/90 dark:bg-[#191636]/90 border border-slate-200/70 dark:border-white/10 p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="w-10 h-10 rounded-xl bg-brand-50 dark:bg-white/10 text-brand-700 dark:text-brand-200 flex items-center justify-center">
                    {renderModuleIcon(mod.icon)}
                  </div>
                  <span className="text-[11px] font-black text-[#746D9C] dark:text-[#B4AEDB]">
                    {isEn ? `Stage ${idx + 1}` : `المرحلة ${idx + 1}`}
                  </span>
                </div>
                <h4 className="text-sm sm:text-base font-black text-[#1E1B3A] dark:text-white">
                  {isEn ? mod.titleEn : mod.titleAr}
                </h4>
                <p className="text-xs text-[#554E82] dark:text-[#CFC9F5] leading-relaxed">
                  {isEn ? mod.descEn : mod.descAr}
                </p>
              </div>
              <div className="pt-2 border-t border-slate-200/60 dark:border-white/10 text-[11px] font-bold text-[#6E6899] dark:text-[#A9A2D8]">
                {isEn
                  ? "Ready for specialized track content"
                  : "جاهز لإضافة محتوى المسار التخصصي"}
              </div>
            </div>
          ))}
        </div>
      </section>
    </IntelligenceSectionLayout>
  );
}
