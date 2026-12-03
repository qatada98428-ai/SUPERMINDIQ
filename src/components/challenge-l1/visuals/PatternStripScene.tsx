"use client";

import React from "react";
import { ChallengeGlyph } from "./SvgPrimitives";

export interface PatternToken {
  assetId: string;
  fill?: string;
  label?: string;
  isMissing?: boolean;
}

export interface PatternStripData {
  mode: "necklace" | "train" | "tiles";
  items: PatternToken[];
  captionAr?: string;
  captionEn?: string;
}

export function isValidPatternStripData(
  data: Record<string, unknown>
): data is Record<string, unknown> & PatternStripData {
  return Array.isArray(data.items) && data.items.length >= 4;
}

/**
 * Renders colorful visual pattern sequences (beads, train cars, or garden tiles)
 * with clear numbering and a glowing "?" slot for the missing item.
 */
export function PatternStripScene({
  data,
  lang = "ar",
}: {
  data: PatternStripData;
  lang?: "ar" | "en";
}) {
  const caption = lang === "en" ? data.captionEn : data.captionAr;

  return (
    <div dir="ltr" className="w-full py-2 flex flex-col items-center gap-3">
      {caption && (
        <div
          dir={lang === "ar" ? "rtl" : "ltr"}
          className="text-xs font-extrabold text-brand-700 dark:text-brand-200 px-3 py-1 rounded-full bg-brand-50 dark:bg-brand-900/40"
        >
          {caption}
        </div>
      )}

      <div className="relative w-full flex flex-wrap items-center justify-center gap-2 sm:gap-2.5 px-2 py-3 rounded-2xl bg-white/90 dark:bg-[#1D193E] border border-[#E5DFFB] dark:border-[#393170]">
        {data.items.map((item, idx) => (
          <div key={idx} className="flex flex-col items-center gap-1">
            <div
              className={`w-12 h-12 sm:w-14 sm:h-14 rounded-2xl border-2 flex items-center justify-center shadow-sm transition-transform ${
                item.isMissing
                  ? "bg-gradient-to-br from-brand-500 to-purple-600 border-amber-300 text-white animate-pulse"
                  : "bg-[#FAF8FF] dark:bg-[#262152] border-[#DED6FB] dark:border-[#433A85]"
              }`}
            >
              {item.isMissing ? (
                <span className="text-2xl font-black">?</span>
              ) : (
                <ChallengeGlyph
                  assetId={item.assetId}
                  fill={item.fill}
                  size={38}
                />
              )}
            </div>
            <span className="text-[10px] font-black text-[#6E6899] dark:text-[#B4AEDB]">
              {idx + 1}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
