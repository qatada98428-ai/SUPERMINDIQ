"use client";

import React, { useId } from "react";
import { ChallengeGlyph } from "./SvgPrimitives";

export interface BalancePanItem {
  kind: "known" | "unknown";
  value?: number;
  label?: string;
  assetId?: string;
}

export interface BalanceSceneData {
  theme?: "weights" | "robot-blocks";
  unitAr?: string;
  unitEn?: string;
  leftItems: BalancePanItem[];
  rightItems: BalancePanItem[];
}

export function isValidBalanceSceneData(data: unknown): data is BalanceSceneData {
  if (!data || typeof data !== "object") return false;
  const d = data as Partial<BalanceSceneData>;
  return (
    Array.isArray(d.leftItems) &&
    d.leftItems.length > 0 &&
    Array.isArray(d.rightItems) &&
    d.rightItems.length > 0
  );
}

/**
 * Illustrated Claymorphism Beam Balance Scale for L1-NUM-02 / Measurement.
 * Renders strictly from validated question parameters (never reveals hidden x).
 * Fully responsive across 320px/375px/768px/desktop and Light/Dark themes.
 */
export function BalanceScene({
  data,
  lang = "ar",
}: {
  data: BalanceSceneData;
  lang?: "ar" | "en";
}) {
  const uid = useId().replace(/:/g, "");
  const unit = lang === "en" ? data.unitEn || "" : data.unitAr || "";

  const renderPanTokens = (items: BalancePanItem[]) => (
    <div className="flex items-end justify-center gap-1.5 sm:gap-2 px-1">
      {items.map((item, idx) => {
        if (item.kind === "unknown") {
          return (
            <div
              key={`u-${idx}`}
              className="relative flex flex-col items-center justify-center w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-gradient-to-b from-[#977BFF] via-[#6344F5] to-[#4126B8] border-2 border-[#D6CBFF] shadow-[0_8px_18px_-4px_rgba(99,68,245,0.5),inset_0_2px_3px_rgba(255,255,255,0.45)] text-white"
            >
              <ChallengeGlyph
                assetId={item.assetId || "gift-box"}
                size={26}
                className="opacity-95 -mb-0.5"
              />
              <span className="font-mono font-black text-lg sm:text-xl leading-none text-amber-300 drop-shadow">
                {item.label || "?"}
              </span>
            </div>
          );
        }

        return (
          <div
            key={`k-${idx}`}
            className="relative flex flex-col items-center justify-center min-w-[3.25rem] h-14 sm:min-w-[3.75rem] sm:h-16 px-2 rounded-2xl bg-gradient-to-b from-[#FFF8E1] via-[#FDE68A] to-[#F59E0B] dark:from-[#4A3516] dark:via-[#784A14] dark:to-[#92400E] border-2 border-[#FBBF24] dark:border-amber-400/70 shadow-[0_6px_14px_-4px_rgba(217,119,6,0.4),inset_0_2px_3px_rgba(255,255,255,0.75)] dark:shadow-md"
          >
            <span className="font-mono font-black text-xl sm:text-2xl text-[#451A03] dark:text-amber-100 leading-none tabular-nums">
              {item.value}
            </span>
            {unit && (
              <span className="text-[10px] font-bold text-[#78350F] dark:text-amber-200 mt-0.5">
                {unit}
              </span>
            )}
          </div>
        );
      })}
    </div>
  );

  return (
    <div className="w-full max-w-[460px] mx-auto flex flex-col items-center">
      {/* Pans Content Floating Directly Over the Balance Pans */}
      <div className="w-full grid grid-cols-2 items-end gap-4 sm:gap-8 px-2 sm:px-6 -mb-3 relative z-10">
        <div className="flex justify-center">{renderPanTokens(data.leftItems)}</div>
        <div className="flex justify-center">{renderPanTokens(data.rightItems)}</div>
      </div>

      {/* Illustrated Vector Scale Beam, Chains, Fulcrum & Pedestal */}
      <svg
        viewBox="0 0 460 170"
        className="w-full h-auto max-w-[460px] overflow-visible"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={`beam_${uid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#977BFF" />
            <stop offset="50%" stopColor="#6344F5" />
            <stop offset="100%" stopColor="#351F94" />
          </linearGradient>
          <linearGradient id={`gold_${uid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FEF08A" />
            <stop offset="55%" stopColor="#F59E0B" />
            <stop offset="100%" stopColor="#B45309" />
          </linearGradient>
        </defs>

        {/* Ground Shadow */}
        <ellipse cx="230" cy="158" rx="122" ry="9" fill="#351F94" fillOpacity="0.14" />

        {/* Left Pan */}
        <path
          d="M36 22 Q115 44 194 22 L182 34 Q115 52 48 34 Z"
          fill={`url(#gold_${uid})`}
          stroke="#78350F"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        {/* Left Chains */}
        <line x1="58" y1="26" x2="115" y2="72" stroke="#D97706" strokeWidth="3" strokeDasharray="4 2" />
        <line x1="172" y1="26" x2="115" y2="72" stroke="#D97706" strokeWidth="3" strokeDasharray="4 2" />
        <circle cx="115" cy="72" r="5" fill="#FDE047" stroke="#78350F" strokeWidth="2" />

        {/* Right Pan */}
        <path
          d="M266 22 Q345 44 424 22 L412 34 Q345 52 278 34 Z"
          fill={`url(#gold_${uid})`}
          stroke="#78350F"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        {/* Right Chains */}
        <line x1="288" y1="26" x2="345" y2="72" stroke="#D97706" strokeWidth="3" strokeDasharray="4 2" />
        <line x1="402" y1="26" x2="345" y2="72" stroke="#D97706" strokeWidth="3" strokeDasharray="4 2" />
        <circle cx="345" cy="72" r="5" fill="#FDE047" stroke="#78350F" strokeWidth="2" />

        {/* Horizontal Level Beam */}
        <rect
          x="90"
          y="67"
          width="280"
          height="14"
          rx="7"
          fill={`url(#beam_${uid})`}
          stroke="#1D1154"
          strokeWidth="2.4"
        />
        <rect x="106" y="70" width="248" height="3.5" rx="1.75" fill="#FFFFFF" fillOpacity="0.35" />

        {/* Central Pillar */}
        <path
          d="M214 78 H246 L254 142 H206 Z"
          fill={`url(#beam_${uid})`}
          stroke="#1D1154"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />

        {/* Sculpted Pedestal Base */}
        <rect
          x="148"
          y="138"
          width="164"
          height="20"
          rx="10"
          fill={`url(#gold_${uid})`}
          stroke="#78350F"
          strokeWidth="2.4"
        />
        <rect x="166" y="142" width="128" height="4" rx="2" fill="#FFFFFF" fillOpacity="0.45" />

        {/* Center Equals Medallion on Fulcrum */}
        <circle
          cx="230"
          cy="74"
          r="20"
          fill={`url(#gold_${uid})`}
          stroke="#78350F"
          strokeWidth="2.8"
        />
        <text
          x="230"
          y="82"
          textAnchor="middle"
          fill="#451A03"
          fontSize="24"
          fontWeight="900"
          fontFamily="monospace"
        >
          =
        </text>
      </svg>
    </div>
  );
}
