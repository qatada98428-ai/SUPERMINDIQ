/**
 * Axis 03 (SPA — 3D Cubes, Geometric Figures & Spatial Overlap)
 * 3 distinct Kangaroo-grade Level 1 generators: L1-SPA-01, L1-SPA-02, L1-SPA-03
 */

import type { TemplateGeneratorModule } from "../types";
import { createDeterministicRng } from "../prng";
import { AR_NOUNS, arCount } from "../arabic-grammar";
import { buildFiveNumericOptions } from "./num/shared";
import {
  assembleQuestion,
  buildFiveLabeledOptions,
  makeCanonicalSolver,
} from "./axis-helpers";

/* ═══════════════════════════════════════════════════════════════════
   L1-SPA-01: 3D Isometric Cube Tower Counting (including hidden support!)
   ═══════════════════════════════════════════════════════════════════ */
export const L1_SPA_01_MODULE: TemplateGeneratorModule = {
  templateId: "L1-SPA-01",
  axis: "SPA",
  version: "1.0.0",
  supportedPoints: [3, 4, 5],
  scenarios: ["default"],
  generate({ seed, points, version = "1.0.0" }) {
    const rng = createDeterministicRng({
      seed,
      version,
      templateId: "L1-SPA-01",
      scenarioId: "voxel-tower",
    });

    const color = rng.pick(["purple", "amber", "emerald", "sky", "rose"] as const);

    // Height map [row][col] — guarantees every upper cube has real support below it!
    // Back columns (small x, y) >= front columns so no upper tower obscures a shorter back column unfairly!
    let heights: number[][];
    if (points === 3) {
      const h00 = rng.int(2, 3);
      const h01 = rng.int(1, 2);
      const h10 = rng.int(1, 2);
      const h11 = rng.int(0, 1);
      heights = [
        [h00, h01],
        [h10, h11],
      ];
    } else if (points === 4) {
      const h00 = rng.int(2, 3);
      const h01 = rng.int(1, 2);
      const h02 = rng.int(1, 2);
      const h10 = rng.int(1, 2);
      const h11 = rng.int(1, 1);
      const h12 = rng.int(0, 1);
      heights = [
        [h00, h01, h02],
        [h10, h11, h12],
      ];
    } else {
      const h00 = 3;
      const h01 = rng.int(2, 3);
      const h02 = rng.int(1, 2);
      const h10 = rng.int(2, 2);
      const h11 = rng.int(1, 2);
      const h12 = 1;
      heights = [
        [h00, h01, h02],
        [h10, h11, h12],
      ];
    }

    const voxels: { x: number; y: number; z: number; color: typeof color }[] = [];
    let totalCubes = 0;
    for (let x = 0; x < heights.length; x++) {
      for (let y = 0; y < heights[x].length; y++) {
        const h = heights[x][y];
        totalCubes += h;
        for (let z = 0; z < h; z++) {
          voxels.push({ x, y, z, color });
        }
      }
    }

    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: totalCubes,
      pedagogicalDistractors: [
        totalCubes - 1,
        totalCubes + 1,
        totalCubes - 2,
        totalCubes + 2,
      ],
      minAllowed: 3,
      maxAllowed: 25,
      formatAr: (n) => arCount(n, AR_NOUNS.cube),
      formatEn: (n) => (n === 1 ? "1 cube" : `${n} cubes`),
    });

    return assembleQuestion({
      templateId: "L1-SPA-01",
      scenarioId: "voxel-tower",
      axis: "SPA",
      points,
      seed,
      version,
      promptAr:
        "بنى سامي هذا المجسّم من مكعبات متطابقة متراصة فوق بعضها (لا يوجد مكعب يطفو في الهواء). كم مكعباً استخدم في المجموع؟",
      promptEn:
        "Sami built this solid tower using identical stacked cubes (no cube floats in mid-air). How many cubes did he use in total?",
      parameters: { heights },
      visual: {
        component: "VoxelScene",
        rendererVersion: "1.0.0",
        ariaLabelAr: "مجسم ثلاثي الأبعاد مكون من مكعبات متراصة",
        ariaLabelEn: "3D isometric tower made of stacked unit cubes",
        preserveLtrCoordinates: true,
        data: {
          captionAr: "تذكّر عدّ المكعبات المخفية تحت الأعمدة العالية!",
          captionEn: "Remember to count hidden support cubes underneath!",
          voxels,
        },
      },
      options,
      correctOptionId,
      explanation: {
        summaryAr: `بجمع ارتفاع كل عمود من المكعبات نحصل على ${arCount(totalCubes, AR_NOUNS.cube, "acc")}.`,
        summaryEn: `Adding the height of every column gives ${totalCubes} cubes in total.`,
        stepsAr: [
          "نعدّ عدد المكعبات في كل عمود على حدة (بما فيها المكعبات المخفية في الأسفل).",
          `مجموع الأعمدة = ${heights.flat().filter((h) => h > 0).join(" + ")} = ${arCount(totalCubes, AR_NOUNS.cube)}.`,
        ],
        stepsEn: [
          "Count the height of each vertical stack, including support cubes underneath.",
          `Sum of stacks = ${heights.flat().filter((h) => h > 0).join(" + ")} = ${totalCubes} cubes.`,
        ],
        hintsAr: [
          "قسّم المجسم إلى أعمدة عمودية واحسب طول كل عمود.",
          "كل مكعب مرتفع يوجد تحته مكعبات تسنده إلى الأرض.",
          "اجمع أعداد المكعبات في الصف الخلفي ثم الصف الأمامي.",
        ],
        hintsEn: [
          "Count column by column from top to bottom.",
          "Every elevated cube has supporting cubes beneath it.",
          "Add the back row stacks, then the front row stacks.",
        ],
      },
    });
  },
  solveIndependently: makeCanonicalSolver((params) => {
    const heights = params.heights as number[][];
    const sum = heights.flat().reduce((acc, h) => acc + h, 0);
    return String(sum);
  }, "Sum of voxel column heights"),
};

/* ═══════════════════════════════════════════════════════════════════
   L1-SPA-02: Composite Geometric Figure Counting (Triangles / Rectangles)
   ═══════════════════════════════════════════════════════════════════ */
export const L1_SPA_02_MODULE: TemplateGeneratorModule = {
  templateId: "L1-SPA-02",
  axis: "SPA",
  version: "1.0.0",
  supportedPoints: [3, 4, 5],
  scenarios: ["default"],
  generate({ seed, points, version = "1.0.0" }) {
    const rng = createDeterministicRng({
      seed,
      version,
      templateId: "L1-SPA-02",
      scenarioId: "composite-shapes",
    });

    const targetShape = rng.pick(["triangle", "circle", "rect"] as const);
    const triCount = rng.int(2, points === 3 ? 4 : 6);
    const rectCount = rng.int(2, points === 3 ? 4 : 5);
    const circCount = rng.int(2, points === 3 ? 4 : 5);

    const colors = ["#F43F5E", "#3B82F6", "#10B981", "#F59E0B", "#8B5CF6", "#EC4899"];
    const pieces: {
      shape: "triangle" | "rect" | "circle";
      points?: string;
      x?: number;
      y?: number;
      w?: number;
      h?: number;
      cx?: number;
      cy?: number;
      r?: number;
      fill: string;
    }[] = [];

    // Non-overlapping clean layout slots inside 320x190 canvas
    const slots: { x: number; y: number }[] = [];
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 6; c++) {
        slots.push({ x: 42 + c * 47, y: 42 + r * 52 });
      }
    }
    const pickedSlots = rng.shuffle(slots).slice(0, triCount + rectCount + circCount);
    let cursor = 0;

    for (let i = 0; i < triCount; i++) {
      const s = pickedSlots[cursor++];
      pieces.push({
        shape: "triangle",
        points: `${s.x},${s.y - 17} ${s.x + 18},${s.y + 15} ${s.x - 18},${s.y + 15}`,
        fill: rng.pick(colors),
      });
    }
    for (let i = 0; i < rectCount; i++) {
      const s = pickedSlots[cursor++];
      pieces.push({
        shape: "rect",
        x: s.x - 15,
        y: s.y - 15,
        w: 30,
        h: 30,
        fill: rng.pick(colors),
      });
    }
    for (let i = 0; i < circCount; i++) {
      const s = pickedSlots[cursor++];
      pieces.push({
        shape: "circle",
        cx: s.x,
        cy: s.y,
        r: 15,
        fill: rng.pick(colors),
      });
    }

    const correct =
      targetShape === "triangle"
        ? triCount
        : targetShape === "rect"
          ? rectCount
          : circCount;

    const shapeNameAr =
      targetShape === "triangle"
        ? "مثلثاً"
        : targetShape === "rect"
          ? "مربعاً"
          : "دائرةً";
    const shapeNameEn =
      targetShape === "triangle"
        ? "triangles"
        : targetShape === "rect"
          ? "squares"
          : "circles";

    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct,
      pedagogicalDistractors: [correct - 1, correct + 1, correct + 2, triCount + rectCount],
      minAllowed: 1,
      maxAllowed: 18,
    });

    return assembleQuestion({
      templateId: "L1-SPA-02",
      scenarioId: "composite-shapes",
      axis: "SPA",
      points,
      seed,
      version,
      promptAr: `تأمل لوحة الأشكال الهندسية جيداً. كم ${shapeNameAr} يوجد في اللوحة (بغض النظر عن اللون)؟`,
      promptEn: `Look carefully at the geometric board. How many ${shapeNameEn} are shown in total (regardless of color)?`,
      parameters: {
        targetShape,
        triCount,
        rectCount,
        circCount,
      },
      visual: {
        component: "PolygonScene",
        rendererVersion: "1.0.0",
        ariaLabelAr: "لوحة تحتوي على مثلثات ومربعات ودوائر ملونة",
        ariaLabelEn: "Geometric board showing colorful triangles, squares, and circles",
        preserveLtrCoordinates: true,
        data: {
          pieces,
        },
      },
      options,
      correctOptionId,
      explanation: {
        summaryAr: `يوجد بالضبط ${correct} من الشكل المطلوب في اللوحة.`,
        summaryEn: `There are exactly ${correct} ${shapeNameEn} on the board.`,
        stepsAr: [
          "نمسح اللوحة صفاً تلو الآخر من الأعلى إلى الأسفل.",
          `نعدّ الأشكال المطلوبة فقط بغض النظر عن ألوانها لنجد ${correct}.`,
        ],
        stepsEn: [
          "Scan the board carefully row by row.",
          `Count only the ${shapeNameEn} regardless of color: ${correct}.`,
        ],
        hintsAr: [
          "لا تخلط بين الألوان — ركّز على نوع الشكل فقط.",
          "عدّ الأشكال صفاً بصف حتى لا تكرر أي شكل.",
          "تحقق من العدد مرتين من اليسار إلى اليمين.",
        ],
        hintsEn: [
          "Ignore colors and focus strictly on shape.",
          "Count row by row so you don't double-count.",
          "Recount from left to right to be sure.",
        ],
      },
    });
  },
  solveIndependently: makeCanonicalSolver((params) => {
    const t = params.targetShape as string;
    if (t === "triangle") return String(params.triCount);
    if (t === "rect") return String(params.rectCount);
    return String(params.circCount);
  }, "Exact geometric shape count"),
};

/* ═══════════════════════════════════════════════════════════════════
   L1-SPA-03: Stacked Overlapping Ribbons (Kangaroo Z-Order Puzzle!)
   ═══════════════════════════════════════════════════════════════════ */
export const L1_SPA_03_MODULE: TemplateGeneratorModule = {
  templateId: "L1-SPA-03",
  axis: "SPA",
  version: "1.0.0",
  supportedPoints: [3, 4, 5],
  scenarios: ["default"],
  generate({ seed, points, version = "1.0.0" }) {
    const rng = createDeterministicRng({
      seed,
      version,
      templateId: "L1-SPA-03",
      scenarioId: "overlapping-ribbons",
    });

    const ribbonDefs = [
      { id: "1", ar: "الشريط الأحمر (1)", en: "Red Ribbon (1)", fill: "#F43F5E" },
      { id: "2", ar: "الشريط الأزرق (2)", en: "Blue Ribbon (2)", fill: "#3B82F6" },
      { id: "3", ar: "الشريط الأخضر (3)", en: "Green Ribbon (3)", fill: "#10B981" },
      { id: "4", ar: "الشريط الأصفر (4)", en: "Yellow Ribbon (4)", fill: "#F59E0B" },
      { id: "5", ar: "الشريط البنفسجي (5)", en: "Purple Ribbon (5)", fill: "#8B5CF6" },
    ];

    // 5 intersecting horizontal & vertical slots so overlaps are 100% visually unambiguous!
    const slots = [
      { x: 34, y: 40, w: 252, h: 30 }, // Horizontal top
      { x: 74, y: 20, w: 34, h: 162 }, // Vertical left
      { x: 34, y: 92, w: 252, h: 30 }, // Horizontal middle
      { x: 162, y: 20, w: 34, h: 162 }, // Vertical center
      { x: 34, y: 142, w: 252, h: 30 }, // Horizontal bottom
    ];

    // Shuffle which ribbon is placed in which z-order (index 0 = FIRST/BOTTOM, index 4 = LAST/TOP)
    const zOrder = rng.shuffle(ribbonDefs);
    const askPosition: "top" | "bottom" | "second-top" =
      points === 3 ? "top" : points === 4 ? "bottom" : "second-top";

    const targetRibbon =
      askPosition === "top"
        ? zOrder[4]
        : askPosition === "bottom"
          ? zOrder[0]
          : zOrder[3];

    // Assign alternating H/V slots to consecutive zOrder items so every pair overlaps visibly!
    const orderedSlots = [slots[0], slots[1], slots[2], slots[3], slots[4]];
    const layers = zOrder.map((rib, zIdx) => ({
      id: rib.id,
      labelAr: rib.ar,
      labelEn: rib.en,
      fill: rib.fill,
      ...orderedSlots[zIdx],
    }));

    const { options, correctOptionId } = buildFiveLabeledOptions({
      rng,
      correct: {
        canonicalValue: targetRibbon.id,
        labelAr: targetRibbon.ar,
        labelEn: targetRibbon.en,
      },
      distractors: ribbonDefs
        .filter((r) => r.id !== targetRibbon.id)
        .map((r) => ({
          canonicalValue: r.id,
          labelAr: r.ar,
          labelEn: r.en,
        })),
    });

    const promptAr =
      askPosition === "top"
        ? "وُضعت 5 أشرطة ملونة فوق بعضها على الطاولة. أي شريط وُضع أخيراً في الأعلى تماماً (لا يغطيه أي شريط آخر)؟"
        : askPosition === "bottom"
          ? "وُضعت 5 أشرطة ملونة فوق بعضها على الطاولة. أي شريط وُضع أولاً في الأسفل (تغطيه الأشرطة المتقاطعة معه)؟"
          : "وُضعت 5 أشرطة ملونة فوق بعضها على الطاولة. إذا رفعنا الشريط الموجود في الأعلى تماماً، فأي شريط سيصبح في الأعلى بعده مباشرة؟";

    const promptEn =
      askPosition === "top"
        ? "Five colored ribbons were placed on top of each other. Which ribbon was placed LAST on top (nothing covers it)?"
        : askPosition === "bottom"
          ? "Five colored ribbons were placed on top of each other. Which ribbon was placed FIRST at the very bottom?"
          : "Five colored ribbons were stacked on a table. If we remove the very top ribbon, which ribbon will be completely uncovered next?";

    return assembleQuestion({
      templateId: "L1-SPA-03",
      scenarioId: "overlapping-ribbons",
      axis: "SPA",
      points,
      seed,
      version,
      promptAr,
      promptEn,
      parameters: {
        zOrderIds: zOrder.map((r) => r.id),
        askPosition,
      },
      visual: {
        component: "LayerScene",
        rendererVersion: "1.0.0",
        ariaLabelAr: "خمسة أشرطة ملونة متقاطعة فوق بعضها البعض",
        ariaLabelEn: "Five overlapping colored ribbons stacked on a table",
        preserveLtrCoordinates: true,
        data: {
          captionAr: "انظر بدقة إلى نقاط التقاطع بين الأشرطة",
          captionEn: "Inspect every crossing point carefully",
          layers,
        },
      },
      options,
      correctOptionId,
      explanation: {
        summaryAr: `الإجابة الصحيحة هي ${targetRibbon.ar}.`,
        summaryEn: `The correct ribbon is ${targetRibbon.en}.`,
        stepsAr: [
          "في كل نقطة تقاطع، الشريط الكامل وغير المقطوع يكون فوق الشريط الآخر.",
          `بتتبع التقاطعات نجد أن ${targetRibbon.ar} هو الإجابة الصحيحة.`,
        ],
        stepsEn: [
          "At each crossing, the unbroken ribbon sits on top of the other.",
          `Following all crossings shows ${targetRibbon.en} is the right answer.`,
        ],
        hintsAr: [
          "الشريط الذي في الأعلى تماماً يظهر كاملاً دون أن يقطعه أي شريط آخر.",
          "انظر إلى نقاط التقاطع لترى من يغطي من.",
          "رتّب الأشرطة من الأعلى إلى الأسفل خطوة بخطوة.",
        ],
        hintsEn: [
          "The top ribbon is completely unbroken from end to end.",
          "Check each intersection to see which ribbon passes over.",
          "Order the ribbons one by one from top to bottom.",
        ],
      },
    });
  },
  solveIndependently: makeCanonicalSolver((params) => {
    const zOrderIds = params.zOrderIds as string[];
    const askPosition = params.askPosition as string;
    if (askPosition === "top") return zOrderIds[zOrderIds.length - 1];
    if (askPosition === "bottom") return zOrderIds[0];
    return zOrderIds[zOrderIds.length - 2];
  }, "Ribbon z-order deduction"),
};

export const SPA_GENERATOR_MODULES: readonly TemplateGeneratorModule[] = [
  L1_SPA_01_MODULE,
  L1_SPA_02_MODULE,
  L1_SPA_03_MODULE,
] as const;
