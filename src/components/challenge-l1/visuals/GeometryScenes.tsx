"use client";

import React from "react";

export interface PolygonPiece {
  shape: "triangle" | "rect" | "circle";
  points?: string;
  x?: number;
  y?: number;
  w?: number;
  h?: number;
  cx?: number;
  cy?: number;
  r?: number;
  fill: string;
}

export interface PolygonSceneData {
  pieces: PolygonPiece[];
  captionAr?: string;
  captionEn?: string;
}

export function isValidPolygonSceneData(
  data: Record<string, unknown>
): data is Record<string, unknown> & PolygonSceneData {
  return Array.isArray(data.pieces) && data.pieces.length >= 2;
}

/**
 * Renders illustrated composite geometric figures (houses, rockets, boats,
 * castles) made of exact countable triangles, squares/rectangles, and circles.
 */
export function PolygonScene({
  data,
  lang = "ar",
}: {
  data: PolygonSceneData;
  lang?: "ar" | "en";
}) {
  const caption = lang === "en" ? data.captionEn : data.captionAr;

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
        viewBox="0 0 320 190"
        className="w-full max-w-[330px] h-auto max-h-[200px] select-none"
      >
        <rect
          x="6"
          y="6"
          width="308"
          height="178"
          rx="20"
          fill="#FFFFFF"
          fillOpacity="0.85"
          stroke="#DDD6FE"
          strokeWidth="2"
        />
        {data.pieces.map((p, idx) => {
          if (p.shape === "triangle" && p.points) {
            return (
              <polygon
                key={idx}
                points={p.points}
                fill={p.fill}
                stroke="#1E1B3A"
                strokeWidth="2.4"
                strokeLinejoin="round"
              />
            );
          }
          if (p.shape === "circle") {
            return (
              <circle
                key={idx}
                cx={p.cx || 160}
                cy={p.cy || 95}
                r={p.r || 18}
                fill={p.fill}
                stroke="#1E1B3A"
                strokeWidth="2.4"
              />
            );
          }
          return (
            <rect
              key={idx}
              x={p.x || 100}
              y={p.y || 80}
              width={p.w || 40}
              height={p.h || 40}
              rx="4"
              fill={p.fill}
              stroke="#1E1B3A"
              strokeWidth="2.4"
            />
          );
        })}
      </svg>
    </div>
  );
}

export interface LayerRibbon {
  id: string;
  labelAr: string;
  labelEn: string;
  x: number;
  y: number;
  w: number;
  h: number;
  fill: string;
  textColor?: string;
}

export interface LayerSceneData {
  /** Ordered strictly from BOTTOM (index 0) to TOP (last index) */
  layers: LayerRibbon[];
  captionAr?: string;
  captionEn?: string;
}

export function isValidLayerSceneData(
  data: Record<string, unknown>
): data is Record<string, unknown> & LayerSceneData {
  return Array.isArray(data.layers) && data.layers.length >= 3;
}

/**
 * Renders overlapping stacked ribbons/cards with true painter's z-order
 * (iconic Kangaroo spatial overlap puzzle).
 */
export function LayerScene({
  data,
  lang = "ar",
}: {
  data: LayerSceneData;
  lang?: "ar" | "en";
}) {
  const caption = lang === "en" ? data.captionEn : data.captionAr;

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
        viewBox="0 0 320 200"
        className="w-full max-w-[330px] h-auto max-h-[205px] select-none"
      >
        <rect
          x="6"
          y="6"
          width="308"
          height="188"
          rx="20"
          fill="#FFFFFF"
          fillOpacity="0.9"
          stroke="#DDD6FE"
          strokeWidth="2"
        />
        {data.layers.map((layer) => (
          <g key={layer.id}>
            <rect
              x={layer.x}
              y={layer.y}
              width={layer.w}
              height={layer.h}
              rx="10"
              fill={layer.fill}
              stroke="#1E1B3A"
              strokeWidth="2.6"
            />
            <text
              x={layer.x + 18}
              y={layer.y + 22}
              fill={layer.textColor || "#FFFFFF"}
              fontSize="13"
              fontWeight="900"
              fontFamily="sans-serif"
            >
              {layer.id}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}
