"use client";

import React from "react";

/* ═══════════════════════════════════════════════════════════════════
   1. BEAD NECKLACE (Ring & 3-Bead Arc Miniatures — Q2)
   ═══════════════════════════════════════════════════════════════════ */
export interface BeadNecklaceData {
  mode: "ring" | "arc";
  /** Color tokens: "dark" | "white" | "gray" | "purple" | "amber" | "teal" */
  beads: string[];
}

const BEAD_FILL: Record<string, string> = {
  dark: "#1E1B3A",
  white: "#FFFFFF",
  gray: "#CBD5E1",
  purple: "#7C5CFC",
  amber: "#F59E0B",
  teal: "#10B981",
  rose: "#F43F5E",
};

export function isValidBeadNecklaceData(
  d: Record<string, unknown>
): d is Record<string, unknown> & BeadNecklaceData {
  return Array.isArray(d.beads) && d.beads.length >= 3;
}

export function BeadNecklaceScene({ data }: { data: BeadNecklaceData }) {
  if (data.mode === "arc") {
    const n = data.beads.length;
    const w = n * 32 + 24;
    return (
      <svg viewBox={`0 0 ${w} 38`} className="w-full max-w-[130px] h-auto select-none">
        <line x1="6" y1="19" x2={w - 6} y2="19" stroke="#64748B" strokeWidth="2.5" />
        {data.beads.map((b, i) => (
          <circle
            key={i}
            cx={24 + i * 32}
            cy={19}
            r={11.5}
            fill={BEAD_FILL[b] || "#CBD5E1"}
            stroke="#1E1B3A"
            strokeWidth="2.2"
          />
        ))}
      </svg>
    );
  }

  const n = data.beads.length;
  const cx = 110;
  const cy = 78;
  const rx = 74;
  const ry = 52;
  return (
    <svg viewBox="0 0 220 156" className="w-full max-w-[240px] h-auto select-none">
      <ellipse
        cx={cx}
        cy={cy}
        rx={rx}
        ry={ry}
        fill="none"
        stroke="#64748B"
        strokeWidth="3"
      />
      {data.beads.map((b, i) => {
        const ang = (i * 2 * Math.PI) / n - Math.PI / 2;
        const x = cx + Math.cos(ang) * rx;
        const y = cy + Math.sin(ang) * ry;
        return (
          <circle
            key={i}
            cx={x}
            cy={y}
            r={12.5}
            fill={BEAD_FILL[b] || "#CBD5E1"}
            stroke="#1E1B3A"
            strokeWidth="2.3"
          />
        );
      })}
    </svg>
  );
}

/* ═══════════════════════════════════════════════════════════════════
   2. SCATTERED NUMBERED SOCKS / PAIRS (Q6)
   ═══════════════════════════════════════════════════════════════════ */
export interface ScatteredSockItem {
  num: number;
  rot: number;
  fill: string;
}

export interface ScatteredPairsData {
  items: ScatteredSockItem[];
  captionAr?: string;
  captionEn?: string;
}

export function isValidScatteredPairsData(
  d: Record<string, unknown>
): d is Record<string, unknown> & ScatteredPairsData {
  return Array.isArray(d.items) && d.items.length >= 4;
}

export function ScatteredPairsScene({
  data,
  lang = "ar",
}: {
  data: ScatteredPairsData;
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
      <div className="flex flex-wrap items-center justify-center gap-3 px-2 py-2">
        {data.items.map((it, idx) => (
          <div
            key={idx}
            style={{ transform: `rotate(${it.rot}deg)` }}
            className="w-14 h-16 flex items-center justify-center"
          >
            <svg viewBox="0 0 60 66" className="w-14 h-16 select-none">
              <path
                d="M18 6 H38 V34 C38 40 44 43 50 47 C55 50 53 60 44 60 H26 C18 60 15 54 16 44 L18 6 Z"
                fill={it.fill}
                stroke="#1E1B3A"
                strokeWidth="2.4"
                strokeLinejoin="round"
              />
              <rect x="18" y="6" width="20" height="7" rx="2" fill="#FEF08A" stroke="#1E1B3A" strokeWidth="1.8" />
              <text
                x="28"
                y="34"
                textAnchor="middle"
                fill="#FFFFFF"
                fontSize="16"
                fontWeight="900"
                fontFamily="sans-serif"
              >
                {it.num}
              </text>
            </svg>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════
   3. OVERLAPPING GEOMETRIC SHAPES WITH FLOWERS (Q7)
   ═══════════════════════════════════════════════════════════════════ */
export interface FlowerPoint {
  x: number;
  y: number;
  color: string;
}

export interface OverlapRegionData {
  flowers: FlowerPoint[];
  captionAr?: string;
  captionEn?: string;
}

export function isValidOverlapRegionData(
  d: Record<string, unknown>
): d is Record<string, unknown> & OverlapRegionData {
  return Array.isArray(d.flowers) && d.flowers.length >= 4;
}

export function OverlapRegionScene({
  data,
  lang = "ar",
}: {
  data: OverlapRegionData;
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
      <svg viewBox="0 0 320 205" className="w-full max-w-[330px] h-auto max-h-[210px] select-none">
        {/* Circle (red border) */}
        <circle cx="160" cy="82" r="68" fill="#FFF1F2" fillOpacity="0.45" stroke="#E11D48" strokeWidth="2.8" />
        {/* Rectangle (green border) */}
        <rect x="112" y="42" width="96" height="148" fill="#ECFDF5" fillOpacity="0.4" stroke="#059669" strokeWidth="2.8" />
        {/* Triangle (blue border) */}
        <polygon points="160,82 292,164 28,164" fill="#EFF6FF" fillOpacity="0.45" stroke="#2563EB" strokeWidth="2.8" strokeLinejoin="round" />

        {/* Flowers */}
        {data.flowers.map((f, i) => (
          <g key={i} transform={`translate(${f.x}, ${f.y})`}>
            <circle cx="0" cy="-5" r="3.5" fill={f.color} />
            <circle cx="4.8" cy="-1.5" r="3.5" fill={f.color} />
            <circle cx="3" cy="4.2" r="3.5" fill={f.color} />
            <circle cx="-3" cy="4.2" r="3.5" fill={f.color} />
            <circle cx="-4.8" cy="-1.5" r="3.5" fill={f.color} />
            <circle cx="0" cy="0" r="3" fill="#FDE047" stroke="#1E1B3A" strokeWidth="0.9" />
          </g>
        ))}
      </svg>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════
   4. GATED CORRIDOR MAZE (Mouse to Cheese with 5 Numbered Gates — Q9)
   ═══════════════════════════════════════════════════════════════════ */
export interface GatedMazeNode {
  id: string;
  x: number;
  y: number;
  labelAr?: string;
  labelEn?: string;
  kind?: "start" | "goal" | "junction";
}

export interface GatedMazeEdge {
  from: string;
  to: string;
  gateNum?: number; // 1..5
  curve?: number;
}

export interface GatedMazeData {
  nodes: GatedMazeNode[];
  edges: GatedMazeEdge[];
  captionAr?: string;
  captionEn?: string;
}

export function isValidGatedMazeData(
  d: Record<string, unknown>
): d is Record<string, unknown> & GatedMazeData {
  return Array.isArray(d.nodes) && Array.isArray(d.edges);
}

export function GatedMazeScene({
  data,
  lang = "ar",
}: {
  data: GatedMazeData;
  lang?: "ar" | "en";
}) {
  const caption = lang === "en" ? data.captionEn : data.captionAr;
  const nodeMap = new Map(data.nodes.map((n) => [n.id, n]));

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
      <svg viewBox="0 0 380 185" className="w-full max-w-[390px] h-auto max-h-[195px] select-none">
        <rect x="6" y="6" width="368" height="173" rx="18" fill="#FFFBEB" stroke="#FDE68A" strokeWidth="2.2" />

        {data.edges.map((e, idx) => {
          const a = nodeMap.get(e.from);
          const b = nodeMap.get(e.to);
          if (!a || !b) return null;
          const mx = (a.x + b.x) / 2;
          const my = (a.y + b.y) / 2 + (e.curve || 0);
          return (
            <g key={idx}>
              <path
                d={`M ${a.x} ${a.y} Q ${mx} ${my} ${b.x} ${b.y}`}
                fill="none"
                stroke="#475569"
                strokeWidth="7"
                strokeLinecap="round"
              />
              <path
                d={`M ${a.x} ${a.y} Q ${mx} ${my} ${b.x} ${b.y}`}
                fill="none"
                stroke="#F8FAFC"
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeDasharray="6 6"
              />
              {typeof e.gateNum === "number" && (
                <g>
                  <circle cx={mx} cy={my} r="13" fill="#F43F5E" stroke="#1E1B3A" strokeWidth="2.2" />
                  <text
                    x={mx}
                    y={my + 4.5}
                    textAnchor="middle"
                    fill="#FFFFFF"
                    fontSize="12"
                    fontWeight="900"
                    fontFamily="sans-serif"
                  >
                    {e.gateNum}
                  </text>
                </g>
              )}
            </g>
          );
        })}

        {data.nodes.map((n) => (
          <g key={n.id}>
            {n.kind === "start" ? (
              <>
                <circle cx={n.x} cy={n.y} r="22" fill="#6344F5" stroke="#1E1B3A" strokeWidth="2.4" />
                <text x={n.x} y={n.y + 4} textAnchor="middle" fill="#FFFFFF" fontSize="11" fontWeight="900">
                  {lang === "en" ? n.labelEn || "Mouse" : n.labelAr || "الفأر"}
                </text>
              </>
            ) : n.kind === "goal" ? (
              <>
                <circle cx={n.x} cy={n.y} r="22" fill="#F59E0B" stroke="#1E1B3A" strokeWidth="2.4" />
                <text x={n.x} y={n.y + 4} textAnchor="middle" fill="#1E1B3A" fontSize="11" fontWeight="900">
                  {lang === "en" ? n.labelEn || "Cheese" : n.labelAr || "الجبن"}
                </text>
              </>
            ) : (
              <circle cx={n.x} cy={n.y} r="8" fill="#CBD5E1" stroke="#334155" strokeWidth="2" />
            )}
          </g>
        ))}
      </svg>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════
   5. PAPER FOLD & STRAIGHT CUT DIAGRAM (Q10)
   ═══════════════════════════════════════════════════════════════════ */
export interface PaperFoldCutData {
  folds: ("vertical" | "horizontal")[];
  cutDir: "horizontal" | "vertical";
  cutCount?: 1 | 2;
  captionAr?: string;
  captionEn?: string;
}

export function isValidPaperFoldCutData(
  d: Record<string, unknown>
): d is Record<string, unknown> & PaperFoldCutData {
  return Array.isArray(d.folds) && typeof d.cutDir === "string";
}

export function PaperFoldCutScene({
  data,
  lang = "ar",
}: {
  data: PaperFoldCutData;
  lang?: "ar" | "en";
}) {
  const caption = lang === "en" ? data.captionEn : data.captionAr;
  const twoFolds = data.folds.length >= 2;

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
      <svg viewBox="0 0 380 120" className="w-full max-w-[380px] h-auto select-none">
        {/* Step 1: Full paper with 1st fold */}
        <rect x="14" y="18" width="84" height="84" rx="4" fill="#FFFFFF" stroke="#1E1B3A" strokeWidth="2.4" />
        {data.folds[0] === "vertical" ? (
          <line x1="56" y1="18" x2="56" y2="102" stroke="#6344F5" strokeWidth="2.4" strokeDasharray="5 4" />
        ) : (
          <line x1="14" y1="60" x2="98" y2="60" stroke="#6344F5" strokeWidth="2.4" strokeDasharray="5 4" />
        )}

        <text x="115" y="66" fill="#6344F5" fontSize="22" fontWeight="900">→</text>

        {/* Step 2: Folded once (+ 2nd fold line if twoFolds) */}
        {data.folds[0] === "vertical" ? (
          <>
            <rect x="145" y="18" width="44" height="84" rx="4" fill="#F5F3FF" stroke="#1E1B3A" strokeWidth="2.4" />
            {twoFolds && (
              <line x1="145" y1="60" x2="189" y2="60" stroke="#10B981" strokeWidth="2.4" strokeDasharray="5 4" />
            )}
          </>
        ) : (
          <>
            <rect x="138" y="38" width="76" height="44" rx="4" fill="#F5F3FF" stroke="#1E1B3A" strokeWidth="2.4" />
            {twoFolds && (
              <line x1="176" y1="38" x2="176" y2="82" stroke="#10B981" strokeWidth="2.4" strokeDasharray="5 4" />
            )}
          </>
        )}

        <text x="228" y="66" fill="#6344F5" fontSize="22" fontWeight="900">→</text>

        {/* Step 3: Final folded packet + straight red scissor cut(s) */}
        <rect x="268" y="34" width="56" height="52" rx="4" fill="#FEF3C7" stroke="#1E1B3A" strokeWidth="2.4" />
        {data.cutDir === "horizontal" ? (
          data.cutCount === 2 ? (
            <>
              <line x1="256" y1="50" x2="342" y2="50" stroke="#F43F5E" strokeWidth="3" />
              <line x1="256" y1="70" x2="342" y2="70" stroke="#F43F5E" strokeWidth="3" />
              <text x="348" y="65" fill="#F43F5E" fontSize="16" fontWeight="900">✂</text>
            </>
          ) : (
            <>
              <line x1="256" y1="60" x2="342" y2="60" stroke="#F43F5E" strokeWidth="3.2" />
              <text x="348" y="65" fill="#F43F5E" fontSize="16" fontWeight="900">✂</text>
            </>
          )
        ) : data.cutCount === 2 ? (
          <>
            <line x1="286" y1="22" x2="286" y2="98" stroke="#F43F5E" strokeWidth="3" />
            <line x1="306" y1="22" x2="306" y2="98" stroke="#F43F5E" strokeWidth="3" />
            <text x="289" y="114" fill="#F43F5E" fontSize="16" fontWeight="900">✂</text>
          </>
        ) : (
          <>
            <line x1="296" y1="22" x2="296" y2="98" stroke="#F43F5E" strokeWidth="3.2" />
            <text x="289" y="114" fill="#F43F5E" fontSize="16" fontWeight="900">✂</text>
          </>
        )}
      </svg>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════
   6. WOVEN STRIPS (Front & Back Mirror/Over-Under Inversion — Q13)
   ═══════════════════════════════════════════════════════════════════ */
export interface WovenStripsData {
  /** 2×2 matrix [row 0=top, 1=bottom][col 0=left, 1=right]: true = vertical strip ON TOP */
  vertOnTop: [[boolean, boolean], [boolean, boolean]];
  vertColor?: string;
  horizColor?: string;
  compact?: boolean;
}

export function isValidWovenStripsData(
  d: Record<string, unknown>
): d is Record<string, unknown> & WovenStripsData {
  return Array.isArray(d.vertOnTop) && d.vertOnTop.length === 2;
}

export function WovenStripsScene({ data }: { data: WovenStripsData }) {
  const vc = data.vertColor || "#EF4444";
  const hc = data.horizColor || "#E2E8F0";
  const maxW = data.compact ? "max-w-[82px]" : "max-w-[155px]";

  // Draw base vertical strips, then horizontal strips, then re-draw ONLY the crossings where vertical is ON TOP!
  const vCols = [36, 68];
  const hRows = [36, 68];

  return (
    <svg viewBox="0 0 124 124" className={`w-full ${maxW} h-auto select-none`}>
      {/* Base Vertical Strips */}
      {vCols.map((x, c) => (
        <rect key={`v-${c}`} x={x} y={10} width={20} height={104} fill={vc} stroke="#1E1B3A" strokeWidth="2.2" />
      ))}

      {/* Base Horizontal Strips */}
      {hRows.map((y, r) => (
        <rect key={`h-${r}`} x={10} y={y} width={104} height={20} fill={hc} stroke="#1E1B3A" strokeWidth="2.2" />
      ))}

      {/* Over-crossings where vertical passes ABOVE horizontal */}
      {[0, 1].map((r) =>
        [0, 1].map((c) => {
          if (!data.vertOnTop[r][c]) return null;
          return (
            <g key={`ov-${r}-${c}`}>
              <rect x={vCols[c]} y={hRows[r] - 2} width={20} height={24} fill={vc} />
              <line x1={vCols[c]} y1={hRows[r] - 1} x2={vCols[c]} y2={hRows[r] + 21} stroke="#1E1B3A" strokeWidth="2.2" />
              <line x1={vCols[c] + 20} y1={hRows[r] - 1} x2={vCols[c] + 20} y2={hRows[r] + 21} stroke="#1E1B3A" strokeWidth="2.2" />
            </g>
          );
        })
      )}
    </svg>
  );
}

/* ═══════════════════════════════════════════════════════════════════
   7. FLOOR TILING ROOM LENGTH DEDUCTION (Q15)
   ═══════════════════════════════════════════════════════════════════ */
export interface FloorTilingData {
  /** Number of vertical tiles whose widths equal 1 horizontal tile's length */
  ratioK: number;
  tileWidthM: number;
  /** Layout columns across top: e.g. ["V","V","V","H","H"] */
  blocks: ("V" | "H")[];
}

export function isValidFloorTilingData(
  d: Record<string, unknown>
): d is Record<string, unknown> & FloorTilingData {
  return (
    typeof d.ratioK === "number" &&
    typeof d.tileWidthM === "number" &&
    Array.isArray(d.blocks)
  );
}

export function FloorTilingScene({
  data,
  lang = "ar",
}: {
  data: FloorTilingData;
  lang?: "ar" | "en";
}) {
  const u = 24; // pixels per 1 tileWidth
  const k = data.ratioK;
  let curX = 24;
  const rects: { x: number; y: number; w: number; h: number; fill: string }[] = [];

  for (const blk of data.blocks) {
    if (blk === "V") {
      // Single vertical tile of width u, height k*u (drawn twice stacked? Keep clean single-band height = k*u!)
      rects.push({ x: curX, y: 40, w: u, h: k * u, fill: "#DBEAFE" });
      curX += u;
    } else {
      // Stack of k horizontal tiles, each width k*u, height u!
      for (let i = 0; i < k; i++) {
        rects.push({ x: curX, y: 40 + i * u, w: k * u, h: u, fill: "#EDE9FE" });
      }
      curX += k * u;
    }
  }

  const totalW = curX - 24;
  const svgW = curX + 24;
  const svgH = 40 + k * u + 44;

  return (
    <svg viewBox={`0 0 ${svgW} ${svgH}`} className="w-full max-w-[380px] h-auto max-h-[190px] select-none">
      {/* Top 1-tile width bracket */}
      <line x1="24" y1="26" x2={24 + u} y2="26" stroke="#1E1B3A" strokeWidth="2" />
      <line x1="24" y1="21" x2="24" y2="31" stroke="#1E1B3A" strokeWidth="2" />
      <line x1={24 + u} y1="21" x2={24 + u} y2="31" stroke="#1E1B3A" strokeWidth="2" />
      <text x={24 + u / 2} y="16" textAnchor="middle" fill="#4C1D95" fontSize="11" fontWeight="900">
        {data.tileWidthM} {lang === "en" ? "m" : "م"}
      </text>

      {rects.map((r, i) => (
        <rect
          key={i}
          x={r.x}
          y={r.y}
          width={r.w}
          height={r.h}
          fill={r.fill}
          stroke="#2563EB"
          strokeWidth="2.2"
        />
      ))}

      {/* Bottom full room length bracket */}
      <line x1="24" y1={svgH - 24} x2={24 + totalW} y2={svgH - 24} stroke="#E11D48" strokeWidth="2.6" />
      <text x={24 + totalW / 2} y={svgH - 6} textAnchor="middle" fill="#E11D48" fontSize="14" fontWeight="900">
        ?
      </text>
    </svg>
  );
}

/* ═══════════════════════════════════════════════════════════════════
   8. TRAIN JOURNEY TIMELINE (Q16)
   ═══════════════════════════════════════════════════════════════════ */
export interface JourneyTimelineData {
  startTimeAr: string;
  startTimeEn: string;
  endTimeAr: string;
  endTimeEn: string;
  startCityAr: string;
  startCityEn: string;
  endCityAr: string;
  endCityEn: string;
  /** Duration in hours per segment; null = "?" unknown leg */
  legs: (number | null)[];
}

export function isValidJourneyTimelineData(
  d: Record<string, unknown>
): d is Record<string, unknown> & JourneyTimelineData {
  return Array.isArray(d.legs) && d.legs.length >= 3;
}

export function JourneyTimelineScene({
  data,
  lang = "ar",
}: {
  data: JourneyTimelineData;
  lang?: "ar" | "en";
}) {
  const isEn = lang === "en";
  return (
    <div dir="ltr" className="w-full py-2 flex flex-col items-center gap-3">
      <div className="w-full flex items-center justify-between px-2 text-xs font-black">
        <span className="px-3 py-1 rounded-xl bg-amber-100 text-amber-900 border border-amber-300">
          {isEn ? `${data.startCityEn} • ${data.startTimeEn}` : `${data.startCityAr} • ${data.startTimeAr}`}
        </span>
        <span className="px-3 py-1 rounded-xl bg-brand-100 text-brand-900 border border-brand-300">
          {isEn ? `${data.endCityEn} • ${data.endTimeEn}` : `${data.endCityAr} • ${data.endTimeAr}`}
        </span>
      </div>

      <div className="w-full flex items-center justify-between gap-1 px-2">
        {data.legs.map((hrs, idx) => (
          <React.Fragment key={idx}>
            <div className="w-5 h-5 rounded-md bg-brand-600 border-2 border-[#1E1B3A] shrink-0" />
            <div className="flex-1 flex flex-col items-center">
              <div className="w-full h-1.5 rounded-full bg-emerald-500" />
              <span
                className={`mt-1.5 px-2 py-0.5 rounded-lg text-[11px] font-black ${
                  hrs === null
                    ? "bg-rose-600 text-white"
                    : "bg-white dark:bg-white/10 text-[#1E1B3A] dark:text-white border border-slate-200 dark:border-white/15"
                }`}
              >
                {hrs === null
                  ? "?"
                  : isEn
                    ? `${hrs} h`
                    : `${hrs} س`}
              </span>
            </div>
          </React.Fragment>
        ))}
        <div className="w-5 h-5 rounded-md bg-amber-500 border-2 border-[#1E1B3A] shrink-0" />
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════
   9. TANGRAM CUT PIECES & WHOLE SHAPES (Q18)
   ═══════════════════════════════════════════════════════════════════ */
export type WholeShapeKind =
  | "heart"
  | "circle"
  | "arch"
  | "rect"
  | "clover"
  | "house";

export interface TangramPiecesData {
  mode: "pieces" | "whole";
  shapeKind: WholeShapeKind;
  fill?: string;
}

export function isValidTangramPiecesData(
  d: Record<string, unknown>
): d is Record<string, unknown> & TangramPiecesData {
  return typeof d.mode === "string" && typeof d.shapeKind === "string";
}

export function TangramPiecesScene({ data }: { data: TangramPiecesData }) {
  const fill = data.fill || "#0EA5E9";

  if (data.mode === "pieces") {
    if (data.shapeKind === "heart") {
      // 3 crisp cut pieces of a heart: rounded lobe + semicircle + right triangle!
      return (
        <svg viewBox="0 0 260 95" className="w-full max-w-[270px] h-auto select-none">
          {/* Piece 1: Left rounded lobe + half diagonal */}
          <path d="M22 48 A24 24 0 0 1 68 38 L86 20 L48 64 A24 24 0 0 1 22 48 Z" fill={fill} stroke="#1E1B3A" strokeWidth="2.2" />
          {/* Piece 2: Right semicircle */}
          <path d="M135 20 A24 24 0 0 1 135 68 Z" fill={fill} stroke="#1E1B3A" strokeWidth="2.2" />
          {/* Piece 3: Bottom right triangle */}
          <polygon points="184,22 232,22 232,70" fill={fill} stroke="#1E1B3A" strokeWidth="2.2" strokeLinejoin="round" />
        </svg>
      );
    }
    // Variant 2: Arch / Capsule cut into 1 semicircle + 2 right triangles forming a rectangle!
    return (
      <svg viewBox="0 0 260 95" className="w-full max-w-[270px] h-auto select-none">
        {/* Piece 1: Top semicircle */}
        <path d="M20 62 A28 28 0 0 1 76 62 Z" fill={fill} stroke="#1E1B3A" strokeWidth="2.2" />
        {/* Piece 2: Right triangle */}
        <polygon points="108,24 162,24 108,74" fill={fill} stroke="#1E1B3A" strokeWidth="2.2" strokeLinejoin="round" />
        {/* Piece 3: Matching right triangle */}
        <polygon points="190,74 244,24 244,74" fill={fill} stroke="#1E1B3A" strokeWidth="2.2" strokeLinejoin="round" />
      </svg>
    );
  }

  // Whole miniature option SVG
  return (
    <svg viewBox="0 0 80 80" className="w-16 h-16 select-none">
      {data.shapeKind === "heart" && (
        <path
          d="M40 68 C16 52 10 38 14 25 C18 14 31 13 40 24 C49 13 62 14 66 25 C70 38 64 52 40 68 Z"
          fill={fill}
          stroke="#1E1B3A"
          strokeWidth="2.4"
        />
      )}
      {data.shapeKind === "circle" && (
        <circle cx="40" cy="40" r="28" fill={fill} stroke="#1E1B3A" strokeWidth="2.4" />
      )}
      {data.shapeKind === "arch" && (
        <path
          d="M18 68 V38 A22 22 0 0 1 62 38 V68 Z"
          fill={fill}
          stroke="#1E1B3A"
          strokeWidth="2.4"
        />
      )}
      {data.shapeKind === "rect" && (
        <rect x="20" y="14" width="40" height="54" rx="2" fill={fill} stroke="#1E1B3A" strokeWidth="2.4" />
      )}
      {data.shapeKind === "clover" && (
        <path
          d="M40 16 A15 15 0 0 1 54 36 A15 15 0 1 1 40 58 A15 15 0 1 1 26 36 A15 15 0 0 1 40 16 Z"
          fill={fill}
          stroke="#1E1B3A"
          strokeWidth="2.4"
        />
      )}
      {data.shapeKind === "house" && (
        <path
          d="M40 12 L66 36 H58 V68 H22 V36 H14 Z"
          fill={fill}
          stroke="#1E1B3A"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
      )}
    </svg>
  );
}

/* ═══════════════════════════════════════════════════════════════════
   10. SANDCASTLE FLAG HALFWAY HEIGHT (Q21)
   ═══════════════════════════════════════════════════════════════════ */
export interface SandcastleFlagData {
  topCm: number;
  bottomCm: number;
  unitAr?: string;
  unitEn?: string;
}

export function isValidSandcastleFlagData(
  d: Record<string, unknown>
): d is Record<string, unknown> & SandcastleFlagData {
  return typeof d.topCm === "number" && typeof d.bottomCm === "number";
}

export function SandcastleFlagScene({
  data,
  lang = "ar",
}: {
  data: SandcastleFlagData;
  lang?: "ar" | "en";
}) {
  const u = lang === "en" ? data.unitEn || "cm" : data.unitAr || "سم";
  return (
    <svg viewBox="0 0 320 185" className="w-full max-w-[330px] h-auto max-h-[195px] select-none">
      {/* Ground line */}
      <line x1="40" y1="162" x2="280" y2="162" stroke="#1E1B3A" strokeWidth="3" />

      {/* Sandcastle mound */}
      <path
        d="M110 162 C125 110 142 90 160 90 C178 90 195 110 210 162 Z"
        fill="#FACC15"
        stroke="#B45309"
        strokeWidth="2.5"
      />

      {/* Flagpole stuck halfway into mound (top y=24, castle peak y=90, bottom of pole y=126) */}
      <line x1="160" y1="24" x2="160" y2="126" stroke="#1E1B3A" strokeWidth="4" strokeLinecap="round" />
      {/* Flag pennant */}
      <path d="M162 25 Q186 18 214 27 V58 Q186 49 162 56 Z" fill="#3B82F6" stroke="#1E1B3A" strokeWidth="2.2" />

      {/* Left full height guide (topCm) */}
      <line x1="68" y1="24" x2="158" y2="24" stroke="#64748B" strokeWidth="1.5" strokeDasharray="4 3" />
      <line x1="76" y1="24" x2="76" y2="162" stroke="#6344F5" strokeWidth="2.4" />
      <text x="48" y="96" textAnchor="middle" fill="#4C1D95" fontSize="13" fontWeight="900">
        {data.topCm} {u}
      </text>

      {/* Bottom pole clearance (bottomCm) */}
      <line x1="94" y1="126" x2="158" y2="126" stroke="#64748B" strokeWidth="1.5" strokeDasharray="4 3" />
      <line x1="102" y1="126" x2="102" y2="162" stroke="#059669" strokeWidth="2.4" />
      <text x="102" y="120" textAnchor="middle" fill="#047857" fontSize="11" fontWeight="900">
        {data.bottomCm} {u}
      </text>

      {/* Right unknown castle height (?) */}
      <line x1="162" y1="90" x2="252" y2="90" stroke="#64748B" strokeWidth="1.5" strokeDasharray="4 3" />
      <line x1="244" y1="90" x2="244" y2="162" stroke="#E11D48" strokeWidth="2.6" />
      <text x="264" y="130" textAnchor="middle" fill="#E11D48" fontSize="16" fontWeight="900">
        ?
      </text>
    </svg>
  );
}

/* ═══════════════════════════════════════════════════════════════════
   11. 9-SQUARE RECOLORING STRIP (Prompt & Options — Q22)
   ═══════════════════════════════════════════════════════════════════ */
export interface ColorStripData {
  /** Array of color tokens: "dark" | "white" | "gray" */
  squares: ("dark" | "white" | "gray")[];
  compact?: boolean;
}

const STRIP_COLORS: Record<"dark" | "white" | "gray", string> = {
  dark: "#1E293B",
  white: "#FFFFFF",
  gray: "#94A3B8",
};

export function isValidColorStripData(
  d: Record<string, unknown>
): d is Record<string, unknown> & ColorStripData {
  return Array.isArray(d.squares) && d.squares.length >= 5;
}

export function ColorStripScene({ data }: { data: ColorStripData }) {
  const s = data.compact ? 14 : 28;
  const w = data.squares.length * s + 4;
  return (
    <svg
      viewBox={`0 0 ${w} ${s + 4}`}
      className={`w-full ${data.compact ? "max-w-[135px]" : "max-w-[280px]"} h-auto select-none`}
    >
      {data.squares.map((c, idx) => (
        <rect
          key={idx}
          x={2 + idx * s}
          y={2}
          width={s}
          height={s}
          fill={STRIP_COLORS[c]}
          stroke="#0F172A"
          strokeWidth={data.compact ? "1.3" : "2"}
        />
      ))}
    </svg>
  );
}

/* ═══════════════════════════════════════════════════════════════════
   12. BALL TRANSFORMATION MACHINE (Q24)
   ═══════════════════════════════════════════════════════════════════ */
export interface TransformMachineData {
  redToWhite: number;
  whiteToRed: number;
  startRed: number;
  startWhite: number;
}

export function isValidTransformMachineData(
  d: Record<string, unknown>
): d is Record<string, unknown> & TransformMachineData {
  return (
    typeof d.redToWhite === "number" &&
    typeof d.whiteToRed === "number" &&
    typeof d.startRed === "number" &&
    typeof d.startWhite === "number"
  );
}

export function TransformMachineScene({
  data,
  lang = "ar",
}: {
  data: TransformMachineData;
  lang?: "ar" | "en";
}) {
  return (
    <div dir="ltr" className="w-full py-1.5 flex flex-col items-center gap-3">
      <div className="flex flex-wrap items-center justify-center gap-4">
        {/* Rule 1: 1 Red -> N White */}
        <div className="px-4 py-2.5 rounded-2xl bg-white dark:bg-[#231E4B] border-2 border-sky-200 dark:border-sky-700/50 flex flex-col items-center gap-1.5">
          <span className="w-6 h-6 rounded-full bg-rose-500 border-2 border-[#1E1B3A]" />
          <div className="px-3 py-1 rounded-lg bg-sky-400 text-white text-[11px] font-black border border-[#1E1B3A]">
            ↓ {lang === "en" ? "Machine" : "الآلة"} ↓
          </div>
          <div className="flex items-center gap-1">
            {Array.from({ length: data.redToWhite }).map((_, i) => (
              <span key={i} className="w-5 h-5 rounded-full bg-white border-2 border-[#1E1B3A]" />
            ))}
          </div>
        </div>

        {/* Rule 2: 1 White -> M Red */}
        <div className="px-4 py-2.5 rounded-2xl bg-white dark:bg-[#231E4B] border-2 border-sky-200 dark:border-sky-700/50 flex flex-col items-center gap-1.5">
          <span className="w-6 h-6 rounded-full bg-white border-2 border-[#1E1B3A]" />
          <div className="px-3 py-1 rounded-lg bg-sky-400 text-white text-[11px] font-black border border-[#1E1B3A]">
            ↓ {lang === "en" ? "Machine" : "الآلة"} ↓
          </div>
          <div className="flex items-center gap-1">
            {Array.from({ length: data.whiteToRed }).map((_, i) => (
              <span key={i} className="w-5 h-5 rounded-full bg-rose-500 border-2 border-[#1E1B3A]" />
            ))}
          </div>
        </div>
      </div>

      {/* Starting Balls Row */}
      <div className="px-4 py-2 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-700/50 flex items-center gap-2">
        <span className="text-xs font-black text-amber-900 dark:text-amber-200">
          {lang === "en" ? "Start:" : "البداية:"}
        </span>
        {Array.from({ length: data.startRed }).map((_, i) => (
          <span key={`sr-${i}`} className="w-5 h-5 rounded-full bg-rose-500 border-2 border-[#1E1B3A]" />
        ))}
        {Array.from({ length: data.startWhite }).map((_, i) => (
          <span key={`sw-${i}`} className="w-5 h-5 rounded-full bg-white border-2 border-[#1E1B3A]" />
        ))}
      </div>
    </div>
  );
}
