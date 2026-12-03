/**
 * Axis 02 (VIS — Visual Patterns, Odd-One-Out & Symmetry)
 * 3 distinct Kangaroo-grade Level 1 generators: L1-VIS-01, L1-VIS-02, L1-VIS-03
 */

import type { TemplateGeneratorModule } from "../types";
import { createDeterministicRng } from "../prng";
import {
  assembleQuestion,
  buildFiveLabeledOptions,
  makeCanonicalSolver,
} from "./axis-helpers";

const VISUAL_TOKENS = [
  { id: "star", assetId: "star", fill: "#F59E0B", ar: "نجمة صفراء", en: "Yellow Star" },
  { id: "heart", assetId: "heart", fill: "#F43F5E", ar: "قلب أحمر", en: "Red Heart" },
  { id: "diamond", assetId: "diamond", fill: "#10B981", ar: "معين أخضر", en: "Green Diamond" },
  { id: "circle", assetId: "circle", fill: "#3B82F6", ar: "دائرة زرقاء", en: "Blue Circle" },
  { id: "flower", assetId: "flower", fill: "#EC4899", ar: "زهرة وردية", en: "Pink Flower" },
  { id: "rocket", assetId: "rocket", fill: "#7C5CFC", ar: "صاروخ بنفسجي", en: "Purple Rocket" },
  { id: "cat", assetId: "cat", fill: "#FB923C", ar: "قطة برتقالية", en: "Orange Cat" },
  { id: "bee", assetId: "bee", fill: "#FACC15", ar: "نحلة صفراء", en: "Yellow Bee" },
] as const;

/* ═══════════════════════════════════════════════════════════════════
   L1-VIS-01: Repeating Visual Pattern Strip (Missing Item Deduction)
   ═══════════════════════════════════════════════════════════════════ */
export const L1_VIS_01_MODULE: TemplateGeneratorModule = {
  templateId: "L1-VIS-01",
  axis: "VIS",
  version: "1.0.0",
  supportedPoints: [3, 4, 5],
  scenarios: ["default"],
  generate({ seed, points, version = "1.0.0" }) {
    const rng = createDeterministicRng({
      seed,
      version,
      templateId: "L1-VIS-01",
      scenarioId: "pattern-strip",
    });

    const chosenTokens = rng.sample(VISUAL_TOKENS, 5);
    const [t0, t1, t2] = chosenTokens;

    // Cycle structure scales cleanly with difficulty (3 / 4 / 5 points)
    const cycle: (typeof VISUAL_TOKENS)[number][] =
      points === 3
        ? [t0, t1]
        : points === 4
          ? [t0, t1, t2]
          : rng.bool()
            ? [t0, t0, t1, t2]
            : [t0, t1, t2, t1];

    const totalLen = points === 3 ? 8 : points === 4 ? 9 : 11;
    const missingIndex =
      points === 3 ? totalLen - 1 : rng.int(cycle.length + 1, totalLen - 1);

    const sequence = Array.from({ length: totalLen }, (_, i) => cycle[i % cycle.length]);
    const answerToken = sequence[missingIndex];

    const { options, correctOptionId } = buildFiveLabeledOptions({
      rng,
      correct: {
        canonicalValue: answerToken.id,
        labelAr: answerToken.ar,
        labelEn: answerToken.en,
      },
      distractors: chosenTokens
        .filter((t) => t.id !== answerToken.id)
        .map((t) => ({
          canonicalValue: t.id,
          labelAr: t.ar,
          labelEn: t.en,
        })),
    });

    return assembleQuestion({
      templateId: "L1-VIS-01",
      scenarioId: "pattern-strip",
      axis: "VIS",
      points,
      seed,
      version,
      promptAr:
        "تترتب الرموز في الشريط وفق نمط متكرر ومنتظم. ما الرمز الذي يجب وضعه مكان علامة الاستفهام (؟)؟",
      promptEn:
        "The symbols follow a repeating pattern from left to right. Which symbol belongs in the (?) spot?",
      parameters: {
        cycleIds: cycle.map((c) => c.id),
        missingIndex,
      },
      visual: {
        component: "PatternStrip",
        rendererVersion: "1.0.0",
        ariaLabelAr: "شريط نمط بصري متكرر يحتوي على خانة مفقودة",
        ariaLabelEn: "Repeating visual pattern strip with one missing slot",
        preserveLtrCoordinates: true,
        data: {
          mode: "necklace",
          captionAr: "اقرأ النمط من اليسار إلى اليمين",
          captionEn: "Read the pattern left to right",
          items: sequence.map((tok, i) => ({
            assetId: tok.assetId,
            fill: tok.fill,
            isMissing: i === missingIndex,
          })),
        },
      },
      options,
      correctOptionId,
      explanation: {
        summaryAr: `النمط يتكرر كل ${cycle.length} رموز، لذا مكان (?) هو ${answerToken.ar}.`,
        summaryEn: `The pattern repeats every ${cycle.length} symbols, so (?) is ${answerToken.en}.`,
        stepsAr: [
          `نلاحظ وحدة التكرار الأساسية وطولها ${cycle.length} رموز.`,
          `نواصل تكرار الوحدة بالترتيب نفسه حتى الخانة رقم ${missingIndex + 1}.`,
          `نجد أن الرمز الصحيح هو ${answerToken.ar}.`,
        ],
        stepsEn: [
          `Identify the repeating unit of length ${cycle.length}.`,
          `Repeat the unit until position ${missingIndex + 1}.`,
          `The missing symbol is ${answerToken.en}.`,
        ],
        hintsAr: [
          "انظر إلى أول رمزين أو ثلاثة رموز ولاحظ متى يبدأ التكرار.",
          `الوحدة المتكررة طولها ${cycle.length} رموز.`,
          "قارن الخانة المفقودة بالخانة التي تسبقها بمقدار طول الوحدة.",
        ],
        hintsEn: [
          "Look at the start of the strip to find the repeating group.",
          `Each cycle has ${cycle.length} symbols.`,
          "Match position with the previous cycle.",
        ],
      },
    });
  },
  solveIndependently: makeCanonicalSolver((params) => {
    const cycleIds = params.cycleIds as string[];
    const missingIndex = params.missingIndex as number;
    return cycleIds[missingIndex % cycleIds.length];
  }, "PatternStrip cycle lookup"),
};

/* ═══════════════════════════════════════════════════════════════════
   L1-VIS-02: Spot the Different Orientation / Odd Card Out
   ═══════════════════════════════════════════════════════════════════ */
export const L1_VIS_02_MODULE: TemplateGeneratorModule = {
  templateId: "L1-VIS-02",
  axis: "VIS",
  version: "1.0.0",
  supportedPoints: [3, 4, 5],
  scenarios: ["default"],
  generate({ seed, points, version = "1.0.0" }) {
    const rng = createDeterministicRng({
      seed,
      version,
      templateId: "L1-VIS-02",
      scenarioId: "odd-orientation",
    });

    const asymmetricAssets = [
      { assetId: "rocket", ar: "الصاروخ", en: "rocket", fill: "#6344F5" },
      { assetId: "bird", ar: "العصفور", en: "bird", fill: "#0EA5E9" },
      { assetId: "duck", ar: "البطة", en: "duck", fill: "#FACC15" },
      { assetId: "toy-car", ar: "السيارة", en: "toy car", fill: "#3B82F6" },
      { assetId: "bee", ar: "النحلة", en: "bee", fill: "#FBBF24" },
    ] as const;

    const chosen = rng.pick(asymmetricAssets);
    const cardLabels = ["1", "2", "3", "4", "5"] as const;
    const oddIndex = rng.int(0, 4);

    // Base rotation & different rotation (subtle on harder tiers!)
    const baseRot = points === 3 ? 0 : rng.pick([0, 90, 180]);
    const oddRot =
      points === 3
        ? (baseRot + 180) % 360
        : (baseRot + rng.pick([90, 180, 270])) % 360;

    const cells = cardLabels.map((lbl, idx) => ({
      label: lbl,
      assetId: chosen.assetId,
      fill: chosen.fill,
      rotationDeg: idx === oddIndex ? oddRot : baseRot,
    }));

    const correctLabel = cardLabels[oddIndex];
    const { options, correctOptionId } = buildFiveLabeledOptions({
      rng,
      correct: {
        canonicalValue: correctLabel,
        labelAr: `البطاقة ${correctLabel}`,
        labelEn: `Card ${correctLabel}`,
      },
      distractors: cardLabels
        .filter((l) => l !== correctLabel)
        .map((l) => ({
          canonicalValue: l,
          labelAr: `البطاقة ${l}`,
          labelEn: `Card ${l}`,
        })),
    });

    return assembleQuestion({
      templateId: "L1-VIS-02",
      scenarioId: "odd-orientation",
      axis: "VIS",
      points,
      seed,
      version,
      promptAr: `أربع بطاقات يظهر فيها ${chosen.ar} بالاتجاه نفسه تماماً، وبطاقة واحدة فقط مختلفة الاتجاه. أي بطاقة هي المختلفة؟`,
      promptEn: `Four cards show the ${chosen.en} pointing the exact same way, and one card is turned differently. Which card is the odd one out?`,
      parameters: {
        rotations: cells.map((c) => c.rotationDeg),
      },
      visual: {
        component: "ShapeGrid",
        rendererVersion: "1.0.0",
        ariaLabelAr: "خمس بطاقات متشابهة وإحداها تدور باتجاه مختلف",
        ariaLabelEn: "Five cards where one is rotated differently",
        preserveLtrCoordinates: true,
        data: {
          variant: "cards",
          cols: 5,
          captionAr: "قارن اتجاه الشكل في البطاقات الخمس",
          captionEn: "Compare the direction on all 5 cards",
          cells,
        },
      },
      options,
      correctOptionId,
      explanation: {
        summaryAr: `البطاقة ${correctLabel} هي الوحيدة التي يختلف اتجاهها عن البطاقات الأربع الأخرى.`,
        summaryEn: `Card ${correctLabel} is the only one turned in a different direction.`,
        stepsAr: [
          "نلاحظ اتجاه الأربع بطاقات المتطابقة.",
          `عند المقارنة نجد أن البطاقة رقم ${correctLabel} تدور بزاوية مختلفة.`,
        ],
        stepsEn: [
          "Find the direction shared by 4 matching cards.",
          `Card ${correctLabel} is the single card facing a different way.`,
        ],
        hintsAr: [
          "انتبه لاتجاه الرأس أو المقدمة في كل بطاقة.",
          "أربع بطاقات متطابقة تماماً وواحدة فقط مختلفة.",
          "قارن كل بطاقة بالبطاقة المجاورة لها.",
        ],
        hintsEn: [
          "Look closely at which way the front is pointing.",
          "Four cards match identically; only one is turned.",
          "Compare each card against its neighbor.",
        ],
      },
    });
  },
  solveIndependently: makeCanonicalSolver((params) => {
    const rotations = params.rotations as number[];
    const counts = new Map<number, number>();
    for (const r of rotations) counts.set(r, (counts.get(r) || 0) + 1);
    const oddIdx = rotations.findIndex((r) => counts.get(r) === 1);
    return String(oddIdx + 1);
  }, "Unique rotation index"),
};

/* ═══════════════════════════════════════════════════════════════════
   L1-VIS-03: Mirror Symmetry Carpet / Sticker Grid Missing Cell
   ═══════════════════════════════════════════════════════════════════ */
export const L1_VIS_03_MODULE: TemplateGeneratorModule = {
  templateId: "L1-VIS-03",
  axis: "VIS",
  version: "1.0.0",
  supportedPoints: [3, 4, 5],
  scenarios: ["default"],
  generate({ seed, points, version = "1.0.0" }) {
    const rng = createDeterministicRng({
      seed,
      version,
      templateId: "L1-VIS-03",
      scenarioId: "mirror-grid",
    });

    const palette = rng.sample(VISUAL_TOKENS, 5);
    const rows = points === 3 ? 2 : 3;
    const cols = 4; // Left 2 cols mirror cleanly onto Right 2 cols across vertical axis!

    const gridTokens: (typeof VISUAL_TOKENS)[number][] = [];
    for (let r = 0; r < rows; r++) {
      const c0 = rng.pick(palette);
      const c1 = rng.pick(palette.filter((p) => p.id !== c0.id));
      // Mirror across center line: [c0, c1 | c1, c0]
      gridTokens.push(c0, c1, c1, c0);
    }

    const missingRow = rng.int(0, rows - 1);
    const missingCol = rng.pick([2, 3]); // Right side of mirror
    const missingIdx = missingRow * cols + missingCol;
    const mirrorCol = cols - 1 - missingCol;
    const answerToken = gridTokens[missingRow * cols + mirrorCol];

    const { options, correctOptionId } = buildFiveLabeledOptions({
      rng,
      correct: {
        canonicalValue: answerToken.id,
        labelAr: answerToken.ar,
        labelEn: answerToken.en,
      },
      distractors: palette
        .filter((t) => t.id !== answerToken.id)
        .map((t) => ({
          canonicalValue: t.id,
          labelAr: t.ar,
          labelEn: t.en,
        })),
    });

    return assembleQuestion({
      templateId: "L1-VIS-03",
      scenarioId: "mirror-grid",
      axis: "VIS",
      points,
      seed,
      version,
      promptAr:
        "هذه اللوحة متماثلة تماماً حول الخط الأحمر المتقطع (كأنها مرآة). ما الرمز الذي يجب وضعه مكان (؟) ليكتمل التماثل؟",
      promptEn:
        "This board is perfectly symmetric across the dashed red mirror line. Which symbol belongs in (?) to complete the mirror image?",
      parameters: {
        rows,
        cols,
        missingRow,
        missingCol,
        gridIds: gridTokens.map((t) => t.id),
      },
      visual: {
        component: "ShapeGrid",
        rendererVersion: "1.0.0",
        ariaLabelAr: "لوحة رموز متماثلة حول محور عمودي مع خانة مفقودة",
        ariaLabelEn: "Mirror-symmetric symbol grid with one missing slot",
        preserveLtrCoordinates: true,
        data: {
          variant: "matrix",
          rows,
          cols,
          mirrorAxis: "vertical",
          captionAr: "النصف الأيمن صورة مرآة للنصف الأيسر",
          captionEn: "Right half mirrors the left half",
          cells: gridTokens.map((t, idx) => ({
            assetId: t.assetId,
            fill: t.fill,
            isMissing: idx === missingIdx,
          })),
        },
      },
      options,
      correctOptionId,
      explanation: {
        summaryAr: `انعكاس الخانة المقابلة في الصف نفسه عبر المرآة يعطينا ${answerToken.ar}.`,
        summaryEn: `Reflecting the matching cell across the mirror line gives ${answerToken.en}.`,
        stepsAr: [
          `ننظر إلى الصف رقم ${missingRow + 1} على الجهة اليسرى من خط المرآة.`,
          `الخانة المقابلة لـ (?) على البعد نفسه من خط المرآة تحتوي على ${answerToken.ar}.`,
        ],
        stepsEn: [
          `Look at row ${missingRow + 1} on the left side of the mirror line.`,
          `The cell at the exact same distance from the red line is ${answerToken.en}.`,
        ],
        hintsAr: [
          "تخيّل أنك تطوي اللوحة على طول الخط الأحمر المتقطع.",
          "الخانة القريبة من الخط الأحمر تنطبق على القريبة، والبعيدة على البعيدة.",
          `انظر إلى الصف رقم ${missingRow + 1} فقط.`,
        ],
        hintsEn: [
          "Imagine folding the board along the dashed red line.",
          "Inner cells mirror inner cells, and outer cells mirror outer cells.",
          `Focus only on row ${missingRow + 1}.`,
        ],
      },
    });
  },
  solveIndependently: makeCanonicalSolver((params) => {
    const cols = params.cols as number;
    const missingRow = params.missingRow as number;
    const missingCol = params.missingCol as number;
    const gridIds = params.gridIds as string[];
    const mirrorCol = cols - 1 - missingCol;
    return gridIds[missingRow * cols + mirrorCol];
  }, "Mirror reflection cell"),
};

export const VIS_GENERATOR_MODULES: readonly TemplateGeneratorModule[] = [
  L1_VIS_01_MODULE,
  L1_VIS_02_MODULE,
  L1_VIS_03_MODULE,
] as const;
