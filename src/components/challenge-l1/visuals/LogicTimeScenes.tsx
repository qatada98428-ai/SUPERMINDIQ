"use client";

import React from "react";
import { ChallengeGlyph } from "./SvgPrimitives";

/* ═══════════ 1. SET / VENN DIAGRAM SCENE ═══════════ */
export interface SetSceneData {
  leftLabelAr: string;
  leftLabelEn: string;
  rightLabelAr: string;
  rightLabelEn: string;
  leftOnlyCount: number;
  bothCount: number;
  rightOnlyCount: number;
  leftAsset?: string;
  rightAsset?: string;
}

export function isValidSetSceneData(
  data: Record<string, unknown>
): data is Record<string, unknown> & SetSceneData {
  return (
    typeof data.leftOnlyCount === "number" &&
    typeof data.bothCount === "number" &&
    typeof data.rightOnlyCount === "number"
  );
}

export function SetScene({
  data,
  lang = "ar",
}: {
  data: SetSceneData;
  lang?: "ar" | "en";
}) {
  return (
    <div dir="ltr" className="w-full py-1 flex flex-col items-center gap-2">
      <svg
        viewBox="0 0 360 185"
        className="w-full max-w-[360px] h-auto max-h-[190px] select-none"
      >
        <circle
          cx="132"
          cy="102"
          r="68"
          fill="#8B5CF6"
          fillOpacity="0.28"
          stroke="#6344F5"
          strokeWidth="3"
        />
        <circle
          cx="228"
          cy="102"
          r="68"
          fill="#F59E0B"
          fillOpacity="0.28"
          stroke="#D97706"
          strokeWidth="3"
        />

        <text
          x="105"
          y="24"
          textAnchor="middle"
          fill="#4C1D95"
          fontSize="13"
          fontWeight="900"
          fontFamily="sans-serif"
        >
          {lang === "en" ? data.leftLabelEn : data.leftLabelAr}
        </text>
        <text
          x="255"
          y="24"
          textAnchor="middle"
          fill="#92400E"
          fontSize="13"
          fontWeight="900"
          fontFamily="sans-serif"
        >
          {lang === "en" ? data.rightLabelEn : data.rightLabelAr}
        </text>

        <text
          x="102"
          y="109"
          textAnchor="middle"
          fill="#1E1B3A"
          fontSize="24"
          fontWeight="900"
          fontFamily="sans-serif"
        >
          {data.leftOnlyCount}
        </text>
        <text
          x="180"
          y="109"
          textAnchor="middle"
          fill="#1E1B3A"
          fontSize="24"
          fontWeight="900"
          fontFamily="sans-serif"
        >
          {data.bothCount}
        </text>
        <text
          x="258"
          y="109"
          textAnchor="middle"
          fill="#1E1B3A"
          fontSize="24"
          fontWeight="900"
          fontFamily="sans-serif"
        >
          {data.rightOnlyCount}
        </text>
      </svg>
    </div>
  );
}

/* ═══════════ 2. ANALOG CLOCK SCENE ═══════════ */
export interface ClockSceneData {
  hour: number;
  minute: number;
  captionAr?: string;
  captionEn?: string;
}

export function isValidClockSceneData(
  data: Record<string, unknown>
): data is Record<string, unknown> & ClockSceneData {
  return typeof data.hour === "number" && typeof data.minute === "number";
}

export function ClockScene({
  data,
  lang = "ar",
}: {
  data: ClockSceneData;
  lang?: "ar" | "en";
}) {
  const caption = lang === "en" ? data.captionEn : data.captionAr;
  const minAngle = (data.minute / 60) * 360;
  const hourAngle = (((data.hour % 12) + data.minute / 60) / 12) * 360;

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
        viewBox="0 0 180 180"
        className="w-40 h-40 sm:w-44 sm:h-44 select-none"
        role="img"
        aria-label={`${data.hour}:${String(data.minute).padStart(2, "0")}`}
      >
        <circle
          cx="90"
          cy="90"
          r="82"
          fill="#6344F5"
          stroke="#1E1B3A"
          strokeWidth="3"
        />
        <circle
          cx="90"
          cy="90"
          r="72"
          fill="#FFFFFF"
          stroke="#DDD6FE"
          strokeWidth="2"
        />

        {Array.from({ length: 12 }).map((_, i) => {
          const num = i + 1;
          const rad = ((num * 30 - 90) * Math.PI) / 180;
          const tx = 90 + Math.cos(rad) * 56;
          const ty = 90 + Math.sin(rad) * 56 + 4.5;
          return (
            <text
              key={num}
              x={tx}
              y={ty}
              textAnchor="middle"
              fill="#1E1B3A"
              fontSize="13"
              fontWeight="900"
              fontFamily="sans-serif"
            >
              {num}
            </text>
          );
        })}

        {/* Minute Hand */}
        <line
          x1="90"
          y1="90"
          x2="90"
          y2="34"
          stroke="#0EA5E9"
          strokeWidth="4.5"
          strokeLinecap="round"
          transform={`rotate(${minAngle} 90 90)`}
        />

        {/* Hour Hand */}
        <line
          x1="90"
          y1="90"
          x2="90"
          y2="50"
          stroke="#1E1B3A"
          strokeWidth="6.5"
          strokeLinecap="round"
          transform={`rotate(${hourAngle} 90 90)`}
        />

        <circle
          cx="90"
          cy="90"
          r="6"
          fill="#F59E0B"
          stroke="#1E1B3A"
          strokeWidth="2"
        />
      </svg>
    </div>
  );
}

/* ═══════════ 3. QUEUE / LINE POSITION SCENE ═══════════ */
export interface QueueMember {
  assetId: string;
  fill?: string;
  nameAr: string;
  nameEn: string;
  highlight?: boolean;
}

export interface QueueSceneData {
  members: QueueMember[];
  frontLabelAr?: string;
  frontLabelEn?: string;
}

export function isValidQueueSceneData(
  data: Record<string, unknown>
): data is Record<string, unknown> & QueueSceneData {
  return Array.isArray(data.members) && data.members.length >= 3;
}

export function QueueScene({
  data,
  lang = "ar",
}: {
  data: QueueSceneData;
  lang?: "ar" | "en";
}) {
  return (
    <div dir="ltr" className="w-full py-2 flex flex-col items-center gap-2.5">
      <div className="flex items-center gap-2 text-xs font-black text-brand-700 dark:text-brand-200">
        <span>
          ← {lang === "en" ? data.frontLabelEn || "Front of Line" : data.frontLabelAr || "مقدمة الطابور"}
        </span>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-2">
        {data.members.map((m, idx) => (
          <div
            key={idx}
            className={`px-2.5 py-2 rounded-2xl border-2 flex flex-col items-center gap-1 min-w-[66px] ${
              m.highlight
                ? "bg-amber-100 dark:bg-amber-950/60 border-amber-400 scale-105 shadow-md"
                : "bg-white dark:bg-[#231E4B] border-[#DED6FB] dark:border-[#3F367E]"
            }`}
          >
            <ChallengeGlyph assetId={m.assetId} fill={m.fill} size={36} />
            <span className="text-[11px] font-black text-[#1E1B3A] dark:text-white">
              {lang === "en" ? m.nameEn : m.nameAr}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ═══════════ 4. EVENT / SEQUENCE CARDS SCENE ═══════════ */
export interface EventCardItem {
  badge: string;
  titleAr: string;
  titleEn: string;
  assetId?: string;
  fill?: string;
  highlight?: boolean;
}

export interface EventCardsData {
  cards: EventCardItem[];
}

export function isValidEventCardsData(
  data: Record<string, unknown>
): data is Record<string, unknown> & EventCardsData {
  return Array.isArray(data.cards) && data.cards.length >= 2;
}

export function EventCardsScene({
  data,
  lang = "ar",
}: {
  data: EventCardsData;
  lang?: "ar" | "en";
}) {
  return (
    <div
      dir={lang === "ar" ? "rtl" : "ltr"}
      className="w-full py-2 flex flex-wrap items-center justify-center gap-2.5"
    >
      {data.cards.map((c, idx) => (
        <div
          key={idx}
          className={`px-3.5 py-2.5 rounded-2xl border-2 flex flex-col items-center gap-1.5 min-w-[84px] ${
            c.highlight
              ? "bg-brand-600 text-white border-amber-300 shadow-md"
              : "bg-white dark:bg-[#231E4B] border-[#DED6FB] dark:border-[#3F367E] text-[#1E1B3A] dark:text-white"
          }`}
        >
          <span className="text-[10px] font-black opacity-80">{c.badge}</span>
          {c.assetId && (
            <ChallengeGlyph assetId={c.assetId} fill={c.fill} size={32} />
          )}
          <span className="text-xs font-black">
            {lang === "en" ? c.titleEn : c.titleAr}
          </span>
        </div>
      ))}
    </div>
  );
}

/* ═══════════ 5. CHOICE / CLUE / COMBINATION CARDS SCENE ═══════════ */
export interface ChoiceGroup {
  titleAr: string;
  titleEn: string;
  items: {
    assetId: string;
    fill?: string;
    labelAr?: string;
    labelEn?: string;
  }[];
}

export interface ChoiceSceneData {
  groups: ChoiceGroup[];
}

export function isValidChoiceSceneData(
  data: Record<string, unknown>
): data is Record<string, unknown> & ChoiceSceneData {
  return Array.isArray(data.groups) && data.groups.length >= 1;
}

export function ChoiceScene({
  data,
  lang = "ar",
}: {
  data: ChoiceSceneData;
  lang?: "ar" | "en";
}) {
  return (
    <div
      dir={lang === "ar" ? "rtl" : "ltr"}
      className="w-full py-1.5 flex flex-wrap items-stretch justify-center gap-3"
    >
      {data.groups.map((grp, gIdx) => (
        <div
          key={gIdx}
          className="rounded-2xl bg-white/95 dark:bg-[#211C47] border-2 border-[#DED6FB] dark:border-[#3E357C] p-3 flex flex-col items-center gap-2 min-w-[140px]"
        >
          <span className="text-xs font-black text-brand-700 dark:text-brand-200">
            {lang === "en" ? grp.titleEn : grp.titleAr}
          </span>
          <div className="flex flex-wrap items-center justify-center gap-2">
            {grp.items.map((it, iIdx) => (
              <div
                key={iIdx}
                className="flex flex-col items-center gap-1 px-2 py-1.5 rounded-xl bg-[#F8F6FF] dark:bg-white/5"
              >
                <ChallengeGlyph
                  assetId={it.assetId}
                  fill={it.fill}
                  size={38}
                />
                {(it.labelAr || it.labelEn) && (
                  <span className="text-[11px] font-black text-[#1E1B3A] dark:text-white">
                    {lang === "en" ? it.labelEn || it.labelAr : it.labelAr}
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
