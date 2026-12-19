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
export type WorksheetPaperSize = "a4" | "a4_landscape" | "a3" | "a5" | "letter";

export interface WorksheetPaperSpec {
  id: WorksheetPaperSize;
  labelAr: string;
  shortLabel: string;
  dimensionsLabel: string;
  widthMm: number;
  heightMm: number;
  printHeightMm: number;
  cssPageSize: string;
  orientation: "portrait" | "landscape";
  /** Twips (1mm = 56.6929 twips) for Microsoft Word (.docx) */
  wordWidthTwips: number;
  wordHeightTwips: number;
  /** OOXML paperSize enum for ExcelJS */
  excelPaperSize: number;
}

export const WORKSHEET_PAPER_SIZES: Record<WorksheetPaperSize, WorksheetPaperSpec> = {
  a4: {
    id: "a4",
    labelAr: "A4 عمودي (الرسمي)",
    shortLabel: "A4 (رسمي)",
    dimensionsLabel: "210 × 297 مم",
    widthMm: 210,
    heightMm: 297,
    printHeightMm: 294,
    cssPageSize: "A4 portrait",
    orientation: "portrait",
    wordWidthTwips: 11906,
    wordHeightTwips: 16838,
    excelPaperSize: 9,
  },
  a4_landscape: {
    id: "a4_landscape",
    labelAr: "A4 أفقي (عريض)",
    shortLabel: "A4 أفقي",
    dimensionsLabel: "297 × 210 مم",
    widthMm: 297,
    heightMm: 210,
    printHeightMm: 207,
    cssPageSize: "A4 landscape",
    orientation: "landscape",
    wordWidthTwips: 16838,
    wordHeightTwips: 11906,
    excelPaperSize: 9,
  },
  a3: {
    id: "a3",
    labelAr: "A3 كبير",
    shortLabel: "A3",
    dimensionsLabel: "297 × 420 مم",
    widthMm: 297,
    heightMm: 420,
    printHeightMm: 416,
    cssPageSize: "A3 portrait",
    orientation: "portrait",
    wordWidthTwips: 16838,
    wordHeightTwips: 23811,
    excelPaperSize: 8,
  },
  a5: {
    id: "a5",
    labelAr: "A5 صغير (كتيّب)",
    shortLabel: "A5",
    dimensionsLabel: "148 × 210 مم",
    widthMm: 148,
    heightMm: 210,
    printHeightMm: 207,
    cssPageSize: "A5 portrait",
    orientation: "portrait",
    wordWidthTwips: 8391,
    wordHeightTwips: 11906,
    excelPaperSize: 11,
  },
  letter: {
    id: "letter",
    labelAr: "Letter (أمريكي)",
    shortLabel: "Letter",
    dimensionsLabel: "216 × 279 مم",
    widthMm: 216,
    heightMm: 279,
    printHeightMm: 276,
    cssPageSize: "letter portrait",
    orientation: "portrait",
    wordWidthTwips: 12240,
    wordHeightTwips: 15840,
    excelPaperSize: 1,
  },
};

export interface WorksheetCardMetrics {
  recommendedFontSize: number;
  effectiveFontSize: number;
  headerFontSize: number;
  headerPadY: number;
  bodyPadX: number;
  bodyPadY: number;
  answerHeightPx: number;
  answerPadBottom: number;
  gridGapPx: number;
  borderRadiusPx: number;
  dividerWidthPx: number;
  compactNumberLabel: boolean;
  ultraCompactLabel: boolean;
  cardWidthMm: number;
}

export interface WorksheetStyleConfig {
  cardTheme: WorksheetCardTheme;
  questionFontSize: number; // px (9..24)
  questionNumberColor: string; // #hex e.g. "#4F46E5"
  questionTextColor: string; // #hex e.g. "#0F172A"
  answerBoxColor?: string; // #hex e.g. "#059669"
  paperSize?: WorksheetPaperSize;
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
  answerStyle: WorksheetAnswerStyle,
  paperSize: WorksheetPaperSize = "a4"
): number {
  const paper = WORKSHEET_PAPER_SIZES[paperSize] || WORKSHEET_PAPER_SIZES.a4;
  if (questions.length === 0) return 10;
  const maxDigits = Math.max(
    1,
    ...questions.flatMap((q) => q.numbers.map((n) => String(Math.abs(n)).length))
  );

  if (layoutStyle === "horizontal") {
    if (paper.widthMm >= 290) return answerStyle === "choices" ? 3 : 4;
    if (paper.widthMm <= 160) return 1;
    if (answerStyle === "choices") return 2;
    return maxDigits >= 3 ? 2 : 3;
  }

  // Narrow A5 sheet
  if (paper.widthMm <= 160) {
    if (maxDigits >= 4) return 3;
    return answerStyle === "choices" ? 4 : 5;
  }

  // Wide A4 Landscape or A3 sheet
  if (paper.widthMm >= 290) {
    if (maxDigits >= 4) return 6;
    return answerStyle === "choices" ? 8 : 10;
  }

  // Official A4 / Letter vertical standard: 10 questions per row!
  if (maxDigits >= 4) return 5;
  if (maxDigits === 3) return answerStyle === "choices" ? 5 : 8;
  if (answerStyle === "choices") return 5;
  return 10;
}

/**
 * Dynamically computes proportional question box dimensions & font size
 * based on paper width, columns per row, and user font size preference.
 */
export function computeWorksheetCardMetrics(options: {
  paperSize: WorksheetPaperSize;
  columnsPerRow: number;
  requestedFontSize: number;
  autoFontSize: boolean;
  answerStyle: WorksheetAnswerStyle;
}): WorksheetCardMetrics {
  const paper = WORKSHEET_PAPER_SIZES[options.paperSize] || WORKSHEET_PAPER_SIZES.a4;
  const cols = Math.max(1, Math.min(20, options.columnsPerRow));
  const gridGapPx = cols >= 14 ? 3 : cols >= 10 ? 4 : cols >= 7 ? 6 : 8;
  const gapMm = gridGapPx * 0.2646;
  const usableWidthMm = Math.max(100, paper.widthMm - 16); // 8mm padding each side
  const cardWidthMm = (usableWidthMm - (cols - 1) * gapMm) / cols;

  // Ideal proportional font size based on actual physical card width in mm
  let recommendedFontSize = 15;
  if (cardWidthMm < 12) recommendedFontSize = 9;
  else if (cardWidthMm < 15) recommendedFontSize = 10;
  else if (cardWidthMm < 18.5) recommendedFontSize = 12;
  else if (cardWidthMm < 23) recommendedFontSize = 13;
  else if (cardWidthMm < 30) recommendedFontSize = 15;
  else if (cardWidthMm < 42) recommendedFontSize = 16;
  else recommendedFontSize = 18;

  // Safe max font that won't overflow the card width horizontally
  const maxSafeFontForWidth = Math.max(9, Math.min(23, Math.round(cardWidthMm * 0.72)));
  const effectiveFontSize = options.autoFontSize
    ? recommendedFontSize
    : Math.max(9, Math.min(maxSafeFontForWidth, options.requestedFontSize));

  // Scale box dimensions proportionally with BOTH card width and effective font size
  const fontScale = effectiveFontSize / 14;
  const headerFontSize = Math.max(7.5, Math.min(11, Math.round(effectiveFontSize * 0.72 * 10) / 10));
  const headerPadY = cardWidthMm < 16 ? 2 : Math.max(2, Math.min(5, Math.round(2.5 * fontScale)));
  const bodyPadX = cardWidthMm < 16 ? 2 : cardWidthMm < 22 ? 4 : Math.max(4, Math.min(10, Math.round(6 * fontScale)));
  const bodyPadY = cardWidthMm < 16 ? 3 : Math.max(3, Math.min(8, Math.round(4.5 * fontScale)));
  const answerHeightPx =
    options.answerStyle === "choices"
      ? Math.max(18, Math.round(20 * fontScale))
      : Math.max(16, Math.min(30, Math.round(effectiveFontSize * 1.55)));
  const answerPadBottom = cardWidthMm < 16 ? 3 : Math.max(4, Math.min(8, Math.round(5 * fontScale)));
  const borderRadiusPx = cardWidthMm < 18 ? 6 : cardWidthMm < 26 ? 9 : 12;
  const dividerWidthPx = Math.max(18, Math.min(52, Math.round(cardWidthMm * 1.65)));

  return {
    recommendedFontSize,
    effectiveFontSize,
    headerFontSize,
    headerPadY,
    bodyPadX,
    bodyPadY,
    answerHeightPx,
    answerPadBottom,
    gridGapPx,
    borderRadiusPx,
    dividerWidthPx,
    compactNumberLabel: cardWidthMm < 24,
    ultraCompactLabel: cardWidthMm < 17,
    cardWidthMm,
  };
}

/**
 * Splits questions cleanly into page chunks matching the selected paper size
 * and proportional card metrics so cards never clip or leave blank pages.
 */
export function paginateWorksheetQuestions(
  questions: WorksheetQuestion[],
  options: {
    columnsPerRow: number;
    answerStyle: WorksheetAnswerStyle;
    layoutStyle: WorksheetLayoutStyle;
    maxTerms: number;
    questionFontSize?: number;
    autoFontSize?: boolean;
    paperSize?: WorksheetPaperSize;
  }
): WorksheetQuestion[][] {
  if (questions.length === 0) return [];

  const paper = WORKSHEET_PAPER_SIZES[options.paperSize || "a4"] || WORKSHEET_PAPER_SIZES.a4;
  const cols = Math.max(1, Math.min(20, options.columnsPerRow));
  const isVertical = options.layoutStyle === "vertical";
  const hasChoices = options.answerStyle === "choices";

  const metrics = computeWorksheetCardMetrics({
    paperSize: paper.id,
    columnsPerRow: cols,
    requestedFontSize: options.questionFontSize ?? 14,
    autoFontSize: options.autoFontSize ?? true,
    answerStyle: options.answerStyle,
  });

  const lineH = Math.round(metrics.effectiveFontSize * 1.26) + 1;
  const headerH = metrics.headerFontSize + metrics.headerPadY * 2 + 4;
  const answerAreaH = hasChoices
    ? (metrics.ultraCompactLabel ? 52 : 44)
    : metrics.answerHeightPx + metrics.answerPadBottom + 6;

  const estimatedCardHeight = isVertical
    ? headerH + metrics.bodyPadY * 2 + options.maxTerms * lineH + 6 + answerAreaH
    : headerH + metrics.bodyPadY * 2 + Math.round(metrics.effectiveFontSize * 1.6) + answerAreaH;

  // Convert printable page height (mm -> px at 96dpi: 1mm = 3.7795px), minus page padding, header, and footer
  const totalPagePx = Math.round(paper.printHeightMm * 3.7795);
  const firstPageAvailablePx = Math.max(260, totalPagePx - 255);
  const nextPageAvailablePx = Math.max(320, totalPagePx - 145);

  const rowGap = metrics.gridGapPx;
  const firstPageRows = Math.max(1, Math.floor(firstPageAvailablePx / (estimatedCardHeight + rowGap)));
  const nextPageRows = Math.max(1, Math.floor(nextPageAvailablePx / (estimatedCardHeight + rowGap)));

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
