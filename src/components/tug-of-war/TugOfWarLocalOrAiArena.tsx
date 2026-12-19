"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Clock,
  CheckCircle2,
  XCircle,
  Send,
  Delete,
  Loader2,
  EyeOff,
  Users,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import {
  calculateDuelScore,
  DUEL_DIFFICULTY_LABELS,
  DuelAnswerRecord,
  DuelMatchPublicState,
  DuelProblemServer,
  DuelSettings,
  generateMatchProblems,
  generateSingleDuelProblem,
} from "@/lib/duel-engine";
import {
  CharacterAnimState,
  DUEL_AI_PROFILES,
  DuelAiDifficulty,
  simulateAiAnswer,
} from "@/lib/duel-characters";
import { computeTugRopeSnapshot } from "@/lib/tug-of-war-engine";
import { recordRealTrainingSession } from "@/lib/platform-store";
import DuelResultsView from "@/components/duel/DuelResultsView";
import TugOfWarStage, { TugPullFx } from "./TugOfWarStage";

interface TugOfWarLocalOrAiArenaProps {
  mode: "vs_ai" | "same_screen";
  settings: DuelSettings;
  userId: string;
  userName: string;
  userLevel: string;
  team1Name: string;
  team2Name: string;
  aiDifficulty: DuelAiDifficulty;
  onExit: () => void;
}

const ARABIC_OPTION_LETTERS = ["أ", "ب", "ج", "د", "هـ"];

function normalizeNum(raw: string): string {
  return raw
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
    .replace(/[^0-9-]/g, "");
}

export default function TugOfWarLocalOrAiArena({
  mode,
  settings,
  userId,
  userName,
  userLevel,
  team1Name,
  team2Name,
  aiDifficulty,
  onExit,
}: TugOfWarLocalOrAiArenaProps) {
  const { playFx } = useApp();
  const [soundEnabled, setSoundEnabled] = useState(true);
  const playSound = useCallback(
    (fx: Parameters<typeof playFx>[0]) => {
      if (soundEnabled) playFx(fx);
    },
    [soundEnabled, playFx]
  );

  const team1Id = userId || "tug-team-1";
  const team2Id = mode === "vs_ai" ? "tug-ai-team" : "tug-team-2";
  const teamSize = settings.teamSize ?? 3;
  const pullStrength = settings.pullStrength ?? 18;
  const tieRule = settings.tieRule ?? "speed_advantage";
  const aiProfile = DUEL_AI_PROFILES[aiDifficulty];

  const [seed] = useState(() => `tug_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`);
  const [problems, setProblems] = useState<DuelProblemServer[]>(() =>
    generateMatchProblems(settings, seed)
  );
  const [currentIdx, setCurrentIdx] = useState(0);
  const [isTiebreaker, setIsTiebreaker] = useState(false);
  const [status, setStatus] = useState<"playing" | "round_pause" | "completed">("playing");
  const [roundStartedAt, setRoundStartedAt] = useState<number>(() => Date.now() + 250);
  const [nowTick, setNowTick] = useState<number>(() => Date.now());

  const [answers, setAnswers] = useState<DuelAnswerRecord[]>([]);
  const [t1Input, setT1Input] = useState("");
  const [t2Input, setT2Input] = useState("");
  const [t1Rec, setT1Rec] = useState<DuelAnswerRecord | null>(null);
  const [t2Rec, setT2Rec] = useState<DuelAnswerRecord | null>(null);
  const [pullFx, setPullFx] = useState<TugPullFx | null>(null);
  const [winnerSide, setWinnerSide] = useState<1 | 2 | null>(null);

  const lastFlashedIdxRef = useRef(-1);
  const resolvedIdxRef = useRef(-1);
  const aiTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const recordedRef = useRef(false);
  const t1InputRef = useRef<HTMLInputElement | null>(null);

  const currentProblem = problems[currentIdx] || null;

  // Compute live rope position & streaks deterministically
  const ropeSnap = useMemo(
    () =>
      computeTugRopeSnapshot({
        answers,
        team1Id,
        team2Id,
        pullStrength,
        tieRule,
      }),
    [answers, team1Id, team2Id, pullStrength, tieRule]
  );

  const team1Score = useMemo(
    () => answers.filter((a) => a.userId === team1Id).reduce((s, a) => s + a.totalPoints, 0),
    [answers, team1Id]
  );
  const team2Score = useMemo(
    () => answers.filter((a) => a.userId === team2Id).reduce((s, a) => s + a.totalPoints, 0),
    [answers, team2Id]
  );

  // 40ms smooth ticker
  useEffect(() => {
    if (status !== "playing") return;
    const id = setInterval(() => setNowTick(Date.now()), 40);
    return () => clearInterval(id);
  }, [status]);

  // Timeline
  const timeline = useMemo(() => {
    if (!currentProblem || status !== "playing") return null;
    const elapsedMs = nowTick - roundStartedAt;
    const prepMs = settings.prepSeconds * 1000;
    const intervalMs = currentProblem.speedSeconds * 1000;
    const seqMs = currentProblem.terms.length * intervalMs;
    const answerTimeoutMs = settings.answerTimeoutSeconds * 1000;

    if (elapsedMs < prepMs) {
      return {
        phase: "prep" as const,
        countdown: Math.max(1, Math.ceil((prepMs - Math.max(0, elapsedMs)) / 1000)),
        answerElapsedMs: 0,
        answerRemainingMs: answerTimeoutMs,
        answerTimeoutMs,
      };
    }
    if (elapsedMs < prepMs + seqMs) {
      const seqElapsed = elapsedMs - prepMs;
      const termIndex = Math.min(currentProblem.terms.length - 1, Math.floor(seqElapsed / intervalMs));
      const ratio = (seqElapsed % intervalMs) / intervalMs;
      return {
        phase: "flashing" as const,
        termIndex,
        totalTerms: currentProblem.terms.length,
        term: currentProblem.terms[termIndex],
        isVisible: ratio < settings.flashVisibleRatio,
        answerElapsedMs: 0,
        answerRemainingMs: answerTimeoutMs,
        answerTimeoutMs,
      };
    }
    const answerElapsedMs = elapsedMs - (prepMs + seqMs);
    const answerRemainingMs = Math.max(0, answerTimeoutMs - answerElapsedMs);
    return {
      phase: "answering" as const,
      answerElapsedMs,
      answerRemainingMs,
      answerTimeoutMs,
    };
  }, [currentProblem, status, nowTick, roundStartedAt, settings]);

  // Flash cue sound
  useEffect(() => {
    if (timeline?.phase === "flashing" && timeline.isVisible) {
      if (lastFlashedIdxRef.current !== timeline.termIndex) {
        lastFlashedIdxRef.current = timeline.termIndex;
        playSound("click");
      }
    }
  }, [timeline, playSound]);

  // Schedule AI answer in VS AI mode
  useEffect(() => {
    if (mode !== "vs_ai" || status !== "playing" || timeline?.phase !== "answering" || !currentProblem) {
      return;
    }
    if (!t1Rec) t1InputRef.current?.focus();

    if (!t2Rec && !aiTimerRef.current) {
      const sim = simulateAiAnswer({
        difficulty: aiDifficulty,
        correctAnswer: currentProblem.correctAnswer,
        choices: currentProblem.choices,
        answerTimeoutSeconds: settings.answerTimeoutSeconds,
        allowNegatives: settings.allowNegatives,
      });
      aiTimerRef.current = setTimeout(() => {
        const isCorrect = sim.answer === currentProblem.correctAnswer;
        const scored = calculateDuelScore({
          isCorrect,
          responseTimeMs: sim.responseTimeMs,
          answerTimeoutSeconds: settings.answerTimeoutSeconds,
          difficulty: settings.difficulty,
        });
        setT2Rec({
          userId: team2Id,
          roundNumber: currentProblem.roundNumber,
          problemIndex: currentProblem.problemIndex,
          submittedAnswer: sim.answer,
          isCorrect,
          responseTimeMs: sim.responseTimeMs,
          basePoints: scored.basePoints,
          speedBonus: scored.speedBonus,
          totalPoints: scored.totalPoints,
          createdAt: new Date().toISOString(),
        });
      }, sim.responseTimeMs);
    }

    return () => {
      if (aiTimerRef.current && (t2Rec || status !== "playing")) {
        clearTimeout(aiTimerRef.current);
        aiTimerRef.current = null;
      }
    };
  }, [mode, status, timeline?.phase, currentProblem, t1Rec, t2Rec, aiDifficulty, settings, team2Id]);

  useEffect(() => {
    return () => {
      if (aiTimerRef.current) clearTimeout(aiTimerRef.current);
    };
  }, []);

  const finalizeProblem = useCallback(
    (r1: DuelAnswerRecord, r2: DuelAnswerRecord) => {
      if (resolvedIdxRef.current === currentIdx) return;
      resolvedIdxRef.current = currentIdx;
      if (aiTimerRef.current) {
        clearTimeout(aiTimerRef.current);
        aiTimerRef.current = null;
      }

      const f1 = { ...r1 };
      const f2 = { ...r2 };
      if (f1.isCorrect && f2.isCorrect) {
        if (f1.responseTimeMs < f2.responseTimeMs) {
          f1.speedBonus += 25;
          f1.totalPoints += 25;
        } else if (f2.responseTimeMs < f1.responseTimeMs) {
          f2.speedBonus += 25;
          f2.totalPoints += 25;
        }
      }

      const nextAnswers = [...answers, f1, f2];
      const nextSnap = computeTugRopeSnapshot({
        answers: nextAnswers,
        team1Id,
        team2Id,
        pullStrength,
        tieRule,
      });

      setAnswers(nextAnswers);
      setT1Rec(f1);
      setT2Rec(f2);
      setStatus("round_pause");

      if (nextSnap.lastEvent && (nextSnap.lastEvent.winnerSide === 1 || nextSnap.lastEvent.winnerSide === 2)) {
        setPullFx({
          id: Date.now(),
          side: nextSnap.lastEvent.winnerSide,
          isPowerPull: nextSnap.lastEvent.isPowerPull,
          delta: nextSnap.lastEvent.delta,
        });
        playSound(nextSnap.lastEvent.isPowerPull ? "fanfare" : "correct");
      } else {
        playSound(f1.isCorrect || f2.isCorrect ? "correct" : "wrong");
      }

      setTimeout(() => {
        setPullFx(null);

        // Did either team reach the Win Zone (±100)?
        if (Math.abs(nextSnap.ropePosition) >= 100) {
          const win: 1 | 2 = nextSnap.ropePosition >= 100 ? 1 : 2;
          setWinnerSide(win);
          setStatus("completed");
          playSound("fanfare");
          return;
        }

        // Tiebreaker resolution
        if (isTiebreaker) {
          if (nextSnap.ropePosition !== 0) {
            setWinnerSide(nextSnap.ropePosition > 0 ? 1 : 2);
            setStatus("completed");
            playSound("fanfare");
            return;
          }
          const nextTbRound = (currentProblem?.roundNumber || settings.roundsCount) + 1;
          setProblems((prev) => [
            ...prev,
            generateSingleDuelProblem(settings, seed, nextTbRound, 1, true),
          ]);
          setCurrentIdx((i) => i + 1);
          setT1Input("");
          setT2Input("");
          setT1Rec(null);
          setT2Rec(null);
          lastFlashedIdxRef.current = -1;
          setRoundStartedAt(Date.now() + 200);
          setStatus("playing");
          return;
        }

        // More problems left?
        if (currentIdx + 1 < problems.length) {
          setCurrentIdx((i) => i + 1);
          setT1Input("");
          setT2Input("");
          setT1Rec(null);
          setT2Rec(null);
          lastFlashedIdxRef.current = -1;
          setRoundStartedAt(Date.now() + 200);
          setStatus("playing");
          return;
        }

        // End of problems -> decide by rope position (or tiebreaker if 0)
        if (nextSnap.ropePosition === 0) {
          const tbRound = settings.roundsCount + 1;
          setProblems((prev) => [
            ...prev,
            generateSingleDuelProblem(settings, seed, tbRound, 1, true),
          ]);
          setIsTiebreaker(true);
          setCurrentIdx((i) => i + 1);
          setT1Input("");
          setT2Input("");
          setT1Rec(null);
          setT2Rec(null);
          lastFlashedIdxRef.current = -1;
          setRoundStartedAt(Date.now() + 200);
          setStatus("playing");
          return;
        }

        setWinnerSide(nextSnap.ropePosition > 0 ? 1 : 2);
        setStatus("completed");
        playSound("fanfare");
      }, 2100);
    },
    [
      currentIdx,
      answers,
      team1Id,
      team2Id,
      pullStrength,
      tieRule,
      playSound,
      isTiebreaker,
      currentProblem?.roundNumber,
      settings,
      seed,
      problems.length,
    ]
  );

  useEffect(() => {
    if (status === "playing" && t1Rec && t2Rec) {
      finalizeProblem(t1Rec, t2Rec);
    }
  }, [status, t1Rec, t2Rec, finalizeProblem]);

  // Timeout check
  useEffect(() => {
    if (status !== "playing" || !timeline || timeline.phase !== "answering" || !currentProblem) return;
    if (timeline.answerRemainingMs <= 0) {
      const timeoutMs = settings.answerTimeoutSeconds * 1000;
      const makeTimeout = (uid: string): DuelAnswerRecord => ({
        userId: uid,
        roundNumber: currentProblem.roundNumber,
        problemIndex: currentProblem.problemIndex,
        submittedAnswer: null,
        isCorrect: false,
        responseTimeMs: timeoutMs,
        basePoints: 0,
        speedBonus: 0,
        totalPoints: 0,
        createdAt: new Date().toISOString(),
      });
      finalizeProblem(t1Rec || makeTimeout(team1Id), t2Rec || makeTimeout(team2Id));
    }
  }, [status, timeline, currentProblem, t1Rec, t2Rec, settings.answerTimeoutSeconds, team1Id, team2Id, finalizeProblem]);

  // Record finished match to student's platform history
  useEffect(() => {
    if (status !== "completed" || recordedRef.current) return;
    recordedRef.current = true;
    const myAns = answers.filter((a) => a.userId === team1Id);
    const total = myAns.length;
    const correct = myAns.filter((a) => a.isCorrect).length;
    const durationSeconds = Math.max(
      1,
      Math.round(myAns.reduce((s, a) => s + a.responseTimeMs, 0) / 1000)
    );
    void recordRealTrainingSession({
      userId: team1Id,
      userName,
      type: "flash-anzan",
      title: `مسابقة شد الحبل — SUPER MIND TUG OF WAR (${DUEL_DIFFICULTY_LABELS[settings.difficulty]})`,
      level: userLevel,
      totalQuestions: total,
      correctAnswers: correct,
      wrongAnswers: total - correct,
      durationSeconds,
    });
  }, [status, answers, team1Id, userName, userLevel, settings.difficulty]);

  const submitForTeam = (which: 1 | 2, val: number) => {
    if (status !== "playing" || !timeline || timeline.phase !== "answering" || !currentProblem) return;
    if (which === 1 && t1Rec) return;
    if (which === 2 && t2Rec) return;
    const isCorrect = val === currentProblem.correctAnswer;
    const scored = calculateDuelScore({
      isCorrect,
      responseTimeMs: timeline.answerElapsedMs,
      answerTimeoutSeconds: settings.answerTimeoutSeconds,
      difficulty: settings.difficulty,
    });
    playSound("click");
    const rec: DuelAnswerRecord = {
      userId: which === 1 ? team1Id : team2Id,
      roundNumber: currentProblem.roundNumber,
      problemIndex: currentProblem.problemIndex,
      submittedAnswer: val,
      isCorrect,
      responseTimeMs: Math.round(timeline.answerElapsedMs),
      basePoints: scored.basePoints,
      speedBonus: scored.speedBonus,
      totalPoints: scored.totalPoints,
      createdAt: new Date().toISOString(),
    };
    if (which === 1) setT1Rec(rec);
    else setT2Rec(rec);
  };

  if (status === "completed") {
    const publicMatch: DuelMatchPublicState = {
      id: seed,
      roomCode: mode === "vs_ai" ? "TUG-AI" : "TUG-LOCAL",
      status: "completed",
      host: {
        id: team1Id,
        name: team1Name,
        level: `${teamSize} أعضاء`,
        ready: true,
        score: team1Score,
        roundsWon: winnerSide === 1 ? 1 : 0,
      },
      guest: {
        id: team2Id,
        name: mode === "vs_ai" ? `${team2Name} (AI • ${aiProfile.labelAr})` : team2Name,
        level: `${teamSize} أعضاء`,
        ready: true,
        score: team2Score,
        roundsWon: winnerSide === 2 ? 1 : 0,
      },
      settings,
      currentRound: currentProblem?.roundNumber || settings.roundsCount,
      currentProblem: currentProblem?.problemIndex || settings.problemsPerRound,
      roundStartedAt: null,
      isTiebreaker,
      winnerId: winnerSide === 1 ? team1Id : team2Id,
      problems,
      answers,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      serverNow: new Date().toISOString(),
    };

    return (
      <div className="py-6 sm:py-10 px-4 sm:px-6">
        <DuelResultsView
          match={publicMatch}
          currentUserId={team1Id}
          onNewDuel={onExit}
          onBackToLobby={onExit}
        />
      </div>
    );
  }

  const baseAnim: CharacterAnimState =
    timeline?.phase === "flashing"
      ? "thinking"
      : timeline?.phase === "prep"
      ? "ready"
      : "idle";

  const centerContent =
    status === "round_pause" && currentProblem ? (
      <div className="text-center space-y-1.5 w-full">
        <div className="text-xs font-black text-slate-500">الناتج الصحيح للمسألة</div>
        <div dir="ltr" className="text-4xl sm:text-5xl font-black font-mono text-emerald-600">
          {currentProblem.correctAnswer}
        </div>
        <div className="flex items-center justify-center gap-3 text-xs font-black">
          <span className={t1Rec?.isCorrect ? "text-emerald-600" : "text-rose-600"}>
            {team1Name}: {t1Rec?.isCorrect ? `+${t1Rec.totalPoints}` : "خطأ"}
          </span>
          <span className="text-slate-300">|</span>
          <span className={t2Rec?.isCorrect ? "text-cyan-600" : "text-rose-600"}>
            {team2Name}: {t2Rec?.isCorrect ? `+${t2Rec.totalPoints}` : "خطأ"}
          </span>
        </div>
      </div>
    ) : timeline?.phase === "prep" ? (
      <motion.div
        key={`tug-prep-${timeline.countdown}`}
        initial={{ scale: 0.6, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="text-center space-y-1"
      >
        <div className="text-xs font-black text-emerald-600">أمسكوا الحبل... استعدّوا!</div>
        <div className="text-6xl sm:text-7xl font-black font-mono text-slate-900 dark:text-white">
          {timeline.countdown}
        </div>
      </motion.div>
    ) : timeline?.phase === "flashing" ? (
      <div className="w-full flex flex-col items-center justify-center space-y-2">
        <div className="text-[11px] font-black text-slate-400">
          الرقم {timeline.termIndex + 1} من {timeline.totalTerms}
        </div>
        <div className="h-24 sm:h-28 flex items-center justify-center">
          <AnimatePresence mode="wait">
            {timeline.isVisible ? (
              <motion.div
                key={`tug-term-${timeline.termIndex}`}
                initial={{ scale: 0.85, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.08 }}
                dir="ltr"
                className={`text-6xl sm:text-7xl font-black font-mono tracking-tight ${
                  timeline.term.operator === "-"
                    ? "text-rose-600"
                    : timeline.term.operator === "×"
                    ? "text-amber-600"
                    : "text-slate-950 dark:text-white"
                }`}
              >
                {timeline.term.display}
              </motion.div>
            ) : (
              <div key="gap" className="w-14 h-2 rounded-full bg-slate-200 dark:bg-slate-700" />
            )}
          </AnimatePresence>
        </div>
        <div className="w-full max-w-xs h-2 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
          <div
            className="h-full bg-emerald-600 transition-all duration-150"
            style={{
              width: `${Math.round(((timeline.termIndex + 1) / timeline.totalTerms) * 100)}%`,
            }}
          />
        </div>
      </div>
    ) : timeline?.phase === "answering" && currentProblem ? (
      <div className="w-full space-y-2">
        <div className="flex items-center justify-between text-xs font-black">
          <span className="text-emerald-600 flex items-center gap-1">
            <Clock className="w-3.5 h-3.5 text-amber-500" />
            <span>الوقت المتبقي للسحب!</span>
          </span>
          <span
            className={`font-mono text-sm ${
              timeline.answerRemainingMs <= 4000 ? "text-rose-600 animate-pulse" : "text-emerald-600"
            }`}
          >
            {(timeline.answerRemainingMs / 1000).toFixed(1)}s
          </span>
        </div>
        <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
          <div
            className={`h-full transition-all duration-100 ${
              timeline.answerRemainingMs <= 4000 ? "bg-rose-500" : "bg-emerald-500"
            }`}
            style={{
              width: `${Math.round((timeline.answerRemainingMs / timeline.answerTimeoutMs) * 100)}%`,
            }}
          />
        </div>

        {/* In VS AI mode, show answer right inside center card! */}
        {mode === "vs_ai" ? (
          t1Rec ? (
            <div className="text-center py-1.5 space-y-1">
              <div className="flex items-center justify-center gap-1.5 font-black text-sm">
                {t1Rec.isCorrect ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                ) : (
                  <XCircle className="w-5 h-5 text-rose-500" />
                )}
                <span>
                  {t1Rec.isCorrect ? `سحب ممتاز! +${t1Rec.totalPoints} نقطة` : "إجابة خاطئة"}
                </span>
              </div>
              <div className="flex items-center justify-center gap-1.5 text-[11px] font-bold text-slate-500">
                <Loader2 className="w-3.5 h-3.5 animate-spin text-emerald-500" />
                <span>بانتظار فريق الذكاء الاصطناعي...</span>
              </div>
            </div>
          ) : settings.answerMode === "choices" && currentProblem.choices.length > 0 ? (
            <div className="grid grid-cols-2 gap-2 pt-1">
              {currentProblem.choices.map((val, cIdx) => (
                <button
                  key={`tug-ai-c-${cIdx}`}
                  type="button"
                  onClick={() => submitForTeam(1, val)}
                  className="py-2.5 px-3 rounded-xl bg-slate-50 dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-700 hover:border-emerald-500 active:scale-95 transition-all flex items-center justify-center gap-2"
                >
                  <span className="w-6 h-6 rounded-full bg-emerald-100 text-emerald-700 text-xs font-black flex items-center justify-center">
                    {ARABIC_OPTION_LETTERS[cIdx] || cIdx + 1}
                  </span>
                  <span dir="ltr" className="text-xl font-black font-mono">
                    {val}
                  </span>
                </button>
              ))}
            </div>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const trimmed = t1Input.trim();
                if (!trimmed || trimmed === "-") return;
                const num = Number(trimmed);
                if (Number.isFinite(num)) submitForTeam(1, num);
              }}
              className="space-y-1.5 pt-1"
            >
              <div className="flex gap-2">
                <input
                  ref={t1InputRef}
                  type="text"
                  inputMode="numeric"
                  dir="ltr"
                  placeholder="أدخل الناتج"
                  value={t1Input}
                  onChange={(e) => setT1Input(normalizeNum(e.target.value))}
                  className="flex-1 py-2 px-3 rounded-xl border-2 border-emerald-400 bg-slate-50 dark:bg-slate-800 text-center text-2xl font-black font-mono focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={!t1Input.trim() || t1Input.trim() === "-"}
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-sm flex items-center gap-1 disabled:opacity-50"
                >
                  <Send className="w-4 h-4" />
                  <span>اسحب!</span>
                </button>
              </div>
              <div className="grid grid-cols-6 gap-1" dir="ltr">
                {["1", "2", "3", "4", "5", "6", "7", "8", "9", "0", "-"].map((k) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() =>
                      setT1Input((prev) =>
                        k === "-"
                          ? prev.startsWith("-")
                            ? prev.slice(1)
                            : `-${prev}`
                          : prev.length < 12
                          ? `${prev}${k}`
                          : prev
                      )
                    }
                    className="py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 font-black text-sm font-mono active:scale-95"
                  >
                    {k}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setT1Input((prev) => prev.slice(0, -1))}
                  aria-label="حذف"
                  className="py-1.5 rounded-lg bg-rose-100 text-rose-600 flex items-center justify-center active:scale-95"
                >
                  <Delete className="w-4 h-4" />
                </button>
              </div>
            </form>
          )
        ) : (
          <div className="text-center text-sm font-black text-slate-800 dark:text-white pt-1">
            أجيبا من لوحتي الفريقين بالأسفل لسحب الحبل ⚡
          </div>
        )}
      </div>
    ) : null;

  const sameScreenDock =
    mode === "same_screen" &&
    status === "playing" &&
    timeline?.phase === "answering" &&
    currentProblem ? (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-slate-900 dark:text-white">
        {([
          {
            which: 1 as const,
            name: team1Name,
            accent: "border-amber-400 bg-white/95 dark:bg-slate-900/95",
            btnBg: "bg-amber-500 hover:bg-amber-400 text-slate-950",
            input: t1Input,
            setInput: setT1Input,
            rec: t1Rec,
          },
          {
            which: 2 as const,
            name: team2Name,
            accent: "border-cyan-400 bg-white/95 dark:bg-slate-900/95",
            btnBg: "bg-cyan-500 hover:bg-cyan-400 text-slate-950",
            input: t2Input,
            setInput: setT2Input,
            rec: t2Rec,
          },
        ]).map((panel) => (
          <div
            key={panel.which}
            className={`p-3.5 rounded-2xl border-2 space-y-2 shadow-xl ${panel.accent}`}
          >
            <div className="flex items-center justify-between">
              <span className="font-black text-xs sm:text-sm flex items-center gap-1.5">
                <Users className="w-4 h-4 text-emerald-600" />
                <span>{panel.name}</span>
              </span>
              {panel.rec && (
                <span className="px-2 py-0.5 rounded-full bg-emerald-600 text-white text-[10px] font-black">
                  تم التسليم ✓
                </span>
              )}
            </div>

            {panel.rec ? (
              <div className="py-4 text-center space-y-1">
                <EyeOff className="w-5 h-5 mx-auto text-emerald-600" />
                <div className="font-black text-xs">
                  تم الإرسال في {(panel.rec.responseTimeMs / 1000).toFixed(2)}s
                </div>
              </div>
            ) : settings.answerMode === "choices" && currentProblem.choices.length > 0 ? (
              <div className="grid grid-cols-2 gap-2">
                {currentProblem.choices.map((val, cIdx) => (
                  <button
                    key={`tug-loc-${panel.which}-${cIdx}`}
                    type="button"
                    onClick={() => submitForTeam(panel.which, val)}
                    className="py-2.5 px-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-700 hover:border-emerald-500 active:scale-95 flex items-center justify-center gap-2"
                  >
                    <span className="w-6 h-6 rounded-full bg-slate-200/80 dark:bg-slate-700 text-xs font-black flex items-center justify-center">
                      {ARABIC_OPTION_LETTERS[cIdx] || cIdx + 1}
                    </span>
                    <span dir="ltr" className="text-xl font-black font-mono">
                      {val}
                    </span>
                  </button>
                ))}
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const trimmed = panel.input.trim();
                  if (!trimmed || trimmed === "-") return;
                  const num = Number(trimmed);
                  if (Number.isFinite(num)) submitForTeam(panel.which, num);
                }}
                className="space-y-1.5"
              >
                <div className="flex gap-1.5">
                  <input
                    type="password"
                    inputMode="numeric"
                    dir="ltr"
                    placeholder="أدخل الناتج"
                    value={panel.input}
                    onChange={(e) => panel.setInput(normalizeNum(e.target.value))}
                    className="flex-1 py-2 px-2.5 rounded-xl border-2 border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-center text-xl font-black font-mono focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={!panel.input.trim() || panel.input.trim() === "-"}
                    className={`px-3.5 py-2 rounded-xl font-black text-xs flex items-center gap-1 disabled:opacity-50 ${panel.btnBg}`}
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>اسحب</span>
                  </button>
                </div>
                <div className="grid grid-cols-6 gap-1" dir="ltr">
                  {["1", "2", "3", "4", "5", "6", "7", "8", "9", "0", "-"].map((k) => (
                    <button
                      key={`loc-${panel.which}-${k}`}
                      type="button"
                      onClick={() =>
                        panel.setInput((prev) =>
                          k === "-"
                            ? prev.startsWith("-")
                              ? prev.slice(1)
                              : `-${prev}`
                            : prev.length < 12
                            ? `${prev}${k}`
                            : prev
                        )
                      }
                      className="py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 font-black text-sm font-mono active:scale-95"
                    >
                      {k}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => panel.setInput((prev) => prev.slice(0, -1))}
                    aria-label="حذف"
                    className="py-1.5 rounded-lg bg-rose-100 text-rose-600 flex items-center justify-center active:scale-95"
                  >
                    <Delete className="w-3.5 h-3.5" />
                  </button>
                </div>
              </form>
            )}
          </div>
        ))}
      </div>
    ) : undefined;

  return (
    <div dir="rtl" className="max-w-5xl mx-auto px-3 sm:px-6 py-4 sm:py-6">
      <TugOfWarStage
        modeBadge={mode === "vs_ai" ? `🤖 شد الحبل ضد الجهاز (${aiProfile.labelAr})` : "👥 شد الحبل على نفس الشاشة"}
        roundBadge={
          currentProblem
            ? `الجولة ${currentProblem.roundNumber}/${settings.roundsCount} • س${currentProblem.problemIndex}`
            : ""
        }
        speedLabel={currentProblem ? `${currentProblem.speedSeconds}s / رقم` : undefined}
        isTiebreaker={isTiebreaker}
        ropePosition={ropeSnap.ropePosition}
        team1={{
          name: team1Name,
          score: team1Score,
          streak: ropeSnap.team1Streak,
          teamSize,
          accentColor: "#F59E0B",
          animState: baseAnim,
        }}
        team2={{
          name: mode === "vs_ai" ? `${team2Name} (AI)` : team2Name,
          score: team2Score,
          streak: ropeSnap.team2Streak,
          teamSize,
          accentColor: "#06B6D4",
          animState: baseAnim,
        }}
        pullFx={pullFx}
        winnerSide={winnerSide}
        soundEnabled={soundEnabled}
        onToggleSound={() => setSoundEnabled((s) => !s)}
        onExit={onExit}
        centerContent={centerContent}
        bottomDock={sameScreenDock}
      />
    </div>
  );
}
