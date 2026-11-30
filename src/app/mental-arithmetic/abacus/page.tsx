"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import Link from "next/link";
import {
  RotateCcw,
  Plus,
  Minus,
  Volume2,
  VolumeX,
  Shuffle,
  HelpCircle,
  Zap,
  Calculator,
  X,
  Sparkles,
  CheckCircle2,
} from "lucide-react";
import {
  SorobanRodState,
  sorobanToNumber,
  numberToSoroban,
  playSoundEffect,
} from "@/lib/soroban-engine";
import { soundSynth } from "@/lib/audio-synthesizer";
import { toArabicNumerals } from "@/lib/utils";
import { triggerClayCelebration } from "@/lib/celebrations";
import InteractiveSorobanBoard from "@/components/soroban/InteractiveSorobanBoard";
import SorobanFlashCards from "@/components/soroban/SorobanFlashCards";
import ClayIcon from "@/components/design-system/ClayIcon";

type ChallengeDigitOption = 1 | 2 | 3 | 4 | 5;

const CHALLENGE_DIGIT_OPTIONS: {
  digits: ChallengeDigitOption;
  label: string;
  range: string;
}[] = [
  { digits: 1, label: "آحاد", range: "1 – 9" },
  { digits: 2, label: "عشرات", range: "10 – 99" },
  { digits: 3, label: "مئات", range: "100 – 999" },
  { digits: 4, label: "ألوف", range: "4 خانات" },
  { digits: 5, label: "عشرات الألوف", range: "5 خانات" },
];

export default function AbacusPage() {
  const [activeMode, setActiveMode] = useState<"abacus" | "flash-cards">("abacus");
  const [numRods, setNumRods] = useState(3);
  const [rods, setRods] = useState<SorobanRodState[]>(
    Array.from({ length: 3 }, () => ({ upper: false, lowers: 0 }))
  );
  const [soundEnabled, setSoundEnabled] = useState(true);

  // Practice target mode (e.g. "مثل الرقم 4825 على العداد") with exact digit-place control & auto-next
  const [challengeDigits, setChallengeDigits] = useState<ChallengeDigitOption>(1);
  const [challengeTarget, setChallengeTarget] = useState<number | null>(null);
  const [challengeSuccess, setChallengeSuccess] = useState(false);
  const [autoNextChallenge, setAutoNextChallenge] = useState(true);
  const [challengeSolvedCount, setChallengeSolvedCount] = useState(0);
  const [challengeRoundId, setChallengeRoundId] = useState(0);
  const [directInputVal, setDirectInputVal] = useState("");

  const autoNextTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const solvedRoundRef = useRef<number>(-1);

  const clearAutoNextTimer = useCallback(() => {
    if (autoNextTimerRef.current) {
      clearTimeout(autoNextTimerRef.current);
      autoNextTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => clearAutoNextTimer();
  }, [clearAutoNextTimer]);

  const playClick = useCallback((freq = 520) => {
    if (soundEnabled) {
      soundSynth.playBeadClick(freq, 0.22);
    }
  }, [soundEnabled]);

  const handleRodsCountChange = (count: number) => {
    const clamped = Math.max(1, Math.min(17, count));
    setNumRods(clamped);
    const currentVal = sorobanToNumber(rods);
    setRods(numberToSoroban(currentVal, clamped));
    playClick(600);
  };

  const setRodUpper = (rodIdx: number, upper: boolean) => {
    playClick(580);
    setRods((prev) =>
      prev.map((r, i) => (i === rodIdx ? { ...r, upper } : r))
    );
  };

  const setRodLowers = (rodIdx: number, lowers: number) => {
    const clamped = Math.max(0, Math.min(4, lowers));
    playClick(480 + clamped * 30);
    setRods((prev) =>
      prev.map((r, i) => (i === rodIdx ? { ...r, lowers: clamped } : r))
    );
  };

  const resetAll = useCallback(() => {
    clearAutoNextTimer();
    playClick(440);
    setRods(Array.from({ length: numRods }, () => ({ upper: false, lowers: 0 })));
    setChallengeSuccess(false);
  }, [numRods, playClick, clearAutoNextTimer]);

  const startNewChallenge = useCallback(
    (digitsOverride?: ChallengeDigitOption) => {
      clearAutoNextTimer();
      const d = digitsOverride ?? challengeDigits;
      const minVal = d === 1 ? 1 : Math.pow(10, d - 1);
      const maxVal = Math.pow(10, d) - 1;

      // Auto-expand abacus rods if the selected digit place needs more columns
      const requiredRods = Math.max(numRods, d);
      if (requiredRods > numRods) {
        setNumRods(requiredRods);
      }
      // Reset abacus to 0 so learner starts fresh for the new target
      setRods(Array.from({ length: requiredRods }, () => ({ upper: false, lowers: 0 })));

      let rnd = minVal;
      for (let i = 0; i < 12; i++) {
        rnd = Math.floor(Math.random() * (maxVal - minVal + 1)) + minVal;
        if (rnd !== challengeTarget) break;
      }

      playClick(620);
      setChallengeTarget(rnd);
      setChallengeSuccess(false);
      setChallengeRoundId((id) => id + 1);
    },
    [clearAutoNextTimer, challengeDigits, numRods, challengeTarget, playClick]
  );

  const currentTotal = sorobanToNumber(rods);

  // Check challenge target & trigger optional automatic next challenge
  useEffect(() => {
    if (challengeTarget !== null && currentTotal === challengeTarget) {
      setChallengeSuccess(true);
      if (solvedRoundRef.current !== challengeRoundId) {
        solvedRoundRef.current = challengeRoundId;
        setChallengeSolvedCount((c) => c + 1);
        triggerClayCelebration("small");
        if (soundEnabled) playSoundEffect("correct");

        if (autoNextChallenge) {
          clearAutoNextTimer();
          autoNextTimerRef.current = setTimeout(() => {
            startNewChallenge(challengeDigits);
          }, 1150);
        }
      }
    } else {
      setChallengeSuccess(false);
    }
  }, [
    currentTotal,
    challengeTarget,
    challengeRoundId,
    soundEnabled,
    autoNextChallenge,
    challengeDigits,
    clearAutoNextTimer,
    startNewChallenge,
  ]);

  const handleSelectChallengeDigits = (digits: ChallengeDigitOption) => {
    setChallengeDigits(digits);
    startNewChallenge(digits);
  };

  const handleDirectNumberApply = (e: React.FormEvent) => {
    e.preventDefault();
    const val = parseInt(directInputVal.trim(), 10);
    if (!isNaN(val) && val >= 0) {
      const neededDigits = Math.min(17, Math.max(numRods, String(val).length));
      if (neededDigits > numRods) {
        setNumRods(neededDigits);
      }
      setRods(numberToSoroban(val, neededDigits));
      playClick(540);
      setDirectInputVal("");
    }
  };

  // Keyboard shortcut
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement) return;
      if (e.key === "c" || e.key === "C" || e.key === "Escape") {
        resetAll();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [resetAll]);

  const getPlaceName = (power: number) => {
    switch (power) {
      case 0:
        return "الآحاد";
      case 1:
        return "العشرات";
      case 2:
        return "المئات";
      case 3:
        return "الآلاف";
      case 4:
        return "عشرات الآلاف";
      case 5:
        return "مئات الآلاف";
      case 6:
        return "الملايين";
      case 7:
        return "عشرات الملايين";
      default:
        return `10^${power}`;
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Breadcrumb & Clay Header */}
      <div className="clay-card p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <ClayIcon name="soroban" tone="lavender" size="lg" />
          <div>
            <div className="flex items-center gap-2 text-xs text-[#6E6A94] dark:text-[#B3AED6] mb-1">
              <Link href="/" className="hover:text-brand-600 font-semibold">الرئيسية</Link>
              <span>/</span>
              <Link href="/mental-arithmetic" className="hover:text-brand-600 font-semibold">الحساب الذهني</Link>
              <span>/</span>
              <span className="text-[#1E1B3A] dark:text-white font-extrabold">العداد التفاعلي (السوروبان)</span>
            </div>
            <h1 className="text-xl sm:text-3xl font-black text-[#1E1B3A] dark:text-white">
              العداد الياباني الكامل (السوروبان)
            </h1>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={() => setSoundEnabled(!soundEnabled)}
            className={`clay-pill px-4 py-2.5 flex items-center gap-1.5 text-xs font-extrabold ${
              soundEnabled
                ? "text-emerald-700 dark:text-emerald-300 bg-[#E6FBF7] dark:bg-[#153B38]"
                : "text-slate-500"
            }`}
          >
            {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            <span>{soundEnabled ? "صوت الخرزات (ناعم)" : "صامت"}</span>
          </button>

          {activeMode === "abacus" && (
            <button
              onClick={resetAll}
              className="clay-btn-amber flex items-center gap-1.5 px-4 py-2.5 text-xs sm:text-sm font-black"
            >
              <RotateCcw className="w-4 h-4" />
              <span>تصفير العداد (C)</span>
            </button>
          )}
        </div>
      </div>

      {/* Mode Switcher: Interactive Abacus vs. Soroban Flash Cards */}
      <div className="clay-card p-2 sm:p-2.5 grid grid-cols-1 sm:grid-cols-2 gap-2 bg-[#F5F2FF] dark:bg-[#1B183B]">
        <button
          type="button"
          onClick={() => {
            playClick(540);
            setActiveMode("abacus");
          }}
          className={`py-3 px-4 rounded-2xl text-xs sm:text-sm font-black transition-all flex items-center justify-center gap-2 ${
            activeMode === "abacus"
              ? "clay-btn-purple !rounded-2xl shadow-md"
              : "text-[#4E4680] dark:text-[#CFC9F5] hover:bg-white/70 dark:hover:bg-[#262250]"
          }`}
        >
          <Calculator className="w-4 h-4 shrink-0" />
          <span>العداد التفاعلي وتحدي التثبيت</span>
        </button>

        <button
          type="button"
          onClick={() => {
            playClick(620);
            setActiveMode("flash-cards");
          }}
          className={`py-3 px-4 rounded-2xl text-xs sm:text-sm font-black transition-all flex items-center justify-center gap-2 ${
            activeMode === "flash-cards"
              ? "clay-btn-purple !rounded-2xl shadow-md"
              : "text-[#4E4680] dark:text-[#CFC9F5] hover:bg-white/70 dark:hover:bg-[#262250]"
          }`}
        >
          <Zap className="w-4 h-4 text-amber-400 shrink-0" />
          <span>فلاش البطاقات (قراءة الأعمدة)</span>
          <span
            className={`text-[10px] px-2 py-0.5 rounded-full font-extrabold ${
              activeMode === "flash-cards"
                ? "bg-amber-400 text-slate-950"
                : "bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-200"
            }`}
          >
            جديد ✨
          </span>
        </button>
      </div>

      {activeMode === "flash-cards" ? (
        <SorobanFlashCards soundEnabled={soundEnabled} />
      ) : (
        <>
      {/* Control Ribbon */}
      <div className="clay-card p-5 sm:p-6 flex flex-wrap items-center justify-between gap-5">
        {/* Rods Selector (Flexible 1 to 17 columns with quick presets & +/- buttons) */}
        <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
          <span className="text-xs sm:text-sm font-extrabold text-[#1E1B3A] dark:text-white">عدد الأعمدة:</span>
          <div className="flex items-center gap-2 bg-[#F3F2FC] dark:bg-[#242146] p-1.5 rounded-2xl border border-[#E3DFF8] dark:border-[#363268]">
            <button
              onClick={() => handleRodsCountChange(numRods - 1)}
              disabled={numRods <= 1}
              className="clay-pill p-1.5 disabled:opacity-30"
              aria-label="تقليل"
            >
              <Minus className="w-4 h-4" />
            </button>
            <span className="font-mono font-black text-base px-2.5">{numRods}</span>
            <button
              onClick={() => handleRodsCountChange(numRods + 1)}
              disabled={numRods >= 17}
              className="clay-pill p-1.5 disabled:opacity-30"
              aria-label="زيادة"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {[1, 2, 3, 5, 7, 9, 13, 17].map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => handleRodsCountChange(preset)}
                className={`px-2.5 py-1 rounded-xl text-xs font-black font-mono transition-all ${
                  numRods === preset
                    ? "clay-btn-purple !rounded-xl"
                    : "clay-pill text-[#5E5985] dark:text-[#D5D0F2] hover:text-brand-600"
                }`}
              >
                {preset}
              </button>
            ))}
          </div>
        </div>

        {/* Direct number representation tool */}
        <form onSubmit={handleDirectNumberApply} className="flex items-center gap-2">
          <input
            type="number"
            min="0"
            placeholder="مثّل رقماً معيناً..."
            value={directInputVal}
            onChange={(e) => setDirectInputVal(e.target.value)}
            className="clay-input w-36 px-3 py-2 text-xs font-mono"
          />
          <button
            type="submit"
            className="clay-btn-secondary px-4 py-2 text-xs font-extrabold"
          >
            تمثيل
          </button>
        </form>

        {/* Live Total Readout */}
        <div className="clay-banner-lavender text-white px-6 py-2.5 !rounded-2xl flex items-center gap-3">
          <span className="text-xs text-white/85 font-bold">القيمة المسجلة:</span>
          <div className="flex items-baseline gap-2 font-mono">
            <span className="text-2xl sm:text-3xl font-black text-amber-300 tabular-nums">
              {currentTotal.toLocaleString("en-US")}
            </span>
            <span className="text-xs text-white/80">
              ({toArabicNumerals(currentTotal)})
            </span>
          </div>
        </div>
      </div>

      {/* Target Challenge Bar with Digit-Place Control */}
      <div className="clay-card-sm bg-gradient-to-l from-[#FFF8E6] via-white to-[#F2EEFF] dark:from-[#2A2218] dark:via-[#1C1A3A] dark:to-[#241E4A] p-4 sm:p-5 space-y-3.5 text-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 flex-wrap">
            <ClayIcon name="target" tone="peach" size="sm" />
            {challengeTarget !== null ? (
              <div className="flex items-center flex-wrap gap-1.5">
                <span className="font-bold">تحدي التثبيت: مثّل الرقم التالي على العداد:</span>
                <span className="clay-pill font-mono font-black text-lg text-brand-700 dark:text-brand-200 px-3.5 py-0.5 tabular-nums">
                  {challengeTarget.toLocaleString("en-US")}
                </span>
                <span className="text-[11px] font-bold text-[#6E6A94] dark:text-[#B3AED6]">
                  ({toArabicNumerals(challengeTarget)})
                </span>
                {challengeSuccess && (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 font-black mr-1 animate-in fade-in zoom-in-95 duration-200">
                    <span>🎉 أحسنت! تمثيل صحيح 100%</span>
                    {autoNextChallenge && (
                      <span className="text-[11px] opacity-85">• جاري عرض الرقم التالي...</span>
                    )}
                  </span>
                )}
              </div>
            ) : (
              <span className="font-bold">
                اختر المنزلة المطلوبة (آحاد، عشرات، مئات...) لبدء تحدي تمثيل الأرقام بالأصابع
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {challengeSolvedCount > 0 && (
              <span className="clay-pill px-3 py-2 text-xs font-black text-emerald-700 dark:text-emerald-300 bg-emerald-50/90 dark:bg-emerald-950/40 flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>تم حلها: {challengeSolvedCount}</span>
              </span>
            )}

            <button
              type="button"
              onClick={() => {
                clearAutoNextTimer();
                setAutoNextChallenge((v) => !v);
              }}
              className={`clay-pill px-3 py-2 text-xs font-extrabold flex items-center gap-1.5 transition-all ${
                autoNextChallenge
                  ? "text-emerald-700 dark:text-emerald-300 bg-emerald-50/80 dark:bg-emerald-950/40"
                  : "text-slate-500"
              }`}
              title="عند إتمام تمثيل الرقم الصحيح ينتقل العداد تلقائياً لرقم تحدٍ جديد"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{autoNextChallenge ? "تحدي جديد تلقائي: مفعّل" : "الانتقال التلقائي: متوقف"}</span>
            </button>

            <button
              type="button"
              onClick={() => startNewChallenge()}
              className="clay-btn-purple px-5 py-2.5 font-extrabold flex items-center gap-1.5"
            >
              <Shuffle className="w-3.5 h-3.5" />
              <span>{challengeTarget !== null ? "رقم تحدٍ جديد" : "بدء تحدي التثبيت"}</span>
            </button>
            {challengeTarget !== null && (
              <button
                type="button"
                onClick={() => {
                  clearAutoNextTimer();
                  setChallengeTarget(null);
                  setChallengeSuccess(false);
                }}
                className="clay-pill p-2.5 text-slate-500 hover:text-rose-600"
                title="إغلاق التحدي"
                aria-label="إغلاق التحدي"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Digit-Place Selector Pills */}
        <div className="pt-3 border-t border-amber-200/70 dark:border-[#342F63] flex flex-wrap items-center gap-2">
          <span className="text-[11px] sm:text-xs font-black text-[#4F4A75] dark:text-[#C5BFEE] ml-1">
            اختر المنزلة (عدد الخانات):
          </span>
          {CHALLENGE_DIGIT_OPTIONS.map((opt) => {
            const active = challengeDigits === opt.digits;
            return (
              <button
                key={opt.digits}
                type="button"
                onClick={() => handleSelectChallengeDigits(opt.digits)}
                className={`px-3 py-1.5 rounded-xl text-xs font-black transition-all flex items-center gap-1.5 ${
                  active
                    ? "bg-amber-400 text-slate-950 shadow-sm ring-2 ring-amber-300/70"
                    : "clay-pill text-[#524B80] dark:text-[#D5D0F2] hover:text-brand-600"
                }`}
              >
                <span>{opt.label}</span>
                <span
                  className={`text-[10px] font-mono px-1.5 py-0.5 rounded-md ${
                    active
                      ? "bg-slate-950/15 text-slate-950"
                      : "bg-brand-100/70 dark:bg-brand-900/40 text-brand-700 dark:text-brand-300"
                  }`}
                >
                  {opt.range}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Physical Touch-Draggable Soroban Board Frame */}
      <div className="space-y-3">
        {/* Quick Action Ribbon Directly Adjacent to the Abacus */}
        <div className="flex flex-wrap items-center justify-between gap-3 p-3 sm:p-4 rounded-2xl bg-gradient-to-r from-amber-50/90 via-white to-purple-50/90 dark:from-[#241E3A] dark:via-[#1E1B38] dark:to-[#17142E] border-2 border-amber-400/50 dark:border-amber-500/40 shadow-md">
          <div className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-xl bg-amber-400 text-slate-950 flex items-center justify-center text-base font-black shadow-sm">
              🧮
            </span>
            <div>
              <div className="text-xs sm:text-sm font-black text-[#1E1B3A] dark:text-white">
                منطقة المعداد الحر المباشر
              </div>
              <div className="text-[11px] text-[#6E6A94] dark:text-[#B3AED6]">
                انقر واسحب الخرزات بحرية، أو اضغط زر التصفير المجاور للبدء من جديد
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={resetAll}
            className="clay-btn-amber flex items-center gap-2 px-5 py-2.5 text-xs sm:text-sm font-black shadow-lg hover:scale-105 active:scale-95 transition-all !rounded-2xl"
            title="تصفير جميع خرزات المعداد وإعادة القيمة للصفر (اختصار لوحة المفاتيح: C أو Esc)"
          >
            <RotateCcw className="w-4 h-4 text-slate-950" />
            <span>تصفير المعداد (مسح الكل) 🔄</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 px-2 text-[11px] sm:text-xs font-bold text-[#6E6A94] dark:text-[#B3AED6]">
          <span>💡 اسحب الخرزات ثلاثية الأبعاد بإصبعك أو بالماوس للأعلى والأسفل بسلاسة (أو انقر عليها)</span>
          <span>🟡 النقطة الذهبية المرجعية تقع على عمود المئات</span>
        </div>
        <InteractiveSorobanBoard
          rods={rods}
          onSetRodUpper={setRodUpper}
          onSetRodLowers={setRodLowers}
          getPlaceName={getPlaceName}
          onReset={resetAll}
          variant="full"
        />
      </div>

      {/* Instructions & Orientation Guide */}
      <div className="clay-card p-6 sm:p-8 space-y-4">
        <h3 className="font-black text-base sm:text-lg text-[#1E1B3A] dark:text-white flex items-center gap-2">
          <HelpCircle className="w-5 h-5 text-amber-500" />
          <span>ترتيب المنازل على العداد السوروبان:</span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 text-xs sm:text-sm text-[#4F4A75] dark:text-[#D5D0F2]">
          <div className="clay-card-sm p-4 bg-[#E6FBF7]/80 dark:bg-[#143736] space-y-1.5">
            <h4 className="font-black text-emerald-900 dark:text-emerald-300">عمود الآحاد (أقصى اليمين):</h4>
            <p className="leading-relaxed">
              يبدأ الترقيم الطبيعي من العمود الواقع في أقصى اليمين (الآحاد)، وتتدرج المنازل يساراً (عشرات، مئات، آلاف...) تماماً كما نكتب ونقرأ الأعداد.
            </p>
          </div>

          <div className="clay-card-sm p-4 bg-[#FFF6E5]/90 dark:bg-[#3A2812] space-y-1.5">
            <h4 className="font-black text-amber-900 dark:text-amber-300">الخرزة العلوية (قيمة 5):</h4>
            <p className="leading-relaxed">
              تكون غير مفعلة في الأعلى (0). وتُحسب (+5) عند إنزالها باتجاه العارضة الفاصلة في الوسط.
            </p>
          </div>

          <div className="clay-card-sm p-4 bg-[#ECF6FF]/90 dark:bg-[#142D4A] space-y-1.5">
            <h4 className="font-black text-sky-900 dark:text-sky-300">الخرزات السفلية (قيمة 1 لكل خرزة):</h4>
            <p className="leading-relaxed">
              تكون غير مفعلة في الأسفل. وتُحسب عند رفعها لأعلى باتجاه العارضة الفاصلة.
            </p>
          </div>
        </div>
      </div>
        </>
      )}
    </div>
  );
}
