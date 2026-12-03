"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Calculator,
  Eye,
  Compass,
  Brain,
  Layers,
  BookOpen,
  Lightbulb,
  ArrowLeft,
  ArrowRight,
  FlaskConical,
  Clock,
} from "lucide-react";
import { IntelligenceSectionLayout } from "@/components/intelligence/IntelligenceSectionLayout";
import { useApp } from "@/context/AppContext";

interface PillarCard {
  id: string;
  titleAr: string;
  titleEn: string;
  descAr: string;
  descEn: string;
  icon: React.ReactNode;
  surface: string;
  iconBg: string;
}

interface StageItem {
  id: string;
  levelAr: string;
  levelEn: string;
  gradesAr: string;
  gradesEn: string;
  focusAr: string;
  focusEn: string;
  statusAr: string;
  statusEn: string;
  isPrimaryStage?: boolean;
}

const COGNITIVE_PILLARS: PillarCard[] = [
  {
    id: "numerical",
    titleAr: "التفكير العددي والكمّي",
    titleEn: "Numerical & Quantitative Reasoning",
    descAr:
      "فهم العلاقات بين الأعداد والموازين والأنماط الحسابية بأسلوب بصري ملموس بعيد عن الحفظ الآلي.",
    descEn:
      "Building intuitive mastery of numbers, balance relations, and quantitative patterns through visual reasoning.",
    icon: <Calculator className="w-6 h-6" />,
    surface:
      "from-[#F7F4FF] to-[#EDE7FF] dark:from-[#231D4B] dark:to-[#1C183C] border-brand-200/80 dark:border-brand-700/40",
    iconBg: "bg-brand-600 text-white",
  },
  {
    id: "visual",
    titleAr: "التفكير البصري والأنماط",
    titleEn: "Visual & Pattern Thinking",
    descAr:
      "اكتشاف القواعد البصرية والتشابهات والتسلسلات وقراءة التفاصيل الدقيقة بسرعة وتركيز.",
    descEn:
      "Spotting visual sequences, subtle differences, symmetries, and hidden rules with sharp focus.",
    icon: <Eye className="w-6 h-6" />,
    surface:
      "from-[#FFF9EC] to-[#FFEFCE] dark:from-[#2E2417] dark:to-[#1E1A35] border-amber-200/80 dark:border-amber-700/40",
    iconBg: "bg-amber-500 text-white",
  },
  {
    id: "spatial",
    titleAr: "التفكير المكاني والهندسي",
    titleEn: "Spatial & Geometric Insight",
    descAr:
      "تخيل الأشكال والاتجاهات والمسارات وتدوير المجسمات وتركيب القطع ذهنياً بثقة.",
    descEn:
      "Visualizing shapes, paths, orientations, mental rotations, and composite structures effortlessly.",
    icon: <Compass className="w-6 h-6" />,
    surface:
      "from-[#EEFBF6] to-[#DCF6EC] dark:from-[#122D2B] dark:to-[#191B36] border-emerald-200/80 dark:border-emerald-700/40",
    iconBg: "bg-emerald-600 text-white",
  },
  {
    id: "logical",
    titleAr: "الاستدلال وحل المشكلات",
    titleEn: "Logic & Problem Solving",
    descAr:
      "ربط المعطيات واستبعاد الخيارات غير المنطقية وبناء خطوات حل منظمة للمسائل غير التقليدية.",
    descEn:
      "Connecting clues, eliminating contradictions, and constructing clear steps for non-routine puzzles.",
    icon: <Brain className="w-6 h-6" />,
    surface:
      "from-[#EFF8FF] to-[#DFF0FF] dark:from-[#132640] dark:to-[#191A36] border-sky-200/80 dark:border-sky-700/40",
    iconBg: "bg-sky-600 text-white",
  },
];

const GRADE_STAGES: StageItem[] = [
  {
    id: "stage-1",
    levelAr: "المرحلة التأسيسية الأولى",
    levelEn: "Foundation Stage 1",
    gradesAr: "الصفان الأول والثاني الابتدائي",
    gradesEn: "Grades 1 & 2",
    focusAr:
      "تنمية الحس العددي والمقارنة البصرية والأنماط البسيطة والموازين والاتجاهات بلغة مشوقة للأطفال.",
    focusEn:
      "Nurturing early number sense, visual comparisons, friendly balances, and directions for young learners.",
    statusAr: "تأسيس المنهج • معاينة أولية",
    statusEn: "In Active Setup • Early Preview",
    isPrimaryStage: true,
  },
  {
    id: "stage-2",
    levelAr: "المرحلة التطويرية الثانية",
    levelEn: "Development Stage 2",
    gradesAr: "الصفان الثالث والرابع الابتدائي",
    gradesEn: "Grades 3 & 4",
    focusAr:
      "الانتقال إلى الاستدلال متعدد الخطوات والعلاقات المكانية والأنماط المركبة وحل المشكلات.",
    focusEn:
      "Advancing toward multi-step reasoning, spatial transformations, and structured problem solving.",
    statusAr: "قيد الإعداد المنهجي",
    statusEn: "Curriculum In Preparation",
  },
  {
    id: "stage-3",
    levelAr: "المرحلة المتقدمة الثالثة",
    levelEn: "Advanced Stage 3",
    gradesAr: "الصفان الخامس والسادس الابتدائي",
    gradesEn: "Grades 5 & 6",
    focusAr:
      "تعميق التحليل المنطقي والتركيب الهندسي والاستراتيجيات الذكية للمسائل المركبة.",
    focusEn:
      "Deepening analytical deduction, geometric composition, and strategic problem decomposition.",
    statusAr: "قيد الإعداد المنهجي",
    statusEn: "Curriculum In Preparation",
  },
  {
    id: "stage-4",
    levelAr: "مرحلة التعمق الفكري",
    levelEn: "Mastery Stage 4",
    gradesAr: "المرحلة المتوسطة",
    gradesEn: "Middle School",
    focusAr:
      "مسائل استدلالية عالية المستوى تبني المرونة الذهنية والاستعداد للأولمبيادات والاختبارات التنافسية.",
    focusEn:
      "Higher-order reasoning problems designed for olympiad readiness and analytical agility.",
    statusAr: "قيد الإعداد المنهجي",
    statusEn: "Curriculum In Preparation",
  },
];

export default function CognitiveAbilitiesPage() {
  const { language, playFx } = useApp();
  const isEn = language === "en";
  const [isLocalHost, setIsLocalHost] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const host = window.location.hostname;
      setIsLocalHost(host === "localhost" || host === "127.0.0.1");
    }
  }, []);

  const DirArrow = isEn ? ArrowRight : ArrowLeft;

  return (
    <IntelligenceSectionLayout
      slug="cognitive-abilities"
      heroAction={
        isLocalHost ? (
          <Link
            href="/intelligence/challenge-l1/dev-preview"
            onClick={() => playFx("pop")}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-white text-brand-700 font-black text-sm shadow-lg hover:scale-[1.02] transition-transform"
          >
            <FlaskConical className="w-4 h-4 text-brand-600" />
            <span>
              {isEn
                ? "Try Early Interactive Preview (Grades 1–2)"
                : "تجربة تفاعلية أولية — الصفان الأول والثاني"}
            </span>
            <DirArrow className="w-4 h-4" />
          </Link>
        ) : undefined
      }
    >
      {/* Core Cognitive Pillars */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <h2 className="text-xl sm:text-2xl font-black text-[#1E1B3A] dark:text-white">
              {isEn
                ? "Core Thinking Dimensions"
                : "مجالات التنمية العقلية في البرنامج"}
            </h2>
            <p className="text-xs sm:text-sm text-[#554E82] dark:text-[#CFC9F5] mt-1">
              {isEn
                ? "Every lesson and exercise is crafted to nurture balanced mental agility across four clear domains."
                : "تُبنى الدروس والتدريبات تدريجياً لتنمية قدرات الطالب عبر أربعة مجالات فكرية متكاملة."}
            </p>
          </div>
          <span className="clay-pill px-3.5 py-1.5 text-xs font-extrabold text-brand-700 dark:text-brand-200 self-start sm:self-auto">
            {isEn ? "4 Balanced Pillars" : "4 مجالات متكاملة"}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {COGNITIVE_PILLARS.map((pillar) => (
            <div
              key={pillar.id}
              className={`rounded-[26px] border p-5 sm:p-6 bg-gradient-to-br ${pillar.surface} shadow-sm`}
            >
              <div className="flex items-start gap-4">
                <div
                  className={`w-12 h-12 rounded-2xl ${pillar.iconBg} flex items-center justify-center shrink-0 shadow-md`}
                >
                  {pillar.icon}
                </div>
                <div className="space-y-1.5">
                  <h3 className="text-base sm:text-lg font-black text-[#1E1B3A] dark:text-white">
                    {isEn ? pillar.titleEn : pillar.titleAr}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#4A4375] dark:text-[#D5D0F6] leading-relaxed">
                    {isEn ? pillar.descEn : pillar.descAr}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* How Each Learning Unit Works */}
      <section className="clay-card p-6 sm:p-7 space-y-5">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-2xl bg-brand-100 dark:bg-brand-900/60 text-brand-700 dark:text-brand-200 flex items-center justify-center">
            <Layers className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg sm:text-xl font-black text-[#1E1B3A] dark:text-white">
              {isEn
                ? "How Progressive Learning Works"
                : "منهجية التعلم والتدريب داخل القسم"}
            </h2>
            <p className="text-xs text-[#554E82] dark:text-[#CFC9F5]">
              {isEn
                ? "A calm three-part learning rhythm designed for deep comprehension."
                : "تسلسل تربوي واضح ينقل الطالب من فهم الفكرة إلى التمكن التطبيقي."}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="rounded-2xl bg-white/80 dark:bg-white/5 border border-brand-200/70 dark:border-white/10 p-4 space-y-2">
            <div className="inline-flex items-center gap-2 text-brand-700 dark:text-brand-300 font-black text-sm">
              <BookOpen className="w-4 h-4" />
              <span>{isEn ? "1. Visual Discovery" : "١. الدرس البصري"}</span>
            </div>
            <p className="text-xs text-[#554E82] dark:text-[#CFC9F5] leading-relaxed">
              {isEn
                ? "Short, crystal-clear visual examples that introduce the core reasoning idea intuitively."
                : "عرض مبسط للفكرة عبر رسوم تفاعلية واضحة تقرّب المفهوم العقلي دون تعقيد."}
            </p>
          </div>

          <div className="rounded-2xl bg-white/80 dark:bg-white/5 border border-brand-200/70 dark:border-white/10 p-4 space-y-2">
            <div className="inline-flex items-center gap-2 text-amber-700 dark:text-amber-300 font-black text-sm">
              <Lightbulb className="w-4 h-4" />
              <span>{isEn ? "2. Guided Practice" : "٢. التدريب بالتلميحات"}</span>
            </div>
            <p className="text-xs text-[#554E82] dark:text-[#CFC9F5] leading-relaxed">
              {isEn
                ? "Interactive questions with progressive hints and step-by-step explanations after answering."
                : "تمارين متدرجة توفر تلميحات تدريجية دون كشف الحل مباشرة، مع شرح خطوات الوصول للإجابة."}
            </p>
          </div>

          <div className="rounded-2xl bg-white/80 dark:bg-white/5 border border-brand-200/70 dark:border-white/10 p-4 space-y-2">
            <div className="inline-flex items-center gap-2 text-emerald-700 dark:text-emerald-300 font-black text-sm">
              <Layers className="w-4 h-4" />
              <span>{isEn ? "3. Mastery Progression" : "٣. التدرج في المستويات"}</span>
            </div>
            <p className="text-xs text-[#554E82] dark:text-[#CFC9F5] leading-relaxed">
              {isEn
                ? "Advancing smoothly from foundational concepts to challenging multi-step reasoning."
                : "انتقال منظم من المهارات الأساسية إلى مستويات أعمق تتناسب مع تطور الطالب الفعلي."}
            </p>
          </div>
        </div>
      </section>

      {/* Graduated Grade Stages */}
      <section className="space-y-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-[#1E1B3A] dark:text-white">
            {isEn
              ? "Progressive Stages by Age & Grade"
              : "المستويات الدراسية المتدرجة"}
          </h2>
          <p className="text-xs sm:text-sm text-[#554E82] dark:text-[#CFC9F5] mt-1">
            {isEn
              ? "Content is being built stage by stage to ensure mathematical accuracy and child-friendly clarity."
              : "يُبنى المحتوى مرحلةً بعد مرحلة لضمان أعلى جودة تعليمية ووضوح مناسب لكل عمر."}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {GRADE_STAGES.map((stage, idx) => (
            <div
              key={stage.id}
              className={`clay-card-sm p-5 sm:p-6 flex flex-col justify-between gap-4 border ${
                stage.isPrimaryStage
                  ? "border-brand-300 dark:border-brand-600/60"
                  : "border-white/60 dark:border-white/10"
              }`}
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span className="inline-flex items-center gap-1.5 text-xs font-black text-brand-700 dark:text-brand-300">
                    <span className="w-6 h-6 rounded-lg bg-brand-600 text-white inline-flex items-center justify-center text-[11px]">
                      {idx + 1}
                    </span>
                    {isEn ? stage.levelEn : stage.levelAr}
                  </span>
                  <span
                    className={`px-3 py-1 rounded-full text-[11px] font-black inline-flex items-center gap-1.5 ${
                      stage.isPrimaryStage
                        ? "bg-brand-100 text-brand-800 dark:bg-brand-900/60 dark:text-brand-200"
                        : "bg-slate-100 text-slate-600 dark:bg-white/10 dark:text-slate-300"
                    }`}
                  >
                    <Clock className="w-3 h-3" />
                    {isEn ? stage.statusEn : stage.statusAr}
                  </span>
                </div>

                <h3 className="text-base sm:text-lg font-black text-[#1E1B3A] dark:text-white">
                  {isEn ? stage.gradesEn : stage.gradesAr}
                </h3>

                <p className="text-xs sm:text-sm text-[#554E82] dark:text-[#CFC9F5] leading-relaxed">
                  {isEn ? stage.focusEn : stage.focusAr}
                </p>
              </div>

              {stage.isPrimaryStage && isLocalHost ? (
                <div className="pt-2 border-t border-brand-200/60 dark:border-white/10">
                  <Link
                    href="/intelligence/challenge-l1/dev-preview"
                    onClick={() => playFx("pop")}
                    className="clay-btn-purple w-full sm:w-auto px-4 py-2.5 text-xs inline-flex items-center justify-center gap-2"
                  >
                    <FlaskConical className="w-4 h-4" />
                    <span>
                      {isEn
                        ? "Open Local Interactive Preview"
                        : "فتح المعاينة التفاعلية المحلية للمستوى الأول"}
                    </span>
                    <DirArrow className="w-3.5 h-3.5" />
                  </Link>
                </div>
              ) : (
                <div className="pt-2 border-t border-slate-200/60 dark:border-white/10 text-[11px] font-bold text-[#6E6899] dark:text-[#A9A2D8]">
                  {isEn
                    ? "Lessons and interactive drills will appear here once finalized."
                    : "ستُفتح الدروس والتدريبات التفاعلية لهذه المرحلة فور اكتمال إعدادها واعتمادها."}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>
    </IntelligenceSectionLayout>
  );
}
