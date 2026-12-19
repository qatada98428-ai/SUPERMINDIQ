"use client";

import React, { useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { ChevronDown, Sparkles } from "lucide-react";
import { GLASS_SPRING, GLASS_TONES, type GlassSemanticTone } from "./glass-tokens";

/**
 * Compact, Mobile-First Header for Internal Platform Pages.
 * Replaces oversized multi-line hero banners so games & tools start immediately above the fold.
 */
export function CompactPageHeader({
  tone,
  icon,
  title,
  subtitle,
  badge,
  actions,
}: {
  tone: GlassSemanticTone;
  icon: React.ReactNode;
  title: string;
  subtitle?: string;
  badge?: string;
  actions?: React.ReactNode;
}) {
  const spec = GLASS_TONES[tone];

  return (
    <div
      className={`rounded-3xl border px-4 py-3.5 sm:px-5 sm:py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${spec.tileSurface} ${spec.defaultBorder}`}
      style={{
        boxShadow: `0 6px 20px -8px ${spec.softGlowRgba}, inset 0 1px 0 rgba(255,255,255,0.75)`,
      }}
    >
      <div className="flex items-center gap-3 min-w-0">
        <div
          className={`w-11 h-11 rounded-2xl bg-gradient-to-br ${spec.iconGradient} text-white flex items-center justify-center shrink-0 shadow-sm`}
        >
          {icon}
        </div>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-1.5">
            <h1 className="text-base sm:text-xl font-black text-slate-900 dark:text-white truncate">
              {title}
            </h1>
            {badge && (
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-black ${spec.badgeBg}`}>
                {badge}
              </span>
            )}
          </div>
          {subtitle && (
            <p className="text-xs sm:text-sm font-semibold text-slate-600 dark:text-slate-300 line-clamp-1 mt-0.5">
              {subtitle}
            </p>
          )}
        </div>
      </div>

      {actions && <div className="flex flex-wrap items-center gap-2 shrink-0">{actions}</div>}
    </div>
  );
}

/**
 * Progressive Disclosure Container: keeps secondary details, guides, and marketing sections
 * cleanly hidden until requested, reducing visual noise while preserving 100% of content.
 */
export function ProgressiveDisclosure({
  label,
  expandedLabel = "إخفاء التفاصيل",
  tone = "tools",
  defaultOpen = false,
  children,
  className = "",
}: {
  label: string;
  expandedLabel?: string;
  tone?: GlassSemanticTone;
  defaultOpen?: boolean;
  children: React.ReactNode;
  className?: string;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const reduced = useReducedMotion();
  const spec = GLASS_TONES[tone];

  return (
    <div className={`w-full ${className}`}>
      <div className="flex justify-center">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-2xl border text-xs sm:text-sm font-black transition-all active:scale-95 ${
            open
              ? `${spec.selectedSurface} ${spec.selectedBorder} ${spec.textAccent}`
              : `bg-white/85 dark:bg-[#1D1940]/85 ${spec.defaultBorder} text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-[#242050]`
          }`}
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>{open ? expandedLabel : label}</span>
          <ChevronDown
            className={`w-4 h-4 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
          />
        </button>
      </div>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={reduced ? { opacity: 1 } : { opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, height: 0 }}
            transition={GLASS_SPRING}
            className="overflow-hidden"
          >
            <div className="pt-4">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
