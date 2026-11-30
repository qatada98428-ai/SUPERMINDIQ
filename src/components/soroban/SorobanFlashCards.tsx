"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import {
  Zap,
  Eye,
  EyeOff,
  RotateCcw,
  ArrowLeft,
  CheckCircle2,
  XCircle,
  Flame,
  Trophy,
  Sparkles,
  Layers,
  Timer,
} from "lucide-react";
import { playSoundEffect } from "@/lib/soroban-engine";
import { soundSynth } from "@/lib/audio-synthesizer";
import { toArabicNumerals } from "@/lib/utils";
import { triggerClayCelebration } from "@/lib/celebrations";

interface SorobanFlashCardsProps {
  soundEnabled: boolean;
}

type ColumnOption = 1 | 2 | 3 | 4;

const COLUMN_OPTIONS: { count: ColumnOption; label: string; rangeLabel: string }[] = [
  { count: 1, label: "عمود واحد (آحاد)", rangeLabel: "1 – 9" },
  { count: 2, label: "عمودان (عشرات)", rangeLabel: "10 – 99" },
  { count: 3, label: "3 أعمدة (مئات)", rangeLabel: "100 – 999" },
  { count: 4, label: "4 أعمدة (ألوف)", rangeLabel: "1,000 – 9,999" },
];

const SPEED_OPTIONS: { ms: number; label: string }[] = [
  { ms: 0, label: "ثابت (للتدريب)" },
  { ms: 2500, label: "2.5 ث" },
  { ms: 1500, label: "1.5 ث" },
  { ms: 1000, label: "1 ث" },
  { ms: 700, label: "0.7 ث" },
  { ms: 400, label: "0.4 ث ⚡" },
];

const PLACE_NAMES_FROM_RIGHT = ["الآحاد", "العشرات", "المئات", "الألوف"];

function getRangeForColumns(cols: ColumnOption): { min: number; max: number } {
  if (cols === 1) return { min: 1, max: 9 };
  return {
    min: Math.pow(10, cols - 1),
    max: Math.pow(10, cols) - 1,
  };
}

function generateTargetForColumns(cols: ColumnOption, prev?: number | null): number {
  const { min, max } = getRangeForColumns(cols);
  let next = min;
  for (let i = 0; i < 12; i++) {
    next = Math.floor(Math.random() * (max - min + 1)) + min;
    if (next !== prev) break;
  }
  return next;
}

/**
 * Generates 4 smart multiple-choice options: the exact answer plus 3 realistic
 * Soroban reading distractors (±5 heaven-bead mistake, ±1 earth-bead mistake,
 * digit swaps, or nearby values) strictly inside the selected column range.
 */
function generateSmartChoices(target: number, cols: ColumnOption): number[] {
  const { min, max } = getRangeForColumns(cols);
  const candidates = new Set<number>([target]);
  const str = String(target);

  // Build plausible Soroban visual confusions
  const pool: number[] = [];

  for (let pos = 0; pos < cols; pos++) {
    const power = Math.pow(10, pos);
    const digit = Math.floor(target / power) % 10;

    // Heaven bead flip (+/- 5)
    const flipped = digit >= 5 ? target - 5 * power : target + 5 * power;
    if (flipped >= min && flipped <= max && flipped !== target) pool.push(flipped);

    // Off by 1 earth bead (+/- 1 in that column)
    if (digit < 9) {
      const plus1 = target + power;
      if (plus1 >= min && plus1 <= max) pool.push(plus1);
    }
    if (digit > 0) {
      const minus1 = target - power;
      if (minus1 >= min && minus1 <= max) pool.push(minus1);
    }
    if (digit < 8) {
      const plus2 = target + 2 * power;
      if (plus2 >= min && plus2 <= max) pool.push(plus2);
    }
    if (digit > 1) {
      const minus2 = target - 2 * power;
      if (minus2 >= min && minus2 <= max) pool.push(minus2);
    }
  }

  // Digit swap distractor for multi-column numbers
  if (cols >= 2) {
    const chars = str.split("");
    for (let i = 0; i < chars.length - 1; i++) {
      const swapped = [...chars];
      [swapped[i], swapped[i + 1]] = [swapped[i + 1], swapped[i]];
      const val = parseInt(swapped.join(""), 10);
      if (val >= min && val <= max && val !== target) {
        pool.push(val);
      }
    }
  }

  // Shuffle pool
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }

  for (const val of pool) {
    if (candidates.size >= 4) break;
    candidates.add(val);
  }

  // Fallback random fill within range if needed
  let guard = 0;
  while (candidates.size < 4 && guard < 100) {
    guard++;
    const rnd = Math.floor(Math.random() * (max - min + 1)) + min;
    candidates.add(rnd);
  }

  const arr = Array.from(candidates);
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Visual single Soroban flash column (1 upper 5-bead + 4 lower 1-beads).
 */
function FlashSorobanRod({
  digit,
  placeLabel,
  showPlaceLabel,
  isReferenceRod,
  compact,
}: {
  digit: number;
  placeLabel: string;
  showPlaceLabel: boolean;
  isReferenceRod: boolean;
  compact: boolean;
}) {
  const upperActive = digit >= 5;
  const lowersActive = digit % 5;

  const beadW = compact ? "w-11 sm:w-12" : "w-12 sm:w-14";
  const beadH = compact ? "h-6 sm:h-7" : "h-7 sm:h-8";

  const renderBead = (active: boolean, kind: "upper" | "lower", key: string) => {
    const palette = active
      ? kind === "upper"
        ? "bg-[radial-gradient(ellipse_at_50%_22%,#FFB5C8_0%,#F43F6E_46%,#A3133D_100%)] border-[#FF9EB7]/70 shadow-[0_6px_14px_-3px_rgba(225,29,72,0.5),inset_0_2px_3px_rgba(255,255,255,0.65),inset_0_-3px_5px_rgba(110,8,40,0.55)]"
        : "bg-[radial-gradient(ellipse_at_50%_22%,#FFF099_0%,#F59E0B_48%,#B45309_100%)] border-[#FDE68A]/80 shadow-[0_6px_14px_-3px_rgba(245,158,11,0.5),inset_0_2px_3px_rgba(255,255,255,0.75),inset_0_-3px_5px_rgba(120,53,15,0.5)]"
      : "bg-[radial-gradient(ellipse_at_50%_22%,#FFFFFF_0%,#DED8FA_52%,#AEA3DF_100%)] dark:bg-[radial-gradient(ellipse_at_50%_22%,#8F86C9_0%,#534B8E_55%,#2F2A5E_100%)] border-white/80 dark:border-[#7B72BA]/40 opacity-50";

    return (
      <div
        key={key}
        className={`relative z-10 ${beadW} ${beadH} rounded-[44%/50%] border transition-transform duration-300 ${palette}`}
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-[14%] left-[20%] right-[20%] h-[22%] rounded-full bg-white/45 dark:bg-white/20"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-[8%] top-1/2 -translate-y-1/2 h-[1.5px] bg-white/30 dark:bg-white/15"
        />
      </div>
    );
  };

  return (
    <div className="flex flex-col items-center">
      <div className="relative flex flex-col items-center px-2 sm:px-3">
        {/* Vertical metallic/wood rod */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-1/2 -translate-x-1/2 w-2 rounded-full bg-gradient-to-r from-[#8D6E63] via-[#D7CCC8] to-[#6D4C41] dark:from-[#4E3D6B] dark:via-[#9E8FD4] dark:to-[#3A2D54] shadow-inner"
        />

        {/* Upper Deck (Heaven Bead = 5) */}
        <div className="relative h-[68px] sm:h-[76px] flex flex-col items-center justify-start pt-1.5">
          <div
            className="transition-transform duration-300"
            style={{
              transform: upperActive ? "translateY(32px)" : "translateY(0px)",
            }}
          >
            {renderBead(upperActive, "upper", "upper")}
          </div>
        </div>

        {/* Reckoning Beam Segment */}
        <div className="relative z-20 -mx-2 sm:-mx-3 w-[calc(100%+1rem)] sm:w-[calc(100%+1.5rem)] h-3.5 bg-gradient-to-b from-[#4A2F1B] via-[#7A4E2D] to-[#3B2314] dark:from-[#2F2859] dark:via-[#4F448E] dark:to-[#221C44] shadow-md flex items-center justify-center border-y border-amber-300/30">
          {isReferenceRod && (
            <span
              className="w-2.5 h-2.5 rounded-full bg-amber-300 shadow-[0_0_8px_rgba(252,211,77,0.9)]"
              title="عمود الآحاد"
            />
          )}
        </div>

        {/* Lower Deck (4 Earth Beads = 1 each) */}
        <div className="relative h-[152px] sm:h-[172px] flex flex-col items-center justify-start pt-2 gap-1">
          {[1, 2, 3, 4].map((beadIndex) => {
            const isActive = beadIndex <= lowersActive;
            return (
              <div
                key={beadIndex}
                className="transition-transform duration-300"
                style={{
                  transform: isActive ? "translateY(0px)" : "translateY(26px)",
                }}
              >
                {renderBead(isActive, "lower", `lower-${beadIndex}`)}
              </div>
            );
          })}
        </div>
      </div>

      {showPlaceLabel && (
        <span className="mt-2.5 px-2.5 py-0.5 rounded-full text-[11px] font-black bg-[#F3F0FF] dark:bg-[#2A2454] text-[#4C4285] dark:text-[#D5CEFF] border border-[#E2DCFA] dark:border-[#3F3878]">
          {placeLabel}
        </span>
      )}
    </div>
  );
}

export default function SorobanFlashCards({ soundEnabled }: SorobanFlashCardsProps) {
  const [columns, setColumns] = useState<ColumnOption>(1);
  const [flashMs, setFlashMs] = useState<number>(0); // 0 = steady (always visible)
  const [showPlaceLabels, setShowPlaceLabels] = useState(true);
  const [autoAdvance, setAutoAdvance] = useState(true);

  const [target, setTarget] = useState<number>(7);
  const [choices, setChoices] = useState<number[]>([2, 6, 7, 8]);
  const [cardVisible, setCardVisible] = useState<boolean>(true);
  const [flashCycleKey, setFlashCycleKey] = useState<number>(1);
  const [selectedChoice, setSelectedChoice] = useState<number | null>(null);

  // Randomize initial card cleanly on client mount to avoid SSR hydration mismatch
  useEffect(() => {
    const initialTarget = generateTargetForColumns(1);
    setTarget(initialTarget);
    setChoices(generateSmartChoices(initialTarget, 1));
  }, []);

  // Stats
  const [correctCount, setCorrectCount] = useState(0);
  const [totalCount, setTotalCount] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);

  const hideTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const nextTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTimers = useCallback(() => {
    if (hideTimerRef.current) {
      clearTimeout(hideTimerRef.current);
      hideTimerRef.current = null;
    }
    if (nextTimerRef.current) {
      clearTimeout(nextTimerRef.current);
      nextTimerRef.current = null;
    }
  }, []);

  const scheduleHideIfNeeded = useCallback(
    (ms: number) => {
      if (hideTimerRef.current) {
        clearTimeout(hideTimerRef.current);
        hideTimerRef.current = null;
      }
      if (ms > 0) {
        setCardVisible(true);
        hideTimerRef.current = setTimeout(() => {
          setCardVisible(false);
        }, ms);
      } else {
        setCardVisible(true);
      }
    },
    []
  );

  const loadNewCard = useCallback(
    (nextCols: ColumnOption = columns, nextFlashMs: number = flashMs, prevVal: number | null = target) => {
      clearTimers();
      const newTarget = generateTargetForColumns(nextCols, prevVal);
      setTarget(newTarget);
      setChoices(generateSmartChoices(newTarget, nextCols));
      setSelectedChoice(null);
      setFlashCycleKey((k) => k + 1);
      scheduleHideIfNeeded(nextFlashMs);
    },
    [columns, flashMs, target, clearTimers, scheduleHideIfNeeded]
  );

  // Cleanup timers on unmount
  useEffect(() => {
    return () => clearTimers();
  }, [clearTimers]);

  const handleColumnsChange = (nextCols: ColumnOption) => {
    if (soundEnabled) soundSynth.playBeadClick(600, 0.2);
    setColumns(nextCols);
    loadNewCard(nextCols, flashMs, null);
  };

  const handleSpeedChange = (nextMs: number) => {
    if (soundEnabled) soundSynth.playBeadClick(540, 0.2);
    setFlashMs(nextMs);
    clearTimers();
    setSelectedChoice(null);
    setFlashCycleKey((k) => k + 1);
    scheduleHideIfNeeded(nextMs);
  };

  const handleReplayFlash = () => {
    if (soundEnabled) soundSynth.playBeadClick(580, 0.18);
    setFlashCycleKey((k) => k + 1);
    scheduleHideIfNeeded(flashMs);
  };

  const handleSelectChoice = useCallback(
    (choice: number) => {
      if (selectedChoice !== null) return;
      clearTimers();
      setSelectedChoice(choice);
      setCardVisible(true); // Always reveal card on answer so learner can verify beads

      const isCorrect = choice === target;
      setTotalCount((t) => t + 1);

      if (isCorrect) {
        setCorrectCount((c) => c + 1);
        setStreak((s) => {
          const next = s + 1;
          setBestStreak((b) => Math.max(b, next));
          if (next % 5 === 0) {
            triggerClayCelebration("small");
          }
          return next;
        });
        if (soundEnabled) playSoundEffect("correct");
        if (autoAdvance) {
          nextTimerRef.current = setTimeout(() => {
            loadNewCard(columns, flashMs, target);
          }, 950);
        }
      } else {
        setStreak(0);
        if (soundEnabled) playSoundEffect("wrong");
      }
    },
    [selectedChoice, clearTimers, target, soundEnabled, autoAdvance, loadNewCard, columns, flashMs]
  );

  const handleResetStats = () => {
    if (soundEnabled) soundSynth.playBeadClick(460, 0.2);
    setCorrectCount(0);
    setTotalCount(0);
    setStreak(0);
    loadNewCard(columns, flashMs, target);
  };

  // Keyboard shortcuts: 1-4 for choices, Enter/Space for next card
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (selectedChoice === null) {
        const idx = ["1", "2", "3", "4"].indexOf(e.key);
        if (idx !== -1 && choices[idx] !== undefined) {
          handleSelectChoice(choices[idx]);
        }
      } else if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        loadNewCard(columns, flashMs, target);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedChoice, choices, handleSelectChoice, loadNewCard, columns, flashMs, target]);

  const digits = String(target)
    .padStart(columns, "0")
    .split("")
    .map((ch) => parseInt(ch, 10));

  const accuracy = totalCount > 0 ? Math.round((correctCount / totalCount) * 100) : 0;
  const isAnswered = selectedChoice !== null;
  const isCorrectAnswer = selectedChoice === target;

  return (
    <div className="space-y-6">
      {/* Settings Bar: Columns + Flash Speed + Options */}
      <div className="clay-card p-5 sm:p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          {/* Column Count Picker */}
          <div className="space-y-2">
            <div className="flex items-center gap-1.5 text-xs sm:text-sm font-black text-[#1E1B3A] dark:text-white">
              <Layers className="w-4 h-4 text-brand-600 dark:text-brand-400" />
              <span>عدد الأعمدة على البطاقة (المنزلة):</span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {COLUMN_OPTIONS.map((opt) => {
                const active = columns === opt.count;
                return (
                  <button
                    key={opt.count}
                    type="button"
                    onClick={() => handleColumnsChange(opt.count)}
                    className={`px-3.5 py-2 rounded-2xl text-xs font-black transition-all flex items-center gap-1.5 ${
                      active
                        ? "clay-btn-purple !rounded-2xl shadow-md"
                        : "clay-pill text-[#4C4578] dark:text-[#D5D0F2] hover:text-brand-600"
                    }`}
                  >
                    <span>{opt.label}</span>
                    <span
                      className={`text-[10px] font-mono px-1.5 py-0.5 rounded-lg ${
                        active ? "bg-white/20 text-amber-200" : "bg-brand-100/70 dark:bg-brand-900/40 text-brand-700 dark:text-brand-300"
                      }`}
                    >
                      {opt.rangeLabel}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Live Stats Badges */}
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <div className="clay-pill px-3.5 py-2 flex items-center gap-1.5 text-xs font-black text-emerald-700 dark:text-emerald-300 bg-emerald-50/90 dark:bg-emerald-950/40">
              <CheckCircle2 className="w-4 h-4" />
              <span>صحيح: {correctCount}/{totalCount}</span>
              {totalCount > 0 && <span className="opacity-75">({accuracy}%)</span>}
            </div>
            <div className="clay-pill px-3.5 py-2 flex items-center gap-1.5 text-xs font-black text-amber-700 dark:text-amber-300 bg-amber-50/90 dark:bg-amber-950/40">
              <Flame className="w-4 h-4 text-orange-500" />
              <span>سلسلة: {streak}</span>
            </div>
            {bestStreak > 0 && (
              <div className="clay-pill px-3 py-2 flex items-center gap-1 text-xs font-black text-brand-700 dark:text-brand-300">
                <Trophy className="w-3.5 h-3.5 text-amber-500" />
                <span>الأعلى: {bestStreak}</span>
              </div>
            )}
            <button
              type="button"
              onClick={handleResetStats}
              className="clay-pill p-2 text-slate-500 hover:text-brand-600"
              title="تصفير النقاط والبدء من جديد"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Speed & Display Toggles */}
        <div className="pt-4 border-t border-[#E6E1FA] dark:border-[#322C64] flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="flex items-center gap-1.5 text-xs font-black text-[#4F4A75] dark:text-[#C5BFEE]">
              <Timer className="w-4 h-4 text-amber-500" />
              <span>سرعة عرض البطاقة:</span>
            </span>
            {SPEED_OPTIONS.map((spd) => {
              const active = flashMs === spd.ms;
              return (
                <button
                  key={spd.ms}
                  type="button"
                  onClick={() => handleSpeedChange(spd.ms)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-extrabold transition-all ${
                    active
                      ? "bg-amber-400 text-slate-950 shadow-sm"
                      : "clay-pill text-[#5E5985] dark:text-[#D5D0F2] hover:text-brand-600"
                  }`}
                >
                  {spd.label}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowPlaceLabels((v) => !v)}
              className={`clay-pill px-3 py-1.5 text-xs font-extrabold flex items-center gap-1.5 ${
                showPlaceLabels ? "text-brand-700 dark:text-brand-300" : "text-slate-500"
              }`}
            >
              {showPlaceLabels ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
              <span>{showPlaceLabels ? "إخفاء أسماء المنازل" : "إظهار أسماء المنازل"}</span>
            </button>

            <button
              type="button"
              onClick={() => setAutoAdvance((v) => !v)}
              className={`clay-pill px-3 py-1.5 text-xs font-extrabold flex items-center gap-1.5 ${
                autoAdvance ? "text-emerald-700 dark:text-emerald-300" : "text-slate-500"
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{autoAdvance ? "انتقال تلقائي: مفعّل" : "انتقال يدوي"}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Flash Card Stage + Multiple Choice Area */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Visual Soroban Flash Card (Left/Top) */}
        <div className="lg:col-span-7 clay-card p-6 sm:p-8 flex flex-col items-center justify-between gap-5 relative overflow-hidden">
          <div className="w-full flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="w-8 h-8 rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 text-slate-950 flex items-center justify-center shadow-sm">
                <Zap className="w-4 h-4" />
              </span>
              <div>
                <h2 className="text-sm sm:text-base font-black text-[#1E1B3A] dark:text-white">
                  بطاقة السوروبان المرئية ({columns === 1 ? "عمود واحد" : columns === 2 ? "عمودان" : `${columns} أعمدة`})
                </h2>
                <p className="text-[11px] text-[#6E6A94] dark:text-[#B3AED6]">
                  اقرأ الخرزات الملامسة للعارضة الوسطى ثم اختر الرقم الصحيح
                </p>
              </div>
            </div>

            {flashMs > 0 && !isAnswered && (
              <button
                type="button"
                onClick={handleReplayFlash}
                className="clay-pill px-3 py-1.5 text-xs font-black text-brand-700 dark:text-brand-300 flex items-center gap-1.5 hover:scale-105 active:scale-95 transition-transform"
              >
                <Eye className="w-3.5 h-3.5" />
                <span>إعادة الوميض</span>
              </button>
            )}
          </div>

          {/* Soroban Frame Card */}
          <div className="w-full flex items-center justify-center py-2">
            {cardVisible ? (
              <div
                key={flashCycleKey}
                dir="ltr"
                className="relative inline-flex items-start justify-center gap-1 sm:gap-2 px-5 sm:px-8 py-5 rounded-3xl bg-gradient-to-b from-[#FFFDF7] via-[#FAF5E8] to-[#F3E9D2] dark:from-[#1B173B] dark:via-[#221D4A] dark:to-[#181433] border-[5px] border-[#6E4427] dark:border-[#534696] shadow-[0_18px_40px_-14px_rgba(74,47,27,0.45),inset_0_2px_6px_rgba(255,255,255,0.7)] dark:shadow-[0_18px_40px_-14px_rgba(0,0,0,0.7)] animate-in fade-in zoom-in-95 duration-200 max-w-full overflow-x-auto"
              >
                {digits.map((digit, idx) => {
                  const powerFromRight = columns - 1 - idx;
                  const placeLabel = PLACE_NAMES_FROM_RIGHT[powerFromRight] || `10^${powerFromRight}`;
                  return (
                    <FlashSorobanRod
                      key={idx}
                      digit={digit}
                      placeLabel={placeLabel}
                      showPlaceLabel={showPlaceLabels}
                      isReferenceRod={powerFromRight === 0}
                      compact={columns >= 4}
                    />
                  );
                })}
              </div>
            ) : (
              <div className="w-full max-w-md min-h-[268px] rounded-3xl bg-gradient-to-br from-[#F3EFFF] via-white to-[#FFF7E6] dark:from-[#231E4A] dark:via-[#1C183C] dark:to-[#2B2248] border-2 border-dashed border-brand-400/60 dark:border-brand-500/50 flex flex-col items-center justify-center gap-4 p-6 text-center animate-in fade-in duration-200">
                <div className="w-16 h-16 rounded-2xl bg-brand-100 dark:bg-brand-900/50 text-brand-700 dark:text-brand-300 flex items-center justify-center text-3xl font-black shadow-inner">
                  ؟
                </div>
                <div className="space-y-1">
                  <p className="text-sm sm:text-base font-black text-[#1E1B3A] dark:text-white">
                    انتهى وميض البطاقة!
                  </p>
                  <p className="text-xs text-[#6E6A94] dark:text-[#B3AED6]">
                    اختر الرقم الصحيح الذي شاهدته على الأعمدة من الخيارات المجاورة
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleReplayFlash}
                  className="clay-btn-purple px-5 py-2.5 text-xs font-black flex items-center gap-2 !rounded-2xl"
                >
                  <Eye className="w-4 h-4" />
                  <span>إظهار البطاقة مجدداً</span>
                </button>
              </div>
            )}
          </div>

          {/* Reading Hint */}
          <div className="w-full flex flex-wrap items-center justify-between gap-2 text-[11px] font-bold text-[#6E6A94] dark:text-[#B3AED6] pt-2 border-t border-[#ECE8FA] dark:border-[#2E295A]">
            <span>🔴 الخرزة العلوية الملامسة للعارضة = 5</span>
            <span>🟡 كل خرزة سفلية ملامسة للعارضة = 1</span>
          </div>
        </div>

        {/* Choices & Feedback Panel (Right/Bottom) */}
        <div className="lg:col-span-5 clay-card p-6 sm:p-7 flex flex-col justify-between gap-5">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm sm:text-base font-black text-[#1E1B3A] dark:text-white">
                ما هو الرقم الممثّل على البطاقة؟
              </h3>
              <span className="text-[11px] font-bold text-[#6E6A94] dark:text-[#B3AED6]">
                اختر الإجابة الصحيحة
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3.5">
              {choices.map((choice, idx) => {
                const isSelected = selectedChoice === choice;
                const isRightChoice = choice === target;

                let btnStyle =
                  "bg-white dark:bg-[#221E48] border-2 border-[#E3DEF9] dark:border-[#3A3472] text-[#1E1B3A] dark:text-white hover:border-brand-500 hover:bg-[#F7F4FF] dark:hover:bg-[#2A245C] hover:-translate-y-0.5 shadow-sm";

                if (isAnswered) {
                  if (isRightChoice) {
                    btnStyle =
                      "bg-emerald-500 border-2 border-emerald-400 text-white shadow-[0_10px_22px_-6px_rgba(16,185,129,0.55)] scale-[1.02]";
                  } else if (isSelected) {
                    btnStyle =
                      "bg-rose-500 border-2 border-rose-400 text-white shadow-[0_10px_22px_-6px_rgba(244,63,94,0.45)]";
                  } else {
                    btnStyle =
                      "bg-slate-100/70 dark:bg-[#1C1838] border-2 border-transparent text-slate-400 dark:text-slate-500 opacity-60";
                  }
                }

                return (
                  <button
                    key={choice}
                    type="button"
                    disabled={isAnswered}
                    onClick={() => handleSelectChoice(choice)}
                    className={`relative p-4 sm:p-5 rounded-2xl transition-all duration-200 flex flex-col items-center justify-center gap-1 active:scale-95 ${btnStyle}`}
                  >
                    <span
                      className={`absolute top-2 left-2.5 text-[10px] font-mono font-bold px-1.5 py-0.5 rounded-md ${
                        isAnswered && (isRightChoice || isSelected)
                          ? "bg-white/20 text-white"
                          : "bg-[#EFEBFD] dark:bg-[#312B63] text-[#6B6399] dark:text-[#B8B0E6]"
                      }`}
                    >
                      {idx + 1}
                    </span>

                    <span className="font-mono text-2xl sm:text-3xl font-black tabular-nums tracking-wide">
                      {choice.toLocaleString("en-US")}
                    </span>
                    <span
                      className={`text-xs font-bold ${
                        isAnswered && (isRightChoice || isSelected)
                          ? "text-white/90"
                          : "text-[#7A74A3] dark:text-[#A9A2D4]"
                      }`}
                    >
                      ({toArabicNumerals(choice)})
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Instant Feedback Banner */}
            {isAnswered && (
              <div
                className={`p-4 rounded-2xl border flex items-center justify-between gap-3 animate-in fade-in slide-in-from-bottom-2 duration-200 ${
                  isCorrectAnswer
                    ? "bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-700 text-emerald-900 dark:text-emerald-200"
                    : "bg-rose-50 dark:bg-rose-950/40 border-rose-300 dark:border-rose-700 text-rose-900 dark:text-rose-200"
                }`}
              >
                <div className="flex items-center gap-2.5">
                  {isCorrectAnswer ? (
                    <CheckCircle2 className="w-6 h-6 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  ) : (
                    <XCircle className="w-6 h-6 text-rose-600 dark:text-rose-400 shrink-0" />
                  )}
                  <div className="text-xs sm:text-sm font-black">
                    {isCorrectAnswer ? (
                      <span>أحسنت! قراءة دقيقة وسريعة 🎉</span>
                    ) : (
                      <span>
                        الإجابة الصحيحة هي{" "}
                        <span className="font-mono underline px-1">
                          {target.toLocaleString("en-US")}
                        </span>{" "}
                        — لاحظ الخرزات الملامسة للعارضة
                      </span>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Next Card Action */}
          <button
            type="button"
            onClick={() => loadNewCard(columns, flashMs, target)}
            className="clay-btn-purple w-full py-3.5 px-5 font-black text-sm flex items-center justify-center gap-2 !rounded-2xl shadow-lg"
          >
            <span>{isAnswered ? "البطاقة التالية" : "تخطي لبطاقة جديدة"}</span>
            <ArrowLeft className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
