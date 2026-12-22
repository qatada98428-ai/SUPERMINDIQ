"use client";

import React, { useState, useMemo, useCallback, useEffect } from "react";
import Link from "next/link";
import {
  Printer,
  FileText,
  FileSpreadsheet,
  RefreshCw,
  Plus,
  Copy,
  Trash2,
  Sliders,
  CheckCircle2,
  Sparkles,
  BookOpen,
  ListChecks,
  PenLine,
  ArrowRight,
  Columns,
  Award,
  Palette,
  Type,
  Loader2,
  ShieldAlert,
  Infinity as InfinityIcon,
  Info,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import { useAuth } from "@/context/AuthContext";
import PaidToolGate from "@/components/subscription/PaidToolGate";
import { ArithmeticLevel } from "@/lib/soroban-engine";
import { downloadWorksheetExcelXlsx } from "@/lib/excel-export";
import { downloadWordDocx } from "@/lib/word-export";
import {
  ARABIC_OPTION_LETTERS,
  MAX_WORKSHEET_QUESTIONS,
  MUL_TIER_LABELS,
  MultiplicationDivisionTier,
  WorksheetAnswerStyle,
  WorksheetCardTheme,
  WorksheetChoicesCount,
  WorksheetLayoutStyle,
  WorksheetMetadata,
  WorksheetOperationType,
  WorksheetOrderMode,
  WorksheetPaperSize,
  WorksheetQuestion,
  WorksheetRuleGroup,
  WorksheetStyleConfig,
  WORKSHEET_PAPER_SIZES,
  buildAutoLevelDescription,
  computeAutoColumnsPerRow,
  computeWorksheetCardMetrics,
  generateWorksheetChoices,
  generateWorksheetQuestions,
  paginateWorksheetQuestions,
} from "@/lib/worksheet-engine";

const PLATFORM_URL = "https://supermindiq.com";
const ADMIN_EMAIL = "qatada98@gmail.com";
const DAILY_WORKSHEET_QUESTION_LIMIT = 100;
const MODEL_CODES = ["A", "B", "C", "D"];

function getLocalQuotaDateKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function getQuotaStorageKey(userId: string): string {
  return `supermind_ws_daily_quota_${userId}_${getLocalQuotaDateKey()}`;
}

function readDailyUsedQuestions(userId: string): number {
  if (typeof window === "undefined") return 0;
  try {
    const raw = window.localStorage.getItem(getQuotaStorageKey(userId));
    const n = Number(raw || "0");
    return Number.isFinite(n) && n >= 0 ? Math.floor(n) : 0;
  } catch {
    return 0;
  }
}

function writeDailyUsedQuestions(userId: string, used: number): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      getQuotaStorageKey(userId),
      String(Math.max(0, Math.floor(used)))
    );
  } catch {
    // ignore storage quota errors
  }
}
const CHOICES_COUNTS: WorksheetChoicesCount[] = [2, 3, 4, 5];

const NUMBER_COLOR_PRESETS = [
  { hex: "#4F46E5", label: "بنفسجي ملكي" },
  { hex: "#0284C7", label: "أزرق سماوي" },
  { hex: "#059669", label: "زمردي" },
  { hex: "#D97706", label: "كهرماني" },
  { hex: "#E11D48", label: "قرمزي" },
  { hex: "#0F172A", label: "كحلي رسمي" },
];

const TEXT_COLOR_PRESETS = [
  { hex: "#0F172A", label: "أسود فاحم" },
  { hex: "#1E3A8A", label: "أزرق داكن" },
  { hex: "#4C1D95", label: "بنفسجي غامق" },
  { hex: "#065F46", label: "أخضر داكن" },
  { hex: "#881337", label: "عنابي" },
  { hex: "#334155", label: "رمادي داكن" },
];

export default function WorksheetsStudioPage() {
  const { playFx } = useApp();
  const { user, profile, extendedProfile, role } = useAuth();

  const isAdmin = useMemo(() => {
    const emailLower = (user?.email || profile?.email || "").toLowerCase();
    return (
      role === "admin" ||
      profile?.role === "admin" ||
      emailLower === ADMIN_EMAIL
    );
  }, [role, profile?.role, profile?.email, user?.email]);

  const quotaUserId = user?.id || "guest";
  const [dailyUsedQuestions, setDailyUsedQuestions] = useState<number>(0);
  const [quotaError, setQuotaError] = useState<string>("");
  const currentSheetChargedRef = React.useRef<boolean>(false);

  useEffect(() => {
    setDailyUsedQuestions(readDailyUsedQuestions(quotaUserId));
  }, [quotaUserId]);

  const remainingDailyQuestions = isAdmin
    ? Number.POSITIVE_INFINITY
    : Math.max(0, DAILY_WORKSHEET_QUESTION_LIMIT - dailyUsedQuestions);

  const chargeQuotaIfNeeded = useCallback(
    (questionCount: number): boolean => {
      if (isAdmin) return true;
      if (currentSheetChargedRef.current) return true;
      const needed = Math.max(0, Math.floor(questionCount));
      if (needed === 0) return true;
      const currentUsed = readDailyUsedQuestions(quotaUserId);
      const remaining = Math.max(0, DAILY_WORKSHEET_QUESTION_LIMIT - currentUsed);
      if (needed > remaining) {
        setDailyUsedQuestions(currentUsed);
        setQuotaError(
          remaining === 0
            ? "لقد استنفدت حدّك اليومي (100 سؤال). يتجدد رصيدك تلقائياً غداً."
            : `عدد الأسئلة المطلوب (${needed}) يتجاوز المتبقي من رصيدك اليومي (${remaining} سؤال). قلّل عدد الأسئلة إلى ${remaining} أو أقل.`
        );
        playFx("click");
        return false;
      }
      const nextUsed = currentUsed + needed;
      writeDailyUsedQuestions(quotaUserId, nextUsed);
      setDailyUsedQuestions(nextUsed);
      setQuotaError("");
      currentSheetChargedRef.current = true;
      return true;
    },
    [isAdmin, quotaUserId, playFx]
  );

  // Header & Metadata Settings
  const [title, setTitle] = useState("ورقة تدريب احترافية في الحساب الذهني");
  const [trainerOrSchool, setTrainerOrSchool] = useState("");
  const [modelCode, setModelCode] = useState("A");
  const [timeText, setTimeText] = useState("");
  const [customTotalMarks, setCustomTotalMarks] = useState<number | null>(null);
  const [customLevelOverride, setCustomLevelOverride] = useState("");
  const [includeAnswerKey, setIncludeAnswerKey] = useState(true);

  // Formatting & Answer Style Settings
  const [answerStyle, setAnswerStyle] = useState<WorksheetAnswerStyle>("write");
  const [choicesCount, setChoicesCount] = useState<WorksheetChoicesCount>(4);
  const [layoutStyle, setLayoutStyle] = useState<WorksheetLayoutStyle>("vertical");
  const [paperSize, setPaperSize] = useState<WorksheetPaperSize>("a4");
  const [columnsMode, setColumnsMode] = useState<"auto" | "custom">("auto");
  const [customColumnsPerRow, setCustomColumnsPerRow] = useState<number>(10);
  const [orderMode, setOrderMode] = useState<WorksheetOrderMode>("sequential");

  // Professional Question Design & Typography Settings
  const [cardTheme, setCardTheme] = useState<WorksheetCardTheme>("championship");
  const [autoFontSize, setAutoFontSize] = useState<boolean>(true);
  const [questionFontSize, setQuestionFontSize] = useState<number>(13);
  const [questionNumberColor, setQuestionNumberColor] = useState<string>("#4F46E5");
  const [questionTextColor, setQuestionTextColor] = useState<string>("#0F172A");
  const [answerBoxColor, setAnswerBoxColor] = useState<string>("#059669");
  const [exportingKind, setExportingKind] = useState<"word" | "excel" | null>(null);

  // Multi-rule Groups
  const [ruleGroups, setRuleGroups] = useState<WorksheetRuleGroup[]>([
    {
      id: "ws-grp-1",
      operation: "soroban",
      count: 15,
      digitsCount: 1,
      level: "simple",
      targetRules: [],
      termsCount: 4,
      allowSubtraction: true,
    },
    {
      id: "ws-grp-2",
      operation: "soroban",
      count: 10,
      digitsCount: 1,
      level: "complex_5",
      targetRules: [4],
      termsCount: 4,
      allowSubtraction: true,
    },
  ]);

  const [questions, setQuestions] = useState<WorksheetQuestion[]>([]);
  const [exportNotice, setExportNotice] = useState<string>("");

  // Pre-fill trainer/school name cleanly if signed in
  useEffect(() => {
    if (!trainerOrSchool && (extendedProfile?.name || profile?.name)) {
      const candidate = extendedProfile?.name || profile?.name || "";
      if (candidate && candidate !== "بطل العقل الخارق") {
        setTrainerOrSchool(candidate);
      }
    }
  }, [extendedProfile?.name, profile?.name, trainerOrSchool]);

  const totalQuestionsPlanned = useMemo(
    () =>
      Math.min(
        MAX_WORKSHEET_QUESTIONS,
        ruleGroups.reduce((s, g) => s + Math.max(1, Math.floor(g.count || 1)), 0)
      ),
    [ruleGroups]
  );

  const autoLevelText = useMemo(
    () => buildAutoLevelDescription(ruleGroups),
    [ruleGroups]
  );
  const resolvedLevelText = customLevelOverride.trim() || autoLevelText;
  const resolvedTotalMarks =
    customTotalMarks !== null && customTotalMarks > 0
      ? customTotalMarks
      : questions.length || totalQuestionsPlanned;

  const regenerateSheet = useCallback(
    (options?: { chargeNow?: boolean }) => {
      const chargeNow = options?.chargeNow === true;
      if (!isAdmin) {
        const currentUsed = readDailyUsedQuestions(quotaUserId);
        const remaining = Math.max(0, DAILY_WORKSHEET_QUESTION_LIMIT - currentUsed);
        setDailyUsedQuestions(currentUsed);

        if (remaining <= 0) {
          setQuestions([]);
          currentSheetChargedRef.current = false;
          setQuotaError(
            "لقد استنفدت حدّك اليومي (100 سؤال) لتوليد أوراق الاختبارات. يتجدد رصيدك تلقائياً غداً."
          );
          if (chargeNow) playFx("click");
          return;
        }

        const planned = ruleGroups.reduce(
          (s, g) => s + Math.max(1, Math.floor(g.count || 1)),
          0
        );
        if (chargeNow && planned > remaining) {
          setQuotaError(
            `عدد الأسئلة المطلوب (${planned}) يتجاوز رصيدك المتبقي اليوم (${remaining} سؤال). قلّل عدد الأسئلة إلى ${remaining} أو أقل.`
          );
          playFx("click");
          return;
        }

        const generated = generateWorksheetQuestions(ruleGroups, {
          orderMode,
          choicesCount,
        }).slice(0, remaining);

        setQuestions(generated);
        setQuotaError("");

        if (chargeNow) {
          const nextUsed = currentUsed + generated.length;
          writeDailyUsedQuestions(quotaUserId, nextUsed);
          setDailyUsedQuestions(nextUsed);
          currentSheetChargedRef.current = true;
        } else {
          currentSheetChargedRef.current = false;
        }
        return;
      }

      const generated = generateWorksheetQuestions(ruleGroups, {
        orderMode,
        choicesCount,
      });
      setQuestions(generated);
      setQuotaError("");
    },
    [ruleGroups, orderMode, choicesCount, isAdmin, quotaUserId, playFx]
  );

  // Auto-regenerate preview on rule group / order changes (charged once on explicit regenerate or export)
  useEffect(() => {
    regenerateSheet({ chargeNow: false });
  }, [regenerateSheet]);

  // Update choices in-place when user toggles choicesCount without losing numbers
  const handleChoicesCountChange = (cnt: WorksheetChoicesCount) => {
    playFx("toggle");
    setChoicesCount(cnt);
    setQuestions((prev) =>
      prev.map((q) => ({
        ...q,
        choices: generateWorksheetChoices(q.correctAnswer, cnt, q.operation),
      }))
    );
  };

  const maxTerms = useMemo(
    () =>
      questions.reduce(
        (m, q) => Math.max(m, q.operation === "soroban" ? q.numbers.length : 2),
        4
      ),
    [questions]
  );

  const paperSpec = WORKSHEET_PAPER_SIZES[paperSize] || WORKSHEET_PAPER_SIZES.a4;

  const autoColumnsCount = useMemo(
    () => computeAutoColumnsPerRow(questions, layoutStyle, answerStyle, paperSize),
    [questions, layoutStyle, answerStyle, paperSize]
  );

  const effectiveColumnsPerRow = useMemo(
    () =>
      columnsMode === "auto"
        ? autoColumnsCount
        : Math.max(1, Math.min(20, customColumnsPerRow)),
    [columnsMode, autoColumnsCount, customColumnsPerRow]
  );

  const cardMetrics = useMemo(
    () =>
      computeWorksheetCardMetrics({
        paperSize,
        columnsPerRow: effectiveColumnsPerRow,
        requestedFontSize: questionFontSize,
        autoFontSize,
        answerStyle,
      }),
    [paperSize, effectiveColumnsPerRow, questionFontSize, autoFontSize, answerStyle]
  );

  const questionPages = useMemo(
    () =>
      paginateWorksheetQuestions(questions, {
        columnsPerRow: effectiveColumnsPerRow,
        answerStyle,
        layoutStyle,
        maxTerms,
        questionFontSize,
        autoFontSize,
        paperSize,
      }),
    [
      questions,
      effectiveColumnsPerRow,
      answerStyle,
      layoutStyle,
      maxTerms,
      questionFontSize,
      autoFontSize,
      paperSize,
    ]
  );

  const styleConfig: WorksheetStyleConfig = useMemo(
    () => ({
      cardTheme,
      questionFontSize: cardMetrics.effectiveFontSize,
      questionNumberColor,
      questionTextColor,
      answerBoxColor,
      paperSize,
    }),
    [
      cardTheme,
      cardMetrics.effectiveFontSize,
      questionNumberColor,
      questionTextColor,
      answerBoxColor,
      paperSize,
    ]
  );

  const totalPagesCount =
    questionPages.length + (includeAnswerKey && questions.length > 0 ? 1 : 0);

  const metadata: WorksheetMetadata = useMemo(
    () => ({
      title: title.trim() || "ورقة تدريب احترافية في الحساب الذهني",
      trainerOrSchool: trainerOrSchool.trim(),
      modelCode,
      levelText: resolvedLevelText,
      timeText: timeText.trim(),
      totalMarks: resolvedTotalMarks,
      platformUrl: PLATFORM_URL,
      includeAnswerKey,
    }),
    [
      title,
      trainerOrSchool,
      modelCode,
      resolvedLevelText,
      timeText,
      resolvedTotalMarks,
      includeAnswerKey,
    ]
  );

  // Rule Group Handlers
  const updateGroup = (
    id: string,
    patch: Partial<WorksheetRuleGroup>
  ) => {
    setRuleGroups((prev) =>
      prev.map((g) => (g.id === id ? { ...g, ...patch } : g))
    );
  };

  const toggleRuleTarget = (groupId: string, ruleNum: number) => {
    playFx("toggle");
    setRuleGroups((prev) =>
      prev.map((g) => {
        if (g.id !== groupId) return g;
        const exists = g.targetRules.includes(ruleNum);
        return {
          ...g,
          targetRules: exists
            ? g.targetRules.filter((r) => r !== ruleNum)
            : [...g.targetRules, ruleNum].sort((a, b) => a - b),
        };
      })
    );
  };

  const addGroup = (op: WorksheetOperationType = "soroban") => {
    playFx("pop");
    const last = ruleGroups[ruleGroups.length - 1];
    setRuleGroups((prev) => [
      ...prev,
      {
        id: `ws-grp-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        operation: op,
        count: 10,
        digitsCount: last?.digitsCount || 1,
        level: last?.level || "simple",
        targetRules: [],
        termsCount: last?.termsCount || 4,
        allowSubtraction: last?.allowSubtraction ?? true,
        mulTier: op === "division" ? "div_basic" : "1x1",
      },
    ]);
  };

  const duplicateGroup = (grp: WorksheetRuleGroup) => {
    playFx("pop");
    setRuleGroups((prev) => [
      ...prev,
      {
        ...grp,
        id: `ws-grp-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        targetRules: [...grp.targetRules],
      },
    ]);
  };

  const removeGroup = (id: string) => {
    if (ruleGroups.length <= 1) return;
    playFx("click");
    setRuleGroups((prev) => prev.filter((g) => g.id !== id));
  };

  const applyPreset = (
    preset: "beginner" | "friends5" | "friends10" | "muldiv" | "mixed"
  ) => {
    playFx("fanfare");
    setCustomLevelOverride("");
    if (preset === "beginner") {
      setTitle("ورقة تدريب المستوى التمهيدي — الجمع والطرح البسيط");
      setRuleGroups([
        {
          id: "p-beg-1",
          operation: "soroban",
          count: 25,
          digitsCount: 1,
          level: "simple",
          targetRules: [],
          termsCount: 4,
          allowSubtraction: true,
        },
      ]);
    } else if (preset === "friends5") {
      setTitle("ورقة تدريب أصدقاء الـ 5 (المساعد الصغير)");
      setRuleGroups([
        {
          id: "p-f5-1",
          operation: "soroban",
          count: 15,
          digitsCount: 1,
          level: "complex_5",
          targetRules: [1, 2, 3, 4],
          termsCount: 5,
          allowSubtraction: true,
        },
        {
          id: "p-f5-2",
          operation: "soroban",
          count: 15,
          digitsCount: 2,
          level: "complex_5",
          targetRules: [4],
          termsCount: 4,
          allowSubtraction: true,
        },
      ]);
    } else if (preset === "friends10") {
      setTitle("تحدي أصدقاء الـ 10 (المساعد الكبير)");
      setRuleGroups([
        {
          id: "p-f10-1",
          operation: "soroban",
          count: 15,
          digitsCount: 1,
          level: "complex_10",
          targetRules: [],
          termsCount: 6,
          allowSubtraction: true,
        },
        {
          id: "p-f10-2",
          operation: "soroban",
          count: 15,
          digitsCount: 2,
          level: "mixed",
          targetRules: [],
          termsCount: 5,
          allowSubtraction: true,
        },
      ]);
    } else if (preset === "muldiv") {
      setTitle("ورقة تدريب الضرب والقسمة الذهنية");
      setLayoutStyle("horizontal");
      setRuleGroups([
        {
          id: "p-md-1",
          operation: "multiplication",
          count: 12,
          digitsCount: 1,
          level: "simple",
          targetRules: [],
          termsCount: 2,
          allowSubtraction: false,
          mulTier: "2x1",
        },
        {
          id: "p-md-2",
          operation: "division",
          count: 12,
          digitsCount: 1,
          level: "simple",
          targetRules: [],
          termsCount: 2,
          allowSubtraction: false,
          mulTier: "div_basic",
        },
      ]);
    } else {
      setTitle("امتحان الأبطال الشامل — منصة العقل الخارق");
      setRuleGroups([
        {
          id: "p-mx-1",
          operation: "soroban",
          count: 15,
          digitsCount: 1,
          level: "simple",
          targetRules: [],
          termsCount: 5,
          allowSubtraction: true,
        },
        {
          id: "p-mx-2",
          operation: "soroban",
          count: 15,
          digitsCount: 2,
          level: "complex_5",
          targetRules: [],
          termsCount: 5,
          allowSubtraction: true,
        },
        {
          id: "p-mx-3",
          operation: "multiplication",
          count: 10,
          digitsCount: 1,
          level: "simple",
          targetRules: [],
          termsCount: 2,
          allowSubtraction: false,
          mulTier: "2x1",
        },
      ]);
    }
  };

  // Export Handlers
  const showNotice = (msg: string) => {
    setExportNotice(msg);
    setTimeout(() => setExportNotice(""), 4000);
  };

  const handlePrintPdf = () => {
    if (!chargeQuotaIfNeeded(questions.length)) return;
    playFx("pop");
    window.print();
    showNotice("تم فتح نافذة الطباعة / الحفظ كـ PDF بتنسيق A4 الاحترافي!");
  };

  const handleDownloadWord = async () => {
    if (exportingKind) return;
    if (!chargeQuotaIfNeeded(questions.length)) return;
    setExportingKind("word");
    playFx("pop");
    try {
      await downloadWordDocx({
        questions,
        metadata,
        answerStyle,
        layoutStyle,
        columnsPerRow: effectiveColumnsPerRow,
        styleConfig,
        fileName: `supermind-worksheet-${modelCode}-${new Date().toISOString().slice(0, 10)}.docx`,
      });
      playFx("fanfare");
      showNotice("تم تحميل ملف Word (.docx) الاحترافي المتوافق تماماً مع Microsoft Word!");
    } catch (err) {
      console.error("Word export failed:", err);
      showNotice("تعذر تصدير ملف Word، يرجى المحاولة مرة أخرى.");
    } finally {
      setExportingKind(null);
    }
  };

  const handleDownloadExcel = async () => {
    if (exportingKind) return;
    if (!chargeQuotaIfNeeded(questions.length)) return;
    setExportingKind("excel");
    playFx("pop");
    try {
      await downloadWorksheetExcelXlsx({
        questions,
        metadata,
        answerStyle,
        layoutStyle,
        columnsPerRow: effectiveColumnsPerRow,
        styleConfig,
        fileName: `supermind-worksheet-${modelCode}-${new Date().toISOString().slice(0, 10)}.xlsx`,
      });
      playFx("fanfare");
      showNotice("تم تحميل ملف Excel (.xlsx) المنسق والمتوافق تماماً مع Microsoft Excel!");
    } catch (err) {
      console.error("Excel export failed:", err);
      showNotice("تعذر تصدير ملف Excel، يرجى المحاولة مرة أخرى.");
    } finally {
      setExportingKind(null);
    }
  };

  const isDenseCols = cardMetrics.compactNumberLabel;
  const isUltraDenseCols = cardMetrics.ultraCompactLabel;
  const effectiveCardFontSize = cardMetrics.effectiveFontSize;

  return (
    <PaidToolGate
      feature="worksheets"
      toolTitle="مولّد أوراق التدريب الاحترافية (PDF / Word / Excel)"
      toolSubtitle="تصميم وطباعة أوراق تدريبات واختبارات السوروبان والضرب والقسمة بجودة احترافية وتصديرها بصيغ PDF وWord وExcel مع مفتاح الإجابات."
      nextPath="/mental-arithmetic/worksheets"
    >
    <style>{`@media print { @page { size: ${paperSpec.cssPageSize}; margin: 0; } }`}</style>
    <div className="worksheet-print-shell max-w-[1440px] mx-auto px-3 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
      {/* Top Studio Header + Quick Export Bar (Hidden on Print) */}
      <div className="no-print clay-banner-lavender text-white p-6 sm:p-8 rounded-[2rem] shadow-xl space-y-5">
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
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-amber-400/20 border border-amber-300/40 text-amber-200 text-xs font-black">
                <Sparkles className="w-3.5 h-3.5" />
                <span>PDF • Word • Excel</span>
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-black">
              مولّد أوراق التدريب الاحترافية 📄
            </h1>
            <p className="text-xs sm:text-sm text-indigo-100/90 max-w-2xl leading-relaxed">
              صمّم أوراق تدريب واختبارات جاهزة للطباعة أو التعديل بالتحكم الكامل بنوع الأسئلة، القواعد، كتابة الإجابة أو الاختيار من متعدد، مع كتابة المستوى تلقائياً ورابط المنصة أسفل كل صفحة.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                playFx("pop");
                regenerateSheet({ chargeNow: true });
              }}
              disabled={!isAdmin && remainingDailyQuestions <= 0}
              className="px-4 py-3 rounded-2xl bg-white/15 hover:bg-white/25 border border-white/25 text-white font-black text-xs inline-flex items-center gap-2 transition-colors disabled:opacity-45 disabled:cursor-not-allowed"
            >
              <RefreshCw className="w-4 h-4" />
              <span>أرقام جديدة</span>
            </button>

            <button
              type="button"
              onClick={handlePrintPdf}
              disabled={questions.length === 0}
              className="px-5 py-3 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs inline-flex items-center gap-2 shadow-lg transition-transform active:scale-95 disabled:opacity-45 disabled:cursor-not-allowed"
            >
              <Printer className="w-4 h-4" />
              <span>طباعة / PDF</span>
            </button>

            <button
              type="button"
              disabled={exportingKind !== null || questions.length === 0}
              onClick={handleDownloadWord}
              className="px-4 py-3 rounded-2xl bg-sky-500 hover:bg-sky-400 text-white font-black text-xs inline-flex items-center gap-2 shadow-lg transition-transform active:scale-95 disabled:opacity-45 disabled:cursor-not-allowed"
            >
              {exportingKind === "word" ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <FileText className="w-4 h-4" />
              )}
              <span>{exportingKind === "word" ? "جاري التجهيز..." : "تصدير Word"}</span>
            </button>

            <button
              type="button"
              disabled={exportingKind !== null || questions.length === 0}
              onClick={handleDownloadExcel}
              className="px-4 py-3 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs inline-flex items-center gap-2 shadow-lg transition-transform active:scale-95 disabled:opacity-45 disabled:cursor-not-allowed"
            >
              {exportingKind === "excel" ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <FileSpreadsheet className="w-4 h-4" />
              )}
              <span>{exportingKind === "excel" ? "جاري التجهيز..." : "تصدير Excel"}</span>
            </button>
          </div>
        </div>

        {/* Presets Bar */}
        <div className="pt-3 border-t border-white/15 flex flex-wrap items-center gap-2 text-xs">
          <span className="font-black text-amber-200 ml-1">قوالب جاهزة:</span>
          {[
            { id: "beginner" as const, label: "تمهيدي بسيط (25 س)" },
            { id: "friends5" as const, label: "أصدقاء 5 (30 س)" },
            { id: "friends10" as const, label: "أصدقاء 10 (30 س)" },
            { id: "muldiv" as const, label: "ضرب وقسمة (24 س)" },
            { id: "mixed" as const, label: "اختبار شامل (40 س)" },
          ].map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => applyPreset(p.id)}
              className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 font-bold transition-colors"
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {/* Daily Quota Status & Platform Cost Notice (Hidden on Print) */}
      <div className="no-print rounded-2xl border p-4 sm:p-5 bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 shadow-sm space-y-3">
        {isAdmin ? (
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs sm:text-sm font-black text-emerald-700 dark:text-emerald-300">
              <InfinityIcon className="w-5 h-5 shrink-0" />
              <span>صلاحية الإدارة (Admin): توليد أوراق اختبارات غير محدود يومياً بدون حد أقصى</span>
            </div>
            <span className="px-3 py-1 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-200 text-[11px] font-black">
              غير محدود ∞
            </span>
          </div>
        ) : (
          <>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs sm:text-sm font-black text-slate-900 dark:text-white">
                <Info className="w-4 h-4 text-brand-600 shrink-0" />
                <span>
                  رصيدك اليومي في مولّد أوراق الاختبارات:{" "}
                  <strong className="text-brand-600 dark:text-brand-400 font-mono">
                    {remainingDailyQuestions}
                  </strong>{" "}
                  متبقي من أصل{" "}
                  <strong className="font-mono">{DAILY_WORKSHEET_QUESTION_LIMIT}</strong> سؤال
                </span>
              </div>
              <span
                className={`px-3 py-1 rounded-full text-[11px] font-black ${
                  remainingDailyQuestions === 0
                    ? "bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300"
                    : remainingDailyQuestions <= 20
                    ? "bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300"
                    : "bg-brand-50 dark:bg-brand-950/50 text-brand-700 dark:text-brand-300"
                }`}
              >
                المستخدم اليوم: {dailyUsedQuestions} / {DAILY_WORKSHEET_QUESTION_LIMIT} سؤال
              </span>
            </div>

            <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  remainingDailyQuestions === 0
                    ? "bg-rose-500"
                    : remainingDailyQuestions <= 20
                    ? "bg-amber-500"
                    : "bg-gradient-to-l from-brand-600 to-indigo-500"
                }`}
                style={{
                  width: `${Math.min(
                    100,
                    Math.round((dailyUsedQuestions / DAILY_WORKSHEET_QUESTION_LIMIT) * 100)
                  )}%`,
                }}
              />
            </div>

            <p className="text-[11px] sm:text-xs font-bold text-slate-600 dark:text-slate-300 leading-relaxed flex items-start gap-2 bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-800/50 rounded-xl px-3.5 py-2.5">
              <ShieldAlert className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
              <span>
                <strong>ملاحظة:</strong> توليد أكثر من <strong>100 سؤال يومياً</strong> يشكّل تكلفة تشغيلية إضافية على المنصة، لذلك تم تحديد الحد الأعلى اليومي بـ <strong>100 سؤال للطالب أو المدرب</strong> (ويتجدد الرصيد تلقائياً كل يوم).
              </span>
            </p>
          </>
        )}
      </div>

      {quotaError && (
        <div className="no-print p-3.5 rounded-2xl bg-rose-50 dark:bg-rose-950/50 border border-rose-300 dark:border-rose-700 text-rose-800 dark:text-rose-200 text-xs font-black flex items-center gap-2">
          <ShieldAlert className="w-4 h-4 text-rose-600 shrink-0" />
          <span>{quotaError}</span>
        </div>
      )}

      {exportNotice && (
        <div className="no-print p-3.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-300 dark:border-emerald-700 text-emerald-800 dark:text-emerald-200 text-xs font-black flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{exportNotice}</span>
        </div>
      )}

      {/* Main Split Workspace: Controls (Right on RTL) + Live A4 Preview (Left on RTL) */}
      <div className="worksheet-print-grid grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Controls Column */}
        <aside className="no-print xl:col-span-5 space-y-5">
          {/* Card 1: Worksheet Info & Auto-Level */}
          <div className="clay-card p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <h2 className="text-sm sm:text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-brand-600" />
                <span>بيانات الترويسة والتقييم</span>
              </h2>
              <span className="px-2.5 py-0.5 rounded-full bg-brand-100 dark:bg-brand-950/60 text-brand-700 dark:text-brand-300 text-[11px] font-black">
                {questions.length} سؤال • {totalPagesCount} صفحة A4
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="sm:col-span-2 space-y-1">
                <label className="text-[11px] font-black text-slate-600 dark:text-slate-300 block">
                  عنوان ورقة التدريب
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="clay-input w-full px-3 py-2 text-xs font-bold"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-black text-slate-600 dark:text-slate-300 block">
                  اسم المدرب / المؤسسة (اختياري)
                </label>
                <input
                  type="text"
                  value={trainerOrSchool}
                  onChange={(e) => setTrainerOrSchool(e.target.value)}
                  placeholder="مثال: أ. قتادة كريم"
                  className="clay-input w-full px-3 py-2 text-xs font-bold"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-black text-slate-600 dark:text-slate-300 block">
                  نموذج الورقة
                </label>
                <div className="grid grid-cols-4 gap-1.5">
                  {MODEL_CODES.map((code) => (
                    <button
                      key={code}
                      type="button"
                      onClick={() => {
                        playFx("toggle");
                        setModelCode(code);
                        regenerateSheet({ chargeNow: true });
                      }}
                      className={`py-2 rounded-xl text-xs font-black border transition-all ${
                        modelCode === code
                          ? "bg-brand-600 text-white border-brand-600"
                          : "bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700"
                      }`}
                    >
                      {code}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-black text-slate-600 dark:text-slate-300 block">
                  الوقت (اتركه فارغاً للكتابة يدوياً)
                </label>
                <input
                  type="text"
                  value={timeText}
                  onChange={(e) => setTimeText(e.target.value)}
                  placeholder="فارغ — يكتبه المراقب أو الطالب"
                  className="clay-input w-full px-3 py-2 text-xs font-bold"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-black text-slate-600 dark:text-slate-300 block">
                  الدرجة الكلية (اتركه فارغاً = عدد الأسئلة)
                </label>
                <input
                  type="number"
                  min={1}
                  max={1000}
                  value={customTotalMarks ?? ""}
                  onChange={(e) => {
                    const val = e.target.value.trim();
                    setCustomTotalMarks(val ? Math.max(1, Number(val)) : null);
                  }}
                  placeholder={`تلقائي (${questions.length})`}
                  className="clay-input w-full px-3 py-2 text-xs font-bold font-mono"
                />
              </div>

              <div className="sm:col-span-2 space-y-1">
                <label className="text-[11px] font-black text-slate-600 dark:text-slate-300 flex items-center justify-between">
                  <span>المستوى (يُكتب تلقائياً من الاختيارات)</span>
                  {customLevelOverride && (
                    <button
                      type="button"
                      onClick={() => setCustomLevelOverride("")}
                      className="text-brand-600 hover:underline text-[10px]"
                    >
                      استعادة التلقائي
                    </button>
                  )}
                </label>
                <input
                  type="text"
                  value={customLevelOverride}
                  onChange={(e) => setCustomLevelOverride(e.target.value)}
                  placeholder={autoLevelText}
                  className="clay-input w-full px-3 py-2 text-xs font-bold"
                />
              </div>
            </div>
          </div>

          {/* Card 2: Answer Mode (Write vs Choices) & Layout */}
          <div className="clay-card p-5 space-y-4">
            <h2 className="text-sm sm:text-base font-black text-slate-900 dark:text-white flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
              <Sliders className="w-4 h-4 text-emerald-600" />
              <span>أسلوب الإجابة والتنسيق</span>
            </h2>

            {/* Answer Style: Write vs Choices */}
            <div className="space-y-2">
              <span className="text-[11px] font-black text-slate-600 dark:text-slate-300 block">
                طريقة إجابة الطالب في الورقة
              </span>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    playFx("toggle");
                    setAnswerStyle("write");
                  }}
                  className={`p-3 rounded-2xl border-2 text-right transition-all flex items-center gap-2.5 ${
                    answerStyle === "write"
                      ? "border-brand-600 bg-brand-50 dark:bg-brand-950/40 text-brand-800 dark:text-brand-200"
                      : "border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300"
                  }`}
                >
                  <PenLine className="w-4 h-4 shrink-0" />
                  <div>
                    <div className="text-xs font-black">كتابة الإجابة ✍️</div>
                    <div className="text-[10px] opacity-80">خانة فارغة للحل</div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    playFx("toggle");
                    setAnswerStyle("choices");
                  }}
                  className={`p-3 rounded-2xl border-2 text-right transition-all flex items-center gap-2.5 ${
                    answerStyle === "choices"
                      ? "border-brand-600 bg-brand-50 dark:bg-brand-950/40 text-brand-800 dark:text-brand-200"
                      : "border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300"
                  }`}
                >
                  <ListChecks className="w-4 h-4 shrink-0" />
                  <div>
                    <div className="text-xs font-black">اختيار الإجابة 🔘</div>
                    <div className="text-[10px] opacity-80">خيارات متعددة (أ، ب، ج..)</div>
                  </div>
                </button>
              </div>
            </div>

            {answerStyle === "choices" && (
              <div className="space-y-1.5">
                <span className="text-[11px] font-black text-slate-600 dark:text-slate-300 block">
                  عدد الخيارات لكل سؤال
                </span>
                <div className="grid grid-cols-4 gap-2">
                  {CHOICES_COUNTS.map((cnt) => (
                    <button
                      key={cnt}
                      type="button"
                      onClick={() => handleChoicesCountChange(cnt)}
                      className={`py-2 rounded-xl text-xs font-black border ${
                        choicesCount === cnt
                          ? "bg-brand-600 text-white border-brand-600"
                          : "bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700"
                      }`}
                    >
                      {cnt} خيارات
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 gap-3 pt-1">
              <div className="space-y-1.5">
                <span className="text-[11px] font-black text-slate-600 dark:text-slate-300 flex items-center gap-1">
                  <Columns className="w-3.5 h-3.5" />
                  <span>ترتيب الأرقام</span>
                </span>
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => setLayoutStyle("vertical")}
                    className={`py-2 rounded-xl text-[11px] font-black border ${
                      layoutStyle === "vertical"
                        ? "bg-indigo-600 text-white border-indigo-600"
                        : "bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700"
                    }`}
                  >
                    عمودي
                  </button>
                  <button
                    type="button"
                    onClick={() => setLayoutStyle("horizontal")}
                    className={`py-2 rounded-xl text-[11px] font-black border ${
                      layoutStyle === "horizontal"
                        ? "bg-indigo-600 text-white border-indigo-600"
                        : "bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700"
                    }`}
                  >
                    أفقي
                  </button>
                </div>
              </div>

              <div className="space-y-1.5">
                <span className="text-[11px] font-black text-slate-600 dark:text-slate-300 block">
                  عدد الأسئلة في الصف الواحد
                </span>
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      playFx("toggle");
                      setColumnsMode("auto");
                    }}
                    className={`py-2 px-1.5 rounded-xl text-[11px] font-black border transition-all ${
                      columnsMode === "auto"
                        ? "bg-indigo-600 text-white border-indigo-600 shadow-xs"
                        : "bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700"
                    }`}
                  >
                    تلقائي ({autoColumnsCount})
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      playFx("toggle");
                      setColumnsMode("custom");
                    }}
                    className={`py-2 px-1.5 rounded-xl text-[11px] font-black border transition-all ${
                      columnsMode === "custom"
                        ? "bg-indigo-600 text-white border-indigo-600 shadow-xs"
                        : "bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700"
                    }`}
                  >
                    اختيارات / حر ({customColumnsPerRow})
                  </button>
                </div>
              </div>
            </div>

            {/* Quick Presets for Questions per Row (Official 10/row highlighted) */}
            <div className="p-3 rounded-2xl bg-indigo-50/70 dark:bg-indigo-950/30 border border-indigo-200/80 dark:border-indigo-800/60 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-black text-indigo-900 dark:text-indigo-200">
                  اختيار سريع لعدد الأسئلة بالصف (الرسمي: 10)
                </span>
                {columnsMode === "custom" && (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        setCustomColumnsPerRow((v) => Math.max(1, v - 1))
                      }
                      aria-label="تقليل عدد المسائل بالصف"
                      className="w-7 h-7 rounded-lg bg-white dark:bg-slate-800 border border-indigo-200 dark:border-indigo-700 font-black text-sm text-indigo-700 dark:text-indigo-200 hover:bg-indigo-100"
                    >
                      −
                    </button>
                    <input
                      type="number"
                      min={1}
                      max={20}
                      value={customColumnsPerRow}
                      onChange={(e) => {
                        const n = Math.max(1, Math.min(20, Number(e.target.value) || 1));
                        setCustomColumnsPerRow(n);
                      }}
                      className="w-12 h-7 text-center rounded-lg bg-white dark:bg-slate-900 border border-indigo-300 dark:border-indigo-700 text-xs font-mono font-black text-indigo-900 dark:text-white"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setCustomColumnsPerRow((v) => Math.min(20, v + 1))
                      }
                      aria-label="زيادة عدد المسائل بالصف"
                      className="w-7 h-7 rounded-lg bg-white dark:bg-slate-800 border border-indigo-200 dark:border-indigo-700 font-black text-sm text-indigo-700 dark:text-indigo-200 hover:bg-indigo-100"
                    >
                      +
                    </button>
                  </div>
                )}
              </div>

              <div className="flex flex-wrap gap-1.5">
                {[4, 5, 6, 8, 10, 12, 15, 20].map((c) => {
                  const isActive =
                    (columnsMode === "custom" && customColumnsPerRow === c) ||
                    (columnsMode === "auto" && autoColumnsCount === c);
                  return (
                    <button
                      key={`col-preset-${c}`}
                      type="button"
                      onClick={() => {
                        playFx("toggle");
                        setColumnsMode("custom");
                        setCustomColumnsPerRow(c);
                      }}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-mono font-black border transition-all ${
                        isActive
                          ? "bg-indigo-600 text-white border-indigo-600 shadow-xs"
                          : "bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-indigo-400"
                      }`}
                    >
                      {c === 10 ? "10 ★ رسمي" : c}
                    </button>
                  );
                })}
              </div>

              <div className="text-[10px] font-bold text-indigo-700/80 dark:text-indigo-300/80">
                أبعاد صندوق السؤال تتكيّف تلقائياً: عرض الصندوق ~{Math.round(cardMetrics.cardWidthMm)} مم • خط متناسب {cardMetrics.effectiveFontSize}px
              </div>
            </div>

            {/* Paper Size Selector (Official A4 + Other Sizes) */}
            <div className="space-y-1.5 pt-1">
              <div className="flex items-center justify-between text-[11px] font-black text-slate-600 dark:text-slate-300">
                <span>حجم ورقة الأسئلة (الرسمي A4)</span>
                <span className="font-mono text-[10px] text-indigo-600 dark:text-indigo-400">
                  {paperSpec.dimensionsLabel}
                </span>
              </div>
              <div className="grid grid-cols-3 sm:grid-cols-5 gap-1.5">
                {(Object.keys(WORKSHEET_PAPER_SIZES) as WorksheetPaperSize[]).map((psId) => {
                  const spec = WORKSHEET_PAPER_SIZES[psId];
                  const active = paperSize === psId;
                  return (
                    <button
                      key={psId}
                      type="button"
                      onClick={() => {
                        playFx("toggle");
                        setPaperSize(psId);
                      }}
                      className={`py-2 px-1.5 rounded-xl text-[10px] font-black border transition-all text-center ${
                        active
                          ? "bg-brand-600 text-white border-brand-600 shadow-xs"
                          : "bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-brand-400"
                      }`}
                    >
                      {spec.shortLabel}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-1">
              <div className="space-y-1.5">
                <span className="text-[11px] font-black text-slate-600 dark:text-slate-300 block">
                  ترتيب الأسئلة
                </span>
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => setOrderMode("sequential")}
                    className={`py-2 rounded-xl text-[11px] font-black border ${
                      orderMode === "sequential"
                        ? "bg-emerald-600 text-white border-emerald-600"
                        : "bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700"
                    }`}
                  >
                    متسلسل
                  </button>
                  <button
                    type="button"
                    onClick={() => setOrderMode("shuffled")}
                    className={`py-2 rounded-xl text-[11px] font-black border ${
                      orderMode === "shuffled"
                        ? "bg-emerald-600 text-white border-emerald-600"
                        : "bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700"
                    }`}
                  >
                    عشوائي
                  </button>
                </div>
              </div>

              <div className="flex items-end">
                <button
                  type="button"
                  onClick={() => setIncludeAnswerKey((v) => !v)}
                  className={`w-full py-2 px-3 rounded-xl text-[11px] font-black border transition-all ${
                    includeAnswerKey
                      ? "bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-200 border-amber-400"
                      : "bg-slate-50 dark:bg-slate-800 text-slate-500 border-slate-200 dark:border-slate-700"
                  }`}
                >
                  {includeAnswerKey ? "✓ مفتاح الإجابات مُضمّن" : "بدون مفتاح إجابات"}
                </button>
              </div>
            </div>

            {/* Design, Font Size & Colors Customization */}
            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-3.5">
              <div className="flex items-center gap-2 text-xs font-black text-slate-900 dark:text-white">
                <Palette className="w-4 h-4 text-brand-600" />
                <span>التصميم، حجم الخط، والألوان الاحترافية</span>
              </div>

              {/* Card Theme Selector */}
              <div className="space-y-1.5">
                <span className="text-[11px] font-black text-slate-600 dark:text-slate-300 block">
                  نمط بطاقات الأسئلة
                </span>
                <div className="grid grid-cols-3 gap-1.5">
                  {[
                    { id: "championship" as const, label: "بطولات كلاسيك" },
                    { id: "modern_badge" as const, label: "شارة دائرية" },
                    { id: "minimal_exam" as const, label: "مضغوط رسمي" },
                  ].map((th) => (
                    <button
                      key={th.id}
                      type="button"
                      onClick={() => {
                        playFx("toggle");
                        setCardTheme(th.id);
                      }}
                      className={`py-2 px-2 rounded-xl text-[11px] font-black border transition-all ${
                        cardTheme === th.id
                          ? "bg-brand-600 text-white border-brand-600 shadow-xs"
                          : "bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700"
                      }`}
                    >
                      {th.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Question Font Size Slider + Auto-Fit + Presets */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-[11px] font-black text-slate-600 dark:text-slate-300">
                  <span className="inline-flex items-center gap-1">
                    <Type className="w-3.5 h-3.5 text-brand-600" />
                    <span>حجم الخط (يتكيّف الصندوق تلقائياً معه)</span>
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        playFx("toggle");
                        setAutoFontSize(true);
                        setQuestionFontSize(cardMetrics.recommendedFontSize);
                      }}
                      className={`px-2 py-0.5 rounded-md text-[10px] font-black border ${
                        autoFontSize
                          ? "bg-emerald-600 text-white border-emerald-600"
                          : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700"
                      }`}
                    >
                      تلقائي ({cardMetrics.recommendedFontSize}px)
                    </button>
                    <span className="font-mono text-brand-700 dark:text-brand-300">
                      {effectiveCardFontSize} px
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-2.5">
                  <input
                    type="range"
                    min={9}
                    max={23}
                    step={1}
                    value={autoFontSize ? cardMetrics.effectiveFontSize : questionFontSize}
                    onChange={(e) => {
                      setAutoFontSize(false);
                      setQuestionFontSize(Number(e.target.value));
                    }}
                    className="flex-1 accent-brand-600 cursor-pointer"
                  />
                  <div className="flex items-center gap-1">
                    {[10, 12, 14, 17, 20].map((sz) => (
                      <button
                        key={sz}
                        type="button"
                        onClick={() => {
                          setAutoFontSize(false);
                          setQuestionFontSize(sz);
                        }}
                        className={`px-2 py-1 rounded-lg text-[10px] font-mono font-black border ${
                          !autoFontSize && questionFontSize === sz
                            ? "bg-brand-600 text-white border-brand-600"
                            : "bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700"
                        }`}
                      >
                        {sz}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Question Number Color + Question Text Color + Answer Box Color */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <span className="text-[11px] font-black text-slate-600 dark:text-slate-300 block">
                    لون رقم السؤال (س 1)
                  </span>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {NUMBER_COLOR_PRESETS.map((c) => (
                      <button
                        key={c.hex}
                        type="button"
                        title={c.label}
                        onClick={() => setQuestionNumberColor(c.hex)}
                        className={`w-6 h-6 rounded-full border-2 transition-transform ${
                          questionNumberColor.toUpperCase() === c.hex.toUpperCase()
                            ? "scale-115 border-slate-900 dark:border-white ring-2 ring-offset-1 ring-brand-400"
                            : "border-white dark:border-slate-700"
                        }`}
                        style={{ backgroundColor: c.hex }}
                      />
                    ))}
                    <label
                      title="لون مخصص"
                      className="w-6 h-6 rounded-full border border-slate-300 overflow-hidden cursor-pointer flex items-center justify-center bg-white"
                    >
                      <input
                        type="color"
                        value={questionNumberColor}
                        onChange={(e) => setQuestionNumberColor(e.target.value)}
                        className="w-8 h-8 border-0 p-0 cursor-pointer"
                      />
                    </label>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <span className="text-[11px] font-black text-slate-600 dark:text-slate-300 block">
                    لون أرقام المسألة نفسها
                  </span>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {TEXT_COLOR_PRESETS.map((c) => (
                      <button
                        key={c.hex}
                        type="button"
                        title={c.label}
                        onClick={() => setQuestionTextColor(c.hex)}
                        className={`w-6 h-6 rounded-full border-2 transition-transform ${
                          questionTextColor.toUpperCase() === c.hex.toUpperCase()
                            ? "scale-115 border-slate-900 dark:border-white ring-2 ring-offset-1 ring-brand-400"
                            : "border-white dark:border-slate-700"
                        }`}
                        style={{ backgroundColor: c.hex }}
                      />
                    ))}
                    <label
                      title="لون مخصص"
                      className="w-6 h-6 rounded-full border border-slate-300 overflow-hidden cursor-pointer flex items-center justify-center bg-white"
                    >
                      <input
                        type="color"
                        value={questionTextColor}
                        onChange={(e) => setQuestionTextColor(e.target.value)}
                        className="w-8 h-8 border-0 p-0 cursor-pointer"
                      />
                    </label>
                  </div>
                </div>

                <div className="space-y-1.5 sm:col-span-2">
                  <span className="text-[11px] font-black text-slate-600 dark:text-slate-300 block">
                    لون إطار صندوق الجواب البيضوي
                  </span>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {NUMBER_COLOR_PRESETS.map((c) => (
                      <button
                        key={`ans-${c.hex}`}
                        type="button"
                        title={c.label}
                        onClick={() => setAnswerBoxColor(c.hex)}
                        className={`w-6 h-6 rounded-full border-2 transition-transform ${
                          answerBoxColor.toUpperCase() === c.hex.toUpperCase()
                            ? "scale-115 border-slate-900 dark:border-white ring-2 ring-offset-1 ring-brand-400"
                            : "border-white dark:border-slate-700"
                        }`}
                        style={{ backgroundColor: c.hex }}
                      />
                    ))}
                    <label
                      title="لون مخصص"
                      className="w-6 h-6 rounded-full border border-slate-300 overflow-hidden cursor-pointer flex items-center justify-center bg-white"
                    >
                      <input
                        type="color"
                        value={answerBoxColor}
                        onChange={(e) => setAnswerBoxColor(e.target.value)}
                        className="w-8 h-8 border-0 p-0 cursor-pointer"
                      />
                    </label>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Card 3: Multi-Rule Question Groups */}
          <div className="clay-card p-5 space-y-4">
            <div className="flex items-center justify-between flex-wrap gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
              <h2 className="text-sm sm:text-base font-black text-slate-900 dark:text-white">
                مجموعات الأسئلة ({ruleGroups.length})
              </h2>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => addGroup("soroban")}
                  className="px-2.5 py-1.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white text-[11px] font-black inline-flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>سوروبان</span>
                </button>
                <button
                  type="button"
                  onClick={() => addGroup("multiplication")}
                  className="px-2.5 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-[11px] font-black inline-flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>ضرب/قسمة</span>
                </button>
              </div>
            </div>

            <div className="space-y-3.5">
              {ruleGroups.map((grp, idx) => (
                <div
                  key={grp.id}
                  className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-black text-brand-700 dark:text-brand-300">
                      مجموعة #{idx + 1}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => duplicateGroup(grp)}
                        title="تكرار المجموعة"
                        className="p-1.5 rounded-lg bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 text-slate-600 dark:text-slate-200 hover:text-brand-600"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>
                      {ruleGroups.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeGroup(grp.id)}
                          title="حذف المجموعة"
                          className="p-1.5 rounded-lg bg-rose-50 dark:bg-rose-950/50 text-rose-600 hover:bg-rose-100"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Operation Type & Question Count */}
                  <div className="grid grid-cols-2 gap-2.5">
                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-slate-500 block">
                        نوع المسائل
                      </label>
                      <select
                        value={grp.operation}
                        onChange={(e) => {
                          const op = e.target.value as WorksheetOperationType;
                          updateGroup(grp.id, {
                            operation: op,
                            mulTier:
                              op === "division"
                                ? "div_basic"
                                : op === "multiplication"
                                ? "1x1"
                                : grp.mulTier,
                          });
                        }}
                        className="w-full px-2.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-bold"
                      >
                        <option value="soroban">🧮 السوروبان (جمع وطرح)</option>
                        <option value="multiplication">✖️ الضرب الذهني</option>
                        <option value="division">➗ القسمة الذهنية</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-slate-500 block">
                        عدد الأسئلة
                      </label>
                      <input
                        type="number"
                        min={1}
                        max={200}
                        value={grp.count}
                        onChange={(e) =>
                          updateGroup(grp.id, {
                            count: Math.max(1, Math.min(200, Number(e.target.value) || 1)),
                          })
                        }
                        className="w-full px-2.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-bold font-mono"
                      />
                    </div>
                  </div>

                  {grp.operation === "soroban" ? (
                    <>
                      <div className="grid grid-cols-3 gap-2">
                        <div className="space-y-1">
                          <label className="text-[10px] font-black text-slate-500 block">
                            المستوى/القاعدة
                          </label>
                          <select
                            value={grp.level}
                            onChange={(e) =>
                              updateGroup(grp.id, {
                                level: e.target.value as ArithmeticLevel,
                                targetRules: [],
                              })
                            }
                            className="w-full px-2 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-[11px] font-bold"
                          >
                            <option value="simple">بسيط (مباشر)</option>
                            <option value="complex_5">مركب 5</option>
                            <option value="complex_10">مركب 10</option>
                            <option value="mixed">مركب 5 و 10</option>
                            <option value="general">عام شامل</option>
                          </select>
                        </div>

                        <div className="space-y-1">
                          <label className="text-[10px] font-black text-slate-500 block">
                            الخانات
                          </label>
                          <select
                            value={grp.digitsCount}
                            onChange={(e) =>
                              updateGroup(grp.id, {
                                digitsCount: Number(e.target.value),
                              })
                            }
                            className="w-full px-2 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-[11px] font-bold"
                          >
                            <option value={1}>آحاد (1)</option>
                            <option value={2}>عشرات (2)</option>
                            <option value={3}>مئات (3)</option>
                            <option value={4}>ألوف (4)</option>
                          </select>
                        </div>

                        <div className="space-y-1">
                          <label className="text-[10px] font-black text-slate-500 block">
                            عدد الصفوف
                          </label>
                          <input
                            type="number"
                            min={3}
                            max={15}
                            value={grp.termsCount}
                            onChange={(e) =>
                              updateGroup(grp.id, {
                                termsCount: Math.max(
                                  3,
                                  Math.min(15, Number(e.target.value) || 4)
                                ),
                              })
                            }
                            className="w-full px-2 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-[11px] font-bold font-mono"
                          />
                        </div>
                      </div>

                      {(grp.level === "complex_5" || grp.level === "complex_10") && (
                        <div className="space-y-1">
                          <span className="text-[10px] font-black text-slate-500 block">
                            تخصيص قواعد محددة (اختياري — اتركه فارغاً للكل):
                          </span>
                          <div className="flex flex-wrap gap-1">
                            {(grp.level === "complex_5"
                              ? [1, 2, 3, 4]
                              : [1, 2, 3, 4, 5, 6, 7, 8, 9]
                            ).map((r) => {
                              const active = grp.targetRules.includes(r);
                              return (
                                <button
                                  key={r}
                                  type="button"
                                  onClick={() => toggleRuleTarget(grp.id, r)}
                                  className={`w-7 h-7 rounded-lg text-[11px] font-black border ${
                                    active
                                      ? "bg-brand-600 text-white border-brand-600"
                                      : "bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700"
                                  }`}
                                >
                                  {r}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      <label className="inline-flex items-center gap-2 text-[11px] font-bold text-slate-700 dark:text-slate-300 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={grp.allowSubtraction}
                          onChange={(e) =>
                            updateGroup(grp.id, {
                              allowSubtraction: e.target.checked,
                            })
                          }
                          className="rounded border-slate-300 text-brand-600"
                        />
                        <span>تضمين عمليات الطرح مع الجمع</span>
                      </label>
                    </>
                  ) : (
                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-slate-500 block">
                        مستوى الضرب / القسمة
                      </label>
                      <select
                        value={
                          grp.mulTier ||
                          (grp.operation === "division" ? "div_basic" : "1x1")
                        }
                        onChange={(e) =>
                          updateGroup(grp.id, {
                            mulTier: e.target.value as MultiplicationDivisionTier,
                          })
                        }
                        className="w-full px-2.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-bold"
                      >
                        {Object.entries(MUL_TIER_LABELS)
                          .filter(([k]) =>
                            grp.operation === "division"
                              ? k.startsWith("div")
                              : !k.startsWith("div")
                          )
                          .map(([key, label]) => (
                            <option key={key} value={key}>
                              {label}
                            </option>
                          ))}
                      </select>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </aside>

        {/* Live A4 Printable Preview Canvas */}
        <section className="worksheet-print-section xl:col-span-7 space-y-6 overflow-x-auto pb-8">
          <div className="no-print flex items-center justify-between px-1">
            <div className="text-xs sm:text-sm font-black text-slate-700 dark:text-slate-200 flex items-center gap-2">
              <Award className="w-4 h-4 text-amber-500" />
              <span>معاينة حيّة مطابقة للطباعة وملف الـ PDF ({paperSpec.labelAr})</span>
            </div>
            <span className="text-[11px] font-bold text-slate-500">
              {totalPagesCount} صفحات جاهزة • {effectiveColumnsPerRow} أسئلة/صف
            </span>
          </div>

          <div id="worksheet-print-root" className="space-y-6 flex flex-col items-center">
            {questions.length === 0 && !isAdmin && remainingDailyQuestions === 0 && (
              <div className="no-print w-full max-w-xl rounded-3xl border-2 border-amber-300 dark:border-amber-700 bg-white dark:bg-slate-900 p-8 text-center shadow-lg space-y-3">
                <div className="w-14 h-14 mx-auto rounded-2xl bg-amber-100 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center">
                  <ShieldAlert className="w-7 h-7" />
                </div>
                <h3 className="text-lg font-black text-slate-900 dark:text-white">
                  وصلت إلى الحد الأعلى اليومي (100 سؤال)
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  توليد أكثر من 100 سؤال يومياً يشكّل تكلفة تشغيلية إضافية على المنصة، لذلك الحد الأعلى هو 100 سؤال في اليوم للطالب أو المدرب. يتجدد رصيدك تلقائياً غداً!
                </p>
              </div>
            )}
            {questionPages.map((pageQuestions, pageIdx) => {
              const pageNumber = pageIdx + 1;
              return (
                <article
                  key={`page-${pageNumber}`}
                  dir="rtl"
                  className="worksheet-print-page w-full bg-white text-slate-900 border border-slate-300 rounded-2xl shadow-xl p-[8mm] flex flex-col justify-between gap-2 overflow-hidden"
                  style={{
                    maxWidth: `${paperSpec.widthMm}mm`,
                    height: `${paperSpec.printHeightMm}mm`,
                  }}
                >
                  <div className="space-y-3">
                    {/* Sheet Header */}
                    {pageNumber === 1 ? (
                      <div
                        className="rounded-2xl border-2 overflow-hidden"
                        style={{ borderColor: questionNumberColor }}
                      >
                        {/* Top Brand Bar */}
                        <div
                          className="text-white px-4 py-2 flex items-center justify-between gap-3"
                          style={{ backgroundColor: questionNumberColor }}
                        >
                          <div>
                            <div className="text-[10px] font-bold text-indigo-100">
                              منصة برنامج العقل الخارق • SUPER MIND
                            </div>
                            <h2 className="text-base font-black leading-snug">
                              {metadata.title}
                            </h2>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            {metadata.trainerOrSchool && (
                              <span className="px-2.5 py-0.5 rounded-lg bg-white/15 text-[11px] font-bold">
                                {metadata.trainerOrSchool}
                              </span>
                            )}
                            <span className="px-2.5 py-0.5 rounded-lg bg-amber-400 text-slate-950 text-xs font-black">
                              نموذج {metadata.modelCode}
                            </span>
                          </div>
                        </div>

                        {/* Student Info Grid */}
                        <div className="bg-slate-50 px-4 py-2 grid grid-cols-12 gap-2 text-[11px] font-bold text-slate-800 border-b border-indigo-100">
                          <div className="col-span-6">
                            الاسم: .....................................................
                          </div>
                          <div className="col-span-3">
                            التاريخ: .... / .... / 202..
                          </div>
                          <div className="col-span-3 text-left">
                            الوقت: {metadata.timeText || "......................"}
                          </div>
                          <div className="col-span-12 text-indigo-900 bg-indigo-50/90 px-2.5 py-1 rounded-lg border border-indigo-100">
                            <span className="font-black">المستوى: </span>
                            <span>{metadata.levelText}</span>
                          </div>
                        </div>

                        {/* Grading Strip */}
                        <div className="bg-emerald-50/80 px-4 py-1.5 grid grid-cols-3 gap-2 text-[11px] font-black text-emerald-950">
                          <div className="flex items-center gap-1.5">
                            <span>الإجابات الصحيحة:</span>
                            <span className="inline-block w-12 h-5 bg-white border border-emerald-300 rounded" />
                          </div>
                          <div className="flex items-center justify-center gap-1.5">
                            <span>الإجابات الخاطئة:</span>
                            <span className="inline-block w-12 h-5 bg-white border border-rose-300 rounded" />
                          </div>
                          <div className="flex items-center justify-end gap-1.5">
                            <span>الدرجة:</span>
                            <span className="inline-flex items-center justify-center px-2 h-5 bg-white border border-indigo-300 rounded font-mono text-[10px]">
                              &nbsp;&nbsp;&nbsp;&nbsp; / {metadata.totalMarks}
                            </span>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-center justify-between px-3 py-1.5 rounded-xl bg-slate-100 border border-slate-200 text-xs font-black text-slate-800">
                        <span>{metadata.title}</span>
                        <span>
                          نموذج {metadata.modelCode} • الاسم: ..........................
                        </span>
                      </div>
                    )}

                    {/* Questions Grid */}
                    <div
                      className="grid"
                      style={{
                        gridTemplateColumns: `repeat(${effectiveColumnsPerRow}, minmax(0, 1fr))`,
                        gap: `${cardMetrics.gridGapPx}px`,
                      }}
                    >
                      {pageQuestions.map((q) => {
                        const isBadge = cardTheme === "modern_badge";
                        const isMinimal = cardTheme === "minimal_exam";
                        return (
                          <div
                            key={q.id}
                            className={`bg-white overflow-hidden flex flex-col justify-between break-inside-avoid ${
                              isMinimal || isUltraDenseCols
                                ? "border border-slate-300"
                                : isBadge
                                ? "border-2 border-slate-200 shadow-xs"
                                : "border border-slate-300 shadow-[0_1px_4px_rgba(15,23,42,0.06)]"
                            }`}
                            style={{
                              borderRadius: `${cardMetrics.borderRadiusPx}px`,
                              ...(isBadge ? { borderColor: `${questionNumberColor}33` } : {}),
                            }}
                          >
                            {/* Question Number Header */}
                            {isBadge ? (
                              <div
                                className="flex items-center justify-center"
                                style={{
                                  paddingTop: `${cardMetrics.headerPadY + 1}px`,
                                  paddingBottom: `${cardMetrics.headerPadY}px`,
                                  paddingLeft: `${cardMetrics.bodyPadX}px`,
                                  paddingRight: `${cardMetrics.bodyPadX}px`,
                                }}
                              >
                                <span
                                  className="inline-flex items-center justify-center rounded-full text-white font-black shadow-xs"
                                  style={{
                                    backgroundColor: questionNumberColor,
                                    fontSize: `${cardMetrics.headerFontSize}px`,
                                    padding: `${Math.max(1, cardMetrics.headerPadY - 1)}px ${isUltraDenseCols ? 4 : 7}px`,
                                    minWidth: `${isUltraDenseCols ? 18 : 24}px`,
                                  }}
                                >
                                  {isUltraDenseCols ? q.id : `س ${q.id}`}
                                </span>
                              </div>
                            ) : isMinimal ? (
                              <div
                                className="border-b border-slate-200 text-center font-black"
                                style={{
                                  color: questionNumberColor,
                                  backgroundColor: `${questionNumberColor}12`,
                                  fontSize: `${cardMetrics.headerFontSize}px`,
                                  paddingTop: `${cardMetrics.headerPadY}px`,
                                  paddingBottom: `${cardMetrics.headerPadY}px`,
                                }}
                              >
                                {q.id}
                              </div>
                            ) : (
                              <div
                                className="text-white flex items-center justify-center font-black tracking-wide"
                                style={{
                                  backgroundColor: questionNumberColor,
                                  fontSize: `${cardMetrics.headerFontSize}px`,
                                  paddingTop: `${cardMetrics.headerPadY}px`,
                                  paddingBottom: `${cardMetrics.headerPadY}px`,
                                  paddingLeft: "2px",
                                  paddingRight: "2px",
                                }}
                              >
                                <span>{isUltraDenseCols ? q.id : isDenseCols ? `س ${q.id}` : `سؤال ${q.id}`}</span>
                              </div>
                            )}

                            {/* Problem Numbers Body (Centered column, minus sign outside left) */}
                            <div
                              className="flex-1 flex flex-col items-center justify-center text-center"
                              style={{
                                paddingLeft: `${cardMetrics.bodyPadX}px`,
                                paddingRight: `${cardMetrics.bodyPadX}px`,
                                paddingTop: `${cardMetrics.bodyPadY}px`,
                                paddingBottom: `${cardMetrics.bodyPadY}px`,
                              }}
                            >
                              {layoutStyle === "vertical" && q.operation === "soroban" ? (
                                <div className="flex flex-col items-center justify-center w-full">
                                  <div
                                    dir="ltr"
                                    className="inline-grid grid-cols-[0.65em_auto_0.65em] items-baseline font-mono font-black leading-[1.28] tabular-nums"
                                    style={{
                                      fontSize: `${effectiveCardFontSize}px`,
                                      color: questionTextColor,
                                    }}
                                  >
                                    {q.numbers.map((num, idx) => {
                                      const isNeg = idx > 0 && num < 0;
                                      return (
                                        <React.Fragment key={idx}>
                                          <span className="text-center select-none">
                                            {isNeg ? "-" : ""}
                                          </span>
                                          <span className="text-right">
                                            {Math.abs(num)}
                                          </span>
                                          <span aria-hidden="true" />
                                        </React.Fragment>
                                      );
                                    })}
                                  </div>
                                  <span
                                    className="mt-1 block h-[2px] rounded-full opacity-75"
                                    style={{
                                      backgroundColor: questionNumberColor,
                                      width: `${cardMetrics.dividerWidthPx}px`,
                                    }}
                                  />
                                </div>
                              ) : layoutStyle === "vertical" && q.numbers.length === 2 ? (
                                <div className="flex flex-col items-center justify-center w-full">
                                  <div
                                    dir="ltr"
                                    className="inline-grid grid-cols-[0.85em_auto_0.85em] items-baseline font-mono font-black leading-[1.3] tabular-nums"
                                    style={{
                                      fontSize: `${effectiveCardFontSize}px`,
                                      color: questionTextColor,
                                    }}
                                  >
                                    <span aria-hidden="true" />
                                    <span className="text-right">{q.numbers[0]}</span>
                                    <span aria-hidden="true" />
                                    <span className="text-center select-none">
                                      {q.operation === "division" ? "÷" : "×"}
                                    </span>
                                    <span className="text-right">{q.numbers[1]}</span>
                                    <span aria-hidden="true" />
                                  </div>
                                  <span
                                    className="mt-1 block h-[2px] rounded-full opacity-75"
                                    style={{
                                      backgroundColor: questionNumberColor,
                                      width: `${cardMetrics.dividerWidthPx}px`,
                                    }}
                                  />
                                </div>
                              ) : (
                                <div
                                  dir="ltr"
                                  className="font-mono font-black text-center mx-auto w-full flex flex-col items-center justify-center tabular-nums leading-snug"
                                  style={{
                                    fontSize: `${Math.max(10, effectiveCardFontSize - 1)}px`,
                                    color: questionTextColor,
                                  }}
                                >
                                  <div>{q.expressionText} =</div>
                                  <span
                                    className={`mt-1 block h-[2px] rounded-full opacity-75 ${
                                      isUltraDenseCols ? "w-6" : "w-12"
                                    }`}
                                    style={{ backgroundColor: `${questionNumberColor}99` }}
                                  />
                                </div>
                              )}
                            </div>

                            {/* Answer Slot: Oval Colored Box OR Oval MCQ Pills */}
                            {answerStyle === "choices" ? (
                              <div
                                className={`grid gap-1 font-bold text-slate-800 ${
                                  isUltraDenseCols
                                    ? "grid-cols-1 px-0.5 pb-1 pt-0.5 text-[8px]"
                                    : "grid-cols-2 px-2 pb-1.5 pt-0.5 text-[10px]"
                                }`}
                              >
                                {q.choices.map((val, cIdx) => (
                                  <div
                                    key={`${q.id}-c-${cIdx}`}
                                    className={`flex items-center justify-center gap-0.5 rounded-full border font-mono ${
                                      isUltraDenseCols ? "px-1 py-0" : "border-[1.5px] px-1.5 py-0.5"
                                    }`}
                                    style={{
                                      borderColor: `${answerBoxColor}99`,
                                      backgroundColor: `${answerBoxColor}0A`,
                                    }}
                                  >
                                    <span
                                      className="font-black"
                                      style={{ color: questionNumberColor }}
                                    >
                                      {ARABIC_OPTION_LETTERS[cIdx] || cIdx + 1}
                                    </span>
                                    <span>{val}</span>
                                  </div>
                                ))}
                              </div>
                            ) : (
                              <div
                                className="flex items-center justify-center"
                                style={{
                                  paddingLeft: `${Math.max(3, cardMetrics.bodyPadX)}px`,
                                  paddingRight: `${Math.max(3, cardMetrics.bodyPadX)}px`,
                                  paddingBottom: `${cardMetrics.answerPadBottom}px`,
                                  paddingTop: "2px",
                                }}
                              >
                                <div
                                  className="mx-auto rounded-full flex items-center justify-center shadow-[0_1px_2px_rgba(15,23,42,0.04),inset_0_1px_3px_rgba(15,23,42,0.04)]"
                                  style={{
                                    width: isUltraDenseCols ? "94%" : "88%",
                                    height: `${cardMetrics.answerHeightPx}px`,
                                    borderWidth: isUltraDenseCols ? "1.5px" : "2px",
                                    borderStyle: "solid",
                                    borderColor: answerBoxColor,
                                    backgroundColor: `${answerBoxColor}0D`,
                                  }}
                                >
                                  &nbsp;
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Running A4 Footer with Platform URL */}
                  <footer className="worksheet-a4-footer pt-1.5 border-t border-slate-300 flex items-center justify-between text-[10px] font-bold text-slate-600">
                    <span>
                      منصة برنامج العقل الخارق (SUPER MIND) — للتدريب والمنافسات:{" "}
                      <strong dir="ltr" className="text-indigo-700 font-mono">
                        {metadata.platformUrl}
                      </strong>
                    </span>
                    <span className="font-mono">
                      نموذج {metadata.modelCode} • صفحة {pageNumber} من {totalPagesCount}
                    </span>
                  </footer>
                </article>
              );
            })}

            {/* Optional Answer Key Page (Always on its own dedicated sheet matching selected paper size) */}
            {includeAnswerKey && questions.length > 0 && (
              <article
                dir="rtl"
                className="worksheet-print-page w-full bg-white text-slate-900 border border-slate-300 rounded-2xl shadow-xl p-[8mm] flex flex-col justify-between gap-2 overflow-hidden"
                style={{
                  maxWidth: `${paperSpec.widthMm}mm`,
                  height: `${paperSpec.printHeightMm}mm`,
                }}
              >
                <div className="space-y-4">
                  <div className="rounded-2xl bg-emerald-700 text-white px-4 py-3 flex items-center justify-between">
                    <div>
                      <div className="text-[10px] font-bold text-emerald-100">
                        مفتاح التصحيح الرسمي للمدرب وولي الأمر
                      </div>
                      <h3 className="text-base font-black">
                        الإجابات النموذجية — {metadata.title}
                      </h3>
                    </div>
                    <span className="px-3 py-1 rounded-lg bg-white text-emerald-900 text-xs font-black">
                      نموذج {metadata.modelCode}
                    </span>
                  </div>

                  <div className="grid grid-cols-4 sm:grid-cols-5 gap-2">
                    {questions.map((q) => (
                      <div
                        key={`ans-${q.id}`}
                        className="rounded-xl border border-emerald-200 bg-emerald-50/40 px-2.5 py-2 flex items-center justify-between text-xs font-black"
                      >
                        <span className="text-slate-600">س {q.id}</span>
                        <span className="font-mono text-emerald-800">
                          {q.correctAnswer}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <footer className="worksheet-a4-footer pt-1.5 border-t border-slate-300 flex items-center justify-between text-[10px] font-bold text-slate-600">
                  <span>
                    منصة برنامج العقل الخارق (SUPER MIND) —{" "}
                    <strong dir="ltr" className="text-indigo-700 font-mono">
                      {metadata.platformUrl}
                    </strong>
                  </span>
                  <span className="font-mono">
                    مفتاح الإجابات • صفحة {totalPagesCount} من {totalPagesCount}
                  </span>
                </footer>
              </article>
            )}
          </div>
        </section>
      </div>
    </div>
    </PaidToolGate>
  );
}
