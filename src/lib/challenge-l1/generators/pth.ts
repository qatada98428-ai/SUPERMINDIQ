/**
 * Axis 05 (PTH — Grid Arrow Paths, Bridge Route Counting & Obstacle Shortest Path)
 * 3 distinct Kangaroo-grade Level 1 generators: L1-PTH-01, L1-PTH-02, L1-PTH-03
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
   L1-PTH-01: Follow the Arrow Code on a Map Grid
   ═══════════════════════════════════════════════════════════════════ */
export const L1_PTH_01_MODULE: TemplateGeneratorModule = {
  templateId: "L1-PTH-01",
  axis: "PTH",
  version: "1.0.0",
  supportedPoints: [3, 4, 5],
  scenarios: ["default"],
  generate({ seed, points, version = "1.0.0" }) {
    const rng = createDeterministicRng({
      seed,
      version,
      templateId: "L1-PTH-01",
      scenarioId: "arrow-grid-map",
    });

    const rows = 4;
    const cols = 4;
    const startR = rng.int(1, 2);
    const startC = rng.int(1, 2);
    const stepCount = points === 3 ? 3 : points === 4 ? 4 : 5;

    const dirs: ("U" | "D" | "L" | "R")[] = [];
    let curR = startR;
    let curC = startC;

    for (let s = 0; s < stepCount; s++) {
      const validMoves: { d: "U" | "D" | "L" | "R"; nr: number; nc: number }[] = [];
      if (curR > 0) validMoves.push({ d: "U", nr: curR - 1, nc: curC });
      if (curR < rows - 1) validMoves.push({ d: "D", nr: curR + 1, nc: curC });
      if (curC > 0) validMoves.push({ d: "L", nr: curR, nc: curC - 1 });
      if (curC < cols - 1) validMoves.push({ d: "R", nr: curR, nc: curC + 1 });

      // Avoid immediate backtrack & avoid landing back on start at final step
      const filtered = validMoves.filter((m) => {
        if (s === stepCount - 1 && m.nr === startR && m.nc === startC) return false;
        const prev = dirs[s - 1];
        if (
          (prev === "U" && m.d === "D") ||
          (prev === "D" && m.d === "U") ||
          (prev === "L" && m.d === "R") ||
          (prev === "R" && m.d === "L")
        ) {
          return false;
        }
        return true;
      });
      const move = rng.pick(filtered.length > 0 ? filtered : validMoves);
      dirs.push(move.d);
      curR = move.nr;
      curC = move.nc;
    }

    const targets = [
      { id: "flower", assetId: "flower", ar: "الزهرة", en: "Flower" },
      { id: "apple", assetId: "apple", ar: "التفاحة", en: "Apple" },
      { id: "star", assetId: "star", ar: "النجمة", en: "Star" },
      { id: "house", assetId: "house", ar: "البيت", en: "House" },
      { id: "gift-box", assetId: "gift-box", ar: "صندوق الهدية", en: "Gift Box" },
    ];
    const shuffledTargets = rng.shuffle(targets);
    const winningTarget = shuffledTargets[0];

    // Place winningTarget at (curR, curC) and 4 other targets on distinct non-start cells
    const occupied = new Set<string>([`${startR},${startC}`, `${curR},${curC}`]);
    const freeCells: { r: number; c: number }[] = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (!occupied.has(`${r},${c}`)) freeCells.push({ r, c });
      }
    }
    const distractorCells = rng.sample(freeCells, 4);

    const markers = [
      { row: startR, col: startC, assetId: "bee", isStart: true },
      { row: curR, col: curC, assetId: winningTarget.assetId },
      ...distractorCells.map((cell, i) => ({
        row: cell.r,
        col: cell.c,
        assetId: shuffledTargets[i + 1].assetId,
      })),
    ];

    const { options, correctOptionId } = buildFiveLabeledOptions({
      rng,
      correct: {
        canonicalValue: winningTarget.id,
        labelAr: winningTarget.ar,
        labelEn: winningTarget.en,
      },
      distractors: shuffledTargets.slice(1).map((t) => ({
        canonicalValue: t.id,
        labelAr: t.ar,
        labelEn: t.en,
      })),
    });

    return assembleQuestion({
      templateId: "L1-PTH-01",
      scenarioId: "arrow-grid-map",
      axis: "PTH",
      points,
      seed,
      version,
      promptAr:
        "تطير النحلة خطوة واحدة في كل مربع باتباع الأسهم بالترتيب من اليسار إلى اليمين. إلى أي هدف ستصل في النهاية؟",
      promptEn:
        "The bee flies one square per arrow in order from left to right. Which target will it reach at the end?",
      parameters: {
        startR,
        startC,
        arrows: dirs,
        targetCoords: markers
          .filter((m) => !m.isStart)
          .map((m) => ({ r: m.row, c: m.col, id: m.assetId })),
      },
      visual: {
        component: "MotionScene",
        rendererVersion: "1.0.0",
        ariaLabelAr: "شبكة خريطة تحتوي على نحلة وأهداف وأسهم حركة",
        ariaLabelEn: "Grid map with a bee, targets, and directional arrows",
        preserveLtrCoordinates: true,
        data: {
          rows,
          cols,
          markers,
          arrows: dirs,
          captionAr: "اتبع الأسهم من اليسار إلى اليمين",
          captionEn: "Follow arrows from left to right",
        },
      },
      options,
      correctOptionId,
      explanation: {
        summaryAr: `بتتبع الأسهم خطوة بخطوة تصل النحلة إلى ${winningTarget.ar}.`,
        summaryEn: `Following the arrows step by step leads the bee to the ${winningTarget.en}.`,
        stepsAr: [
          "نبدأ من المربع الأصفر حيث تقف النحلة.",
          "ننتقل مربعاً واحداً مع كل سهم بالترتيب من اليسار إلى اليمين.",
          `تتوقف النحلة تماماً عند ${winningTarget.ar}.`,
        ],
        stepsEn: [
          "Start at the highlighted yellow square with the bee.",
          "Move one square for each arrow in order.",
          `You finish right on the ${winningTarget.en}.`,
        ],
        hintsAr: [
          "ابدأ من المربع الأصفر واتبع كل سهم بإصبعك على الشبكة.",
          "اقرأ الأسهم من اليسار إلى اليمين.",
          "كل سهم يعني خطوة واحدة فقط في الاتجاه الموضح.",
        ],
        hintsEn: [
          "Trace each arrow one square at a time from the yellow tile.",
          "Read the arrow strip from left to right.",
          "Each arrow moves exactly one cell.",
        ],
      },
    });
  },
  solveIndependently: makeCanonicalSolver((params) => {
    let r = params.startR as number;
    let c = params.startC as number;
    const arrows = params.arrows as ("U" | "D" | "L" | "R")[];
    for (const a of arrows) {
      if (a === "U") r--;
      else if (a === "D") r++;
      else if (a === "L") c--;
      else if (a === "R") c++;
    }
    const targets = params.targetCoords as { r: number; c: number; id: string }[];
    const hit = targets.find((t) => t.r === r && t.c === c);
    return hit ? hit.id : "NONE";
  }, "Grid arrow simulation"),
};

/* ═══════════════════════════════════════════════════════════════════
   L1-PTH-02: Islands & Bridges Distinct Route Counting
   ═══════════════════════════════════════════════════════════════════ */
export const L1_PTH_02_MODULE: TemplateGeneratorModule = {
  templateId: "L1-PTH-02",
  axis: "PTH",
  version: "1.0.0",
  supportedPoints: [3, 4, 5],
  scenarios: ["default"],
  generate({ seed, points, version = "1.0.0" }) {
    const rng = createDeterministicRng({
      seed,
      version,
      templateId: "L1-PTH-02",
      scenarioId: "island-bridges",
    });

    const abBridges = points === 3 ? 2 : rng.int(2, 3);
    const bcBridges = points === 3 ? rng.int(2, 3) : points === 4 ? rng.int(3, 4) : 4;
    const directBridge = points === 5 ? 1 : 0;
    const totalRoutes = abBridges * bcBridges + directBridge;

    const edges: { from: string; to: string; curveOffset: number }[] = [];
    const offsets = (k: number) =>
      k === 2 ? [-26, 26] : k === 3 ? [-38, 0, 38] : [-48, -16, 16, 48];

    for (const off of offsets(abBridges)) {
      edges.push({ from: "A", to: "B", curveOffset: off });
    }
    for (const off of offsets(bcBridges)) {
      edges.push({ from: "B", to: "C", curveOffset: off });
    }
    if (directBridge === 1) {
      edges.push({ from: "A", to: "C", curveOffset: -78 });
    }

    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: totalRoutes,
      pedagogicalDistractors: [
        abBridges + bcBridges + directBridge,
        totalRoutes + 1,
        totalRoutes - 1,
        totalRoutes + 2,
      ],
      minAllowed: 2,
      maxAllowed: 20,
      formatAr: (n) => arCount(n, AR_NOUNS.route),
      formatEn: (n) => (n === 1 ? "1 path" : `${n} paths`),
    });

    return assembleQuestion({
      templateId: "L1-PTH-02",
      scenarioId: "island-bridges",
      axis: "PTH",
      points,
      seed,
      version,
      promptAr:
        "يريد كريم الذهاب من البيت إلى الحديقة بالسير للأمام فقط على الجسور المرسومة. كم طريقاً مختلفاً يمكنه أن يسلك؟",
      promptEn:
        "Kareem wants to walk from Home to the Park moving forward along the bridges. How many different routes can he take?",
      parameters: { abBridges, bcBridges, directBridge },
      visual: {
        component: "GraphScene",
        rendererVersion: "1.0.0",
        ariaLabelAr: "خريطة جسور تصل بين البيت والجزيرة والحديقة",
        ariaLabelEn: "Bridge map connecting Home, Island, and Park",
        preserveLtrCoordinates: true,
        data: {
          nodes: [
            { id: "A", x: 64, y: 108, labelAr: "البيت", labelEn: "Home", fill: "#F43F5E" },
            { id: "B", x: 190, y: 108, labelAr: "الجزيرة", labelEn: "Island", fill: "#F59E0B" },
            { id: "C", x: 316, y: 108, labelAr: "الحديقة", labelEn: "Park", fill: "#10B981" },
          ],
          edges,
        },
      },
      options,
      correctOptionId,
      explanation: {
        summaryAr: `عدد الطرق عبر الجزيرة = ${abBridges} × ${bcBridges} = ${abBridges * bcBridges}${directBridge ? " + 1 طريق مباشر = " + totalRoutes : ""}.`,
        summaryEn: `Routes via Island = ${abBridges} × ${bcBridges} = ${abBridges * bcBridges}${directBridge ? " + 1 direct bridge = " + totalRoutes : ""}.`,
        stepsAr: [
          `من البيت إلى الجزيرة يوجد ${abBridges} جسور، ومن الجزيرة إلى الحديقة ${bcBridges} جسور.`,
          `لكل جسر أول يوجد ${bcBridges} خيارات للمتابعة، أي ${abBridges} × ${bcBridges} = ${arCount(abBridges * bcBridges, AR_NOUNS.route)}.`,
          ...(directBridge
            ? [`نضيف الطريق المباشر من البيت إلى الحديقة ليصبح المجموع ${arCount(totalRoutes, AR_NOUNS.route)}.`]
            : []),
        ],
        stepsEn: [
          `There are ${abBridges} bridges to the Island and ${bcBridges} bridges to the Park.`,
          `Multiply choices: ${abBridges} × ${bcBridges} = ${abBridges * bcBridges} routes.`,
          ...(directBridge ? [`Add 1 direct bridge = ${totalRoutes} total routes.`] : []),
        ],
        hintsAr: [
          "اختر جسراً واحداً من البيت إلى الجزيرة وعدّ كم طريقاً يكمل منه إلى الحديقة.",
          "كرر العدّ لكل جسر يخرج من البيت.",
          "لا تنسَ التأكد إن كان هناك جسر مباشر في الأعلى!",
        ],
        hintsEn: [
          "Pick one first bridge and count how many second bridges follow it.",
          "Multiply the choices for the two stages.",
          "Check if there is also a direct bridge bypassing the island!",
        ],
      },
    });
  },
  solveIndependently: makeCanonicalSolver((params) => {
    const ab = params.abBridges as number;
    const bc = params.bcBridges as number;
    const d = params.directBridge as number;
    return String(ab * bc + d);
  }, "Bridge route combinatorics"),
};

/* ═══════════════════════════════════════════════════════════════════
   L1-PTH-03: Shortest Obstacle-Free Path (BFS-Verified Grid Maze)
   ═══════════════════════════════════════════════════════════════════ */
function bfsShortestPath(
  rows: number,
  cols: number,
  start: [number, number],
  goal: [number, number],
  obstacles: Set<string>
): number {
  const queue: [number, number, number][] = [[start[0], start[1], 0]];
  const visited = new Set<string>([`${start[0]},${start[1]}`]);
  const deltas = [
    [-1, 0],
    [1, 0],
    [0, -1],
    [0, 1],
  ];

  while (queue.length > 0) {
    const [r, c, d] = queue.shift()!;
    if (r === goal[0] && c === goal[1]) return d;
    for (const [dr, dc] of deltas) {
      const nr = r + dr;
      const nc = c + dc;
      const key = `${nr},${nc}`;
      if (
        nr >= 0 &&
        nr < rows &&
        nc >= 0 &&
        nc < cols &&
        !obstacles.has(key) &&
        !visited.has(key)
      ) {
        visited.add(key);
        queue.push([nr, nc, d + 1]);
      }
    }
  }
  return -1;
}

export const L1_PTH_03_MODULE: TemplateGeneratorModule = {
  templateId: "L1-PTH-03",
  axis: "PTH",
  version: "1.0.0",
  supportedPoints: [3, 4, 5],
  scenarios: ["default"],
  generate({ seed, points, version = "1.0.0" }) {
    const rng = createDeterministicRng({
      seed,
      version,
      templateId: "L1-PTH-03",
      scenarioId: "obstacle-shortest-steps",
    });

    const rows = 4;
    const cols = 4;
    const start: [number, number] = [0, 0];
    const goal: [number, number] = points === 3 ? [2, 3] : [3, 3];

    // Pre-designed clean obstacle walls that force a thoughtful detour
    const obstacleSets: [number, number][][] =
      points === 3
        ? [
            [[0, 2], [1, 1]],
            [[1, 0], [1, 2]],
          ]
        : points === 4
          ? [
              [[0, 2], [1, 2], [2, 1]],
              [[1, 0], [1, 1], [2, 2]],
            ]
          : [
              [[0, 1], [1, 1], [2, 1], [2, 3]],
              [[1, 0], [1, 1], [1, 2], [3, 1]],
            ];

    const chosenObs = rng.pick(obstacleSets);
    const obsSet = new Set(chosenObs.map(([r, c]) => `${r},${c}`));
    const minSteps = bfsShortestPath(rows, cols, start, goal, obsSet);

    const markers = [
      { row: start[0], col: start[1], assetId: "bunny", isStart: true },
      { row: goal[0], col: goal[1], assetId: "house" },
      ...chosenObs.map(([r, c]) => ({
        row: r,
        col: c,
        assetId: "tree",
        isObstacle: true,
      })),
    ];

    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: minSteps,
      pedagogicalDistractors: [minSteps - 1, minSteps + 1, minSteps + 2, minSteps - 2],
      minAllowed: 3,
      maxAllowed: 15,
      formatAr: (n) => arCount(n, AR_NOUNS.step),
      formatEn: (n) => (n === 1 ? "1 step" : `${n} steps`),
    });

    return assembleQuestion({
      templateId: "L1-PTH-03",
      scenarioId: "obstacle-shortest-steps",
      axis: "PTH",
      points,
      seed,
      version,
      promptAr:
        "يريد الأرنب الوصول إلى البيت بأقصر طريق ممكن (يتحرك أفقياً أو عمودياً فقط، ولا يمكنه المرور عبر مربعات الأشجار). ما أقل عدد من الخطوات؟",
      promptEn:
        "The bunny wants to reach the house using the fewest steps (moving up, down, left, or right only, never stepping on tree squares). What is the minimum number of steps?",
      parameters: {
        rows,
        cols,
        start,
        goal,
        obstacles: chosenObs,
      },
      visual: {
        component: "MotionScene",
        rendererVersion: "1.0.0",
        ariaLabelAr: "متاهة شبكية فيها أرنب وبيت وأشجار كعوائق",
        ariaLabelEn: "Grid maze with a bunny, a house, and tree obstacles",
        preserveLtrCoordinates: true,
        data: {
          rows,
          cols,
          markers,
          captionAr: "الحركة للأعلى أو الأسفل أو اليمين أو اليسار فقط",
          captionEn: "Move orthogonally only (avoid trees)",
        },
      },
      options,
      correctOptionId,
      explanation: {
        summaryAr: `أقصر مسار خالٍ من الأشجار يحتاج بالضبط إلى ${arCount(minSteps, AR_NOUNS.step, "acc")}.`,
        summaryEn: `The shortest obstacle-free path takes exactly ${minSteps} steps.`,
        stepsAr: [
          "نبحث عن مسار يتجنب المربعات الرمادية التي تحتوي على الأشجار.",
          `نعدّ المربعات في أقصر طريق لنصل إلى البيت بعد ${arCount(minSteps, AR_NOUNS.step, "acc")}.`,
        ],
        stepsEn: [
          "Find a route that goes around the gray tree obstacles.",
          `Count the single-square moves along the shortest path: ${minSteps} steps.`,
        ],
        hintsAr: [
          "لا تعدّ مربع البداية؛ ابدأ العدّ من أول خطوة يخطوها الأرنب.",
          "جرّب الالتفاف حول صف الأشجار بأقصر طريق.",
          "تأكد من أنك لا تتحرك بشكل مائل.",
        ],
        hintsEn: [
          "Do not count the starting square; start counting on step 1.",
          "Look for the shortest detour around the trees.",
          "Remember: no diagonal moves allowed.",
        ],
      },
    });
  },
  solveIndependently: makeCanonicalSolver((params) => {
    const obs = new Set(
      (params.obstacles as [number, number][]).map(([r, c]) => `${r},${c}`)
    );
    const d = bfsShortestPath(
      params.rows as number,
      params.cols as number,
      params.start as [number, number],
      params.goal as [number, number],
      obs
    );
    return String(d);
  }, "BFS shortest obstacle-free path"),
};

export const PTH_GENERATOR_MODULES: readonly TemplateGeneratorModule[] = [
  L1_PTH_01_MODULE,
  L1_PTH_02_MODULE,
  L1_PTH_03_MODULE,
] as const;
