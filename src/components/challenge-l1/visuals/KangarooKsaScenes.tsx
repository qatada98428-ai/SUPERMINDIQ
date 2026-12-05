"use client";

import React from "react";

/* ═══════════════════════════════════════════════════════════════════
   KANGAROO KSA AUTHENTIC VISUAL SCENES (10 Publication-Grade SVGs)
   Used across Levels 2–6 Official Kangaroo KSA (2020–2025) Bank
   ═══════════════════════════════════════════════════════════════════ */

/* 1. PAINT GRID SCENE (Rows × Cols with painted rows/columns or shaded cells) */
export interface PaintGridData {
  rows: number;
  cols: number;
  paintedRows?: number[];
  paintedCols?: number[];
  shadedCells?: [number, number][];
  captionAr?: string;
  captionEn?: string;
}

export function isValidPaintGridData(
  d: Record<string, unknown>
): d is Record<string, unknown> & PaintGridData {
  return (
    typeof d.rows === "number" &&
    typeof d.cols === "number" &&
    d.rows >= 2 &&
    d.rows <= 10 &&
    d.cols >= 2 &&
    d.cols <= 12
  );
}

export function PaintGridScene({
  data,
  lang = "ar",
}: {
  data: PaintGridData;
  lang?: "ar" | "en";
}) {
  const caption = lang === "en" ? data.captionEn : data.captionAr;
  const pRows = new Set(data.paintedRows || []);
  const pCols = new Set(data.paintedCols || []);
  const shaded = new Set((data.shadedCells || []).map(([r, c]) => `${r},${c}`));
  const cell = Math.min(34, Math.floor(260 / Math.max(data.cols, data.rows)));
  const w = data.cols * cell + 16;
  const h = data.rows * cell + 16;

  return (
    <div dir="ltr" className="w-full py-1.5 flex flex-col items-center gap-2">
      {caption && (
        <div
          dir={lang === "ar" ? "rtl" : "ltr"}
          className="text-xs font-extrabold text-brand-700 dark:text-brand-200 px-3 py-1 rounded-full bg-brand-50 dark:bg-brand-900/40"
        >
          {caption}
        </div>
      )}
      <svg viewBox={`0 0 ${w} ${h}`} className="w-full max-w-[270px] h-auto select-none">
        {Array.from({ length: data.rows }).map((_, r) =>
          Array.from({ length: data.cols }).map((__, c) => {
            const isRow = pRows.has(r);
            const isCol = pCols.has(c);
            const isSh = shaded.has(`${r},${c}`);
            const fill =
              isRow && isCol
                ? "#F43F5E"
                : isRow || isCol
                ? "#FDA4AF"
                : isSh
                ? "#C4B5FD"
                : "#FFFFFF";
            return (
              <rect
                key={`${r}-${c}`}
                x={8 + c * cell}
                y={8 + r * cell}
                width={cell}
                height={cell}
                fill={fill}
                stroke="#1E1B3A"
                strokeWidth="2"
              />
            );
          })
        )}
      </svg>
    </div>
  );
}

/* 2. POSTER WALL SCENE (Checkerboard tile wall with poster hiding interior tiles) */
export interface PosterWallData {
  totalRows: number;
  totalCols: number;
  posterRowStart: number;
  posterColStart: number;
  posterRows: number;
  posterCols: number;
  posterTitle?: string;
  topLeftGrey?: boolean;
  captionAr?: string;
  captionEn?: string;
}

export function isValidPosterWallData(
  d: Record<string, unknown>
): d is Record<string, unknown> & PosterWallData {
  return (
    typeof d.totalRows === "number" &&
    typeof d.totalCols === "number" &&
    typeof d.posterRows === "number" &&
    typeof d.posterCols === "number"
  );
}

export function PosterWallScene({
  data,
  lang = "ar",
}: {
  data: PosterWallData;
  lang?: "ar" | "en";
}) {
  const caption = lang === "en" ? data.captionEn : data.captionAr;
  const cell = Math.min(26, Math.floor(270 / data.totalCols));
  const w = data.totalCols * cell + 16;
  const h = data.totalRows * cell + 16;
  const tlGrey = data.topLeftGrey !== false;

  return (
    <div dir="ltr" className="w-full py-1.5 flex flex-col items-center gap-2">
      {caption && (
        <div
          dir={lang === "ar" ? "rtl" : "ltr"}
          className="text-xs font-extrabold text-brand-700 dark:text-brand-200 px-3 py-1 rounded-full bg-brand-50 dark:bg-brand-900/40"
        >
          {caption}
        </div>
      )}
      <svg viewBox={`0 0 ${w} ${h}`} className="w-full max-w-[280px] h-auto select-none">
        {Array.from({ length: data.totalRows }).map((_, r) =>
          Array.from({ length: data.totalCols }).map((__, c) => {
            const isGrey = ((r + c) % 2 === 0) === tlGrey;
            return (
              <rect
                key={`${r}-${c}`}
                x={8 + c * cell}
                y={8 + r * cell}
                width={cell}
                height={cell}
                fill={isGrey ? "#94A3B8" : "#FFFFFF"}
                stroke="#334155"
                strokeWidth="1.3"
              />
            );
          })
        )}
        {/* Overlaid Poster */}
        <rect
          x={8 + data.posterColStart * cell}
          y={8 + data.posterRowStart * cell}
          width={data.posterCols * cell}
          height={data.posterRows * cell}
          rx="6"
          fill="#FFF7ED"
          stroke="#EA580C"
          strokeWidth="3"
        />
        <text
          x={8 + (data.posterColStart + data.posterCols / 2) * cell}
          y={8 + (data.posterRowStart + data.posterRows / 2) * cell + 6}
          textAnchor="middle"
          fill="#C2410C"
          fontSize="16"
          fontWeight="900"
        >
          {data.posterTitle || "KANGAROO"}
        </text>
      </svg>
    </div>
  );
}

/* 3. BALANCE PAIRS SCENE (Scales weighing combinations of shapes/objects) */
export interface BalancePairsData {
  scales: { items: ("rect" | "tri" | "circ" | "star")[]; weightLabel: string }[];
  captionAr?: string;
  captionEn?: string;
}

export function isValidBalancePairsData(
  d: Record<string, unknown>
): d is Record<string, unknown> & BalancePairsData {
  return Array.isArray(d.scales) && d.scales.length >= 2;
}

function renderMiniShape(kind: "rect" | "tri" | "circ" | "star", x: number, y: number, key: number) {
  if (kind === "rect") {
    return <rect key={key} x={x - 10} y={y - 26} width="20" height="26" rx="2" fill="#818CF8" stroke="#1E1B3A" strokeWidth="2" />;
  }
  if (kind === "tri") {
    return <polygon key={key} points={`${x},${y - 27} ${x - 12},${y} ${x + 12},${y}`} fill="#FBBF24" stroke="#1E1B3A" strokeWidth="2" />;
  }
  if (kind === "circ") {
    return <circle key={key} cx={x} cy={y - 11} r="11" fill="#FB7185" stroke="#1E1B3A" strokeWidth="2" />;
  }
  return <polygon key={key} points={`${x},${y - 24} ${x + 9},${y - 12} ${x},${y} ${x - 9},${y - 12}`} fill="#34D399" stroke="#1E1B3A" strokeWidth="2" />;
}

export function BalancePairsScene({
  data,
  lang = "ar",
}: {
  data: BalancePairsData;
  lang?: "ar" | "en";
}) {
  const caption = lang === "en" ? data.captionEn : data.captionAr;
  const cols = data.scales.length;
  const slotW = 86;
  const w = cols * slotW + 12;

  return (
    <div dir="ltr" className="w-full py-1.5 flex flex-col items-center gap-2">
      {caption && (
        <div
          dir={lang === "ar" ? "rtl" : "ltr"}
          className="text-xs font-extrabold text-brand-700 dark:text-brand-200 px-3 py-1 rounded-full bg-brand-50 dark:bg-brand-900/40"
        >
          {caption}
        </div>
      )}
      <svg viewBox={`0 0 ${w} 96`} className="w-full max-w-[360px] h-auto select-none">
        {data.scales.map((sc, idx) => {
          const sx = 6 + idx * slotW;
          const isQ = sc.weightLabel.includes("?");
          return (
            <g key={idx}>
              {/* Weight badge */}
              <rect
                x={sx + 10}
                y="6"
                width="66"
                height="24"
                rx="8"
                fill={isQ ? "#FFE4E6" : "#EEF2FF"}
                stroke={isQ ? "#E11D48" : "#4F46E5"}
                strokeWidth="2"
              />
              <text
                x={sx + 43}
                y="22"
                textAnchor="middle"
                fill={isQ ? "#BE123C" : "#1E1B3A"}
                fontSize="12"
                fontWeight="900"
              >
                {sc.weightLabel}
              </text>
              {/* Scale stem & platform */}
              <line x1={sx + 43} y1="30" x2={sx + 43} y2="42" stroke="#64748B" strokeWidth="2" />
              <rect x={sx + 6} y="80" width="74" height="8" rx="4" fill="#1E1B3A" />
              {/* Objects on platform */}
              {sc.items.map((it, iIdx) => {
                const spacing = sc.items.length === 3 ? 22 : 28;
                const startX = sx + 43 - ((sc.items.length - 1) * spacing) / 2;
                return renderMiniShape(it, startX + iIdx * spacing, 80, iIdx);
              })}
            </g>
          );
        })}
      </svg>
    </div>
  );
}

/* 4. OVERLAP RINGS SCENE (3 or 4 overlapping rings with cards) */
export interface OverlapRingsData {
  cards: string[]; // length 5 (3 rings) or 7 (4 rings)
  ringSumLabel?: string;
  captionAr?: string;
  captionEn?: string;
}

export function isValidOverlapRingsData(
  d: Record<string, unknown>
): d is Record<string, unknown> & OverlapRingsData {
  return Array.isArray(d.cards) && (d.cards.length === 5 || d.cards.length === 7);
}

export function OverlapRingsScene({
  data,
  lang = "ar",
}: {
  data: OverlapRingsData;
  lang?: "ar" | "en";
}) {
  const caption = lang === "en" ? data.captionEn : data.captionAr;
  const ringCount = data.cards.length === 7 ? 4 : 3;
  const w = ringCount === 4 ? 320 : 250;
  const cxStart = 58;
  const step = 68;

  return (
    <div dir="ltr" className="w-full py-1.5 flex flex-col items-center gap-2">
      {caption && (
        <div
          dir={lang === "ar" ? "rtl" : "ltr"}
          className="text-xs font-extrabold text-brand-700 dark:text-brand-200 px-3 py-1 rounded-full bg-brand-50 dark:bg-brand-900/40"
        >
          {caption}
        </div>
      )}
      <svg viewBox={`0 0 ${w} 118`} className="w-full max-w-[330px] h-auto select-none">
        {Array.from({ length: ringCount }).map((_, i) => (
          <circle
            key={i}
            cx={cxStart + i * step}
            cy="58"
            r="46"
            fill="#EDE9FE"
            fillOpacity="0.28"
            stroke="#4C1D95"
            strokeWidth="2.6"
          />
        ))}
        {data.cards.map((val, idx) => {
          const x = cxStart - 16 + idx * (step / 2);
          const isQ = val === "?";
          return (
            <g key={idx}>
              <rect
                x={x - 13}
                y="41"
                width="26"
                height="34"
                rx="6"
                fill={isQ ? "#FFE4E6" : val === "" ? "#F1F5F9" : "#FFFFFF"}
                stroke={isQ ? "#E11D48" : "#1E1B3A"}
                strokeWidth="2.2"
              />
              <text
                x={x}
                y="63"
                textAnchor="middle"
                fill={isQ ? "#BE123C" : "#1E1B3A"}
                fontSize="15"
                fontWeight="900"
              >
                {val}
              </text>
            </g>
          );
        })}
        {data.ringSumLabel && (
          <text x={w / 2} y="114" textAnchor="middle" fill="#4C1D95" fontSize="11" fontWeight="900">
            {data.ringSumLabel}
          </text>
        )}
      </svg>
    </div>
  );
}

/* 5. EATEN CARDS SCENE (Digit cards with missing digits summing to a total) */
export interface EatenCardsData {
  cards: string[]; // e.g. ["2?3", "1?4", "41?"]
  totalLabel?: string;
  captionAr?: string;
  captionEn?: string;
}

export function isValidEatenCardsData(
  d: Record<string, unknown>
): d is Record<string, unknown> & EatenCardsData {
  return Array.isArray(d.cards) && d.cards.length >= 2;
}

export function EatenCardsScene({
  data,
  lang = "ar",
}: {
  data: EatenCardsData;
  lang?: "ar" | "en";
}) {
  const caption = lang === "en" ? data.captionEn : data.captionAr;
  return (
    <div dir="ltr" className="w-full py-2 flex flex-col items-center gap-2.5">
      {caption && (
        <div
          dir={lang === "ar" ? "rtl" : "ltr"}
          className="text-xs font-extrabold text-brand-700 dark:text-brand-200 px-3 py-1 rounded-full bg-brand-50 dark:bg-brand-900/40"
        >
          {caption}
        </div>
      )}
      <div className="flex flex-wrap items-center justify-center gap-3">
        {data.cards.map((card, i) => (
          <React.Fragment key={i}>
            {i > 0 && <span className="text-xl font-black text-brand-600">+</span>}
            <div className="inline-flex items-center gap-1 px-3 py-2 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border-2 border-amber-400 shadow-sm">
              {card.split("").map((ch, j) => (
                <span
                  key={j}
                  className={`w-8 h-10 rounded-lg flex items-center justify-center text-xl font-black ${
                    ch === "?"
                      ? "bg-rose-100 border-2 border-dashed border-rose-500 text-rose-700"
                      : "bg-white dark:bg-[#231E4B] border border-slate-300 text-[#1E1B3A] dark:text-white"
                  }`}
                >
                  {ch}
                </span>
              ))}
            </div>
          </React.Fragment>
        ))}
        {data.totalLabel && (
          <div className="inline-flex items-center gap-2">
            <span className="text-xl font-black text-brand-600">=</span>
            <span className="px-4 py-2 rounded-2xl bg-emerald-100 dark:bg-emerald-950/60 border-2 border-emerald-500 text-xl font-black text-emerald-900 dark:text-emerald-100">
              {data.totalLabel}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

/* 6. FLOOR TILE PATTERN SCENE (Interlocking rectangles + small squares) */
export interface FloorTilePatternData {
  rectLabel: string; // e.g. "23 × 11"
  squareLabel?: string; // e.g. "? × ?"
  captionAr?: string;
  captionEn?: string;
}

export function isValidFloorTilePatternData(
  d: Record<string, unknown>
): d is Record<string, unknown> & FloorTilePatternData {
  return typeof d.rectLabel === "string";
}

export function FloorTilePatternScene({
  data,
  lang = "ar",
}: {
  data: FloorTilePatternData;
  lang?: "ar" | "en";
}) {
  const caption = lang === "en" ? data.captionEn : data.captionAr;
  // Geometric exactness: L = W + 2s => pick W=24, s=14, L=52
  const W = 24;
  const s = 14;
  const L = W + 2 * s; // 52
  return (
    <div dir="ltr" className="w-full py-1.5 flex flex-col items-center gap-2">
      {caption && (
        <div
          dir={lang === "ar" ? "rtl" : "ltr"}
          className="text-xs font-extrabold text-brand-700 dark:text-brand-200 px-3 py-1 rounded-full bg-brand-50 dark:bg-brand-900/40"
        >
          {caption}
        </div>
      )}
      <svg viewBox="0 0 280 128" className="w-full max-w-[280px] h-auto select-none">
        {/* Interlocking pattern showing L = W + 2s visually */}
        {/* Row 1: Horiz rect (L x W), Vertical rect (W x L) */}
        <rect x="20" y="14" width={L} height={W} fill="#FDE68A" stroke="#1E1B3A" strokeWidth="2.2" />
        <rect x={20 + L} y="14" width={W} height={L} fill="#FDBA74" stroke="#1E1B3A" strokeWidth="2.2" />
        <rect x={20 + L + W} y="14" width={L} height={W} fill="#FDE68A" stroke="#1E1B3A" strokeWidth="2.2" />
        <rect x={20 + 2 * L + W} y="14" width={W} height={L} fill="#FDBA74" stroke="#1E1B3A" strokeWidth="2.2" />

        {/* Two square tiles below first horizontal rect */}
        <rect x="20" y={14 + W} width={s} height={s} fill="#6344F5" stroke="#1E1B3A" strokeWidth="2" />
        <rect x={20 + L - s} y={14 + W} width={s} height={s} fill="#6344F5" stroke="#1E1B3A" strokeWidth="2" />
        {/* Middle vertical bar between the 2 squares */}
        <rect x={20 + s} y={14 + W} width={W} height={L} fill="#FDBA74" stroke="#1E1B3A" strokeWidth="2.2" />

        {/* Second unit squares */}
        <rect x={20 + L + W} y={14 + W} width={s} height={s} fill="#6344F5" stroke="#1E1B3A" strokeWidth="2" />
        <rect x={20 + 2 * L + W - s} y={14 + W} width={s} height={s} fill="#6344F5" stroke="#1E1B3A" strokeWidth="2" />
        <rect x={20 + L + W + s} y={14 + W} width={W} height={L} fill="#FDBA74" stroke="#1E1B3A" strokeWidth="2.2" />

        {/* Legend at bottom */}
        <rect x="20" y="102" width="32" height="16" fill="#FDE68A" stroke="#1E1B3A" strokeWidth="2" />
        <text x="58" y="114" fill="#1E1B3A" fontSize="12" fontWeight="900">{data.rectLabel}</text>
        <rect x="164" y="102" width="16" height="16" fill="#6344F5" stroke="#1E1B3A" strokeWidth="2" />
        <text x="186" y="114" fill="#4C1D95" fontSize="12" fontWeight="900">{data.squareLabel || "? × ?"}</text>
      </svg>
    </div>
  );
}

/* 7. COIN TRACK SCENE (Numbered game track 1..N with step rule badges) */
export interface CoinTrackData {
  maxNum: number;
  markers?: { pos: number; label: string; color?: string }[];
  ruleLineAr?: string;
  ruleLineEn?: string;
}

export function isValidCoinTrackData(
  d: Record<string, unknown>
): d is Record<string, unknown> & CoinTrackData {
  return typeof d.maxNum === "number" && d.maxNum >= 6 && d.maxNum <= 16;
}

export function CoinTrackScene({
  data,
  lang = "ar",
}: {
  data: CoinTrackData;
  lang?: "ar" | "en";
}) {
  const rule = lang === "en" ? data.ruleLineEn : data.ruleLineAr;
  const markersByPos = new Map<number, { label: string; color?: string }>();
  for (const m of data.markers || []) markersByPos.set(m.pos, m);

  return (
    <div dir="ltr" className="w-full py-2 flex flex-col items-center gap-2.5">
      {rule && (
        <div
          dir={lang === "ar" ? "rtl" : "ltr"}
          className="text-xs font-extrabold text-brand-700 dark:text-brand-200 px-3 py-1 rounded-full bg-brand-50 dark:bg-brand-900/40"
        >
          {rule}
        </div>
      )}
      <div className="flex flex-wrap items-center justify-center gap-1">
        <div className="px-2.5 h-10 rounded-xl bg-rose-600 text-white text-xs font-black flex items-center justify-center">
          START
        </div>
        {Array.from({ length: data.maxNum }, (_, i) => i + 1).map((n) => {
          const mk = markersByPos.get(n);
          return (
            <div
              key={n}
              className={`relative w-9 h-10 rounded-xl border-2 flex items-center justify-center text-sm font-black ${
                mk
                  ? "bg-brand-600 text-white border-brand-800 shadow-sm"
                  : "bg-white dark:bg-[#231E4B] text-[#1E1B3A] dark:text-white border-slate-300 dark:border-white/20"
              }`}
            >
              {n}
              {mk && (
                <span className="absolute -top-4 text-[10px] font-black text-brand-700 dark:text-brand-200 whitespace-nowrap">
                  {mk.label}
                </span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* 8. FLIP CARD SHEET SCENE (Front 2×2 grid flipped to Back 2×2 grid + row of cut cards) */
export interface FlipCardSheetData {
  front: [string, string, string, string]; // TL, TR, BL, BR
  back: [string, string, string, string];  // TL, TR, BL, BR after horizontal flip
  rowCards: { text: string; dark: boolean }[];
  captionAr?: string;
  captionEn?: string;
}

export function isValidFlipCardSheetData(
  d: Record<string, unknown>
): d is Record<string, unknown> & FlipCardSheetData {
  return Array.isArray(d.front) && d.front.length === 4 && Array.isArray(d.back) && d.back.length === 4;
}

export function FlipCardSheetScene({
  data,
  lang = "ar",
}: {
  data: FlipCardSheetData;
  lang?: "ar" | "en";
}) {
  const caption = lang === "en" ? data.captionEn : data.captionAr;
  return (
    <div dir="ltr" className="w-full py-1.5 flex flex-col items-center gap-3">
      {caption && (
        <div
          dir={lang === "ar" ? "rtl" : "ltr"}
          className="text-xs font-extrabold text-brand-700 dark:text-brand-200 px-3 py-1 rounded-full bg-brand-50 dark:bg-brand-900/40"
        >
          {caption}
        </div>
      )}
      <div className="flex items-center gap-4">
        {/* Front dark sheet */}
        <div className="grid grid-cols-2 border-2 border-[#1E1B3A] rounded-lg overflow-hidden">
          {data.front.map((v, i) => (
            <div key={i} className="w-10 h-10 bg-slate-700 text-white font-black text-base flex items-center justify-center border border-slate-500">
              {v}
            </div>
          ))}
        </div>
        <span className="text-xl font-black text-brand-600">↷</span>
        {/* Back light sheet */}
        <div className="grid grid-cols-2 border-2 border-[#1E1B3A] rounded-lg overflow-hidden">
          {data.back.map((v, i) => (
            <div key={i} className="w-10 h-10 bg-white text-[#1E1B3A] font-black text-base flex items-center justify-center border border-slate-300">
              {v}
            </div>
          ))}
        </div>
      </div>
      {Array.isArray(data.rowCards) && data.rowCards.length > 0 && (
        <div className="flex items-center gap-2">
          {data.rowCards.map((c, idx) => (
            <div
              key={idx}
              className={`w-10 h-12 rounded-lg border-2 border-[#1E1B3A] font-black text-lg flex items-center justify-center ${
                c.dark ? "bg-slate-700 text-amber-300" : "bg-white text-[#1E1B3A]"
              }`}
            >
              {c.text}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* 9. SHAPE EQUATION SCENE (Visual Cryptarithm using colored geometric symbols) */
export interface ShapeEquationData {
  equations: string[]; // Uses ▲, ●, ■, ★, ◆ rendered with vibrant colored pills
  captionAr?: string;
  captionEn?: string;
}

export function isValidShapeEquationData(
  d: Record<string, unknown>
): d is Record<string, unknown> & ShapeEquationData {
  return Array.isArray(d.equations) && d.equations.length >= 1;
}

const SHAPE_COLORS: Record<string, string> = {
  "▲": "text-emerald-600",
  "●": "text-rose-500",
  "■": "text-sky-600",
  "★": "text-amber-500",
  "◆": "text-violet-600",
};

export function ShapeEquationScene({
  data,
  lang = "ar",
}: {
  data: ShapeEquationData;
  lang?: "ar" | "en";
}) {
  const caption = lang === "en" ? data.captionEn : data.captionAr;
  return (
    <div dir="ltr" className="w-full py-1.5 flex flex-col items-center gap-2">
      {caption && (
        <div
          dir={lang === "ar" ? "rtl" : "ltr"}
          className="text-xs font-extrabold text-brand-700 dark:text-brand-200 px-3 py-1 rounded-full bg-brand-50 dark:bg-brand-900/40"
        >
          {caption}
        </div>
      )}
      <div className="rounded-2xl bg-white dark:bg-[#231E4B] border-2 border-brand-200 dark:border-brand-700/60 px-5 py-3.5 shadow-sm flex flex-col items-center gap-2">
        {data.equations.map((eq, idx) => (
          <div key={idx} className="text-2xl font-black tracking-wider flex items-center gap-1.5 text-[#1E1B3A] dark:text-white">
            {Array.from(eq).map((ch, i) => (
              <span key={i} className={SHAPE_COLORS[ch] || ""}>
                {ch}
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

/* 10. ANGLE FIGURE SCENE (Triangles, Polygons, Circles, Intersecting Lines with Angle Labels) */
export interface AngleFigureData {
  figure: "isosceles-tri" | "exterior-angle" | "quad-angles" | "rect-diagonal" | "star-angle";
  labels: string[];
  captionAr?: string;
  captionEn?: string;
}

export function isValidAngleFigureData(
  d: Record<string, unknown>
): d is Record<string, unknown> & AngleFigureData {
  return typeof d.figure === "string" && Array.isArray(d.labels);
}

export function AngleFigureScene({
  data,
  lang = "ar",
}: {
  data: AngleFigureData;
  lang?: "ar" | "en";
}) {
  const caption = lang === "en" ? data.captionEn : data.captionAr;
  const L = data.labels;
  return (
    <div dir="ltr" className="w-full py-1.5 flex flex-col items-center gap-2">
      {caption && (
        <div
          dir={lang === "ar" ? "rtl" : "ltr"}
          className="text-xs font-extrabold text-brand-700 dark:text-brand-200 px-3 py-1 rounded-full bg-brand-50 dark:bg-brand-900/40"
        >
          {caption}
        </div>
      )}
      {data.figure === "isosceles-tri" && (
        <svg viewBox="0 0 240 170" className="w-full max-w-[235px] h-auto select-none">
          <polygon points="120,20 40,148 200,148" fill="#EEF2FF" stroke="#4C1D95" strokeWidth="2.8" strokeLinejoin="round" />
          {/* Equal side tick marks */}
          <line x1="72" y1="80" x2="88" y2="88" stroke="#E11D48" strokeWidth="2.6" />
          <line x1="168" y1="80" x2="152" y2="88" stroke="#E11D48" strokeWidth="2.6" />
          <text x="120" y="54" textAnchor="middle" fill="#4C1D95" fontSize="13" fontWeight="900">{L[0] || "α"}</text>
          <text x="68" y="138" textAnchor="middle" fill="#1E1B3A" fontSize="13" fontWeight="900">{L[1] || "?"}</text>
          <text x="172" y="138" textAnchor="middle" fill="#1E1B3A" fontSize="13" fontWeight="900">{L[2] || "?"}</text>
        </svg>
      )}
      {data.figure === "exterior-angle" && (
        <svg viewBox="0 0 270 165" className="w-full max-w-[260px] h-auto select-none">
          <polygon points="95,24 32,138 178,138" fill="#FEF3C7" stroke="#B45309" strokeWidth="2.6" strokeLinejoin="round" />
          <line x1="178" y1="138" x2="250" y2="138" stroke="#1E1B3A" strokeWidth="2.6" />
          <text x="95" y="58" textAnchor="middle" fill="#1E1B3A" fontSize="13" fontWeight="900">{L[0] || "a"}</text>
          <text x="64" y="128" textAnchor="middle" fill="#1E1B3A" fontSize="13" fontWeight="900">{L[1] || "b"}</text>
          <text x="206" y="124" textAnchor="middle" fill="#E11D48" fontSize="14" fontWeight="900">{L[2] || "?"}</text>
        </svg>
      )}
      {data.figure === "quad-angles" && (
        <svg viewBox="0 0 240 165" className="w-full max-w-[235px] h-auto select-none">
          <polygon points="56,30 190,44 210,140 34,132" fill="#ECFDF5" stroke="#047857" strokeWidth="2.6" strokeLinejoin="round" />
          <text x="72" y="54" fill="#1E1B3A" fontSize="12" fontWeight="900">{L[0] || "A"}</text>
          <text x="164" y="64" fill="#1E1B3A" fontSize="12" fontWeight="900">{L[1] || "B"}</text>
          <text x="176" y="128" fill="#1E1B3A" fontSize="12" fontWeight="900">{L[2] || "C"}</text>
          <text x="54" y="122" fill="#E11D48" fontSize="13" fontWeight="900">{L[3] || "?"}</text>
        </svg>
      )}
      {data.figure === "rect-diagonal" && (
        <svg viewBox="0 0 250 155" className="w-full max-w-[245px] h-auto select-none">
          <rect x="30" y="24" width="190" height="106" fill="#F0F9FF" stroke="#0369A1" strokeWidth="2.6" />
          <line x1="30" y1="130" x2="220" y2="24" stroke="#E11D48" strokeWidth="2.6" />
          <text x="125" y="18" textAnchor="middle" fill="#1E1B3A" fontSize="12" fontWeight="900">{L[0] || "W"}</text>
          <text x="18" y="80" textAnchor="middle" fill="#1E1B3A" fontSize="12" fontWeight="900">{L[1] || "H"}</text>
          <text x="125" y="92" textAnchor="middle" fill="#E11D48" fontSize="13" fontWeight="900">{L[2] || "?"}</text>
        </svg>
      )}
      {data.figure === "star-angle" && (
        <svg viewBox="0 0 220 185" className="w-full max-w-[210px] h-auto select-none">
          <polygon
            points="110,16 132,70 190,70 144,104 162,160 110,126 58,160 76,104 30,70 88,70"
            fill="#FEF3C7"
            stroke="#D97706"
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          <text x="110" y="102" textAnchor="middle" fill="#92400E" fontSize="14" fontWeight="900">{L[0] || "?"}</text>
        </svg>
      )}
    </div>
  );
}
