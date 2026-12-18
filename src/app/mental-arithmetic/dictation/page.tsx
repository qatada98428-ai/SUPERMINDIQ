"use client";

import React, { useState, useMemo, useRef, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  Headphones,
  Volume2,
  VolumeX,
  Play,
  Square,
  RefreshCw,
  ArrowRight,
  Eye,
  EyeOff,
  Copy,
  CheckCircle2,
  Sparkles,
  Sliders,
  ListOrdered,
  SkipForward,
  Mic,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import { soundSynth } from "@/lib/audio-synthesizer";
import {
  ArithmeticLevel,
  CLOUD_VOICE_FEMALE_URI,
  CLOUD_VOICE_MALE_URI,
  CLOUD_VOICE_MALE_2_URI,
  formatTermSpeechText,
  numberToArabicWords,
  numberToEnglishWords,
  prefetchCloudSpeech,
  speakCustomText,
  speakSorobanNumberAsync,
  stopActiveSpeech,
  warmupSpeechEngine,
} from "@/lib/soroban-engine";
import { SpeechPreferences } from "@/lib/speech-engine";
import {
  DIGITS_LABELS,
  LEVEL_LABELS,
  MUL_TIER_LABELS,
  MultiplicationDivisionTier,
  WorksheetOperationType,
  WorksheetQuestion,
  generateWorksheetQuestions,
} from "@/lib/worksheet-engine";

type VoiceProfileId = "ar_female" | "ar_male" | "ar_male_2" | "en_female";

interface VoiceProfileOption {
  id: VoiceProfileId;
  label: string;
  lang: "arabic" | "english";
  voiceUri: string;
}

const VOICE_PROFILES: VoiceProfileOption[] = [
  {
    id: "ar_female",
    label: "عربي — صوت أنثوي نقي",
    lang: "arabic",
    voiceUri: CLOUD_VOICE_FEMALE_URI,
  },
  {
    id: "ar_male",
    label: "عربي — صوت ذكوري وقور",
    lang: "arabic",
    voiceUri: CLOUD_VOICE_MALE_URI,
  },
  {
    id: "ar_male_2",
    label: "عربي — صوت شبابي حيوي",
    lang: "arabic",
    voiceUri: CLOUD_VOICE_MALE_2_URI,
  },
  {
    id: "en_female",
    label: "English — Clear Female",
    lang: "english",
    voiceUri: CLOUD_VOICE_FEMALE_URI,
  },
];

const SPEED_PRESETS = [
  { label: "بطيء", ms: 1300 },
  { label: "متوسط", ms: 900 },
  { label: "سريع", ms: 620 },
  { label: "فائق", ms: 440 },
];

const COUNT_PRESETS = [5, 10, 15, 20, 30, 50];
const TERMS_PRESETS = [3, 4, 5, 7, 10, 12, 15];

function buildMulDivSpeechPrompt(
  q: WorksheetQuestion,
  lang: "arabic" | "english"
): string {
  const a = q.numbers[0] ?? 0;
  const b = q.numbers[1] ?? 0;
  if (lang === "english") {
    const aW = numberToEnglishWords(a);
    const bW = numberToEnglishWords(b);
    return q.operation === "division"
      ? `${aW} divided by ${bW}`
      : `${aW} times ${bW}`;
  }
  const aW = numberToArabicWords(a);
  const bW = numberToArabicWords(b);
  return q.operation === "division" ? `${aW} تقسيم ${bW}` : `${aW} ضرب ${bW}`;
}

export default function DictationGeneratorPage() {
  const { playFx } = useApp();

  // Generator Settings
  const [operation, setOperation] = useState<WorksheetOperationType>("soroban");
  const [level, setLevel] = useState<ArithmeticLevel>("simple");
  const [targetRules, setTargetRules] = useState<number[]>([]);
  const [digitsCount, setDigitsCount] = useState<number>(1);
  const [termsCount, setTermsCount] = useState<number>(5);
  const [allowSubtraction, setAllowSubtraction] = useState<boolean>(true);
  const [mulTier, setMulTier] = useState<MultiplicationDivisionTier>("1x1");
  const [questionCount, setQuestionCount] = useState<number>(10);

  // Generated Batch (populated on client mount to avoid SSR/hydration random mismatch)
  const [questions, setQuestions] = useState<WorksheetQuestion[]>([]);

  // Display Modes
  const [showAnswers, setShowAnswers] = useState<boolean>(true);
  const [blindListeningMode, setBlindListeningMode] = useState<boolean>(false);
  const [revealedIds, setRevealedIds] = useState<Record<number, boolean>>({});
  const [copiedNotice, setCopiedNotice] = useState<string | null>(null);

  // Audio Dictation Settings & Live Playback State
  const [voiceProfileId, setVoiceProfileId] = useState<VoiceProfileId>("ar_female");
  const [speedMs, setSpeedMs] = useState<number>(900);
  const [betweenQuestionsSec, setBetweenQuestionsSec] = useState<number>(4);
  const [playingQuestionId, setPlayingQuestionId] = useState<number | null>(null);
  const [playingTermIdx, setPlayingTermIdx] = useState<number | null>(null);
  const [isAutoPlayingAll, setIsAutoPlayingAll] = useState<boolean>(false);

  const playbackTokenRef = useRef<number>(0);
  const playingQuestionIdRef = useRef<number | null>(null);
  const pauseTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const cancelSpeechRef = useRef<(() => void) | null>(null);

  const selectedVoice = useMemo(
    () => VOICE_PROFILES.find((v) => v.id === voiceProfileId) || VOICE_PROFILES[0],
    [voiceProfileId]
  );

  const stopPlayback = useCallback(() => {
    playbackTokenRef.current += 1;
    playingQuestionIdRef.current = null;
    if (pauseTimerRef.current) {
      clearTimeout(pauseTimerRef.current);
      pauseTimerRef.current = null;
    }
    if (cancelSpeechRef.current) {
      cancelSpeechRef.current();
      cancelSpeechRef.current = null;
    }
    stopActiveSpeech();
    setPlayingQuestionId(null);
    setPlayingTermIdx(null);
    setIsAutoPlayingAll(false);
  }, []);

  useEffect(() => {
    setQuestions(
      generateWorksheetQuestions(
        [
          {
            id: "dict-init",
            operation: "soroban",
            count: 10,
            digitsCount: 1,
            level: "simple",
            targetRules: [],
            termsCount: 5,
            allowSubtraction: true,
          },
        ],
        { orderMode: "sequential", choicesCount: 4 }
      )
    );
    return () => {
      playbackTokenRef.current += 1;
      playingQuestionIdRef.current = null;
      if (pauseTimerRef.current) clearTimeout(pauseTimerRef.current);
      if (cancelSpeechRef.current) cancelSpeechRef.current();
      stopActiveSpeech();
    };
  }, []);

  const buildRuleSummary = useMemo(() => {
    if (operation === "multiplication" || operation === "division") {
      return MUL_TIER_LABELS[mulTier];
    }
    const digitName = DIGITS_LABELS[digitsCount] || `${digitsCount} مراتب`;
    const lvlName = LEVEL_LABELS[level] || level;
    const rulePart =
      (level === "complex_5" || level === "complex_10") && targetRules.length > 0
        ? ` (قاعدة ${targetRules.join("، ")})`
        : "";
    return `${digitName} • ${lvlName}${rulePart} • ${termsCount} عمليات`;
  }, [operation, mulTier, digitsCount, level, targetRules, termsCount]);

  const regenerateQuestions = useCallback(
    (overrides?: {
      op?: WorksheetOperationType;
      lvl?: ArithmeticLevel;
      rules?: number[];
      digits?: number;
      terms?: number;
      sub?: boolean;
      tier?: MultiplicationDivisionTier;
      cnt?: number;
    }) => {
      stopPlayback();
      const op = overrides?.op ?? operation;
      const lvl = overrides?.lvl ?? level;
      const rules = overrides?.rules ?? targetRules;
      const digits = overrides?.digits ?? digitsCount;
      const terms = overrides?.terms ?? termsCount;
      const sub = overrides?.sub ?? allowSubtraction;
      const tier = overrides?.tier ?? mulTier;
      const cnt = Math.max(1, Math.min(200, overrides?.cnt ?? questionCount));

      const next = generateWorksheetQuestions(
        [
          {
            id: "dict-grp",
            operation: op,
            count: cnt,
            digitsCount: digits,
            level: lvl,
            targetRules: rules,
            termsCount: terms,
            allowSubtraction: sub,
            mulTier: tier,
          },
        ],
        { orderMode: "sequential", choicesCount: 4 }
      );
      setQuestions(next);
      setRevealedIds({});
    },
    [
      stopPlayback,
      operation,
      level,
      targetRules,
      digitsCount,
      termsCount,
      allowSubtraction,
      mulTier,
      questionCount,
    ]
  );

  // Speaks strictly the question (NEVER the answer)
  const playSingleQuestion = useCallback(
    (
      q: WorksheetQuestion,
      opts?: { chainToNext?: boolean; fullQueue?: WorksheetQuestion[] }
    ) => {
      if (!soundSynth.getPreferences().masterEnabled) {
        soundSynth.setPreferences({ masterEnabled: true });
      }
      warmupSpeechEngine();
      stopPlayback();

      const token = ++playbackTokenRef.current;
      const voice = selectedVoice;
      const speechOverrides: Partial<SpeechPreferences> = {
        voiceMode: voice.lang,
        voiceUriAr: voice.lang === "arabic" ? voice.voiceUri : CLOUD_VOICE_FEMALE_URI,
        voiceUriEn: voice.lang === "english" ? voice.voiceUri : CLOUD_VOICE_FEMALE_URI,
        speechVolume: 1,
      };

      playingQuestionIdRef.current = q.id;
      setPlayingQuestionId(q.id);
      setPlayingTermIdx(0);
      if (opts?.chainToNext) {
        setIsAutoPlayingAll(true);
      }

      const finishQuestion = () => {
        if (playbackTokenRef.current !== token) return;
        setPlayingTermIdx(null);

        if (opts?.chainToNext && opts.fullQueue) {
          const idxInQueue = opts.fullQueue.findIndex((item) => item.id === q.id);
          const nextQ =
            idxInQueue >= 0 && idxInQueue + 1 < opts.fullQueue.length
              ? opts.fullQueue[idxInQueue + 1]
              : null;
          if (nextQ) {
            pauseTimerRef.current = setTimeout(() => {
              if (playbackTokenRef.current === token) {
                playSingleQuestion(nextQ, {
                  chainToNext: true,
                  fullQueue: opts.fullQueue,
                });
              }
            }, betweenQuestionsSec * 1000);
            return;
          }
        }

        playingQuestionIdRef.current = null;
        setPlayingQuestionId(null);
        setIsAutoPlayingAll(false);
      };

      if (q.operation === "multiplication" || q.operation === "division") {
        const promptText = buildMulDivSpeechPrompt(q, voice.lang);
        prefetchCloudSpeech([promptText], voice.lang, "female");
        cancelSpeechRef.current = speakCustomText(promptText, voice.lang, {
          rate: speedMs <= 550 ? 1.25 : speedMs >= 1150 ? 0.92 : 1.05,
          force: true,
          onComplete: finishQuestion,
        });
        return;
      }

      // Soroban series: prefetch all term phrases immediately, then speak strictly one-by-one
      const phrases = q.numbers.map((n) => formatTermSpeechText(n, voice.lang));
      const gender =
        voice.id === "ar_male"
          ? "male"
          : voice.id === "ar_male_2"
          ? "male_2"
          : "female";
      prefetchCloudSpeech(phrases, voice.lang, gender);

      const speakStep = (stepIdx: number) => {
        if (playbackTokenRef.current !== token) return;
        if (stepIdx >= q.numbers.length) {
          finishQuestion();
          return;
        }

        setPlayingTermIdx(stepIdx);
        const term = q.numbers[stepIdx];
        const minWait = Math.max(360, speedMs);

        cancelSpeechRef.current = speakSorobanNumberAsync(term, voice.lang, {
          speedMs,
          minVisibleMs: minWait,
          maxWaitMs: 5000,
          overrides: speechOverrides,
          onComplete: () => {
            if (playbackTokenRef.current !== token) return;
            const gapMs = Math.max(80, Math.round(speedMs * 0.22));
            pauseTimerRef.current = setTimeout(() => {
              speakStep(stepIdx + 1);
            }, gapMs);
          },
        });
      };

      speakStep(0);
    },
    [stopPlayback, selectedVoice, speedMs, betweenQuestionsSec]
  );

  const toggleRule = (ruleNum: number) => {
    playFx("toggle");
    const nextRules = targetRules.includes(ruleNum)
      ? targetRules.filter((r) => r !== ruleNum)
      : [...targetRules, ruleNum].sort((a, b) => a - b);
    setTargetRules(nextRules);
    regenerateQuestions({ rules: nextRules });
  };

  const handleCopyAll = async () => {
    const lines = questions.map((q) => {
      const expr =
        q.operation === "soroban"
          ? q.numbers
              .map((n, i) => (i === 0 ? `${n}` : n < 0 ? `-${Math.abs(n)}` : `+${n}`))
              .join("  ")
          : q.expressionText;
      return `س ${q.id}:  ${expr}   =   ${q.correctAnswer}`;
    });
    const text = `منصة العقل الخارق (SUPER MIND) — أسئلة السماع (${buildRuleSummary})\n\n${lines.join(
      "\n"
    )}`;
    try {
      await navigator.clipboard.writeText(text);
      playFx("fanfare");
      setCopiedNotice("تم نسخ جميع الأسئلة مع إجاباتها المحلولة!");
      setTimeout(() => setCopiedNotice(null), 3500);
    } catch {
      setCopiedNotice("تعذر النسخ التلقائي.");
    }
  };

  return (
    <div className="max-w-[1400px] mx-auto px-3 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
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
                <Mic className="w-3.5 h-3.5" />
                <span>يقرأ السؤال فقط — بدون نطق الإجابة</span>
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-black flex items-center gap-2.5">
              <Headphones className="w-7 h-7 sm:w-8 sm:h-8 text-amber-300 shrink-0" />
              <span>مولّد أسئلة السماع الاحترافي</span>
            </h1>
            <p className="text-xs sm:text-sm text-indigo-100/90 max-w-2xl leading-relaxed">
              حدّد القاعدة، عدد المراتب، عدد العمليات، وعدد الأسئلة (10 أو 20 أو أي عدد)، لتحصل فوراً على أسئلة محلولة بالكامل مع زر تشغيل صوتي لكل سؤال ينطق السؤال فقط دون الإجابة.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                playFx("pop");
                regenerateQuestions();
              }}
              className="px-4 py-3 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs inline-flex items-center gap-2 shadow-lg transition-transform active:scale-95"
            >
              <RefreshCw className="w-4 h-4" />
              <span>توليد أسئلة جديدة</span>
            </button>

            {isAutoPlayingAll || playingQuestionId !== null ? (
              <button
                type="button"
                onClick={stopPlayback}
                className="px-4 py-3 rounded-2xl bg-rose-500 hover:bg-rose-400 text-white font-black text-xs inline-flex items-center gap-2 shadow-lg transition-transform active:scale-95"
              >
                <Square className="w-4 h-4 fill-current" />
                <span>إيقاف الصوت</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  if (questions.length > 0) {
                    playSingleQuestion(questions[0], {
                      chainToNext: true,
                      fullQueue: questions,
                    });
                  }
                }}
                className="px-4 py-3 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs inline-flex items-center gap-2 shadow-lg transition-transform active:scale-95"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>تشغيل الكل بالتسلسل</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleCopyAll}
              className="px-4 py-3 rounded-2xl bg-white/15 hover:bg-white/25 border border-white/25 text-white font-black text-xs inline-flex items-center gap-2 transition-colors"
            >
              <Copy className="w-4 h-4" />
              <span>نسخ مع الحلول</span>
            </button>
          </div>
        </div>
      </div>

      {copiedNotice && (
        <div className="p-3.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-300 dark:border-emerald-700 text-emerald-800 dark:text-emerald-200 text-xs font-black flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{copiedNotice}</span>
        </div>
      )}

      {/* Main Layout: Generator Controls + Generated Solved Questions */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Controls Sidebar */}
        <aside className="xl:col-span-4 space-y-5">
          {/* Card 1: Rule, Places, Operations & Question Count */}
          <div className="clay-card p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <h2 className="text-sm sm:text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
                <Sliders className="w-4 h-4 text-brand-600" />
                <span>إعدادات القاعدة والمراتب</span>
              </h2>
              <span className="px-2.5 py-0.5 rounded-full bg-brand-100 dark:bg-brand-950/60 text-brand-700 dark:text-brand-300 text-[11px] font-black">
                {questions.length} سؤال
              </span>
            </div>

            {/* Operation Type */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-black text-slate-600 dark:text-slate-300 block">
                نوع المسائل
              </label>
              <div className="grid grid-cols-3 gap-1.5">
                {[
                  { id: "soroban" as const, label: "السوروبان" },
                  { id: "multiplication" as const, label: "الضرب" },
                  { id: "division" as const, label: "القسمة" },
                ].map((op) => (
                  <button
                    key={op.id}
                    type="button"
                    onClick={() => {
                      playFx("toggle");
                      const nextTier: MultiplicationDivisionTier =
                        op.id === "division" ? "div_basic" : "1x1";
                      setOperation(op.id);
                      if (op.id !== "soroban") setMulTier(nextTier);
                      regenerateQuestions({ op: op.id, tier: nextTier });
                    }}
                    className={`py-2 rounded-xl text-xs font-black border transition-all ${
                      operation === op.id
                        ? "bg-brand-600 text-white border-brand-600 shadow-xs"
                        : "bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700"
                    }`}
                  >
                    {op.label}
                  </button>
                ))}
              </div>
            </div>

            {operation === "soroban" ? (
              <>
                {/* Soroban Rule */}
                <div className="space-y-1.5">
                  <label className="text-[11px] font-black text-slate-600 dark:text-slate-300 block">
                    القاعدة
                  </label>
                  <select
                    value={level}
                    onChange={(e) => {
                      const nextLvl = e.target.value as ArithmeticLevel;
                      setLevel(nextLvl);
                      setTargetRules([]);
                      regenerateQuestions({ lvl: nextLvl, rules: [] });
                    }}
                    className="clay-input w-full px-3 py-2.5 text-xs font-bold"
                  >
                    <option value="simple">بسيط (مباشر بدون مكملات)</option>
                    <option value="complex_5">مركب 5 (أصدقاء 5)</option>
                    <option value="complex_10">مركب 10 (أصدقاء 10)</option>
                    <option value="mixed">مركب 5 و 10</option>
                    <option value="general">عام شامل</option>
                  </select>
                </div>

                {(level === "complex_5" || level === "complex_10") && (
                  <div className="space-y-1.5">
                    <span className="text-[10px] font-black text-slate-500 block">
                      تخصيص قاعدة محددة (اتركه فارغاً لجميع القواعد):
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {(level === "complex_5"
                        ? [1, 2, 3, 4]
                        : [1, 2, 3, 4, 5, 6, 7, 8, 9]
                      ).map((r) => {
                        const active = targetRules.includes(r);
                        return (
                          <button
                            key={r}
                            type="button"
                            onClick={() => toggleRule(r)}
                            className={`w-8 h-8 rounded-xl text-xs font-black border transition-all ${
                              active
                                ? "bg-brand-600 text-white border-brand-600"
                                : "bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700"
                            }`}
                          >
                            {r}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Digits / Places */}
                <div className="space-y-1.5">
                  <label className="text-[11px] font-black text-slate-600 dark:text-slate-300 block">
                    عدد المراتب (الخانات)
                  </label>
                  <div className="grid grid-cols-4 gap-1.5">
                    {[
                      { v: 1, label: "آحاد (1)" },
                      { v: 2, label: "عشرات (2)" },
                      { v: 3, label: "مئات (3)" },
                      { v: 4, label: "ألوف (4)" },
                    ].map((d) => (
                      <button
                        key={d.v}
                        type="button"
                        onClick={() => {
                          playFx("toggle");
                          setDigitsCount(d.v);
                          regenerateQuestions({ digits: d.v });
                        }}
                        className={`py-2 px-1 rounded-xl text-[11px] font-black border transition-all ${
                          digitsCount === d.v
                            ? "bg-indigo-600 text-white border-indigo-600 shadow-xs"
                            : "bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700"
                        }`}
                      >
                        {d.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Number of Operations (Terms) */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label className="text-[11px] font-black text-slate-600 dark:text-slate-300">
                      عدد العمليات في السؤال
                    </label>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          const next = Math.max(2, termsCount - 1);
                          setTermsCount(next);
                          regenerateQuestions({ terms: next });
                        }}
                        className="w-7 h-7 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-black text-sm"
                      >
                        −
                      </button>
                      <input
                        type="number"
                        min={2}
                        max={20}
                        value={termsCount}
                        onChange={(e) => {
                          const next = Math.max(2, Math.min(20, Number(e.target.value) || 2));
                          setTermsCount(next);
                          regenerateQuestions({ terms: next });
                        }}
                        className="w-12 h-7 text-center rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs font-mono font-black"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const next = Math.min(20, termsCount + 1);
                          setTermsCount(next);
                          regenerateQuestions({ terms: next });
                        }}
                        className="w-7 h-7 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-black text-sm"
                      >
                        +
                      </button>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {TERMS_PRESETS.map((t) => (
                      <button
                        key={`t-${t}`}
                        type="button"
                        onClick={() => {
                          setTermsCount(t);
                          regenerateQuestions({ terms: t });
                        }}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-mono font-black border ${
                          termsCount === t
                            ? "bg-indigo-600 text-white border-indigo-600"
                            : "bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700"
                        }`}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </div>

                <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-700 dark:text-slate-300 cursor-pointer pt-1">
                  <input
                    type="checkbox"
                    checked={allowSubtraction}
                    onChange={(e) => {
                      const val = e.target.checked;
                      setAllowSubtraction(val);
                      regenerateQuestions({ sub: val });
                    }}
                    className="rounded border-slate-300 text-brand-600"
                  />
                  <span>تضمين عمليات الطرح مع الجمع</span>
                </label>
              </>
            ) : (
              <div className="space-y-1.5">
                <label className="text-[11px] font-black text-slate-600 dark:text-slate-300 block">
                  مستوى {operation === "division" ? "القسمة" : "الضرب"}
                </label>
                <select
                  value={mulTier}
                  onChange={(e) => {
                    const nextTier = e.target.value as MultiplicationDivisionTier;
                    setMulTier(nextTier);
                    regenerateQuestions({ tier: nextTier });
                  }}
                  className="clay-input w-full px-3 py-2.5 text-xs font-bold"
                >
                  {Object.entries(MUL_TIER_LABELS)
                    .filter(([k]) =>
                      operation === "division" ? k.startsWith("div") : !k.startsWith("div")
                    )
                    .map(([key, label]) => (
                      <option key={key} value={key}>
                        {label}
                      </option>
                    ))}
                </select>
              </div>
            )}

            {/* Total Questions Count */}
            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-[11px] font-black text-slate-600 dark:text-slate-300">
                  عدد الأسئلة المطلوبة (1 – 200)
                </label>
                <input
                  type="number"
                  min={1}
                  max={200}
                  value={questionCount}
                  onChange={(e) => {
                    const cnt = Math.max(1, Math.min(200, Number(e.target.value) || 1));
                    setQuestionCount(cnt);
                    regenerateQuestions({ cnt });
                  }}
                  className="w-16 h-8 text-center rounded-xl bg-white dark:bg-slate-900 border border-indigo-300 dark:border-indigo-700 text-xs font-mono font-black"
                />
              </div>
              <div className="flex flex-wrap gap-1.5">
                {COUNT_PRESETS.map((c) => (
                  <button
                    key={`cnt-${c}`}
                    type="button"
                    onClick={() => {
                      playFx("toggle");
                      setQuestionCount(c);
                      regenerateQuestions({ cnt: c });
                    }}
                    className={`px-3 py-1 rounded-lg text-[11px] font-mono font-black border ${
                      questionCount === c
                        ? "bg-emerald-600 text-white border-emerald-600"
                        : "bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700"
                    }`}
                  >
                    {c} سؤال
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Card 2: Audio Dictation Controls */}
          <div className="clay-card p-5 space-y-4">
            <h2 className="text-sm sm:text-base font-black text-slate-900 dark:text-white flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
              <Volume2 className="w-4 h-4 text-emerald-600" />
              <span>إعدادات الصوت والإملاء السماعي</span>
            </h2>

            {/* Voice Selection */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-black text-slate-600 dark:text-slate-300 block">
                صوت القراءة
              </label>
              <select
                value={voiceProfileId}
                onChange={(e) => setVoiceProfileId(e.target.value as VoiceProfileId)}
                className="clay-input w-full px-3 py-2.5 text-xs font-bold"
              >
                {VOICE_PROFILES.map((vp) => (
                  <option key={vp.id} value={vp.id}>
                    {vp.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Speed Control */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-[11px] font-black text-slate-600 dark:text-slate-300">
                <span>سرعة نطق الأرقام</span>
                <span className="font-mono text-brand-700 dark:text-brand-300">
                  {(speedMs / 1000).toFixed(2)} ثانية
                </span>
              </div>
              <div className="grid grid-cols-4 gap-1.5">
                {SPEED_PRESETS.map((sp) => (
                  <button
                    key={sp.ms}
                    type="button"
                    onClick={() => setSpeedMs(sp.ms)}
                    className={`py-1.5 rounded-xl text-[11px] font-black border ${
                      speedMs === sp.ms
                        ? "bg-brand-600 text-white border-brand-600"
                        : "bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700"
                    }`}
                  >
                    {sp.label}
                  </button>
                ))}
              </div>
              <input
                type="range"
                min={400}
                max={2000}
                step={50}
                value={speedMs}
                onChange={(e) => setSpeedMs(Number(e.target.value))}
                className="w-full accent-brand-600 cursor-pointer"
              />
            </div>

            {/* Pause Between Questions (Auto-Play) */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-[11px] font-black text-slate-600 dark:text-slate-300">
                <span className="inline-flex items-center gap-1">
                  <SkipForward className="w-3.5 h-3.5 text-emerald-600" />
                  <span>فاصل الانتقال بين الأسئلة (عند تشغيل الكل)</span>
                </span>
                <span className="font-mono text-emerald-700 dark:text-emerald-300">
                  {betweenQuestionsSec} ث
                </span>
              </div>
              <input
                type="range"
                min={2}
                max={10}
                step={1}
                value={betweenQuestionsSec}
                onChange={(e) => setBetweenQuestionsSec(Number(e.target.value))}
                className="w-full accent-emerald-600 cursor-pointer"
              />
            </div>

            {/* Display Toggles */}
            <div className="pt-2 border-t border-slate-100 dark:border-slate-800 grid grid-cols-1 gap-2">
              <button
                type="button"
                onClick={() => setShowAnswers((v) => !v)}
                className={`py-2.5 px-3 rounded-xl text-xs font-black border flex items-center justify-center gap-2 transition-all ${
                  showAnswers
                    ? "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-200 border-emerald-400"
                    : "bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700"
                }`}
              >
                {showAnswers ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                <span>
                  {showAnswers ? "إجابات الأسئلة ظاهرة (انقر للإخفاء)" : "إجابات الأسئلة مخفية (انقر للإظهار)"}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setBlindListeningMode((v) => !v)}
                className={`py-2.5 px-3 rounded-xl text-xs font-black border flex items-center justify-center gap-2 transition-all ${
                  blindListeningMode
                    ? "bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-200 border-amber-400"
                    : "bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700"
                }`}
              >
                {blindListeningMode ? (
                  <VolumeX className="w-4 h-4" />
                ) : (
                  <Sparkles className="w-4 h-4" />
                )}
                <span>
                  {blindListeningMode
                    ? "وضع السماع الخالص: الأرقام مخفية"
                    : "تفعيل وضع السماع الخالص (إخفاء الأرقام)"}
                </span>
              </button>
            </div>
          </div>
        </aside>

        {/* Questions & Audio Grid */}
        <section className="xl:col-span-8 space-y-4">
          {/* Active Status & Summary Bar */}
          <div className="clay-card p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs sm:text-sm font-black text-slate-800 dark:text-slate-100">
              <ListOrdered className="w-4 h-4 text-brand-600 shrink-0" />
              <span>{buildRuleSummary}</span>
            </div>

            {playingQuestionId !== null ? (
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-indigo-600 text-white text-xs font-black animate-pulse">
                <Volume2 className="w-4 h-4" />
                <span>
                  جاري قراءة السؤال رقم {playingQuestionId} فقط (دون الإجابة)
                </span>
              </div>
            ) : (
              <span className="text-[11px] font-bold text-slate-500">
                اضغط «تشغيل الصوت» على أي سؤال لسماع المسألة دون نطق الحل
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {questions.map((q) => {
              const isPlaying = playingQuestionId === q.id;
              const isAnswerVisible = showAnswers || Boolean(revealedIds[q.id]);

              return (
                <article
                  key={q.id}
                  className={`clay-card p-4 flex flex-col justify-between gap-3.5 transition-all border-2 ${
                    isPlaying
                      ? "border-indigo-500 ring-2 ring-indigo-300/60 shadow-lg"
                      : "border-transparent"
                  }`}
                >
                  {/* Card Header: Question Number + Play Audio Button */}
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-3 py-1 rounded-full bg-indigo-600 text-white text-xs font-black">
                      سؤال {q.id}
                    </span>

                    <button
                      type="button"
                      data-playing={isPlaying ? "true" : "false"}
                      aria-label={isPlaying ? `إيقاف سؤال ${q.id}` : `تشغيل صوت سؤال ${q.id}`}
                      onClick={() => {
                        if (isPlaying || playingQuestionIdRef.current === q.id) {
                          stopPlayback();
                        } else {
                          playSingleQuestion(q);
                        }
                      }}
                      className={`px-3 py-1.5 rounded-xl text-xs font-black inline-flex items-center gap-1.5 transition-all ${
                        isPlaying
                          ? "bg-rose-600 hover:bg-rose-500 text-white shadow-sm"
                          : "bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-950/60 dark:hover:bg-indigo-900/70 text-indigo-700 dark:text-indigo-200 border border-indigo-200 dark:border-indigo-800"
                      }`}
                    >
                      {isPlaying ? (
                        <>
                          <Square className="w-3.5 h-3.5 fill-current" />
                          <span>إيقاف</span>
                        </>
                      ) : (
                        <>
                          <Volume2 className="w-3.5 h-3.5" />
                          <span>تشغيل الصوت</span>
                        </>
                      )}
                    </button>
                  </div>

                  {/* Question Body */}
                  {blindListeningMode ? (
                    <div className="py-5 px-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-dashed border-slate-300 dark:border-slate-700 text-center space-y-1">
                      <Headphones className="w-5 h-5 mx-auto text-indigo-500" />
                      <div className="text-[11px] font-black text-slate-600 dark:text-slate-300">
                        استمع للسؤال بالصوت واحسب ذهنياً
                      </div>
                    </div>
                  ) : q.operation === "soroban" ? (
                    <div
                      dir="ltr"
                      className="py-2.5 px-2 rounded-2xl bg-slate-50/90 dark:bg-slate-900/50 border border-slate-200/80 dark:border-slate-800 flex flex-wrap items-center justify-center gap-1.5"
                    >
                      {q.numbers.map((num, idx) => {
                        const isTermActive = isPlaying && playingTermIdx === idx;
                        const label =
                          idx === 0
                            ? `${num}`
                            : num < 0
                            ? `-${Math.abs(num)}`
                            : `+${num}`;
                        return (
                          <span
                            key={idx}
                            className={`px-2 py-1 rounded-lg font-mono font-black text-sm tabular-nums transition-all ${
                              isTermActive
                                ? "bg-amber-400 text-slate-950 scale-110 shadow-sm"
                                : num < 0 && idx > 0
                                ? "bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border border-rose-200/70 dark:border-rose-800/60"
                                : "bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700"
                            }`}
                          >
                            {label}
                          </span>
                        );
                      })}
                    </div>
                  ) : (
                    <div
                      dir="ltr"
                      className="py-3 px-3 rounded-2xl bg-slate-50/90 dark:bg-slate-900/50 border border-slate-200/80 dark:border-slate-800 text-center font-mono font-black text-base text-slate-900 dark:text-white"
                    >
                      {q.expressionText} = ?
                    </div>
                  )}

                  {/* Solved Answer Footer */}
                  <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold text-slate-500">
                      الجواب المحلول:
                    </span>
                    {isAnswerVisible ? (
                      <span
                        dir="ltr"
                        className="px-3.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/50 border-2 border-emerald-500/80 text-emerald-800 dark:text-emerald-200 font-mono font-black text-sm"
                      >
                        {q.correctAnswer}
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() =>
                          setRevealedIds((prev) => ({ ...prev, [q.id]: true }))
                        }
                        className="px-3 py-1 rounded-full bg-slate-100 hover:bg-emerald-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-700 text-[11px] font-black inline-flex items-center gap-1"
                      >
                        <Eye className="w-3 h-3" />
                        <span>إظهار الحل</span>
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
