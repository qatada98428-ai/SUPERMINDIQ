"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, ArrowLeft, Sparkles } from "lucide-react";
import {
  INTELLIGENCE_SECTIONS,
  getIntelligenceSection,
  type IntelligenceSectionSlug,
} from "@/lib/intelligence/sections";
import { IntelligenceSectionArt } from "./IntelligenceSectionArt";
import { getIntelligenceSectionTheme } from "./sectionThemes";
import ModuleLockedGate from "@/components/common/ModuleLockedGate";
import { useApp } from "@/context/AppContext";

export interface IntelligenceSectionLayoutProps {
  slug: IntelligenceSectionSlug;
  heroAction?: React.ReactNode;
  compactMode?: boolean;
  children: React.ReactNode;
}

/**
 * Unified, extensible shell for all 6 sections of the SUPER MIND
 * Intelligence Ecosystem. Supports RTL/LTR, Light/Dark, mobile/desktop,
 * and smooth sibling navigation between the 6 pillars.
 */
export function IntelligenceSectionLayout({
  slug,
  heroAction,
  compactMode = false,
  children,
}: IntelligenceSectionLayoutProps) {
  const { language, playFx } = useApp();
  const isEn = language === "en";
  const section = getIntelligenceSection(slug);
  const theme = getIntelligenceSectionTheme(slug);

  return (
    <ModuleLockedGate
      moduleId="intelligence"
      moduleNameAr="أسئلة وتحديات الذكاء"
      moduleIcon="🧩"
    >
      <div
        dir={isEn ? "ltr" : "rtl"}
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-9 space-y-7"
      >
        {/* Top Breadcrumb + Quick Sibling Pillar Switcher */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex items-center gap-2 flex-wrap text-xs font-bold">
            <Link
              href="/intelligence"
              onClick={() => playFx("pop")}
              className="clay-pill px-3.5 py-2 text-brand-700 dark:text-brand-200 inline-flex items-center gap-1.5 hover:text-brand-600"
            >
              {isEn ? (
                <ArrowLeft className="w-3.5 h-3.5" />
              ) : (
                <ArrowRight className="w-3.5 h-3.5" />
              )}
              <span>
                {isEn
                  ? "Back to Intelligence Hub"
                  : "العودة لمنظومة الذكاء"}
              </span>
            </Link>
            <span className="text-slate-400">/</span>
            <span className="text-[#1E1B3A] dark:text-white font-black">
              {isEn ? section.titleEn : section.titleAr}
            </span>
          </div>

          {/* 6-Section Compact Switcher Pills */}
          <nav
            aria-label={isEn ? "Intelligence Sections" : "أقسام منظومة الذكاء"}
            className="flex items-center gap-1.5 overflow-x-auto pb-1"
          >
            {INTELLIGENCE_SECTIONS.map((item) => {
              const active = item.slug === slug;
              return (
                <Link
                  key={item.slug}
                  href={item.href}
                  onClick={() => playFx("click")}
                  className={`px-3 py-1.5 rounded-xl text-[11px] font-black whitespace-nowrap transition-all ${
                    active
                      ? "clay-btn-purple !rounded-xl shadow-sm"
                      : "clay-pill text-[#554E82] dark:text-[#CFC9F5] hover:text-brand-600"
                  }`}
                >
                  {isEn ? item.titleEn : item.titleAr}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Section Signature Hero Banner (hidden in focused compact gameplay mode) */}
        {!compactMode && (
        <section
          style={{ backgroundImage: theme.heroFallbackStyle }}
          className={`relative overflow-hidden rounded-[30px] ${theme.heroBg} text-white p-6 sm:p-9 shadow-[0_22px_45px_-14px_rgba(68,52,138,0.42)] border border-white/25`}
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-16 -end-16 w-72 h-72 rounded-full bg-white/15 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-16 -start-10 w-64 h-64 rounded-full bg-black/15 blur-3xl"
          />

          <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="max-w-3xl space-y-3.5">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/20 backdrop-blur-sm border border-white/30 text-xs font-black text-amber-100">
                <Sparkles className="w-3.5 h-3.5 text-amber-200" />
                <span>
                  {isEn ? section.statusBadgeEn : section.statusBadgeAr}
                </span>
              </div>

              <h1 className="text-2xl sm:text-4xl font-black tracking-tight leading-tight">
                {isEn ? section.titleEn : section.titleAr}
              </h1>

              <p className="text-sm sm:text-base text-white/90 leading-relaxed max-w-2xl">
                {isEn ? section.descriptionEn : section.descriptionAr}
              </p>

              {heroAction && <div className="pt-2">{heroAction}</div>}
            </div>

            <div className="self-center md:self-auto shrink-0 p-3.5 rounded-[28px] bg-white/18 backdrop-blur-md border border-white/30 shadow-xl">
              <IntelligenceSectionArt slug={slug} size={112} />
            </div>
          </div>
        </section>
        )}

        {/* Extensible Section Content */}
        <div className="space-y-6">{children}</div>
      </div>
    </ModuleLockedGate>
  );
}
