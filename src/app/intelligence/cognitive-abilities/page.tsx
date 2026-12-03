"use client";

import React, { useState } from "react";
import { Calculator, Eye, Compass, Brain } from "lucide-react";
import { IntelligenceSectionLayout } from "@/components/intelligence/IntelligenceSectionLayout";
import { CognitiveGamePlayer } from "@/components/intelligence/CognitiveGamePlayer";
import { useApp } from "@/context/AppContext";

const COGNITIVE_PILLARS = [
  {
    id: "numerical",
    titleAr: "التفكير العددي",
    titleEn: "Numerical Reasoning",
    descAr: "موازين وأعداد وعلاقات كمية بأسلوب بصري ممتع.",
    descEn: "Visual number sense, balances, and smart comparisons.",
    icon: <Calculator className="w-5 h-5" />,
    surface:
      "from-[#F7F4FF] to-[#EDE7FF] dark:from-[#231D4B] dark:to-[#1C183C] border-brand-200/80 dark:border-brand-700/40",
    iconBg: "bg-brand-600 text-white",
  },
  {
    id: "visual",
    titleAr: "التفكير البصري",
    titleEn: "Visual Patterns",
    descAr: "اكتشاف الأنماط والتسلسلات والملاحظة الدقيقة.",
    descEn: "Spotting sequences, symmetries, and sharp visual clues.",
    icon: <Eye className="w-5 h-5" />,
    surface:
      "from-[#FFF9EC] to-[#FFEFCE] dark:from-[#2E2417] dark:to-[#1E1A35] border-amber-200/80 dark:border-amber-700/40",
    iconBg: "bg-amber-500 text-white",
  },
  {
    id: "spatial",
    titleAr: "التفكير المكاني",
    titleEn: "Spatial Insight",
    descAr: "تخيل الأشكال والاتجاهات وتركيب المسارات.",
    descEn: "Visualizing shapes, paths, and spatial transformations.",
    icon: <Compass className="w-5 h-5" />,
    surface:
      "from-[#EEFBF6] to-[#DCF6EC] dark:from-[#122D2B] dark:to-[#191B36] border-emerald-200/80 dark:border-emerald-700/40",
    iconBg: "bg-emerald-600 text-white",
  },
  {
    id: "logical",
    titleAr: "الاستدلال والمنطق",
    titleEn: "Logical Deduction",
    descAr: "ربط المعطيات وحل المشكلات خطوة بخطوة.",
    descEn: "Connecting clues and solving puzzles step by step.",
    icon: <Brain className="w-5 h-5" />,
    surface:
      "from-[#EFF8FF] to-[#DFF0FF] dark:from-[#132640] dark:to-[#191A36] border-sky-200/80 dark:border-sky-700/40",
    iconBg: "bg-sky-600 text-white",
  },
];

export default function CognitiveAbilitiesPage() {
  const { language } = useApp();
  const isEn = language === "en";
  const [gamePhase, setGamePhase] = useState<"idle" | "playing" | "finished">(
    "idle"
  );

  return (
    <IntelligenceSectionLayout
      slug="cognitive-abilities"
      compactMode={gamePhase !== "idle"}
    >
      {/* Direct Embedded Student Game Launcher / Active Game / Results */}
      <CognitiveGamePlayer onPhaseChange={setGamePhase} />

      {/* Clean Compact Overview of the 4 Thinking Pillars (shown when idle) */}
      {gamePhase === "idle" && (
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {COGNITIVE_PILLARS.map((pillar) => (
            <div
              key={pillar.id}
              className={`rounded-[22px] border p-4 bg-gradient-to-br ${pillar.surface} shadow-sm flex items-start gap-3`}
            >
              <div
                className={`w-10 h-10 rounded-xl ${pillar.iconBg} flex items-center justify-center shrink-0 shadow-sm`}
              >
                {pillar.icon}
              </div>
              <div className="space-y-1">
                <h3 className="text-sm font-black text-[#1E1B3A] dark:text-white">
                  {isEn ? pillar.titleEn : pillar.titleAr}
                </h3>
                <p className="text-xs text-[#4A4375] dark:text-[#D5D0F6] leading-relaxed">
                  {isEn ? pillar.descEn : pillar.descAr}
                </p>
              </div>
            </div>
          ))}
        </section>
      )}
    </IntelligenceSectionLayout>
  );
}
