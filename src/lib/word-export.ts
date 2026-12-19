/**
 * Microsoft Word (.docx) Generator powered by the official `docx` library
 * Produces 100% standards-compliant RTL Arabic A4 Word documents with
 * customizable question font sizes, question number & text colors,
 * stacked Soroban or horizontal layouts, Write or Multiple-Choice answers,
 * running footer with platform URL & page numbers, and optional Answer Key page.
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

export interface WordWorksheetExportOptions {
  questions: WorksheetQuestion[];
  metadata: WorksheetMetadata;
  answerStyle: WorksheetAnswerStyle;
  layoutStyle: WorksheetLayoutStyle;
  columnsPerRow: number;
  styleConfig: WorksheetStyleConfig;
  fileName: string;
}

function cleanHex(hex: string, fallback = "4F46E5"): string {
  const c = hex.replace("#", "").trim().toUpperCase();
  return /^[0-9A-F]{6}$/.test(c) ? c : fallback;
}

export async function buildWordDocxBlob(
  opts: WordWorksheetExportOptions
): Promise<Blob> {
  const docx = await import("docx");
  const {
    AlignmentType,
    BorderStyle,
    Document,
    Footer,
    Packer,
    PageBreak,
    PageNumber,
    PageOrientation,
    Paragraph,
    ShadingType,
    Table,
    TableCell,
    TableRow,
    TextRun,
    WidthType,
  } = docx;

  const numColor = cleanHex(opts.styleConfig.questionNumberColor, "4F46E5");
  const textColor = cleanHex(opts.styleConfig.questionTextColor, "0F172A");
  const ansColor = cleanHex(opts.styleConfig.answerBoxColor || opts.styleConfig.questionNumberColor, numColor);
  const cols = Math.max(1, Math.min(20, opts.columnsPerRow));
  const rawHalfPt = Math.max(20, Math.min(44, Math.round(opts.styleConfig.questionFontSize * 1.6)));
  const fontHalfPt =
    cols >= 13 ? Math.min(rawHalfPt, 18) : cols >= 8 ? Math.min(rawHalfPt, 22) : rawHalfPt;
  const paperSpec =
    WORKSHEET_PAPER_SIZES[opts.styleConfig.paperSize || "a4"] || WORKSHEET_PAPER_SIZES.a4;
  const sideMarginTwips = cols >= 11 ? 340 : 567;
  const totalWidthTwips = paperSpec.wordWidthTwips - sideMarginTwips * 2;

  const solidBorder = (color: string, size = 6) => ({
    style: BorderStyle.SINGLE,
    size,
    color,
  });

  // ── 1. Header Card Table ──────────────────────────────────────────────
  const trainerStr = opts.metadata.trainerOrSchool.trim()
    ? `المدرب / المؤسسة: ${opts.metadata.trainerOrSchool.trim()}   |   النموذج: ${opts.metadata.modelCode}`
    : `النموذج: ${opts.metadata.modelCode}`;

  const headerTable = new Table({
    width: { size: totalWidthTwips, type: WidthType.DXA },
    visuallyRightToLeft: true,
    borders: {
      top: solidBorder(numColor, 10),
      bottom: solidBorder(numColor, 10),
      left: solidBorder(numColor, 10),
      right: solidBorder(numColor, 10),
      insideHorizontal: solidBorder("DDD6FE", 4),
      insideVertical: solidBorder("DDD6FE", 4),
    },
    rows: [
      new TableRow({
        cantSplit: true,
        children: [
          new TableCell({
            columnSpan: 2,
            width: { size: totalWidthTwips, type: WidthType.DXA },
            shading: { type: ShadingType.CLEAR, fill: numColor },
            margins: { top: 100, bottom: 100, left: 140, right: 140 },
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                bidirectional: true,
                children: [
                  new TextRun({
                    text: `منصة برنامج العقل الخارق (SUPER MIND) — ${opts.metadata.title}`,
                    bold: true,
                    size: 26,
                    color: "FFFFFF",
                    font: "Cairo",
                    rightToLeft: true,
                  }),
                ],
              }),
            ],
          }),
        ],
      }),
      new TableRow({
        cantSplit: true,
        children: [
          new TableCell({
            width: { size: Math.floor(totalWidthTwips / 2), type: WidthType.DXA },
            shading: { type: ShadingType.CLEAR, fill: "F8F7FF" },
            margins: { top: 80, bottom: 80, left: 120, right: 120 },
            children: [
              new Paragraph({
                alignment: AlignmentType.RIGHT,
                bidirectional: true,
                children: [
                  new TextRun({
                    text: "الاسم: .................................................",
                    bold: true,
                    size: 22,
                    font: "Cairo",
                    rightToLeft: true,
                  }),
                ],
              }),
            ],
          }),
          new TableCell({
            width: { size: Math.floor(totalWidthTwips / 2), type: WidthType.DXA },
            shading: { type: ShadingType.CLEAR, fill: "F8F7FF" },
            margins: { top: 80, bottom: 80, left: 120, right: 120 },
            children: [
              new Paragraph({
                alignment: AlignmentType.RIGHT,
                bidirectional: true,
                children: [
                  new TextRun({
                    text: `التاريخ: .... / .... / 202..   |   الوقت: ${opts.metadata.timeText?.trim() || "...................."}`,
                    bold: true,
                    size: 22,
                    font: "Cairo",
                    rightToLeft: true,
                  }),
                ],
              }),
            ],
          }),
        ],
      }),
      new TableRow({
        cantSplit: true,
        children: [
          new TableCell({
            width: { size: Math.floor(totalWidthTwips / 2), type: WidthType.DXA },
            margins: { top: 70, bottom: 70, left: 120, right: 120 },
            children: [
              new Paragraph({
                alignment: AlignmentType.RIGHT,
                bidirectional: true,
                children: [
                  new TextRun({
                    text: `المستوى: ${opts.metadata.levelText}`,
                    bold: true,
                    size: 20,
                    color: numColor,
                    font: "Cairo",
                    rightToLeft: true,
                  }),
                ],
              }),
            ],
          }),
          new TableCell({
            width: { size: Math.floor(totalWidthTwips / 2), type: WidthType.DXA },
            margins: { top: 70, bottom: 70, left: 120, right: 120 },
            children: [
              new Paragraph({
                alignment: AlignmentType.RIGHT,
                bidirectional: true,
                children: [
                  new TextRun({
                    text: trainerStr,
                    bold: true,
                    size: 20,
                    font: "Cairo",
                    rightToLeft: true,
                  }),
                ],
              }),
            ],
          }),
        ],
      }),
      new TableRow({
        cantSplit: true,
        children: [
          new TableCell({
            columnSpan: 2,
            width: { size: totalWidthTwips, type: WidthType.DXA },
            shading: { type: ShadingType.CLEAR, fill: "ECFDF5" },
            margins: { top: 80, bottom: 80, left: 120, right: 120 },
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                bidirectional: true,
                children: [
                  new TextRun({
                    text: `الإجابات الصحيحة: [        ]     |     الإجابات الخاطئة: [        ]     |     الدرجة: [        / ${opts.metadata.totalMarks} ]`,
                    bold: true,
                    size: 22,
                    color: "065F46",
                    font: "Cairo",
                    rightToLeft: true,
                  }),
                ],
              }),
            ],
          }),
        ],
      }),
    ],
  });

  // ── 2. Questions Grid Table ───────────────────────────────────────────
  const colW = Math.floor(totalWidthTwips / cols);
  const questionRows: InstanceType<typeof TableRow>[] = [];

  for (let i = 0; i < opts.questions.length; i += cols) {
    const cells: InstanceType<typeof TableCell>[] = [];
    for (let c = 0; c < cols; c++) {
      const q: WorksheetQuestion | undefined = opts.questions[i + c];
      if (!q) {
        cells.push(
          new TableCell({
            width: { size: colW, type: WidthType.DXA },
            children: [new Paragraph({ text: "" })],
          })
        );
        continue;
      }

      const cellParagraphs: InstanceType<typeof Paragraph>[] = [];

      // Question Number Pill Header
      cellParagraphs.push(
        new Paragraph({
          alignment: AlignmentType.CENTER,
          bidirectional: true,
          shading: { type: ShadingType.CLEAR, fill: numColor },
          spacing: { before: 0, after: 60 },
          children: [
            new TextRun({
              text: cols >= 12 ? `${q.id}` : `س ${q.id}`,
              bold: true,
              size: cols >= 12 ? 15 : 19,
              color: "FFFFFF",
              font: "Cairo",
              rightToLeft: true,
            }),
          ],
        })
      );

      // Numbers Body (Minus sign / operator outside left, digits aligned straight)
      if (opts.layoutStyle === "vertical" && q.operation === "soroban") {
        const alignedLines = formatAlignedSorobanLines(q.numbers);
        alignedLines.forEach((lineStr, idx) => {
          const isLast = idx === alignedLines.length - 1;
          cellParagraphs.push(
            new Paragraph({
              alignment: AlignmentType.CENTER,
              bidirectional: false,
              spacing: { before: 10, after: isLast ? 40 : 10 },
              border: isLast
                ? { bottom: { style: BorderStyle.SINGLE, size: 8, color: numColor } }
                : undefined,
              children: [
                new TextRun({
                  text: lineStr,
                  bold: true,
                  size: fontHalfPt,
                  color: textColor,
                  font: "Consolas",
                }),
              ],
            })
          );
        });
      } else if (opts.layoutStyle === "vertical" && q.numbers.length === 2) {
        const sym = q.operation === "division" ? "÷" : "×";
        const NBSP = "\u00A0";
        const maxD = Math.max(
          String(q.numbers[0]).length,
          String(q.numbers[1]).length
        );
        const topLine = `${NBSP}${String(q.numbers[0]).padStart(maxD, NBSP)}${NBSP}`;
        const botLine = `${sym}${String(q.numbers[1]).padStart(maxD, NBSP)}${NBSP}`;
        cellParagraphs.push(
          new Paragraph({
            alignment: AlignmentType.CENTER,
            bidirectional: false,
            spacing: { before: 20, after: 10 },
            children: [
              new TextRun({
                text: topLine,
                bold: true,
                size: fontHalfPt,
                color: textColor,
                font: "Consolas",
              }),
            ],
          })
        );
        cellParagraphs.push(
          new Paragraph({
            alignment: AlignmentType.CENTER,
            bidirectional: false,
            spacing: { before: 10, after: 40 },
            border: { bottom: { style: BorderStyle.SINGLE, size: 8, color: numColor } },
            children: [
              new TextRun({
                text: botLine,
                bold: true,
                size: fontHalfPt,
                color: textColor,
                font: "Consolas",
              }),
            ],
          })
        );
      } else {
        cellParagraphs.push(
          new Paragraph({
            alignment: AlignmentType.CENTER,
            bidirectional: false,
            spacing: { before: 40, after: 50 },
            border: { bottom: { style: BorderStyle.SINGLE, size: 8, color: numColor } },
            children: [
              new TextRun({
                text: `${q.expressionText} =`,
                bold: true,
                size: Math.max(20, fontHalfPt - 2),
                color: textColor,
                font: "Consolas",
              }),
            ],
          })
        );
      }

      // Answer Slot (Write Box vs Choices)
      if (opts.answerStyle === "choices") {
        const choicesStr = q.choices
          .map((val, idx) => `(${ARABIC_OPTION_LETTERS[idx] || idx + 1}) ${val}`)
          .join("   ");
        cellParagraphs.push(
          new Paragraph({
            alignment: AlignmentType.CENTER,
            bidirectional: true,
            shading: { type: ShadingType.CLEAR, fill: "F8FAFC" },
            border: {
              top: solidBorder(ansColor, 8),
              bottom: solidBorder(ansColor, 8),
              left: solidBorder(ansColor, 8),
              right: solidBorder(ansColor, 8),
            },
            spacing: { before: 50, after: 20 },
            children: [
              new TextRun({
                text: choicesStr,
                bold: true,
                size: 17,
                color: "1E293B",
                font: "Cairo",
                rightToLeft: true,
              }),
            ],
          })
        );
      } else {
        cellParagraphs.push(
          new Paragraph({
            alignment: AlignmentType.CENTER,
            bidirectional: true,
            shading: { type: ShadingType.CLEAR, fill: "FFFFFF" },
            border: {
              top: solidBorder(ansColor, 12),
              bottom: solidBorder(ansColor, 12),
              left: solidBorder(ansColor, 12),
              right: solidBorder(ansColor, 12),
            },
            spacing: { before: 80, after: 30, line: 340 },
            children: [
              new TextRun({
                text: "   ",
                bold: true,
                size: 20,
                color: ansColor,
                font: "Cairo",
              }),
            ],
          })
        );
      }

      cells.push(
        new TableCell({
          width: { size: colW, type: WidthType.DXA },
          margins: { top: 60, bottom: 60, left: 60, right: 60 },
          children: cellParagraphs,
        })
      );
    }

    questionRows.push(
      new TableRow({
        cantSplit: true,
        children: cells,
      })
    );
  }

  const questionsTable = new Table({
    width: { size: colW * cols, type: WidthType.DXA },
    visuallyRightToLeft: true,
    borders: {
      top: solidBorder("CBD5E1", 6),
      bottom: solidBorder("CBD5E1", 6),
      left: solidBorder("CBD5E1", 6),
      right: solidBorder("CBD5E1", 6),
      insideHorizontal: solidBorder("CBD5E1", 6),
      insideVertical: solidBorder("CBD5E1", 6),
    },
    rows: questionRows,
  });

  // ── 3. Optional Answer Key Page ───────────────────────────────────────
  const answerKeyChildren: (InstanceType<typeof Paragraph> | InstanceType<typeof Table>)[] = [];
  if (opts.metadata.includeAnswerKey && opts.questions.length > 0) {
    answerKeyChildren.push(
      new Paragraph({ children: [new PageBreak()] }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        bidirectional: true,
        spacing: { after: 140 },
        children: [
          new TextRun({
            text: `مفتاح الإجابات النموذجية للمدرب وولي الأمر — نموذج ${opts.metadata.modelCode}`,
            bold: true,
            size: 26,
            color: "047857",
            font: "Cairo",
            rightToLeft: true,
          }),
        ],
      })
    );

    const ansCols = 4;
    const ansColW = Math.floor(totalWidthTwips / ansCols);
    const ansRows: InstanceType<typeof TableRow>[] = [];
    for (let i = 0; i < opts.questions.length; i += ansCols) {
      const aCells: InstanceType<typeof TableCell>[] = [];
      for (let c = 0; c < ansCols; c++) {
        const q = opts.questions[i + c];
        if (!q) {
          aCells.push(
            new TableCell({
              width: { size: ansColW, type: WidthType.DXA },
              children: [new Paragraph({ text: "" })],
            })
          );
        } else {
          aCells.push(
            new TableCell({
              width: { size: ansColW, type: WidthType.DXA },
              shading: { type: ShadingType.CLEAR, fill: "ECFDF5" },
              margins: { top: 60, bottom: 60, left: 80, right: 80 },
              children: [
                new Paragraph({
                  alignment: AlignmentType.CENTER,
                  bidirectional: true,
                  children: [
                    new TextRun({
                      text: `س ${q.id}  ←  ${q.correctAnswer}`,
                      bold: true,
                      size: 20,
                      color: "065F46",
                      font: "Cairo",
                      rightToLeft: true,
                    }),
                  ],
                }),
              ],
            })
          );
        }
      }
      ansRows.push(new TableRow({ cantSplit: true, children: aCells }));
    }

    answerKeyChildren.push(
      new Table({
        width: { size: ansColW * ansCols, type: WidthType.DXA },
        visuallyRightToLeft: true,
        borders: {
          top: solidBorder("6EE7B7", 6),
          bottom: solidBorder("6EE7B7", 6),
          left: solidBorder("6EE7B7", 6),
          right: solidBorder("6EE7B7", 6),
          insideHorizontal: solidBorder("A7F3D0", 4),
          insideVertical: solidBorder("A7F3D0", 4),
        },
        rows: ansRows,
      })
    );
  }

  // ── 4. Assemble Document with Running Footer ──────────────────────────
  const doc = new Document({
    sections: [
      {
        properties: {
          page: {
            size: {
              width: paperSpec.wordWidthTwips,
              height: paperSpec.wordHeightTwips,
              orientation:
                paperSpec.orientation === "landscape"
                  ? PageOrientation.LANDSCAPE
                  : PageOrientation.PORTRAIT,
            },
            margin: {
              top: 567,
              bottom: 680,
              left: sideMarginTwips,
              right: sideMarginTwips,
            },
          },
        },
        footers: {
          default: new Footer({
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                bidirectional: true,
                border: { top: solidBorder("CBD5E1", 4) },
                spacing: { before: 60 },
                children: [
                  new TextRun({
                    text: `منصة برنامج العقل الخارق (SUPER MIND) • ${opts.metadata.platformUrl} • نموذج ${opts.metadata.modelCode} • صفحة `,
                    bold: true,
                    size: 18,
                    color: "475569",
                    font: "Cairo",
                    rightToLeft: true,
                  }),
                  new TextRun({
                    children: [PageNumber.CURRENT],
                    bold: true,
                    size: 18,
                    color: numColor,
                  }),
                  new TextRun({
                    text: " من ",
                    bold: true,
                    size: 18,
                    color: "475569",
                    font: "Cairo",
                    rightToLeft: true,
                  }),
                  new TextRun({
                    children: [PageNumber.TOTAL_PAGES],
                    bold: true,
                    size: 18,
                    color: numColor,
                  }),
                ],
              }),
            ],
          }),
        },
        children: [
          headerTable,
          new Paragraph({ spacing: { before: 80, after: 80 }, text: "" }),
          questionsTable,
          ...answerKeyChildren,
        ],
      },
    ],
  });

  return Packer.toBlob(doc);
}

export async function downloadWordDocx(
  opts: WordWorksheetExportOptions
): Promise<void> {
  const blob = await buildWordDocxBlob(opts);
  const bytes = new Uint8Array(await blob.arrayBuffer());
  triggerBlobDownload(
    bytes,
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    opts.fileName.endsWith(".docx") ? opts.fileName : `${opts.fileName}.docx`
  );
}
