/**
 * SUPER MIND — Printable Worksheet Generation Engine
 * Supports Soroban multi-rule groups + Multiplication & Division + Write or MCQ Answer styles
 */

import { ArithmeticLevel, generateFlashAnzanSeries } from "./soroban-engine";

export type WorksheetOperationType = "soroban" | "multiplication" | "division";
export type MultiplicationDivisionTier =
  | "1x1"
  | "2x1"
  | "2x2"
  | "3x1"
  | "div_basic"
  | "div_advanced";

export type WorksheetAnswerStyle = "write" | "choices";
export type WorksheetChoicesCount = 2 | 3 | 4 | 5;
export type WorksheetLayoutStyle = "vertical" | "horizontal";
export type WorksheetOrderMode = "sequential" | "shuffled";
export type WorksheetCardTheme = "championship" | "modern_badge" | "minimal_exam";

export interface WorksheetStyleConfig {
  cardTheme: WorksheetCardTheme;
  questionFontSize: number; // px (12..24)
  questionNumberColor: string; // #hex e.g. "#4F46E5"
  questionTextColor: string; // #hex e.g. "#0F172A"
  answerBoxColor?: string; // #hex e.g. "#059669"
}

export interface WorksheetRuleGroup {
  id: string;
  operation: WorksheetOperationType;
  count: number;
  // Soroban properties
  digitsCount: number; // 1..4
  level: ArithmeticLevel;
  targetRules: number[];
  termsCount: number; // 3..15
  allowSubtraction: boolean;
  // Multiplication / Division tier
  mulTier?: MultiplicationDivisionTier;
}

export interface WorksheetQuestion {
  id: number;
  groupId: string;
  groupIndex: number;
  groupLabel: string;
  operation: WorksheetOperationType;
  /** Signed terms for Soroban; [a, b] for Multiplication/Division */
  numbers: number[];
  /** Human-readable expression e.g. "24 × 8 =" or "144 ÷ 12 =" */
  expressionText: string;
  correctAnswer: number;
  choices: number[];
}

export interface WorksheetMetadata {
  title: string;
  trainerOrSchool: string;
  modelCode: string; // e.g. "A", "B", "C"
  levelText: string;
  timeText: string; // blank by default so proctor/student writes it
  totalMarks: number;
  platformUrl: string;
  includeAnswerKey: boolean;
}

export const MAX_WORKSHEET_QUESTIONS = 400;

export const DIGITS_LABELS: Record<number, string> = {
  1: "آحاد",
  2: "عشرات",
  3: "مئات",
  4: "ألوف",
};

export const LEVEL_LABELS: Record<ArithmeticLevel, string> = {
  simple: "بسيط",
  complex_5: "مركب 5",
  complex_10: "مركب 10",
  mixed: "مركب 5 و 10",
  general: "عام شامل",
};

export const MUL_TIER_LABELS: Record<MultiplicationDivisionTier, string> = {
  "1x1": "ضرب: رقم × رقم",
  "2x1": "ضرب: رقمين × رقم",
  "2x2": "ضرب: رقمين × رقمين",
  "3x1": "ضرب: 3 أرقام × رقم",
  div_basic: "قسمة: بسيطة (بدون باقٍ)",
  div_advanced: "قسمة: متقدمة (أعداد كبيرة)",
};

export const ARABIC_OPTION_LETTERS = ["أ", "ب", "ج", "د", "هـ"];

export function formatWorksheetGroupLabel(group: WorksheetRuleGroup): string {
  if (group.operation === "multiplication" || group.operation === "division") {
    const tier = group.mulTier || (group.operation === "division" ? "div_basic" : "1x1");
    return MUL_TIER_LABELS[tier];
  }
  const digitsName = DIGITS_LABELS[group.digitsCount] || `${group.digitsCount} خانات`;
  const levelName = LEVEL_LABELS[group.level] || group.level;
  const rulesSuffix =
    (group.level === "complex_5" || group.level === "complex_10") &&
    group.targetRules.length > 0
      ? ` (قاعدة ${group.targetRules.join("، ")})`
      : "";
  return `${digitsName} • ${levelName}${rulesSuffix} (${group.termsCount} أرقام)`;
}

export function buildAutoLevelDescription(groups: WorksheetRuleGroup[]): string {
  if (groups.length === 0) return "الحساب الذهني — مخصص";
  const parts = groups.map((g) => formatWorksheetGroupLabel(g));
  const totalQ = groups.reduce((s, g) => s + Math.max(1, Math.floor(g.count || 1)), 0);
  const uniqueParts = Array.from(new Set(parts));
  const summary = uniqueParts.slice(0, 3).join(" + ");
  const extra = uniqueParts.length > 3 ? ` (+${uniqueParts.length - 3} محاور)` : "";
  return `${summary}${extra} — ${Math.min(MAX_WORKSHEET_QUESTIONS, totalQ)} مسألة`;
}

function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export function generateWorksheetChoices(
  correctAnswer: number,
  choicesCount: WorksheetChoicesCount,
  operation: WorksheetOperationType
): number[] {
  const set = new Set<number>([correctAnswer]);

  const offsets =
    operation === "soroban"
      ? [1, -1, 2, -2, 5, -5, 10, -10, 3, -3, 4, -4, 9, -9, 11, -11, 20, -20]
      : [1, -1, 2, -2, 4, -4, 6, -6, 8, -8, 10, -10, 12, -12, 15, -15, 20, 30];

  const shuffled = [...offsets].sort(() => Math.random() - 0.5);
  for (const off of shuffled) {
    if (set.size >= choicesCount) break;
    const candidate = correctAnswer + off;
    if (candidate >= 0 && !set.has(candidate)) {
      set.add(candidate);
    }
  }

  let step = 1;
  while (set.size < choicesCount) {
    const candidate = correctAnswer + step;
    if (!set.has(candidate)) set.add(candidate);
    step++;
  }

  return Array.from(set).sort(() => Math.random() - 0.5);
}

function generateMulDivProblem(
  tier: MultiplicationDivisionTier,
  choicesCount: WorksheetChoicesCount
): {
  operation: "multiplication" | "division";
  numbers: number[];
  expressionText: string;
  correctAnswer: number;
  choices: number[];
} {
  if (tier === "div_basic") {
    const divisor = randInt(2, 9);
    const quotient = randInt(2, 12);
    const dividend = divisor * quotient;
    return {
      operation: "division",
      numbers: [dividend, divisor],
      expressionText: `${dividend} ÷ ${divisor}`,
      correctAnswer: quotient,
      choices: generateWorksheetChoices(quotient, choicesCount, "division"),
    };
  }

  if (tier === "div_advanced") {
    const divisor = randInt(3, 19);
    const quotient = randInt(11, 65);
    const dividend = divisor * quotient;
    return {
      operation: "division",
      numbers: [dividend, divisor],
      expressionText: `${dividend} ÷ ${divisor}`,
      correctAnswer: quotient,
      choices: generateWorksheetChoices(quotient, choicesCount, "division"),
    };
  }

  let a = 2;
  let b = 2;
  if (tier === "1x1") {
    a = randInt(2, 9);
    b = randInt(2, 9);
  } else if (tier === "2x1") {
    a = randInt(11, 99);
    b = randInt(2, 9);
  } else if (tier === "2x2") {
    a = randInt(11, 99);
    b = randInt(11, 99);
  } else {
    // 3x1
    a = randInt(101, 999);
    b = randInt(2, 9);
  }

  const product = a * b;
  return {
    operation: "multiplication",
    numbers: [a, b],
    expressionText: `${a} × ${b}`,
    correctAnswer: product,
    choices: generateWorksheetChoices(product, choicesCount, "multiplication"),
  };
}

export function generateWorksheetQuestions(
  groups: WorksheetRuleGroup[],
  options: {
    orderMode: WorksheetOrderMode;
    choicesCount: WorksheetChoicesCount;
  }
): WorksheetQuestion[] {
  const raw: Omit<WorksheetQuestion, "id">[] = [];

  for (let gIdx = 0; gIdx < groups.length; gIdx++) {
    const group = groups[gIdx];
    const groupLabel = formatWorksheetGroupLabel(group);
    const countForGroup = Math.max(
      1,
      Math.min(MAX_WORKSHEET_QUESTIONS, Math.floor(group.count || 1))
    );

    for (let i = 0; i < countForGroup; i++) {
      if (raw.length >= MAX_WORKSHEET_QUESTIONS) break;

      if (group.operation === "multiplication" || group.operation === "division") {
        const tier: MultiplicationDivisionTier =
          group.mulTier || (group.operation === "division" ? "div_basic" : "1x1");
        const prob = generateMulDivProblem(tier, options.choicesCount);
        raw.push({
          groupId: group.id,
          groupIndex: gIdx,
          groupLabel,
          operation: prob.operation,
          numbers: prob.numbers,
          expressionText: prob.expressionText,
          correctAnswer: prob.correctAnswer,
          choices: prob.choices,
        });
      } else {
        const series = generateFlashAnzanSeries({
          termsCount: group.termsCount,
          digitsCount: group.digitsCount,
          showDelayMs: 0,
          clearDelayMs: 0,
          allowSubtraction: group.allowSubtraction,
          allowNegativeTotal: false,
          level: group.level,
          targetRules:
            group.targetRules.length > 0 ? group.targetRules : undefined,
          numeralSystem: "western",
        });

        const sum = series.reduce((acc, n) => acc + n, 0);
        const expr = series
          .map((n, idx) => (idx === 0 ? `${n}` : n >= 0 ? `+ ${n}` : `- ${Math.abs(n)}`))
          .join(" ");

        raw.push({
          groupId: group.id,
          groupIndex: gIdx,
          groupLabel,
          operation: "soroban",
          numbers: series,
          expressionText: expr,
          correctAnswer: sum,
          choices: generateWorksheetChoices(sum, options.choicesCount, "soroban"),
        });
      }
    }
    if (raw.length >= MAX_WORKSHEET_QUESTIONS) break;
  }

  if (options.orderMode === "shuffled" && raw.length > 1) {
    for (let i = raw.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = raw[i];
      raw[i] = raw[j];
      raw[j] = tmp;
    }
  }

  return raw.map((item, idx) => ({
    ...item,
    id: idx + 1,
  }));
}

export function formatSignedTerm(n: number, isFirst: boolean): string {
  if (isFirst) return String(n);
  return n < 0 ? `-${Math.abs(n)}` : String(n);
}

/**
 * Formats vertical Soroban terms in monospace (\u00A0 padded) so the minus sign sits
 * outside on the left while all place-value digits stack in a straight centered column.
 */
export function formatAlignedSorobanLines(numbers: number[]): string[] {
  const maxDigits = Math.max(
    1,
    ...numbers.map((n) => String(Math.abs(n)).length)
  );
  const NBSP = "\u00A0";
  return numbers.map((n, idx) => {
    const isNeg = idx > 0 && n < 0;
    const sign = isNeg ? "-" : NBSP;
    const digits = String(Math.abs(n)).padStart(maxDigits, NBSP);
    return `${sign}${digits}${NBSP}`;
  });
}

/**
 * Automatically selects the cleanest number of questions per row for A4 sheets
 * based on question count, layout (vertical vs horizontal), answer style, and digit width.
 */
export function computeAutoColumnsPerRow(
  questions: WorksheetQuestion[],
  layoutStyle: WorksheetLayoutStyle,
  answerStyle: WorksheetAnswerStyle
): number {
  if (questions.length === 0) return 5;
  const maxDigits = Math.max(
    1,
    ...questions.flatMap((q) => q.numbers.map((n) => String(Math.abs(n)).length))
  );
  const count = questions.length;

  if (layoutStyle === "horizontal") {
    if (answerStyle === "choices") return 2;
    return maxDigits >= 3 ? 2 : 3;
  }

  if (maxDigits >= 4) return 4;
  if (maxDigits === 3) return answerStyle === "choices" ? 4 : 5;

  // 1-2 digits vertical: pack cleanly & symmetrically on A4
  if (answerStyle === "choices") {
    return count >= 24 && count % 6 === 0 && count !== 30 ? 6 : 5;
  }
  if (count <= 12) return 4;
  if (count <= 25) return 5;
  if (count <= 36) return count % 6 === 0 || count > 25 ? 6 : 5;
  if (count <= 50) return count % 10 === 0 && maxDigits === 1 ? 10 : 8;
  return maxDigits === 1 ? 10 : 8;
}

/**
 * Splits questions cleanly into A4 page chunks so cards never clip or split across page edges.
 */
export function paginateWorksheetQuestions(
  questions: WorksheetQuestion[],
  options: {
    columnsPerRow: number;
    answerStyle: WorksheetAnswerStyle;
    layoutStyle: WorksheetLayoutStyle;
    maxTerms: number;
    questionFontSize?: number;
  }
): WorksheetQuestion[][] {
  if (questions.length === 0) return [];

  const cols = Math.max(1, Math.min(20, options.columnsPerRow));
  const isVertical = options.layoutStyle === "vertical";
  const hasChoices = options.answerStyle === "choices";
  const rawFont = options.questionFontSize ?? 15;
  const effectiveFont =
    cols >= 13 ? Math.min(rawFont, 11) : cols >= 8 ? Math.min(rawFont, 13) : rawFont;
  const lineH = Math.round(effectiveFont * 1.28) + 1;

  // True row heights inside 294mm A4 sheet (~855px grid height on page 1, ~965px on page 2+)
  const headerAndAnswerH =
    cols >= 13
      ? 24 + (hasChoices ? 48 : 22)
      : cols >= 8
      ? 32 + (hasChoices ? 52 : 26)
      : 40 + (hasChoices ? 56 : 32);

  const estimatedCardHeight = isVertical
    ? headerAndAnswerH + options.maxTerms * lineH
    : 58 + Math.max(0, effectiveFont - 14) * 2 + (hasChoices ? 50 : 30);

  const rowGap = cols >= 13 ? 4 : cols >= 8 ? 6 : 8;
  const firstPageRows = Math.max(1, Math.floor(855 / (estimatedCardHeight + rowGap)));
  const nextPageRows = Math.max(1, Math.floor(965 / (estimatedCardHeight + rowGap)));

  const pages: WorksheetQuestion[][] = [];
  let cursor = 0;

  const firstCap = firstPageRows * cols;
  pages.push(questions.slice(0, firstCap));
  cursor = firstCap;

  const nextCap = nextPageRows * cols;
  while (cursor < questions.length) {
    pages.push(questions.slice(cursor, cursor + nextCap));
    cursor += nextCap;
  }

  return pages;
}
