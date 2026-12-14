"use client";

import React, { useState, useEffect, useCallback, useMemo } from "react";
import {
  Play,
  Timer,
  Infinity as InfinityIcon,
  RotateCcw,
  CheckCircle2,
  XCircle,
  MinusCircle,
  Lightbulb,
  BookOpen,
  Star,
  Trophy,
  Sparkles,
  LogOut,
  ArrowLeft,
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Clock,
  Lock,
  Flag,
  Send,
} from "lucide-react";
import {
  COGNITIVE_LEVELS,
  buildCognitiveChallengeSessionAsync,
  type CognitiveLevelConfig,
  type StudentChallengeItem,
} from "@/lib/challenge-l1/session-engine";
import type { ChallengeOptionId } from "@/lib/challenge-l1/types";
import { VisualSceneRenderer } from "@/components/challenge-l1/visuals/VisualSceneRenderer";
import { useApp } from "@/context/AppContext";
import { triggerClayCelebration } from "@/lib/celebrations";
import { recordCompletedTrainingSession } from "@/lib/rating-trigger";

type ScreenStage = "levels" | "mode" | "playing" | "finished";
type TrainingMode = "free" | "timed";
type ReviewFilter = "all" | "correct" | "wrong" | "skipped";

export interface CognitiveGamePlayerProps {
  onFocusedChange?: (focused: boolean) => void;
}

const OPTION_BADGE_COLORS = [
  "bg-brand-100 text-brand-700 dark:bg-brand-900/60 dark:text-brand-200",
  "bg-sky-100 text-sky-700 dark:bg-sky-900/60 dark:text-sky-200",
  "bg-amber-100 text-amber-800 dark:bg-amber-900/60 dark:text-amber-200",
  "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/60 dark:text-emerald-200",
  "bg-rose-100 text-rose-700 dark:bg-rose-900/60 dark:text-rose-200",
];

function formatTime(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function CognitiveGamePlayer({
  onFocusedChange,
}: CognitiveGamePlayerProps) {
  const { language, playFx } = useApp();
  const isEn = language === "en";
  const NextArrow = isEn ? ArrowRight : ArrowLeft;
  const PrevArrow = isEn ? ArrowLeft : ArrowRight;

  const [stage, setStage] = useState<ScreenStage>("levels");
  const [selectedLevel, setSelectedLevel] = useState<CognitiveLevelConfig>(
    COGNITIVE_LEVELS[0]
  );
  const [mode, setMode] = useState<TrainingMode>("free");
  const [questions, setQuestions] = useState<StudentChallengeItem[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, ChallengeOptionId>>({});
  const [showHint, setShowHint] = useState(false);
  const [showExplanation, setShowExplanation] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(45 * 60);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [reviewFilter, setReviewFilter] = useState<ReviewFilter>("all");
  const [expandedReview, setExpandedReview] = useState<Record<number, boolean>>(
    {}
  );
  const [isLoadingSession, setIsLoadingSession] = useState(false);

  useEffect(() => {
    onFocusedChange?.(stage === "playing" || stage === "finished");
  }, [stage, onFocusedChange]);

  const finishSession = useCallback(() => {
    recordCompletedTrainingSession();
    setStage("finished");
  }, []);

  // Timer tick during active gameplay
  useEffect(() => {
    if (stage !== "playing") return;

    const id = setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
      if (mode === "timed") {
        setSecondsLeft((prev) => {
          if (prev <= 1) {
            clearInterval(id);
            recordCompletedTrainingSession();
            setStage("finished");
            return 0;
          }
          return prev - 1;
        });
      }
    }, 1000);

    return () => clearInterval(id);
  }, [stage, mode]);

  const startTraining = useCallback(
    async (chosenMode: TrainingMode, level: CognitiveLevelConfig) => {
      if (isLoadingSession) return;
      playFx("pop");
      setIsLoadingSession(true);
      try {
        const generated = await buildCognitiveChallengeSessionAsync(
          level.questionCount,
          level.id
        );
        setMode(chosenMode);
        setSelectedLevel(level);
        setQuestions(generated);
        setCurrentIndex(0);
        setAnswers({});
        setShowHint(false);
        setShowExplanation(false);
        setSecondsLeft(level.durationMinutes * 60);
        setElapsedSeconds(0);
        setReviewFilter("all");
        setExpandedReview({});
        setStage("playing");
      } finally {
        setIsLoadingSession(false);
      }
    },
    [playFx, isLoadingSession]
  );

  // Results calculation
  const summary = useMemo(() => {
    let earnedPoints = 0;
    let totalPoints = 0;
    let correct = 0;
    let wrong = 0;
    let skipped = 0;

    questions.forEach((q, idx) => {
      totalPoints += q.points;
      const ans = answers[idx];
      if (!ans) {
        skipped++;
      } else if (ans === q.correctOptionId) {
        correct++;
        earnedPoints += q.points;
      } else {
        wrong++;
      }
    });

    const successRate =
      totalPoints > 0 ? Math.round((earnedPoints / totalPoints) * 100) : 0;

    return {
      earnedPoints,
      totalPoints,
      correct,
      wrong,
      skipped,
      successRate,
    };
  }, [questions, answers]);

  useEffect(() => {
    if (stage === "finished" && summary.successRate >= 50) {
      triggerClayCelebration();
    }
  }, [stage, summary.successRate]);

  const handleSelectOption = (optId: ChallengeOptionId) => {
    const q = questions[currentIndex];
    if (!q) return;

    // In free practice, lock answer once chosen so score & feedback stay clear
    if (mode === "free" && answers[currentIndex]) return;

    setAnswers((prev) => ({ ...prev, [currentIndex]: optId }));

    if (mode === "free") {
      if (optId === q.correctOptionId) {
        playFx("correct");
      } else {
        playFx("wrong");
      }
    } else {
      playFx("click");
    }
  };

  const goToQuestion = (idx: number) => {
    if (idx < 0 || idx >= questions.length) return;
    playFx("click");
    setCurrentIndex(idx);
    setShowHint(false);
    setShowExplanation(false);
  };

  // ═══════════════════════════════════════════════════════════════
  // STAGE 1: 4 GRADE LEVELS SELECTOR
  // ═══════════════════════════════════════════════════════════════
  if (stage === "levels") {
    return (
      <section className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 px-1">
          <div>
            <h2 className="text-xl sm:text-2xl font-black text-[#1E1B3A] dark:text-white">
              {isEn ? "Choose Your Grade Level" : "اختر مستواك الدراسي"}
            </h2>
            <p className="text-xs sm:text-sm text-[#554E82] dark:text-[#CFC9F5] mt-1">
              {isEn
                ? "Kangaroo-inspired visual reasoning journeys calibrated for each age group."
                : "برنامج تدريبي ممتع ومتدرج مستوحى من مسابقة الكانجارو العالمية للرياضيات."}
            </p>
          </div>
          <span className="clay-pill px-3.5 py-1.5 text-xs font-black text-brand-700 dark:text-brand-200 self-start sm:self-auto">
            {isEn ? "6 Progressive Levels" : "6 مستويات دراسية"}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
          {COGNITIVE_LEVELS.map((lvl) => (
            <div
              key={lvl.id}
              className={`rounded-[28px] border-2 p-5 sm:p-6 bg-gradient-to-br ${lvl.accentGradient} shadow-sm flex flex-col justify-between gap-5 transition-all ${
                lvl.ready
                  ? "hover:-translate-y-1 hover:shadow-xl"
                  : "opacity-85"
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="inline-flex items-center gap-2">
                    <span className="w-8 h-8 rounded-xl bg-brand-600 text-white font-black text-sm flex items-center justify-center shadow-sm">
                      {lvl.id}
                    </span>
                    <span className="text-base sm:text-lg font-black text-[#1E1B3A] dark:text-white">
                      {isEn ? lvl.titleEn : lvl.titleAr}
                    </span>
                  </div>

                  <span
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-black ${lvl.badgeStyle}`}
                  >
                    {lvl.ready ? (
                      <>
                        <Sparkles className="w-3 h-3" />
                        <span>{isEn ? "Ready Now" : "متاح للتدريب الآن"}</span>
                      </>
                    ) : (
                      <>
                        <Lock className="w-3 h-3" />
                        <span>{isEn ? "Coming Soon" : "قريباً • قيد الإعداد"}</span>
                      </>
                    )}
                  </span>
                </div>

                <h3 className="text-xl sm:text-2xl font-black text-[#1E1B3A] dark:text-white">
                  {isEn ? lvl.gradesEn : lvl.gradesAr}
                </h3>

                {/* Official Training Specs Strip */}
                <div className="grid grid-cols-3 gap-2 pt-1">
                  <div className="rounded-2xl bg-white/85 dark:bg-white/10 border border-black/5 dark:border-white/10 p-2.5 text-center">
                    <div className="text-base sm:text-lg font-black text-brand-700 dark:text-brand-200">
                      {lvl.questionCount}
                    </div>
                    <div className="text-[11px] font-bold text-[#625B8C] dark:text-[#C5BFF0]">
                      {isEn ? "Questions" : "سؤالاً"}
                    </div>
                  </div>
                  <div className="rounded-2xl bg-white/85 dark:bg-white/10 border border-black/5 dark:border-white/10 p-2.5 text-center">
                    <div className="text-base sm:text-lg font-black text-amber-600 dark:text-amber-300">
                      {lvl.durationMinutes}
                    </div>
                    <div className="text-[11px] font-bold text-[#625B8C] dark:text-[#C5BFF0]">
                      {isEn ? "Minutes" : "دقيقة"}
                    </div>
                  </div>
                  <div className="rounded-2xl bg-white/85 dark:bg-white/10 border border-black/5 dark:border-white/10 p-2.5 text-center">
                    <div className="text-base sm:text-lg font-black text-emerald-600 dark:text-emerald-300">
                      {lvl.totalPoints}
                    </div>
                    <div className="text-[11px] font-bold text-[#625B8C] dark:text-[#C5BFF0]">
                      {isEn ? "Points" : "نقطة"}
                    </div>
                  </div>
                </div>
              </div>

              {lvl.ready ? (
                <button
                  type="button"
                  onClick={() => {
                    playFx("pop");
                    setSelectedLevel(lvl);
                    setStage("mode");
                  }}
                  className="clay-btn-purple w-full py-3.5 px-5 text-sm sm:text-base font-black inline-flex items-center justify-between !rounded-2xl"
                >
                  <span className="inline-flex items-center gap-2">
                    <Play className="w-4 h-4 fill-current" />
                    <span>
                      {isEn
                        ? `Enter ${lvl.titleEn}`
                        : `دخول ${lvl.titleAr}`}
                    </span>
                  </span>
                  <NextArrow className="w-4 h-4" />
                </button>
              ) : (
                <div className="w-full py-3 px-4 rounded-2xl bg-white/70 dark:bg-white/5 border border-dashed border-slate-300 dark:border-white/15 text-center text-xs font-extrabold text-[#6E6899] dark:text-[#B4AEDB]">
                  {isEn
                    ? `${lvl.perTierCount} Easy • ${lvl.perTierCount} Medium • ${lvl.perTierCount} Hard — Launching Soon`
                    : `توزيع معتمد (${lvl.perTierCount} سهل • ${lvl.perTierCount} متوسط • ${lvl.perTierCount} صعب) — قريباً`}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>
    );
  }

  // ═══════════════════════════════════════════════════════════════
  // STAGE 2: CHOOSE TRAINING MODE (FREE PRACTICE vs TIMED CHALLENGE)
  // ═══════════════════════════════════════════════════════════════
  if (stage === "mode") {
    return (
      <section className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <button
            type="button"
            onClick={() => {
              playFx("click");
              setStage("levels");
            }}
            className="clay-pill px-4 py-2 text-xs font-black text-brand-700 dark:text-brand-200 inline-flex items-center gap-1.5"
          >
            <PrevArrow className="w-3.5 h-3.5" />
            <span>{isEn ? "Change Level" : "تغيير المستوى"}</span>
          </button>

          <span className="clay-pill px-3.5 py-1.5 text-xs font-black text-[#1E1B3A] dark:text-white">
            {isEn
              ? `${selectedLevel.titleEn} • ${selectedLevel.gradesEn}`
              : `${selectedLevel.titleAr} • ${selectedLevel.gradesAr}`}
          </span>
        </div>

        <div className="text-center space-y-2">
          <h2 className="text-2xl sm:text-3xl font-black text-[#1E1B3A] dark:text-white">
            {isEn ? "How Would You Like to Train?" : "اختر طريقة التدريب"}
          </h2>
          <p className="text-xs sm:text-sm text-[#554E82] dark:text-[#CFC9F5]">
            {isEn
              ? `${selectedLevel.questionCount} diverse visual questions (${selectedLevel.perTierCount}×3 pts + ${selectedLevel.perTierCount}×4 pts + ${selectedLevel.perTierCount}×5 pts = ${selectedLevel.totalPoints} pts)`
              : `${selectedLevel.questionCount} سؤالاً بصرياً متنوعاً (${selectedLevel.perTierCount} سهل × 3 نقاط • ${selectedLevel.perTierCount} متوسط × 4 نقاط • ${selectedLevel.perTierCount} صعب × 5 نقاط = ${selectedLevel.totalPoints} نقطة)`}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Free Practice Card */}
          <button
            type="button"
            disabled={isLoadingSession}
            onClick={() => startTraining("free", selectedLevel)}
            className="group text-start rounded-[28px] border-2 border-emerald-300/80 dark:border-emerald-700/50 bg-gradient-to-br from-[#F0FDF9] via-white to-[#DFFAF1] dark:from-[#122D2B] dark:via-[#191B36] dark:to-[#102725] p-6 sm:p-7 flex flex-col justify-between gap-6 shadow-md hover:-translate-y-1.5 hover:shadow-xl transition-all disabled:opacity-70"
          >
            <div className="space-y-3.5">
              <div className="w-14 h-14 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shadow-lg">
                <InfinityIcon className="w-7 h-7" />
              </div>

              <div className="space-y-1.5">
                <h3 className="text-xl sm:text-2xl font-black text-[#1E1B3A] dark:text-white">
                  {isEn ? "Free Practice" : "التدريب الحر"}
                </h3>
                <p className="text-xs sm:text-sm text-[#4A5A6A] dark:text-[#CBE3DF] leading-relaxed">
                  {isEn
                    ? "Solve at your own calm pace with no timer, instant answer feedback, helpful hints, and step-by-step explanations."
                    : "حل الأسئلة بهدوء دون وقت محدد، مع معرفة صحة إجابتك فوراً وتلميحات ذكية وإمكانية مشاهدة شرح الحل خطوة بخطوة."}
                </p>
              </div>
            </div>

            <div className="clay-btn-mint w-full py-3.5 px-5 text-sm font-black inline-flex items-center justify-between !rounded-2xl">
              <span>{isEn ? "Start Free Practice" : "ابدأ التدريب الحر"}</span>
              <NextArrow className="w-4 h-4" />
            </div>
          </button>

          {/* Timed Challenge Card */}
          <button
            type="button"
            disabled={isLoadingSession}
            onClick={() => startTraining("timed", selectedLevel)}
            className="group text-start rounded-[28px] border-2 border-amber-300/80 dark:border-amber-700/50 bg-gradient-to-br from-[#FFFBF0] via-white to-[#FFF0D1] dark:from-[#2C2117] dark:via-[#1B183A] dark:to-[#281E1A] p-6 sm:p-7 flex flex-col justify-between gap-6 shadow-md hover:-translate-y-1.5 hover:shadow-xl transition-all disabled:opacity-70"
          >
            <div className="space-y-3.5">
              <div className="w-14 h-14 rounded-2xl bg-amber-500 text-white flex items-center justify-center shadow-lg">
                <Timer className="w-7 h-7" />
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-xl sm:text-2xl font-black text-[#1E1B3A] dark:text-white">
                    {isEn ? "Timed Challenge" : "تحدي الوقت"}
                  </h3>
                  <span className="px-3 py-1 rounded-full bg-amber-100 dark:bg-amber-950/70 text-amber-900 dark:text-amber-200 text-xs font-black">
                    {selectedLevel.durationMinutes}{" "}
                    {isEn ? "min" : "دقيقة"}
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-[#5C4E42] dark:text-[#E5D5C3] leading-relaxed">
                  {isEn
                    ? `Authentic Kangaroo timed atmosphere! Skip and return to any question freely, then get your full score out of ${selectedLevel.totalPoints} and complete solution review.`
                    : `أجواء مسابقة حقيقية بوقت محدد! يمكنك تخطي أي سؤال والعودة إليه، ثم عرض نتيجتك من ${selectedLevel.totalPoints} نقطة ومراجعة جميع الحلول بعد التسليم.`}
                </p>
              </div>
            </div>

            <div className="clay-btn-amber w-full py-3.5 px-5 text-sm font-black inline-flex items-center justify-between !rounded-2xl">
              <span>{isEn ? "Start Timed Challenge" : "ابدأ تحدي الوقت"}</span>
              <NextArrow className="w-4 h-4" />
            </div>
          </button>
        </div>
      </section>
    );
  }

  // ═══════════════════════════════════════════════════════════════
  // STAGE 4: CELEBRATORY RESULTS + FULL QUESTION & SOLUTION REVIEW
  // ═══════════════════════════════════════════════════════════════
  if (stage === "finished") {
    const earnedStars =
      summary.successRate >= 80 ? 3 : summary.successRate >= 50 ? 2 : 1;

    const headlineAr =
      summary.successRate >= 85
        ? "أداء مذهل وعقل خارق بحق!"
        : summary.successRate >= 60
          ? "أحسنت! نتيجة رائعة وتقدم واضح!"
          : "محاولة رائعة! مراجعة الحلول ستجعل الجولة القادمة أقوى!";

    const headlineEn =
      summary.successRate >= 85
        ? "Extraordinary Super Mind Performance!"
        : summary.successRate >= 60
          ? "Awesome Work! Strong Reasoning!"
          : "Great Effort! Reviewing the Solutions Will Boost Your Score!";

    const filteredReview = questions
      .map((q, idx) => {
        const chosen = answers[idx];
        const status: "correct" | "wrong" | "skipped" = !chosen
          ? "skipped"
          : chosen === q.correctOptionId
            ? "correct"
            : "wrong";
        return { q, idx, chosen, status };
      })
      .filter((item) =>
        reviewFilter === "all" ? true : item.status === reviewFilter
      );

    return (
      <section className="max-w-4xl mx-auto space-y-6">
        {/* Main Trophy & Score Card */}
        <div className="clay-card p-6 sm:p-9 text-center bg-gradient-to-br from-[#FAF8FF] via-white to-[#FFF7E6] dark:from-[#231D4B] dark:via-[#1B183A] dark:to-[#292038] border-2 border-[#DAD0FF] dark:border-[#443A88] space-y-6">
          <div className="space-y-3">
            <div className="w-20 h-20 mx-auto rounded-[26px] bg-gradient-to-br from-amber-400 to-orange-500 text-white flex items-center justify-center shadow-lg">
              <Trophy className="w-10 h-10" />
            </div>
            <div className="flex items-center justify-center gap-2">
              {[1, 2, 3].map((s) => (
                <Star
                  key={s}
                  className={`w-8 h-8 ${
                    s <= earnedStars
                      ? "text-amber-400 fill-amber-400 drop-shadow-sm"
                      : "text-slate-300 dark:text-slate-600"
                  }`}
                />
              ))}
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-[#1E1B3A] dark:text-white">
              {isEn ? headlineEn : headlineAr}
            </h2>
          </div>

          {/* 5 Key Metrics Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            <div className="col-span-2 sm:col-span-1 rounded-2xl bg-brand-600 text-white p-3.5 shadow-md">
              <div className="text-2xl font-black">
                {summary.earnedPoints} / {summary.totalPoints}
              </div>
              <div className="text-[11px] font-bold text-white/90 mt-0.5">
                {isEn ? "Final Score" : "الدرجة النهائية"}
              </div>
            </div>

            <div className="rounded-2xl bg-white/90 dark:bg-white/10 border border-emerald-200 dark:border-emerald-700/40 p-3.5">
              <div className="text-2xl font-black text-emerald-600 dark:text-emerald-300">
                {summary.correct}
              </div>
              <div className="text-[11px] font-bold text-[#625B8C] dark:text-[#C5BFF0] mt-0.5">
                {isEn ? "Correct" : "صحيحة"}
              </div>
            </div>

            <div className="rounded-2xl bg-white/90 dark:bg-white/10 border border-rose-200 dark:border-rose-700/40 p-3.5">
              <div className="text-2xl font-black text-rose-600 dark:text-rose-300">
                {summary.wrong}
              </div>
              <div className="text-[11px] font-bold text-[#625B8C] dark:text-[#C5BFF0] mt-0.5">
                {isEn ? "Wrong" : "خاطئة"}
              </div>
            </div>

            <div className="rounded-2xl bg-white/90 dark:bg-white/10 border border-slate-200 dark:border-white/15 p-3.5">
              <div className="text-2xl font-black text-slate-600 dark:text-slate-300">
                {summary.skipped}
              </div>
              <div className="text-[11px] font-bold text-[#625B8C] dark:text-[#C5BFF0] mt-0.5">
                {isEn ? "Skipped" : "متروكة"}
              </div>
            </div>

            <div className="col-span-2 sm:col-span-1 rounded-2xl bg-white/90 dark:bg-white/10 border border-amber-200 dark:border-amber-700/40 p-3.5">
              <div className="text-xl font-black text-amber-600 dark:text-amber-300">
                {summary.successRate}% • {formatTime(elapsedSeconds)}
              </div>
              <div className="text-[11px] font-bold text-[#625B8C] dark:text-[#C5BFF0] mt-0.5">
                {isEn ? "Accuracy & Time" : "نسبة النجاح والوقت"}
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => startTraining(mode, selectedLevel)}
              className="clay-btn-purple px-7 py-3.5 text-sm font-black inline-flex items-center gap-2 !rounded-2xl"
            >
              <RotateCcw className="w-4 h-4" />
              <span>
                {isEn
                  ? "New Training (Fresh Questions)"
                  : "بدء تدريب جديد بأسئلة مختلفة"}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                playFx("click");
                setStage("mode");
              }}
              className="clay-pill px-5 py-3.5 text-xs sm:text-sm font-black text-[#4B4476] dark:text-[#DCD6FA]"
            >
              {isEn ? "Switch Mode" : "تغيير النمط"}
            </button>

            <button
              type="button"
              onClick={() => {
                playFx("click");
                setStage("levels");
              }}
              className="clay-pill px-5 py-3.5 text-xs sm:text-sm font-black text-[#4B4476] dark:text-[#DCD6FA]"
            >
              {isEn ? "Levels" : "المستويات"}
            </button>
          </div>
        </div>

        {/* Full Question & Explanation Review Section */}
        <div className="clay-card p-5 sm:p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-brand-600 dark:text-brand-300" />
              <h3 className="text-lg sm:text-xl font-black text-[#1E1B3A] dark:text-white">
                {isEn
                  ? "Review Questions & Solutions"
                  : "مراجعة الأسئلة وشرح الحلول"}
              </h3>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: "all", ar: `الكل (${questions.length})`, en: `All (${questions.length})` },
                  { id: "correct", ar: `الصحيحة (${summary.correct})`, en: `Correct (${summary.correct})` },
                  { id: "wrong", ar: `الخاطئة (${summary.wrong})`, en: `Wrong (${summary.wrong})` },
                  { id: "skipped", ar: `المتروكة (${summary.skipped})`, en: `Skipped (${summary.skipped})` },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setReviewFilter(tab.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-black transition-all ${
                    reviewFilter === tab.id
                      ? "bg-brand-600 text-white shadow-sm"
                      : "clay-pill text-[#554E82] dark:text-[#CFC9F5]"
                  }`}
                >
                  {isEn ? tab.en : tab.ar}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            {filteredReview.map(({ q, idx, chosen, status }) => {
              const isOpen = !!expandedReview[idx];
              const correctOpt = q.options.find(
                (o) => o.id === q.correctOptionId
              );
              const chosenOpt = chosen
                ? q.options.find((o) => o.id === chosen)
                : null;

              return (
                <div
                  key={q.uid}
                  className="rounded-2xl border border-[#E4DDFB] dark:border-[#393170] bg-white/90 dark:bg-[#1E1A40] overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() =>
                      setExpandedReview((prev) => ({
                        ...prev,
                        [idx]: !prev[idx],
                      }))
                    }
                    className="w-full p-4 flex items-center justify-between gap-3 text-start hover:bg-brand-50/40 dark:hover:bg-white/5 transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      {status === "correct" ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
                      ) : status === "wrong" ? (
                        <XCircle className="w-5 h-5 text-rose-500 shrink-0" />
                      ) : (
                        <MinusCircle className="w-5 h-5 text-slate-400 shrink-0" />
                      )}

                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-xs font-black text-brand-700 dark:text-brand-300">
                            {isEn ? `Question ${idx + 1}` : `السؤال ${idx + 1}`}
                          </span>
                          <span className="px-2 py-0.5 rounded-md bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-200 text-[10px] font-black">
                            {q.points} {isEn ? "pts" : "نقاط"}
                          </span>
                        </div>
                        <p className="text-xs sm:text-sm font-bold text-[#1E1B3A] dark:text-white truncate mt-0.5">
                          {isEn ? q.promptEn : q.promptAr}
                        </p>
                      </div>
                    </div>

                    {isOpen ? (
                      <ChevronUp className="w-4 h-4 text-[#6E6899] shrink-0" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-[#6E6899] shrink-0" />
                    )}
                  </button>

                  {isOpen && (
                    <div className="px-4 pb-4 pt-2 border-t border-[#ECE7FC] dark:border-white/10 space-y-3">
                      <p className="text-sm font-extrabold text-[#1E1B3A] dark:text-white leading-relaxed">
                        {isEn ? q.promptEn : q.promptAr}
                      </p>

                      <div className="rounded-2xl bg-[#F8F6FF] dark:bg-[#14112C] p-3 flex justify-center">
                        <div className="w-full max-w-md">
                          <VisualSceneRenderer
                            visual={q.visual}
                            lang={isEn ? "en" : "ar"}
                          />
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 text-xs font-black">
                        <span className="px-3 py-1.5 rounded-xl bg-emerald-100 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-200 inline-flex items-center gap-2">
                          <span>
                            {isEn ? "Correct Answer:" : "الإجابة الصحيحة:"}{" "}
                            {correctOpt
                              ? correctOpt.visual
                                ? correctOpt.id
                                : isEn
                                  ? correctOpt.labelEn || correctOpt.labelAr
                                  : correctOpt.labelAr
                              : q.correctOptionId}
                          </span>
                        </span>

                        {chosenOpt && status === "wrong" && (
                          <span className="px-3 py-1.5 rounded-xl bg-rose-100 dark:bg-rose-950/70 text-rose-800 dark:text-rose-200 inline-flex items-center gap-2">
                            <span>
                              {isEn ? "Your Answer:" : "إجابتك:"}{" "}
                              {chosenOpt.visual
                                ? chosenOpt.id
                                : isEn
                                  ? chosenOpt.labelEn || chosenOpt.labelAr
                                  : chosenOpt.labelAr}
                            </span>
                          </span>
                        )}
                      </div>

                      {correctOpt?.visual && (
                        <div className="flex flex-wrap items-center gap-3">
                          <div className="rounded-xl border-2 border-emerald-400 bg-emerald-50/70 dark:bg-emerald-950/40 p-2 flex flex-col items-center gap-1 min-w-[110px]">
                            <span className="text-[10px] font-black text-emerald-700 dark:text-emerald-300">
                              {isEn ? `Correct (${correctOpt.id})` : `الصحيح (${correctOpt.id})`}
                            </span>
                            <VisualSceneRenderer
                              visual={correctOpt.visual}
                              lang={isEn ? "en" : "ar"}
                              className="!p-1 !bg-transparent !border-0 !shadow-none !rounded-none"
                            />
                          </div>

                          {chosenOpt?.visual && status === "wrong" && (
                            <div className="rounded-xl border-2 border-rose-400 bg-rose-50/70 dark:bg-rose-950/40 p-2 flex flex-col items-center gap-1 min-w-[110px]">
                              <span className="text-[10px] font-black text-rose-700 dark:text-rose-300">
                                {isEn ? `Yours (${chosenOpt.id})` : `إجابتك (${chosenOpt.id})`}
                              </span>
                              <VisualSceneRenderer
                                visual={chosenOpt.visual}
                                lang={isEn ? "en" : "ar"}
                                className="!p-1 !bg-transparent !border-0 !shadow-none !rounded-none"
                              />
                            </div>
                          )}
                        </div>
                      )}

                      <div className="rounded-xl bg-brand-50/70 dark:bg-white/5 p-3.5 space-y-1.5">
                        <div className="text-xs font-black text-brand-700 dark:text-brand-200">
                          {isEn ? "Explanation:" : "شرح الحل:"}
                        </div>
                        <p className="text-xs sm:text-sm font-bold text-[#1E1B3A] dark:text-white">
                          {isEn ? q.summaryEn : q.summaryAr}
                        </p>
                        <ul className="list-disc list-inside space-y-1 text-xs text-[#554E82] dark:text-[#CFC9F5]">
                          {(isEn ? q.stepsEn : q.stepsAr).map((st, sIdx) => (
                            <li key={sIdx}>{st}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    );
  }

  // ═══════════════════════════════════════════════════════════════
  // STAGE 3: ACTIVE GAMEPLAY STAGE (FREE PRACTICE OR TIMED CHALLENGE)
  // ═══════════════════════════════════════════════════════════════
  const current = questions[currentIndex];
  if (!current) return null;

  const chosen = answers[currentIndex];
  const isFreeAnswered = mode === "free" && !!chosen;
  const isCorrectChoice = chosen === current.correctOptionId;
  const answeredCount = Object.keys(answers).length;
  const progressPct = Math.round(((currentIndex + 1) / questions.length) * 100);
  const isLowTime = mode === "timed" && secondsLeft <= 300;

  return (
    <section className="max-w-3xl mx-auto space-y-4">
      {/* Compact Game HUD */}
      <div className="clay-card-sm px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 flex-1 min-w-[200px]">
          <span className="text-xs sm:text-sm font-black text-[#1E1B3A] dark:text-white whitespace-nowrap">
            {isEn
              ? `Q ${currentIndex + 1} / ${questions.length}`
              : `السؤال ${currentIndex + 1} من ${questions.length}`}
          </span>

          <div className="flex-1 h-2.5 rounded-full bg-brand-100 dark:bg-white/10 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-brand-500 to-purple-500 transition-all duration-300"
              style={{ width: `${Math.max(4, progressPct)}%` }}
            />
          </div>

          <span className="px-2.5 py-1 rounded-full bg-amber-100 dark:bg-amber-950/70 text-amber-900 dark:text-amber-200 text-[11px] font-black whitespace-nowrap">
            {current.points} {isEn ? "pts" : "نقاط"}
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {mode === "timed" ? (
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-black ${
                isLowTime
                  ? "bg-rose-100 text-rose-800 dark:bg-rose-950/70 dark:text-rose-200 animate-pulse"
                  : "bg-brand-100 text-brand-800 dark:bg-brand-900/60 dark:text-brand-200"
              }`}
            >
              <Clock className="w-3.5 h-3.5" />
              <span className="tabular-nums">{formatTime(secondsLeft)}</span>
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-100 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-200 text-xs font-black">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>{summary.correct}</span>
            </span>
          )}

          <button
            type="button"
            onClick={() => {
              playFx("pop");
              finishSession();
            }}
            className="clay-pill px-3 py-1.5 text-xs font-black text-rose-700 dark:text-rose-300 hover:bg-rose-50 inline-flex items-center gap-1.5"
          >
            {mode === "timed" ? (
              <>
                <Send className="w-3.5 h-3.5" />
                <span>{isEn ? "Submit" : "تسليم"}</span>
              </>
            ) : (
              <>
                <LogOut className="w-3.5 h-3.5" />
                <span>{isEn ? "Finish" : "إنهاء"}</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Timed Mode Question Navigator Strip (Skip & Return Freely!) */}
      {mode === "timed" && (
        <div className="clay-card-sm p-2.5 flex flex-wrap items-center justify-center gap-1.5">
          {questions.map((q, idx) => {
            const isCurrent = idx === currentIndex;
            const isDone = !!answers[idx];
            return (
              <button
                key={q.uid}
                type="button"
                onClick={() => goToQuestion(idx)}
                className={`w-8 h-8 rounded-xl text-xs font-black shrink-0 transition-all ${
                  isCurrent
                    ? "bg-amber-500 text-white ring-2 ring-amber-300 scale-105 shadow-sm"
                    : isDone
                      ? "bg-brand-600 text-white"
                      : "bg-white dark:bg-white/10 text-[#554E82] dark:text-[#CFC9F5] border border-[#E2DCFB] dark:border-white/15"
                }`}
              >
                {idx + 1}
              </button>
            );
          })}
        </div>
      )}

      {/* Main Question Card */}
      <div className="clay-card p-5 sm:p-7 space-y-5 bg-white/95 dark:bg-[#1C183A]/95 border-2 border-[#E4DDFB] dark:border-[#393170]">
        {/* Question Text + Optional Free-Practice Hint Button */}
        <div className="flex items-start justify-between gap-3">
          <h2 className="text-base sm:text-xl font-black text-[#1E1B3A] dark:text-white leading-relaxed">
            {isEn ? current.promptEn : current.promptAr}
          </h2>

          {mode === "free" && !isFreeAnswered && !showHint && (
            <button
              type="button"
              onClick={() => {
                playFx("click");
                setShowHint(true);
              }}
              className="shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-100/90 hover:bg-amber-200/80 dark:bg-amber-950/60 text-amber-900 dark:text-amber-200 text-xs font-black"
            >
              <Lightbulb className="w-3.5 h-3.5" />
              <span>{isEn ? "Hint" : "تلميح"}</span>
            </button>
          )}
        </div>

        {/* Gentle Hint Box (Free Practice only) */}
        {mode === "free" && showHint && !isFreeAnswered && (
          <div className="rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-700/50 px-4 py-2.5 flex items-center gap-2.5 text-xs sm:text-sm font-bold text-amber-900 dark:text-amber-100">
            <Lightbulb className="w-4 h-4 text-amber-500 shrink-0" />
            <span>{isEn ? current.hintEn : current.hintAr}</span>
          </div>
        )}

        {/* Dynamic SVG Visual Scene */}
        <div className="rounded-[24px] bg-[#F8F6FF] dark:bg-[#14112C] border border-[#E7E1FC] dark:border-[#2F285C] p-3 sm:p-4 flex items-center justify-center">
          <div className="w-full max-w-xl">
            <VisualSceneRenderer
              visual={current.visual}
              lang={isEn ? "en" : "ar"}
            />
          </div>
        </div>

        {/* 5 Playful Answer Option Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 sm:gap-3">
          {current.options.map((opt, idx) => {
            const isSelected = chosen === opt.id;
            const isRightOption = opt.id === current.correctOptionId;

            let cardStyle =
              "bg-white dark:bg-[#241F48] border-[#DFD8FA] dark:border-[#3D3575] text-[#1E1B3A] dark:text-white hover:border-brand-500 hover:-translate-y-0.5 hover:shadow-md";

            if (mode === "free" && isFreeAnswered) {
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
            } else if (mode === "timed" && isSelected) {
              cardStyle =
                "bg-brand-50 dark:bg-brand-900/60 border-brand-600 text-brand-900 dark:text-white ring-2 ring-brand-400/50 scale-[1.02]";
            }

            return (
              <button
                key={opt.id}
                type="button"
                disabled={isFreeAnswered}
                onClick={() => handleSelectOption(opt.id)}
                className={`relative rounded-2xl border-2 p-3 transition-all duration-200 flex flex-col items-center justify-center gap-1.5 text-center min-h-[72px] ${cardStyle}`}
              >
                <span
                  className={`w-6 h-6 rounded-lg text-[11px] font-black inline-flex items-center justify-center ${
                    isFreeAnswered && isRightOption
                      ? "bg-emerald-500 text-white"
                      : isFreeAnswered && isSelected
                        ? "bg-rose-500 text-white"
                        : mode === "timed" && isSelected
                          ? "bg-brand-600 text-white"
                          : OPTION_BADGE_COLORS[idx % OPTION_BADGE_COLORS.length]
                  }`}
                >
                  {opt.id}
                </span>

                {opt.visual ? (
                  <>
                    <div className="w-full flex items-center justify-center py-0.5">
                      <VisualSceneRenderer
                        visual={opt.visual}
                        lang={isEn ? "en" : "ar"}
                        className="!p-1 !bg-transparent !border-0 !shadow-none !rounded-none"
                      />
                    </div>
                    <span className="sr-only">
                      {isEn ? opt.labelEn || opt.labelAr : opt.labelAr}
                    </span>
                  </>
                ) : (
                  <span className="text-sm sm:text-base font-black leading-tight">
                    {isEn ? opt.labelEn || opt.labelAr : opt.labelAr}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Free Practice Feedback + Toggleable Step-by-Step Explanation */}
        {mode === "free" && isFreeAnswered && (
          <div className="space-y-3">
            <div
              className={`rounded-2xl px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 border ${
                isCorrectChoice
                  ? "bg-emerald-50 dark:bg-emerald-950/50 border-emerald-300 dark:border-emerald-700/60 text-emerald-900 dark:text-emerald-100"
                  : "bg-rose-50 dark:bg-rose-950/50 border-rose-300 dark:border-rose-700/60 text-rose-900 dark:text-rose-100"
              }`}
            >
              <div className="flex items-center gap-2.5 text-sm font-black">
                {isCorrectChoice ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-300 shrink-0" />
                ) : (
                  <XCircle className="w-5 h-5 text-rose-600 dark:text-rose-300 shrink-0" />
                )}
                <span>
                  {isCorrectChoice
                    ? isEn
                      ? `Brilliant! +${current.points} points!`
                      : `أحسنت! إجابة صحيحة (+${current.points} نقاط)`
                    : isEn
                      ? "Not quite — check the solution to learn the trick!"
                      : "إجابة غير صحيحة — شاهد شرح الحل لتعرف الفكرة!"}
                </span>
              </div>

              <div className="flex items-center gap-2 self-end sm:self-auto">
                <button
                  type="button"
                  onClick={() => {
                    playFx("click");
                    setShowExplanation((prev) => !prev);
                  }}
                  className="px-3.5 py-2 rounded-xl bg-white/90 dark:bg-white/15 text-xs font-black inline-flex items-center gap-1.5 shadow-sm"
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>
                    {showExplanation
                      ? isEn
                        ? "Hide Solution"
                        : "إخفاء الشرح"
                      : isEn
                        ? "Show Solution"
                        : "شرح الحل"}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    currentIndex + 1 >= questions.length
                      ? finishSession()
                      : goToQuestion(currentIndex + 1)
                  }
                  className="clay-btn-purple px-4 py-2 text-xs font-black inline-flex items-center gap-1.5 !rounded-xl"
                >
                  <span>
                    {currentIndex + 1 >= questions.length
                      ? isEn
                        ? "See Result"
                        : "عرض النتيجة"
                      : isEn
                        ? "Next Question"
                        : "السؤال التالي"}
                  </span>
                  <NextArrow className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {showExplanation && (
              <div className="rounded-2xl bg-brand-50/80 dark:bg-white/5 border border-brand-200/80 dark:border-white/10 p-4 space-y-2">
                <p className="text-xs sm:text-sm font-black text-[#1E1B3A] dark:text-white">
                  {isEn ? current.summaryEn : current.summaryAr}
                </p>
                <ul className="list-disc list-inside space-y-1 text-xs text-[#554E82] dark:text-[#CFC9F5]">
                  {(isEn ? current.stepsEn : current.stepsAr).map((st, idx) => (
                    <li key={idx}>{st}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}

        {/* Timed Challenge Navigation Footer (Previous / Skip / Next / Submit) */}
        {mode === "timed" && (
          <div className="pt-2 border-t border-[#ECE7FC] dark:border-white/10 flex flex-wrap items-center justify-between gap-2.5">
            <button
              type="button"
              disabled={currentIndex === 0}
              onClick={() => goToQuestion(currentIndex - 1)}
              className="clay-pill px-4 py-2.5 text-xs font-black text-[#4B4476] dark:text-[#DCD6FA] inline-flex items-center gap-1.5 disabled:opacity-40"
            >
              <PrevArrow className="w-3.5 h-3.5" />
              <span>{isEn ? "Previous" : "السابق"}</span>
            </button>

            <span className="text-xs font-bold text-[#6E6899] dark:text-[#B4AEDB]">
              {isEn
                ? `Answered ${answeredCount} of ${questions.length}`
                : `أجبت عن ${answeredCount} من ${questions.length}`}
            </span>

            <div className="flex items-center gap-2">
              {currentIndex + 1 < questions.length ? (
                <button
                  type="button"
                  onClick={() => goToQuestion(currentIndex + 1)}
                  className={
                    chosen
                      ? "clay-btn-purple px-5 py-2.5 text-xs font-black inline-flex items-center gap-1.5 !rounded-xl"
                      : "clay-pill px-4 py-2.5 text-xs font-black text-amber-800 dark:text-amber-200 inline-flex items-center gap-1.5"
                  }
                >
                  {!chosen && <Flag className="w-3.5 h-3.5" />}
                  <span>
                    {chosen
                      ? isEn
                        ? "Next"
                        : "التالي"
                      : isEn
                        ? "Skip for Now"
                        : "تخطي والعودة لاحقاً"}
                  </span>
                  <NextArrow className="w-3.5 h-3.5" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    playFx("pop");
                    finishSession();
                  }}
                  className="clay-btn-amber px-5 py-2.5 text-xs font-black inline-flex items-center gap-1.5 !rounded-xl"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>
                    {isEn ? "Submit Challenge" : "تسليم التحدي وعرض النتيجة"}
                  </span>
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
