"use client";

import React from "react";
import { ChallengeGlyph } from "./SvgPrimitives";

export interface RulerSceneData {
  objectKind: "pencil" | "crayon" | "ribbon" | "train";
  objectColor: string;
  startCm: number;
  endCm: number;
  rulerMin: number;
  rulerMax: number;
  captionAr?: string;
  captionEn?: string;
}

export function isValidRulerSceneData(
  data: Record<string, unknown>
): data is Record<string, unknown> & RulerSceneData {
  return (
    typeof data.startCm === "number" &&
    typeof data.endCm === "number" &&
    data.endCm > data.startCm
  );
}

/**
 * Illustrated offset/broken centimeter ruler with a pencil, crayon, ribbon, or toy train.
 */
export function RulerScene({
  data,
  lang = "ar",
}: {
  data: RulerSceneData;
  lang?: "ar" | "en";
}) {
  const caption = lang === "en" ? data.captionEn : data.captionAr;
  const span = Math.max(1, data.rulerMax - data.rulerMin);
  const padX = 28;
  const usableW = 364;
  const toX = (cm: number) => padX + ((cm - data.rulerMin) / span) * usableW;
  const x1 = toX(data.startCm);
  const x2 = toX(data.endCm);
  const objW = Math.max(20, x2 - x1);

  const ticks: number[] = [];
  for (let cm = data.rulerMin; cm <= data.rulerMax; cm++) {
    ticks.push(cm);
  }

  return (
    <div dir="ltr" className="w-full py-2 flex flex-col items-center gap-2">
      {caption && (
        <div
          dir={lang === "ar" ? "rtl" : "ltr"}
          className="text-xs font-extrabold text-brand-700 dark:text-brand-200 px-3 py-1 rounded-full bg-brand-50 dark:bg-brand-900/40"
        >
          {caption}
        </div>
      )}

      <svg
        viewBox="0 0 420 150"
        className="w-full max-w-[420px] h-auto select-none"
      >
        {/* Guide dashed drop lines */}
        <line
          x1={x1}
          y1="42"
          x2={x1}
          y2="92"
          stroke="#6344F5"
          strokeWidth="2"
          strokeDasharray="4 3"
        />
        <line
          x1={x2}
          y1="42"
          x2={x2}
          y2="92"
          stroke="#6344F5"
          strokeWidth="2"
          strokeDasharray="4 3"
        />

        {/* Illustrated Object */}
        {data.objectKind === "pencil" ? (
          <g>
            {/* Eraser */}
            <rect
              x={x1}
              y="32"
              width="14"
              height="24"
              rx="4"
              fill="#FB7185"
              stroke="#1E1B3A"
              strokeWidth="2"
            />
            {/* Body */}
            <rect
              x={x1 + 12}
              y="32"
              width={Math.max(12, objW - 28)}
              height="24"
              fill={data.objectColor}
              stroke="#1E1B3A"
              strokeWidth="2"
            />
            {/* Tip */}
            <polygon
              points={`${x2 - 16},32 ${x2},44 ${x2 - 16},56`}
              fill="#FDE68A"
              stroke="#1E1B3A"
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <polygon
              points={`${x2 - 6},39.5 ${x2},44 ${x2 - 6},48.5`}
              fill="#1E1B3A"
            />
          </g>
        ) : (
          <g>
            <rect
              x={x1}
              y="32"
              width={objW}
              height="24"
              rx="8"
              fill={data.objectColor}
              stroke="#1E1B3A"
              strokeWidth="2.2"
            />
            <rect
              x={x1 + 8}
              y="37"
              width={Math.max(8, objW - 16)}
              height="6"
              rx="3"
              fill="#FFFFFF"
              fillOpacity="0.35"
            />
          </g>
        )}

        {/* Ruler bar */}
        <rect
          x="14"
          y="88"
          width="392"
          height="46"
          rx="8"
          fill="#FEF3C7"
          stroke="#92400E"
          strokeWidth="2.4"
        />

        {ticks.map((cm) => {
          const tx = toX(cm);
          return (
            <g key={cm}>
              <line
                x1={tx}
                y1="88"
                x2={tx}
                y2="106"
                stroke="#78350F"
                strokeWidth="2.2"
              />
              <text
                x={tx}
                y="124"
                textAnchor="middle"
                fill="#78350F"
                fontSize="12"
                fontWeight="900"
                fontFamily="sans-serif"
              >
                {cm}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

export interface SeesawComparison {
  leftAsset: string;
  leftLabelAr: string;
  leftLabelEn: string;
  rightAsset: string;
  rightLabelAr: string;
  rightLabelEn: string;
  /** -1 = left heavier (tilts left down), 1 = right heavier (tilts right down), 0 = equal */
  tilt: -1 | 0 | 1;
}

export interface WeightComparisonData {
  scales: SeesawComparison[];
}

export function isValidWeightComparisonData(
  data: Record<string, unknown>
): data is Record<string, unknown> & WeightComparisonData {
  return Array.isArray(data.scales) && data.scales.length >= 1;
}

/**
 * Renders 1 or 2 friendly seesaw scales comparing cute illustrated animals/toys.
 */
export function WeightComparisonScene({
  data,
  lang = "ar",
}: {
  data: WeightComparisonData;
  lang?: "ar" | "en";
}) {
  return (
    <div
      dir="ltr"
      className="w-full py-1 grid grid-cols-1 sm:grid-cols-2 gap-3"
    >
      {data.scales.map((sc, idx) => {
        const leftY = sc.tilt === -1 ? 10 : sc.tilt === 1 ? -10 : 0;
        const rightY = -leftY;
        const rot = sc.tilt === -1 ? -8 : sc.tilt === 1 ? 8 : 0;

        return (
          <div
            key={idx}
            className="rounded-2xl bg-white/90 dark:bg-[#1E1A42] border border-[#E4DDFB] dark:border-[#3A3275] p-3 flex flex-col items-center gap-2"
          >
            <div className="w-full flex items-end justify-between px-4 min-h-[78px]">
              <div
                className="flex flex-col items-center gap-1 transition-transform"
                style={{ transform: `translateY(${leftY}px)` }}
              >
                <ChallengeGlyph assetId={sc.leftAsset} size={46} />
                <span className="text-[11px] font-black text-[#1E1B3A] dark:text-white">
                  {lang === "en" ? sc.leftLabelEn : sc.leftLabelAr}
                </span>
              </div>

              <div
                className="flex flex-col items-center gap-1 transition-transform"
                style={{ transform: `translateY(${rightY}px)` }}
              >
                <ChallengeGlyph assetId={sc.rightAsset} size={46} />
                <span className="text-[11px] font-black text-[#1E1B3A] dark:text-white">
                  {lang === "en" ? sc.rightLabelEn : sc.rightLabelAr}
                </span>
              </div>
            </div>

            <svg viewBox="0 0 220 34" className="w-full max-w-[210px] h-8">
              <g transform={`rotate(${rot} 110 14)`}>
                <rect
                  x="16"
                  y="10"
                  width="188"
                  height="8"
                  rx="4"
                  fill="#F59E0B"
                  stroke="#78350F"
                  strokeWidth="2"
                />
              </g>
              <polygon
                points="110,16 126,32 94,32"
                fill="#6344F5"
                stroke="#1E1B3A"
                strokeWidth="2"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        );
      })}
    </div>
  );
}

export interface StackTower {
  labelAr: string;
  labelEn: string;
  blocks: number;
  color: string;
}

export interface StackSceneData {
  towers: StackTower[];
}

export function isValidStackSceneData(
  data: Record<string, unknown>
): data is Record<string, unknown> & StackSceneData {
  return Array.isArray(data.towers) && data.towers.length >= 2;
}

/**
 * Renders side-by-side colorful stacked block towers for visual height/equalization puzzles.
 */
export function StackScene({
  data,
  lang = "ar",
}: {
  data: StackSceneData;
  lang?: "ar" | "en";
}) {
  return (
    <div
      dir="ltr"
      className="w-full py-2 flex items-end justify-center gap-6 sm:gap-10 min-h-[160px]"
    >
      {data.towers.map((tower, tIdx) => (
        <div key={tIdx} className="flex flex-col items-center gap-2">
          <div className="flex flex-col-reverse gap-1">
            {Array.from({ length: tower.blocks }).map((_, bIdx) => (
              <div
                key={bIdx}
                className="w-16 sm:w-20 h-5 rounded-lg border-2 border-[#1E1B3A] shadow-sm"
                style={{ backgroundColor: tower.color }}
              />
            ))}
          </div>
          <span className="px-3 py-1 rounded-full bg-white dark:bg-white/10 border border-[#DED6FB] dark:border-white/15 text-xs font-black text-[#1E1B3A] dark:text-white">
            {lang === "en" ? tower.labelEn : tower.labelAr}
          </span>
        </div>
      ))}
    </div>
  );
}
