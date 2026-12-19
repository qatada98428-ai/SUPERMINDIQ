"use client";

import React, { useState, useEffect, useMemo, useRef, useCallback } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import {
  Timer,
  Play,
  Pause,
  RotateCcw,
  Flag,
  UserPlus,
  Users,
  Trash2,
  CheckCircle2,
  Trophy,
  FileSpreadsheet,
  Printer,
  ArrowRight,
  Clock,
  Scale,
  Undo2,
  Sparkles,
  Loader2,
  ListPlus,
  X,
  Volume2,
  VolumeX,
  Music,
  Zap,
  Pencil,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import { soundSynth } from "@/lib/audio-synthesizer";
import PaidToolGate from "@/components/subscription/PaidToolGate";
import {
  CompetitionRankEntryInput,
  LeaderboardRankingMode,
  RankedCompetitionEntry,
  formatDurationTimer,
  rankCompetitionEntries,
} from "@/lib/competition-leaderboard";
import { downloadCompetitionResultsExcelXlsx } from "@/lib/excel-export";

type TimerMode = "stopwatch" | "countdown";
type RaceStatus = "idle" | "running" | "paused" | "ended";
type TimerAudioMode = "off" | "tick" | "music";
type PreStartSeconds = 0 | 3 | 5 | 10;

interface TimerParticipant {
  id: string;
  name: string;
  isAnonymous?: boolean;
  notes?: string;
  status: "waiting" | "finished" | "timed_out";
  finishElapsedMs: number | null;
  correctCount: number;
  wrongCount: number;
  graded: boolean;
  finishedAtIso?: string;
}

const STORAGE_KEY = "supermind_live_comp_timer_v1";
const PRESET_MINUTES = [2, 3, 5, 7, 10, 15, 20];
const PRESET_QUESTIONS = [10, 20, 30, 40, 50, 100];

export default function CompetitionTimerPage() {
  const { playFx } = useApp();

  // Competition & Timer Configuration
  const [compTitle, setCompTitle] = useState("بطولة الحساب الذهني المباشرة");
  const [timerMode, setTimerMode] = useState<TimerMode>("countdown");
  const [targetMinutes, setTargetMinutes] = useState<number>(5);
  const [targetSecondsExtra, setTargetSecondsExtra] = useState<number>(0);
  const [totalQuestions, setTotalQuestions] = useState<number>(30);
  const [rankingMode, setRankingMode] = useState<LeaderboardRankingMode>("official");
  const [preStartSeconds, setPreStartSeconds] = useState<PreStartSeconds>(3);
  const [preCountdownLeft, setPreCountdownLeft] = useState<number | null>(null);
  const [audioMode, setAudioMode] = useState<TimerAudioMode>("tick");
  const [editingNameId, setEditingNameId] = useState<string | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const musicStepRef = useRef<number>(0);

  // Live Race State
  const [raceStatus, setRaceStatus] = useState<RaceStatus>("idle");
  const [accumulatedMs, setAccumulatedMs] = useState<number>(0);
  const [runStartEpochMs, setRunStartEpochMs] = useState<number | null>(null);
  const [nowEpochMs, setNowEpochMs] = useState<number>(() => Date.now());

  // Participants
  const [participants, setParticipants] = useState<TimerParticipant[]>([]);
  const [newStudentName, setNewStudentName] = useState("");
  const [showBulkModal, setShowBulkModal] = useState(false);
  const [bulkText, setBulkText] = useState("");

  // UI & Export state
  const [notice, setNotice] = useState<string | null>(null);
  const [exportingExcel, setExportingExcel] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const lastWarnSecondRef = useRef<number | null>(null);

  const showToast = useCallback((msg: string) => {
    setNotice(msg);
    setTimeout(() => {
      setNotice((prev) => (prev === msg ? null : prev));
    }, 3800);
  }, []);

  // Load saved state once on client mount
  useEffect(() => {
    setMounted(true);
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<{
          compTitle: string;
          timerMode: TimerMode;
          targetMinutes: number;
          targetSecondsExtra: number;
          totalQuestions: number;
          rankingMode: LeaderboardRankingMode;
          raceStatus: RaceStatus;
          accumulatedMs: number;
          runStartEpochMs: number | null;
          participants: TimerParticipant[];
        }>;
        if (parsed.compTitle) setCompTitle(parsed.compTitle);
        if (parsed.timerMode === "stopwatch" || parsed.timerMode === "countdown") {
          setTimerMode(parsed.timerMode);
        }
        if (typeof parsed.targetMinutes === "number") setTargetMinutes(parsed.targetMinutes);
        if (typeof parsed.targetSecondsExtra === "number") {
          setTargetSecondsExtra(parsed.targetSecondsExtra);
        }
        if (typeof parsed.totalQuestions === "number") setTotalQuestions(parsed.totalQuestions);
        if (parsed.rankingMode === "net_score" || parsed.rankingMode === "official") {
          setRankingMode(parsed.rankingMode);
        }
        if (parsed.raceStatus) setRaceStatus(parsed.raceStatus);
        if (typeof parsed.accumulatedMs === "number") setAccumulatedMs(parsed.accumulatedMs);
        if (parsed.runStartEpochMs === null || typeof parsed.runStartEpochMs === "number") {
          setRunStartEpochMs(parsed.runStartEpochMs);
        }
        if (Array.isArray(parsed.participants)) setParticipants(parsed.participants);
      }
    } catch {
      // ignore storage errors
    } finally {
      setHydrated(true);
    }
  }, []);

  // Persist state changes safely
  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          compTitle,
          timerMode,
          targetMinutes,
          targetSecondsExtra,
          totalQuestions,
          rankingMode,
          raceStatus,
          accumulatedMs,
          runStartEpochMs,
          participants,
        })
      );
    } catch {
      // ignore quota errors
    }
  }, [
    hydrated,
    compTitle,
    timerMode,
    targetMinutes,
    targetSecondsExtra,
    totalQuestions,
    rankingMode,
    raceStatus,
    accumulatedMs,
    runStartEpochMs,
    participants,
  ]);

  const countdownLimitMs = useMemo(
    () => Math.max(1000, (targetMinutes * 60 + targetSecondsExtra) * 1000),
    [targetMinutes, targetSecondsExtra]
  );

  // High-precision animation tick while running
  useEffect(() => {
    if (raceStatus !== "running" || !runStartEpochMs) return;
    let rafId = 0;
    const tick = () => {
      setNowEpochMs(Date.now());
      rafId = requestAnimationFrame(tick);
    };
    setNowEpochMs(Date.now());
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [raceStatus, runStartEpochMs]);

  const liveElapsedMs = useMemo(() => {
    const raw =
      raceStatus === "running" && runStartEpochMs
        ? accumulatedMs + Math.max(0, nowEpochMs - runStartEpochMs)
        : accumulatedMs;
    if (timerMode === "countdown") {
      return Math.min(countdownLimitMs, raw);
    }
    return raw;
  }, [raceStatus, runStartEpochMs, accumulatedMs, nowEpochMs, timerMode, countdownLimitMs]);

  const remainingMs = useMemo(
    () => Math.max(0, countdownLimitMs - liveElapsedMs),
    [countdownLimitMs, liveElapsedMs]
  );

  // Countdown warning beeps & auto-stop at 00:00
  useEffect(() => {
    if (raceStatus !== "running" || timerMode !== "countdown") return;

    const remSecs = Math.ceil(remainingMs / 1000);
    if (remSecs > 0 && remSecs <= 5 && lastWarnSecondRef.current !== remSecs) {
      lastWarnSecondRef.current = remSecs;
      soundSynth.playFlashCue("countdown");
    }

    if (remainingMs <= 0) {
      soundSynth.playOutcomeSound("complete");
      setAccumulatedMs(countdownLimitMs);
      setRunStartEpochMs(null);
      setRaceStatus("ended");
      setParticipants((prev) =>
        prev.map((p) =>
          p.status === "waiting"
            ? {
                ...p,
                status: "timed_out",
                finishElapsedMs: countdownLimitMs,
                finishedAtIso: new Date().toISOString(),
              }
            : p
        )
      );
      showToast("انتهى وقت المسابقة! يمكنك الآن إدخال نتائج الطلاب لحساب الفائزين.");
    }
  }, [raceStatus, timerMode, remainingMs, countdownLimitMs, showToast]);

  // Lightweight Web Audio helper for pre-countdown beeps, clock ticks & upbeat competition music
  const getAudioCtx = useCallback((): AudioContext | null => {
    if (typeof window === "undefined") return null;
    try {
      const AC =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AC) return null;
      if (!audioCtxRef.current) audioCtxRef.current = new AC();
      if (audioCtxRef.current.state === "suspended") {
        void audioCtxRef.current.resume();
      }
      return audioCtxRef.current;
    } catch {
      return null;
    }
  }, []);

  const playTone = useCallback(
    (freq: number, durationSec: number, gainPeak = 0.12, type: OscillatorType = "sine") => {
      const ctx = getAudioCtx();
      if (!ctx) return;
      try {
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, now);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.012);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + durationSec + 0.02);
      } catch {}
    },
    [getAudioCtx]
  );

  // Pre-Start Countdown Timer Effect (10 / 5 / 3 -> Go!)
  useEffect(() => {
    if (preCountdownLeft === null) return;
    if (preCountdownLeft <= 0) {
      // Go whistle!
      playTone(1046.5, 0.18, 0.18, "triangle");
      setTimeout(() => playTone(1318.5, 0.28, 0.2, "triangle"), 110);
      setPreCountdownLeft(null);
      lastWarnSecondRef.current = null;
      setRunStartEpochMs(Date.now());
      setRaceStatus("running");
      return;
    }

    // Play countdown beep (higher pitch in final 3 seconds)
    playTone(preCountdownLeft <= 3 ? 820 : 540, 0.14, 0.16, "triangle");
    const t = setTimeout(() => {
      setPreCountdownLeft((prev) => (prev !== null ? prev - 1 : null));
    }, 1000);
    return () => clearTimeout(t);
  }, [preCountdownLeft, playTone]);

  // Background Timer Audio Loop (Clock Tick OR Competitive Music) while running
  useEffect(() => {
    if (raceStatus !== "running" || audioMode === "off") return;

    if (audioMode === "tick") {
      const interval = setInterval(() => {
        playTone(980, 0.035, 0.06, "triangle");
      }, 1000);
      return () => clearInterval(interval);
    }

    // Upbeat, clean synth arpeggio pulse for competitive atmosphere
    const melody = [261.63, 329.63, 392.0, 523.25, 392.0, 329.63, 293.66, 392.0];
    const interval = setInterval(() => {
      const step = musicStepRef.current % melody.length;
      const note = melody[step];
      playTone(note, 0.16, 0.055, "triangle");
      if (step % 2 === 0) {
        playTone(130.81, 0.1, 0.05, "sine");
      }
      musicStepRef.current += 1;
    }, 420);
    return () => clearInterval(interval);
  }, [raceStatus, audioMode, playTone]);

  // Controls
  const handleStartOrResume = () => {
    if (preCountdownLeft !== null) return;
    // Trigger pre-start countdown when starting fresh from idle
    if (raceStatus === "idle" && preStartSeconds > 0) {
      getAudioCtx();
      setPreCountdownLeft(preStartSeconds);
      return;
    }
    lastWarnSecondRef.current = null;
    soundSynth.playFlashCue("ready");
    setRunStartEpochMs(Date.now());
    setRaceStatus("running");
  };

  const handleCancelPreCountdown = () => {
    setPreCountdownLeft(null);
    playFx("toggle");
  };

  // Quick Finish Button Without Name (stamps finish time immediately, name can be filled later)
  const handleQuickAnonymousFinish = () => {
    if (raceStatus === "idle") {
      showToast("ابدأ المؤقت أولاً لتسجيل وقت انتهاء المتسابق.");
      return;
    }
    const currentElapsed =
      raceStatus === "running" && runStartEpochMs
        ? accumulatedMs + Math.max(0, Date.now() - runStartEpochMs)
        : accumulatedMs;
    const stampedMs =
      timerMode === "countdown"
        ? Math.min(countdownLimitMs, Math.max(10, currentElapsed))
        : Math.max(10, currentElapsed);

    const finishedNum = finishedCount + 1;
    const newId = `pt-anon-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`;
    const newParticipant: TimerParticipant = {
      id: newId,
      name: `المتسابق #${finishedNum} (بدون اسم)`,
      isAnonymous: true,
      status: "finished",
      finishElapsedMs: stampedMs,
      correctCount: 0,
      wrongCount: 0,
      graded: false,
      finishedAtIso: new Date().toISOString(),
    };

    soundSynth.playSound("correct");
    setParticipants((prev) => [...prev, newParticipant]);
    showToast(
      `⚡ تم تثبيت انتهاء المتسابق #${finishedNum} في ${formatDurationTimer(stampedMs, {
        includeCentiseconds: true,
      })} — يمكنك كتابة اسمه لاحقاً!`
    );
  };

  const handleRenameStudent = (studentId: string, nextName: string) => {
    setParticipants((prev) =>
      prev.map((p) =>
        p.id === studentId
          ? {
              ...p,
              name: nextName,
              isAnonymous: !nextName.trim() || nextName.includes("(بدون اسم)"),
            }
          : p
      )
    );
  };

  const handlePause = () => {
    if (raceStatus !== "running" || !runStartEpochMs) return;
    const total = accumulatedMs + Math.max(0, Date.now() - runStartEpochMs);
    setAccumulatedMs(timerMode === "countdown" ? Math.min(countdownLimitMs, total) : total);
    setRunStartEpochMs(null);
    setRaceStatus("paused");
    playFx("toggle");
  };

  const handleEndCompetition = () => {
    const currentElapsed =
      raceStatus === "running" && runStartEpochMs
        ? accumulatedMs + Math.max(0, Date.now() - runStartEpochMs)
        : accumulatedMs;
    const cappedElapsed =
      timerMode === "countdown"
        ? Math.min(countdownLimitMs, currentElapsed)
        : currentElapsed;
    setAccumulatedMs(cappedElapsed);
    setRunStartEpochMs(null);
    setRaceStatus("ended");
    setParticipants((prev) =>
      prev.map((p) =>
        p.status === "waiting"
          ? {
              ...p,
              status: "finished",
              finishElapsedMs: cappedElapsed,
              finishedAtIso: new Date().toISOString(),
            }
          : p
      )
    );
    soundSynth.playOutcomeSound("complete");
    showToast("تم إنهاء المسابقة وتثبيت توقيت المشاركين.");
  };

  const handleResetTimerOnly = () => {
    lastWarnSecondRef.current = null;
    setRaceStatus("idle");
    setAccumulatedMs(0);
    setRunStartEpochMs(null);
    setParticipants((prev) =>
      prev.map((p) => ({
        ...p,
        status: "waiting",
        finishElapsedMs: null,
        finishedAtIso: undefined,
      }))
    );
    playFx("pop");
    showToast("تم تصفير المؤقت وتجهيز جميع الطلاب لجولة جديدة.");
  };

  // Add Participant(s)
  const handleAddSingleStudent = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = newStudentName.trim();
    if (!cleaned) return;
    setParticipants((prev) => [
      ...prev,
      {
        id: `pt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        name: cleaned,
        status: "waiting",
        finishElapsedMs: null,
        correctCount: 0,
        wrongCount: 0,
        graded: false,
      },
    ]);
    setNewStudentName("");
    playFx("pop");
  };

  const handleBulkAdd = () => {
    const names = bulkText
      .split(/[\n,،]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    if (names.length === 0) return;

    const added: TimerParticipant[] = names.map((name, i) => ({
      id: `pt-${Date.now()}-${i}-${Math.random().toString(36).slice(2, 5)}`,
      name,
      status: "waiting",
      finishElapsedMs: null,
      correctCount: 0,
      wrongCount: 0,
      graded: false,
    }));
    setParticipants((prev) => [...prev, ...added]);
    setBulkText("");
    setShowBulkModal(false);
    playFx("fanfare");
    showToast(`تمت إضافة ${added.length} طالب إلى قائمة المسابقة!`);
  };

  // Click Student Card -> Immediately Freeze Their Finish Time!
  const handleStampStudentFinish = (studentId: string) => {
    if (raceStatus === "idle") {
      showToast("اضغط «بدء المسابقة» لتشغيل المؤقت أولاً، ثم اضغط على اسم الطالب عند انتهائه.");
      return;
    }

    const currentElapsed =
      raceStatus === "running" && runStartEpochMs
        ? accumulatedMs + Math.max(0, Date.now() - runStartEpochMs)
        : accumulatedMs;
    const stampedMs =
      timerMode === "countdown"
        ? Math.min(countdownLimitMs, Math.max(10, currentElapsed))
        : Math.max(10, currentElapsed);

    soundSynth.playSound("correct");
    setParticipants((prev) =>
      prev.map((p) => {
        if (p.id !== studentId) return p;
        if (p.status !== "waiting") return p;
        return {
          ...p,
          status: "finished",
          finishElapsedMs: stampedMs,
          finishedAtIso: new Date().toISOString(),
        };
      })
    );
  };

  const handleUndoStudentFinish = (studentId: string) => {
    playFx("toggle");
    setParticipants((prev) =>
      prev.map((p) =>
        p.id === studentId
          ? {
              ...p,
              status: "waiting",
              finishElapsedMs: null,
              finishedAtIso: undefined,
            }
          : p
      )
    );
  };

  const handleRemoveStudent = (studentId: string) => {
    setParticipants((prev) => prev.filter((p) => p.id !== studentId));
  };

  // Scoring Helpers (Correct + Wrong + Unanswered always balanced to totalQuestions)
  const updateStudentScore = (
    studentId: string,
    field: "correct" | "wrong" | "unanswered" | "notes",
    rawVal: string
  ) => {
    setParticipants((prev) =>
      prev.map((p) => {
        if (p.id !== studentId) return p;
        if (field === "notes") {
          return { ...p, notes: rawVal };
        }
        const n = Math.max(0, Math.min(totalQuestions, parseInt(rawVal || "0", 10) || 0));
        let nextCorrect = p.correctCount;
        let nextWrong = p.wrongCount;

        if (field === "correct") {
          nextCorrect = n;
          if (nextCorrect + nextWrong > totalQuestions) {
            nextWrong = Math.max(0, totalQuestions - nextCorrect);
          }
        } else if (field === "wrong") {
          nextWrong = n;
          if (nextCorrect + nextWrong > totalQuestions) {
            nextCorrect = Math.max(0, totalQuestions - nextWrong);
          }
        } else if (field === "unanswered") {
          const maxAnswered = Math.max(0, totalQuestions - n);
          if (nextCorrect > maxAnswered) {
            nextCorrect = maxAnswered;
            nextWrong = 0;
          } else {
            nextWrong = Math.max(0, maxAnswered - nextCorrect);
          }
        }

        return {
          ...p,
          correctCount: nextCorrect,
          wrongCount: nextWrong,
          graded: true,
        };
      })
    );
  };

  // Ranked Leaderboard & Winners Computation
  const rankedEntries: RankedCompetitionEntry[] = useMemo(() => {
    const inputs: CompetitionRankEntryInput[] = participants.map((p) => {
      const safeCorrect = Math.min(totalQuestions, Math.max(0, p.correctCount));
      const safeWrong = Math.min(
        Math.max(0, totalQuestions - safeCorrect),
        Math.max(0, p.wrongCount)
      );
      const unanswered = Math.max(0, totalQuestions - safeCorrect - safeWrong);
      const hasTimed = p.finishElapsedMs !== null;
      const eligible = hasTimed || p.graded;
      const statusLabel =
        p.status === "timed_out"
          ? "انتهى الوقت"
          : p.status === "finished"
          ? p.graded
            ? "منتهٍ ومُصحّح"
            : "أنهى التوقيت"
          : p.graded
          ? "تم التصحيح"
          : "قيد الانتظار";

      return {
        id: p.id,
        studentName: p.name,
        notes: p.notes,
        totalQuestions,
        correctAnswers: safeCorrect,
        wrongAnswers: safeWrong,
        unansweredCount: unanswered,
        durationMs: p.finishElapsedMs ?? 0,
        statusLabel,
        isRankedEligible: eligible,
        completedAt: p.finishedAtIso,
      };
    });

    return rankCompetitionEntries(inputs, rankingMode, {
      includeCentiseconds: true,
    });
  }, [participants, totalQuestions, rankingMode]);

  const topThree = useMemo(
    () => rankedEntries.filter((e) => e.rank >= 1 && e.rank <= 3),
    [rankedEntries]
  );

  const finishedCount = participants.filter((p) => p.status !== "waiting").length;

  const printPages = useMemo(() => {
    if (rankedEntries.length === 0) return [[]];
    const pages: RankedCompetitionEntry[][] = [];
    pages.push(rankedEntries.slice(0, 16));
    let cursor = 16;
    while (cursor < rankedEntries.length) {
      pages.push(rankedEntries.slice(cursor, cursor + 24));
      cursor += 24;
    }
    return pages;
  }, [rankedEntries]);

  const handleExportExcel = async () => {
    if (exportingExcel || rankedEntries.length === 0) return;
    setExportingExcel(true);
    playFx("pop");
    try {
      await downloadCompetitionResultsExcelXlsx({
        title: compTitle.trim() || "بطولة الحساب الذهني المباشرة",
        subtitle:
          timerMode === "countdown"
            ? `مؤقت محدد (${targetMinutes} د ${targetSecondsExtra} ث)`
            : "مؤقت مفتوح (ساعة إيقاف)",
        rankingMode,
        totalQuestions,
        entries: rankedEntries,
        fileName: `supermind-competition-timer-${new Date().toISOString().slice(0, 10)}.xlsx`,
      });
      playFx("fanfare");
      showToast("تم تصدير جدول الفائزين والترتيب بصيغة Excel (.xlsx) بنجاح!");
    } finally {
      setExportingExcel(false);
    }
  };

  const handlePrintPdf = () => {
    playFx("pop");
    window.print();
    showToast("تم فتح نافذة الطباعة / الحفظ كـ PDF احترافي بحجم A4!");
  };

  const mainClockMs = timerMode === "countdown" ? remainingMs : liveElapsedMs;
  const isFinalTen =
    raceStatus === "running" && timerMode === "countdown" && remainingMs <= 10000;

  return (
    <PaidToolGate
      feature="competition_timer"
      toolTitle="مؤقت المسابقة المباشر وحاسبة الفائزين"
      toolSubtitle="إدارة توقيت المسابقات الحضورية والأونلاين بدقة أجزاء الثانية، وتثبيت توقيت انتهاء كل طالب بنقرة واحدة مع حساب المراكز الثلاثة الأولى وتصدير PDF وExcel."
      nextPath="/mental-arithmetic/competition-timer"
    >
      <div className="no-print max-w-[1440px] mx-auto px-3 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
        {/* Hero Banner */}
        <div className="clay-banner-lavender text-white p-6 sm:p-8 rounded-[2rem] shadow-xl space-y-5">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <Link
                  href="/mental-arithmetic"
                  className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white/15 hover:bg-white/25 text-xs font-bold transition-colors"
                >
                  <ArrowRight className="w-3.5 h-3.5" />
                  <span>العودة للحساب الذهني</span>
                </Link>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400/20 border border-amber-300/40 text-amber-200 text-xs font-black">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>إدارة التوقيت المباشر والترتيب • PDF • Excel</span>
                </span>
              </div>

              <h1 className="text-2xl sm:text-3xl font-black flex items-center gap-2.5">
                <Timer className="w-7 h-7 sm:w-8 sm:h-8 text-amber-300 shrink-0" />
                <span>مؤقت المسابقة المباشر وحاسبة الفائزين</span>
              </h1>
              <p className="text-xs sm:text-sm text-indigo-100/90 max-w-2xl leading-relaxed">
                أضف أسماء الطلاب، شغّل المؤقت الحر أو المحدد، واضغط على كل طالب فور انتهائه لتثبيت وقته بدقة أجزاء الثانية؛ ثم أدخل الإجابات الصحيحة والخاطئة ليُحسب الترتيب والفائزون وتُصدَّر النتائج كـ PDF أو Excel.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <button
                type="button"
                disabled={rankedEntries.length === 0}
                onClick={handlePrintPdf}
                className="px-4 py-3 rounded-2xl bg-amber-400 hover:bg-amber-300 disabled:opacity-50 text-slate-950 font-black text-xs inline-flex items-center gap-2 shadow-lg transition-transform active:scale-95"
              >
                <Printer className="w-4 h-4" />
                <span>تصدير / طباعة PDF</span>
              </button>
              <button
                type="button"
                disabled={exportingExcel || rankedEntries.length === 0}
                onClick={handleExportExcel}
                className="px-4 py-3 rounded-2xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-slate-950 font-black text-xs inline-flex items-center gap-2 shadow-lg transition-transform active:scale-95"
              >
                {exportingExcel ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <FileSpreadsheet className="w-4 h-4" />
                )}
                <span>تصدير Excel</span>
              </button>
            </div>
          </div>
        </div>

        {notice && (
          <div className="p-3.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-300 dark:border-emerald-700 text-emerald-800 dark:text-emerald-200 text-xs font-black flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{notice}</span>
          </div>
        )}

        {/* Top Row: Master Digital Clock + Competition Settings */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Live Clock & Race Actions */}
          <div className="lg:col-span-7 clay-card p-6 sm:p-7 flex flex-col justify-between gap-5 bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-900 text-white border-2 border-indigo-500/40">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-xs font-black text-amber-300">
                <Clock className="w-3.5 h-3.5" />
                <span>
                  {timerMode === "countdown"
                    ? `عد تنازلي (${targetMinutes} د ${targetSecondsExtra ? `${targetSecondsExtra} ث` : ""})`
                    : "مؤقت مفتوح (ساعة إيقاف)"}
                </span>
              </span>
              <span className="px-3 py-1 rounded-full bg-white/10 text-xs font-black">
                أنهى التوقيت: <strong className="font-mono text-emerald-300">{finishedCount}</strong> /{" "}
                <strong className="font-mono">{participants.length}</strong>
              </span>
            </div>

            {/* Quick Audio Mode Strip inside Clock Card */}
            <div className="flex flex-wrap items-center justify-center gap-1.5 text-[11px]">
              {(
                [
                  { id: "off", label: "صامت", icon: <VolumeX className="w-3.5 h-3.5" /> },
                  { id: "tick", label: "صوت الوقت", icon: <Volume2 className="w-3.5 h-3.5" /> },
                  { id: "music", label: "موسيقى حماسية", icon: <Music className="w-3.5 h-3.5" /> },
                ] as { id: TimerAudioMode; label: string; icon: React.ReactNode }[]
              ).map((a) => (
                <button
                  key={a.id}
                  type="button"
                  onClick={() => {
                    getAudioCtx();
                    setAudioMode(a.id);
                  }}
                  className={`px-3 py-1 rounded-full font-black inline-flex items-center gap-1 transition-all border ${
                    audioMode === a.id
                      ? "bg-amber-400 text-slate-950 border-amber-300"
                      : "bg-white/10 text-slate-200 border-white/15 hover:bg-white/20"
                  }`}
                >
                  {a.icon}
                  <span>{a.label}</span>
                </button>
              ))}
            </div>

            <div className="text-center py-2">
              {preCountdownLeft !== null ? (
                <div className="space-y-2 py-2">
                  <div className="text-xs sm:text-sm font-black text-amber-300 animate-pulse">
                    🔔 استعد للانطلاق...
                  </div>
                  <div
                    dir="ltr"
                    className="text-7xl sm:text-8xl font-mono font-black text-amber-300 drop-shadow-lg animate-bounce"
                  >
                    {preCountdownLeft}
                  </div>
                  <button
                    type="button"
                    onClick={handleCancelPreCountdown}
                    className="px-4 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-xs font-bold text-white"
                  >
                    إلغاء العد التنازلي
                  </button>
                </div>
              ) : (
                <>
                  <div
                    dir="ltr"
                    className={`text-5xl sm:text-7xl font-mono font-black tracking-wider tabular-nums transition-colors ${
                      isFinalTen
                        ? "text-rose-400 animate-pulse"
                        : raceStatus === "running"
                        ? "text-emerald-300"
                        : raceStatus === "ended"
                        ? "text-amber-300"
                        : "text-white"
                    }`}
                  >
                    {formatDurationTimer(mainClockMs, { includeCentiseconds: true })}
                  </div>
                  {timerMode === "countdown" && liveElapsedMs > 0 && (
                    <div className="mt-2 text-xs font-mono text-slate-300">
                      الوقت المنقضي الفعلي: {formatDurationTimer(liveElapsedMs, { includeCentiseconds: true })}
                    </div>
                  )}
                </>
              )}
            </div>

            {/* Quick Anonymous Finish Stamp Button Right Next to the Timer! */}
            {(raceStatus === "running" || raceStatus === "paused") && (
              <div className="flex justify-center">
                <button
                  type="button"
                  onClick={handleQuickAnonymousFinish}
                  className="w-full sm:w-auto px-6 py-3.5 rounded-2xl bg-gradient-to-r from-cyan-400 to-sky-500 hover:from-cyan-300 hover:to-sky-400 text-slate-950 font-black text-sm shadow-xl inline-flex items-center justify-center gap-2 transition-transform active:scale-95 border-2 border-white/40"
                >
                  <Zap className="w-5 h-5 fill-current" />
                  <span>انتهاء متسابق بدون اسم الآن (#{finishedCount + 1})</span>
                </button>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-center gap-2.5">
              {raceStatus !== "running" ? (
                <button
                  type="button"
                  onClick={handleStartOrResume}
                  className="px-7 py-3.5 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-sm inline-flex items-center gap-2 shadow-lg transition-transform active:scale-95"
                >
                  <Play className="w-4 h-4 fill-current" />
                  <span>
                    {raceStatus === "paused"
                      ? "استئناف المسابقة"
                      : raceStatus === "ended"
                      ? "متابعة التوقيت"
                      : "بدء المسابقة الآن"}
                  </span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handlePause}
                  className="px-6 py-3.5 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-sm inline-flex items-center gap-2 shadow-lg transition-transform active:scale-95"
                >
                  <Pause className="w-4 h-4 fill-current" />
                  <span>إيقاف مؤقت</span>
                </button>
              )}

              {(raceStatus === "running" || raceStatus === "paused") && (
                <button
                  type="button"
                  onClick={handleEndCompetition}
                  className="px-5 py-3.5 rounded-2xl bg-rose-600 hover:bg-rose-500 text-white font-black text-xs sm:text-sm inline-flex items-center gap-2 shadow-lg"
                >
                  <Flag className="w-4 h-4" />
                  <span>إنهاء الجولة للجميع</span>
                </button>
              )}

              <button
                type="button"
                onClick={handleResetTimerOnly}
                className="px-4 py-3.5 rounded-2xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs inline-flex items-center gap-1.5 border border-white/15"
              >
                <RotateCcw className="w-4 h-4" />
                <span>تصفير المؤقت</span>
              </button>
            </div>
          </div>

          {/* Competition Config Card */}
          <div className="lg:col-span-5 clay-card p-5 space-y-4">
            <h2 className="text-sm sm:text-base font-black text-slate-900 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-2.5">
              إعدادات البطولة وعدد الأسئلة
            </h2>

            <div className="space-y-1">
              <label className="text-[11px] font-black text-slate-600 dark:text-slate-300 block">
                اسم المسابقة / التحدي
              </label>
              <input
                type="text"
                value={compTitle}
                onChange={(e) => setCompTitle(e.target.value)}
                className="clay-input w-full px-3 py-2 text-xs font-bold"
              />
            </div>

            {/* Timer Type */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-black text-slate-600 dark:text-slate-300 block">
                نظام المؤقت
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  disabled={raceStatus === "running"}
                  onClick={() => setTimerMode("countdown")}
                  className={`py-2 px-2 rounded-xl text-xs font-black border transition-all disabled:opacity-60 ${
                    timerMode === "countdown"
                      ? "bg-brand-600 text-white border-brand-600"
                      : "bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700"
                  }`}
                >
                  تحديد وقت (عد تنازلي)
                </button>
                <button
                  type="button"
                  disabled={raceStatus === "running"}
                  onClick={() => setTimerMode("stopwatch")}
                  className={`py-2 px-2 rounded-xl text-xs font-black border transition-all disabled:opacity-60 ${
                    timerMode === "stopwatch"
                      ? "bg-brand-600 text-white border-brand-600"
                      : "bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700"
                  }`}
                >
                  مؤقت مفتوح (تصاعدي)
                </button>
              </div>

              {/* Pre-Start Countdown Selector (0 / 3 / 5 / 10 seconds with warning beeps) */}
              <div className="space-y-1.5 pt-2">
                <label className="text-[11px] font-black text-slate-600 dark:text-slate-300 block">
                  عد تنازلي تنبيهي قبل البدء (مع صوت)
                </label>
                <div className="grid grid-cols-4 gap-1.5">
                  {([0, 3, 5, 10] as PreStartSeconds[]).map((sec) => (
                    <button
                      key={`pre-${sec}`}
                      type="button"
                      disabled={raceStatus === "running" || preCountdownLeft !== null}
                      onClick={() => setPreStartSeconds(sec)}
                      className={`py-1.5 px-1 rounded-xl text-[11px] font-black border transition-all disabled:opacity-60 ${
                        preStartSeconds === sec
                          ? "bg-amber-500 text-slate-950 border-amber-500"
                          : "bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700"
                      }`}
                    >
                      {sec === 0 ? "بدون" : `${sec} ثوانٍ`}
                    </button>
                  ))}
                </div>
              </div>

              {timerMode === "countdown" && (
                <div className="pt-1.5 space-y-2">
                  <div className="flex flex-wrap gap-1.5">
                    {PRESET_MINUTES.map((m) => (
                      <button
                        key={m}
                        type="button"
                        disabled={raceStatus === "running"}
                        onClick={() => {
                          setTargetMinutes(m);
                          setTargetSecondsExtra(0);
                        }}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-black border disabled:opacity-60 ${
                          targetMinutes === m && targetSecondsExtra === 0
                            ? "bg-indigo-600 text-white border-indigo-600"
                            : "bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700"
                        }`}
                      >
                        {m} د
                      </button>
                    ))}
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[11px] font-bold text-slate-500">دقائق:</span>
                      <input
                        type="number"
                        min={0}
                        max={120}
                        disabled={raceStatus === "running"}
                        value={targetMinutes}
                        onChange={(e) =>
                          setTargetMinutes(Math.max(0, Math.min(120, Number(e.target.value) || 0)))
                        }
                        className="clay-input w-full px-2.5 py-1.5 text-xs font-mono font-black"
                      />
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-[11px] font-bold text-slate-500">ثوانٍ:</span>
                      <input
                        type="number"
                        min={0}
                        max={59}
                        disabled={raceStatus === "running"}
                        value={targetSecondsExtra}
                        onChange={(e) =>
                          setTargetSecondsExtra(
                            Math.max(0, Math.min(59, Number(e.target.value) || 0))
                          )
                        }
                        className="clay-input w-full px-2.5 py-1.5 text-xs font-mono font-black"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Challenge Total Questions (entered ONCE) */}
            <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <label className="text-[11px] font-black text-slate-700 dark:text-slate-200">
                  عدد أسئلة التحدي (يُحدد مرة واحدة للجميع):
                </label>
                <input
                  type="number"
                  min={1}
                  max={500}
                  value={totalQuestions}
                  onChange={(e) =>
                    setTotalQuestions(Math.max(1, Math.min(500, Number(e.target.value) || 1)))
                  }
                  className="w-20 h-8 text-center rounded-xl bg-white dark:bg-slate-900 border border-indigo-300 dark:border-indigo-700 text-xs font-mono font-black"
                />
              </div>
              <div className="flex flex-wrap gap-1.5">
                {PRESET_QUESTIONS.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => setTotalQuestions(q)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-mono font-black border ${
                      totalQuestions === q
                        ? "bg-emerald-600 text-white border-emerald-600"
                        : "bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700"
                    }`}
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Add Participants Strip */}
        <div className="clay-card p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h2 className="text-sm sm:text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
              <Users className="w-4 h-4 text-brand-600" />
              <span>إضافة الطلاب المشاركين (اضغط على الطالب لإيقاف توقيته فور انتهائه)</span>
            </h2>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setShowBulkModal(true)}
                className="px-3.5 py-2 rounded-xl bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-200 border border-indigo-200 dark:border-indigo-800 font-black text-xs inline-flex items-center gap-1.5"
              >
                <ListPlus className="w-4 h-4" />
                <span>إضافة قائمة أسماء دفعة واحدة</span>
              </button>
              {participants.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setParticipants([]);
                    showToast("تم مسح قائمة المشاركين.");
                  }}
                  className="px-3 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 font-bold text-xs inline-flex items-center gap-1"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>مسح الكل</span>
                </button>
              )}
            </div>
          </div>

          <form onSubmit={handleAddSingleStudent} className="flex flex-col sm:flex-row gap-2.5">
            <input
              type="text"
              value={newStudentName}
              onChange={(e) => setNewStudentName(e.target.value)}
              placeholder="اكتب اسم الطالب ثم اضغط Enter أو زر إضافة..."
              className="clay-input flex-1 px-4 py-2.5 text-sm font-bold"
            />
            <button
              type="submit"
              className="px-6 py-2.5 rounded-2xl bg-brand-600 hover:bg-brand-500 text-white font-black text-xs sm:text-sm inline-flex items-center justify-center gap-2 shadow-sm shrink-0"
            >
              <UserPlus className="w-4 h-4" />
              <span>إضافة طالب</span>
            </button>
          </form>

          {/* Interactive Student Cards Grid */}
          {participants.length === 0 ? (
            <div className="p-8 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border-2 border-dashed border-slate-300 dark:border-slate-700 text-center space-y-1.5">
              <div className="text-3xl">⏱️</div>
              <div className="text-sm font-black text-slate-700 dark:text-slate-200">
                أضف أسماء الطلاب المشاركين هنا
              </div>
              <p className="text-xs text-slate-500">
                بمجرد بدء المؤقت، يكفي النقر على بطاقة أي طالب ليُثبّت توقيته فوراً وتفتح خانات درجاته.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {participants.map((p, idx) => {
                const isFinished = p.status !== "waiting";
                const unanswered = Math.max(0, totalQuestions - p.correctCount - p.wrongCount);

                return (
                  <div
                    key={p.id}
                    className={`rounded-2xl border-2 p-4 flex flex-col justify-between gap-3 transition-all ${
                      isFinished
                        ? "bg-emerald-50/60 dark:bg-emerald-950/20 border-emerald-400 dark:border-emerald-700 shadow-xs"
                        : raceStatus === "running"
                        ? "bg-white dark:bg-slate-900 border-indigo-400 shadow-md"
                        : "bg-slate-50/70 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700"
                    }`}
                  >
                    {/* Clickable Stop-Timer Zone */}
                    <div className="flex items-start justify-between gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          isFinished ? undefined : handleStampStudentFinish(p.id)
                        }
                        className={`flex-1 text-right rounded-xl p-2 -m-1 transition-all ${
                          !isFinished
                            ? "hover:bg-indigo-50 dark:hover:bg-indigo-950/50 cursor-pointer"
                            : "cursor-default"
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <span className="w-6 h-6 rounded-full bg-slate-900 text-white text-[11px] font-mono font-black flex items-center justify-center shrink-0">
                            {idx + 1}
                          </span>
                          {editingNameId === p.id || p.isAnonymous ? (
                            <input
                              type="text"
                              value={p.isAnonymous && p.name.includes("(بدون اسم)") ? "" : p.name}
                              placeholder={`اكتب اسم المتسابق #${idx + 1} هنا...`}
                              onClick={(e) => e.stopPropagation()}
                              onChange={(e) => handleRenameStudent(p.id, e.target.value)}
                              onBlur={() => setEditingNameId(null)}
                              className="flex-1 min-w-0 px-2.5 py-1 rounded-lg border-2 border-amber-400 bg-white dark:bg-slate-900 text-xs sm:text-sm font-black text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500"
                            />
                          ) : (
                            <div className="flex items-center gap-1.5 min-w-0 flex-1">
                              <span className="text-base font-black text-slate-900 dark:text-white truncate">
                                {p.name}
                              </span>
                              <span
                                role="button"
                                tabIndex={0}
                                title="تعديل الاسم"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setEditingNameId(p.id);
                                }}
                                onKeyDown={(e) => {
                                  if (e.key === "Enter") {
                                    e.stopPropagation();
                                    setEditingNameId(p.id);
                                  }
                                }}
                                className="p-1 rounded-md text-slate-400 hover:text-brand-600 hover:bg-brand-50 transition-colors shrink-0"
                              >
                                <Pencil className="w-3.5 h-3.5" />
                              </span>
                            </div>
                          )}
                        </div>

                        <div className="mt-2 flex flex-wrap items-center gap-2">
                          {isFinished && p.finishElapsedMs !== null ? (
                            <span className="px-3 py-1 rounded-full bg-emerald-600 text-white text-xs font-mono font-black inline-flex items-center gap-1.5">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>
                                {formatDurationTimer(p.finishElapsedMs, {
                                  includeCentiseconds: true,
                                })}
                              </span>
                            </span>
                          ) : (
                            <span
                              className={`px-3 py-1 rounded-full text-xs font-black inline-flex items-center gap-1.5 ${
                                raceStatus === "running"
                                  ? "bg-indigo-600 text-white animate-pulse"
                                  : "bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200"
                              }`}
                            >
                              <Timer className="w-3.5 h-3.5" />
                              <span>
                                {raceStatus === "running"
                                  ? "اضغط هنا فور الانتهاء لإيقاف التوقيت!"
                                  : "جاهز للسباق"}
                              </span>
                            </span>
                          )}
                        </div>
                      </button>

                      <div className="flex items-center gap-1 shrink-0">
                        {isFinished && (
                          <button
                            type="button"
                            onClick={() => handleUndoStudentFinish(p.id)}
                            title="تراجع وإعادة تشغيل توقيت الطالب"
                            className="p-1.5 rounded-lg bg-amber-100 hover:bg-amber-200 text-amber-800"
                          >
                            <Undo2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => handleRemoveStudent(p.id)}
                          title="حذف الطالب"
                          className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* Scoring Inputs (Correct / Wrong / Unanswered out of totalQuestions) */}
                    <div className="pt-2.5 border-t border-slate-200/80 dark:border-slate-700 grid grid-cols-3 gap-2">
                      <div>
                        <label className="text-[10px] font-black text-emerald-700 dark:text-emerald-300 block mb-1">
                          الصحيحة
                        </label>
                        <input
                          type="number"
                          min={0}
                          max={totalQuestions}
                          value={p.correctCount}
                          onChange={(e) =>
                            updateStudentScore(p.id, "correct", e.target.value)
                          }
                          className="w-full px-2 py-1.5 rounded-xl border border-emerald-300 dark:border-emerald-700 bg-white dark:bg-slate-900 text-center font-mono font-black text-xs text-emerald-800 dark:text-emerald-200"
                        />
                      </div>

                      <div>
                        <label className="text-[10px] font-black text-rose-700 dark:text-rose-300 block mb-1">
                          الخاطئة
                        </label>
                        <input
                          type="number"
                          min={0}
                          max={totalQuestions}
                          value={p.wrongCount}
                          onChange={(e) =>
                            updateStudentScore(p.id, "wrong", e.target.value)
                          }
                          className="w-full px-2 py-1.5 rounded-xl border border-rose-300 dark:border-rose-700 bg-white dark:bg-slate-900 text-center font-mono font-black text-xs text-rose-700 dark:text-rose-300"
                        />
                      </div>

                      <div>
                        <label className="text-[10px] font-black text-slate-500 block mb-1">
                          غير المحلولة
                        </label>
                        <input
                          type="number"
                          min={0}
                          max={totalQuestions}
                          value={unanswered}
                          onChange={(e) =>
                            updateStudentScore(p.id, "unanswered", e.target.value)
                          }
                          className="w-full px-2 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 text-center font-mono font-black text-xs text-slate-700 dark:text-slate-200"
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Live Winners Podium & Sequential Ranking Table */}
        {participants.length > 0 && (
          <div className="clay-card p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-3.5">
              <div className="space-y-0.5">
                <h2 className="text-base sm:text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
                  <Trophy className="w-5 h-5 text-amber-500" />
                  <span>نتائج البطولة والترتيب التسلسلي للفائزين</span>
                </h2>
                <p className="text-xs text-slate-500">
                  يُحسب الفائزون تلقائياً حسب الإجابات الصحيحة والوقت المستغرق بدقة أجزاء الثانية
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl text-[11px] font-black">
                  <Scale className="w-3.5 h-3.5 text-brand-600 mx-1" />
                  <button
                    type="button"
                    onClick={() => setRankingMode("official")}
                    className={`px-2.5 py-1.5 rounded-lg ${
                      rankingMode === "official"
                        ? "bg-brand-600 text-white"
                        : "text-slate-600 dark:text-slate-300"
                    }`}
                  >
                    الأعلى صحة ثم الأسرع
                  </button>
                  <button
                    type="button"
                    onClick={() => setRankingMode("net_score")}
                    className={`px-2.5 py-1.5 rounded-lg ${
                      rankingMode === "net_score"
                        ? "bg-brand-600 text-white"
                        : "text-slate-600 dark:text-slate-300"
                    }`}
                  >
                    صافي (الصحيحة − الخاطئة)
                  </button>
                </div>
              </div>
            </div>

            {/* Top 3 Winners Podium */}
            {topThree.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {topThree.map((w) => {
                  const tone =
                    w.rank === 1
                      ? "bg-gradient-to-br from-amber-50 to-yellow-100/70 dark:from-amber-950/40 dark:to-amber-900/20 border-amber-400"
                      : w.rank === 2
                      ? "bg-gradient-to-br from-slate-50 to-slate-200/70 dark:from-slate-800 dark:to-slate-900 border-slate-400"
                      : "bg-gradient-to-br from-orange-50 to-amber-100/60 dark:from-orange-950/40 dark:to-slate-900 border-orange-400";
                  return (
                    <div key={w.id} className={`p-5 rounded-2xl border-2 shadow-sm space-y-2 ${tone}`}>
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-black text-slate-900 dark:text-white">
                          {w.rankBadgeText}
                        </span>
                        <span className="px-2.5 py-0.5 rounded-full bg-white/80 dark:bg-slate-900 font-mono text-xs font-black text-emerald-700 dark:text-emerald-300">
                          {w.accuracy}%
                        </span>
                      </div>
                      <div className="text-lg font-black text-slate-950 dark:text-white truncate">
                        {w.studentName}
                      </div>
                      <div className="flex flex-wrap items-center gap-3 text-xs font-mono font-bold text-slate-700 dark:text-slate-300">
                        <span className="text-emerald-700 dark:text-emerald-300">
                          ✓ {w.correctAnswers}/{w.totalQuestions}
                        </span>
                        <span className="text-rose-600 dark:text-rose-400">
                          ✕ {w.wrongAnswers}
                        </span>
                        <span>⏱ {w.durationMs > 0 ? w.formattedTime : "—"}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Sequential Full Leaderboard Table */}
            <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-700">
              <table className="w-full text-right border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="bg-slate-900 text-white font-black">
                    <th className="py-3 px-3 text-center">المركز</th>
                    <th className="py-3 px-3">اسم الطالب</th>
                    <th className="py-3 px-3 text-center">الوقت المستغرق</th>
                    <th className="py-3 px-3 text-center">الصحيحة</th>
                    <th className="py-3 px-3 text-center">الخاطئة</th>
                    <th className="py-3 px-3 text-center">غير المحلولة</th>
                    <th className="py-3 px-3 text-center">الدقة %</th>
                    <th className="py-3 px-3 text-center">الحالة</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {rankedEntries.map((row) => (
                    <tr
                      key={row.id}
                      className={
                        row.rank === 1
                          ? "bg-amber-50/70 dark:bg-amber-950/20 font-black"
                          : row.rank === 2
                          ? "bg-slate-50 dark:bg-slate-800/40 font-bold"
                          : row.rank === 3
                          ? "bg-orange-50/50 dark:bg-orange-950/15 font-bold"
                          : "bg-white dark:bg-slate-900"
                      }
                    >
                      <td className="py-2.5 px-3 text-center font-black">{row.rankBadgeText}</td>
                      <td className="py-2.5 px-3 font-black text-slate-900 dark:text-white">
                        {row.studentName}
                      </td>
                      <td className="py-2.5 px-3 text-center font-mono font-bold text-slate-700 dark:text-slate-200">
                        {row.durationMs > 0 ? row.formattedTime : "—"}
                      </td>
                      <td className="py-2.5 px-3 text-center font-mono font-black text-emerald-700 dark:text-emerald-400">
                        {row.correctAnswers}
                      </td>
                      <td className="py-2.5 px-3 text-center font-mono font-bold text-rose-600 dark:text-rose-400">
                        {row.wrongAnswers}
                      </td>
                      <td className="py-2.5 px-3 text-center font-mono text-slate-600 dark:text-slate-400">
                        {row.unansweredCount}
                      </td>
                      <td className="py-2.5 px-3 text-center font-mono font-black text-indigo-700 dark:text-indigo-300">
                        {row.accuracy}%
                      </td>
                      <td className="py-2.5 px-3 text-center text-xs font-bold text-slate-600 dark:text-slate-300">
                        {row.statusLabel}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Bulk Paste Names Modal */}
      {showBulkModal && (
        <div
          className="no-print fixed inset-0 z-[130] flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-md"
          onClick={() => setShowBulkModal(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            dir="rtl"
            className="w-full max-w-lg rounded-3xl bg-white dark:bg-slate-900 border-2 border-indigo-400/60 shadow-2xl p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-black text-slate-900 dark:text-white">
                إضافة مجموعة أسماء دفعة واحدة
              </h3>
              <button
                type="button"
                onClick={() => setShowBulkModal(false)}
                className="p-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-slate-500">
              اكتب أو الصق أسماء الطلاب (كل اسم في سطر مستقل أو مفصولاً بفاصلة):
            </p>
            <textarea
              rows={7}
              value={bulkText}
              onChange={(e) => setBulkText(e.target.value)}
              placeholder={"أحمد علي\nسارة محمد\nمصطفى حسين\nفاطمة كريم"}
              className="clay-input w-full p-3 text-sm font-bold"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowBulkModal(false)}
                className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-bold"
              >
                إلغاء
              </button>
              <button
                type="button"
                onClick={handleBulkAdd}
                className="px-5 py-2 rounded-xl bg-brand-600 hover:bg-brand-500 text-white text-xs font-black"
              >
                إضافة الأسماء الآن
              </button>
            </div>
          </div>
        </div>
      )}

      {/* A4 Printable PDF Portal (Zero Blank Pages) */}
      {mounted &&
        createPortal(
          <div
            id="worksheet-print-root"
            className="worksheet-print-only-portal hidden print:block"
          >
            {printPages.map((pageRows, pageIdx) => {
              const pageNumber = pageIdx + 1;
              return (
                <article
                  key={`timer-print-p-${pageNumber}`}
                  dir="rtl"
                  className="worksheet-print-page w-[210mm] h-[294mm] bg-white text-slate-900 p-[8mm] flex flex-col justify-between gap-3 overflow-hidden"
                >
                  <div className="space-y-3">
                    {pageNumber === 1 ? (
                      <>
                        <div className="rounded-2xl bg-indigo-700 text-white px-5 py-3 flex items-center justify-between">
                          <div>
                            <div className="text-[10px] font-bold text-indigo-100">
                              منصة برنامج العقل الخارق (SUPER MIND) — كشف الفائزين والترتيب الرسمي
                            </div>
                            <h2 className="text-lg font-black">{compTitle}</h2>
                          </div>
                          <div className="text-left text-xs font-bold">
                            <div>التاريخ: {new Date().toLocaleDateString("ar-IQ")}</div>
                            <div>
                              المشاركون: {rankedEntries.length} • الأسئلة: {totalQuestions}
                            </div>
                          </div>
                        </div>

                        {topThree.length > 0 && (
                          <div className="grid grid-cols-3 gap-2.5">
                            {topThree.map((w) => (
                              <div
                                key={`tp-w-${w.id}`}
                                className="rounded-xl border-2 border-amber-400 bg-amber-50/50 p-2.5 space-y-1"
                              >
                                <div className="text-xs font-black text-slate-900">
                                  {w.rankBadgeText}
                                </div>
                                <div className="text-sm font-black text-indigo-950 truncate">
                                  {w.studentName}
                                </div>
                                <div className="text-[11px] font-mono font-bold text-slate-700">
                                  صحيح: {w.correctAnswers}/{w.totalQuestions} ({w.accuracy}%) • وقت:{" "}
                                  {w.durationMs > 0 ? w.formattedTime : "—"}
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </>
                    ) : (
                      <div className="px-3 py-2 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-between text-xs font-black">
                        <span>{compTitle}</span>
                        <span>تتمة الترتيب التسلسلي</span>
                      </div>
                    )}

                    <table className="w-full text-right border-collapse text-[11px] border border-slate-300">
                      <thead>
                        <tr className="bg-slate-900 text-white font-black">
                          <th className="py-2 px-2 border border-slate-700 text-center">المركز</th>
                          <th className="py-2 px-2 border border-slate-700">اسم الطالب</th>
                          <th className="py-2 px-2 border border-slate-700 text-center">الوقت</th>
                          <th className="py-2 px-2 border border-slate-700 text-center">الصحيحة</th>
                          <th className="py-2 px-2 border border-slate-700 text-center">الخاطئة</th>
                          <th className="py-2 px-2 border border-slate-700 text-center">غير المحلولة</th>
                          <th className="py-2 px-2 border border-slate-700 text-center">الدقة %</th>
                        </tr>
                      </thead>
                      <tbody>
                        {pageRows.map((row) => (
                          <tr
                            key={`tp-row-${row.id}`}
                            className={row.rank >= 1 && row.rank <= 3 ? "bg-amber-50 font-black" : "bg-white"}
                          >
                            <td className="py-1.5 px-2 border border-slate-300 text-center font-black">
                              {row.rankBadgeText}
                            </td>
                            <td className="py-1.5 px-2 border border-slate-300 font-bold">
                              {row.studentName}
                            </td>
                            <td className="py-1.5 px-2 border border-slate-300 text-center font-mono">
                              {row.durationMs > 0 ? row.formattedTime : "—"}
                            </td>
                            <td className="py-1.5 px-2 border border-slate-300 text-center font-mono font-bold text-emerald-700">
                              {row.correctAnswers}
                            </td>
                            <td className="py-1.5 px-2 border border-slate-300 text-center font-mono text-rose-600">
                              {row.wrongAnswers}
                            </td>
                            <td className="py-1.5 px-2 border border-slate-300 text-center font-mono">
                              {row.unansweredCount}
                            </td>
                            <td className="py-1.5 px-2 border border-slate-300 text-center font-mono font-bold">
                              {row.accuracy}%
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <footer className="worksheet-a4-footer pt-1.5 border-t border-slate-300 flex items-center justify-between text-[10px] font-bold text-slate-600">
                    <span>
                      منصة برنامج العقل الخارق (SUPER MIND) —{" "}
                      <strong dir="ltr" className="text-indigo-700 font-mono">
                        https://supermindiq.com
                      </strong>
                    </span>
                    <span className="font-mono">
                      صفحة {pageNumber} من {printPages.length}
                    </span>
                  </footer>
                </article>
              );
            })}
          </div>,
          document.body
        )}
    </PaidToolGate>
  );
}
