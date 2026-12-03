"use client";

import React from "react";
import { ChallengeGlyph } from "./SvgPrimitives";

export interface MotionCellMarker {
  row: number;
  col: number;
  assetId?: string;
  label?: string;
  isObstacle?: boolean;
  isStart?: boolean;
}

export interface MotionSceneData {
  rows: number;
  cols: number;
  markers: MotionCellMarker[];
  arrows?: ("U" | "D" | "L" | "R")[];
  captionAr?: string;
  captionEn?: string;
}

const ARROW_CHAR: Record<"U" | "D" | "L" | "R", string> = {
  U: "↑",
  D: "↓",
  L: "←",
  R: "→",
};

export function isValidMotionSceneData(
  data: Record<string, unknown>
): data is Record<string, unknown> & MotionSceneData {
  return (
    typeof data.rows === "number" &&
    typeof data.cols === "number" &&
    Array.isArray(data.markers)
  );
}

/**
 * Illustrated grid map with character, obstacles, destinations, and directional step arrows.
 */
export function MotionScene({
  data,
  lang = "ar",
}: {
  data: MotionSceneData;
  lang?: "ar" | "en";
}) {
  const caption = lang === "en" ? data.captionEn : data.captionAr;
  const markerMap = new Map<string, MotionCellMarker>();
  for (const m of data.markers) {
    markerMap.set(`${m.row},${m.col}`, m);
  }

  return (
    <div dir="ltr" className="w-full py-1 flex flex-col items-center gap-3">
      {caption && (
        <div
          dir={lang === "ar" ? "rtl" : "ltr"}
          className="text-xs font-extrabold text-brand-700 dark:text-brand-200 px-3 py-1 rounded-full bg-brand-50 dark:bg-brand-900/40"
        >
          {caption}
        </div>
      )}

      <div
        className="grid gap-1.5 p-2.5 rounded-2xl bg-emerald-50/90 dark:bg-[#142529] border-2 border-emerald-300/80 dark:border-emerald-700/50 shadow-sm"
        style={{
          gridTemplateColumns: `repeat(${data.cols}, minmax(0, 1fr))`,
        }}
      >
        {Array.from({ length: data.rows * data.cols }).map((_, idx) => {
          const r = Math.floor(idx / data.cols);
          const c = idx % data.cols;
          const m = markerMap.get(`${r},${c}`);

          return (
            <div
              key={`${r}-${c}`}
              className={`w-12 h-12 sm:w-14 sm:h-14 rounded-xl border flex flex-col items-center justify-center relative ${
                m?.isObstacle
                  ? "bg-slate-200 dark:bg-slate-700 border-slate-400"
                  : m?.isStart
                    ? "bg-amber-100 dark:bg-amber-900/60 border-amber-400 border-2"
                    : "bg-white dark:bg-[#1E1A3E] border-emerald-200 dark:border-emerald-800/50"
              }`}
            >
              {m?.assetId && <ChallengeGlyph assetId={m.assetId} size={34} />}
              {m?.label && (
                <span className="text-[11px] font-black text-[#1E1B3A] dark:text-white leading-none">
                  {m.label}
                </span>
              )}
            </div>
          );
        })}
      </div>

      {data.arrows && data.arrows.length > 0 && (
        <div className="flex flex-wrap items-center justify-center gap-1.5 px-3 py-2 rounded-2xl bg-white/90 dark:bg-[#1E1A42] border border-[#DED6FB] dark:border-[#3E357C]">
          {data.arrows.map((dir, i) => (
            <span
              key={i}
              className="w-8 h-8 rounded-xl bg-brand-600 text-white font-black text-base flex items-center justify-center shadow-sm"
            >
              {ARROW_CHAR[dir]}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

export interface GraphNodeItem {
  id: string;
  x: number;
  y: number;
  labelAr: string;
  labelEn: string;
  assetId?: string;
  fill: string;
}

export interface GraphEdgeItem {
  from: string;
  to: string;
  curveOffset?: number;
  label?: string;
}

export interface GraphSceneData {
  nodes: GraphNodeItem[];
  edges: GraphEdgeItem[];
  captionAr?: string;
  captionEn?: string;
}

export function isValidGraphSceneData(
  data: Record<string, unknown>
): data is Record<string, unknown> & GraphSceneData {
  return Array.isArray(data.nodes) && Array.isArray(data.edges);
}

/**
 * Illustrated islands/bridges/friends connection graph for path counting & handshake puzzles.
 */
export function GraphScene({
  data,
  lang = "ar",
}: {
  data: GraphSceneData;
  lang?: "ar" | "en";
}) {
  const caption = lang === "en" ? data.captionEn : data.captionAr;
  const nodeById = new Map(data.nodes.map((n) => [n.id, n]));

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
        viewBox="0 0 380 185"
        className="w-full max-w-[390px] h-auto max-h-[195px] select-none"
      >
        <rect
          x="6"
          y="6"
          width="368"
          height="173"
          rx="20"
          fill="#F0F9FF"
          stroke="#BAE6FD"
          strokeWidth="2"
        />

        {/* Edges */}
        {data.edges.map((edge, idx) => {
          const a = nodeById.get(edge.from);
          const b = nodeById.get(edge.to);
          if (!a || !b) return null;
          const mx = (a.x + b.x) / 2;
          const my = (a.y + b.y) / 2 + (edge.curveOffset || 0);
          return (
            <g key={idx}>
              <path
                d={`M ${a.x} ${a.y} Q ${mx} ${my} ${b.x} ${b.y}`}
                fill="none"
                stroke="#6344F5"
                strokeWidth="4"
                strokeLinecap="round"
              />
              {edge.label && (
                <g>
                  <circle
                    cx={mx}
                    cy={my}
                    r="11"
                    fill="#FEF08A"
                    stroke="#92400E"
                    strokeWidth="1.8"
                  />
                  <text
                    x={mx}
                    y={my + 4}
                    textAnchor="middle"
                    fill="#78350F"
                    fontSize="11"
                    fontWeight="900"
                    fontFamily="sans-serif"
                  >
                    {edge.label}
                  </text>
                </g>
              )}
            </g>
          );
        })}

        {/* Nodes */}
        {data.nodes.map((n) => (
          <g key={n.id}>
            <circle
              cx={n.x}
              cy={n.y}
              r="24"
              fill={n.fill}
              stroke="#1E1B3A"
              strokeWidth="2.4"
            />
            <text
              x={n.x}
              y={n.y + 4}
              textAnchor="middle"
              fill="#FFFFFF"
              fontSize="12"
              fontWeight="900"
              fontFamily="sans-serif"
            >
              {lang === "en" ? n.labelEn : n.labelAr}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}
