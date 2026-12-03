"use client";

import React, { useId } from "react";
import type { IntelligenceSectionSlug } from "@/lib/intelligence/sections";

export interface IntelligenceSectionArtProps {
  slug: IntelligenceSectionSlug;
  size?: number;
  className?: string;
}

/**
 * Six bespoke Claymorphism-inspired vector artworks — one signature emblem
 * per flagship section of the SUPER MIND Intelligence Ecosystem.
 * Crisp gradients, zero emojis, unique SVG defs IDs, Light/Dark compatible.
 */
export function IntelligenceSectionArt({
  slug,
  size = 96,
  className = "",
}: IntelligenceSectionArtProps) {
  const uid = useId().replace(/:/g, "");
  const g1 = `g1_${uid}`;
  const g2 = `g2_${uid}`;
  const g3 = `g3_${uid}`;

  const renderArt = () => {
    switch (slug) {
      case "cognitive-abilities":
        // Illuminated Mind Crystal & Stepping Nodes
        return (
          <>
            <defs>
              <radialGradient id={g1} cx="35%" cy="28%" r="72%">
                <stop offset="0%" stopColor="#DDD6FE" />
                <stop offset="50%" stopColor="#7C5CFC" />
                <stop offset="100%" stopColor="#4126B8" />
              </radialGradient>
              <linearGradient id={g2} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#FEF08A" />
                <stop offset="100%" stopColor="#F59E0B" />
              </linearGradient>
            </defs>
            <circle cx="60" cy="60" r="52" fill={`url(#${g1})`} fillOpacity="0.16" />
            {/* Neural Spark Halo */}
            <circle cx="60" cy="56" r="34" fill={`url(#${g1})`} stroke="#351F94" strokeWidth="2.5" />
            <ellipse cx="47" cy="39" rx="11" ry="6" transform="rotate(-24 47 39)" fill="#FFFFFF" fillOpacity="0.32" />
            {/* Sculpted Geometric Thinking Pieces Inside */}
            <rect x="40" y="47" width="16" height="16" rx="4.5" fill="#3CC8B4" stroke="#1D1154" strokeWidth="2" />
            <polygon points="72,41 83,61 61,61" fill={`url(#${g2})`} stroke="#1D1154" strokeWidth="2" strokeLinejoin="round" />
            <circle cx="56" cy="72" r="8" fill="#FF6B9E" stroke="#1D1154" strokeWidth="2" />
            {/* Orbiting Idea Star */}
            <path
              d="M93 20 L95.5 26.5 L102 29 L95.5 31.5 L93 38 L90.5 31.5 L84 29 L90.5 26.5 Z"
              fill={`url(#${g2})`}
              stroke="#78350F"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
            <circle cx="24" cy="32" r="5" fill="#3CC8B4" stroke="#0F766E" strokeWidth="1.8" />
            <circle cx="96" cy="84" r="6" fill="#FF6B9E" stroke="#9D174D" strokeWidth="1.8" />
          </>
        );

      case "competitions-simulator":
        // Championship Trophy + Precision Stopwatch Medallion
        return (
          <>
            <defs>
              <linearGradient id={g1} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#FEF08A" />
                <stop offset="55%" stopColor="#F59E0B" />
                <stop offset="100%" stopColor="#B45309" />
              </linearGradient>
              <linearGradient id={g2} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#8E72FF" />
                <stop offset="100%" stopColor="#4126B8" />
              </linearGradient>
            </defs>
            <circle cx="60" cy="60" r="52" fill="#F59E0B" fillOpacity="0.14" />
            {/* Trophy Handles */}
            <path d="M35 34 C20 34 20 56 36 58" fill="none" stroke="#D97706" strokeWidth="5.5" strokeLinecap="round" />
            <path d="M85 34 C100 34 100 56 84 58" fill="none" stroke="#D97706" strokeWidth="5.5" strokeLinecap="round" />
            {/* Trophy Cup */}
            <path
              d="M34 26 H86 V48 C86 64 74 75 60 75 C46 75 34 64 34 48 Z"
              fill={`url(#${g1})`}
              stroke="#78350F"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            <rect x="42" y="32" width="10" height="24" rx="5" fill="#FFFFFF" fillOpacity="0.38" />
            {/* Stem & Pedestal */}
            <rect x="54" y="75" width="12" height="14" rx="3" fill="#D97706" stroke="#78350F" strokeWidth="2.2" />
            <rect x="38" y="88" width="44" height="12" rx="6" fill={`url(#${g2})`} stroke="#1D1154" strokeWidth="2.4" />
            {/* Stopwatch Badge */}
            <circle cx="88" cy="82" r="16" fill="#FFFFFF" stroke="#4126B8" strokeWidth="3" />
            <path d="M88 73 V82 L94 86" fill="none" stroke="#E11D48" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
            <rect x="84" y="62" width="8" height="4" rx="2" fill="#4126B8" />
          </>
        );

      case "gifted-prep":
        // Dual-Path Star Compass & Crown Crest
        return (
          <>
            <defs>
              <linearGradient id={g1} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#5EEAD4" />
                <stop offset="50%" stopColor="#10B981" />
                <stop offset="100%" stopColor="#0F766E" />
              </linearGradient>
              <linearGradient id={g2} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#FEF08A" />
                <stop offset="100%" stopColor="#F59E0B" />
              </linearGradient>
            </defs>
            <circle cx="60" cy="60" r="52" fill="#10B981" fillOpacity="0.14" />
            {/* Shield Crest */}
            <path
              d="M60 16 L96 30 V58 C96 81 79 97 60 104 C41 97 24 81 24 58 V30 Z"
              fill={`url(#${g1})`}
              stroke="#064E3B"
              strokeWidth="2.6"
              strokeLinejoin="round"
            />
            <path
              d="M60 23 L89 34 V57 C89 76 75 90 60 96 C45 90 31 76 31 57 V34 Z"
              fill="none"
              stroke="#FFFFFF"
              strokeOpacity="0.38"
              strokeWidth="2"
            />
            {/* Radiant Excellence Star */}
            <polygon
              points="60,34 66.5,48.5 82,50.5 70.5,61 73.5,76.5 60,69 46.5,76.5 49.5,61 38,50.5 53.5,48.5"
              fill={`url(#${g2})`}
              stroke="#78350F"
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
            {/* Two Spark Gems Representing Dual Tracks */}
            <circle cx="24" cy="24" r="6" fill="#FBBF24" stroke="#78350F" strokeWidth="1.8" />
            <circle cx="96" cy="24" r="6" fill="#6344F5" stroke="#1D1154" strokeWidth="1.8" />
          </>
        );

      case "acceleration":
        // Ascending Grade Steps + Friendly Clay Rocket
        return (
          <>
            <defs>
              <linearGradient id={g1} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#7DD3FC" />
                <stop offset="50%" stopColor="#0EA5E9" />
                <stop offset="100%" stopColor="#1D4ED8" />
              </linearGradient>
              <linearGradient id={g2} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#FDE047" />
                <stop offset="100%" stopColor="#F97316" />
              </linearGradient>
            </defs>
            <circle cx="60" cy="60" r="52" fill="#0EA5E9" fillOpacity="0.14" />
            {/* Ascending Grade Bars */}
            <rect x="20" y="78" width="18" height="20" rx="5" fill="#93C5FD" stroke="#1E3A8A" strokeWidth="2.2" />
            <rect x="43" y="64" width="18" height="34" rx="5" fill="#38BDF8" stroke="#1E3A8A" strokeWidth="2.2" />
            <rect x="66" y="48" width="18" height="50" rx="5" fill={`url(#${g1})`} stroke="#1E3A8A" strokeWidth="2.2" />
            {/* Upward Rocket Curve */}
            <g transform="translate(52, 12) rotate(36)">
              <path
                d="M22 4 C32 14 34 30 30 44 H14 C10 30 12 14 22 4 Z"
                fill="#FFFFFF"
                stroke="#1E3A8A"
                strokeWidth="2.4"
                strokeLinejoin="round"
              />
              <path d="M15 15 H29 C27 10 25 7 22 4 C19 7 17 10 15 15 Z" fill="#F43F5E" />
              <circle cx="22" cy="25" r="5" fill="#38BDF8" stroke="#1E3A8A" strokeWidth="2" />
              <path d="M14 36 L6 45 L14 44 Z" fill="#F59E0B" stroke="#78350F" strokeWidth="1.8" />
              <path d="M30 36 L38 45 L30 44 Z" fill="#F59E0B" stroke="#78350F" strokeWidth="1.8" />
              <path d="M17 45 Q22 57 27 45 Z" fill={`url(#${g2})`} />
            </g>
          </>
        );

      case "challenges":
        // Radiant Challenge Target, Lightning & Event Ribbon
        return (
          <>
            <defs>
              <radialGradient id={g1} cx="35%" cy="30%" r="70%">
                <stop offset="0%" stopColor="#FDA4AF" />
                <stop offset="55%" stopColor="#F43F5E" />
                <stop offset="100%" stopColor="#BE123C" />
              </radialGradient>
              <linearGradient id={g2} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#FEF08A" />
                <stop offset="100%" stopColor="#F59E0B" />
              </linearGradient>
            </defs>
            <circle cx="60" cy="60" r="52" fill="#F43F5E" fillOpacity="0.14" />
            {/* Target Rings */}
            <circle cx="58" cy="60" r="36" fill={`url(#${g1})`} stroke="#881337" strokeWidth="2.5" />
            <circle cx="58" cy="60" r="24" fill="#FFFFFF" stroke="#881337" strokeWidth="2" />
            <circle cx="58" cy="60" r="12" fill={`url(#${g1})`} stroke="#881337" strokeWidth="2" />
            {/* Golden Lightning Bolt */}
            <polygon
              points="84,18 65,54 78,54 70,84 99,44 85,44"
              fill={`url(#${g2})`}
              stroke="#78350F"
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
          </>
        );

      case "my-journey":
        // Winding Milestone Road with Flag & Compass Glow
        return (
          <>
            <defs>
              <linearGradient id={g1} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#C4B5FD" />
                <stop offset="55%" stopColor="#7C5CFC" />
                <stop offset="100%" stopColor="#EA580C" />
              </linearGradient>
              <linearGradient id={g2} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#FDE047" />
                <stop offset="100%" stopColor="#F59E0B" />
              </linearGradient>
              <linearGradient id={g3} x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#3CC8B4" />
                <stop offset="100%" stopColor="#6344F5" />
              </linearGradient>
            </defs>
            <circle cx="60" cy="60" r="52" fill={`url(#${g1})`} fillOpacity="0.15" />
            {/* Winding Journey Path */}
            <path
              d="M22 92 C24 72 56 76 62 60 C68 44 42 38 78 24"
              fill="none"
              stroke={`url(#${g3})`}
              strokeWidth="9"
              strokeLinecap="round"
            />
            <path
              d="M22 92 C24 72 56 76 62 60 C68 44 42 38 78 24"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="2.5"
              strokeDasharray="6 6"
              strokeLinecap="round"
            />
            {/* Milestone Nodes */}
            <circle cx="22" cy="92" r="8" fill="#3CC8B4" stroke="#0F766E" strokeWidth="2.4" />
            <circle cx="62" cy="60" r="9" fill={`url(#${g2})`} stroke="#78350F" strokeWidth="2.4" />
            {/* Summit Flag */}
            <line x1="78" y1="16" x2="78" y2="52" stroke="#351F94" strokeWidth="3.5" strokeLinecap="round" />
            <path
              d="M78 16 L102 24 L78 33 Z"
              fill="#FF6B9E"
              stroke="#9D174D"
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
            <circle cx="78" cy="52" r="5.5" fill="#7C5CFC" stroke="#351F94" strokeWidth="2" />
          </>
        );
    }
  };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      aria-hidden="true"
      className={`shrink-0 select-none drop-shadow-[0_10px_18px_rgba(68,52,138,0.16)] ${className}`}
    >
      {renderArt()}
    </svg>
  );
}
