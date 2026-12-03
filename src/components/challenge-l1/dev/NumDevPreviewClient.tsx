"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  Shuffle,
  Lightbulb,
  CheckCircle2,
  XCircle,
  ShieldCheck,
  Eye,
  Smartphone,
  Tablet,
  Monitor,
  Globe,
  Code2,
  Sparkles,
  BookOpen,
  ArrowRight,
} from "lucide-react";
import type {
  ChallengeExplanation,
  ChallengeOptionId,
  ChallengePoints,
  ChallengeQuestionPublic,
} from "@/lib/challenge-l1/types";
import { VisualSceneRenderer } from "@/components/challenge-l1/visuals/VisualSceneRenderer";
import { useApp } from "@/context/AppContext";
import { triggerClayCelebration } from "@/lib/celebrations";

interface ScenarioOption {
  id: string;
  nameAr: string;
  nameEn: string;
}

interface TemplateEntry {
  id: string;
  nameAr: string;
  ruleAr: string;
  scenarios: readonly ScenarioOption[];
}

interface PracticeResponse {
  mode: "practice";
  question: ChallengeQuestionPublic;
  practiceMeta: {
    seed: string;
    templateNameAr: string;
    ruleAr: string;
    scenarios: ScenarioOption[];
    hintsAr: [string, string, string];
    hintsEn: [string, string, string];
  };
  qaInspector: {
    valid: boolean;
    issues: { code: string; field: string; message: string }[];
    solverMatchingOptionIds: string[];
    solverNotes: string;
    mathFingerprint: string;
    displayFingerprint: string;
    version: string;
  };
}

interface AnswerCheckResponse {
  isCorrect: boolean;
  selectedOptionId: ChallengeOptionId;
  correctOptionId: ChallengeOptionId;
  explanation: ChallengeExplanation;
}

type ViewportPreset = "full" | "768" | "375" | "320";

export default function NumDevPreviewClient({
  templates,
}: {
  templates: readonly TemplateEntry[];
}) {
  const { playFx } = useApp();

  const [templateId, setTemplateId] = useState<string>(templates[0]?.id || "L1-NUM-01");
  const [scenarioId, setScenarioId] = useState<string>(
    templates[0]?.scenarios[0]?.id || ""
  );
  const [points, setPoints] = useState<ChallengePoints>(3);
  const [seed, setSeed] = useState<string>("demo-num-01");
  const [lang, setLang] = useState<"ar" | "en">("ar");
  const [previewMode, setPreviewMode] = useState<"practice" | "exam-public">("practice");
  const [viewport, setViewport] = useState<ViewportPreset>("full");

  const [loading, setLoading] = useState<boolean>(false);
  const [practiceData, setPracticeData] = useState<PracticeResponse | null>(null);
  const [examPublicPayload, setExamPublicPayload] = useState<{
    mode: string;
    question: ChallengeQuestionPublic;
  } | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Interactive practice state
  const [revealedHints, setRevealedHints] = useState<number>(0);
  const [selectedOption, setSelectedOption] = useState<ChallengeOptionId | null>(null);
  const [answerResult, setAnswerResult] = useState<AnswerCheckResponse | null>(null);
  const [showQaPanel, setShowQaPanel] = useState<boolean>(false);

  const activeTemplate =
    templates.find((t) => t.id === templateId) || templates[0];

  const fetchPreview = useCallback(
    async (params: {
      tpl: string;
      scen: string;
      pts: ChallengePoints;
      sd: string;
      mode: "practice" | "exam-public";
    }) => {
      setLoading(true);
      setErrorMsg(null);
      setRevealedHints(0);
      setSelectedOption(null);
      setAnswerResult(null);

      try {
        const qs = new URLSearchParams({
          templateId: params.tpl,
          scenarioId: params.scen,
          points: String(params.pts),
          seed: params.sd,
          mode: params.mode,
        });
        const res = await fetch(`/api/challenge-l1/dev-preview?${qs.toString()}`, {
          cache: "no-store",
        });
        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }
        const json = await res.json();
        if (params.mode === "exam-public") {
          setExamPublicPayload(json);
        } else {
          setPracticeData(json);
        }
      } catch (err) {
        setErrorMsg(
          err instanceof Error ? err.message : "تعذر جلب السؤال من خادم المعاينة"
        );
      } finally {
        setLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    void fetchPreview({
      tpl: templateId,
      scen: scenarioId,
      pts: points,
      sd: seed,
      mode: previewMode,
    });
  }, [templateId, scenarioId, points, seed, previewMode, fetchPreview]);

  const handleTemplateChange = (nextTplId: string) => {
    const found = templates.find((t) => t.id === nextTplId);
    setTemplateId(nextTplId);
    setScenarioId(found?.scenarios[0]?.id || "");
    playFx("click");
  };

  const handleRandomSeed = () => {
    playFx("pop");
    const nextSeed = `l1-${Math.random().toString(36).slice(2, 9)}`;
    setSeed(nextSeed);
  };

  const handleAnswerClick = async (optId: ChallengeOptionId) => {
    if (previewMode === "exam-public") {
      // In exam-public mode, allow selecting/changing answer without revealing truth!
      playFx("click");
      setSelectedOption(optId);
      return;
    }

    if (answerResult || !practiceData) return;
    setSelectedOption(optId);

    try {
      const res = await fetch("/api/challenge-l1/dev-preview", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          templateId,
          scenarioId,
          points,
          seed: practiceData.practiceMeta.seed,
          selectedOptionId: optId,
        }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const checkJson = (await res.json()) as AnswerCheckResponse;
      setAnswerResult(checkJson);
      if (checkJson.isCorrect) {
        playFx("correct");
        triggerClayCelebration("small");
      } else {
        playFx("wrong");
      }
    } catch {
      setErrorMsg("تعذر التحقق من الإجابة على الخادم.");
    }
  };

  const activeQuestion: ChallengeQuestionPublic | null =
    previewMode === "exam-public"
      ? examPublicPayload?.question || null
      : practiceData?.question || null;

  const isEn = lang === "en";

  const frameWidthClass =
    viewport === "320"
      ? "max-w-[320px]"
      : viewport === "375"
      ? "max-w-[375px]"
      : viewport === "768"
      ? "max-w-[768px]"
      : "max-w-4xl";

  return (
    <div className="max-w-6xl mx-auto px-3 sm:px-6 py-6 space-y-5">
      {/* Isolated Local Dev Banner */}
      <div className="clay-card p-4 sm:p-5 bg-gradient-to-l from-[#FFF8E6] via-white to-[#F2EEFF] dark:from-[#261E3A] dark:via-[#1B1838] dark:to-[#1F1A45] border-2 border-amber-400/60 dark:border-amber-500/40 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 flex-wrap">
            <Link
              href="/intelligence"
              onClick={() => playFx("pop")}
              className="clay-pill px-3 py-1 text-xs font-black text-brand-700 dark:text-brand-200 inline-flex items-center gap-1 hover:text-brand-600"
            >
              <ArrowRight className="w-3.5 h-3.5" />
              <span>العودة لقسم أسئلة الذكاء</span>
            </Link>
            <span className="px-2.5 py-0.5 rounded-full bg-amber-400 text-slate-950 text-[11px] font-black">
              المستوى الأول الجديد — نسخة تجريبية (محلي فقط)
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-brand-100 dark:bg-brand-900/60 text-brand-800 dark:text-brand-200 text-[11px] font-black">
              الدفعة 2 — محور NUM (5 قوالب)
            </span>
          </div>
          <h1 className="text-lg sm:text-2xl font-black text-[#1E1B3A] dark:text-white">
            SUPER MIND CHALLENGE — المستوى الأول الجديد (نسخة تجريبية)
          </h1>
        </div>

        {/* Language & Viewport Frame Switchers */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setLang((l) => (l === "ar" ? "en" : "ar"))}
            className="clay-pill px-3 py-1.5 text-xs font-black flex items-center gap-1.5 text-brand-700 dark:text-brand-200"
          >
            <Globe className="w-3.5 h-3.5" />
            <span>{lang === "ar" ? "English" : "العربية"}</span>
          </button>

          <div className="flex items-center gap-1 bg-[#F2EFFE] dark:bg-[#242146] p-1 rounded-2xl border border-[#E3DEF9] dark:border-[#37326A]">
            {(
              [
                { id: "320", label: "320px", icon: Smartphone },
                { id: "375", label: "375px", icon: Smartphone },
                { id: "768", label: "768px", icon: Tablet },
                { id: "full", label: "كامل", icon: Monitor },
              ] as const
            ).map((vp) => {
              const Icon = vp.icon;
              const active = viewport === vp.id;
              return (
                <button
                  key={vp.id}
                  type="button"
                  onClick={() => setViewport(vp.id)}
                  className={`px-2.5 py-1 rounded-xl text-[11px] font-black flex items-center gap-1 transition-all ${
                    active
                      ? "bg-brand-600 text-white shadow-sm"
                      : "text-[#5E5985] dark:text-[#C5BFEE] hover:text-brand-600"
                  }`}
                >
                  <Icon className="w-3 h-3" />
                  <span>{vp.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Controls Bar: Template, Scenario, Difficulty, Seed, Mode */}
      <div className="clay-card p-4 sm:p-5 space-y-4">
        {/* Template Pills */}
        <div className="flex flex-wrap items-center gap-2">
          {templates.map((tpl) => {
            const active = tpl.id === templateId;
            return (
              <button
                key={tpl.id}
                type="button"
                onClick={() => handleTemplateChange(tpl.id)}
                className={`px-3.5 py-2 rounded-2xl text-xs font-black transition-all flex items-center gap-1.5 ${
                  active
                    ? "clay-btn-purple !rounded-2xl shadow-md"
                    : "clay-pill text-[#4C4578] dark:text-[#D5D0F2] hover:text-brand-600"
                }`}
              >
                <span className="font-mono text-[11px] opacity-80">{tpl.id}</span>
                <span>{tpl.nameAr}</span>
              </button>
            );
          })}
        </div>

        {/* Scenario + Points + Seed + Mode */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 pt-3 border-t border-[#EBE7FA] dark:border-[#2E2A5C] items-end">
          {/* Scenario Select */}
          <div className="md:col-span-4 space-y-1">
            <label className="text-[11px] font-black text-[#5E5985] dark:text-[#C5BFEE] block">
              السيناريو ({activeTemplate?.scenarios.length || 0} سيناريوهات):
            </label>
            <select
              value={scenarioId}
              onChange={(e) => setScenarioId(e.target.value)}
              className="clay-input w-full px-3 py-2 text-xs font-bold"
            >
              {activeTemplate?.scenarios.map((sc) => (
                <option key={sc.id} value={sc.id}>
                  {sc.nameAr}
                </option>
              ))}
            </select>
          </div>

          {/* Points / Difficulty */}
          <div className="md:col-span-3 space-y-1">
            <label className="text-[11px] font-black text-[#5E5985] dark:text-[#C5BFEE] block">
              مستوى الصعوبة (النقاط):
            </label>
            <div className="grid grid-cols-3 gap-1.5">
              {([3, 4, 5] as const).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPoints(p)}
                  className={`py-2 rounded-xl text-xs font-black transition-all ${
                    points === p
                      ? "bg-amber-400 text-slate-950 shadow-sm"
                      : "clay-pill text-[#5E5985] dark:text-[#D5D0F2]"
                  }`}
                >
                  {p} نقاط
                </button>
              ))}
            </div>
          </div>

          {/* Seed & New Question */}
          <div className="md:col-span-3 space-y-1">
            <label className="text-[11px] font-black text-[#5E5985] dark:text-[#C5BFEE] block">
              مفتاح التوليد (Seed):
            </label>
            <div className="flex items-center gap-1.5">
              <input
                type="text"
                value={seed}
                onChange={(e) => setSeed(e.target.value)}
                className="clay-input flex-1 min-w-0 px-3 py-2 text-xs font-mono"
              />
              <button
                type="button"
                onClick={handleRandomSeed}
                className="clay-btn-purple px-3 py-2 text-xs font-black flex items-center gap-1 shrink-0 !rounded-xl"
                title="توليد سؤال جديد عشوائي"
              >
                <Shuffle className="w-3.5 h-3.5" />
                <span>جديد</span>
              </button>
            </div>
          </div>

          {/* Mode Toggle */}
          <div className="md:col-span-2 space-y-1">
            <label className="text-[11px] font-black text-[#5E5985] dark:text-[#C5BFEE] block">
              نمط المعاينة:
            </label>
            <div className="grid grid-cols-2 gap-1">
              <button
                type="button"
                onClick={() => setPreviewMode("practice")}
                className={`py-2 px-1.5 rounded-xl text-[11px] font-black transition-all ${
                  previewMode === "practice"
                    ? "bg-emerald-600 text-white shadow-sm"
                    : "clay-pill text-[#5E5985] dark:text-[#D5D0F2]"
                }`}
              >
                تدريب
              </button>
              <button
                type="button"
                onClick={() => setPreviewMode("exam-public")}
                className={`py-2 px-1.5 rounded-xl text-[11px] font-black transition-all ${
                  previewMode === "exam-public"
                    ? "bg-rose-600 text-white shadow-sm"
                    : "clay-pill text-[#5E5985] dark:text-[#D5D0F2]"
                }`}
              >
                مسابقة
              </button>
            </div>
          </div>
        </div>
      </div>

      {errorMsg && (
        <div className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-300 text-rose-800 dark:text-rose-200 text-xs font-bold">
          {errorMsg}
        </div>
      )}

      {/* Question Stage Inside Selectable Viewport Frame */}
      <div
        className={`mx-auto w-full transition-all duration-300 ${frameWidthClass} ${
          viewport !== "full"
            ? "p-2 rounded-[32px] border-4 border-brand-400/50 bg-[#EDE8FD]/50 dark:bg-[#161333]/60 shadow-2xl"
            : ""
        }`}
      >
        {loading || !activeQuestion ? (
          <div className="clay-card p-10 text-center text-sm font-bold text-slate-500">
            جاري توليد السؤال والتحقق المستقل...
          </div>
        ) : (
          <div
            dir={isEn ? "ltr" : "rtl"}
            className="clay-card p-4 sm:p-6 space-y-5"
          >
            {/* Question Header Badges */}
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#ECE8FA] dark:border-[#2E295A]">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="px-3 py-1 rounded-full bg-brand-100 dark:bg-brand-900/60 text-brand-800 dark:text-brand-200 text-xs font-black font-mono">
                  {activeQuestion.templateId}
                </span>
                <span className="px-3 py-1 rounded-full bg-amber-100 dark:bg-amber-950/60 text-amber-900 dark:text-amber-200 text-xs font-black">
                  {activeQuestion.points} {isEn ? "Points" : "نقاط"}
                </span>
                {previewMode === "exam-public" && (
                  <span className="px-2.5 py-1 rounded-full bg-rose-100 dark:bg-rose-950/60 text-rose-800 dark:text-rose-200 text-[11px] font-black flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>{isEn ? "Exam Public Payload" : "حمولة مسابقة محمية (بلا حل أو تلميح)"}</span>
                  </span>
                )}
              </div>

              <span className="text-[11px] font-mono text-slate-400">
                ID: {activeQuestion.id}
              </span>
            </div>

            {/* Prompt Text */}
            <div className="p-4 rounded-2xl bg-[#F8F6FF] dark:bg-[#231F48] border border-[#E5E0FA] dark:border-[#363168] text-sm sm:text-base font-extrabold text-[#1E1B3A] dark:text-white leading-relaxed">
              {isEn
                ? activeQuestion.prompt.en || activeQuestion.prompt.ar
                : activeQuestion.prompt.ar}
            </div>

            {/* Dynamic Visual Illustration */}
            <VisualSceneRenderer visual={activeQuestion.visual} lang={lang} />

            {/* 5 Options Grid */}
            <div className="space-y-2">
              <div className="text-xs font-bold text-[#6E6A94] dark:text-[#B3AED6]">
                {isEn ? "Choose the correct answer:" : "اختر الإجابة الصحيحة:"}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
                {activeQuestion.options.map((opt) => {
                  const isSelected = selectedOption === opt.id;
                  const isCorrect = answerResult?.correctOptionId === opt.id;
                  const showResult = Boolean(answerResult && previewMode === "practice");

                  let style =
                    "bg-white dark:bg-[#231F48] border-2 border-[#E3DEF9] dark:border-[#3A3472] text-[#1E1B3A] dark:text-white hover:border-brand-500 hover:-translate-y-0.5";

                  if (showResult) {
                    if (isCorrect) {
                      style =
                        "bg-emerald-500 border-2 border-emerald-400 text-white shadow-md scale-[1.02]";
                    } else if (isSelected && !isCorrect) {
                      style =
                        "bg-rose-500 border-2 border-rose-400 text-white";
                    } else {
                      style =
                        "bg-slate-100/70 dark:bg-[#1B1836] border-2 border-transparent text-slate-400 opacity-60";
                    }
                  } else if (isSelected) {
                    style =
                      "bg-brand-600 border-2 border-brand-400 text-white shadow-md";
                  }

                  return (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={showResult}
                      onClick={() => handleAnswerClick(opt.id)}
                      className={`p-3 rounded-2xl transition-all flex items-center sm:flex-col justify-between sm:justify-center gap-2 text-start sm:text-center active:scale-95 ${style}`}
                    >
                      <span
                        className={`w-7 h-7 rounded-xl font-mono font-black text-xs flex items-center justify-center shrink-0 ${
                          isSelected || (showResult && isCorrect)
                            ? "bg-white/25 text-white"
                            : "bg-[#EFEBFD] dark:bg-[#322B66] text-brand-700 dark:text-brand-200"
                        }`}
                      >
                        {opt.id}
                      </span>
                      <span className="font-extrabold text-sm leading-snug">
                        {isEn ? opt.labelEn || opt.labelAr : opt.labelAr}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Progressive Hints (Practice Mode ONLY — hidden in Exam Public Mode) */}
            {previewMode === "practice" && practiceData && (
              <div className="pt-2 border-t border-[#ECE8FA] dark:border-[#2E295A] space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    disabled={revealedHints >= 3}
                    onClick={() => {
                      playFx("pop");
                      setRevealedHints((h) => Math.min(3, h + 1));
                    }}
                    className="clay-pill px-4 py-2 text-xs font-black text-amber-800 dark:text-amber-200 bg-amber-50 dark:bg-amber-950/50 border border-amber-300/70 flex items-center gap-1.5 disabled:opacity-45"
                  >
                    <Lightbulb className="w-4 h-4 text-amber-500" />
                    <span>
                      {revealedHints === 0
                        ? isEn
                          ? "Show Hint 1 of 3"
                          : "عرض التلميح الأول (1 من 3)"
                        : revealedHints < 3
                        ? isEn
                          ? `Show Next Hint (${revealedHints + 1} of 3)`
                          : `عرض التلميح التالي (${revealedHints + 1} من 3)`
                        : isEn
                        ? "All 3 Hints Shown"
                        : "تم عرض جميع التلميحات (3/3)"}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowQaPanel((v) => !v)}
                    className="clay-pill px-3 py-2 text-xs font-bold text-slate-600 dark:text-slate-300 flex items-center gap-1.5"
                  >
                    <Code2 className="w-3.5 h-3.5" />
                    <span>{showQaPanel ? "إخفاء فاحص QA" : "فاحص QA والمحلل المستقل"}</span>
                  </button>
                </div>

                {revealedHints > 0 && (
                  <div className="space-y-1.5">
                    {(isEn
                      ? practiceData.practiceMeta.hintsEn
                      : practiceData.practiceMeta.hintsAr
                    )
                      .slice(0, revealedHints)
                      .map((hintText, idx) => (
                        <div
                          key={idx}
                          className="p-3 rounded-xl bg-amber-50/90 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 text-xs font-bold text-amber-950 dark:text-amber-100 flex items-start gap-2"
                        >
                          <span className="px-1.5 py-0.5 rounded-md bg-amber-400 text-slate-950 font-mono font-black text-[10px] shrink-0">
                            {idx + 1}
                          </span>
                          <span>{hintText}</span>
                        </div>
                      ))}
                  </div>
                )}
              </div>
            )}

            {/* Answer Feedback & Step-by-Step Explanation (Practice Mode ONLY) */}
            {previewMode === "practice" && answerResult && (
              <div
                className={`p-4 sm:p-5 rounded-2xl border-2 space-y-3 animate-in fade-in duration-200 ${
                  answerResult.isCorrect
                    ? "bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-700"
                    : "bg-rose-50 dark:bg-rose-950/40 border-rose-300 dark:border-rose-700"
                }`}
              >
                <div className="flex items-center gap-2 font-black text-sm">
                  {answerResult.isCorrect ? (
                    <>
                      <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                      <span className="text-emerald-900 dark:text-emerald-200">
                        {isEn ? "Correct! Great thinking!" : "إجابة صحيحة! أحسنت التفكير 🎉"}
                      </span>
                    </>
                  ) : (
                    <>
                      <XCircle className="w-5 h-5 text-rose-600 dark:text-rose-400" />
                      <span className="text-rose-900 dark:text-rose-200">
                        {isEn
                          ? `Correct option is (${answerResult.correctOptionId})`
                          : `الإجابة الصحيحة هي الخيار (${answerResult.correctOptionId})`}
                      </span>
                    </>
                  )}
                </div>

                <p className="text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-100">
                  {isEn
                    ? answerResult.explanation.summaryEn || answerResult.explanation.summaryAr
                    : answerResult.explanation.summaryAr}
                </p>

                <div className="space-y-1.5 pt-2 border-t border-black/10 dark:border-white/10">
                  <div className="flex items-center gap-1.5 text-xs font-black text-brand-700 dark:text-brand-300">
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>{isEn ? "Step-by-Step Solution:" : "الشرح المتدرج خطوة بخطوة:"}</span>
                  </div>
                  <ol className="space-y-1 text-xs font-medium text-slate-700 dark:text-slate-200 list-decimal list-inside">
                    {(isEn && answerResult.explanation.stepsEn
                      ? answerResult.explanation.stepsEn
                      : answerResult.explanation.stepsAr
                    ).map((step, i) => (
                      <li key={i}>{step}</li>
                    ))}
                  </ol>
                </div>
              </div>
            )}

            {/* Exam Public Mode Security Inspector */}
            {previewMode === "exam-public" && examPublicPayload && (
              <div
                dir="ltr"
                className="p-4 rounded-2xl bg-slate-900 text-emerald-300 font-mono text-[11px] space-y-2 overflow-x-auto"
              >
                <div className="flex items-center justify-between text-amber-300 font-bold">
                  <span className="flex items-center gap-1.5">
                    <Eye className="w-3.5 h-3.5" />
                    Sanitized Exam Public JSON (Server Response)
                  </span>
                  <span>
                    correctOptionId: {"correctOptionId" in examPublicPayload.question ? "LEAK!" : "ABSENT ✓"} | seed:{" "}
                    {"seed" in examPublicPayload.question ? "LEAK!" : "ABSENT ✓"} | explanation:{" "}
                    {"explanation" in examPublicPayload.question ? "LEAK!" : "ABSENT ✓"}
                  </span>
                </div>
                <pre className="whitespace-pre-wrap break-words text-[10px] leading-relaxed text-slate-200">
                  {JSON.stringify(examPublicPayload.question, null, 2)}
                </pre>
              </div>
            )}

            {/* Dev QA Inspector Drawer */}
            {previewMode === "practice" && showQaPanel && practiceData && (
              <div
                dir="ltr"
                className="p-4 rounded-2xl bg-slate-900 text-slate-100 font-mono text-[11px] space-y-1.5"
              >
                <div className="flex items-center justify-between text-amber-300 font-bold">
                  <span className="flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5" />
                    Independent Solver & Validator Inspector (Local Dev Only)
                  </span>
                  <span className={practiceData.qaInspector.valid ? "text-emerald-400" : "text-rose-400"}>
                    {practiceData.qaInspector.valid ? "VALID ✓" : "INVALID ✗"}
                  </span>
                </div>
                <div>solverMatchingOptionIds: {JSON.stringify(practiceData.qaInspector.solverMatchingOptionIds)}</div>
                <div>solverNotes: {practiceData.qaInspector.solverNotes}</div>
                <div>mathFingerprint: {practiceData.qaInspector.mathFingerprint}</div>
                <div>displayFingerprint: {practiceData.qaInspector.displayFingerprint}</div>
                <div>version: {practiceData.qaInspector.version}</div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
