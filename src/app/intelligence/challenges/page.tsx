"use client";

import React from "react";
import {
  Flame,
  CalendarRange,
  Trophy,
  Sparkles,
  Clock,
  ShieldCheck,
} from "lucide-react";
import { IntelligenceSectionLayout } from "@/components/intelligence/IntelligenceSectionLayout";
import { useApp } from "@/context/AppContext";

interface EventArena {
  id: string;
  titleAr: string;
  titleEn: string;
  cadenceAr: string;
  cadenceEn: string;
  descAr: string;
  descEn: string;
  surface: string;
  iconBg: string;
  icon: React.ReactNode;
}

const EVENT_ARENAS: EventArena[] = [
  {
    id: "daily",
    titleAr: "التحدي اليومي",
    titleEn: "Daily Brain Spark",
    cadenceAr: "متجدد يومياً",
    cadenceEn: "Daily Cadence",
    descAr:
      "لغز تفكير سريع وممتع ينشّط الذهن خلال دقائق معدودة ويبني عادة التفكير اليومي لدى الطالب.",
    descEn:
      "A quick, focused daily reasoning spark designed to build a joyful habit of everyday thinking.",
    surface:
      "from-[#FFF1F5] via-white to-[#FFE4EC] dark:from-[#33182A] dark:via-[#1C1836] dark:to-[#2B1525] border-rose-200/80 dark:border-rose-700/40",
    iconBg: "bg-rose-600 text-white",
    icon: <Flame className="w-6 h-6" />,
  },
  {
    id: "weekly",
    titleAr: "التحدي الأسبوعي",
    titleEn: "Weekly Multi-Step Challenge",
    cadenceAr: "كل أسبوع",
    cadenceEn: "Weekly Cadence",
    descAr:
      "سلسلة مسائل أسبوعية متدرجة الصعوبة تشجع الطالب على التعمق والمثابرة والتفكير المنظم.",
    descEn:
      "A structured weekly set of escalating puzzles rewarding persistence and methodical deduction.",
    surface:
      "from-[#FFF9EC] via-white to-[#FFEFD1] dark:from-[#2C2117] dark:via-[#1C1836] dark:to-[#261D19] border-amber-200/80 dark:border-amber-700/40",
    iconBg: "bg-amber-500 text-white",
    icon: <CalendarRange className="w-6 h-6" />,
  },
  {
    id: "platform-events",
    titleAr: "مسابقات منصة العقل الخارق",
    titleEn: "Super Mind Platform Competitions",
    cadenceAr: "فعاليات موسمية",
    cadenceEn: "Seasonal Events",
    descAr:
      "بطولات ومنافسات رسمية خاصة بمنصة SUPER MIND تجمع الطلاب في أجواء تعليمية عادلة ومحفزة.",
    descEn:
      "Official Super Mind seasonal tournaments bringing students together in fair, inspiring competitions.",
    surface:
      "from-[#F6F2FF] via-white to-[#EBE3FF] dark:from-[#231C4A] dark:via-[#1B183B] dark:to-[#281E56] border-brand-200/80 dark:border-brand-700/40",
    iconBg: "bg-brand-600 text-white",
    icon: <Trophy className="w-6 h-6" />,
  },
];

export default function IntelligenceChallengesPage() {
  const { language } = useApp();
  const isEn = language === "en";

  return (
    <IntelligenceSectionLayout slug="challenges">
      {/* Three Challenge Arenas */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {EVENT_ARENAS.map((arena) => (
          <div
            key={arena.id}
            className={`rounded-[26px] border p-6 bg-gradient-to-br ${arena.surface} shadow-sm flex flex-col justify-between gap-4`}
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div
                  className={`w-12 h-12 rounded-2xl ${arena.iconBg} flex items-center justify-center shadow-md`}
                >
                  {arena.icon}
                </div>
                <span className="px-3 py-1 rounded-full bg-white/85 dark:bg-white/10 text-[11px] font-black text-[#4B4476] dark:text-[#DCD6FA]">
                  {isEn ? arena.cadenceEn : arena.cadenceAr}
                </span>
              </div>

              <h2 className="text-lg font-black text-[#1E1B3A] dark:text-white">
                {isEn ? arena.titleEn : arena.titleAr}
              </h2>

              <p className="text-xs sm:text-sm text-[#4A4375] dark:text-[#D5D0F6] leading-relaxed">
                {isEn ? arena.descEn : arena.descAr}
              </p>
            </div>

            <div className="pt-3 border-t border-slate-200/60 dark:border-white/10 inline-flex items-center gap-1.5 text-[11px] font-black text-[#6E6899] dark:text-[#B4AEDB]">
              <Clock className="w-3.5 h-3.5" />
              <span>
                {isEn ? "Scheduled for upcoming launch" : "مجدول للإطلاق القادم"}
              </span>
            </div>
          </div>
        ))}
      </section>

      {/* Authentic Empty State for Active Events */}
      <section className="clay-card p-7 sm:p-10 text-center space-y-4">
        <div className="w-16 h-16 mx-auto rounded-[22px] bg-gradient-to-br from-rose-100 to-amber-100 dark:from-rose-950/60 dark:to-amber-950/60 text-rose-600 dark:text-rose-300 flex items-center justify-center shadow-sm">
          <Sparkles className="w-8 h-8" />
        </div>

        <div className="max-w-xl mx-auto space-y-2">
          <h3 className="text-lg sm:text-xl font-black text-[#1E1B3A] dark:text-white">
            {isEn
              ? "No Active Challenges Published Yet"
              : "لا توجد تحديات أو مسابقات نشطة حالياً"}
          </h3>
          <p className="text-xs sm:text-sm text-[#554E82] dark:text-[#CFC9F5] leading-relaxed">
            {isEn
              ? "Once daily sparks, weekly challenges, and official Super Mind tournaments are launched, live event cards and real participation history will appear right here."
              : "فور إطلاق التحديات اليومية والأسبوعية ومسابقات منصة العقل الخارق رسمياً، ستظهر البطاقات النشطة والمواعيد الحقيقية مباشرة في هذه الساحة."}
          </p>
        </div>

        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/80 dark:bg-white/10 border border-rose-200/70 dark:border-white/15 text-xs font-bold text-[#554E82] dark:text-[#D5CFF8]">
          <ShieldCheck className="w-4 h-4 text-rose-600 dark:text-rose-300 shrink-0" />
          <span>
            {isEn
              ? "100% authentic participation — zero placeholder leaderboards"
              : "منافسة حقيقية موثوقة — دون أي نتائج أو قوائم افتراضية"}
          </span>
        </div>
      </section>
    </IntelligenceSectionLayout>
  );
}
