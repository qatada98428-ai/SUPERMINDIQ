"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import {
  Play,
  RotateCcw,
  CheckCircle2,
  XCircle,
  Lightbulb,
  Star,
  Trophy,
  Sparkles,
  LogOut,
  ArrowLeft,
  ArrowRight,
} from "lucide-react";
import {
  buildCognitiveChallengeSession,
  type StudentChallengeItem,
} from "@/lib/challenge-l1/session-engine";
import type { ChallengeOptionId } from "@/lib/challenge-l1/types";
import { VisualSceneRenderer } from "@/components/challenge-l1/visuals/VisualSceneRenderer";
import { useApp } from "@/context/AppContext";
import { triggerClayCelebration } from "@/lib/celebrations";

const TOTAL_QUESTIONS = 10;
const AUTO_ADVANCE_CORRECT_MS = 1150;
const AUTO_ADVANCE_WRONG_MS = 2300;

type GamePhase = "idle" | "playing" | "finished";

export interface CognitiveGamePlayerProps {
  onPhaseChange?: (phase: GamePhase) => void;
}

const OPTION_BADGE_COLORS = [
  "bg-brand-100 text-brand-700 dark:bg-brand-900/60 dark:text-brand-200",
  "bg-sky-100 text-sky-700 dark:bg-sky-900/60 dark:text-sky-200",
  "bg-amber-100 text-amber-800 dark:bg-amber-900/60 dark:text-amber-200",
  "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/60 dark:text-emerald-200",
  "bg-rose-100 text-rose-700 dark:bg-rose-900/60 dark:text-rose-200",
];

export function CognitiveGamePlayer({
  onPhaseChange,
}: CognitiveGamePlayerProps) {
  const { language, playFx } = useApp();
  const isEn = language === "en";
  const NextArrow = isEn ? ArrowRight : ArrowLeft;

  const [phase, setPhase] = useState<GamePhase>("idle");
  const [questions, setQuestions] = useState<StudentChallengeItem[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [selectedOption, setSelectedOption] =
    useState<ChallengeOptionId | null>(null);
  const [showHint, setShowHint] = useState(false);

  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearAdvanceTimer = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  useEffect(() => {
    onPhaseChange?.(phase);
  }, [phase, onPhaseChange]);

  useEffect(() => {
    return () => clearAdvanceTimer();
  }, [clearAdvanceTimer]);

  const startNewChallenge = useCallback(() => {
    clearAdvanceTimer();
    playFx("pop");
    const round = buildCognitiveChallengeSession(TOTAL_QUESTIONS);
    setQuestions(round);
    setCurrentIndex(0);
    setCorrectCount(0);
    setSelectedOption(null);
    setShowHint(false);
    setPhase("playing");
  }, [clearAdvanceTimer, playFx]);

  const goToNextQuestion = useCallback(() => {
    clearAdvanceTimer();
    setSelectedOption(null);
    setShowHint(false);

    if (currentIndex + 1 >= questions.length) {
      setPhase("finished");
      return;
    }
    setCurrentIndex((prev) => prev + 1);
  }, [clearAdvanceTimer, currentIndex, questions.length]);

  const handleSelectOption = (optionId: ChallengeOptionId) => {
    if (selectedOption !== null) return;
    const current = questions[currentIndex];
    if (!current) return;

    setSelectedOption(optionId);
    const isCorrect = optionId === current.correctOptionId;

    if (isCorrect) {
      setCorrectCount((prev) => prev + 1);
      playFx("correct");
    } else {
      playFx("wrong");
    }

    clearAdvanceTimer();
    const delay = isCorrect
      ? AUTO_ADVANCE_CORRECT_MS
      : AUTO_ADVANCE_WRONG_MS;
    timerRef.current = setTimeout(() => {
      goToNextQuestion();
    }, delay);
  };

  useEffect(() => {
    if (phase === "finished" && questions.length > 0) {
      const ratio = correctCount / questions.length;
      if (ratio >= 0.6) {
        triggerClayCelebration();
      }
    }
  }, [phase, correctCount, questions.length]);

  const handleExit = () => {
    clearAdvanceTimer();
    playFx("click");
    setPhase("idle");
    setSelectedOption(null);
    setShowHint(false);
  };

  // ═══════════════════════════════════════════════════════════════
  // 1. IDLE START STAGE — Clean, inviting single-action launch card
  // ═══════════════════════════════════════════════════════════════
  if (phase === "idle") {
    return (
      <section className="clay-card p-6 sm:p-9 bg-gradient-to-br from-[#FAF8FF] via-white to-[#EFEAFF] dark:from-[#231D4B] dark:via-[#1B183A] dark:to-[#271F56] border-2 border-[#DAD0FF] dark:border-[#443A88]">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-3 text-center md:text-start max-w-xl">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-brand-100/90 dark:bg-brand-900/60 text-brand-800 dark:text-brand-200 text-xs font-black">
              <Sparkles className="w-3.5 h-3.5" />
              <span>
                {isEn
                  ? `${TOTAL_QUESTIONS} Visual Challenges • Auto-Adaptive`
                  : `${TOTAL_QUESTIONS} أسئلة بصرية متجددة • تدرّج تلقائي`}
              </span>
            </div>

            <h2 className="text-2xl sm:text-3xl font-black text-[#1E1B3A] dark:text-white leading-tight">
              {isEn
                ? "Ready for a Fun Brain Challenge?"
                : "جاهز لتحدي ذكاء ممتع وسريع؟"}
            </h2>

            <p className="text-sm sm:text-base text-[#554E82] dark:text-[#CFC9F5] leading-relaxed">
              {isEn
                ? "Fresh visual puzzles every round with instant feedback and smooth progression — just press Start and play!"
                : "أسئلة بصرية متجددة في كل جولة مع تصحيح فوري وتدرّج تلقائي في الصعوبة — اضغط ابدأ وانطلق مباشرة!"}
            </p>
          </div>

          <button
            type="button"
            onClick={startNewChallenge}
            className="clay-btn-purple px-8 py-4 sm:px-10 sm:py-5 text-base sm:text-lg font-black inline-flex items-center gap-3 shadow-xl hover:scale-[1.03] active:scale-[0.98] transition-transform shrink-0 !rounded-[22px]"
          >
            <Play className="w-5 h-5 fill-current" />
            <span>{isEn ? "Start Challenge" : "ابدأ التحدي"}</span>
          </button>
        </div>
      </section>
    );
  }

  // ═══════════════════════════════════════════════════════════════
  // 2. FINISHED RESULTS STAGE — Celebratory score & instant replay
  // ═══════════════════════════════════════════════════════════════
  if (phase === "finished") {
    const total = questions.length || TOTAL_QUESTIONS;
    const accuracy = Math.round((correctCount / total) * 100);
    const earnedStars = accuracy >= 85 ? 3 : accuracy >= 60 ? 2 : 1;

    const headlineAr =
      accuracy >= 85
        ? "أداء خارق ومميز جداً!"
        : accuracy >= 60
          ? "أحسنت! نتيجة رائعة وتقدم جميل"
          : "محاولة رائعة! كل جولة تقوّي ذكاءك أكثر";

    const headlineEn =
      accuracy >= 85
        ? "Superstar Performance!"
        : accuracy >= 60
          ? "Great Job! Awesome Progress"
          : "Nice Try! Every Round Makes You Sharper";

    return (
      <section className="clay-card p-7 sm:p-10 max-w-2xl mx-auto text-center bg-gradient-to-br from-[#FAF8FF] via-white to-[#FFF7E6] dark:from-[#231D4B] dark:via-[#1B183A] dark:to-[#292038] border-2 border-[#DAD0FF] dark:border-[#443A88] space-y-6">
        {/* Trophy + Earned Stars */}
        <div className="space-y-3">
          <div className="w-20 h-20 mx-auto rounded-[26px] bg-gradient-to-br from-amber-400 to-orange-500 text-white flex items-center justify-center shadow-lg">
            <Trophy className="w-10 h-10" />
          </div>

          <div
            className="flex items-center justify-center gap-2"
            aria-label={`${earnedStars} / 3`}
          >
            {[1, 2, 3].map((starIdx) => (
              <Star
                key={starIdx}
                className={`w-8 h-8 transition-transform ${
                  starIdx <= earnedStars
                    ? "text-amber-400 fill-amber-400 scale-110 drop-shadow-sm"
                    : "text-slate-300 dark:text-slate-600"
                }`}
              />
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <h2 className="text-2xl sm:text-3xl font-black text-[#1E1B3A] dark:text-white">
            {isEn ? headlineEn : headlineAr}
          </h2>
          <p className="text-sm text-[#554E82] dark:text-[#CFC9F5]">
            {isEn
              ? `You answered ${correctCount} out of ${total} questions correctly.`
              : `أجبت إجابة صحيحة عن ${correctCount} من أصل ${total} أسئلة.`}
          </p>
        </div>

        {/* Clean Score Pills */}
        <div className="grid grid-cols-2 gap-3 max-w-sm mx-auto">
          <div className="rounded-2xl bg-white/90 dark:bg-white/10 border border-emerald-200 dark:border-emerald-700/40 p-4">
            <div className="text-2xl sm:text-3xl font-black text-emerald-600 dark:text-emerald-300">
              {correctCount} / {total}
            </div>
            <div className="text-xs font-bold text-[#625B8C] dark:text-[#C4BEF0] mt-1">
              {isEn ? "Correct Answers" : "الإجابات الصحيحة"}
            </div>
          </div>

          <div className="rounded-2xl bg-white/90 dark:bg-white/10 border border-brand-200 dark:border-brand-700/40 p-4">
            <div className="text-2xl sm:text-3xl font-black text-brand-600 dark:text-brand-300">
              {accuracy}%
            </div>
            <div className="text-xs font-bold text-[#625B8C] dark:text-[#C4BEF0] mt-1">
              {isEn ? "Score" : "نسبة الإتقان"}
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={startNewChallenge}
            className="clay-btn-purple px-7 py-3.5 text-sm sm:text-base font-black inline-flex items-center gap-2 !rounded-2xl"
          >
            <RotateCcw className="w-4 h-4" />
            <span>{isEn ? "Play Again" : "إعادة المحاولة بأسئلة جديدة"}</span>
          </button>

          <button
            type="button"
            onClick={handleExit}
            className="clay-pill px-5 py-3.5 text-xs sm:text-sm font-black text-[#4B4476] dark:text-[#DCD6FA] hover:text-brand-600"
          >
            {isEn ? "Back" : "العودة"}
          </button>
        </div>
      </section>
    );
  }

  // ═══════════════════════════════════════════════════════════════
  // 3. ACTIVE GAME STAGE — 1 question, visual, 5 big options, auto-next
  // ═══════════════════════════════════════════════════════════════
  const current = questions[currentIndex];
  if (!current) return null;

  const progressPct = Math.round(
    ((currentIndex + (selectedOption ? 1 : 0)) / questions.length) * 100
  );
  const isAnswered = selectedOption !== null;
  const isCorrectChoice = selectedOption === current.correctOptionId;

  return (
    <section className="max-w-3xl mx-auto space-y-4">
      {/* Minimal Clean Game HUD */}
      <div className="clay-card-sm px-4 py-3 sm:px-5 sm:py-3.5 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 flex-1 min-w-0">
          <span className="text-xs sm:text-sm font-black text-[#1E1B3A] dark:text-white whitespace-nowrap">
            {isEn
              ? `Question ${currentIndex + 1} / ${questions.length}`
              : `السؤال ${currentIndex + 1} من ${questions.length}`}
          </span>

          <div className="flex-1 h-3 rounded-full bg-brand-100 dark:bg-white/10 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-brand-500 to-purple-500 transition-all duration-300"
              style={{ width: `${Math.max(8, progressPct)}%` }}
            />
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-100 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-200 text-xs font-black">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>{correctCount}</span>
          </span>

          <button
            type="button"
            onClick={handleExit}
            title={isEn ? "Exit Challenge" : "إنهاء التحدي"}
            className="clay-pill px-3 py-1.5 text-xs font-black text-[#5B5486] dark:text-[#CFC9F5] hover:text-rose-600 inline-flex items-center gap-1"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">
              {isEn ? "Exit" : "إنهاء"}
            </span>
          </button>
        </div>
      </div>

      {/* Main Question Card */}
      <div className="clay-card p-5 sm:p-7 space-y-5 bg-white/95 dark:bg-[#1C183A]/95 border-2 border-[#E4DDFB] dark:border-[#393170]">
        {/* Question Prompt */}
        <div className="flex items-start justify-between gap-3">
          <h2 className="text-lg sm:text-2xl font-black text-[#1E1B3A] dark:text-white leading-snug">
            {isEn ? current.promptEn : current.promptAr}
          </h2>

          {!isAnswered && !showHint && (
            <button
              type="button"
              onClick={() => {
                playFx("click");
                setShowHint(true);
              }}
              className="shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-100/90 hover:bg-amber-200/80 dark:bg-amber-950/60 text-amber-900 dark:text-amber-200 text-xs font-black transition-colors"
            >
              <Lightbulb className="w-3.5 h-3.5" />
              <span>{isEn ? "Hint" : "تلميح"}</span>
            </button>
          )}
        </div>

        {/* Gentle Optional Hint */}
        {showHint && !isAnswered && (
          <div className="rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-700/50 px-4 py-2.5 flex items-center gap-2.5 text-xs sm:text-sm font-bold text-amber-900 dark:text-amber-100">
            <Lightbulb className="w-4 h-4 text-amber-500 shrink-0" />
            <span>{isEn ? current.hintEn : current.hintAr}</span>
          </div>
        )}

        {/* Dynamic SVG Visual Diagram */}
        <div className="rounded-[24px] bg-[#F8F6FF] dark:bg-[#14112C] border border-[#E7E1FC] dark:border-[#2F285C] p-3 sm:p-4 flex items-center justify-center">
          <div className="w-full max-w-xl">
            <VisualSceneRenderer
              visual={current.visual}
              lang={isEn ? "en" : "ar"}
            />
          </div>
        </div>

        {/* 5 Clean Playful Option Buttons */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 sm:gap-3">
          {current.options.map((opt, idx) => {
            const isSelected = selectedOption === opt.id;
            const isRightOption = opt.id === current.correctOptionId;

            let cardStyle =
              "bg-white dark:bg-[#241F48] border-[#DFD8FA] dark:border-[#3D3575] text-[#1E1B3A] dark:text-white hover:border-brand-500 hover:-translate-y-0.5 hover:shadow-md";

            if (isAnswered) {
              if (isRightOption) {
                cardStyle =
                  "bg-emerald-50 dark:bg-emerald-950/70 border-emerald-500 text-emerald-900 dark:text-emerald-100 ring-2 ring-emerald-400/50 scale-[1.02]";
              } else if (isSelected) {
                cardStyle =
                  "bg-rose-50 dark:bg-rose-950/70 border-rose-500 text-rose-900 dark:text-rose-100";
              } else {
                cardStyle =
                  "bg-slate-50/70 dark:bg-white/5 border-slate-200/70 dark:border-white/10 text-slate-400 dark:text-slate-500 opacity-65";
              }
            }

            return (
              <button
                key={opt.id}
                type="button"
                disabled={isAnswered}
                onClick={() => handleSelectOption(opt.id)}
                className={`relative rounded-2xl border-2 p-3 sm:p-3.5 transition-all duration-200 flex flex-col items-center justify-center gap-1.5 text-center min-h-[72px] ${cardStyle}`}
              >
                <span
                  className={`w-6 h-6 rounded-lg text-[11px] font-black inline-flex items-center justify-center ${
                    isAnswered && isRightOption
                      ? "bg-emerald-500 text-white"
                      : isAnswered && isSelected
                        ? "bg-rose-500 text-white"
                        : OPTION_BADGE_COLORS[idx % OPTION_BADGE_COLORS.length]
                  }`}
                >
                  {opt.id}
                </span>

                <span className="text-base sm:text-lg font-black leading-tight">
                  {isEn ? opt.labelEn : opt.labelAr}
                </span>
              </button>
            );
          })}
        </div>

        {/* Immediate Feedback Strip + Quick Next Trigger */}
        {isAnswered && (
          <div
            className={`rounded-2xl px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 border ${
              isCorrectChoice
                ? "bg-emerald-50 dark:bg-emerald-950/50 border-emerald-300 dark:border-emerald-700/60 text-emerald-900 dark:text-emerald-100"
                : "bg-rose-50 dark:bg-rose-950/50 border-rose-300 dark:border-rose-700/60 text-rose-900 dark:text-rose-100"
            }`}
          >
            <div className="flex items-start sm:items-center gap-2.5">
              {isCorrectChoice ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-300 shrink-0 mt-0.5 sm:mt-0" />
              ) : (
                <XCircle className="w-5 h-5 text-rose-600 dark:text-rose-300 shrink-0 mt-0.5 sm:mt-0" />
              )}
              <div className="text-xs sm:text-sm font-extrabold leading-snug">
                {isCorrectChoice
                  ? isEn
                    ? "Awesome! Correct answer!"
                    : "أحسنت! إجابة صحيحة!"
                  : isEn
                    ? current.summaryEn
                    : current.summaryAr}
              </div>
            </div>

            <button
              type="button"
              onClick={goToNextQuestion}
              className="self-end sm:self-auto px-3.5 py-1.5 rounded-xl bg-white/90 dark:bg-white/15 text-xs font-black inline-flex items-center gap-1.5 shadow-sm hover:scale-[1.02] transition-transform shrink-0"
            >
              <span>
                {currentIndex + 1 >= questions.length
                  ? isEn
                    ? "See Result"
                    : "عرض النتيجة"
                  : isEn
                    ? "Next"
                    : "التالي"}
              </span>
              <NextArrow className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
