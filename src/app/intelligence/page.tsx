"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Sparkles,
  CheckCircle2,
  Compass,
  Award,
  Layers,
  Flame,
  Calendar,
  Trophy,
  BookOpen,
} from "lucide-react";
import {
  INTELLIGENCE_SECTIONS,
  type IntelligenceSectionConfig,
} from "@/lib/intelligence/sections";
import { IntelligenceSectionArt } from "@/components/intelligence/IntelligenceSectionArt";
import { getIntelligenceSectionTheme } from "@/components/intelligence/sectionThemes";
import ModuleLockedGate from "@/components/common/ModuleLockedGate";
import { useApp } from "@/context/AppContext";

/**
 * Redesigned Main Hub for SUPER MIND Intelligence & Cognitive Ecosystem (/intelligence)
 *
 * - Presents 6 clear, purpose-built educational sections for students & parents.
 * - Keeps the 8 mathematical axes & 40 templates strictly inside the internal engine
 *   (no technical IDs or generator taxonomy exposed to students).
 * - Preserves all legacy pages (`/intelligence/quiz`) & previous component (`LegacyIntelligenceView`).
 * - Zero fake metrics or placeholder questions.
 */
export default function IntelligencePage() {
  const { language, playFx } = useApp();
  const isEn = language === "en";
  const DirArrow = isEn ? ArrowRight : ArrowLeft;

  const [
    cognitiveSec,
    simulatorSec,
    giftedSec,
    accelSec,
    challengesSec,
    journeySec,
  ] = INTELLIGENCE_SECTIONS;

  const giftedTheme = getIntelligenceSectionTheme(giftedSec.slug);
  const accelTheme = getIntelligenceSectionTheme(accelSec.slug);
  const challengesTheme = getIntelligenceSectionTheme(challengesSec.slug);
  const journeyTheme = getIntelligenceSectionTheme(journeySec.slug);

  const renderHighlights = (sec: IntelligenceSectionConfig) => {
    const items = isEn ? sec.highlightsEn : sec.highlightsAr;
    return (
      <ul className="space-y-1.5">
        {items.map((text, idx) => (
          <li
            key={idx}
            className="flex items-start gap-2 text-xs sm:text-[13px] font-bold text-[#494272] dark:text-[#D7D2F5]"
          >
            <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-500 mt-0.5" />
            <span>{text}</span>
          </li>
        ))}
      </ul>
    );
  };

  return (
    <ModuleLockedGate
      moduleId="intelligence"
      moduleNameAr="أسئلة وتحديات الذكاء"
      moduleIcon="🧩"
    >
      <div
        dir={isEn ? "ltr" : "rtl"}
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-8 sm:space-y-10"
      >
        {/* ═══════════════════════════════════════════════════════════
            1. EDITORIAL CLAYMORPHISM HERO STAGE WITH SUPER MIND MASCOTS
           ═══════════════════════════════════════════════════════════ */}
        <section className="clay-banner-lavender relative overflow-hidden text-white p-6 sm:p-10 lg:p-11">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-16 -end-16 w-80 h-80 rounded-full bg-white/15 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-20 -start-14 w-72 h-72 rounded-full bg-amber-300/20 blur-3xl"
          />

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Hero Copy & Primary Quick Actions */}
            <div className="lg:col-span-7 space-y-4">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/18 backdrop-blur-sm border border-white/30 text-amber-200 text-xs sm:text-sm font-extrabold">
                <Award className="w-4 h-4 shrink-0 text-amber-300" />
                <span>
                  {isEn
                    ? "Supervised by Coach Qatadah Kareem — SUPER MIND Ecosystem"
                    : "بإشراف الأستاذ قتادة كريم — منظومة العقل الخارق لتنمية الذكاء"}
                </span>
              </div>

              <h1 className="text-2xl sm:text-4xl lg:text-[2.65rem] font-black tracking-tight leading-[1.2] text-white">
                {isEn
                  ? "SUPER MIND Intelligence & Cognitive Ecosystem"
                  : "منظومة تنمية الذكاء والقدرات العقلية"}
              </h1>

              <p className="text-white/90 text-sm sm:text-base leading-relaxed max-w-2xl">
                {isEn
                  ? "A unified, student-friendly world designed to build sharp reasoning, prepare for competitions, gifted schools, and academic acceleration — while celebrating every step of personal growth."
                  : "بيئة تعليمية متكاملة تنمّي التفكير المنطقي والاستدلال وحل المشكلات، وتؤهّل الطالب للمسابقات ومدارس المتميزين والموهوبين والتسريع الدراسي عبر ست مساحات واضحة ومصممة لكل مرحلة عمرية."}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  href={cognitiveSec.href}
                  onClick={() => playFx("pop")}
                  className="clay-btn-amber px-6 py-3.5 font-black text-xs sm:text-sm inline-flex items-center gap-2"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>
                    {isEn
                      ? "Start Cognitive Abilities"
                      : "ابدأ بتنمية القدرات العقلية"}
                  </span>
                  <DirArrow className="w-4 h-4" />
                </Link>

                <Link
                  href={simulatorSec.href}
                  onClick={() => playFx("pop")}
                  className="px-5 py-3.5 rounded-2xl bg-white/18 hover:bg-white/25 backdrop-blur-sm border border-white/35 text-white font-black text-xs sm:text-sm inline-flex items-center gap-2 transition-all active:scale-95"
                >
                  <Trophy className="w-4 h-4 text-amber-300" />
                  <span>
                    {isEn ? "Competition Simulator" : "محاكي المسابقات"}
                  </span>
                </Link>
              </div>
            </div>

            {/* Hero Mascot Showcase Cluster (Using Existing SUPER MIND 3D Clay Characters) */}
            <div className="lg:col-span-5 flex items-center justify-center">
              <div className="relative w-full max-w-[360px] h-[220px] sm:h-[250px] flex items-center justify-center">
                {/* Main Sculpted Mascot Card */}
                <div className="relative z-20 w-44 h-44 sm:w-52 sm:h-52 rounded-[32px] p-2 bg-gradient-to-br from-white/95 to-amber-100/90 shadow-[0_24px_45px_-10px_rgba(29,17,84,0.55)] border-2 border-white animate-float">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/clay/challenge-mascot.jpg"
                    alt={
                      isEn
                        ? "SUPER MIND Challenge Character"
                        : "شخصية العقل الخارق لتحديات الذكاء"
                    }
                    className="w-full h-full object-cover rounded-[24px]"
                  />
                </div>

                {/* Companion Floating Character Medallion */}
                <div className="absolute -bottom-2 start-2 sm:start-0 z-30 w-24 h-24 sm:w-28 sm:h-28 rounded-[24px] p-1.5 bg-white/95 shadow-2xl border-2 border-amber-300 animate-float-delayed">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/clay/hero-super-kid.jpg"
                    alt={
                      isEn ? "SUPER MIND Hero Kid" : "بطل العقل الخارق"
                    }
                    className="w-full h-full object-cover rounded-[18px]"
                  />
                </div>

                {/* Floating Cognitive Crest Pill */}
                <div className="absolute top-1 end-0 sm:end-1 z-30 px-3.5 py-2 rounded-2xl bg-white/95 dark:bg-[#1E1B3E]/95 text-[#261E58] dark:text-white shadow-xl border border-brand-200 dark:border-brand-700 flex items-center gap-2">
                  <Compass className="w-4 h-4 text-brand-600 dark:text-brand-400" />
                  <span className="text-[11px] font-black">
                    {isEn ? "6 Guided Spaces" : "6 مسارات متكاملة"}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* 6-Section Quick Navigation Dock inside Hero Footer */}
          <div className="relative z-10 mt-7 pt-5 border-t border-white/20 flex flex-wrap items-center gap-2">
            {INTELLIGENCE_SECTIONS.map((sec) => (
              <Link
                key={sec.slug}
                href={sec.href}
                onClick={() => playFx("click")}
                className="px-3 py-2 rounded-2xl bg-white/14 hover:bg-white/24 border border-white/25 text-white text-xs font-black whitespace-nowrap transition-all flex items-center gap-1.5"
              >
                <span className="w-5 h-5 rounded-lg bg-amber-300 text-[#1E1B3A] font-mono text-[11px] font-black flex items-center justify-center">
                  {sec.order}
                </span>
                <span>{isEn ? sec.titleEn : sec.titleAr}</span>
              </Link>
            ))}
          </div>
        </section>

        {/* ═══════════════════════════════════════════════════════════
            2. TIER 1 — CORE PILLARS (Cognitive Abilities & Competition Simulator)
           ═══════════════════════════════════════════════════════════ */}
        <section className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 px-1">
            <div>
              <span className="text-xs font-black text-brand-600 dark:text-brand-300">
                {isEn ? "Core Learning & Simulation" : "الركيزتان الأساسيتان"}
              </span>
              <h2 className="text-xl sm:text-2xl font-black text-[#1E1B3A] dark:text-white">
                {isEn
                  ? "Build Abilities & Experience Competitions"
                  : "بناء القدرات العقلية وتجربة المحاكي"}
              </h2>
            </div>
            <span className="text-xs font-bold text-[#6E6A94] dark:text-[#B3AED6]">
              {isEn
                ? "Choose where to begin your mental growth"
                : "اختر المساحة المناسبة لهدفك التعليمي اليوم"}
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {[cognitiveSec, simulatorSec].map((sec) => {
              const secTheme = getIntelligenceSectionTheme(sec.slug);
              return (
              <Link
                key={sec.slug}
                href={sec.href}
                onClick={() => playFx("pop")}
                className={`group clay-card p-6 sm:p-7 border-2 ${secTheme.border} ${secTheme.cardBg} flex flex-col justify-between gap-6 transition-all duration-300 hover:-translate-y-1.5 hover:shadow-2xl`}
              >
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="space-y-2">
                      <span
                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-black ${secTheme.pillBg} ${secTheme.pillText}`}
                      >
                        <Sparkles className="w-3 h-3" />
                        <span>
                          {isEn ? sec.statusBadgeEn : sec.statusBadgeAr}
                        </span>
                      </span>
                      <h3 className="text-2xl sm:text-[1.65rem] font-black text-[#1E1B3A] dark:text-white group-hover:text-brand-600 dark:group-hover:text-brand-300 transition-colors">
                        {isEn ? sec.titleEn : sec.titleAr}
                      </h3>
                      <p className="text-xs font-extrabold text-brand-700/80 dark:text-brand-300/90">
                        {isEn ? sec.taglineEn : sec.taglineAr}
                      </p>
                    </div>

                    <div className="p-2 rounded-[24px] bg-white/80 dark:bg-[#181535]/80 border border-white dark:border-white/10 shadow-md group-hover:scale-105 transition-transform">
                      <IntelligenceSectionArt slug={sec.slug} size={88} />
                    </div>
                  </div>

                  <p className="text-xs sm:text-sm text-[#575182] dark:text-[#C8C3EB] leading-relaxed">
                    {isEn ? sec.descriptionEn : sec.descriptionAr}
                  </p>

                  <div className="pt-3 border-t border-black/5 dark:border-white/10">
                    {renderHighlights(sec)}
                  </div>
                </div>

                <div
                  className={`${secTheme.buttonBg} w-full py-3.5 px-5 font-black text-xs sm:text-sm flex items-center justify-between !rounded-2xl`}
                >
                  <span>{isEn ? sec.ctaEn : sec.ctaAr}</span>
                  <DirArrow className="w-4 h-4 transition-transform group-hover:translate-x-[-3px]" />
                </div>
              </Link>
              );
            })}
          </div>
        </section>

        {/* ═══════════════════════════════════════════════════════════
            3. TIER 2 — SPECIALIZED EXCELLENCE TRACKS (7 / 5 Bento Split)
           ═══════════════════════════════════════════════════════════ */}
        <section className="space-y-4">
          <div className="px-1">
            <span className="text-xs font-black text-emerald-700 dark:text-emerald-300">
              {isEn ? "Specialized Preparation Tracks" : "مسارات التأهيل المتخصص"}
            </span>
            <h2 className="text-xl sm:text-2xl font-black text-[#1E1B3A] dark:text-white">
              {isEn
                ? "Distinguished, Gifted & Academic Acceleration"
                : "التأهيل لمدارس المتميزين والموهوبين والتسريع الدراسي"}
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* 3. Gifted & Distinguished (7 cols — showcases dual-track architecture) */}
            <Link
              href={giftedSec.href}
              onClick={() => playFx("pop")}
              className={`lg:col-span-7 group clay-card p-6 sm:p-7 border-2 ${giftedTheme.border} ${giftedTheme.cardBg} flex flex-col justify-between gap-5 transition-all duration-300 hover:-translate-y-1.5 hover:shadow-2xl`}
            >
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-2">
                    <span
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-black ${giftedTheme.pillBg} ${giftedTheme.pillText}`}
                    >
                      <Layers className="w-3 h-3" />
                      <span>
                        {isEn ? giftedSec.statusBadgeEn : giftedSec.statusBadgeAr}
                      </span>
                    </span>
                    <h3 className="text-xl sm:text-2xl font-black text-[#1E1B3A] dark:text-white group-hover:text-emerald-700 dark:group-hover:text-emerald-300 transition-colors">
                      {isEn ? giftedSec.titleEn : giftedSec.titleAr}
                    </h3>
                    <p className="text-xs sm:text-sm text-[#4F5A6E] dark:text-[#C5D8D5] leading-relaxed">
                      {isEn ? giftedSec.descriptionEn : giftedSec.descriptionAr}
                    </p>
                  </div>

                  <div className="p-2 rounded-[22px] bg-white/85 dark:bg-[#132629]/85 border border-emerald-200/70 dark:border-emerald-700/40 shadow-md shrink-0 group-hover:scale-105 transition-transform">
                    <IntelligenceSectionArt slug={giftedSec.slug} size={84} />
                  </div>
                </div>

                {/* Dual-Track Separation Preview */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <div className="p-3.5 rounded-2xl bg-white/85 dark:bg-[#192E32]/85 border border-emerald-200 dark:border-emerald-800/60 space-y-1">
                    <div className="text-xs font-black text-emerald-800 dark:text-emerald-300">
                      {isEn ? "Distinguished Schools Track" : "مسار مدارس المتميزين"}
                    </div>
                    <p className="text-[11px] font-medium text-[#546478] dark:text-[#B8D0CE]">
                      {isEn
                        ? "Logical deduction, pattern fluency & exam readiness."
                        : "تدريب منهجي على اختبارات الذكاء والتحليل لاختبارات القبول."}
                    </p>
                  </div>
                  <div className="p-3.5 rounded-2xl bg-white/85 dark:bg-[#192E32]/85 border border-teal-200 dark:border-teal-800/60 space-y-1">
                    <div className="text-xs font-black text-teal-800 dark:text-teal-300">
                      {isEn ? "Gifted Schools Track" : "مسار مدارس الموهوبين"}
                    </div>
                    <p className="text-[11px] font-medium text-[#546478] dark:text-[#B8D0CE]">
                      {isEn
                        ? "Deep non-routine reasoning & high-ceiling challenges."
                        : "تحديات تفكير عميق ومسائل غير تقليدية للقدرات الفائقة."}
                    </p>
                  </div>
                </div>
              </div>

              <div className="clay-btn-mint w-full py-3 px-5 font-black text-xs sm:text-sm flex items-center justify-between !rounded-2xl">
                <span>{isEn ? giftedSec.ctaEn : giftedSec.ctaAr}</span>
                <DirArrow className="w-4 h-4" />
              </div>
            </Link>

            {/* 4. Academic Acceleration (5 cols) */}
            <Link
              href={accelSec.href}
              onClick={() => playFx("pop")}
              className={`lg:col-span-5 group clay-card p-6 sm:p-7 border-2 ${accelTheme.border} ${accelTheme.cardBg} flex flex-col justify-between gap-5 transition-all duration-300 hover:-translate-y-1.5 hover:shadow-2xl`}
            >
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-2">
                    <span
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-black ${accelTheme.pillBg} ${accelTheme.pillText}`}
                    >
                      <span>
                        {isEn ? accelSec.statusBadgeEn : accelSec.statusBadgeAr}
                      </span>
                    </span>
                    <h3 className="text-xl sm:text-2xl font-black text-[#1E1B3A] dark:text-white group-hover:text-sky-700 dark:group-hover:text-sky-300 transition-colors">
                      {isEn ? accelSec.titleEn : accelSec.titleAr}
                    </h3>
                  </div>

                  <div className="p-1.5 rounded-[20px] bg-white/85 dark:bg-[#13253E]/85 border border-sky-200/70 dark:border-sky-700/40 shadow-md shrink-0 group-hover:scale-105 transition-transform">
                    <IntelligenceSectionArt slug={accelSec.slug} size={76} />
                  </div>
                </div>

                <p className="text-xs sm:text-sm text-[#4F5A6E] dark:text-[#C2D6EB] leading-relaxed">
                  {isEn ? accelSec.descriptionEn : accelSec.descriptionAr}
                </p>

                <div className="pt-2 border-t border-sky-200/50 dark:border-sky-800/40">
                  {renderHighlights(accelSec)}
                </div>
              </div>

              <div className="w-full py-3 px-5 rounded-2xl bg-gradient-to-r from-sky-600 to-blue-600 text-white font-black text-xs sm:text-sm flex items-center justify-between shadow-md">
                <span>{isEn ? accelSec.ctaEn : accelSec.ctaAr}</span>
                <DirArrow className="w-4 h-4" />
              </div>
            </Link>
          </div>
        </section>

        {/* ═══════════════════════════════════════════════════════════
            4. TIER 3 — CHALLENGES ARENA & PERSONAL GROWTH JOURNEY (7 / 5 Split)
           ═══════════════════════════════════════════════════════════ */}
        <section className="space-y-4">
          <div className="px-1">
            <span className="text-xs font-black text-rose-600 dark:text-rose-300">
              {isEn ? "Engagement & Personal Tracking" : "الاستمرارية ومتابعة التطور"}
            </span>
            <h2 className="text-xl sm:text-2xl font-black text-[#1E1B3A] dark:text-white">
              {isEn
                ? "Challenges Arena & Your Growth Journey"
                : "ساحة التحديات ورحلتك الشخصية"}
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* 5. Challenges & Events (7 cols) */}
            <Link
              href={challengesSec.href}
              onClick={() => playFx("pop")}
              className={`lg:col-span-7 group clay-card p-6 sm:p-7 border-2 ${challengesTheme.border} ${challengesTheme.cardBg} flex flex-col justify-between gap-5 transition-all duration-300 hover:-translate-y-1.5 hover:shadow-2xl`}
            >
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-2">
                    <span
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-black ${challengesTheme.pillBg} ${challengesTheme.pillText}`}
                    >
                      <Flame className="w-3 h-3" />
                      <span>
                        {isEn
                          ? challengesSec.statusBadgeEn
                          : challengesSec.statusBadgeAr}
                      </span>
                    </span>
                    <h3 className="text-xl sm:text-2xl font-black text-[#1E1B3A] dark:text-white group-hover:text-rose-600 dark:group-hover:text-rose-300 transition-colors">
                      {isEn ? challengesSec.titleEn : challengesSec.titleAr}
                    </h3>
                    <p className="text-xs sm:text-sm text-[#5E4A5C] dark:text-[#E5C5D2] leading-relaxed">
                      {isEn
                        ? challengesSec.descriptionEn
                        : challengesSec.descriptionAr}
                    </p>
                  </div>

                  <div className="p-2 rounded-[22px] bg-white/85 dark:bg-[#2F1627]/85 border border-rose-200/70 dark:border-rose-700/40 shadow-md shrink-0 group-hover:scale-105 transition-transform">
                    <IntelligenceSectionArt slug={challengesSec.slug} size={82} />
                  </div>
                </div>

                {/* 3 Event Pillars Strip */}
                <div className="grid grid-cols-3 gap-2.5">
                  {[
                    {
                      icon: Flame,
                      ar: "التحدي اليومي",
                      en: "Daily Spark",
                    },
                    {
                      icon: Calendar,
                      ar: "التحدي الأسبوعي",
                      en: "Weekly Quest",
                    },
                    {
                      icon: Trophy,
                      ar: "مسابقات المنصة",
                      en: "Platform Events",
                    },
                  ].map((pill, idx) => {
                    const Icon = pill.icon;
                    return (
                      <div
                        key={idx}
                        className="p-2.5 rounded-2xl bg-white/85 dark:bg-[#2B1726]/85 border border-rose-200/70 dark:border-rose-800/50 text-center space-y-1"
                      >
                        <Icon className="w-4 h-4 mx-auto text-rose-500" />
                        <span className="block text-[11px] font-black text-[#2E1A2B] dark:text-rose-100">
                          {isEn ? pill.en : pill.ar}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="w-full py-3 px-5 rounded-2xl bg-gradient-to-r from-rose-500 to-pink-600 text-white font-black text-xs sm:text-sm flex items-center justify-between shadow-md">
                <span>{isEn ? challengesSec.ctaEn : challengesSec.ctaAr}</span>
                <DirArrow className="w-4 h-4" />
              </div>
            </Link>

            {/* 6. My Growth Journey (5 cols) */}
            <Link
              href={journeySec.href}
              onClick={() => playFx("pop")}
              className={`lg:col-span-5 group clay-card p-6 sm:p-7 border-2 ${journeyTheme.border} ${journeyTheme.cardBg} flex flex-col justify-between gap-5 transition-all duration-300 hover:-translate-y-1.5 hover:shadow-2xl`}
            >
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-2">
                    <span
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-black ${journeyTheme.pillBg} ${journeyTheme.pillText}`}
                    >
                      <span>
                        {isEn ? journeySec.statusBadgeEn : journeySec.statusBadgeAr}
                      </span>
                    </span>
                    <h3 className="text-xl sm:text-2xl font-black text-[#1E1B3A] dark:text-white group-hover:text-brand-600 dark:group-hover:text-brand-300 transition-colors">
                      {isEn ? journeySec.titleEn : journeySec.titleAr}
                    </h3>
                  </div>

                  <div className="p-1.5 rounded-[20px] bg-white/85 dark:bg-[#241B3E]/85 border border-purple-200/70 dark:border-purple-700/40 shadow-md shrink-0 group-hover:scale-105 transition-transform">
                    <IntelligenceSectionArt slug={journeySec.slug} size={76} />
                  </div>
                </div>

                <p className="text-xs sm:text-sm text-[#575182] dark:text-[#C8C3EB] leading-relaxed">
                  {isEn ? journeySec.descriptionEn : journeySec.descriptionAr}
                </p>

                <div className="pt-2 border-t border-purple-200/50 dark:border-purple-800/40">
                  {renderHighlights(journeySec)}
                </div>
              </div>

              <div className="clay-btn-purple w-full py-3 px-5 font-black text-xs sm:text-sm flex items-center justify-between !rounded-2xl">
                <span>{isEn ? journeySec.ctaEn : journeySec.ctaAr}</span>
                <DirArrow className="w-4 h-4" />
              </div>
            </Link>
          </div>
        </section>

        {/* Subtle Continuity Strip to Preserved Legacy Quick Quiz (Zero Deleted Content) */}
        <footer className="clay-card-sm p-4 sm:p-5 bg-white/85 dark:bg-[#1B1838]/85 border border-[#E6E1FA] dark:border-[#322C63] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-brand-50 dark:bg-brand-900/50 text-brand-600 dark:text-brand-300 flex items-center justify-center shrink-0">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-xs sm:text-sm font-black text-[#1E1B3A] dark:text-white">
                {isEn
                  ? "Classic Practice Bank (Previous Version)"
                  : "بنك التدريب السريع (النسخة السابقة المحفوظة)"}
              </h4>
              <p className="text-[11px] text-[#6E6A94] dark:text-[#B3AED6]">
                {isEn
                  ? "Still available alongside the new 6-section ecosystem without losing any previous questions."
                  : "ما زال متاحاً بالكامل بجميع مراحله بجانب المنظومة الجديدة دون حذف أي محتوى سابق."}
              </p>
            </div>
          </div>

          <Link
            href="/intelligence/quiz"
            onClick={() => playFx("pop")}
            className="clay-pill px-4 py-2 text-xs font-black text-brand-700 dark:text-brand-200 inline-flex items-center justify-center gap-1.5 shrink-0 hover:text-brand-600"
          >
            <span>{isEn ? "Open Classic Quiz" : "فتح بنك التدريب السابق"}</span>
            <DirArrow className="w-3.5 h-3.5" />
          </Link>
        </footer>
      </div>
    </ModuleLockedGate>
  );
}
