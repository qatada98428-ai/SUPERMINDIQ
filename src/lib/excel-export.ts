/**
 * Microsoft Excel (.xlsx) Generator powered by ExcelJS
 * Produces 100% standards-compliant .xlsx workbooks with full RTL Arabic support,
 * styled headers, borders, auto column widths, and multi-sheet worksheet layouts.
 */

import { triggerBlobDownload } from "./zip-store";
import {
  ARABIC_OPTION_LETTERS,
  WorksheetAnswerStyle,
  WorksheetLayoutStyle,
  WorksheetMetadata,
  WorksheetQuestion,
  WorksheetStyleConfig,
  WORKSHEET_PAPER_SIZES,
  formatAlignedSorobanLines,
} from "./worksheet-engine";
import type { RankedCompetitionEntry, LeaderboardRankingMode } from "./competition-leaderboard";

export interface ExcelColumn {
  header: string;
  width?: number;
}

export interface ExcelWorkbookOptions {
  sheetName: string;
  columns: ExcelColumn[];
  rows: (string | number | boolean | null | undefined)[][];
  fileName: string;
  rtl?: boolean;
}

export interface WorksheetExcelExportOptions {
  questions: WorksheetQuestion[];
  metadata: WorksheetMetadata;
  answerStyle: WorksheetAnswerStyle;
  layoutStyle: WorksheetLayoutStyle;
  columnsPerRow: number;
  styleConfig: WorksheetStyleConfig;
  fileName: string;
}

function toArgb(hex: string, fallback = "FF4F46E5"): string {
  const clean = hex.replace("#", "").trim().toUpperCase();
  if (/^[0-9A-F]{6}$/.test(clean)) return `FF${clean}`;
  return fallback;
}

function sanitizeSheetName(raw: string, fallback = "Sheet1"): string {
  const cleaned = (raw || fallback)
    .replace(/[\\/?*\[\]:]/g, " ")
    .trim()
    .slice(0, 31);
  return cleaned || fallback;
}

async function loadExcelJS() {
  const mod = await import("exceljs");
  return mod.default ?? mod;
}

/**
 * Standard table export (used across Admin dashboards for registrations/reviews).
 */
export async function buildTableXlsxBuffer(
  opts: ExcelWorkbookOptions
): Promise<Uint8Array> {
  const ExcelJS = await loadExcelJS();
  const workbook = new ExcelJS.Workbook();
  workbook.creator = "SUPER MIND Platform";
  workbook.created = new Date();

  const sheet = workbook.addWorksheet(sanitizeSheetName(opts.sheetName), {
    views: [{ rightToLeft: opts.rtl !== false }],
  });

  sheet.columns = opts.columns.map((c, idx) => {
    let maxLen = c.header.length;
    for (const r of opts.rows) {
      const s = String(r[idx] ?? "");
      if (s.length > maxLen) maxLen = s.length;
    }
    return {
      header: c.header,
      key: `col_${idx}`,
      width: c.width ?? Math.min(48, Math.max(15, maxLen + 5)),
    };
  });

  const headerRow = sheet.getRow(1);
  headerRow.height = 26;
  headerRow.eachCell((cell) => {
    cell.font = { name: "Calibri", size: 11, bold: true, color: { argb: "FFFFFFFF" } };
    cell.fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: "FF4F46E5" },
    };
    cell.alignment = { horizontal: "center", vertical: "middle", wrapText: true };
    cell.border = {
      top: { style: "thin", color: { argb: "FFE2E8F0" } },
      left: { style: "thin", color: { argb: "FFE2E8F0" } },
      bottom: { style: "thin", color: { argb: "FFE2E8F0" } },
      right: { style: "thin", color: { argb: "FFE2E8F0" } },
    };
  });

  for (const r of opts.rows) {
    const row = sheet.addRow(
      opts.columns.map((_, idx) => (r[idx] === undefined || r[idx] === null ? "" : r[idx]))
    );
    row.height = 22;
    row.eachCell((cell) => {
      cell.font = { name: "Calibri", size: 11 };
      cell.alignment = { horizontal: "center", vertical: "middle", wrapText: true };
      cell.border = {
        top: { style: "thin", color: { argb: "FFE2E8F0" } },
        left: { style: "thin", color: { argb: "FFE2E8F0" } },
        bottom: { style: "thin", color: { argb: "FFE2E8F0" } },
        right: { style: "thin", color: { argb: "FFE2E8F0" } },
      };
    });
  }

  const out = await workbook.xlsx.writeBuffer();
  return new Uint8Array(out as ArrayBuffer);
}

export function downloadExcelXlsx(opts: ExcelWorkbookOptions): void {
  void buildTableXlsxBuffer(opts).then((bytes) => {
    triggerBlobDownload(
      bytes,
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      opts.fileName.endsWith(".xlsx") ? opts.fileName : `${opts.fileName}.xlsx`
    );
  });
}

/**
 * Professional Formatted Worksheet Excel Export (Grid Layout + Header + Footer + Answer Key Sheet).
 */
export async function buildWorksheetXlsxBuffer(
  opts: WorksheetExcelExportOptions
): Promise<Uint8Array> {
  const ExcelJS = await loadExcelJS();
  const workbook = new ExcelJS.Workbook();
  workbook.creator = "SUPER MIND Platform";
  workbook.created = new Date();

  const cols = Math.max(1, Math.min(20, opts.columnsPerRow));
  const numArgb = toArgb(opts.styleConfig.questionNumberColor, "FF4F46E5");
  const textArgb = toArgb(opts.styleConfig.questionTextColor, "FF0F172A");
  const ansArgb = toArgb(opts.styleConfig.answerBoxColor || opts.styleConfig.questionNumberColor, numArgb);
  const rawFontPt = Math.max(10, Math.min(20, Math.round(opts.styleConfig.questionFontSize * 0.85)));
  const fontPt = cols >= 13 ? Math.min(rawFontPt, 10) : cols >= 8 ? Math.min(rawFontPt, 12) : rawFontPt;

  const paperSpec =
    WORKSHEET_PAPER_SIZES[opts.styleConfig.paperSize || "a4"] || WORKSHEET_PAPER_SIZES.a4;

  const ws = workbook.addWorksheet("ورقة التدريب", {
    views: [{ rightToLeft: true }],
    pageSetup: {
      paperSize: paperSpec.excelPaperSize,
      orientation: paperSpec.orientation,
      fitToPage: true,
      fitToWidth: 1,
      fitToHeight: 0,
    },
  });

  // Set equal readable column widths across the worksheet grid (1..20 cols)
  const colWidth =
    cols <= 4 ? 25 : cols === 5 ? 21 : cols <= 7 ? 17 : cols <= 10 ? 13 : cols <= 14 ? 10 : 8;
  for (let c = 1; c <= cols; c++) {
    ws.getColumn(c).width = colWidth;
  }

  const thinBorder = {
    top: { style: "thin" as const, color: { argb: "FFCBD5E1" } },
    left: { style: "thin" as const, color: { argb: "FFCBD5E1" } },
    bottom: { style: "thin" as const, color: { argb: "FFCBD5E1" } },
    right: { style: "thin" as const, color: { argb: "FFCBD5E1" } },
  };

  // Row 1: Brand Title Banner
  ws.mergeCells(1, 1, 1, cols);
  const titleCell = ws.getCell(1, 1);
  titleCell.value = `منصة برنامج العقل الخارق (SUPER MIND) — ${opts.metadata.title}`;
  titleCell.font = { name: "Cairo", size: 13, bold: true, color: { argb: "FFFFFFFF" } };
  titleCell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: numArgb } };
  titleCell.alignment = { horizontal: "center", vertical: "middle" };
  ws.getRow(1).height = 30;

  // Row 2: Name, Date, Time, Model
  const half = Math.max(1, Math.floor(cols / 2));
  ws.mergeCells(2, 1, 2, half);
  ws.mergeCells(2, half + 1, 2, cols);
  ws.getCell(2, 1).value = "الاسم: .................................................";
  const timeDisplay = opts.metadata.timeText?.trim() || "....................";
  ws.getCell(2, half + 1).value = `التاريخ: .... / .... / 202..   |   الوقت: ${timeDisplay}   |   نموذج ${opts.metadata.modelCode}`;
  for (let c = 1; c <= cols; c++) {
    const cell = ws.getCell(2, c);
    cell.font = { name: "Cairo", size: 10, bold: true, color: { argb: "FF1E293B" } };
    cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFF8FAFC" } };
    cell.alignment = { horizontal: "right", vertical: "middle", wrapText: true };
    cell.border = thinBorder;
  }
  ws.getRow(2).height = 24;

  // Row 3: Level (auto-populated) + Trainer
  ws.mergeCells(3, 1, 3, cols);
  const lvlCell = ws.getCell(3, 1);
  lvlCell.value = `المستوى: ${opts.metadata.levelText}${opts.metadata.trainerOrSchool ? `   |   المدرب/المؤسسة: ${opts.metadata.trainerOrSchool}` : ""}`;
  lvlCell.font = { name: "Cairo", size: 10, bold: true, color: { argb: "FF3730A3" } };
  lvlCell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFEEF2FF" } };
  lvlCell.alignment = { horizontal: "right", vertical: "middle", wrapText: true };
  lvlCell.border = thinBorder;
  ws.getRow(3).height = 24;

  // Row 4: Grading Strip
  ws.mergeCells(4, 1, 4, cols);
  const scoreCell = ws.getCell(4, 1);
  scoreCell.value = `الإجابات الصحيحة: [      ]     |     الإجابات الخاطئة: [      ]     |     الدرجة: [      / ${opts.metadata.totalMarks} ]`;
  scoreCell.font = { name: "Cairo", size: 10, bold: true, color: { argb: "FF065F46" } };
  scoreCell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFECFDF5" } };
  scoreCell.alignment = { horizontal: "center", vertical: "middle" };
  scoreCell.border = thinBorder;
  ws.getRow(4).height = 24;

  let rowCursor = 6; // Leave blank row 5 for breathing room

  // Build Question Grid Blocks (3 Excel rows per block: Header # -> Numbers -> Answer/Choices)
  for (let i = 0; i < opts.questions.length; i += cols) {
    const qHeaderRow = ws.getRow(rowCursor);
    const qBodyRow = ws.getRow(rowCursor + 1);
    const qAnsRow = ws.getRow(rowCursor + 2);

    qHeaderRow.height = 20;

    let maxTermsInRow = 2;
    for (let c = 0; c < cols; c++) {
      const q = opts.questions[i + c];
      const colIdx = c + 1;
      const hCell = qHeaderRow.getCell(colIdx);
      const bCell = qBodyRow.getCell(colIdx);
      const aCell = qAnsRow.getCell(colIdx);

      if (!q) {
        hCell.value = "";
        bCell.value = "";
        aCell.value = "";
        continue;
      }

      if (q.operation === "soroban") {
        maxTermsInRow = Math.max(maxTermsInRow, q.numbers.length);
      }

      // Question Number Header
      hCell.value = `س ${q.id}`;
      hCell.font = { name: "Cairo", size: 10, bold: true, color: { argb: "FFFFFFFF" } };
      hCell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: numArgb } };
      hCell.alignment = { horizontal: "center", vertical: "middle" };
      hCell.border = thinBorder;

      // Question Numbers Body (Minus sign / operator outside left, digits aligned straight)
      const NBSP = "\u00A0";
      const bodyStr =
        opts.layoutStyle === "vertical" && q.operation === "soroban"
          ? formatAlignedSorobanLines(q.numbers).join("\n")
          : opts.layoutStyle === "vertical" && q.numbers.length === 2
          ? (() => {
              const sym = q.operation === "division" ? "÷" : "×";
              const maxD = Math.max(String(q.numbers[0]).length, String(q.numbers[1]).length);
              return `${NBSP}${String(q.numbers[0]).padStart(maxD, NBSP)}${NBSP}\n${sym}${String(q.numbers[1]).padStart(maxD, NBSP)}${NBSP}`;
            })()
          : `${q.expressionText} =`;

      bCell.value = bodyStr;
      bCell.font = { name: "Consolas", size: fontPt, bold: true, color: { argb: textArgb } };
      bCell.alignment = { horizontal: "center", vertical: "middle", wrapText: true };
      bCell.border = {
        top: { style: "thin", color: { argb: "FFCBD5E1" } },
        left: { style: "thin", color: { argb: "FFCBD5E1" } },
        right: { style: "thin", color: { argb: "FFCBD5E1" } },
        bottom: { style: "medium", color: { argb: numArgb } },
      };

      // Answer Box or MCQ Choices
      if (opts.answerStyle === "choices") {
        aCell.value = q.choices
          .map((val, idx) => `(${ARABIC_OPTION_LETTERS[idx] || idx + 1}) ${val}`)
          .join("   ");
        aCell.font = { name: "Cairo", size: 9, bold: true, color: { argb: "FF1E293B" } };
        aCell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFF8FAFC" } };
        aCell.border = {
          top: { style: "thin", color: { argb: ansArgb } },
          left: { style: "thin", color: { argb: ansArgb } },
          bottom: { style: "thin", color: { argb: ansArgb } },
          right: { style: "thin", color: { argb: ansArgb } },
        };
      } else {
        aCell.value = "";
        aCell.font = { name: "Cairo", size: 11, bold: true, color: { argb: textArgb } };
        aCell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFFFFFFF" } };
        aCell.border = {
          top: { style: "medium", color: { argb: ansArgb } },
          left: { style: "medium", color: { argb: ansArgb } },
          bottom: { style: "medium", color: { argb: ansArgb } },
          right: { style: "medium", color: { argb: ansArgb } },
        };
      }
      aCell.alignment = { horizontal: "center", vertical: "middle", wrapText: true };
    }

    qBodyRow.height =
      opts.layoutStyle === "vertical"
        ? Math.max(40, maxTermsInRow * (fontPt + 5) + 8)
        : 32;
    qAnsRow.height = opts.answerStyle === "choices" ? 30 : 22;

    rowCursor += 4; // 3 rows + 1 gap row
  }

  // Footer Row with Platform Link
  ws.mergeCells(rowCursor, 1, rowCursor, cols);
  const footCell = ws.getCell(rowCursor, 1);
  footCell.value = `منصة برنامج العقل الخارق (SUPER MIND) — للتدريب التفاعلي والمنافسات: ${opts.metadata.platformUrl}`;
  footCell.font = { name: "Cairo", size: 10, bold: true, color: { argb: numArgb } };
  footCell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFF1F5F9" } };
  footCell.alignment = { horizontal: "center", vertical: "middle" };
  ws.getRow(rowCursor).height = 24;

  // Optional Sheet 2: Answer Key
  if (opts.metadata.includeAnswerKey) {
    const ansSheet = workbook.addWorksheet("مفتاح الإجابات", {
      views: [{ rightToLeft: true }],
    });

    ansSheet.columns = [
      { header: "رقم السؤال", key: "id", width: 14 },
      { header: "المجموعة / القاعدة", key: "group", width: 32 },
      { header: "المسألة", key: "expr", width: 30 },
      { header: "الإجابة الصحيحة", key: "ans", width: 18 },
    ];

    const hRow = ansSheet.getRow(1);
    hRow.height = 26;
    hRow.eachCell((c) => {
      c.font = { name: "Cairo", size: 11, bold: true, color: { argb: "FFFFFFFF" } };
      c.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF047857" } };
      c.alignment = { horizontal: "center", vertical: "middle" };
      c.border = thinBorder;
    });

    for (const q of opts.questions) {
      const r = ansSheet.addRow({
        id: q.id,
        group: q.groupLabel,
        expr: q.expressionText,
        ans: q.correctAnswer,
      });
      r.height = 22;
      r.eachCell((c, colNum) => {
        c.font = {
          name: "Cairo",
          size: 11,
          bold: colNum === 1 || colNum === 4,
          color: { argb: colNum === 4 ? "FF065F46" : "FF0F172A" },
        };
        c.alignment = { horizontal: "center", vertical: "middle" };
        c.border = thinBorder;
      });
    }

    const lastIdx = ansSheet.rowCount + 2;
    ansSheet.mergeCells(lastIdx, 1, lastIdx, 4);
    const fCell = ansSheet.getCell(lastIdx, 1);
    fCell.value = `نموذج ${opts.metadata.modelCode} • ${opts.metadata.platformUrl}`;
    fCell.font = { name: "Cairo", size: 10, bold: true, color: { argb: "FF4F46E5" } };
    fCell.alignment = { horizontal: "center", vertical: "middle" };
  }

  const out = await workbook.xlsx.writeBuffer();
  return new Uint8Array(out as ArrayBuffer);
}

export async function downloadWorksheetExcelXlsx(
  opts: WorksheetExcelExportOptions
): Promise<void> {
  const bytes = await buildWorksheetXlsxBuffer(opts);
  triggerBlobDownload(
    bytes,
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    opts.fileName.endsWith(".xlsx") ? opts.fileName : `${opts.fileName}.xlsx`
  );
}

export interface CompetitionLeaderboardExcelOptions {
  title: string;
  subtitle?: string;
  rankingMode: LeaderboardRankingMode;
  totalQuestions: number;
  entries: RankedCompetitionEntry[];
  fileName: string;
}

/**
 * Exports ranked Competition Winners & Sequential Results as a styled RTL Excel (.xlsx) report.
 */
export async function downloadCompetitionResultsExcelXlsx(
  opts: CompetitionLeaderboardExcelOptions
): Promise<void> {
  const ExcelJS = await loadExcelJS();
  const workbook = new ExcelJS.Workbook();
  workbook.creator = "SUPER MIND Platform";
  workbook.created = new Date();

  const ws = workbook.addWorksheet("النتائج والفائزون", {
    views: [{ rightToLeft: true }],
    pageSetup: {
      paperSize: 9,
      orientation: "landscape",
      fitToPage: true,
      fitToWidth: 1,
      fitToHeight: 0,
    },
  });

  const thinBorder = {
    top: { style: "thin" as const, color: { argb: "FFCBD5E1" } },
    left: { style: "thin" as const, color: { argb: "FFCBD5E1" } },
    bottom: { style: "thin" as const, color: { argb: "FFCBD5E1" } },
    right: { style: "thin" as const, color: { argb: "FFCBD5E1" } },
  };

  ws.columns = [
    { key: "rank", width: 18 },
    { key: "name", width: 28 },
    { key: "gov", width: 20 },
    { key: "time", width: 16 },
    { key: "correct", width: 14 },
    { key: "wrong", width: 14 },
    { key: "unanswered", width: 14 },
    { key: "accuracy", width: 14 },
    { key: "net", width: 14 },
    { key: "status", width: 16 },
  ];

  // Row 1: Title Banner
  ws.mergeCells(1, 1, 1, 10);
  const titleCell = ws.getCell(1, 1);
  titleCell.value = `منصة برنامج العقل الخارق (SUPER MIND) — ${opts.title}`;
  titleCell.font = { name: "Cairo", size: 14, bold: true, color: { argb: "FFFFFFFF" } };
  titleCell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF4F46E5" } };
  titleCell.alignment = { horizontal: "center", vertical: "middle" };
  ws.getRow(1).height = 32;

  // Row 2: Summary Meta Bar
  ws.mergeCells(2, 1, 2, 10);
  const metaCell = ws.getCell(2, 1);
  const rankingText =
    opts.rankingMode === "net_score"
      ? "معيار الترتيب: الأعلى صافي نقاط (صحيحة − خاطئة) ثم الأسرع وقتاً"
      : "معيار الترتيب: الأعلى إجابات صحيحة ثم الأسرع وقتاً ثم الأقل أخطاء";
  metaCell.value = `${opts.subtitle ? `${opts.subtitle}   |   ` : ""}عدد الأسئلة: ${opts.totalQuestions}   |   عدد المشاركين: ${opts.entries.length}   |   ${rankingText}   |   التاريخ: ${new Date().toLocaleDateString("ar-IQ")}`;
  metaCell.font = { name: "Cairo", size: 10, bold: true, color: { argb: "FF1E293B" } };
  metaCell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFF1F5F9" } };
  metaCell.alignment = { horizontal: "center", vertical: "middle", wrapText: true };
  metaCell.border = thinBorder;
  ws.getRow(2).height = 24;

  // Row 4: Column Headers
  const headers = [
    "المركز",
    "اسم الطالب",
    "المحافظة / الملاحظة",
    "الوقت المستغرق",
    "الصحيحة",
    "الخاطئة",
    "غير المحلولة",
    "الدقة %",
    "صافي النقاط",
    "الحالة",
  ];
  const headerRow = ws.getRow(4);
  headerRow.values = headers;
  headerRow.height = 26;
  headerRow.eachCell((cell) => {
    cell.font = { name: "Cairo", size: 11, bold: true, color: { argb: "FFFFFFFF" } };
    cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF0F172A" } };
    cell.alignment = { horizontal: "center", vertical: "middle" };
    cell.border = thinBorder;
  });

  // Rows 5+: Ranked Entries with Top-3 Podium Highlights
  opts.entries.forEach((entry, idx) => {
    const row = ws.addRow([
      entry.rank > 0 ? entry.rankBadgeText : "غير مصنف",
      entry.studentName,
      entry.governorate || entry.notes || "—",
      entry.durationMs > 0 ? entry.formattedTime : "—",
      entry.correctAnswers,
      entry.wrongAnswers,
      entry.unansweredCount,
      `${entry.accuracy}%`,
      entry.netScore,
      entry.statusLabel || "مكتمل",
    ]);
    row.height = 23;

    const fillArgb =
      entry.rank === 1
        ? "FFFEF3C7" // Gold highlight
        : entry.rank === 2
        ? "FFF1F5F9" // Silver highlight
        : entry.rank === 3
        ? "FFFFEDD5" // Bronze highlight
        : idx % 2 === 1
        ? "FFFAFAFC"
        : "FFFFFFFF";

    row.eachCell((cell, colNum) => {
      cell.font = {
        name: "Cairo",
        size: 10,
        bold: colNum <= 2 || entry.rank <= 3 || colNum === 5,
        color: {
          argb:
            colNum === 5
              ? "FF047857"
              : colNum === 6 && entry.wrongAnswers > 0
              ? "FFBE123C"
              : "FF0F172A",
        },
      };
      cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: fillArgb } };
      cell.alignment = {
        horizontal: colNum === 2 ? "right" : "center",
        vertical: "middle",
        wrapText: true,
      };
      cell.border = thinBorder;
    });
  });

  // Footer Row
  const footerIdx = ws.rowCount + 2;
  ws.mergeCells(footerIdx, 1, footerIdx, 10);
  const footCell = ws.getCell(footerIdx, 1);
  footCell.value = "منصة برنامج العقل الخارق (SUPER MIND) — https://supermindiq.com";
  footCell.font = { name: "Cairo", size: 10, bold: true, color: { argb: "FF4F46E5" } };
  footCell.alignment = { horizontal: "center", vertical: "middle" };

  const out = await workbook.xlsx.writeBuffer();
  triggerBlobDownload(
    new Uint8Array(out as ArrayBuffer),
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    opts.fileName.endsWith(".xlsx") ? opts.fileName : `${opts.fileName}.xlsx`
  );
}
