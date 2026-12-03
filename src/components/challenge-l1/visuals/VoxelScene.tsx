"use client";

import React from "react";

export interface VoxelCoord {
  x: number;
  y: number;
  z: number;
  color?: "purple" | "amber" | "emerald" | "sky" | "rose";
}

export interface VoxelSceneData {
  voxels: VoxelCoord[];
  captionAr?: string;
  captionEn?: string;
}

const VOXEL_PALETTES = {
  purple: { top: "#C4B5FD", left: "#8B5CF6", right: "#5B21B6" },
  amber: { top: "#FDE68A", left: "#F59E0B", right: "#B45309" },
  emerald: { top: "#A7F3D0", left: "#10B981", right: "#047857" },
  sky: { top: "#BAE6FD", left: "#0EA5E9", right: "#0369A1" },
  rose: { top: "#FECDD3", left: "#F43F5E", right: "#9F1239" },
};

export function isValidVoxelSceneData(
  data: Record<string, unknown>
): data is Record<string, unknown> & VoxelSceneData {
  return Array.isArray(data.voxels) && data.voxels.length >= 1;
}

/**
 * Crisp 3D isometric stacked-cube renderer with exact painter's-algorithm depth sorting.
 * Classic Kangaroo spatial thinking visual!
 */
export function VoxelScene({
  data,
  lang = "ar",
}: {
  data: VoxelSceneData;
  lang?: "ar" | "en";
}) {
  const caption = lang === "en" ? data.captionEn : data.captionAr;

  // Painter's algorithm sort: draw back-to-front (smaller x+y first, smaller z first)
  const sorted = [...data.voxels].sort((a, b) => {
    const depthA = a.x + a.y;
    const depthB = b.x + b.y;
    if (depthA !== depthB) return depthA - depthB;
    return a.z - b.z;
  });

  const dx = 24;
  const dy = 13;
  const dz = 24;

  // Compute bounding box dynamically so figure is always centered nicely
  const projected = sorted.map((v) => {
    const cx = (v.x - v.y) * dx;
    const cy = (v.x + v.y) * dy - v.z * dz;
    return { ...v, cx, cy };
  });

  const xs = projected.map((p) => p.cx);
  const ys = projected.map((p) => p.cy);
  const minX = Math.min(...xs) - dx - 18;
  const maxX = Math.max(...xs) + dx + 18;
  const minY = Math.min(...ys) - dy - 18;
  const maxY = Math.max(...ys) + dy + dz + 18;
  const width = Math.max(180, maxX - minX);
  const height = Math.max(150, maxY - minY);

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
        viewBox={`${minX} ${minY} ${width} ${height}`}
        className="w-full max-w-[300px] h-auto max-h-[210px] select-none"
        role="img"
        aria-label={caption || "3D cubes"}
      >
        {projected.map((p, idx) => {
          const pal = VOXEL_PALETTES[p.color || "purple"];
          const topPoints = `${p.cx},${p.cy - dy} ${p.cx + dx},${p.cy} ${p.cx},${p.cy + dy} ${p.cx - dx},${p.cy}`;
          const leftPoints = `${p.cx - dx},${p.cy} ${p.cx},${p.cy + dy} ${p.cx},${p.cy + dy + dz} ${p.cx - dx},${p.cy + dz}`;
          const rightPoints = `${p.cx + dx},${p.cy} ${p.cx},${p.cy + dy} ${p.cx},${p.cy + dy + dz} ${p.cx + dx},${p.cy + dz}`;

          return (
            <g
              key={`${p.x}-${p.y}-${p.z}-${idx}`}
              stroke="#1E1B3A"
              strokeWidth="1.8"
              strokeLinejoin="round"
            >
              <polygon points={leftPoints} fill={pal.left} />
              <polygon points={rightPoints} fill={pal.right} />
              <polygon points={topPoints} fill={pal.top} />
            </g>
          );
        })}
      </svg>
    </div>
  );
}
