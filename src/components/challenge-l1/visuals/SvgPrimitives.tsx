"use client";

import React, { useId } from "react";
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
 * Color-blind-safe palette paired with distinct shapes/symbols so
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

const EXTRA_LABELS: Record<string, { labelAr: string; defaultFill: string }> = {
  bicycle: { labelAr: "دراجة هوائية", defaultFill: "#10B981" },
  tricycle: { labelAr: "دراجة ثلاثية", defaultFill: "#F97316" },
  star: { labelAr: "نجمة", defaultFill: "#F59E0B" },
  diamond: { labelAr: "معين", defaultFill: "#10B981" },
  heart: { labelAr: "قلب", defaultFill: "#F43F5E" },
  cat: { labelAr: "قطة", defaultFill: "#FB923C" },
  bunny: { labelAr: "أرنب", defaultFill: "#F472B6" },
  bear: { labelAr: "دب", defaultFill: "#B45309" },
  duck: { labelAr: "بطة", defaultFill: "#FACC15" },
  bee: { labelAr: "نحلة", defaultFill: "#FBBF24" },
  flower: { labelAr: "زهرة", defaultFill: "#EC4899" },
  rocket: { labelAr: "صاروخ", defaultFill: "#6344F5" },
  house: { labelAr: "بيت", defaultFill: "#3B82F6" },
  tree: { labelAr: "شجرة", defaultFill: "#16A34A" },
  "ice-cream": { labelAr: "مثلجات", defaultFill: "#F472B6" },
  tshirt: { labelAr: "قميص", defaultFill: "#3B82F6" },
  hat: { labelAr: "قبعة", defaultFill: "#8B5CF6" },
  kid: { labelAr: "طفل", defaultFill: "#6344F5" },
  chest: { labelAr: "صندوق كنز", defaultFill: "#D97706" },
};

/**
 * Renders original, storybook-quality Claymorphism vector illustrations for
 * every asset used across SUPER MIND CHALLENGE L1 (no emojis, no primitive blocks).
 * Seamlessly supports future approved WebP art via ASSET-REGISTRY.
 */
export function ChallengeGlyph({
  assetId,
  size = 48,
  fill,
  stroke = "#231942",
  rotationDeg = 0,
  className = "",
}: ChallengeGlyphProps) {
  const uid = useId().replace(/:/g, "");
  const entry = getAssetById(assetId);
  const extra = EXTRA_LABELS[assetId];
  const color = fill || entry?.defaultFill || extra?.defaultFill || "#6344F5";
  const label = entry?.labelAr || extra?.labelAr || assetId;

  // Seamless upgrade path once a custom WebP illustration is approved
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

  const gradId = `g_${uid}`;
  const shineId = `s_${uid}`;

  const renderIllustration = () => {
    switch (assetId) {
      case "apple":
        return (
          <>
            <defs>
              <radialGradient id={gradId} cx="35%" cy="30%" r="70%">
                <stop offset="0%" stopColor="#FF8FA3" />
                <stop offset="45%" stopColor="#F43F5E" />
                <stop offset="100%" stopColor="#BE123C" />
              </radialGradient>
            </defs>
            <ellipse cx="32" cy="57" rx="15" ry="3.5" fill="#1E1B3A" fillOpacity="0.14" />
            <path
              d="M32 19 C22 15 11 22 12 35 C13 48 21 55 29 54 C31 53.6 33 53.6 35 54 C43 55 51 48 52 35 C53 22 42 15 32 19 Z"
              fill={`url(#${gradId})`}
              stroke={stroke}
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
            <path d="M32 19 Q33 10 38 8" fill="none" stroke="#78350F" strokeWidth="3.2" strokeLinecap="round" />
            <path
              d="M33 14 C38 7 47 8 48 14 C44 19 37 18 33 14 Z"
              fill="#22C55E"
              stroke={stroke}
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <ellipse cx="22" cy="30" rx="4.5" ry="7.5" transform="rotate(-18 22 30)" fill="#FFFFFF" fillOpacity="0.42" />
            <circle cx="20" cy="40" r="2" fill="#FFFFFF" fillOpacity="0.35" />
          </>
        );

      case "pear":
        return (
          <>
            <defs>
              <radialGradient id={gradId} cx="35%" cy="30%" r="70%">
                <stop offset="0%" stopColor="#BBF7D0" />
                <stop offset="45%" stopColor="#22C55E" />
                <stop offset="100%" stopColor="#15803D" />
              </radialGradient>
            </defs>
            <ellipse cx="32" cy="57" rx="14" ry="3.5" fill="#1E1B3A" fillOpacity="0.14" />
            <path
              d="M32 14 C25 14 23 23 19 31 C14 40 16 54 32 54 C48 54 50 40 45 31 C41 23 39 14 32 14 Z"
              fill={`url(#${gradId})`}
              stroke={stroke}
              strokeWidth="2.4"
            />
            <path d="M32 14 Q33 8 36 6" fill="none" stroke="#78350F" strokeWidth="3" strokeLinecap="round" />
            <ellipse cx="25" cy="40" rx="3.8" ry="6.5" transform="rotate(-12 25 40)" fill="#FFFFFF" fillOpacity="0.38" />
          </>
        );

      case "fruit-basket":
        return (
          <>
            <defs>
              <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#FBBF24" />
                <stop offset="100%" stopColor="#B45309" />
              </linearGradient>
            </defs>
            <ellipse cx="32" cy="57" rx="20" ry="3.5" fill="#1E1B3A" fillOpacity="0.14" />
            {/* Handle */}
            <path d="M16 28 C16 10 48 10 48 28" fill="none" stroke="#92400E" strokeWidth="4.2" strokeLinecap="round" />
            {/* Basket body */}
            <path
              d="M10 28 H54 L48 53 C47 55 44 56 41 56 H23 C20 56 17 55 16 53 Z"
              fill={`url(#${gradId})`}
              stroke={stroke}
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
            {/* Woven lines */}
            <path d="M14 37 H50 M16 46 H48" stroke="#78350F" strokeWidth="1.8" strokeOpacity="0.55" />
            <path d="M22 28 L24 55 M32 28 V55 M42 28 L40 55" stroke="#78350F" strokeWidth="1.8" strokeOpacity="0.45" />
            {/* Top rim */}
            <rect x="8" y="25" width="48" height="7" rx="3.5" fill="#FDE68A" stroke={stroke} strokeWidth="2.2" />
          </>
        );

      case "ball":
        return (
          <>
            <defs>
              <radialGradient id={gradId} cx="32%" cy="28%" r="72%">
                <stop offset="0%" stopColor="#93C5FD" />
                <stop offset="48%" stopColor="#3B82F6" />
                <stop offset="100%" stopColor="#1D4ED8" />
              </radialGradient>
            </defs>
            <ellipse cx="32" cy="57" rx="15" ry="3.5" fill="#1E1B3A" fillOpacity="0.14" />
            <circle cx="32" cy="31" r="22" fill={`url(#${gradId})`} stroke={stroke} strokeWidth="2.4" />
            <path d="M13 21 Q32 31 51 21" fill="none" stroke="#FDE047" strokeWidth="4" strokeLinecap="round" />
            <path d="M13 41 Q32 31 51 41" fill="none" stroke="#FFFFFF" strokeWidth="3.2" strokeLinecap="round" strokeOpacity="0.85" />
            <ellipse cx="23" cy="20" rx="5.5" ry="3.2" transform="rotate(-25 23 20)" fill="#FFFFFF" fillOpacity="0.5" />
          </>
        );

      case "coin":
        return (
          <>
            <defs>
              <radialGradient id={gradId} cx="32%" cy="28%" r="72%">
                <stop offset="0%" stopColor="#FEF08A" />
                <stop offset="50%" stopColor="#F59E0B" />
                <stop offset="100%" stopColor="#B45309" />
              </radialGradient>
            </defs>
            <ellipse cx="32" cy="57" rx="14" ry="3.2" fill="#1E1B3A" fillOpacity="0.14" />
            <circle cx="32" cy="31" r="21" fill={`url(#${gradId})`} stroke={stroke} strokeWidth="2.4" />
            <circle cx="32" cy="31" r="15" fill="none" stroke="#FEF9C3" strokeWidth="2" strokeDasharray="4 2.5" />
            <polygon
              points="32,19 35.4,26.2 43.2,27.2 37.5,32.6 39,40.4 32,36.6 25,40.4 26.5,32.6 20.8,27.2 28.6,26.2"
              fill="#FEF9C3"
              stroke="#92400E"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
          </>
        );

      case "gift-box":
        return (
          <>
            <defs>
              <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#A78BFA" />
                <stop offset="100%" stopColor="#6344F5" />
              </linearGradient>
            </defs>
            <ellipse cx="32" cy="58" rx="18" ry="3.5" fill="#1E1B3A" fillOpacity="0.14" />
            {/* Bow */}
            <path d="M32 18 C24 8 15 11 19 18 C22 21 28 19 32 18 Z" fill="#FBBF24" stroke={stroke} strokeWidth="2" />
            <path d="M32 18 C40 8 49 11 45 18 C42 21 36 19 32 18 Z" fill="#FBBF24" stroke={stroke} strokeWidth="2" />
            {/* Box */}
            <rect x="12" y="25" width="40" height="30" rx="5" fill={`url(#${gradId})`} stroke={stroke} strokeWidth="2.4" />
            {/* Lid */}
            <rect x="9" y="18" width="46" height="9" rx="4" fill="#8B5CF6" stroke={stroke} strokeWidth="2.4" />
            {/* Ribbon */}
            <rect x="28" y="18" width="8" height="37" fill="#FDE047" stroke={stroke} strokeWidth="1.8" />
          </>
        );

      case "cup":
        return (
          <>
            <defs>
              <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#67E8F9" />
                <stop offset="100%" stopColor="#0284C7" />
              </linearGradient>
            </defs>
            <ellipse cx="32" cy="57" rx="14" ry="3.2" fill="#1E1B3A" fillOpacity="0.14" />
            <path d="M46 25 C55 25 55 41 44 42" fill="none" stroke="#0284C7" strokeWidth="4.5" strokeLinecap="round" />
            <path
              d="M15 18 H48 L43 52 C42.5 54 40.5 55 38 55 H25 C22.5 55 20.5 54 20 52 Z"
              fill={`url(#${gradId})`}
              stroke={stroke}
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
            <ellipse cx="31.5" cy="18" rx="16.5" ry="4" fill="#E0F2FE" stroke={stroke} strokeWidth="2.2" />
            <rect x="21" y="26" width="4.5" height="19" rx="2.2" fill="#FFFFFF" fillOpacity="0.4" />
          </>
        );

      case "toy-car":
        return (
          <>
            <defs>
              <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#60A5FA" />
                <stop offset="100%" stopColor="#2563EB" />
              </linearGradient>
            </defs>
            <ellipse cx="32" cy="55" rx="24" ry="3.5" fill="#1E1B3A" fillOpacity="0.14" />
            {/* Cabin */}
            <path
              d="M16 32 L21 19 C22 17 24 16 27 16 H39 C42 16 44 17 45 19 L50 32 Z"
              fill="#3B82F6"
              stroke={stroke}
              strokeWidth="2.3"
              strokeLinejoin="round"
            />
            {/* Windows */}
            <path d="M23 21 H31 V30 H19 Z" fill="#E0F2FE" stroke={stroke} strokeWidth="1.6" />
            <path d="M34 21 H42 L46 30 H34 Z" fill="#E0F2FE" stroke={stroke} strokeWidth="1.6" />
            {/* Car Body */}
            <rect x="7" y="30" width="50" height="16" rx="7" fill={`url(#${gradId})`} stroke={stroke} strokeWidth="2.4" />
            {/* Headlight & Bumper */}
            <circle cx="53" cy="37" r="3" fill="#FEF08A" stroke={stroke} strokeWidth="1.4" />
            <circle cx="11" cy="37" r="2.6" fill="#FB7185" stroke={stroke} strokeWidth="1.4" />
            {/* Wheels (clearly visible!) */}
            <circle cx="19" cy="47" r="7" fill="#1E293B" stroke={stroke} strokeWidth="2" />
            <circle cx="19" cy="47" r="3" fill="#E2E8F0" />
            <circle cx="45" cy="47" r="7" fill="#1E293B" stroke={stroke} strokeWidth="2" />
            <circle cx="45" cy="47" r="3" fill="#E2E8F0" />
          </>
        );

      case "bicycle":
        return (
          <>
            <ellipse cx="32" cy="56" rx="23" ry="3" fill="#1E1B3A" fillOpacity="0.13" />
            {/* Two clear wheels */}
            <circle cx="16" cy="44" r="10" fill="#ECFDF5" stroke="#1E293B" strokeWidth="3.2" />
            <circle cx="16" cy="44" r="3" fill="#10B981" />
            <circle cx="48" cy="44" r="10" fill="#ECFDF5" stroke="#1E293B" strokeWidth="3.2" />
            <circle cx="48" cy="44" r="3" fill="#10B981" />
            {/* Frame */}
            <path
              d="M16 44 L29 28 H42 L48 44 M29 28 L33 44 H16 M42 28 L40 20 H47"
              fill="none"
              stroke="#059669"
              strokeWidth="3.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Seat */}
            <line x1="25" y1="26" x2="33" y2="26" stroke={stroke} strokeWidth="4" strokeLinecap="round" />
          </>
        );

      case "tricycle":
        return (
          <>
            <ellipse cx="32" cy="56" rx="24" ry="3" fill="#1E1B3A" fillOpacity="0.13" />
            {/* Rear pair of wheels (clearly 2 at back + 1 big front = 3!) */}
            <circle cx="13" cy="45" r="7.5" fill="#FFF7ED" stroke="#1E293B" strokeWidth="2.8" />
            <circle cx="13" cy="45" r="2.2" fill="#F97316" />
            <circle cx="24" cy="47" r="7.5" fill="#FFF7ED" stroke="#1E293B" strokeWidth="2.8" />
            <circle cx="24" cy="47" r="2.2" fill="#F97316" />
            {/* Big front wheel */}
            <circle cx="48" cy="43" r="10.5" fill="#FFF7ED" stroke="#1E293B" strokeWidth="3.2" />
            <circle cx="48" cy="43" r="3" fill="#F97316" />
            {/* Frame */}
            <path
              d="M16 44 L28 31 H42 L48 43 M42 31 L40 19 H49"
              fill="none"
              stroke="#EA580C"
              strokeWidth="3.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <rect x="21" y="27" width="12" height="5" rx="2.5" fill="#7C3AED" stroke={stroke} strokeWidth="1.8" />
          </>
        );

      case "sheep":
        return (
          <>
            <ellipse cx="32" cy="57" rx="20" ry="3.2" fill="#1E1B3A" fillOpacity="0.13" />
            {/* 4 clear legs */}
            <rect x="17" y="42" width="4.5" height="13" rx="2" fill="#334155" stroke={stroke} strokeWidth="1.6" />
            <rect x="24" y="43" width="4.5" height="12" rx="2" fill="#1E293B" stroke={stroke} strokeWidth="1.6" />
            <rect x="36" y="42" width="4.5" height="13" rx="2" fill="#334155" stroke={stroke} strokeWidth="1.6" />
            <rect x="43" y="43" width="4.5" height="12" rx="2" fill="#1E293B" stroke={stroke} strokeWidth="1.6" />
            {/* Fluffy wool cloud */}
            <g fill="#FFFFFF" stroke={stroke} strokeWidth="2.2">
              <circle cx="21" cy="31" r="10" />
              <circle cx="31" cy="24" r="11" />
              <circle cx="41" cy="30" r="10" />
              <circle cx="32" cy="36" r="11" />
            </g>
            {/* Friendly face */}
            <ellipse cx="48" cy="28" rx="8.5" ry="7.5" fill="#475569" stroke={stroke} strokeWidth="2.2" />
            <ellipse cx="43" cy="23" rx="3.5" ry="2" transform="rotate(-30 43 23)" fill="#64748B" stroke={stroke} strokeWidth="1.6" />
            <circle cx="51" cy="26.5" r="1.8" fill="#FFFFFF" />
            <circle cx="51.6" cy="26.5" r="0.9" fill="#0F172A" />
          </>
        );

      case "bird":
        return (
          <>
            <defs>
              <radialGradient id={gradId} cx="35%" cy="30%" r="70%">
                <stop offset="0%" stopColor="#7DD3FC" />
                <stop offset="55%" stopColor="#0EA5E9" />
                <stop offset="100%" stopColor="#0369A1" />
              </radialGradient>
            </defs>
            <ellipse cx="32" cy="57" rx="14" ry="3" fill="#1E1B3A" fillOpacity="0.13" />
            {/* 2 clear legs */}
            <path d="M27 45 V54 M24 54 H30 M37 45 V54 M34 54 H40" stroke="#D97706" strokeWidth="2.8" strokeLinecap="round" />
            {/* Tail */}
            <polygon points="10,27 20,31 14,39" fill="#0284C7" stroke={stroke} strokeWidth="2" strokeLinejoin="round" />
            {/* Round body */}
            <ellipse cx="32" cy="33" rx="16" ry="14" fill={`url(#${gradId})`} stroke={stroke} strokeWidth="2.3" />
            {/* Wing */}
            <path d="M24 31 C20 39 32 43 37 35 C34 31 28 29 24 31 Z" fill="#38BDF8" stroke={stroke} strokeWidth="2" />
            {/* Beak & Eye */}
            <polygon points="46,27 56,30 46,34" fill="#F59E0B" stroke={stroke} strokeWidth="2" strokeLinejoin="round" />
            <circle cx="41" cy="27" r="3" fill="#FFFFFF" />
            <circle cx="42" cy="27" r="1.5" fill="#0F172A" />
          </>
        );

      case "robot":
        return (
          <>
            <defs>
              <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#A78BFA" />
                <stop offset="100%" stopColor="#6344F5" />
              </linearGradient>
              <linearGradient id={shineId} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#E0F2FE" />
                <stop offset="100%" stopColor="#BAE6FD" />
              </linearGradient>
            </defs>
            <ellipse cx="32" cy="58" rx="16" ry="3" fill="#1E1B3A" fillOpacity="0.14" />
            <line x1="32" y1="8" x2="32" y2="16" stroke={stroke} strokeWidth="2.8" strokeLinecap="round" />
            <circle cx="32" cy="7" r="3.8" fill="#FBBF24" stroke={stroke} strokeWidth="2" />
            {/* Ears */}
            <rect x="8" y="25" width="6" height="12" rx="3" fill="#F59E0B" stroke={stroke} strokeWidth="2" />
            <rect x="50" y="25" width="6" height="12" rx="3" fill="#F59E0B" stroke={stroke} strokeWidth="2" />
            {/* Head */}
            <rect x="13" y="16" width="38" height="32" rx="10" fill={`url(#${gradId})`} stroke={stroke} strokeWidth="2.4" />
            {/* Visor */}
            <rect x="18" y="22" width="28" height="13" rx="5.5" fill={`url(#${shineId})`} stroke={stroke} strokeWidth="1.8" />
            {/* Eyes */}
            <circle cx="25.5" cy="28.5" r="3" fill="#1E1B3A" />
            <circle cx="24.7" cy="27.7" r="1" fill="#FFFFFF" />
            <circle cx="38.5" cy="28.5" r="3" fill="#1E1B3A" />
            <circle cx="37.7" cy="27.7" r="1" fill="#FFFFFF" />
            {/* Smile */}
            <path d="M25 41 Q32 45 39 41" fill="none" stroke="#FDE047" strokeWidth="2.8" strokeLinecap="round" />
          </>
        );

      case "cube":
        return (
          <g stroke={stroke} strokeWidth="2.2" strokeLinejoin="round">
            <polygon points="32,8 54,20 32,32 10,20" fill="#A78BFA" />
            <polygon points="10,20 32,32 32,55 10,43" fill="#7C5CFC" />
            <polygon points="54,20 32,32 32,55 54,43" fill="#5032DC" />
            <polygon points="32,12 48,20 32,28 16,20" fill="#FFFFFF" fillOpacity="0.22" stroke="none" />
          </g>
        );

      case "square":
        return (
          <>
            <defs>
              <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#FDE68A" />
                <stop offset="100%" stopColor="#F59E0B" />
              </linearGradient>
            </defs>
            <rect x="10" y="10" width="44" height="44" rx="10" fill={`url(#${gradId})`} stroke={stroke} strokeWidth="2.5" />
            <rect x="15" y="15" width="16" height="6" rx="3" fill="#FFFFFF" fillOpacity="0.45" />
          </>
        );

      case "circle":
        return (
          <>
            <circle cx="32" cy="32" r="22" fill={color} stroke={stroke} strokeWidth="2.5" />
            <ellipse cx="25" cy="22" rx="7" ry="4" fill="#FFFFFF" fillOpacity="0.42" />
          </>
        );

      case "triangle":
        return (
          <polygon
            points="32,9 54,52 10,52"
            fill={color}
            stroke={stroke}
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
        );

      case "star":
        return (
          <polygon
            points="32,7 39.5,22.5 56.5,25 44.2,37 47.2,54 32,45.8 16.8,54 19.8,37 7.5,25 24.5,22.5"
            fill={color}
            stroke={stroke}
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
        );

      case "diamond":
        return (
          <>
            <polygon
              points="32,8 55,32 32,56 9,32"
              fill={color}
              stroke={stroke}
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            <polygon points="32,16 44,32 32,40 20,32" fill="#FFFFFF" fillOpacity="0.25" />
          </>
        );

      case "heart":
        return (
          <path
            d="M32 54 C14 42 8 31 11 21 C14 13 24 12 32 21 C40 12 50 13 53 21 C56 31 50 42 32 54 Z"
            fill={color}
            stroke={stroke}
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
        );

      case "cat":
        return (
          <>
            <ellipse cx="32" cy="57" rx="16" ry="3" fill="#1E1B3A" fillOpacity="0.13" />
            <polygon points="15,27 14,10 27,20" fill={color} stroke={stroke} strokeWidth="2.2" strokeLinejoin="round" />
            <polygon points="49,27 50,10 37,20" fill={color} stroke={stroke} strokeWidth="2.2" strokeLinejoin="round" />
            <circle cx="32" cy="35" r="19" fill={color} stroke={stroke} strokeWidth="2.4" />
            <circle cx="25" cy="33" r="2.8" fill="#1E1B3A" />
            <circle cx="39" cy="33" r="2.8" fill="#1E1B3A" />
            <polygon points="29,39 35,39 32,43" fill="#FB7185" stroke={stroke} strokeWidth="1.4" />
            <path d="M11 38 H21 M11 43 H21 M43 38 H53 M43 43 H53" stroke={stroke} strokeWidth="1.8" strokeLinecap="round" />
          </>
        );

      case "bunny":
        return (
          <>
            <ellipse cx="32" cy="57" rx="15" ry="3" fill="#1E1B3A" fillOpacity="0.13" />
            <ellipse cx="24" cy="18" rx="5.5" ry="13" fill="#FFF1F5" stroke={stroke} strokeWidth="2.2" />
            <ellipse cx="40" cy="18" rx="5.5" ry="13" fill="#FFF1F5" stroke={stroke} strokeWidth="2.2" />
            <ellipse cx="24" cy="19" rx="2.5" ry="8" fill="#F9A8D4" />
            <ellipse cx="40" cy="19" rx="2.5" ry="8" fill="#F9A8D4" />
            <circle cx="32" cy="39" r="16" fill="#FFFFFF" stroke={stroke} strokeWidth="2.4" />
            <circle cx="26" cy="37" r="2.5" fill="#1E1B3A" />
            <circle cx="38" cy="37" r="2.5" fill="#1E1B3A" />
            <circle cx="32" cy="42" r="2.5" fill="#F472B6" />
          </>
        );

      case "bear":
        return (
          <>
            <ellipse cx="32" cy="57" rx="16" ry="3" fill="#1E1B3A" fillOpacity="0.13" />
            <circle cx="17" cy="19" r="7" fill={color} stroke={stroke} strokeWidth="2.2" />
            <circle cx="47" cy="19" r="7" fill={color} stroke={stroke} strokeWidth="2.2" />
            <circle cx="32" cy="36" r="19" fill={color} stroke={stroke} strokeWidth="2.4" />
            <ellipse cx="32" cy="42" rx="9" ry="7" fill="#FDE68A" stroke={stroke} strokeWidth="1.6" />
            <circle cx="25" cy="32" r="2.6" fill="#1E1B3A" />
            <circle cx="39" cy="32" r="2.6" fill="#1E1B3A" />
            <ellipse cx="32" cy="39" rx="3.4" ry="2.2" fill="#1E1B3A" />
          </>
        );

      case "duck":
        return (
          <>
            <ellipse cx="32" cy="57" rx="16" ry="3" fill="#1E1B3A" fillOpacity="0.13" />
            <ellipse cx="28" cy="41" rx="17" ry="12" fill="#FACC15" stroke={stroke} strokeWidth="2.3" />
            <circle cx="39" cy="24" r="11" fill="#FDE047" stroke={stroke} strokeWidth="2.3" />
            <ellipse cx="52" cy="26" rx="6" ry="3.2" fill="#F97316" stroke={stroke} strokeWidth="2" />
            <circle cx="42" cy="22" r="2.3" fill="#1E1B3A" />
          </>
        );

      case "bee":
        return (
          <>
            <ellipse cx="27" cy="20" rx="8" ry="10" fill="#E0F2FE" stroke={stroke} strokeWidth="2" />
            <ellipse cx="37" cy="20" rx="8" ry="10" fill="#E0F2FE" stroke={stroke} strokeWidth="2" />
            <ellipse cx="32" cy="37" rx="18" ry="13" fill="#FACC15" stroke={stroke} strokeWidth="2.4" />
            <path d="M25 25 V49 M34 24 V50" stroke="#1E1B3A" strokeWidth="4.2" />
            <circle cx="43" cy="34" r="2.4" fill="#1E1B3A" />
          </>
        );

      case "flower":
        return (
          <>
            <circle cx="32" cy="16" r="9" fill={color} stroke={stroke} strokeWidth="2.2" />
            <circle cx="47" cy="27" r="9" fill={color} stroke={stroke} strokeWidth="2.2" />
            <circle cx="42" cy="45" r="9" fill={color} stroke={stroke} strokeWidth="2.2" />
            <circle cx="22" cy="45" r="9" fill={color} stroke={stroke} strokeWidth="2.2" />
            <circle cx="17" cy="27" r="9" fill={color} stroke={stroke} strokeWidth="2.2" />
            <circle cx="32" cy="32" r="9.5" fill="#FACC15" stroke={stroke} strokeWidth="2.2" />
          </>
        );

      case "rocket":
        return (
          <>
            <polygon points="16,42 24,33 24,49" fill="#F43F5E" stroke={stroke} strokeWidth="2" />
            <polygon points="48,42 40,33 40,49" fill="#F43F5E" stroke={stroke} strokeWidth="2" />
            <path d="M32 8 C42 16 44 30 41 48 H23 C20 30 22 16 32 8 Z" fill={color} stroke={stroke} strokeWidth="2.4" />
            <circle cx="32" cy="27" r="6" fill="#E0F2FE" stroke={stroke} strokeWidth="2" />
            <polygon points="27,48 37,48 32,58" fill="#F59E0B" stroke={stroke} strokeWidth="1.8" />
          </>
        );

      case "house":
        return (
          <>
            <polygon points="32,8 56,28 8,28" fill="#F43F5E" stroke={stroke} strokeWidth="2.4" strokeLinejoin="round" />
            <rect x="13" y="28" width="38" height="27" rx="3" fill={color} stroke={stroke} strokeWidth="2.4" />
            <rect x="27" y="38" width="10" height="17" rx="2" fill="#FDE68A" stroke={stroke} strokeWidth="2" />
            <rect x="17" y="33" width="7" height="7" rx="1.5" fill="#E0F2FE" stroke={stroke} strokeWidth="1.6" />
          </>
        );

      case "tree":
        return (
          <>
            <rect x="27" y="39" width="10" height="17" rx="2" fill="#92400E" stroke={stroke} strokeWidth="2.2" />
            <circle cx="22" cy="31" r="11" fill="#22C55E" stroke={stroke} strokeWidth="2.2" />
            <circle cx="42" cy="31" r="11" fill="#22C55E" stroke={stroke} strokeWidth="2.2" />
            <circle cx="32" cy="20" r="13" fill="#16A34A" stroke={stroke} strokeWidth="2.2" />
          </>
        );

      case "ice-cream":
        return (
          <>
            <polygon points="21,31 43,31 32,58" fill="#F59E0B" stroke={stroke} strokeWidth="2.3" strokeLinejoin="round" />
            <circle cx="25" cy="27" r="9" fill={color} stroke={stroke} strokeWidth="2.2" />
            <circle cx="39" cy="27" r="9" fill="#FDE047" stroke={stroke} strokeWidth="2.2" />
            <circle cx="32" cy="18" r="9.5" fill="#F472B6" stroke={stroke} strokeWidth="2.2" />
          </>
        );

      case "tshirt":
        return (
          <path
            d="M20 12 L27 16 H37 L44 12 L56 22 L49 32 L44 28 V54 H20 V28 L15 32 L8 22 Z"
            fill={color}
            stroke={stroke}
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
        );

      case "hat":
        return (
          <>
            <path d="M16 40 C16 20 48 20 48 40 Z" fill={color} stroke={stroke} strokeWidth="2.4" />
            <ellipse cx="32" cy="42" rx="23" ry="6" fill={color} stroke={stroke} strokeWidth="2.4" />
            <rect x="17" y="34" width="30" height="5" fill="#FACC15" stroke={stroke} strokeWidth="1.6" />
          </>
        );

      case "kid":
        return (
          <>
            <circle cx="32" cy="22" r="12" fill="#FDE68A" stroke={stroke} strokeWidth="2.3" />
            <path d="M20 20 C22 10 42 10 44 20" fill="#475569" stroke={stroke} strokeWidth="2" />
            <circle cx="28" cy="22" r="2" fill="#1E1B3A" />
            <circle cx="36" cy="22" r="2" fill="#1E1B3A" />
            <path d="M28 27 Q32 30 36 27" fill="none" stroke="#1E1B3A" strokeWidth="1.8" strokeLinecap="round" />
            <path d="M18 54 C18 40 46 40 46 54 Z" fill={color} stroke={stroke} strokeWidth="2.3" />
          </>
        );

      case "chest":
        return (
          <>
            <rect x="10" y="26" width="44" height="27" rx="5" fill={color} stroke={stroke} strokeWidth="2.4" />
            <path d="M10 28 C10 14 54 14 54 28 Z" fill="#F59E0B" stroke={stroke} strokeWidth="2.4" />
            <rect x="10" y="26" width="44" height="5" fill="#FEF08A" stroke={stroke} strokeWidth="1.8" />
            <rect x="27" y="25" width="10" height="11" rx="2" fill="#FDE047" stroke={stroke} strokeWidth="2" />
          </>
        );

      default:
        return (
          <>
            <rect x="9" y="9" width="46" height="46" rx="14" fill={color} stroke={stroke} strokeWidth="2.4" />
            <ellipse cx="23" cy="19" rx="9" ry="4" fill="#FFFFFF" fillOpacity="0.35" />
            <text
              x="32"
              y="38"
              textAnchor="middle"
              fill="#FFFFFF"
              fontSize="16"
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
      viewBox="0 0 64 64"
      role="img"
      aria-label={label}
      style={{ transform: rotationDeg ? `rotate(${rotationDeg}deg)` : undefined }}
      className={`inline-block shrink-0 select-none ${className}`}
    >
      <title>{label}</title>
      {renderIllustration()}
    </svg>
  );
}
