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
  getDuelCharacterById,
  simulateAiAnswer,
} from "@/lib/duel-characters";
import { recordRealTrainingSession } from "@/lib/platform-store";
import DuelBattleStage, { BattleAttackEffect } from "./DuelBattleStage";
import DuelResultsView from "./DuelResultsView";

interface AiDuelArenaProps {
  settings: DuelSettings;
  player: { id: string; name: string; avatarUrl?: string | null; level: string };
  playerCharacterId: string;
  aiCharacterId: string;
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

export default function AiDuelArena({
  settings,
  player,
  playerCharacterId,
  aiCharacterId,
  aiDifficulty,
  onExit,
}: AiDuelArenaProps) {
  const { playFx } = useApp();
  const [soundEnabled, setSoundEnabled] = useState(true);

  const playSound = useCallback(
    (fx: Parameters<typeof playFx>[0]) => {
      if (soundEnabled) playFx(fx);
    },
    [soundEnabled, playFx]
  );

  const playerChar = getDuelCharacterById(playerCharacterId);
  const aiChar = getDuelCharacterById(aiCharacterId);
  const aiProfile = DUEL_AI_PROFILES[aiDifficulty];
  const aiId = "supermind-ai-opponent";

  const [seed] = useState(() => `ai_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`);
  const [problems, setProblems] = useState<DuelProblemServer[]>(() =>
    generateMatchProblems(settings, seed)
  );
  const [currentIdx, setCurrentIdx] = useState(0);
  const [isTiebreaker, setIsTiebreaker] = useState(false);
  const [status, setStatus] = useState<"intro" | "playing" | "round_pause" | "completed">("intro");
  const [roundStartedAt, setRoundStartedAt] = useState<number>(() => Date.now() + 1400);
  const [nowTick, setNowTick] = useState<number>(() => Date.now());

  const [answers, setAnswers] = useState<DuelAnswerRecord[]>([]);
  const [playerInput, setPlayerInput] = useState("");
  const [playerRec, setPlayerRec] = useState<DuelAnswerRecord | null>(null);
  const [aiRec, setAiRec] = useState<DuelAnswerRecord | null>(null);
  const [winnerId, setWinnerId] = useState<string | null>(null);

  // Battle HP, Combos & Animation State Machine
  const [p1Hp, setP1Hp] = useState(100);
  const [aiHp, setAiHp] = useState(100);
  const [p1Combo, setP1Combo] = useState(0);
  const [aiCombo, setAiCombo] = useState(0);
  const [p1Anim, setP1Anim] = useState<CharacterAnimState>("entrance");
  const [aiAnim, setAiAnim] = useState<CharacterAnimState>("entrance");
  const [attackEffect, setAttackEffect] = useState<BattleAttackEffect | null>(null);

  const lastFlashedIdxRef = useRef(-1);
  const resolvedIdxRef = useRef(-1);
  const aiTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const recordedRef = useRef(false);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const currentProblem = problems[currentIdx] || null;
  const totalStandardProblems = Math.max(1, settings.roundsCount * settings.problemsPerRound);
  const normalDamage = Math.max(12, Math.round(75 / totalStandardProblems));
  const superDamage = Math.round(normalDamage * 1.75);

  // Entrance VS Intro -> Ready -> Playing
  useEffect(() => {
    if (status !== "intro") return;
    setP1Anim("entrance");
    setAiAnim("entrance");
    const t1 = setTimeout(() => {
      setP1Anim("ready");
      setAiAnim("ready");
    }, 750);
    const t2 = setTimeout(() => {
      setRoundStartedAt(Date.now() + 150);
      setStatus("playing");
    }, 1450);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [status]);

  // 40ms Ticker
  useEffect(() => {
    if (status !== "playing") return;
    const id = setInterval(() => setNowTick(Date.now()), 40);
    return () => clearInterval(id);
  }, [status]);

  // Live Scores
  const scores = useMemo(() => {
    const p1Score = answers
      .filter((a) => a.userId === player.id)
      .reduce((s, a) => s + a.totalPoints, 0);
    const aiScore = answers
      .filter((a) => a.userId === aiId)
      .reduce((s, a) => s + a.totalPoints, 0);

    let p1Rounds = 0;
    let aiRounds = 0;
    for (let r = 1; r <= settings.roundsCount; r++) {
      const a1 = answers.filter((a) => a.userId === player.id && a.roundNumber === r);
      const a2 = answers.filter((a) => a.userId === aiId && a.roundNumber === r);
      if (a1.length >= settings.problemsPerRound && a2.length >= settings.problemsPerRound) {
        const s1 = a1.reduce((s, x) => s + x.totalPoints, 0);
        const s2 = a2.reduce((s, x) => s + x.totalPoints, 0);
        if (s1 > s2) p1Rounds++;
        else if (s2 > s1) aiRounds++;
      }
    }
    return { p1Score, aiScore, p1Rounds, aiRounds };
  }, [answers, player.id, settings.roundsCount, settings.problemsPerRound]);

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

  // Sync thinking animation during flashing/answering
  useEffect(() => {
    if (status !== "playing" || !timeline) return;
    if (timeline.phase === "flashing") {
      setP1Anim("thinking");
      setAiAnim("thinking");
      if (timeline.isVisible && lastFlashedIdxRef.current !== timeline.termIndex) {
        lastFlashedIdxRef.current = timeline.termIndex;
        playSound("click");
      }
    } else if (timeline.phase === "prep") {
      setP1Anim("ready");
      setAiAnim("ready");
    }
  }, [status, timeline, playSound]);

  // Focus input & schedule calibrated AI answer when answering phase opens
  useEffect(() => {
    if (status !== "playing" || timeline?.phase !== "answering" || !currentProblem) return;
    if (!playerRec) inputRef.current?.focus();

    if (!aiRec && !aiTimerRef.current) {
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
        setAiRec({
          userId: aiId,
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
      if (aiTimerRef.current && (aiRec || status !== "playing")) {
        clearTimeout(aiTimerRef.current);
        aiTimerRef.current = null;
      }
    };
  }, [status, timeline?.phase, currentProblem, playerRec, aiRec, aiDifficulty, settings]);

  // Clear AI timer on unmount
  useEffect(() => {
    return () => {
      if (aiTimerRef.current) clearTimeout(aiTimerRef.current);
    };
  }, []);

  const finalizeRound = useCallback(
    (recP1: DuelAnswerRecord, recAi: DuelAnswerRecord) => {
      if (resolvedIdxRef.current === currentIdx) return;
      resolvedIdxRef.current = currentIdx;
      if (aiTimerRef.current) {
        clearTimeout(aiTimerRef.current);
        aiTimerRef.current = null;
      }

      const f1 = { ...recP1 };
      const fAi = { ...recAi };
      if (f1.isCorrect && fAi.isCorrect) {
        if (f1.responseTimeMs < fAi.responseTimeMs) {
          f1.speedBonus += 25;
          f1.totalPoints += 25;
        } else if (fAi.responseTimeMs < f1.responseTimeMs) {
          fAi.speedBonus += 25;
          fAi.totalPoints += 25;
        }
      }

      // Trigger Battle Animations, Combos & HP Damage!
      const nextP1Combo = f1.isCorrect ? p1Combo + 1 : 0;
      const nextAiCombo = fAi.isCorrect ? aiCombo + 1 : 0;
      setP1Combo(nextP1Combo);
      setAiCombo(nextAiCombo);

      const p1Super = f1.isCorrect && nextP1Combo > 0 && nextP1Combo % 3 === 0;
      const aiSuper = fAi.isCorrect && nextAiCombo > 0 && nextAiCombo % 3 === 0;

      if (f1.isCorrect) {
        setP1Anim(p1Super ? "super_attack" : "normal_attack");
        setAiAnim(fAi.isCorrect ? (aiSuper ? "super_attack" : "normal_attack") : "hit_reaction");
        setAiHp((hp) => Math.max(5, hp - (p1Super ? superDamage : normalDamage)));
        setAttackEffect({
          id: Date.now(),
          from: 1,
          type: p1Super ? "super" : "normal",
          superLabel: p1Super ? playerChar.superAttackNameAr : undefined,
        });
        playSound(p1Super ? "fanfare" : "correct");
      } else if (fAi.isCorrect) {
        setAiAnim(aiSuper ? "super_attack" : "normal_attack");
        setP1Anim("hit_reaction");
        setP1Hp((hp) => Math.max(5, hp - (aiSuper ? superDamage : normalDamage)));
        setAttackEffect({
          id: Date.now() + 1,
          from: 2,
          type: aiSuper ? "super" : "normal",
          superLabel: aiSuper ? aiChar.superAttackNameAr : undefined,
        });
        playSound("wrong");
      } else {
        setP1Anim("hit_reaction");
        setAiAnim("hit_reaction");
        playSound("wrong");
      }

      if (f1.isCorrect && fAi.isCorrect) {
        setP1Hp((hp) => Math.max(5, hp - Math.round(normalDamage * 0.65)));
      }

      const nextAnswers = [...answers, f1, fAi];
      setAnswers(nextAnswers);
      setPlayerRec(f1);
      setAiRec(fAi);
      setStatus("round_pause");

      setTimeout(() => {
        setAttackEffect(null);
        const total1 = nextAnswers
          .filter((a) => a.userId === player.id)
          .reduce((s, a) => s + a.totalPoints, 0);
        const total2 = nextAnswers
          .filter((a) => a.userId === aiId)
          .reduce((s, a) => s + a.totalPoints, 0);

        let r1 = 0;
        let r2 = 0;
        for (let rn = 1; rn <= settings.roundsCount; rn++) {
          const a1 = nextAnswers.filter((a) => a.userId === player.id && a.roundNumber === rn);
          const a2 = nextAnswers.filter((a) => a.userId === aiId && a.roundNumber === rn);
          if (a1.length >= settings.problemsPerRound && a2.length >= settings.problemsPerRound) {
            const s1 = a1.reduce((s, x) => s + x.totalPoints, 0);
            const s2 = a2.reduce((s, x) => s + x.totalPoints, 0);
            if (s1 > s2) r1++;
            else if (s2 > s1) r2++;
          }
        }

        if (isTiebreaker) {
          if (f1.totalPoints !== fAi.totalPoints) {
            const win = f1.totalPoints > fAi.totalPoints ? player.id : aiId;
            setWinnerId(win);
            setP1Anim(win === player.id ? "victory" : "defeat");
            setAiAnim(win === aiId ? "victory" : "defeat");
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
          setPlayerInput("");
          setPlayerRec(null);
          setAiRec(null);
          lastFlashedIdxRef.current = -1;
          setRoundStartedAt(Date.now() + 200);
          setStatus("playing");
          return;
        }

        if (currentIdx + 1 < problems.length) {
          setCurrentIdx((i) => i + 1);
          setPlayerInput("");
          setPlayerRec(null);
          setAiRec(null);
          lastFlashedIdxRef.current = -1;
          setRoundStartedAt(Date.now() + 200);
          setStatus("playing");
          return;
        }

        const m1 = settings.winCondition === "rounds" ? r1 : total1;
        const m2 = settings.winCondition === "rounds" ? r2 : total2;
        if (m1 === m2) {
          const tbRound = settings.roundsCount + 1;
          setProblems((prev) => [
            ...prev,
            generateSingleDuelProblem(settings, seed, tbRound, 1, true),
          ]);
          setIsTiebreaker(true);
          setCurrentIdx((i) => i + 1);
          setPlayerInput("");
          setPlayerRec(null);
          setAiRec(null);
          lastFlashedIdxRef.current = -1;
          setRoundStartedAt(Date.now() + 200);
          setStatus("playing");
          return;
        }

        const win = m1 > m2 ? player.id : aiId;
        setWinnerId(win);
        setP1Anim(win === player.id ? "victory" : "defeat");
        setAiAnim(win === aiId ? "victory" : "defeat");
        setStatus("completed");
        playSound("fanfare");
      }, 2100);
    },
    [
      currentIdx,
      p1Combo,
      aiCombo,
      superDamage,
      normalDamage,
      playerChar.superAttackNameAr,
      aiChar.superAttackNameAr,
      playSound,
      answers,
      player.id,
      settings,
      isTiebreaker,
      currentProblem?.roundNumber,
      seed,
      problems.length,
    ]
  );

  useEffect(() => {
    if (status === "playing" && playerRec && aiRec) {
      finalizeRound(playerRec, aiRec);
    }
  }, [status, playerRec, aiRec, finalizeRound]);

  // Timeout check
  useEffect(() => {
    if (status !== "playing" || !timeline || timeline.phase !== "answering" || !currentProblem) return;
    if (timeline.answerRemainingMs <= 0) {
      const timeoutMs = settings.answerTimeoutSeconds * 1000;
      const r1 = playerRec || {
        userId: player.id,
        roundNumber: currentProblem.roundNumber,
        problemIndex: currentProblem.problemIndex,
        submittedAnswer: null,
        isCorrect: false,
        responseTimeMs: timeoutMs,
        basePoints: 0,
        speedBonus: 0,
        totalPoints: 0,
        createdAt: new Date().toISOString(),
      };
      const rAi = aiRec || {
        userId: aiId,
        roundNumber: currentProblem.roundNumber,
        problemIndex: currentProblem.problemIndex,
        submittedAnswer: null,
        isCorrect: false,
        responseTimeMs: timeoutMs,
        basePoints: 0,
        speedBonus: 0,
        totalPoints: 0,
        createdAt: new Date().toISOString(),
      };
      finalizeRound(r1, rAi);
    }
  }, [status, timeline, currentProblem, playerRec, aiRec, settings.answerTimeoutSeconds, player.id, finalizeRound]);

  // Record to platform history
  useEffect(() => {
    if (status !== "completed" || recordedRef.current) return;
    recordedRef.current = true;
    const p1Ans = answers.filter((a) => a.userId === player.id);
    const total = p1Ans.length;
    const correct = p1Ans.filter((a) => a.isCorrect).length;
    const durationSeconds = Math.max(
      1,
      Math.round(p1Ans.reduce((s, a) => s + a.responseTimeMs, 0) / 1000)
    );
    void recordRealTrainingSession({
      userId: player.id,
      userName: player.name,
      type: "flash-anzan",
      title: `مبارزة ضد الذكاء الاصطناعي (${aiProfile.labelAr}) — ${DUEL_DIFFICULTY_LABELS[settings.difficulty]}`,
      level: player.level,
      totalQuestions: total,
      correctAnswers: correct,
      wrongAnswers: total - correct,
      durationSeconds,
    });
  }, [status, answers, player, aiProfile.labelAr, settings.difficulty]);

  const submitPlayerAnswer = (val: number) => {
    if (status !== "playing" || !timeline || timeline.phase !== "answering" || playerRec || !currentProblem) {
      return;
    }
    const isCorrect = val === currentProblem.correctAnswer;
    const scored = calculateDuelScore({
      isCorrect,
      responseTimeMs: timeline.answerElapsedMs,
      answerTimeoutSeconds: settings.answerTimeoutSeconds,
      difficulty: settings.difficulty,
    });
    playSound("click");
    setPlayerRec({
      userId: player.id,
      roundNumber: currentProblem.roundNumber,
      problemIndex: currentProblem.problemIndex,
      submittedAnswer: val,
      isCorrect,
      responseTimeMs: Math.round(timeline.answerElapsedMs),
      basePoints: scored.basePoints,
      speedBonus: scored.speedBonus,
      totalPoints: scored.totalPoints,
      createdAt: new Date().toISOString(),
    });
  };

  if (status === "completed") {
    const publicMatch: DuelMatchPublicState = {
      id: seed,
      roomCode: "VS-AI",
      status: "completed",
      host: {
        id: player.id,
        name: player.name,
        avatarUrl: player.avatarUrl,
        level: player.level,
        ready: true,
        score: scores.p1Score,
        roundsWon: scores.p1Rounds,
      },
      guest: {
        id: aiId,
        name: `${aiChar.nameAr} (AI • ${aiProfile.labelAr})`,
        avatarUrl: null,
        level: `ذكاء اصطناعي — ${aiProfile.labelAr}`,
        ready: true,
        score: scores.aiScore,
        roundsWon: scores.aiRounds,
      },
      settings: {
        ...settings,
        hostCharacterId: playerCharacterId,
        guestCharacterId: aiCharacterId,
      },
      currentRound: currentProblem?.roundNumber || settings.roundsCount,
      currentProblem: currentProblem?.problemIndex || settings.problemsPerRound,
      roundStartedAt: null,
      isTiebreaker,
      winnerId,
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
          currentUserId={player.id}
          hostCharacterId={playerCharacterId}
          guestCharacterId={aiCharacterId}
          onNewDuel={onExit}
          onBackToLobby={onExit}
        />
      </div>
    );
  }

  const centerContent =
    status === "round_pause" && currentProblem ? (
      <div className="text-center space-y-2 w-full">
        <div className="text-xs font-black text-slate-500">الناتج الصحيح</div>
        <div dir="ltr" className="text-4xl sm:text-5xl font-black font-mono text-brand-600">
          {currentProblem.correctAnswer}
        </div>
        <div className="flex items-center justify-center gap-3 text-xs font-black pt-1">
          <span className={playerRec?.isCorrect ? "text-emerald-600" : "text-rose-600"}>
            أنت: {playerRec?.isCorrect ? `+${playerRec.totalPoints}` : "خطأ"}
          </span>
          <span className="text-slate-300">|</span>
          <span className={aiRec?.isCorrect ? "text-cyan-600" : "text-rose-500"}>
            الخصم: {aiRec?.isCorrect ? `+${aiRec.totalPoints}` : "خطأ"}
          </span>
        </div>
      </div>
    ) : timeline?.phase === "prep" ? (
      <motion.div
        key={`ai-prep-${timeline.countdown}`}
        initial={{ scale: 0.6, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="text-center space-y-1"
      >
        <div className="text-xs font-black text-brand-600">استعد للتركيز!</div>
        <div className="text-7xl sm:text-8xl font-black font-mono text-slate-900 dark:text-white">
          {timeline.countdown}
        </div>
      </motion.div>
    ) : timeline?.phase === "flashing" ? (
      <div className="w-full flex flex-col items-center justify-center space-y-3">
        <div className="text-[11px] font-black text-slate-400">
          الرقم {timeline.termIndex + 1} من {timeline.totalTerms}
        </div>
        <div className="h-28 sm:h-36 flex items-center justify-center">
          <AnimatePresence mode="wait">
            {timeline.isVisible ? (
              <motion.div
                key={`ai-term-${timeline.termIndex}`}
                initial={{ scale: 0.85, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.08 }}
                dir="ltr"
                className={`text-6xl sm:text-8xl font-black font-mono tracking-tight ${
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
            className="h-full bg-brand-600 transition-all duration-150"
            style={{
              width: `${Math.round(((timeline.termIndex + 1) / timeline.totalTerms) * 100)}%`,
            }}
          />
        </div>
      </div>
    ) : timeline?.phase === "answering" && currentProblem ? (
      <div className="w-full space-y-2.5">
        <div className="flex items-center justify-between text-xs font-black">
          <span className="text-brand-600 flex items-center gap-1">
            <Clock className="w-3.5 h-3.5 text-amber-500" />
            <span>الوقت المتبقي</span>
          </span>
          <span
            className={`font-mono text-sm ${
              timeline.answerRemainingMs <= 4000 ? "text-rose-600 animate-pulse" : "text-brand-600"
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

        {playerRec ? (
          <div className="text-center py-2 space-y-1.5">
            <div className="flex items-center justify-center gap-1.5 font-black text-sm text-slate-900 dark:text-white">
              {playerRec.isCorrect ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-500" />
              ) : (
                <XCircle className="w-5 h-5 text-rose-500" />
              )}
              <span>
                {playerRec.isCorrect
                  ? `صحيح! +${playerRec.totalPoints} نقطة`
                  : "إجابة غير صحيحة"}
              </span>
            </div>
            <div className="flex items-center justify-center gap-1.5 text-[11px] font-bold text-slate-500">
              <Loader2 className="w-3.5 h-3.5 animate-spin text-brand-500" />
              <span>بانتظار الخصم...</span>
            </div>
          </div>
        ) : settings.answerMode === "choices" && currentProblem.choices.length > 0 ? (
          <div className="grid grid-cols-2 gap-2 pt-1">
            {currentProblem.choices.map((val, cIdx) => (
              <button
                key={`ai-c-${cIdx}`}
                type="button"
                onClick={() => submitPlayerAnswer(val)}
                className="py-3 px-3 rounded-xl bg-slate-50 dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-700 hover:border-brand-500 hover:bg-brand-50/60 active:scale-95 transition-all flex items-center justify-center gap-2 shadow-xs"
              >
                <span className="w-6 h-6 rounded-full bg-brand-100 dark:bg-brand-950 text-brand-700 dark:text-brand-300 text-xs font-black flex items-center justify-center shrink-0">
                  {ARABIC_OPTION_LETTERS[cIdx] || cIdx + 1}
                </span>
                <span dir="ltr" className="text-xl font-black font-mono text-slate-900 dark:text-white">
                  {val}
                </span>
              </button>
            ))}
          </div>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const trimmed = playerInput.trim();
              if (!trimmed || trimmed === "-") return;
              const num = Number(trimmed);
              if (Number.isFinite(num)) submitPlayerAnswer(num);
            }}
            className="space-y-2 pt-1"
          >
            <div className="flex gap-2">
              <input
                ref={inputRef}
                type="text"
                inputMode="numeric"
                dir="ltr"
                placeholder="أدخل الناتج"
                value={playerInput}
                onChange={(e) => setPlayerInput(normalizeNum(e.target.value))}
                className="flex-1 py-2.5 px-3 rounded-xl border-2 border-brand-400 bg-slate-50 dark:bg-slate-800 text-center text-2xl font-black font-mono focus:ring-2 focus:ring-brand-500/30 focus:outline-none"
              />
              <button
                type="submit"
                disabled={!playerInput.trim() || playerInput.trim() === "-"}
                className="px-4 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-black text-sm shadow-md flex items-center justify-center gap-1.5 disabled:opacity-50 shrink-0"
              >
                <Send className="w-4 h-4" />
                <span>هجوم</span>
              </button>
            </div>
            <div className="grid grid-cols-6 gap-1" dir="ltr">
              {["1", "2", "3", "4", "5", "6", "7", "8", "9", "0", "-"].map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() =>
                    setPlayerInput((prev) =>
                      k === "-"
                        ? prev.startsWith("-")
                          ? prev.slice(1)
                          : `-${prev}`
                        : prev.length < 12
                        ? `${prev}${k}`
                        : prev
                    )
                  }
                  className="py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 font-black text-sm font-mono active:scale-95"
                >
                  {k}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setPlayerInput((prev) => prev.slice(0, -1))}
                aria-label="حذف"
                className="py-1.5 rounded-lg bg-rose-100 dark:bg-rose-950/50 text-rose-600 flex items-center justify-center active:scale-95"
              >
                <Delete className="w-4 h-4" />
              </button>
            </div>
          </form>
        )}
      </div>
    ) : (
      <div className="text-sm font-black text-brand-600">استعد للمبارزة ⚔️</div>
    );

  return (
    <div dir="rtl" className="max-w-5xl mx-auto px-3 sm:px-6 py-4 sm:py-6">
      <DuelBattleStage
        modeBadge={`🤖 ضد الجهاز (${aiProfile.labelAr})`}
        roundBadge={
          currentProblem
            ? `الجولة ${currentProblem.roundNumber}/${settings.roundsCount} • س${currentProblem.problemIndex}`
            : ""
        }
        speedLabel={currentProblem ? `${currentProblem.speedSeconds}s / رقم` : undefined}
        isTiebreaker={isTiebreaker}
        showRoundsCount={settings.winCondition === "rounds"}
        showVsIntro={status === "intro"}
        fighter1={{
          name: player.name,
          level: player.level,
          avatarUrl: player.avatarUrl,
          character: playerChar,
          hp: p1Hp,
          score: scores.p1Score,
          roundsWon: scores.p1Rounds,
          combo: p1Combo,
          animState: p1Anim,
        }}
        fighter2={{
          name: `${aiChar.nameAr} (AI)`,
          level: `مستوى ${aiProfile.labelAr}`,
          character: aiChar,
          hp: aiHp,
          score: scores.aiScore,
          roundsWon: scores.aiRounds,
          combo: aiCombo,
          animState: aiAnim,
        }}
        attackEffect={attackEffect}
        soundEnabled={soundEnabled}
        onToggleSound={() => setSoundEnabled((s) => !s)}
        onExit={onExit}
        centerContent={centerContent}
      />
    </div>
  );
}
