"use client";

import React from "react";
import { getAssetById } from "@/lib/challenge-l1/assets";

export type AccessibleColorToken =
  | "red"
  | "blue"
  | "amber"
  | "green"
  | "purple"
  | "pink"
  | "teal";

/**
 * Color-blind-safe palette paired with subtle inner pattern cues so
 * questions never rely on color alone (VISUAL-SYSTEM.md).
 */
export const ACCESSIBLE_COLOR_MAP: Record<
  AccessibleColorToken,
  { fill: string; stroke: string; labelAr: string; symbol: string }
> = {
  red: { fill: "#F43F5E", stroke: "#9F1239", labelAr: "أحمر", symbol: "●" },
  blue: { fill: "#3B82F6", stroke: "#1D4ED8", labelAr: "أزرق", symbol: "■" },
  amber: { fill: "#F59E0B", stroke: "#B45309", labelAr: "أصفر", symbol: "▲" },
  green: { fill: "#10B981", stroke: "#047857", labelAr: "أخضر", symbol: "◆" },
  purple: { fill: "#7C5CFC", stroke: "#4126B8", labelAr: "بنفسجي", symbol: "★" },
  pink: { fill: "#EC4899", stroke: "#9D174D", labelAr: "وردي", symbol: "♥" },
  teal: { fill: "#14B8A6", stroke: "#0F766E", labelAr: "فيروزي", symbol: "✦" },
};

export interface ChallengeGlyphProps {
  assetId: string;
  size?: number;
  fill?: string;
  stroke?: string;
  rotationDeg?: number;
  className?: string;
}

/**
 * Renders crisp, original parametric SVG glyphs for every registered asset ID
 * in CHALLENGE_L1_ASSETS. Seamlessly upgrades to approved `.webp` when present
 * and approved in the asset registry without altering generator contracts.
 */
export function ChallengeGlyph({
  assetId,
  size = 44,
  fill,
  stroke = "#1E1B3A",
  rotationDeg = 0,
  className = "",
}: ChallengeGlyphProps) {
  const entry = getAssetById(assetId);
  const color = fill || entry?.defaultFill || "#6344F5";
  const label = entry?.labelAr || assetId;

  // If a custom approved WebP asset exists in the future, render it cleanly
  if (entry && entry.approved && entry.format === "webp" && entry.source) {
    return (
      /* eslint-disable-next-line @next/next/no-img-element */
      <img
        src={entry.source}
        alt={label}
        width={size}
        height={size}
        style={{ transform: rotationDeg ? `rotate(${rotationDeg}deg)` : undefined }}
        className={`inline-block object-contain select-none ${className}`}
      />
    );
  }

  const renderShape = () => {
    switch (assetId) {
      case "circle":
        return (
          <>
            <circle cx="24" cy="24" r="17" fill={color} stroke={stroke} strokeWidth="2.5" />
            <ellipse cx="19" cy="17" rx="5" ry="3" fill="#FFFFFF" fillOpacity="0.45" />
          </>
        );
      case "square":
        return (
          <>
            <rect x="7" y="7" width="34" height="34" rx="6" fill={color} stroke={stroke} strokeWidth="2.5" />
            <rect x="11" y="11" width="12" height="5" rx="2.5" fill="#FFFFFF" fillOpacity="0.4" />
          </>
        );
      case "rectangle":
        return (
          <>
            <rect x="4" y="12" width="40" height="24" rx="5" fill={color} stroke={stroke} strokeWidth="2.5" />
            <rect x="8" y="16" width="14" height="4" rx="2" fill="#FFFFFF" fillOpacity="0.4" />
          </>
        );
      case "triangle":
        return (
          <>
            <polygon points="24,6 42,40 6,40" fill={color} stroke={stroke} strokeWidth="2.5" strokeLinejoin="round" />
            <polygon points="24,13 31,27 17,27" fill="#FFFFFF" fillOpacity="0.22" />
          </>
        );
      case "cube":
        return (
          <g stroke={stroke} strokeWidth="2" strokeLinejoin="round">
            <polygon points="24,5 41,14 24,23 7,14" fill={color} />
            <polygon points="7,14 24,23 24,42 7,33" fill={color} fillOpacity="0.82" />
            <polygon points="41,14 24,23 24,42 41,33" fill={color} fillOpacity="0.62" />
          </g>
        );
      case "arrow":
        return (
          <path
            d="M8 24 H34 M25 14 L37 24 L25 34"
            fill="none"
            stroke={color}
            strokeWidth="5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        );
      case "apple":
        return (
          <>
            <path
              d="M24 14 C16 12 9 18 10 27 C11 36 17 42 22 41 C23.5 40.7 24.5 40.7 26 41 C31 42 37 36 38 27 C39 18 32 12 24 14 Z"
              fill={color}
              stroke={stroke}
              strokeWidth="2.2"
            />
            <path d="M24 14 Q25 8 29 7" fill="none" stroke="#78350F" strokeWidth="2.5" strokeLinecap="round" />
            <ellipse cx="29" cy="11" rx="5" ry="2.5" transform="rotate(-20 29 11)" fill="#10B981" stroke={stroke} strokeWidth="1.5" />
            <ellipse cx="17" cy="22" rx="3" ry="5" fill="#FFFFFF" fillOpacity="0.35" />
          </>
        );
      case "pear":
        return (
          <>
            <path
              d="M24 11 C19 11 18 18 15 24 C12 30 14 41 24 41 C34 41 36 30 33 24 C30 18 29 11 24 11 Z"
              fill={color}
              stroke={stroke}
              strokeWidth="2.2"
            />
            <path d="M24 11 L25 6" stroke="#78350F" strokeWidth="2.4" strokeLinecap="round" />
            <ellipse cx="19" cy="30" rx="2.5" ry="4.5" fill="#FFFFFF" fillOpacity="0.35" />
          </>
        );
      case "ball":
        return (
          <>
            <circle cx="24" cy="24" r="17" fill={color} stroke={stroke} strokeWidth="2.4" />
            <path d="M11 14 Q24 22 37 14" fill="none" stroke="#FFFFFF" strokeWidth="2.5" strokeOpacity="0.7" />
            <path d="M11 34 Q24 26 37 34" fill="none" stroke="#FFFFFF" strokeWidth="2.5" strokeOpacity="0.7" />
          </>
        );
      case "toy-car":
        return (
          <g stroke={stroke} strokeWidth="2" strokeLinejoin="round">
            <path d="M7 28 L11 18 H34 L39 28 H42 V34 H6 V28 Z" fill={color} />
            <rect x="14" y="20" width="9" height="6" rx="1.5" fill="#E0F2FE" />
            <rect x="25" y="20" width="8" height="6" rx="1.5" fill="#E0F2FE" />
            <circle cx="14" cy="35" r="4.5" fill="#1E293B" />
            <circle cx="34" cy="35" r="4.5" fill="#1E293B" />
          </g>
        );
      case "coin":
        return (
          <>
            <circle cx="24" cy="24" r="16" fill={color} stroke={stroke} strokeWidth="2.4" />
            <circle cx="24" cy="24" r="11" fill="none" stroke="#FFFFFF" strokeWidth="2" strokeDasharray="3 2" />
            <circle cx="24" cy="24" r="4" fill="#FFFFFF" fillOpacity="0.65" />
          </>
        );
      case "cup":
      case "juice-glass":
        return (
          <g stroke={stroke} strokeWidth="2.2" strokeLinejoin="round">
            <polygon points="12,10 36,10 32,40 16,40" fill="#E0F2FE" />
            <polygon points="14,20 34,20 31.5,39 16.5,39" fill={color} />
          </g>
        );
      case "gift-box":
      case "treasure-chest":
        return (
          <g stroke={stroke} strokeWidth="2.2" strokeLinejoin="round">
            <rect x="8" y="16" width="32" height="24" rx="4" fill={color} />
            <rect x="6" y="12" width="36" height="7" rx="3" fill={color} />
            <rect x="21" y="12" width="6" height="28" fill="#FDE047" />
          </g>
        );
      case "pencil":
        return (
          <g stroke={stroke} strokeWidth="2" strokeLinejoin="round">
            <rect x="10" y="18" width="24" height="10" rx="2" fill={color} />
            <polygon points="34,18 43,23 34,28" fill="#FDE68A" />
            <polygon points="40,21.3 43,23 40,24.7" fill="#1E293B" />
            <rect x="6" y="18" width="5" height="10" rx="2" fill="#FDA4AF" />
          </g>
        );
      case "robot":
        return (
          <g stroke={stroke} strokeWidth="2.2" strokeLinejoin="round">
            <line x1="24" y1="6" x2="24" y2="12" />
            <circle cx="24" cy="5" r="2.5" fill="#F59E0B" />
            <rect x="10" y="12" width="28" height="24" rx="7" fill={color} />
            <circle cx="18" cy="22" r="3" fill="#FFFFFF" />
            <circle cx="30" cy="22" r="3" fill="#FFFFFF" />
            <rect x="17" y="29" width="14" height="3.5" rx="1.75" fill="#FDE047" />
          </g>
        );
      default:
        // Clean Claymorphism badge fallback for animals/clothing/characters until WebP art is approved
        return (
          <>
            <rect x="6" y="6" width="36" height="36" rx="12" fill={color} stroke={stroke} strokeWidth="2.3" />
            <ellipse cx="18" cy="14" rx="7" ry="3" fill="#FFFFFF" fillOpacity="0.35" />
            <text
              x="24"
              y="29"
              textAnchor="middle"
              fill="#FFFFFF"
              fontSize="13"
              fontWeight="900"
              fontFamily="sans-serif"
            >
              {label.slice(0, 2)}
            </text>
          </>
        );
    }
  };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      role="img"
      aria-label={label}
      style={{ transform: rotationDeg ? `rotate(${rotationDeg}deg)` : undefined }}
      className={`inline-block shrink-0 select-none ${className}`}
    >
      <title>{label}</title>
      {renderShape()}
    </svg>
  );
}
