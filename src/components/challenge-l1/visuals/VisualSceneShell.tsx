"use client";

import React from "react";
import { AlertTriangle } from "lucide-react";
import type { VisualSpec } from "@/lib/challenge-l1/types";
import { validateVisualSpec } from "@/lib/challenge-l1/validator";

export interface VisualSceneShellProps {
  visual: VisualSpec;
  children: React.ReactNode;
  className?: string;
}

/**
 * Standardized Fail-Closed container for all Level 1 visual components.
 *
 * Guarantees (VISUAL-SYSTEM.md):
 * 1. Validates VisualSpec before rendering; rejects invalid scenes instead of showing broken math.
 * 2. Preserves LTR mathematical coordinates (`dir="ltr"`) inside RTL Arabic pages.
 * 3. Uses SUPER MIND Claymorphism light/dark surface tokens.
 * 4. Exposes accessible description of givens ONLY (`aria-label`).
 */
export function VisualSceneShell({
  visual,
  children,
  className = "",
}: VisualSceneShellProps) {
  const issues = validateVisualSpec(visual);

  if (issues.length > 0) {
    return (
      <div
        role="alert"
        className="w-full rounded-3xl border-2 border-dashed border-rose-300 dark:border-rose-700 bg-rose-50/80 dark:bg-rose-950/40 p-5 flex items-center justify-center gap-3 text-rose-800 dark:text-rose-200 text-xs sm:text-sm font-bold"
      >
        <AlertTriangle className="w-5 h-5 shrink-0 text-rose-500" />
        <span>تعذر عرض المشهد البصري لعدم اكتمال معطيات السؤال (حماية الدقة الرياضية).</span>
      </div>
    );
  }

  return (
    <figure
      dir="ltr"
      role="img"
      aria-label={visual.ariaLabelAr}
      className={`w-full rounded-[24px] bg-gradient-to-b from-[#FCFBFF] via-[#F5F2FF] to-[#EDE8FD] dark:from-[#1D1A3E] dark:via-[#171434] dark:to-[#121029] border border-[#E4DFF9] dark:border-[#342F68] shadow-[inset_0_2px_6px_rgba(99,68,245,0.08)] p-4 sm:p-6 flex items-center justify-center overflow-x-auto select-none ${className}`}
    >
      {children}
    </figure>
  );
}
