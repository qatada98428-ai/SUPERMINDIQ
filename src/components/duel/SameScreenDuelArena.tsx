"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Swords,
  Clock,
  Send,
  Delete,
  EyeOff,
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
  getDuelCharacterById,
} from "@/lib/duel-characters";
import { recordRealTrainingSession } from "@/lib/platform-store";
import DuelBattleStage, { BattleAttackEffect } from "./DuelBattleStage";
import DuelResultsView from "./DuelResultsView";

interface SameScreenDuelArenaProps {
  settings: DuelSettings;
  player1: { id: string; name: string; avatarUrl?: string | null; level: string };
  player2: { id: string; name: string; avatarUrl?: string | null; level: string };
  player1CharacterId?: string;
  player2CharacterId?: string;
  onExit: () => void;
}

const ARABIC_OPTION_LETTERS = ["أ", "ب", "ج", "د", "هـ"];

function normalizeNumericInput(raw: string): string {
  const converted = raw
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0));
  return converted.replace(/[^0-9-]/g, "");
}

export default function SameScreenDuelArena({
  settings,
  player1,
  player2,
  player1CharacterId = "raed",
  player2CharacterId = "sara",
  onExit,
}: SameScreenDuelArenaProps) {
  const { playFx } = useApp();
  const [soundEnabled, setSoundEnabled] = useState(true);
  const playSound = useCallback(
    (fx: Parameters<typeof playFx>[0]) => {
      if (soundEnabled) playFx(fx);
    },
    [soundEnabled, playFx]
  );

  const char1 = getDuelCharacterById(player1CharacterId);
  const char2 = getDuelCharacterById(player2CharacterId);

  const [seed] = useState(() => `local_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`);
  const [problems, setProblems] = useState<DuelProblemServer[]>(() =>
    generateMatchProblems(settings, seed)
  );
  const [currentIdx, setCurrentIdx] = useState(0);
  const [isTiebreaker, setIsTiebreaker] = useState(false);
  const [status, setStatus] = useState<"intro" | "playing" | "round_pause" | "completed">("intro");
  const [roundStartedAt, setRoundStartedAt] = useState<number>(() => Date.now() + 1400);
  const [nowTick, setNowTick] = useState<number>(() => Date.now());

  const [answers, setAnswers] = useState<DuelAnswerRecord[]>([]);
  const [p1Input, setP1Input] = useState("");
  const [p2Input, setP2Input] = useState("");
  const [p1Submitted, setP1Submitted] = useState<DuelAnswerRecord | null>(null);
  const [p2Submitted, setP2Submitted] = useState<DuelAnswerRecord | null>(null);
  const [winnerId, setWinnerId] = useState<string | null>(null);

  // Battle HP, Combos & Animation State Machine
  const [p1Hp, setP1Hp] = useState(100);
  const [p2Hp, setP2Hp] = useState(100);
  const [p1Combo, setP1Combo] = useState(0);
  const [p2Combo, setP2Combo] = useState(0);
  const [p1Anim, setP1Anim] = useState<CharacterAnimState>("entrance");
  const [p2Anim, setP2Anim] = useState<CharacterAnimState>("entrance");
  const [attackEffect, setAttackEffect] = useState<BattleAttackEffect | null>(null);

  const lastFlashedIdxRef = useRef(-1);
  const resolvedIdxRef = useRef(-1);
  const recordedRef = useRef(false);

  const currentProblem = problems[currentIdx] || null;
  const totalStdProblems = Math.max(1, settings.roundsCount * settings.problemsPerRound);
  const normalDamage = Math.max(12, Math.round(75 / totalStdProblems));
  const superDamage = Math.round(normalDamage * 1.75);

  // Entrance VS Intro -> Ready -> Playing
  useEffect(() => {
    if (status !== "intro") return;
    setP1Anim("entrance");
    setP2Anim("entrance");
    const t1 = setTimeout(() => {
      setP1Anim("ready");
      setP2Anim("ready");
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

  // 40ms smooth animation ticker
  useEffect(() => {
    if (status !== "playing") return;
    const id = setInterval(() => setNowTick(Date.now()), 40);
    return () => clearInterval(id);
  }, [status]);

  // Compute live scores & rounds won
  const scores = useMemo(() => {
    const p1Score = answers
      .filter((a) => a.userId === player1.id)
      .reduce((s, a) => s + a.totalPoints, 0);
    const p2Score = answers
      .filter((a) => a.userId === player2.id)
      .reduce((s, a) => s + a.totalPoints, 0);

    let p1Rounds = 0;
    let p2Rounds = 0;
    for (let r = 1; r <= settings.roundsCount; r++) {
      const a1 = answers.filter((a) => a.userId === player1.id && a.roundNumber === r);
      const a2 = answers.filter((a) => a.userId === player2.id && a.roundNumber === r);
      if (a1.length >= settings.problemsPerRound && a2.length >= settings.problemsPerRound) {
        const s1 = a1.reduce((s, x) => s + x.totalPoints, 0);
        const s2 = a2.reduce((s, x) => s + x.totalPoints, 0);
        if (s1 > s2) p1Rounds++;
        else if (s2 > s1) p2Rounds++;
      }
    }
    return { p1Score, p2Score, p1Rounds, p2Rounds };
  }, [answers, player1.id, player2.id, settings.roundsCount, settings.problemsPerRound]);

  // Derive current timeline phase
  const timeline = useMemo(() => {
    if (!currentProblem || status !== "playing") return null;
    const elapsedMs = nowTick - roundStartedAt;
    const prepMs = settings.prepSeconds * 1000;
    const intervalMs = currentProblem.speedSeconds * 1000;
    const seqMs = currentProblem.terms.length * intervalMs;
    const answerTimeoutMs = settings.answerTimeoutSeconds * 1000;

    if (elapsedMs < 0) {
      return { phase: "prep" as const, countdown: settings.prepSeconds, answerElapsedMs: 0, answerRemainingMs: answerTimeoutMs, answerTimeoutMs };
    }
    if (elapsedMs < prepMs) {
      return {
        phase: "prep" as const,
        countdown: Math.max(1, Math.ceil((prepMs - elapsedMs) / 1000)),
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

  // Flash sound cue & thinking animation state
  useEffect(() => {
    if (status !== "playing" || !timeline) return;
    if (timeline.phase === "flashing") {
      setP1Anim("thinking");
      setP2Anim("thinking");
      if (timeline.isVisible && lastFlashedIdxRef.current !== timeline.termIndex) {
        lastFlashedIdxRef.current = timeline.termIndex;
        playSound("click");
      }
    } else if (timeline.phase === "prep") {
      setP1Anim("ready");
      setP2Anim("ready");
    }
  }, [status, timeline, playSound]);

  const gradePlayer = useCallback(
    (playerId: string, val: number | null, elapsedMs: number): DuelAnswerRecord => {
      const prob = currentProblem!;
      const isCorrect = val !== null && Number.isFinite(val) && val === prob.correctAnswer;
      const scored = calculateDuelScore({
        isCorrect,
        responseTimeMs: elapsedMs,
        answerTimeoutSeconds: settings.answerTimeoutSeconds,
        difficulty: settings.difficulty,
      });
      return {
        userId: playerId,
        roundNumber: prob.roundNumber,
        problemIndex: prob.problemIndex,
        submittedAnswer: val,
        isCorrect,
        responseTimeMs: Math.round(elapsedMs),
        basePoints: scored.basePoints,
        speedBonus: scored.speedBonus,
        totalPoints: scored.totalPoints,
        createdAt: new Date().toISOString(),
      };
    },
    [currentProblem, settings.answerTimeoutSeconds, settings.difficulty]
  );

  const finalizeCurrentProblem = useCallback(
    (rec1: DuelAnswerRecord, rec2: DuelAnswerRecord) => {
      if (resolvedIdxRef.current === currentIdx) return;
      resolvedIdxRef.current = currentIdx;

      // Award +25 Fastest Correct Bonus when both answered correctly
      const final1 = { ...rec1 };
      const final2 = { ...rec2 };
      if (final1.isCorrect && final2.isCorrect) {
        if (final1.responseTimeMs < final2.responseTimeMs) {
          final1.speedBonus += 25;
          final1.totalPoints += 25;
        } else if (final2.responseTimeMs < final1.responseTimeMs) {
          final2.speedBonus += 25;
          final2.totalPoints += 25;
        }
      }

      const nextAnswers = [...answers, final1, final2];
      setAnswers(nextAnswers);
      setP1Submitted(final1);
      setP2Submitted(final2);
      setStatus("round_pause");

      // Battle animations, combos & HP impact!
      const nextC1 = final1.isCorrect ? p1Combo + 1 : 0;
      const nextC2 = final2.isCorrect ? p2Combo + 1 : 0;
      setP1Combo(nextC1);
      setP2Combo(nextC2);
      const p1Super = final1.isCorrect && nextC1 > 0 && nextC1 % 3 === 0;
      const p2Super = final2.isCorrect && nextC2 > 0 && nextC2 % 3 === 0;

      if (final1.isCorrect && (!final2.isCorrect || final1.responseTimeMs <= final2.responseTimeMs)) {
        setP1Anim(p1Super ? "super_attack" : "normal_attack");
        setP2Anim(final2.isCorrect ? (p2Super ? "super_attack" : "normal_attack") : "hit_reaction");
        setP2Hp((hp) => Math.max(5, hp - (p1Super ? superDamage : normalDamage)));
        if (final2.isCorrect) setP1Hp((hp) => Math.max(5, hp - Math.round(normalDamage * 0.65)));
        setAttackEffect({
          id: Date.now(),
          from: 1,
          type: p1Super ? "super" : "normal",
          superLabel: p1Super ? char1.superAttackNameAr : undefined,
        });
        playSound(p1Super ? "fanfare" : "correct");
      } else if (final2.isCorrect) {
        setP2Anim(p2Super ? "super_attack" : "normal_attack");
        setP1Anim(final1.isCorrect ? "normal_attack" : "hit_reaction");
        setP1Hp((hp) => Math.max(5, hp - (p2Super ? superDamage : normalDamage)));
        if (final1.isCorrect) setP2Hp((hp) => Math.max(5, hp - Math.round(normalDamage * 0.65)));
        setAttackEffect({
          id: Date.now() + 1,
          from: 2,
          type: p2Super ? "super" : "normal",
          superLabel: p2Super ? char2.superAttackNameAr : undefined,
        });
        playSound(p2Super ? "fanfare" : "correct");
      } else {
        setP1Anim("hit_reaction");
        setP2Anim("hit_reaction");
        playSound("wrong");
      }

      setTimeout(() => {
        setAttackEffect(null);
        // Compute updated totals
        const total1 = nextAnswers
          .filter((a) => a.userId === player1.id)
          .reduce((s, a) => s + a.totalPoints, 0);
        const total2 = nextAnswers
          .filter((a) => a.userId === player2.id)
          .reduce((s, a) => s + a.totalPoints, 0);

        let r1 = 0;
        let r2 = 0;
        for (let rn = 1; rn <= settings.roundsCount; rn++) {
          const a1 = nextAnswers.filter((a) => a.userId === player1.id && a.roundNumber === rn);
          const a2 = nextAnswers.filter((a) => a.userId === player2.id && a.roundNumber === rn);
          if (a1.length >= settings.problemsPerRound && a2.length >= settings.problemsPerRound) {
            const s1 = a1.reduce((s, x) => s + x.totalPoints, 0);
            const s2 = a2.reduce((s, x) => s + x.totalPoints, 0);
            if (s1 > s2) r1++;
            else if (s2 > s1) r2++;
          }
        }

        // If we are in tiebreaker
        if (isTiebreaker) {
          if (final1.totalPoints !== final2.totalPoints) {
            const win = final1.totalPoints > final2.totalPoints ? player1.id : player2.id;
            setWinnerId(win);
            setStatus("completed");
            playFx("fanfare");
            return;
          }
          // Still tied -> another tiebreaker problem!
          const nextTbRound = (currentProblem?.roundNumber || settings.roundsCount) + 1;
          const tbProb = generateSingleDuelProblem(settings, seed, nextTbRound, 1, true);
          setProblems((prev) => [...prev, tbProb]);
          setCurrentIdx((idx) => idx + 1);
          setP1Input("");
          setP2Input("");
          setP1Submitted(null);
          setP2Submitted(null);
          lastFlashedIdxRef.current = -1;
          setRoundStartedAt(Date.now() + 200);
          setStatus("playing");
          return;
        }

        // More standard problems left?
        if (currentIdx + 1 < problems.length) {
          setCurrentIdx((idx) => idx + 1);
          setP1Input("");
          setP2Input("");
          setP1Submitted(null);
          setP2Submitted(null);
          lastFlashedIdxRef.current = -1;
          setRoundStartedAt(Date.now() + 200);
          setStatus("playing");
          return;
        }

        // End of standard problems -> check win condition or tiebreaker!
        const m1 = settings.winCondition === "rounds" ? r1 : total1;
        const m2 = settings.winCondition === "rounds" ? r2 : total2;
        if (m1 === m2) {
          const tbRound = settings.roundsCount + 1;
          const tbProb = generateSingleDuelProblem(settings, seed, tbRound, 1, true);
          setProblems((prev) => [...prev, tbProb]);
          setIsTiebreaker(true);
          setCurrentIdx((idx) => idx + 1);
          setP1Input("");
          setP2Input("");
          setP1Submitted(null);
          setP2Submitted(null);
          lastFlashedIdxRef.current = -1;
          setRoundStartedAt(Date.now() + 200);
          setStatus("playing");
          return;
        }

        setWinnerId(m1 > m2 ? player1.id : player2.id);
        setStatus("completed");
        playFx("fanfare");
      }, 2200);
    },
    [
      currentIdx,
      answers,
      player1.id,
      player2.id,
      settings,
      isTiebreaker,
      currentProblem?.roundNumber,
      seed,
      problems.length,
      playFx,
      playSound,
      p1Combo,
      p2Combo,
      normalDamage,
      superDamage,
      char1.superAttackNameAr,
      char2.superAttackNameAr,
    ]
  );

  // Trigger finalize when BOTH players submit
  useEffect(() => {
    if (status === "playing" && p1Submitted && p2Submitted) {
      finalizeCurrentProblem(p1Submitted, p2Submitted);
    }
  }, [status, p1Submitted, p2Submitted, finalizeCurrentProblem]);

  // Auto-timeout when countdown reaches 0
  useEffect(() => {
    if (status !== "playing" || !timeline || timeline.phase !== "answering") return;
    if (timeline.answerRemainingMs <= 0) {
      const timeoutMs = settings.answerTimeoutSeconds * 1000;
      const r1 = p1Submitted || gradePlayer(player1.id, null, timeoutMs);
      const r2 = p2Submitted || gradePlayer(player2.id, null, timeoutMs);
      finalizeCurrentProblem(r1, r2);
    }
  }, [
    status,
    timeline,
    p1Submitted,
    p2Submitted,
    settings.answerTimeoutSeconds,
    gradePlayer,
    player1.id,
    player2.id,
    finalizeCurrentProblem,
  ]);

  // Record Player 1's completed match to platform history once
  useEffect(() => {
    if (status !== "completed" || recordedRef.current) return;
    recordedRef.current = true;
    const p1Ans = answers.filter((a) => a.userId === player1.id);
    const total = p1Ans.length;
    const correct = p1Ans.filter((a) => a.isCorrect).length;
    const durationSeconds = Math.max(
      1,
      Math.round(p1Ans.reduce((s, a) => s + a.responseTimeMs, 0) / 1000)
    );
    void recordRealTrainingSession({
      userId: player1.id,
      userName: player1.name,
      type: "flash-anzan",
      title: `مبارزة العباقرة (نفس الشاشة) — ${DUEL_DIFFICULTY_LABELS[settings.difficulty]}`,
      level: player1.level,
      totalQuestions: total,
      correctAnswers: correct,
      wrongAnswers: total - correct,
      durationSeconds,
    });
  }, [status, answers, player1, settings.difficulty]);

  const submitForPlayer = (which: 1 | 2, val: number | null) => {
    if (status !== "playing" || !timeline || timeline.phase !== "answering") return;
    if (which === 1 && p1Submitted) return;
    if (which === 2 && p2Submitted) return;
    const rec = gradePlayer(which === 1 ? player1.id : player2.id, val, timeline.answerElapsedMs);
    playFx("click");
    if (which === 1) setP1Submitted(rec);
    else setP2Submitted(rec);
  };

  // Completed Results View
  if (status === "completed") {
    const publicMatch: DuelMatchPublicState = {
      id: seed,
      roomCode: "LOCAL",
      status: "completed",
      host: {
        id: player1.id,
        name: player1.name,
        avatarUrl: player1.avatarUrl,
        level: player1.level,
        ready: true,
        score: scores.p1Score,
        roundsWon: scores.p1Rounds,
      },
      guest: {
        id: player2.id,
        name: player2.name,
        avatarUrl: player2.avatarUrl,
        level: player2.level,
        ready: true,
        score: scores.p2Score,
        roundsWon: scores.p2Rounds,
      },
      settings,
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
          currentUserId={player1.id}
          hostCharacterId={player1CharacterId}
          guestCharacterId={player2CharacterId}
          onNewDuel={onExit}
          onBackToLobby={onExit}
        />
      </div>
    );
  }

  const centerContent =
    status === "round_pause" && currentProblem ? (
      <div className="w-full text-center space-y-2">
        <div className="text-xs font-black text-slate-500">الناتج الصحيح</div>
        <div dir="ltr" className="text-4xl sm:text-5xl font-black font-mono text-brand-600">
          {currentProblem.correctAnswer}
        </div>
        <div className="flex items-center justify-center gap-3 text-xs font-black">
          <span className={p1Submitted?.isCorrect ? "text-emerald-600" : "text-rose-600"}>
            {player1.name}: {p1Submitted?.isCorrect ? `+${p1Submitted.totalPoints}` : "خطأ"}
          </span>
          <span className="text-slate-300">|</span>
          <span className={p2Submitted?.isCorrect ? "text-cyan-600" : "text-rose-600"}>
            {player2.name}: {p2Submitted?.isCorrect ? `+${p2Submitted.totalPoints}` : "خطأ"}
          </span>
        </div>
      </div>
    ) : timeline?.phase === "prep" ? (
      <motion.div
        key={`prep-${timeline.countdown}`}
        initial={{ scale: 0.6, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="text-center space-y-1"
      >
        <div className="text-xs font-black text-brand-600">استعدّا معاً!</div>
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
                key={`term-${timeline.termIndex}`}
                initial={{ scale: 0.85, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.08 }}
                dir="ltr"
                className={`text-6xl sm:text-8xl font-black font-mono tracking-tight ${
                  timeline.term.operator === "-"
                    ? "text-rose-600 dark:text-rose-400"
                    : timeline.term.operator === "×"
                    ? "text-amber-600 dark:text-amber-400"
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
    ) : timeline?.phase === "answering" ? (
      <div className="text-center space-y-2 w-full">
        <div className="text-xs font-black text-brand-600 flex items-center justify-center gap-1">
          <Clock className="w-4 h-4 text-amber-500" />
          <span>الوقت المتبقي: {(timeline.answerRemainingMs / 1000).toFixed(1)}s</span>
        </div>
        <div className="w-full max-w-xs mx-auto h-2.5 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
          <div
            className={`h-full transition-all duration-100 ${
              timeline.answerRemainingMs <= 4000 ? "bg-rose-500" : "bg-emerald-500"
            }`}
            style={{
              width: `${Math.round((timeline.answerRemainingMs / timeline.answerTimeoutMs) * 100)}%`,
            }}
          />
        </div>
        <div className="text-sm font-black text-slate-800 dark:text-white pt-1">
          أجيبا في الوقت نفسه بالأسفل ⚡
        </div>
      </div>
    ) : (
      <div className="text-sm font-black text-brand-600">استعدّا للمبارزة ⚔️</div>
    );

  return (
    <div dir="rtl" className="max-w-5xl mx-auto px-3 sm:px-6 py-4 sm:py-6 space-y-4">
      <DuelBattleStage
        modeBadge="👥 نفس الشاشة (LOCAL DUEL)"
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
          name: player1.name,
          level: player1.level,
          avatarUrl: player1.avatarUrl,
          character: char1,
          hp: p1Hp,
          score: scores.p1Score,
          roundsWon: scores.p1Rounds,
          combo: p1Combo,
          animState: p1Anim,
        }}
        fighter2={{
          name: player2.name,
          level: player2.level,
          avatarUrl: player2.avatarUrl,
          character: char2,
          hp: p2Hp,
          score: scores.p2Score,
          roundsWon: scores.p2Rounds,
          combo: p2Combo,
          animState: p2Anim,
        }}
        attackEffect={attackEffect}
        soundEnabled={soundEnabled}
        onToggleSound={() => setSoundEnabled((s) => !s)}
        onExit={onExit}
        centerContent={centerContent}
        bottomDock={
          status === "playing" && timeline?.phase === "answering" && currentProblem ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-slate-900 dark:text-white">
              {([
                {
                  which: 1 as const,
                  name: player1.name,
                  accent: "border-brand-400 bg-white/95 dark:bg-slate-900/95",
                  btnBg: "bg-brand-600 hover:bg-brand-700",
                  input: p1Input,
                  setInput: setP1Input,
                  submitted: p1Submitted,
                },
                {
                  which: 2 as const,
                  name: player2.name,
                  accent: "border-cyan-400 bg-white/95 dark:bg-slate-900/95",
                  btnBg: "bg-cyan-600 hover:bg-cyan-700",
                  input: p2Input,
                  setInput: setP2Input,
                  submitted: p2Submitted,
                },
              ]).map((panel) => (
                <div
                  key={panel.which}
                  className={`p-3.5 rounded-2xl border-2 space-y-2.5 shadow-xl ${panel.accent}`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-black text-xs sm:text-sm text-slate-900 dark:text-white flex items-center gap-1.5">
                      <Swords className="w-4 h-4 text-amber-500" />
                      <span>{panel.name}</span>
                    </span>
                    {panel.submitted && (
                      <span className="px-2.5 py-0.5 rounded-full bg-emerald-600 text-white text-[10px] font-black">
                        تم التسليم ✓
                      </span>
                    )}
                  </div>

                  {panel.submitted ? (
                    <div className="py-5 text-center space-y-1">
                      <EyeOff className="w-6 h-6 mx-auto text-emerald-600" />
                      <div className="font-black text-xs text-slate-800 dark:text-white">
                        تم التسليم في {(panel.submitted.responseTimeMs / 1000).toFixed(2)}s!
                      </div>
                      <div className="text-[11px] text-slate-500">
                        بانتظار اللاعب الآخر...
                      </div>
                    </div>
                  ) : settings.answerMode === "choices" ? (
                    <div className="grid grid-cols-2 gap-2">
                      {currentProblem.choices.map((val, cIdx) => (
                        <button
                          key={`${panel.which}-c-${cIdx}`}
                          type="button"
                          onClick={() => submitForPlayer(panel.which, val)}
                          className="py-3 px-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-700 hover:border-brand-500 active:scale-95 transition-all flex items-center justify-center gap-2 shadow-xs"
                        >
                          <span className="w-6 h-6 rounded-full bg-slate-200/80 dark:bg-slate-700 text-xs font-black flex items-center justify-center">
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
                        const trimmed = panel.input.trim();
                        if (!trimmed || trimmed === "-") return;
                        const num = Number(trimmed);
                        if (Number.isFinite(num)) submitForPlayer(panel.which, num);
                      }}
                      className="space-y-2"
                    >
                      <div className="flex gap-1.5">
                        <input
                          type="password"
                          inputMode="numeric"
                          dir="ltr"
                          placeholder="أدخل الناتج"
                          value={panel.input}
                          onChange={(e) => panel.setInput(normalizeNumericInput(e.target.value))}
                          className="flex-1 py-2 px-2.5 rounded-xl border-2 border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-center text-xl font-black font-mono focus:ring-2 focus:ring-brand-500 focus:outline-none"
                        />
                        <button
                          type="submit"
                          disabled={!panel.input.trim() || panel.input.trim() === "-"}
                          className={`px-3.5 py-2 rounded-xl text-white font-black text-xs flex items-center justify-center gap-1 disabled:opacity-50 shrink-0 ${panel.btnBg}`}
                        >
                          <Send className="w-3.5 h-3.5" />
                          <span>إرسال</span>
                        </button>
                      </div>
                      <div className="grid grid-cols-6 gap-1" dir="ltr">
                        {["1", "2", "3", "4", "5", "6", "7", "8", "9", "0", "-"].map((k) => (
                          <button
                            key={`${panel.which}-${k}`}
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
                            className="py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-black text-sm font-mono active:scale-95"
                          >
                            {k}
                          </button>
                        ))}
                        <button
                          type="button"
                          onClick={() => panel.setInput((prev) => prev.slice(0, -1))}
                          aria-label="حذف"
                          className="py-1.5 rounded-lg bg-rose-100 dark:bg-rose-950/50 text-rose-600 flex items-center justify-center active:scale-95"
                        >
                          <Delete className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              ))}
            </div>
          ) : undefined
        }
      />
    </div>
  );
}
