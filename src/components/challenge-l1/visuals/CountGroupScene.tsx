"use client";

import React from "react";
import { ChallengeGlyph } from "./SvgPrimitives";

export interface ChoiceGroupsVisualData {
  mode: "choice-groups";
  assetId: string;
  conditionLabelAr: string;
  conditionLabelEn?: string;
  groups: { id: string; values: number[] }[];
}

export interface EqualContainersVisualData {
  mode: "equal-containers";
  leftTitleAr: string;
  leftTitleEn?: string;
  rightTitleAr: string;
  rightTitleEn?: string;
  leftParts: ({ kind: "unknown"; label: string; assetId: string } | { kind: "count"; count: number; assetId: string })[];
  rightParts: ({ kind: "unknown"; label: string; assetId: string } | { kind: "count"; count: number; assetId: string })[];
}

export interface SumDiffBarsVisualData {
  mode: "sum-diff-bars";
  assetId: string;
  sum: number;
  diff: number;
  leftLabelAr: string;
  rightLabelAr: string;
  leftLabelEn?: string;
  rightLabelEn?: string;
  highlightTarget: "larger" | "smaller" | "pair";
}

export interface SharingTrayVisualData {
  mode: "sharing-tray";
  itemAssetId: string;
  containerAssetId: string;
  totalItems: number;
  containerCount: number;
  groupRuleLabelAr: string;
  groupRuleLabelEn?: string;
}

export interface TwoGroupLegendVisualData {
  mode: "two-group-legend";
  itemA: {
    assetId: string;
    nameAr: string;
    nameEn: string;
    units: number;
    unitNameAr: string;
    unitNameEn: string;
  };
  itemB: {
    assetId: string;
    nameAr: string;
    nameEn: string;
    units: number;
    unitNameAr: string;
    unitNameEn: string;
  };
  totalCount: number;
  totalUnits: number;
  collectiveAr: string;
  collectiveEn: string;
  unitNameAr: string;
  unitNameEn: string;
}

export type CountGroupData =
  | ChoiceGroupsVisualData
  | EqualContainersVisualData
  | SumDiffBarsVisualData
  | SharingTrayVisualData
  | TwoGroupLegendVisualData;

export function isValidCountGroupData(data: unknown): data is CountGroupData {
  if (!data || typeof data !== "object") return false;
  const mode = (data as { mode?: string }).mode;
  return (
    mode === "choice-groups" ||
    mode === "equal-containers" ||
    mode === "sum-diff-bars" ||
    mode === "sharing-tray" ||
    mode === "two-group-legend"
  );
}

/**
 * Dynamic CountGroup visual component supporting all NUM concrete scenarios.
 * Strictly renders givens from validated parameters without revealing answers.
 */
export function CountGroupScene({
  data,
  lang = "ar",
}: {
  data: CountGroupData;
  lang?: "ar" | "en";
}) {
  const isEn = lang === "en";

  // ── 1. L1-NUM-01: 5 Numbered Illustrated Groups + Condition Gate ─────────
  if (data.mode === "choice-groups") {
    const condLabel = isEn
      ? data.conditionLabelEn || data.conditionLabelAr
      : data.conditionLabelAr;

    return (
      <div className="w-full space-y-3.5">
        <div className="flex justify-center">
          <div
            dir={isEn ? "ltr" : "rtl"}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-gradient-to-r from-[#6344F5] to-[#8E72FF] text-white text-xs sm:text-sm font-black shadow-md"
          >
            <ChallengeGlyph assetId={data.assetId} size={24} />
            <span>{isEn ? `Rule: ${condLabel}` : `الشرط: ${condLabel}`}</span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {data.groups.map((grp) => (
            <div
              key={grp.id}
              className="rounded-2xl bg-white dark:bg-[#231F48] border-2 border-[#E3DEF9] dark:border-[#393372] p-2.5 shadow-sm flex flex-col gap-2"
            >
              <div className="flex items-center justify-between">
                <span className="w-7 h-7 rounded-xl bg-[#EFEBFD] dark:bg-[#322B66] text-brand-700 dark:text-brand-200 font-mono font-black text-xs flex items-center justify-center">
                  {grp.id}
                </span>
                <span className="text-[10px] font-bold text-[#6E6A94] dark:text-[#A9A2D4]">
                  {grp.values.length} {isEn ? "items" : "بطاقات"}
                </span>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-1.5 py-0.5">
                {grp.values.map((val, idx) => (
                  <div
                    key={idx}
                    className="relative flex flex-col items-center bg-[#F8F6FF] dark:bg-[#191638] border border-[#E5E0FA] dark:border-[#332E63] rounded-xl px-2 py-1"
                  >
                    <ChallengeGlyph assetId={data.assetId} size={26} />
                    <span className="font-mono font-black text-sm text-[#1E1B3A] dark:text-white leading-tight tabular-nums">
                      {val}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // ── 2. L1-NUM-02: Two Equal Fruit Baskets (Known Fruits + Mystery Bag) ───
  if (data.mode === "equal-containers") {
    const renderParts = (
      parts: EqualContainersVisualData["leftParts"]
    ) => (
      <div className="flex flex-wrap items-center justify-center gap-2.5">
        {parts.map((part, idx) => {
          if (part.kind === "unknown") {
            return (
              <div
                key={`u-${idx}`}
                className="flex flex-col items-center justify-center px-3.5 py-2.5 rounded-2xl bg-gradient-to-b from-[#977BFF] to-[#5032DC] text-white border-2 border-[#D6CBFF] shadow-md"
              >
                <ChallengeGlyph assetId={part.assetId} size={34} />
                <span className="font-mono font-black text-xl text-amber-300 leading-none mt-1">
                  {part.label}
                </span>
              </div>
            );
          }

          // Render exact individual fruits up to 12, or crisp grouped medallion when larger
          const drawAll = part.count <= 12;
          return (
            <div
              key={`c-${idx}`}
              className="flex flex-col items-center gap-1 bg-[#FFF9ED] dark:bg-[#262044] border border-amber-200 dark:border-amber-700/50 rounded-2xl px-3 py-2"
            >
              {drawAll ? (
                <div className="flex flex-wrap items-center justify-center gap-1 max-w-[140px]">
                  {Array.from({ length: part.count }).map((_, i) => (
                    <ChallengeGlyph key={i} assetId={part.assetId} size={22} />
                  ))}
                </div>
              ) : (
                <ChallengeGlyph assetId={part.assetId} size={36} />
              )}
              <span className="px-2 py-0.5 rounded-full bg-amber-400/25 text-amber-900 dark:text-amber-200 font-mono font-black text-xs tabular-nums">
                {part.count}
              </span>
            </div>
          );
        })}
      </div>
    );

    return (
      <div className="w-full max-w-xl mx-auto flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4">
        <div className="flex-1 w-full rounded-2xl bg-white dark:bg-[#231F48] border-2 border-[#E3DEF9] dark:border-[#3A3472] p-3.5 shadow-sm space-y-2.5 text-center">
          <div className="text-xs font-black text-brand-700 dark:text-brand-200">
            {isEn ? data.leftTitleEn || data.leftTitleAr : data.leftTitleAr}
          </div>
          {renderParts(data.leftParts)}
        </div>

        <div className="w-11 h-11 rounded-full bg-gradient-to-b from-amber-300 to-amber-500 text-slate-950 font-mono font-black text-2xl flex items-center justify-center shadow-md shrink-0 border-2 border-white dark:border-amber-200">
          =
        </div>

        <div className="flex-1 w-full rounded-2xl bg-white dark:bg-[#231F48] border-2 border-[#E3DEF9] dark:border-[#3A3472] p-3.5 shadow-sm space-y-2.5 text-center">
          <div className="text-xs font-black text-brand-700 dark:text-brand-200">
            {isEn ? data.rightTitleEn || data.rightTitleAr : data.rightTitleAr}
          </div>
          {renderParts(data.rightParts)}
        </div>
      </div>
    );
  }

  // ── 3. L1-NUM-03: Sum & Difference Comparison Schematic (Zero Leakage) ───
  if (data.mode === "sum-diff-bars") {
    const leftLabel = isEn ? data.leftLabelEn || data.leftLabelAr : data.leftLabelAr;
    const rightLabel = isEn ? data.rightLabelEn || data.rightLabelAr : data.rightLabelAr;

    return (
      <div className="w-full max-w-md mx-auto space-y-4">
        {/* Total Sum Banner */}
        <div className="flex justify-center">
          <div
            dir={isEn ? "ltr" : "rtl"}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-2xl bg-gradient-to-r from-[#6344F5] to-[#7C5CFC] text-white text-xs sm:text-sm font-black shadow-md"
          >
            <span>{isEn ? "Total Together:" : "المجموع معاً:"}</span>
            <span className="font-mono text-lg text-amber-300 tabular-nums">
              {data.sum}
            </span>
          </div>
        </div>

        {/* Two Schematic Bar Containers (fixed non-answer-leaking proportions) */}
        <div className="space-y-3 bg-white dark:bg-[#231F48] border-2 border-[#E3DEF9] dark:border-[#3A3472] rounded-2xl p-4 shadow-sm">
          {/* Larger Bar */}
          <div className="space-y-1">
            <div className="flex items-center justify-between text-xs font-black text-[#1E1B3A] dark:text-white">
              <span className="flex items-center gap-1.5">
                <ChallengeGlyph assetId={data.assetId} size={24} />
                <span>{leftLabel}</span>
              </span>
              {data.highlightTarget === "larger" && (
                <span className="px-2 py-0.5 rounded-lg bg-amber-400 text-slate-950 text-[10px] font-black">
                  {isEn ? "Find ?" : "المطلوب ?"}
                </span>
              )}
            </div>
            <div className="w-full h-10 rounded-xl bg-[#F3F0FF] dark:bg-[#191638] p-1 flex items-center gap-1">
              <div className="h-full w-[62%] rounded-lg bg-gradient-to-r from-[#7C5CFC] to-[#6344F5] flex items-center justify-center text-white font-mono font-black text-sm shadow-inner">
                ?
              </div>
              <div className="h-full w-[38%] rounded-lg bg-gradient-to-r from-amber-400 to-amber-500 flex items-center justify-center text-slate-950 font-mono font-black text-sm shadow-sm">
                +{data.diff}
              </div>
            </div>
          </div>

          {/* Smaller Bar */}
          <div className="space-y-1">
            <div className="flex items-center justify-between text-xs font-black text-[#1E1B3A] dark:text-white">
              <span className="flex items-center gap-1.5">
                <ChallengeGlyph assetId={data.assetId} size={24} />
                <span>{rightLabel}</span>
              </span>
              {data.highlightTarget === "smaller" && (
                <span className="px-2 py-0.5 rounded-lg bg-amber-400 text-slate-950 text-[10px] font-black">
                  {isEn ? "Find ?" : "المطلوب ?"}
                </span>
              )}
            </div>
            <div className="w-full h-10 rounded-xl bg-[#F3F0FF] dark:bg-[#191638] p-1 flex items-center">
              <div className="h-full w-[62%] rounded-lg bg-gradient-to-r from-[#3CC8B4] to-[#0D9488] flex items-center justify-center text-white font-mono font-black text-sm shadow-inner">
                ?
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ── 4. L1-NUM-04: Exact Item Sharing Tray + Empty Containers ─────────────
  if (data.mode === "sharing-tray") {
    const ruleLabel = isEn
      ? data.groupRuleLabelEn || data.groupRuleLabelAr
      : data.groupRuleLabelAr;
    const itemSize = data.totalItems > 24 ? 24 : data.totalItems > 14 ? 28 : 32;

    return (
      <div className="w-full max-w-lg mx-auto space-y-3.5">
        {/* Exact N Items Tray (Uniform Grid — never pre-grouped by quotient) */}
        <div className="rounded-2xl bg-white dark:bg-[#231F48] border-2 border-[#E3DEF9] dark:border-[#3A3472] p-3.5 shadow-sm space-y-2.5">
          <div
            dir={isEn ? "ltr" : "rtl"}
            className="flex items-center justify-between text-xs font-black text-[#4E4680] dark:text-[#D5D0F2]"
          >
            <span>{isEn ? "Total items to share:" : "العدد الكلي للتوزيع:"}</span>
            <span className="px-2.5 py-0.5 rounded-full bg-brand-100 dark:bg-brand-900/60 text-brand-700 dark:text-brand-200 font-mono tabular-nums">
              {data.totalItems}
            </span>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-1.5 p-2 rounded-xl bg-[#FAF8FF] dark:bg-[#191638]">
            {Array.from({ length: data.totalItems }).map((_, idx) => (
              <ChallengeGlyph
                key={idx}
                assetId={data.itemAssetId}
                size={itemSize}
              />
            ))}
          </div>
        </div>

        {/* Empty Target Containers */}
        <div className="flex flex-col items-center gap-2">
          <span
            dir={isEn ? "ltr" : "rtl"}
            className="px-3 py-1 rounded-full bg-amber-100 dark:bg-amber-950/60 text-amber-900 dark:text-amber-200 text-xs font-black border border-amber-300/70 dark:border-amber-700/60"
          >
            {ruleLabel}
          </span>
          <div className="flex flex-wrap items-center justify-center gap-2.5">
            {Array.from({ length: data.containerCount }).map((_, idx) => (
              <div
                key={idx}
                className="flex flex-col items-center justify-center w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-white dark:bg-[#231F48] border-2 border-dashed border-brand-400/70 dark:border-brand-500/60 shadow-xs"
              >
                <ChallengeGlyph assetId={data.containerAssetId} size={36} />
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // ── 5. L1-NUM-05: Two-Group Rate Legend + Totals Card (Zero Leakage) ─────
  return (
    <div className="w-full max-w-lg mx-auto space-y-3.5">
      {/* Two Illustrated Item-Rate Cards */}
      <div className="grid grid-cols-2 gap-3">
        {[data.itemA, data.itemB].map((item, idx) => (
          <div
            key={idx}
            dir={isEn ? "ltr" : "rtl"}
            className="rounded-2xl bg-white dark:bg-[#231F48] border-2 border-[#E3DEF9] dark:border-[#3A3472] p-3 sm:p-4 shadow-sm flex flex-col items-center text-center gap-1.5"
          >
            <ChallengeGlyph assetId={item.assetId} size={56} />
            <span className="text-xs sm:text-sm font-black text-[#1E1B3A] dark:text-white">
              {isEn ? item.nameEn : item.nameAr}
            </span>
            <span className="px-3 py-1 rounded-full bg-brand-100 dark:bg-brand-900/60 text-brand-800 dark:text-brand-200 text-xs font-black font-mono">
              {item.units} {isEn ? item.unitNameEn : item.unitNameAr}
            </span>
          </div>
        ))}
      </div>

      {/* Totals Summary Bar */}
      <div className="grid grid-cols-2 gap-3">
        <div
          dir={isEn ? "ltr" : "rtl"}
          className="rounded-2xl bg-gradient-to-br from-[#6344F5] to-[#4126B8] text-white p-3 text-center shadow-md"
        >
          <span className="text-[11px] font-bold text-white/85 block">
            {isEn ? `Total ${data.collectiveEn}` : `إجمالي الـ${data.collectiveAr}`}
          </span>
          <span className="font-mono text-2xl sm:text-3xl font-black text-amber-300 tabular-nums">
            {data.totalCount}
          </span>
        </div>

        <div
          dir={isEn ? "ltr" : "rtl"}
          className="rounded-2xl bg-gradient-to-br from-amber-400 to-amber-500 text-slate-950 p-3 text-center shadow-md"
        >
          <span className="text-[11px] font-black text-slate-900/80 block">
            {isEn ? `Total ${data.unitNameEn}` : `مجموع الـ${data.unitNameAr}`}
          </span>
          <span className="font-mono text-2xl sm:text-3xl font-black tabular-nums">
            {data.totalUnits}
          </span>
        </div>
      </div>
    </div>
  );
}
