"use client";

import React from "react";

/* ═══════════════════════════════════════════════════════════════════
   1. MATH CARD SCENE (Algebra, Number Theory, Equations, Sequences)
   ═══════════════════════════════════════════════════════════════════ */
export interface MathCardData {
  /** Primary mathematical formulas/lines rendered in crisp LTR math typography */
  lines: string[];
  badgeAr?: string;
  badgeEn?: string;
  footerAr?: string;
  footerEn?: string;
}

export function isValidMathCardData(
  d: Record<string, unknown>
): d is Record<string, unknown> & MathCardData {
  return Array.isArray(d.lines) && d.lines.length >= 1;
}

export function MathCardScene({
  data,
  lang = "ar",
}: {
  data: MathCardData;
  lang?: "ar" | "en";
}) {
  const badge = lang === "en" ? data.badgeEn : data.badgeAr;
  const footer = lang === "en" ? data.footerEn : data.footerAr;
  return (
    <div dir="ltr" className="w-full py-2 flex flex-col items-center gap-2.5">
      {badge && (
        <div
          dir={lang === "ar" ? "rtl" : "ltr"}
          className="text-xs font-extrabold text-brand-700 dark:text-brand-200 px-3 py-1 rounded-full bg-brand-50 dark:bg-brand-900/40"
        >
          {badge}
        </div>
      )}
      <div className="w-full max-w-md rounded-2xl bg-white dark:bg-[#231E4B] border-2 border-brand-200 dark:border-brand-700/60 px-5 py-4 shadow-sm flex flex-col items-center gap-2">
        {data.lines.map((ln, idx) => (
          <div
            key={idx}
            className={`${
              idx === 0 ? "text-xl sm:text-2xl" : "text-lg sm:text-xl"
            } font-black tracking-wide text-[#1E1B3A] dark:text-white text-center font-mono`}
          >
            {ln}
          </div>
        ))}
      </div>
      {footer && (
        <div
          dir={lang === "ar" ? "rtl" : "ltr"}
          className="text-xs font-bold text-[#554E82] dark:text-[#CFC9F5]"
        >
          {footer}
        </div>
      )}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════
   2. GEOMETRY DIAGRAM SCENE (Precision Multi-Variant Olympiad Figures)
   ═══════════════════════════════════════════════════════════════════ */
export type GeometryVariant =
  | "cut-square"
  | "tri-in-square"
  | "right-tri"
  | "folded-rect"
  | "circle-angles"
  | "shaded-grid"
  | "parallel-lines"
  | "nested-squares"
  | "trapezoid-area"
  | "polygon-angles";

export interface GeometryDiagramData {
  variant: GeometryVariant;
  labels?: string[];
  /** Optional numeric parameters for exact figure rendering */
  params?: Record<string, number>;
  captionAr?: string;
  captionEn?: string;
}

export function isValidGeometryDiagramData(
  d: Record<string, unknown>
): d is Record<string, unknown> & GeometryDiagramData {
  return typeof d.variant === "string";
}

export function GeometryDiagramScene({
  data,
  lang = "ar",
}: {
  data: GeometryDiagramData;
  lang?: "ar" | "en";
}) {
  const caption = lang === "en" ? data.captionEn : data.captionAr;
  const labels = data.labels || [];
  const p = data.params || {};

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

      {data.variant === "cut-square" && (
        <svg viewBox="0 0 240 190" className="w-full max-w-[235px] h-auto select-none">
          {/* Original dashed square */}
          <rect x="45" y="20" width="150" height="150" fill="none" stroke="#94A3B8" strokeWidth="2" strokeDasharray="5 4" />
          {/* Remaining plus-like octagon after cutting 4 corner squares */}
          <polygon
            points="78,20 162,20 162,53 195,53 195,137 162,137 162,170 78,170 78,137 45,137 45,53 78,53"
            fill="#DDD6FE"
            stroke="#4C1D95"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          <text x="120" y="14" textAnchor="middle" fill="#1E1B3A" fontSize="13" fontWeight="900">
            {labels[0] || "10"}
          </text>
          <text x="61" y="42" textAnchor="middle" fill="#E11D48" fontSize="11" fontWeight="900">
            {labels[1] || "2"}
          </text>
        </svg>
      )}

      {data.variant === "tri-in-square" && (
        <svg viewBox="0 0 220 190" className="w-full max-w-[215px] h-auto select-none">
          <rect x="35" y="18" width="150" height="150" fill="#F8FAFC" stroke="#1E1B3A" strokeWidth="2.8" />
          {/* Equilateral triangle on bottom edge */}
          <polygon points="35,168 185,168 110,38" fill="#FEF3C7" stroke="#D97706" strokeWidth="2.6" strokeLinejoin="round" />
          {/* Diagonal */}
          <line x1="35" y1="168" x2="185" y2="18" stroke="#6344F5" strokeWidth="2.6" strokeDasharray="6 4" />
          <text x="64" y="152" fill="#4C1D95" fontSize="12" fontWeight="900">{labels[0] || "?"}</text>
          <text x="26" y="175" fill="#1E1B3A" fontSize="11" fontWeight="900">A</text>
          <text x="190" y="175" fill="#1E1B3A" fontSize="11" fontWeight="900">B</text>
          <text x="190" y="18" fill="#1E1B3A" fontSize="11" fontWeight="900">C</text>
          <text x="26" y="18" fill="#1E1B3A" fontSize="11" fontWeight="900">D</text>
          <text x="110" y="32" textAnchor="middle" fill="#B45309" fontSize="11" fontWeight="900">E</text>
        </svg>
      )}

      {data.variant === "right-tri" && (
        <svg viewBox="0 0 250 185" className="w-full max-w-[250px] h-auto select-none">
          <polygon points="44,154 208,154 44,34" fill="#EEF2FF" stroke="#4C1D95" strokeWidth="2.8" strokeLinejoin="round" />
          {/* Right angle marker */}
          <polyline points="44,138 60,138 60,154" fill="none" stroke="#1E1B3A" strokeWidth="2" />
          {/* Optional inscribed circle */}
          {p.showIncircle === 1 && (
            <>
              <circle cx="80" cy="118" r="36" fill="#FEF3C7" fillOpacity="0.65" stroke="#D97706" strokeWidth="2.4" />
              <line x1="80" y1="118" x2="80" y2="154" stroke="#E11D48" strokeWidth="2.2" />
              <text x="90" y="140" fill="#E11D48" fontSize="13" fontWeight="900">r = ?</text>
            </>
          )}
          <text x="24" y="98" textAnchor="middle" fill="#1E1B3A" fontSize="14" fontWeight="900">
            {labels[0] || "a"}
          </text>
          <text x="126" y="174" textAnchor="middle" fill="#1E1B3A" fontSize="14" fontWeight="900">
            {labels[1] || "b"}
          </text>
          <text x="142" y="84" textAnchor="middle" fill="#4C1D95" fontSize="14" fontWeight="900">
            {labels[2] || "c"}
          </text>
        </svg>
      )}

      {data.variant === "folded-rect" && (
        <svg viewBox="0 0 260 175" className="w-full max-w-[260px] h-auto select-none">
          <rect x="34" y="30" width="192" height="114" fill="#F1F5F9" stroke="#1E1B3A" strokeWidth="2.6" />
          {/* Diagonal BD */}
          <line x1="34" y1="144" x2="226" y2="30" stroke="#94A3B8" strokeWidth="1.8" strokeDasharray="5 4" />
          {/* Fold crease perpendicular bisector */}
          <line x1="94" y1="30" x2="166" y2="144" stroke="#E11D48" strokeWidth="3.2" />
          <text x="130" y="22" textAnchor="middle" fill="#1E1B3A" fontSize="13" fontWeight="900">
            {labels[0] || "8"}
          </text>
          <text x="18" y="92" textAnchor="middle" fill="#1E1B3A" fontSize="13" fontWeight="900">
            {labels[1] || "6"}
          </text>
          <text x="148" y="82" fill="#E11D48" fontSize="13" fontWeight="900">?</text>
        </svg>
      )}

      {data.variant === "circle-angles" && (
        <svg viewBox="0 0 220 185" className="w-full max-w-[215px] h-auto select-none">
          <circle cx="110" cy="94" r="72" fill="#FFFBEB" stroke="#1E1B3A" strokeWidth="2.6" />
          <circle cx="110" cy="94" r="3.5" fill="#1E1B3A" />
          {/* Central angle AOB & Inscribed angle ACB */}
          <line x1="110" y1="94" x2="54" y2="138" stroke="#D97706" strokeWidth="2.4" />
          <line x1="110" y1="94" x2="166" y2="138" stroke="#D97706" strokeWidth="2.4" />
          <line x1="110" y1="22" x2="54" y2="138" stroke="#6344F5" strokeWidth="2.4" />
          <line x1="110" y1="22" x2="166" y2="138" stroke="#6344F5" strokeWidth="2.4" />
          <text x="110" y="118" textAnchor="middle" fill="#B45309" fontSize="13" fontWeight="900">
            {labels[0] || "O"}
          </text>
          <text x="110" y="54" textAnchor="middle" fill="#4C1D95" fontSize="13" fontWeight="900">
            {labels[1] || "?"}
          </text>
        </svg>
      )}

      {data.variant === "shaded-grid" && (
        <svg viewBox="0 0 240 165" className="w-full max-w-[235px] h-auto select-none">
          <rect x="28" y="20" width="184" height="122" fill="#FFFFFF" stroke="#1E1B3A" strokeWidth="2.6" />
          {/* Shaded interior triangle spanning base to top edge */}
          <polygon points="28,142 212,142 146,20" fill="#A7F3D0" stroke="#047857" strokeWidth="2.4" strokeLinejoin="round" />
          <text x="120" y="158" textAnchor="middle" fill="#1E1B3A" fontSize="13" fontWeight="900">
            {labels[0] || "W"}
          </text>
          <text x="14" y="84" textAnchor="middle" fill="#1E1B3A" fontSize="13" fontWeight="900">
            {labels[1] || "H"}
          </text>
        </svg>
      )}

      {data.variant === "parallel-lines" && (
        <svg viewBox="0 0 260 170" className="w-full max-w-[260px] h-auto select-none">
          <line x1="20" y1="46" x2="240" y2="46" stroke="#1E1B3A" strokeWidth="2.8" />
          <line x1="20" y1="126" x2="240" y2="126" stroke="#1E1B3A" strokeWidth="2.8" />
          {/* Zig-zag or transversal */}
          <polyline points="68,46 146,88 86,126" fill="none" stroke="#6344F5" strokeWidth="3" />
          <text x="98" y="64" fill="#047857" fontSize="13" fontWeight="900">{labels[0] || "α"}</text>
          <text x="108" y="120" fill="#047857" fontSize="13" fontWeight="900">{labels[1] || "β"}</text>
          <text x="158" y="92" fill="#E11D48" fontSize="14" fontWeight="900">{labels[2] || "x = ?"}</text>
        </svg>
      )}

      {data.variant === "nested-squares" && (
        <svg viewBox="0 0 210 190" className="w-full max-w-[205px] h-auto select-none">
          <rect x="30" y="20" width="150" height="150" fill="#EDE9FE" stroke="#4C1D95" strokeWidth="2.6" />
          <polygon points="105,20 180,95 105,170 30,95" fill="#FDE68A" stroke="#B45309" strokeWidth="2.6" />
          {p.layers === 3 && (
            <rect x="67.5" y="57.5" width="75" height="75" fill="#A7F3D0" stroke="#047857" strokeWidth="2.4" />
          )}
          <text x="105" y="14" textAnchor="middle" fill="#1E1B3A" fontSize="13" fontWeight="900">
            {labels[0] || "S"}
          </text>
        </svg>
      )}

      {data.variant === "trapezoid-area" && (
        <svg viewBox="0 0 260 175" className="w-full max-w-[260px] h-auto select-none">
          <polygon points="68,36 192,36 228,140 32,140" fill="#DBEAFE" stroke="#1D4ED8" strokeWidth="2.8" strokeLinejoin="round" />
          <line x1="68" y1="36" x2="68" y2="140" stroke="#E11D48" strokeWidth="2.2" strokeDasharray="5 4" />
          <text x="130" y="26" textAnchor="middle" fill="#1E1B3A" fontSize="13" fontWeight="900">{labels[0] || "a"}</text>
          <text x="130" y="160" textAnchor="middle" fill="#1E1B3A" fontSize="13" fontWeight="900">{labels[1] || "b"}</text>
          <text x="84" y="96" fill="#E11D48" fontSize="13" fontWeight="900">{labels[2] || "h"}</text>
        </svg>
      )}

      {data.variant === "polygon-angles" && (
        <svg viewBox="0 0 220 185" className="w-full max-w-[210px] h-auto select-none">
          {(() => {
            const sides = Math.max(5, Math.min(10, p.sides || 6));
            const pts = Array.from({ length: sides }, (_, i) => {
              const ang = (i * 2 * Math.PI) / sides - Math.PI / 2;
              return `${110 + Math.cos(ang) * 68},${94 + Math.sin(ang) * 68}`;
            }).join(" ");
            return (
              <polygon
                points={pts}
                fill="#FCE7F3"
                stroke="#BE185D"
                strokeWidth="2.8"
                strokeLinejoin="round"
              />
            );
          })()}
          <text x="110" y="98" textAnchor="middle" fill="#831843" fontSize="14" fontWeight="900">
            {labels[0] || `${p.sides || 6}-gon`}
          </text>
        </svg>
      )}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════
   3. CIRCLE PASSING SCENE (Kangaroo 2024 Ecolier/Benjamin Ring Game)
   ═══════════════════════════════════════════════════════════════════ */
export interface CirclePassData {
  count: number;
  step: number;
  startPlayer: number;
  captionAr?: string;
  captionEn?: string;
}

export function isValidCirclePassData(
  d: Record<string, unknown>
): d is Record<string, unknown> & CirclePassData {
  return typeof d.count === "number" && d.count >= 5;
}

export function CirclePassScene({
  data,
  lang = "ar",
}: {
  data: CirclePassData;
  lang?: "ar" | "en";
}) {
  const caption = lang === "en" ? data.captionEn : data.captionAr;
  const cx = 110;
  const cy = 96;
  const r = 68;
  const pts = Array.from({ length: data.count }, (_, i) => {
    const ang = (i * 2 * Math.PI) / data.count - Math.PI / 2;
    return {
      num: i + 1,
      x: cx + Math.cos(ang) * r,
      y: cy + Math.sin(ang) * r,
    };
  });
  const pStart = pts[data.startPlayer - 1];
  const pNext = pts[(data.startPlayer - 1 + data.step) % data.count];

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
      <svg viewBox="0 0 220 192" className="w-full max-w-[225px] h-auto select-none">
        <circle cx={cx} cy={cy} r={r} fill="none" stroke="#CBD5E1" strokeWidth="2" strokeDasharray="5 4" />
        {/* First pass chord */}
        <line x1={pStart.x} y1={pStart.y} x2={pNext.x} y2={pNext.y} stroke="#F43F5E" strokeWidth="3" />
        {pts.map((pt) => {
          const isStart = pt.num === data.startPlayer;
          return (
            <g key={pt.num}>
              <circle
                cx={pt.x}
                cy={pt.y}
                r="13"
                fill={isStart ? "#6344F5" : "#FFFFFF"}
                stroke="#1E1B3A"
                strokeWidth="2.2"
              />
              <text
                x={pt.x}
                y={pt.y + 4.5}
                textAnchor="middle"
                fill={isStart ? "#FFFFFF" : "#1E1B3A"}
                fontSize="11"
                fontWeight="900"
              >
                {pt.num}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════
   4. NUMBER TILES / DIGIT CARDS SCENE
   ═══════════════════════════════════════════════════════════════════ */
export interface NumberTilesData {
  tiles: { text: string; tone?: "purple" | "amber" | "emerald" | "rose" | "slate" }[];
  captionAr?: string;
  captionEn?: string;
}

export function isValidNumberTilesData(
  d: Record<string, unknown>
): d is Record<string, unknown> & NumberTilesData {
  return Array.isArray(d.tiles) && d.tiles.length >= 2;
}

const TILE_TONE_CLASSES: Record<string, string> = {
  purple: "bg-brand-100 border-brand-400 text-brand-900 dark:bg-brand-900/60 dark:text-brand-100",
  amber: "bg-amber-100 border-amber-400 text-amber-900 dark:bg-amber-900/60 dark:text-amber-100",
  emerald: "bg-emerald-100 border-emerald-400 text-emerald-900 dark:bg-emerald-900/60 dark:text-emerald-100",
  rose: "bg-rose-100 border-rose-400 text-rose-900 dark:bg-rose-900/60 dark:text-rose-100",
  slate: "bg-white border-slate-300 text-[#1E1B3A] dark:bg-[#231E4B] dark:border-slate-600 dark:text-white",
};

export function NumberTilesScene({
  data,
  lang = "ar",
}: {
  data: NumberTilesData;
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
      <div className="flex flex-wrap items-center justify-center gap-2">
        {data.tiles.map((t, i) => (
          <div
            key={i}
            className={`min-w-[44px] h-12 px-3 rounded-2xl border-2 shadow-sm flex items-center justify-center text-lg sm:text-xl font-black ${
              TILE_TONE_CLASSES[t.tone || "slate"]
            }`}
          >
            {t.text}
          </div>
        ))}
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════
   5. COORDINATE GRAPH SCENE (Cartesian Points / Triangle / Line)
   ═══════════════════════════════════════════════════════════════════ */
export interface CoordinateGraphData {
  points: { x: number; y: number; label: string }[];
  connectPolygon?: boolean;
  maxCoord?: number;
  captionAr?: string;
  captionEn?: string;
}

export function isValidCoordinateGraphData(
  d: Record<string, unknown>
): d is Record<string, unknown> & CoordinateGraphData {
  return Array.isArray(d.points) && d.points.length >= 2;
}

export function CoordinateGraphScene({
  data,
  lang = "ar",
}: {
  data: CoordinateGraphData;
  lang?: "ar" | "en";
}) {
  const caption = lang === "en" ? data.captionEn : data.captionAr;
  const maxC = data.maxCoord || 6;
  const pad = 28;
  const step = 160 / maxC;
  const toX = (x: number) => pad + x * step;
  const toY = (y: number) => 188 - y * step;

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
      <svg viewBox="0 0 218 216" className="w-full max-w-[225px] h-auto select-none">
        {/* Grid lines */}
        {Array.from({ length: maxC + 1 }).map((_, i) => (
          <React.Fragment key={i}>
            <line x1={toX(i)} y1={toY(0)} x2={toX(i)} y2={toY(maxC)} stroke="#E2E8F0" strokeWidth="1.2" />
            <line x1={toX(0)} y1={toY(i)} x2={toX(maxC)} y2={toY(i)} stroke="#E2E8F0" strokeWidth="1.2" />
            <text x={toX(i)} y={toY(0) + 14} textAnchor="middle" fill="#64748B" fontSize="9" fontWeight="800">{i}</text>
            {i > 0 && (
              <text x={toX(0) - 10} y={toY(i) + 3} textAnchor="middle" fill="#64748B" fontSize="9" fontWeight="800">{i}</text>
            )}
          </React.Fragment>
        ))}
        {/* Axes */}
        <line x1={toX(0)} y1={toY(0)} x2={toX(maxC) + 8} y2={toY(0)} stroke="#1E1B3A" strokeWidth="2.4" />
        <line x1={toX(0)} y1={toY(0)} x2={toX(0)} y2={toY(maxC) - 8} stroke="#1E1B3A" strokeWidth="2.4" />

        {/* Optional Polygon / Segment */}
        {data.connectPolygon ? (
          <polygon
            points={data.points.map((pt) => `${toX(pt.x)},${toY(pt.y)}`).join(" ")}
            fill="#C4B5FD"
            fillOpacity="0.45"
            stroke="#6344F5"
            strokeWidth="2.6"
          />
        ) : (
          <polyline
            points={data.points.map((pt) => `${toX(pt.x)},${toY(pt.y)}`).join(" ")}
            fill="none"
            stroke="#6344F5"
            strokeWidth="2.6"
          />
        )}

        {/* Plotted Points */}
        {data.points.map((pt, idx) => (
          <g key={idx}>
            <circle cx={toX(pt.x)} cy={toY(pt.y)} r="5" fill="#E11D48" stroke="#1E1B3A" strokeWidth="1.6" />
            <text x={toX(pt.x) + 6} y={toY(pt.y) - 6} fill="#1E1B3A" fontSize="11" fontWeight="900">
              {pt.label}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════
   6. TWO-CIRCLE VENN DIAGRAM SCENE (Inclusion-Exclusion)
   ═══════════════════════════════════════════════════════════════════ */
export interface VennTwoData {
  leftLabelAr: string;
  leftLabelEn: string;
  rightLabelAr: string;
  rightLabelEn: string;
  leftVal: string;
  midVal: string;
  rightVal: string;
  outsideVal?: string;
}

export function isValidVennTwoData(
  d: Record<string, unknown>
): d is Record<string, unknown> & VennTwoData {
  return typeof d.leftVal === "string" && typeof d.rightVal === "string";
}

export function VennTwoScene({
  data,
  lang = "ar",
}: {
  data: VennTwoData;
  lang?: "ar" | "en";
}) {
  const isEn = lang === "en";
  return (
    <svg viewBox="0 0 320 175" className="w-full max-w-[320px] h-auto select-none">
      <rect x="8" y="8" width="304" height="159" rx="18" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="2" />
      <circle cx="126" cy="94" r="56" fill="#DDD6FE" fillOpacity="0.6" stroke="#6344F5" strokeWidth="2.6" />
      <circle cx="194" cy="94" r="56" fill="#A7F3D0" fillOpacity="0.55" stroke="#059669" strokeWidth="2.6" />
      <text x="108" y="28" textAnchor="middle" fill="#4C1D95" fontSize="12" fontWeight="900">
        {isEn ? data.leftLabelEn : data.leftLabelAr}
      </text>
      <text x="212" y="28" textAnchor="middle" fill="#047857" fontSize="12" fontWeight="900">
        {isEn ? data.rightLabelEn : data.rightLabelAr}
      </text>
      <text x="100" y="99" textAnchor="middle" fill="#1E1B3A" fontSize="16" fontWeight="900">{data.leftVal}</text>
      <text x="160" y="99" textAnchor="middle" fill="#E11D48" fontSize="16" fontWeight="900">{data.midVal}</text>
      <text x="220" y="99" textAnchor="middle" fill="#1E1B3A" fontSize="16" fontWeight="900">{data.rightVal}</text>
      {data.outsideVal && (
        <text x="286" y="152" textAnchor="middle" fill="#475569" fontSize="12" fontWeight="900">
          {data.outsideVal}
        </text>
      )}
    </svg>
  );
}

/* ═══════════════════════════════════════════════════════════════════
   7. CUBE NET 2D UNFOLDED SCENE (Opposite Faces & Folding)
   ═══════════════════════════════════════════════════════════════════ */
export interface CubeNetViewData {
  /** 6 face cells with (col, row, label, fill) */
  faces: { c: number; r: number; label: string; fill?: string }[];
  captionAr?: string;
  captionEn?: string;
}

export function isValidCubeNetViewData(
  d: Record<string, unknown>
): d is Record<string, unknown> & CubeNetViewData {
  return Array.isArray(d.faces) && d.faces.length === 6;
}

export function CubeNetViewScene({
  data,
  lang = "ar",
}: {
  data: CubeNetViewData;
  lang?: "ar" | "en";
}) {
  const caption = lang === "en" ? data.captionEn : data.captionAr;
  const s = 44;
  const maxC = Math.max(...data.faces.map((f) => f.c)) + 1;
  const maxR = Math.max(...data.faces.map((f) => f.r)) + 1;
  const w = maxC * s + 24;
  const h = maxR * s + 24;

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
      <svg viewBox={`0 0 ${w} ${h}`} className="w-full max-w-[230px] h-auto select-none">
        {data.faces.map((f, idx) => (
          <g key={idx}>
            <rect
              x={12 + f.c * s}
              y={12 + f.r * s}
              width={s}
              height={s}
              rx="4"
              fill={f.fill || "#EEF2FF"}
              stroke="#1E1B3A"
              strokeWidth="2.4"
            />
            <text
              x={12 + f.c * s + s / 2}
              y={12 + f.r * s + s / 2 + 6}
              textAnchor="middle"
              fill="#1E1B3A"
              fontSize="16"
              fontWeight="900"
            >
              {f.label}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════
   8. FUNCTION / SEQUENCE TABLE SCENE
   ═══════════════════════════════════════════════════════════════════ */
export interface FunctionTableData {
  headers: string[];
  rows: string[][];
  captionAr?: string;
  captionEn?: string;
}

export function isValidFunctionTableData(
  d: Record<string, unknown>
): d is Record<string, unknown> & FunctionTableData {
  return Array.isArray(d.headers) && Array.isArray(d.rows);
}

export function FunctionTableScene({
  data,
  lang = "ar",
}: {
  data: FunctionTableData;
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
      <table className="border-collapse rounded-2xl overflow-hidden shadow-sm bg-white dark:bg-[#231E4B]">
        <thead>
          <tr className="bg-brand-600 text-white">
            {data.headers.map((h, i) => (
              <th key={i} className="px-4 py-2 text-xs sm:text-sm font-black border border-brand-700">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.rows.map((row, rIdx) => (
            <tr key={rIdx}>
              {row.map((cell, cIdx) => (
                <td
                  key={cIdx}
                  className={`px-4 py-2 text-center text-sm sm:text-base font-black border border-slate-200 dark:border-white/15 ${
                    cell === "?"
                      ? "bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-200"
                      : "text-[#1E1B3A] dark:text-white"
                  }`}
                >
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
