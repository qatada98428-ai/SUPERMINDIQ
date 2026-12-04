"use client";

import React from "react";

/* ═══════════════════════════════════════════════════════════════════
   1. BIRTHDAY CAKE WITH TENS & ONES CANDLES (Kangaroo 2023 Q3)
   ═══════════════════════════════════════════════════════════════════ */
export interface BirthdayCakeData {
  tens: number;
  ones: number;
  captionAr?: string;
  captionEn?: string;
}

export function isValidBirthdayCakeData(
  d: Record<string, unknown>
): d is Record<string, unknown> & BirthdayCakeData {
  return typeof d.tens === "number" && typeof d.ones === "number";
}

export function BirthdayCakeScene({
  data,
  lang = "ar",
}: {
  data: BirthdayCakeData;
  lang?: "ar" | "en";
}) {
  const caption = lang === "en" ? data.captionEn : data.captionAr;
  const totalCandles = data.tens + data.ones;
  const spacing = Math.min(26, 220 / Math.max(1, totalCandles));
  const startX = 160 - ((totalCandles - 1) * spacing) / 2;

  const candles: { kind: "ten" | "one" }[] = [
    ...Array.from({ length: data.tens }, () => ({ kind: "ten" as const })),
    ...Array.from({ length: data.ones }, () => ({ kind: "one" as const })),
  ];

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
      <svg viewBox="0 0 320 175" className="w-full max-w-[330px] h-auto select-none">
        {/* Plate */}
        <ellipse cx="160" cy="156" rx="126" ry="12" fill="#E2E8F0" stroke="#475569" strokeWidth="2.2" />
        {/* Cake Body */}
        <rect x="48" y="96" width="224" height="58" rx="14" fill="#FDE68A" stroke="#B45309" strokeWidth="2.6" />
        {/* Frosting drip */}
        <path
          d="M48 106 Q66 122 84 108 Q102 124 120 108 Q140 124 160 108 Q180 124 200 108 Q218 124 236 108 Q254 122 272 106 V96 H48 Z"
          fill="#F472B6"
          stroke="#9D174D"
          strokeWidth="2.2"
        />

        {/* Candles */}
        {candles.map((c, idx) => {
          const cx = startX + idx * spacing;
          const isTen = c.kind === "ten";
          const h = isTen ? 50 : 28;
          const w = isTen ? 11 : 7;
          const topY = 96 - h;
          return (
            <g key={idx}>
              <rect
                x={cx - w / 2}
                y={topY}
                width={w}
                height={h}
                rx="3"
                fill={isTen ? "#7C5CFC" : "#0EA5E9"}
                stroke="#1E1B3A"
                strokeWidth="1.8"
              />
              {/* Flame */}
              <path
                d={`M ${cx} ${topY - 14} C ${cx + 5} ${topY - 7} ${cx + 4} ${topY - 2} ${cx} ${topY - 2} C ${cx - 4} ${topY - 2} ${cx - 5} ${topY - 7} ${cx} ${topY - 14} Z`}
                fill="#F59E0B"
                stroke="#B45309"
                strokeWidth="1.2"
              />
            </g>
          );
        })}
      </svg>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════
   2. TRIANGLE MOSAIC MISSING TILES (Kangaroo 2024 Q6)
   ═══════════════════════════════════════════════════════════════════ */
export interface TriangleMosaicData {
  /** Number of rows (3 -> 9 tiles, 4 -> 16 tiles) */
  rows: number;
  /** Indices (0..rows^2 - 1) of tiles that are MISSING (empty dashed white) */
  missingIndices: number[];
  fillColor?: string;
}

export function isValidTriangleMosaicData(
  d: Record<string, unknown>
): d is Record<string, unknown> & TriangleMosaicData {
  return typeof d.rows === "number" && d.rows >= 2 && Array.isArray(d.missingIndices);
}

export function TriangleMosaicScene({ data }: { data: TriangleMosaicData }) {
  const missingSet = new Set(data.missingIndices);
  const fill = data.fillColor || "#10B981";
  const side = data.rows === 4 ? 44 : 56;
  const h = (side * Math.sqrt(3)) / 2;
  const cx = 140;
  const topY = 16;

  const polys: { points: string; isMissing: boolean; idx: number }[] = [];
  let idx = 0;
  for (let r = 0; r < data.rows; r++) {
    const rowTopY = topY + r * h;
    const rowBotY = rowTopY + h;
    const rowLeftX = cx - ((r + 1) * side) / 2;
    const numTris = 2 * r + 1;
    for (let k = 0; k < numTris; k++) {
      const up = k % 2 === 0;
      const baseIndex = Math.floor(k / 2);
      if (up) {
        const bx = rowLeftX + baseIndex * side;
        const pts = `${bx + side / 2},${rowTopY} ${bx},${rowBotY} ${bx + side},${rowBotY}`;
        polys.push({ points: pts, isMissing: missingSet.has(idx), idx });
      } else {
        const tx = rowLeftX + baseIndex * side + side / 2;
        const pts = `${tx},${rowTopY} ${tx + side},${rowTopY} ${tx + side / 2},${rowBotY}`;
        polys.push({ points: pts, isMissing: missingSet.has(idx), idx });
      }
      idx++;
    }
  }

  const totalH = topY + data.rows * h + 16;
  return (
    <svg viewBox={`0 0 280 ${Math.ceil(totalH)}`} className="w-full max-w-[270px] h-auto select-none">
      {polys.map((p) => (
        <polygon
          key={p.idx}
          points={p.points}
          fill={p.isMissing ? "#FFFFFF" : fill}
          stroke={p.isMissing ? "#94A3B8" : "#1E1B3A"}
          strokeWidth={p.isMissing ? "2" : "2.2"}
          strokeDasharray={p.isMissing ? "5 4" : undefined}
          strokeLinejoin="round"
        />
      ))}
    </svg>
  );
}

/* ═══════════════════════════════════════════════════════════════════
   3. REPEATED WORD BANNER (Kangaroo 2023 Q7)
   ═══════════════════════════════════════════════════════════════════ */
export interface WordBannerData {
  wordAr: string;
  wordEn: string;
  repeatCount: number;
  accent?: string;
}

export function isValidWordBannerData(
  d: Record<string, unknown>
): d is Record<string, unknown> & WordBannerData {
  return typeof d.wordAr === "string" && typeof d.repeatCount === "number";
}

export function WordBannerScene({
  data,
  lang = "ar",
}: {
  data: WordBannerData;
  lang?: "ar" | "en";
}) {
  const word = lang === "en" ? data.wordEn : data.wordAr;
  const tones = [
    "bg-brand-100 border-brand-400 text-brand-900 dark:bg-brand-900/60 dark:text-brand-100",
    "bg-amber-100 border-amber-400 text-amber-900 dark:bg-amber-900/60 dark:text-amber-100",
    "bg-emerald-100 border-emerald-400 text-emerald-900 dark:bg-emerald-900/60 dark:text-emerald-100",
    "bg-sky-100 border-sky-400 text-sky-900 dark:bg-sky-900/60 dark:text-sky-100",
  ];
  return (
    <div
      dir={lang === "ar" ? "rtl" : "ltr"}
      className="w-full py-3 flex flex-wrap items-center justify-center gap-3"
    >
      {Array.from({ length: data.repeatCount }).map((_, idx) => (
        <div
          key={idx}
          className={`px-5 py-3 rounded-2xl border-2 shadow-sm text-xl sm:text-2xl font-black tracking-wide ${tones[idx % tones.length]}`}
        >
          {word}
        </div>
      ))}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════
   4. NUMBERED STAIRCASE MEETING (Kangaroo 2020 Q1)
   ═══════════════════════════════════════════════════════════════════ */
export interface StairMeetData {
  totalSteps: number;
  upStep: number;
  downStep: number;
  climberAr: string;
  climberEn: string;
  descenderAr: string;
  descenderEn: string;
}

export function isValidStairMeetData(
  d: Record<string, unknown>
): d is Record<string, unknown> & StairMeetData {
  return typeof d.totalSteps === "number" && d.totalSteps >= 5;
}

export function StairMeetScene({
  data,
  lang = "ar",
}: {
  data: StairMeetData;
  lang?: "ar" | "en";
}) {
  const isEn = lang === "en";
  return (
    <div dir="ltr" className="w-full py-2 flex flex-col items-center gap-3">
      <div className="w-full flex items-center justify-between gap-2 px-1 text-xs font-black">
        <span className="px-3 py-1 rounded-xl bg-brand-100 text-brand-900 border border-brand-300">
          {isEn
            ? `${data.climberEn}: +${data.upStep} steps ↑`
            : `${data.climberAr}: يصعد +${data.upStep} ↑`}
        </span>
        <span className="px-3 py-1 rounded-xl bg-rose-100 text-rose-900 border border-rose-300">
          {isEn
            ? `${data.descenderEn}: −${data.downStep} steps ↓`
            : `${data.descenderAr}: ينزل −${data.downStep} ↓`}
        </span>
      </div>

      {/* Crisp horizontal numbered stair-step strip */}
      <div className="w-full flex flex-wrap items-end justify-center gap-1 px-1">
        {Array.from({ length: data.totalSteps }).map((_, i) => {
          const stepNum = i + 1;
          const isStart = stepNum === 1;
          const isTop = stepNum === data.totalSteps;
          const barH = 22 + Math.round((i / Math.max(1, data.totalSteps - 1)) * 34);
          return (
            <div key={stepNum} className="flex flex-col items-center gap-0.5">
              {isStart && (
                <span className="text-[10px] font-black text-brand-700 dark:text-brand-300">
                  ▲
                </span>
              )}
              {isTop && (
                <span className="text-[10px] font-black text-rose-600 dark:text-rose-300">
                  ▼
                </span>
              )}
              <div
                style={{ height: `${barH}px` }}
                className={`w-6 sm:w-7 rounded-t-lg border-2 flex items-end justify-center pb-1 text-[11px] font-black ${
                  isStart
                    ? "bg-brand-600 text-white border-brand-800"
                    : isTop
                      ? "bg-rose-500 text-white border-rose-800"
                      : "bg-white dark:bg-[#241F48] text-[#1E1B3A] dark:text-white border-[#CBD5E1] dark:border-[#494085]"
                }`}
              >
                {stepNum}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════
   5. PARK TREES LINE-OF-SIGHT MAP (Kangaroo 2023 Q9)
   ═══════════════════════════════════════════════════════════════════ */
export interface TreeSightData {
  gridSize: number;
  trees: [number, number][]; // [col, row] inside 1..gridSize-2
  viewpoints: { id: string; x: number; y: number }[];
}

export function isValidTreeSightData(
  d: Record<string, unknown>
): d is Record<string, unknown> & TreeSightData {
  return Array.isArray(d.trees) && Array.isArray(d.viewpoints);
}

export function TreeSightScene({ data }: { data: TreeSightData }) {
  const cell = 38;
  const pad = 26;
  const size = data.gridSize * cell + pad * 2;
  const toPx = (c: number) => pad + c * cell + cell / 2;

  return (
    <svg viewBox={`0 0 ${size} ${size}`} className="w-full max-w-[270px] h-auto select-none">
      {/* Grass background */}
      <rect
        x={pad - 8}
        y={pad - 8}
        width={data.gridSize * cell + 16}
        height={data.gridSize * cell + 16}
        rx="18"
        fill="#ECFDF5"
        stroke="#6EE7B7"
        strokeWidth="2.4"
      />

      {/* Subtle dotted grid lines */}
      {Array.from({ length: data.gridSize }).map((_, i) => (
        <React.Fragment key={i}>
          <line
            x1={pad}
            y1={toPx(i)}
            x2={size - pad}
            y2={toPx(i)}
            stroke="#A7F3D0"
            strokeWidth="1.2"
            strokeDasharray="4 4"
          />
          <line
            x1={toPx(i)}
            y1={pad}
            x2={toPx(i)}
            y2={size - pad}
            stroke="#A7F3D0"
            strokeWidth="1.2"
            strokeDasharray="4 4"
          />
        </React.Fragment>
      ))}

      {/* Trees */}
      {data.trees.map(([c, r], idx) => {
        const px = toPx(c);
        const py = toPx(r);
        return (
          <g key={idx}>
            <rect x={px - 3} y={py + 4} width="6" height="10" rx="1.5" fill="#92400E" />
            <circle cx={px} cy={py - 2} r="12" fill="#16A34A" stroke="#14532D" strokeWidth="2" />
            <circle cx={px - 3} cy={py - 5} r="3" fill="#4ADE80" />
          </g>
        );
      })}

      {/* Lettered Viewpoints A..E */}
      {data.viewpoints.map((vp) => {
        const px = toPx(vp.x);
        const py = toPx(vp.y);
        return (
          <g key={vp.id}>
            <circle cx={px} cy={py} r="13" fill="#6344F5" stroke="#1E1B3A" strokeWidth="2.2" />
            <text
              x={px}
              y={py + 4.5}
              textAnchor="middle"
              fill="#FFFFFF"
              fontSize="12"
              fontWeight="900"
              fontFamily="sans-serif"
            >
              {vp.id}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

/* ═══════════════════════════════════════════════════════════════════
   6. MESHED COGWHEELS / GEARS (Kangaroo 2021 Q20)
   ═══════════════════════════════════════════════════════════════════ */
export interface GearPairData {
  smallTeeth: number;
  largeTeeth: number;
  smallTurnDir: "cw" | "ccw";
  captionAr?: string;
  captionEn?: string;
}

export function isValidGearPairData(
  d: Record<string, unknown>
): d is Record<string, unknown> & GearPairData {
  return typeof d.smallTeeth === "number" && typeof d.largeTeeth === "number";
}

function renderCog(
  cx: number,
  cy: number,
  r: number,
  teeth: number,
  fill: string
) {
  const items = [];
  for (let i = 0; i < teeth; i++) {
    const deg = (i * 360) / teeth - 90;
    const rad = (deg * Math.PI) / 180;
    const tx = cx + Math.cos(rad) * (r + 7);
    const ty = cy + Math.sin(rad) * (r + 7);
    const isMarked = i === 0; // Top 12 o'clock tooth is RED!
    items.push(
      <rect
        key={i}
        x={tx - 6}
        y={ty - 6}
        width="12"
        height="12"
        rx="2.5"
        fill={isMarked ? "#F43F5E" : fill}
        stroke="#1E1B3A"
        strokeWidth="2"
        transform={`rotate(${deg + 90} ${tx} ${ty})`}
      />
    );
  }
  return (
    <g>
      {items}
      <circle cx={cx} cy={cy} r={r} fill={fill} stroke="#1E1B3A" strokeWidth="2.6" />
      <circle cx={cx} cy={cy} r={r * 0.34} fill="#FFFFFF" stroke="#1E1B3A" strokeWidth="2" />
      <text
        x={cx}
        y={cy + 4}
        textAnchor="middle"
        fill="#1E1B3A"
        fontSize="12"
        fontWeight="900"
      >
        {teeth}
      </text>
    </g>
  );
}

export function GearPairScene({
  data,
  lang = "ar",
}: {
  data: GearPairData;
  lang?: "ar" | "en";
}) {
  const caption = lang === "en" ? data.captionEn : data.captionAr;
  return (
    <div dir="ltr" className="w-full py-1 flex flex-col items-center gap-1.5">
      {caption && (
        <div
          dir={lang === "ar" ? "rtl" : "ltr"}
          className="text-xs font-extrabold text-brand-700 dark:text-brand-200 px-3 py-1 rounded-full bg-brand-50 dark:bg-brand-900/40"
        >
          {caption}
        </div>
      )}
      <svg viewBox="0 0 320 170" className="w-full max-w-[320px] h-auto select-none">
        {/* Small Gear (left) */}
        {renderCog(92, 90, 32, data.smallTeeth, "#C4B5FD")}
        {/* Large Gear (right, meshed) */}
        {renderCog(194, 90, 52, data.largeTeeth, "#FDE68A")}

        {/* Direction indicator on small gear */}
        <text x="92" y="24" textAnchor="middle" fill="#6344F5" fontSize="13" fontWeight="900">
          {data.smallTurnDir === "cw" ? "↻" : "↺"}
        </text>
        {/* Clock position guides around large gear */}
        <text x="194" y="18" textAnchor="middle" fill="#E11D48" fontSize="11" fontWeight="900">12</text>
        <text x="272" y="94" textAnchor="middle" fill="#475569" fontSize="11" fontWeight="900">3</text>
        <text x="194" y="166" textAnchor="middle" fill="#475569" fontSize="11" fontWeight="900">6</text>
        <text x="130" y="94" textAnchor="middle" fill="#475569" fontSize="11" fontWeight="900">9</text>
      </svg>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════
   7. STANDARD 3D DIE WITH EXACT PIPS (Opposite Faces = 7)
   ═══════════════════════════════════════════════════════════════════ */
export interface DiceViewData {
  top: number;
  frontLeft: number;
  frontRight: number;
  captionAr?: string;
  captionEn?: string;
}

export function isValidDiceViewData(
  d: Record<string, unknown>
): d is Record<string, unknown> & DiceViewData {
  return (
    typeof d.top === "number" &&
    typeof d.frontLeft === "number" &&
    typeof d.frontRight === "number"
  );
}

const PIP_UV: Record<number, [number, number][]> = {
  1: [[0.5, 0.5]],
  2: [[0.26, 0.26], [0.74, 0.74]],
  3: [[0.25, 0.25], [0.5, 0.5], [0.75, 0.75]],
  4: [[0.26, 0.26], [0.74, 0.26], [0.26, 0.74], [0.74, 0.74]],
  5: [[0.25, 0.25], [0.75, 0.25], [0.5, 0.5], [0.25, 0.75], [0.75, 0.75]],
  6: [[0.26, 0.22], [0.74, 0.22], [0.26, 0.5], [0.74, 0.5], [0.26, 0.78], [0.74, 0.78]],
};

function mapQuad(
  u: number,
  v: number,
  p00: [number, number],
  p10: [number, number],
  p01: [number, number],
  p11: [number, number]
): [number, number] {
  const x =
    (1 - u) * (1 - v) * p00[0] +
    u * (1 - v) * p10[0] +
    (1 - u) * v * p01[0] +
    u * v * p11[0];
  const y =
    (1 - u) * (1 - v) * p00[1] +
    u * (1 - v) * p10[1] +
    (1 - u) * v * p01[1] +
    u * v * p11[1];
  return [x, y];
}

export function DiceViewScene({
  data,
  lang = "ar",
}: {
  data: DiceViewData;
  lang?: "ar" | "en";
}) {
  const caption = lang === "en" ? data.captionEn : data.captionAr;
  // Isometric cube vertices
  const topN: [number, number] = [110, 20];
  const topE: [number, number] = [170, 52];
  const topS: [number, number] = [110, 84];
  const topW: [number, number] = [50, 52];
  const botE: [number, number] = [170, 120];
  const botS: [number, number] = [110, 152];
  const botW: [number, number] = [50, 120];

  const renderPips = (
    val: number,
    p00: [number, number],
    p10: [number, number],
    p01: [number, number],
    p11: [number, number],
    keyPrefix: string
  ) =>
    (PIP_UV[val] || []).map(([u, v], idx) => {
      const [px, py] = mapQuad(u, v, p00, p10, p01, p11);
      return <circle key={`${keyPrefix}-${idx}`} cx={px} cy={py} r="4.6" fill="#1E1B3A" />;
    });

  return (
    <div dir="ltr" className="w-full py-1 flex flex-col items-center gap-1.5">
      {caption && (
        <div
          dir={lang === "ar" ? "rtl" : "ltr"}
          className="text-xs font-extrabold text-brand-700 dark:text-brand-200 px-3 py-1 rounded-full bg-brand-50 dark:bg-brand-900/40"
        >
          {caption}
        </div>
      )}
      <svg viewBox="0 0 220 166" className="w-full max-w-[205px] h-auto select-none">
        {/* Top Face */}
        <polygon
          points={`${topN} ${topE} ${topS} ${topW}`}
          fill="#FFFFFF"
          stroke="#1E1B3A"
          strokeWidth="2.6"
          strokeLinejoin="round"
        />
        {/* Front-Left Face */}
        <polygon
          points={`${topW} ${topS} ${botS} ${botW}`}
          fill="#F1F5F9"
          stroke="#1E1B3A"
          strokeWidth="2.6"
          strokeLinejoin="round"
        />
        {/* Front-Right Face */}
        <polygon
          points={`${topS} ${topE} ${botE} ${botS}`}
          fill="#E2E8F0"
          stroke="#1E1B3A"
          strokeWidth="2.6"
          strokeLinejoin="round"
        />

        {renderPips(data.top, topW, topN, topS, topE, "t")}
        {renderPips(data.frontLeft, topW, topS, botW, botS, "fl")}
        {renderPips(data.frontRight, topS, topE, botS, botE, "fr")}
      </svg>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════
   8. BACKWARDS FLOW STEPS DIAGRAM (Kangaroo 5-pt Reverse Chain)
   ═══════════════════════════════════════════════════════════════════ */
export interface FlowStepsData {
  stepsAr: string[];
  stepsEn: string[];
  endValue: number;
}

export function isValidFlowStepsData(
  d: Record<string, unknown>
): d is Record<string, unknown> & FlowStepsData {
  return Array.isArray(d.stepsAr) && typeof d.endValue === "number";
}

export function FlowStepsScene({
  data,
  lang = "ar",
}: {
  data: FlowStepsData;
  lang?: "ar" | "en";
}) {
  const isEn = lang === "en";
  const steps = isEn ? data.stepsEn : data.stepsAr;
  return (
    <div
      dir={isEn ? "ltr" : "rtl"}
      className="w-full py-3 flex flex-wrap items-center justify-center gap-2"
    >
      <div className="px-4 py-2.5 rounded-2xl bg-brand-600 text-white font-black text-base shadow-sm border-2 border-brand-800">
        {isEn ? "Start: ?" : "البداية: ؟"}
      </div>

      {steps.map((st, idx) => (
        <React.Fragment key={idx}>
          <span className="text-lg font-black text-brand-500">
            {isEn ? "→" : "←"}
          </span>
          <div className="px-3.5 py-2 rounded-2xl bg-amber-100 dark:bg-amber-900/50 text-amber-900 dark:text-amber-100 border-2 border-amber-300 dark:border-amber-700 font-black text-xs sm:text-sm">
            {st}
          </div>
        </React.Fragment>
      ))}

      <span className="text-lg font-black text-brand-500">
        {isEn ? "→" : "←"}
      </span>
      <div className="px-4 py-2.5 rounded-2xl bg-emerald-600 text-white font-black text-base shadow-sm border-2 border-emerald-800">
        {isEn ? `End: ${data.endValue}` : `النهاية: ${data.endValue}`}
      </div>
    </div>
  );
}
