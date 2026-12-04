"use client";

import React from "react";
import { ChallengeGlyph } from "./SvgPrimitives";

export interface GridCellItem {
  assetId?: string;
  fill?: string;
  rotationDeg?: number;
  label?: string;
  highlight?: boolean;
  isMissing?: boolean;
}

export interface ShapeGridData {
  variant: "matrix" | "cards";
  rows?: number;
  cols: number;
  cells: GridCellItem[];
  mirrorAxis?: "vertical";
  captionAr?: string;
  captionEn?: string;
}

export function isValidShapeGridData(
  data: Record<string, unknown>
): data is Record<string, unknown> & ShapeGridData {
  return (
    typeof data.cols === "number" &&
    data.cols >= 1 &&
    Array.isArray(data.cells) &&
    data.cells.length >= 2
  );
}

/**
 * Renders sticker matrices, mirror symmetry rugs, and visual card sets
 * (e.g., odd-one-out / spot-the-twin cards) with crisp mathematical clarity.
 */
export function ShapeGridScene({
  data,
  lang = "ar",
}: {
  data: ShapeGridData;
  lang?: "ar" | "en";
}) {
  const caption = lang === "en" ? data.captionEn : data.captionAr;

  if (data.variant === "cards") {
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
        <div className="flex flex-wrap items-center justify-center gap-3">
          {data.cells.map((cell, idx) => (
            <div
              key={idx}
              className="rounded-2xl bg-white dark:bg-[#231E4B] border-2 border-[#DDD5FA] dark:border-[#3F367E] p-3 flex flex-col items-center gap-1.5 shadow-sm min-w-[78px]"
            >
              {cell.label && (
                <span className="px-2 py-0.5 rounded-lg bg-brand-100 dark:bg-brand-900/60 text-brand-800 dark:text-brand-200 text-xs font-black">
                  {cell.label}
                </span>
              )}
              {cell.assetId && (
                <ChallengeGlyph
                  assetId={cell.assetId}
                  fill={cell.fill}
                  rotationDeg={cell.rotationDeg || 0}
                  size={48}
                />
              )}
            </div>
          ))}
        </div>
      </div>
    );
  }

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

      <div className="relative p-3 rounded-2xl bg-white dark:bg-[#1D193E] border-2 border-[#DED6FB] dark:border-[#3E357C] shadow-sm">
        {data.mirrorAxis === "vertical" && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-2 bottom-2 left-1/2 -translate-x-1/2 w-1 border-l-2 border-dashed border-rose-500 z-10"
          />
        )}
        <div
          className="grid gap-2"
          style={{
            gridTemplateColumns: `repeat(${data.cols}, minmax(0, 1fr))`,
          }}
        >
          {data.cells.map((cell, idx) => (
            <div
              key={idx}
              className={`w-12 h-12 sm:w-14 sm:h-14 rounded-xl border flex items-center justify-center ${
                cell.isMissing
                  ? "bg-brand-600 text-white border-amber-300 border-2 font-black text-xl"
                  : cell.highlight
                    ? "bg-amber-50 dark:bg-amber-950/50 border-amber-400"
                    : "bg-[#F8F6FF] dark:bg-[#262152] border-[#E4DDFB] dark:border-[#423882]"
              }`}
            >
              {cell.isMissing ? (
                "?"
              ) : cell.assetId ? (
                <ChallengeGlyph
                  assetId={cell.assetId}
                  fill={cell.fill}
                  rotationDeg={cell.rotationDeg || 0}
                  size={36}
                />
              ) : (
                <span className="text-xs font-black text-[#6E6899]">
                  {cell.label || ""}
                </span>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
