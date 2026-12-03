"use client";

import React from "react";
import { ChallengeGlyph } from "./SvgPrimitives";

/* ═══════════════════════════════════════════════════════════════════
   1. MIRROR BOX SCENE (Laser Beam + 45° Mirrors / and \)
   ═══════════════════════════════════════════════════════════════════ */
export interface MirrorBoxData {
  rows: number;
  cols: number;
  /** "/" or "\" or "" per cell [r][c] */
  mirrors: string[][];
  entryRow: number;
  /** Exit letters mapped to boundary ports */
  exits: { label: string; side: "top" | "bottom" | "right"; index: number }[];
  captionAr?: string;
  captionEn?: string;
}

export function isValidMirrorBoxData(
  data: Record<string, unknown>
): data is Record<string, unknown> & MirrorBoxData {
  return (
    typeof data.rows === "number" &&
    typeof data.cols === "number" &&
    Array.isArray(data.mirrors)
  );
}

export function MirrorBoxScene({
  data,
  lang = "ar",
}: {
  data: MirrorBoxData;
  lang?: "ar" | "en";
}) {
  const caption = lang === "en" ? data.captionEn : data.captionAr;
  const cell = 56;
  const padL = 56;
  const padT = 34;
  const w = padL + data.cols * cell + 52;
  const h = padT + data.rows * cell + 40;
  const entryY = padT + data.entryRow * cell + cell / 2;

  return (
    <div dir="ltr" className="w-full py-1 flex flex-col items-center gap-2">
      {caption && (
        <div
          dir={lang === "ar" ? "rtl" : "ltr"}
          className="text-xs font-extrabold text-brand-700 dark:text-brand-200 px-3 py-1 rounded-full bg-brand-50 dark:bg-brand-900/40"
        >
          {caption}
        </div>
      )}

      <svg
        viewBox={`0 0 ${w} ${h}`}
        className="w-full max-w-[340px] h-auto max-h-[220px] select-none"
      >
        {/* Outer Chamber Box */}
        <rect
          x={padL}
          y={padT}
          width={data.cols * cell}
          height={data.rows * cell}
          rx="10"
          fill="#FFFFFF"
          stroke="#1E1B3A"
          strokeWidth="3"
        />

        {/* Subtle guide dotted grid lines */}
        {Array.from({ length: data.rows }).map((_, r) => (
          <line
            key={`hr-${r}`}
            x1={padL}
            y1={padT + r * cell + cell / 2}
            x2={padL + data.cols * cell}
            y2={padT + r * cell + cell / 2}
            stroke="#CBD5E1"
            strokeWidth="1.4"
            strokeDasharray="4 4"
          />
        ))}
        {Array.from({ length: data.cols }).map((_, c) => (
          <line
            key={`hc-${c}`}
            x1={padL + c * cell + cell / 2}
            y1={padT}
            x2={padL + c * cell + cell / 2}
            y2={padT + data.rows * cell}
            stroke="#CBD5E1"
            strokeWidth="1.4"
            strokeDasharray="4 4"
          />
        ))}

        {/* 45-degree Mirrors */}
        {data.mirrors.map((rowArr, r) =>
          rowArr.map((m, c) => {
            if (m !== "/" && m !== "\\") return null;
            const cx = padL + c * cell + cell / 2;
            const cy = padT + r * cell + cell / 2;
            const d = 16;
            const x1 = m === "/" ? cx - d : cx - d;
            const y1 = m === "/" ? cy + d : cy - d;
            const x2 = m === "/" ? cx + d : cx + d;
            const y2 = m === "/" ? cy - d : cy + d;
            return (
              <g key={`${r}-${c}`}>
                <line
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke="#38BDF8"
                  strokeWidth="6"
                  strokeLinecap="round"
                  strokeOpacity="0.45"
                />
                <line
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke="#1E1B3A"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                />
              </g>
            );
          })
        )}

        {/* Incoming Laser Arrow */}
        <line
          x1="10"
          y1={entryY}
          x2={padL - 4}
          y2={entryY}
          stroke="#F43F5E"
          strokeWidth="4.5"
          strokeLinecap="round"
        />
        <polygon
          points={`${padL + 2},${entryY} ${padL - 10},${entryY - 7} ${padL - 10},${entryY + 7}`}
          fill="#F43F5E"
        />

        {/* Exit Port Letters */}
        {data.exits.map((ex) => {
          let tx = 0;
          let ty = 0;
          if (ex.side === "top") {
            tx = padL + ex.index * cell + cell / 2;
            ty = padT - 12;
          } else if (ex.side === "bottom") {
            tx = padL + ex.index * cell + cell / 2;
            ty = padT + data.rows * cell + 24;
          } else {
            tx = padL + data.cols * cell + 22;
            ty = padT + ex.index * cell + cell / 2 + 5;
          }
          return (
            <g key={ex.label}>
              <circle
                cx={tx}
                cy={ty - 4}
                r="13"
                fill="#EEF2FF"
                stroke="#6344F5"
                strokeWidth="2"
              />
              <text
                x={tx}
                y={ty + 1}
                textAnchor="middle"
                fill="#4C1D95"
                fontSize="13"
                fontWeight="900"
                fontFamily="sans-serif"
              >
                {ex.label}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════
   2. NUMBER / COLOR / COIN / FOLD GRID SCENE
   ═══════════════════════════════════════════════════════════════════ */
export interface NumberGridCell {
  text?: string;
  bg?: string;
  textColor?: string;
  isCoin?: boolean;
  coinLabel?: string;
  isPunchDot?: boolean;
  highlight?: boolean;
}

export interface NumberGridData {
  rows: number;
  cols: number;
  cells: NumberGridCell[];
  rowSums?: number[];
  colSums?: number[];
  foldHorizontalAfterRow?: number;
  foldVerticalAfterCol?: number;
  captionAr?: string;
  captionEn?: string;
}

export function isValidNumberGridData(
  data: Record<string, unknown>
): data is Record<string, unknown> & NumberGridData {
  return (
    typeof data.rows === "number" &&
    typeof data.cols === "number" &&
    Array.isArray(data.cells) &&
    data.cells.length === data.rows * data.cols
  );
}

export function NumberGridScene({
  data,
  lang = "ar",
}: {
  data: NumberGridData;
  lang?: "ar" | "en";
}) {
  const caption = lang === "en" ? data.captionEn : data.captionAr;
  const cellSize = data.cols >= 6 ? 38 : data.cols === 5 ? 44 : 52;

  return (
    <div dir="ltr" className="w-full py-1.5 flex flex-col items-center gap-2.5">
      {caption && (
        <div
          dir={lang === "ar" ? "rtl" : "ltr"}
          className="text-xs font-extrabold text-brand-700 dark:text-brand-200 px-3 py-1 rounded-full bg-brand-50 dark:bg-brand-900/40"
        >
          {caption}
        </div>
      )}

      <div className="flex items-center gap-3">
        <div className="relative p-2 rounded-2xl bg-white dark:bg-[#1E1A40] border-2 border-[#1E1B3A]/20 dark:border-[#4B4296] shadow-sm">
          {/* Optional fold axes */}
          {typeof data.foldHorizontalAfterRow === "number" && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-1 right-1 border-t-[3px] border-rose-500 z-20"
              style={{
                top: `calc(8px + ${(data.foldHorizontalAfterRow / data.rows) * 100}% - 1px)`,
              }}
            />
          )}
          {typeof data.foldVerticalAfterCol === "number" && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-1 bottom-1 border-l-[3px] border-emerald-500 z-20"
              style={{
                left: `calc(8px + ${(data.foldVerticalAfterCol / data.cols) * 100}% - 1px)`,
              }}
            />
          )}

          <div
            className="grid gap-1"
            style={{
              gridTemplateColumns: `repeat(${data.cols}, ${cellSize}px)`,
            }}
          >
            {data.cells.map((cell, idx) => (
              <div
                key={idx}
                style={{
                  width: cellSize,
                  height: cellSize,
                  backgroundColor: cell.bg || undefined,
                  color: cell.textColor || undefined,
                }}
                className={`rounded-lg border flex items-center justify-center relative font-black ${
                  cell.bg
                    ? "border-[#1E1B3A]/30"
                    : cell.highlight
                      ? "bg-amber-100 border-amber-400 text-[#1E1B3A]"
                      : "bg-[#F8F6FF] dark:bg-[#262152] border-[#D7CEF8] dark:border-[#433A85] text-[#1E1B3A] dark:text-white"
                } ${data.cols >= 6 ? "text-xs" : "text-base"}`}
              >
                {cell.isCoin ? (
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-amber-300 to-amber-500 border-2 border-amber-800 text-[#1E1B3A] flex items-center justify-center text-xs font-black shadow-sm">
                    {cell.coinLabel || ""}
                  </div>
                ) : (
                  <span>{cell.text ?? ""}</span>
                )}

                {cell.isPunchDot && (
                  <span className="absolute w-4 h-4 rounded-full bg-rose-600 ring-2 ring-white shadow-md" />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Optional Row Sums Column */}
        {data.rowSums && data.rowSums.length === data.rows && (
          <div className="flex flex-col gap-1 py-2">
            {data.rowSums.map((sum, rIdx) => (
              <div
                key={rIdx}
                style={{ height: cellSize }}
                className="flex items-center gap-1.5 text-sm font-black text-brand-700 dark:text-brand-200"
              >
                <span className="text-slate-400">→</span>
                <span className="px-2.5 py-1 rounded-xl bg-brand-100 dark:bg-brand-900/60 min-w-[40px] text-center">
                  {sum}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════
   3. NUMBER LINE JUMP SCENE (Periodic Kangaroo Hops)
   ═══════════════════════════════════════════════════════════════════ */
export interface NumberLineJumpData {
  maxShown: number;
  jumps: number[]; // e.g. [2, 1, 1]
  captionAr?: string;
  captionEn?: string;
}

export function isValidNumberLineJumpData(
  data: Record<string, unknown>
): data is Record<string, unknown> & NumberLineJumpData {
  return typeof data.maxShown === "number" && Array.isArray(data.jumps);
}

export function NumberLineJumpScene({
  data,
  lang = "ar",
}: {
  data: NumberLineJumpData;
  lang?: "ar" | "en";
}) {
  const caption = lang === "en" ? data.captionEn : data.captionAr;
  const padX = 28;
  const spanW = 364;
  const toX = (n: number) => padX + (n / data.maxShown) * spanW;

  const arcs: { from: number; to: number; height: number }[] = [];
  let cur = 0;
  for (const step of data.jumps) {
    if (cur + step <= data.maxShown) {
      arcs.push({ from: cur, to: cur + step, height: step >= 2 ? 44 : 24 });
      cur += step;
    }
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
        viewBox="0 0 420 120"
        className="w-full max-w-[420px] h-auto select-none"
      >
        {/* Main Axis Line */}
        <line
          x1="16"
          y1="82"
          x2="404"
          y2="82"
          stroke="#1E1B3A"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <polygon points="408,82 396,76 396,88" fill="#1E1B3A" />

        {/* Jump Arcs */}
        {arcs.map((a, idx) => {
          const x1 = toX(a.from);
          const x2 = toX(a.to);
          const mx = (x1 + x2) / 2;
          const cy = 82 - a.height;
          return (
            <path
              key={idx}
              d={`M ${x1} 79 Q ${mx} ${cy} ${x2} 79`}
              fill="none"
              stroke={a.height > 30 ? "#6344F5" : "#F59E0B"}
              strokeWidth="3.5"
              strokeLinecap="round"
            />
          );
        })}

        {/* Ticks & Numbers */}
        {Array.from({ length: data.maxShown + 1 }).map((_, n) => {
          const x = toX(n);
          return (
            <g key={n}>
              <line
                x1={x}
                y1="75"
                x2={x}
                y2="89"
                stroke="#1E1B3A"
                strokeWidth="2.4"
              />
              <text
                x={x}
                y="107"
                textAnchor="middle"
                fill="#1E1B3A"
                fontSize="12"
                fontWeight="900"
                fontFamily="sans-serif"
              >
                {n}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════
   4. PERIMETER LOOPS SCENE (Two Connected Gardens Meeting at A)
   ═══════════════════════════════════════════════════════════════════ */
export interface PerimeterLoopsData {
  squareSide: number;
  rectWidth: number;
  rectHeight: number;
  unitAr: string;
  unitEn: string;
}

export function isValidPerimeterLoopsData(
  data: Record<string, unknown>
): data is Record<string, unknown> & PerimeterLoopsData {
  return (
    typeof data.squareSide === "number" &&
    typeof data.rectWidth === "number" &&
    typeof data.rectHeight === "number"
  );
}

export function PerimeterLoopsScene({
  data,
  lang = "ar",
}: {
  data: PerimeterLoopsData;
  lang?: "ar" | "en";
}) {
  const u = lang === "en" ? data.unitEn : data.unitAr;

  return (
    <div dir="ltr" className="w-full py-1 flex justify-center">
      <svg
        viewBox="0 0 380 185"
        className="w-full max-w-[380px] h-auto max-h-[190px] select-none"
      >
        {/* Square Garden */}
        <rect
          x="36"
          y="30"
          width="90"
          height="90"
          rx="8"
          fill="#DCFCE7"
          stroke="#15803D"
          strokeWidth="3"
        />
        <text x="81" y="22" textAnchor="middle" fill="#15803D" fontSize="12" fontWeight="900">
          {data.squareSide} {u}
        </text>
        <text x="20" y="79" textAnchor="middle" fill="#15803D" fontSize="12" fontWeight="900">
          {data.squareSide}
        </text>

        {/* Rectangular Garden touching at corner A */}
        <rect
          x="146"
          y="80"
          width="196"
          height="82"
          rx="8"
          fill="#E0F2FE"
          stroke="#0369A1"
          strokeWidth="3"
        />
        <text x="244" y="72" textAnchor="middle" fill="#0369A1" fontSize="12" fontWeight="900">
          {data.rectWidth} {u}
        </text>
        <text x="358" y="125" textAnchor="middle" fill="#0369A1" fontSize="12" fontWeight="900">
          {data.rectHeight}
        </text>

        {/* Meeting Point A */}
        <circle cx="136" cy="100" r="14" fill="#F43F5E" stroke="#1E1B3A" strokeWidth="2.5" />
        <text x="136" y="105" textAnchor="middle" fill="#FFFFFF" fontSize="13" fontWeight="900">
          A
        </text>
      </svg>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════
   5. EQUATION / OVERTAKING / SUBSTITUTION STRIP SCENE
   ═══════════════════════════════════════════════════════════════════ */
export interface EquationStripData {
  variant: "equation" | "cars" | "substitution";
  leftExpr?: string;
  rightExpr?: string;
  cars?: { num: number; fill: string }[];
  rules?: {
    leftAsset: string;
    leftCount: number;
    rightAsset: string;
    rightCount: number;
  }[];
  captionAr?: string;
  captionEn?: string;
}

export function isValidEquationStripData(
  data: Record<string, unknown>
): data is Record<string, unknown> & EquationStripData {
  return typeof data.variant === "string";
}

export function EquationStripScene({
  data,
  lang = "ar",
}: {
  data: EquationStripData;
  lang?: "ar" | "en";
}) {
  const caption = lang === "en" ? data.captionEn : data.captionAr;

  if (data.variant === "equation") {
    return (
      <div dir="ltr" className="w-full py-3 flex flex-col items-center gap-2.5">
        {caption && (
          <div
            dir={lang === "ar" ? "rtl" : "ltr"}
            className="text-xs font-extrabold text-brand-700 dark:text-brand-200 px-3 py-1 rounded-full bg-brand-50 dark:bg-brand-900/40"
          >
            {caption}
          </div>
        )}
        <div className="px-6 py-4 rounded-2xl bg-white dark:bg-[#231E4B] border-2 border-brand-300 dark:border-brand-600 shadow-sm flex items-center gap-3 text-xl sm:text-2xl font-black text-[#1E1B3A] dark:text-white">
          <span>{data.leftExpr}</span>
          <span className="w-9 h-9 rounded-xl bg-amber-100 dark:bg-amber-900/60 border-2 border-amber-400 inline-flex items-center justify-center text-amber-800 dark:text-amber-200">
            □
          </span>
          <span className="text-brand-600">=</span>
          <span>{data.rightExpr}</span>
          <span className="w-9 h-9 rounded-xl bg-emerald-100 dark:bg-emerald-900/60 border-2 border-emerald-400 inline-flex items-center justify-center text-emerald-800 dark:text-emerald-200">
            □
          </span>
        </div>
      </div>
    );
  }

  if (data.variant === "cars" && data.cars) {
    return (
      <div dir="ltr" className="w-full py-2 flex flex-col items-center gap-2.5">
        <div className="text-xs font-black text-brand-700 dark:text-brand-200">
          ← {lang === "en" ? "Direction of Travel" : "اتجاه حركة السيارات"}
        </div>
        <div className="flex flex-wrap items-center justify-center gap-2.5">
          {data.cars.map((car) => (
            <div
              key={car.num}
              className="px-2.5 py-2 rounded-2xl bg-white dark:bg-[#231E4B] border-2 border-[#DED6FB] dark:border-[#3F367E] flex flex-col items-center gap-1"
            >
              <ChallengeGlyph assetId="toy-car" fill={car.fill} size={44} />
              <span className="w-6 h-6 rounded-full bg-brand-600 text-white text-xs font-black flex items-center justify-center">
                {car.num}
              </span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Substitution rules (e.g. 1 bear = 2 cats; 1 cat = 3 ducks)
  return (
    <div dir="ltr" className="w-full py-2 flex flex-col items-center gap-2.5">
      {(data.rules || []).map((r, idx) => (
        <div
          key={idx}
          className="px-4 py-2.5 rounded-2xl bg-white dark:bg-[#231E4B] border-2 border-[#DED6FB] dark:border-[#3F367E] flex items-center gap-3 shadow-sm"
        >
          <div className="flex items-center gap-1">
            {Array.from({ length: r.leftCount }).map((_, i) => (
              <ChallengeGlyph key={i} assetId={r.leftAsset} size={38} />
            ))}
          </div>
          <span className="text-xl font-black text-brand-600">=</span>
          <div className="flex items-center gap-1">
            {Array.from({ length: r.rightCount }).map((_, i) => (
              <ChallengeGlyph key={i} assetId={r.rightAsset} size={36} />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
