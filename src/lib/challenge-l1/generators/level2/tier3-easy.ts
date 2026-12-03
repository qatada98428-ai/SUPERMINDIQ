/**
 * SUPER MIND CHALLENGE — Level 2 (Grades 3 & 4 / Ecolier Standard)
 * 8 Distinct Easy Tier (3 Points) Generators: L2-E01 .. L2-E08
 */

import type { TemplateGeneratorModule } from "../../types";
import { createDeterministicRng } from "../../prng";
import { buildFiveNumericOptions } from "../num/shared";
import {
  assembleQuestion,
  buildFiveLabeledOptions,
  makeCanonicalSolver,
} from "../axis-helpers";

/* ═══════════════════════════════════════════════════════════════════
   L2-E01: Laser Beam & 45° Mirrors Reflection Chamber
   ═══════════════════════════════════════════════════════════════════ */
function traceLaserExit(
  mirrors: string[][],
  entryRow: number,
  exits: { label: string; side: "top" | "bottom" | "right"; index: number }[]
): string {
  const rows = mirrors.length;
  const cols = mirrors[0].length;
  let r = entryRow;
  let c = 0;
  let dr = 0;
  let dc = 1; // enters moving Right

  for (let guard = 0; guard < 30; guard++) {
    const m = mirrors[r][c];
    if (m === "/") {
      // (0,1)->(-1,0), (0,-1)->(1,0), (1,0)->(0,-1), (-1,0)->(0,1)
      const ndr = -dc;
      const ndc = -dr;
      dr = ndr;
      dc = ndc;
    } else if (m === "\\") {
      // (0,1)->(1,0), (0,-1)->(-1,0), (1,0)->(0,1), (-1,0)->(0,-1)
      const ndr = dc;
      const ndc = dr;
      dr = ndr;
      dc = ndc;
    }
    const nr = r + dr;
    const nc = c + dc;
    if (nr < 0) {
      return exits.find((e) => e.side === "top" && e.index === c)?.label || "NONE";
    }
    if (nr >= rows) {
      return exits.find((e) => e.side === "bottom" && e.index === c)?.label || "NONE";
    }
    if (nc >= cols) {
      return exits.find((e) => e.side === "right" && e.index === r)?.label || "NONE";
    }
    if (nc < 0) return "LEFT";
    r = nr;
    c = nc;
  }
  return "LOOP";
}

export const L2_E01_MODULE: TemplateGeneratorModule = {
  templateId: "L2-E01",
  axis: "PTH",
  version: "1.0.0",
  supportedPoints: [3, 4, 5],
  scenarios: ["mirror-laser"],
  generate({ seed, points = 3, version = "1.0.0" }) {
    const rng = createDeterministicRng({
      seed,
      version,
      templateId: "L2-E01",
      scenarioId: "mirror-laser",
    });

    const exits: { label: string; side: "top" | "bottom" | "right"; index: number }[] = [
      { label: "A", side: "bottom", index: 0 },
      { label: "B", side: "bottom", index: 1 },
      { label: "C", side: "bottom", index: 2 },
      { label: "D", side: "right", index: 1 },
      { label: "E", side: "right", index: 0 },
    ];

    // Curated clean 2×3 mirror chambers that ALWAYS exit cleanly through A..E
    const configs: { mirrors: string[][]; entryRow: number }[] = [
      { mirrors: [["\\", "/", "\\"], ["\\", "/", "/"]], entryRow: 0 },
      { mirrors: [["\\", "", "\\"], ["\\", "", "/"]], entryRow: 0 },
      { mirrors: [["", "\\", "\\"], ["/", "\\", "/"]], entryRow: 0 },
      { mirrors: [["\\", "/", ""], ["\\", "/", "\\"]], entryRow: 0 },
      { mirrors: [["", "", "\\"], ["/", "", ""]], entryRow: 0 },
      { mirrors: [["", "", ""], ["", "/", "\\"]], entryRow: 0 },
    ];

    const chosen = rng.pick(configs);
    const exitLabel = traceLaserExit(chosen.mirrors, chosen.entryRow, exits);

    const { options, correctOptionId } = buildFiveLabeledOptions({
      rng,
      correct: { canonicalValue: exitLabel, labelAr: exitLabel, labelEn: exitLabel },
      distractors: ["A", "B", "C", "D", "E"]
        .filter((l) => l !== exitLabel)
        .map((l) => ({ canonicalValue: l, labelAr: l, labelEn: l })),
    });

    return assembleQuestion({
      templateId: "L2-E01",
      scenarioId: "mirror-laser",
      axis: "PTH",
      points,
      seed,
      version,
      promptAr:
        "ينعكس شعاع الليزر الأحمر عند اصطدامه بكل مرآة مائلة بزاوية قائمة (90°). إلى أي حرف سيخرج شعاع الليزر في النهاية؟",
      promptEn:
        "The red laser beam bounces off every angled mirror at a right angle (90°). At which letter will the laser beam exit?",
      parameters: { mirrors: chosen.mirrors, entryRow: chosen.entryRow, exits },
      visual: {
        component: "MirrorBox",
        rendererVersion: "1.0.0",
        ariaLabelAr: "صندوق مرايا مائلة يدخله شعاع ليزر أحمر",
        ariaLabelEn: "Mirror chamber with an incoming red laser beam",
        preserveLtrCoordinates: true,
        data: {
          rows: 2,
          cols: 3,
          mirrors: chosen.mirrors,
          entryRow: chosen.entryRow,
          exits,
          captionAr: "تتبّع مسار الشعاع الأحمر عبر المرايا",
          captionEn: "Trace the red laser beam through the mirrors",
        },
      },
      options,
      correctOptionId,
      explanation: {
        summaryAr: `بتتبع انعكاسات الشعاع عند كل مرآة، يخرج الليزر عند الحرف ${exitLabel}.`,
        summaryEn: `Tracing each mirror reflection leads the laser directly out at ${exitLabel}.`,
        stepsAr: [
          "يدخل الشعاع الأحمر أفقياً نحو اليمين.",
          "عند كل مرآة مائلة ينعطف الشعاع بزاوية 90° حسب ميل المرآة.",
          `يواصل المسير حتى يخرج عند النقطة ${exitLabel}.`,
        ],
        stepsEn: [
          "The laser enters horizontally heading right.",
          "At each angled mirror it reflects 90°.",
          `Continuing straight between mirrors exits cleanly at ${exitLabel}.`,
        ],
        hintsAr: [
          "تتبع الشعاع خطوة بخطوة بإصبعك من السهم الأحمر.",
          "المرآة (\\) تعكس الشعاع القادم من اليسار نحو الأسفل.",
          "المرآة (/) تعكس الشعاع القادم من اليسار نحو الأعلى.",
        ],
        hintsEn: [
          "Trace step by step starting from the red arrow.",
          "A \\ mirror reflects a rightward beam downward.",
          "A / mirror reflects a rightward beam upward.",
        ],
      },
    });
  },
  solveIndependently: makeCanonicalSolver((params) => {
    return traceLaserExit(
      params.mirrors as string[][],
      params.entryRow as number,
      params.exits as { label: string; side: "top" | "bottom" | "right"; index: number }[]
    );
  }, "Optical mirror ray tracer"),
};

/* ═══════════════════════════════════════════════════════════════════
   L2-E02: Periodic Number-Line Kangaroo Jumps
   ═══════════════════════════════════════════════════════════════════ */
export const L2_E02_MODULE: TemplateGeneratorModule = {
  templateId: "L2-E02",
  axis: "NUM",
  version: "1.0.0",
  supportedPoints: [3, 4, 5],
  scenarios: ["kangaroo-hops"],
  generate({ seed, points = 3, version = "1.0.0" }) {
    const rng = createDeterministicRng({
      seed,
      version,
      templateId: "L2-E02",
      scenarioId: "kangaroo-hops",
    });

    const pattern = rng.pick([
      { jumps: [2, 1, 1], cycleDist: 4, cycleJumps: 3, descAr: "قفزة كبيرة (+2) ثم قفزتين صغيرتين (+1، +1)", descEn: "1 big jump (+2) then 2 small jumps (+1, +1)" },
      { jumps: [3, 1, 1], cycleDist: 5, cycleJumps: 3, descAr: "قفزة كبيرة (+3) ثم قفزتين صغيرتين (+1، +1)", descEn: "1 big jump (+3) then 2 small jumps (+1, +1)" },
      { jumps: [3, 2], cycleDist: 5, cycleJumps: 2, descAr: "قفزة كبيرة (+3) ثم قفزة متوسطة (+2)", descEn: "1 big jump (+3) then 1 medium jump (+2)" },
    ]);

    const cycles = rng.int(3, 5);
    const target = cycles * pattern.cycleDist;
    const totalJumps = cycles * pattern.cycleJumps;

    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: totalJumps,
      pedagogicalDistractors: [
        cycles,
        totalJumps - 1,
        totalJumps + 1,
        totalJumps + pattern.cycleJumps,
      ],
      minAllowed: 3,
      maxAllowed: 30,
      formatAr: (n) => `${n} قفزات`,
      formatEn: (n) => `${n} jumps`,
    });

    return assembleQuestion({
      templateId: "L2-E02",
      scenarioId: "kangaroo-hops",
      axis: "NUM",
      points,
      seed,
      version,
      promptAr: `يقفز الكنغر على خط الأعداد بنمط متكرر: ${pattern.descAr}. إذا بدأ عند 0 ووصل إلى ${target}، فكم قفزةً قفز في المجموع؟`,
      promptEn: `A kangaroo hops along the number line repeating: ${pattern.descEn}. Starting at 0 and landing on ${target}, how many jumps does it make in total?`,
      parameters: {
        cycleDist: pattern.cycleDist,
        cycleJumps: pattern.cycleJumps,
        target,
      },
      visual: {
        component: "NumberLineJump",
        rendererVersion: "1.0.0",
        ariaLabelAr: "خط أعداد يوضح دورة قفزات الكنغر",
        ariaLabelEn: "Number line showing one full cycle of kangaroo jumps",
        preserveLtrCoordinates: true,
        data: {
          maxShown: Math.max(7, pattern.cycleDist + 2),
          jumps: pattern.jumps,
          captionAr: `دورة واحدة: ${pattern.cycleJumps} قفزات تقطع ${pattern.cycleDist} وحدات`,
          captionEn: `1 cycle = ${pattern.cycleJumps} jumps covering ${pattern.cycleDist} units`,
        },
      },
      options,
      correctOptionId,
      explanation: {
        summaryAr: `كل ${pattern.cycleJumps} قفزات تقطع ${pattern.cycleDist} وحدات، ولدينا ${cycles} دورات إذن ${cycles} × ${pattern.cycleJumps} = ${totalJumps} قفزات.`,
        summaryEn: `Each cycle of ${pattern.cycleJumps} jumps covers ${pattern.cycleDist} units. In ${target} there are ${cycles} cycles, so ${cycles} × ${pattern.cycleJumps} = ${totalJumps} jumps.`,
        stepsAr: [
          `نحسب المسافة في دورة واحدة: ${pattern.jumps.join(" + ")} = ${pattern.cycleDist}.`,
          `عدد الدورات للوصول إلى ${target} = ${target} ÷ ${pattern.cycleDist} = ${cycles} دورات.`,
          `مجموع القفزات = ${cycles} × ${pattern.cycleJumps} = ${totalJumps} قفزات.`,
        ],
        stepsEn: [
          `One cycle covers ${pattern.jumps.join(" + ")} = ${pattern.cycleDist} units.`,
          `Number of cycles = ${target} ÷ ${pattern.cycleDist} = ${cycles}.`,
          `Total jumps = ${cycles} × ${pattern.cycleJumps} = ${totalJumps}.`,
        ],
        hintsAr: [
          `انظر إلى أين يصل الكنغر بعد دورة واحدة (${pattern.cycleDist}).`,
          `كم مرة تتكرر الدورة للوصول إلى ${target}؟`,
          `اضرب عدد الدورات في عدد قفزات الدورة الواحدة (${pattern.cycleJumps}).`,
        ],
        hintsEn: [
          `See how far 1 full cycle goes (${pattern.cycleDist}).`,
          `Divide ${target} by ${pattern.cycleDist} to get the number of cycles.`,
          `Multiply cycles by ${pattern.cycleJumps} jumps per cycle.`,
        ],
      },
    });
  },
  solveIndependently: makeCanonicalSolver((params) => {
    const t = params.target as number;
    const cd = params.cycleDist as number;
    const cj = params.cycleJumps as number;
    return String((t / cd) * cj);
  }, "Periodic jump division"),
};

/* ═══════════════════════════════════════════════════════════════════
   L2-E03: Balanced Equation Box Pair (Difference Invariance!)
   ═══════════════════════════════════════════════════════════════════ */
export const L2_E03_MODULE: TemplateGeneratorModule = {
  templateId: "L2-E03",
  axis: "NUM",
  version: "1.0.0",
  supportedPoints: [3, 4, 5],
  scenarios: ["equation-pair"],
  generate({ seed, points = 3, version = "1.0.0" }) {
    const rng = createDeterministicRng({
      seed,
      version,
      templateId: "L2-E03",
      scenarioId: "equation-pair",
    });

    const baseYear = rng.pick([2024, 2025, 2026, 2030]);
    const diff = rng.int(2, 5);
    const leftNum = baseYear;
    const rightNum = baseYear - diff;

    // Correct pair (x, y) satisfies leftNum + x = rightNum + y => y - x = diff
    const x = rng.int(2, 6);
    const y = x + diff;
    const correctKey = `${x},${y}`;

    const wrongDiffs = [diff + 1, diff - 1, diff + 2, diff + 3];
    const distractors = wrongDiffs.map((wd, i) => {
      const a = rng.int(1, 7) + (i % 2);
      const b = a + wd;
      return {
        canonicalValue: `${a},${b}`,
        labelAr: `${a} و ${b}`,
        labelEn: `${a} and ${b}`,
      };
    });

    const { options, correctOptionId } = buildFiveLabeledOptions({
      rng,
      correct: {
        canonicalValue: correctKey,
        labelAr: `${x} و ${y}`,
        labelEn: `${x} and ${y}`,
      },
      distractors,
    });

    return assembleQuestion({
      templateId: "L2-E03",
      scenarioId: "equation-pair",
      axis: "NUM",
      points,
      seed,
      version,
      promptAr:
        "أي زوج من الأعداد التالية يمكن وضعه بالترتيب (الأصفر ثم الأخضر) في المربعين الخاليين لجعل المعادلة صحيحة؟",
      promptEn:
        "Which pair of numbers can be placed in order (first box, then second box) to make the equation true?",
      parameters: { leftNum, rightNum },
      visual: {
        component: "EquationStrip",
        rendererVersion: "1.0.0",
        ariaLabelAr: `معادلة ${leftNum} + مربع = ${rightNum} + مربع`,
        ariaLabelEn: `Equation ${leftNum} + box = ${rightNum} + box`,
        preserveLtrCoordinates: true,
        data: {
          variant: "equation",
          leftExpr: `${leftNum} +`,
          rightExpr: `${rightNum} +`,
          captionAr: "قارن الفرق بين العددين الكبيرين بذكاء!",
          captionEn: "Compare the difference between the two big numbers!",
        },
      },
      options,
      correctOptionId,
      explanation: {
        summaryAr: `الفرق بين ${leftNum} و${rightNum} هو ${diff}، لذا يجب أن يزيد العدد الثاني عن الأول بمقدار ${diff} (${x} و ${y}).`,
        summaryEn: `${leftNum} is ${diff} more than ${rightNum}, so the second box must be ${diff} more than the first (${x} and ${y}).`,
        stepsAr: [
          `نلاحظ أن ${leftNum} أكبر من ${rightNum} بمقدار ${diff}.`,
          `لتتساوى الكفتان يجب أن يكون العدد في المربع الثاني أكبر من الأول بمقدار ${diff}.`,
          `التحقق: ${leftNum} + ${x} = ${leftNum + x} و ${rightNum} + ${y} = ${rightNum + y}.`,
        ],
        stepsEn: [
          `${leftNum} − ${rightNum} = ${diff}.`,
          `So the pair must have difference ${diff}: ${y} − ${x} = ${diff}.`,
          `Check: ${leftNum} + ${x} = ${rightNum} + ${y} = ${leftNum + x}.`,
        ],
        hintsAr: [
          "لا داعي لجمع الأعداد الكبيرة بالكامل — انظر للفرق بينهما فقط!",
          `بكم يزيد ${leftNum} عن ${rightNum}؟`,
          `ابحث عن الزوج الذي الفرق بين عدديه يساوي ${diff}.`,
        ],
        hintsEn: [
          "No need to add large numbers — compare their difference!",
          `How much bigger is ${leftNum} than ${rightNum}?`,
          `Find the pair whose difference equals ${diff}.`,
        ],
      },
    });
  },
  solveIndependently: (question) => {
    const l = question.parameters.leftNum as number;
    const r = question.parameters.rightNum as number;
    const targetDiff = l - r;
    const matches = question.options
      .filter((o) => {
        const [a, b] = o.canonicalValue.split(",").map(Number);
        return b - a === targetDiff;
      })
      .map((o) => o.id);
    return {
      matchingOptionIds: matches,
      expectedCanonicalAnswer:
        question.options.find((o) => o.id === matches[0])?.canonicalValue || "",
      notes: `Difference must equal ${targetDiff}`,
    };
  },
};

/* ═══════════════════════════════════════════════════════════════════
   L2-E04: 2-Per-Row & 2-Per-Column Coin Grid Repair
   ═══════════════════════════════════════════════════════════════════ */
export const L2_E04_MODULE: TemplateGeneratorModule = {
  templateId: "L2-E04",
  axis: "LOG",
  version: "1.0.0",
  supportedPoints: [3, 4, 5],
  scenarios: ["coin-grid-2x2"],
  generate({ seed, points = 3, version = "1.0.0" }) {
    const rng = createDeterministicRng({
      seed,
      version,
      templateId: "L2-E04",
      scenarioId: "coin-grid-2x2",
    });

    // Start with a valid 4×4 grid having EXACTLY 2 coins in every row & every column
    const rowPerm = rng.shuffle([0, 1, 2, 3]);
    const colPerm = rng.shuffle([0, 1, 2, 3]);
    const basePairs: [number, number][] = [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 0],
    ];

    const grid: boolean[][] = Array.from({ length: 4 }, () => [false, false, false, false]);
    for (let r = 0; r < 4; r++) {
      for (const c of basePairs[r]) {
        grid[rowPerm[r]][colPerm[c]] = true;
      }
    }

    // Move ONE coin from (srcR, srcC) to an empty cell (badR, badC) with badR != srcR && badC != srcC!
    // Then row badR has 3 coins, col badC has 3 coins -> ONLY the coin at (badR, badC) fixes BOTH in 1 move!
    const coinCells: [number, number][] = [];
    const emptyCells: [number, number][] = [];
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        if (grid[r][c]) coinCells.push([r, c]);
        else emptyCells.push([r, c]);
      }
    }

    const src = rng.pick(coinCells);
    const validBad = emptyCells.filter(([r, c]) => r !== src[0] && c !== src[1]);
    const bad = rng.pick(validBad);

    grid[src[0]][src[1]] = false;
    grid[bad[0]][bad[1]] = true;

    // Label the misplaced coin + 4 other valid coins as A..E
    const currentCoins: [number, number][] = [];
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        if (grid[r][c]) currentCoins.push([r, c]);
      }
    }
    const otherCoins = rng.sample(
      currentCoins.filter(([r, c]) => !(r === bad[0] && c === bad[1])),
      4
    );

    const labels = rng.shuffle(["A", "B", "C", "D", "E"]);
    const badLabel = labels[0];
    const labelMap = new Map<string, string>();
    labelMap.set(`${bad[0]},${bad[1]}`, badLabel);
    otherCoins.forEach(([r, c], i) => labelMap.set(`${r},${c}`, labels[i + 1]));

    const cells = [];
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        cells.push({
          isCoin: grid[r][c],
          coinLabel: labelMap.get(`${r},${c}`),
        });
      }
    }

    const { options, correctOptionId } = buildFiveLabeledOptions({
      rng,
      correct: {
        canonicalValue: badLabel,
        labelAr: `العملة ${badLabel}`,
        labelEn: `Coin ${badLabel}`,
      },
      distractors: ["A", "B", "C", "D", "E"]
        .filter((l) => l !== badLabel)
        .map((l) => ({
          canonicalValue: l,
          labelAr: `العملة ${l}`,
          labelEn: `Coin ${l}`,
        })),
    });

    return assembleQuestion({
      templateId: "L2-E04",
      scenarioId: "coin-grid-2x2",
      axis: "LOG",
      points,
      seed,
      version,
      promptAr:
        "تريد ريما أن تحتوي كل صف وكل عمود في الشبكة على عملتين ذهبيتين بالضبط. أي عملة واحدة يجب أن تنقلها إلى مربع فارغ لتحقيق ذلك؟",
      promptEn:
        "Rema wants every row and every column of the grid to have exactly 2 gold coins. Which single coin must she move to an empty square?",
      parameters: {
        grid,
        labeledCoords: Array.from(labelMap.entries()),
      },
      visual: {
        component: "NumberGrid",
        rendererVersion: "1.0.0",
        ariaLabelAr: "شبكة 4 في 4 تحتوي على عملات ذهبية بعضها مرقم بحروف",
        ariaLabelEn: "4x4 grid containing gold coins with letter labels",
        preserveLtrCoordinates: true,
        data: {
          rows: 4,
          cols: 4,
          cells,
          captionAr: "الهدف: عملتان فقط في كل صف وعملتان في كل عمود",
          captionEn: "Goal: exactly 2 coins in every row & column",
        },
      },
      options,
      correctOptionId,
      explanation: {
        summaryAr: `العملة ${badLabel} تقع عند تقاطع الصف الذي فيه 3 عملات والعمود الذي فيه 3 عملات، فنقلها يحل المشكلة بخطوة واحدة.`,
        summaryEn: `Coin ${badLabel} sits where the 3-coin row meets the 3-coin column, so moving it fixes both in one step.`,
        stepsAr: [
          "نعدّ العملات في كل صف فنجد صفاً واحداً فيه 3 عملات وصفاً فيه عملة واحدة.",
          "نعدّ العملات في كل عمود فنجد عموداً واحداً فيه 3 عملات وعموداً فيه عملة واحدة.",
          `تقاطع الصف الزائد والعمود الزائد يعطينا العملة ${badLabel}.`,
        ],
        stepsEn: [
          "Find the unique row that has 3 coins instead of 2.",
          "Find the unique column that has 3 coins instead of 2.",
          `Their intersection holds Coin ${badLabel}.`,
        ],
        hintsAr: [
          "عدّ العملات في كل صف: أي صف يحتوي على 3 عملات؟",
          "عدّ العملات في كل عمود: أي عمود يحتوي على 3 عملات؟",
          "العملة المطلوبة موجودة في تقاطع ذلك الصف وذلك العمود!",
        ],
        hintsEn: [
          "Count each row to spot the one with 3 coins.",
          "Count each column to spot the one with 3 coins.",
          "Pick the coin sitting in both the overloaded row and column!",
        ],
      },
    });
  },
  solveIndependently: makeCanonicalSolver((params) => {
    const grid = params.grid as boolean[][];
    const entries = params.labeledCoords as [string, string][];
    const badRow = grid.findIndex((row) => row.filter(Boolean).length === 3);
    let badCol = -1;
    for (let c = 0; c < 4; c++) {
      let cnt = 0;
      for (let r = 0; r < 4; r++) if (grid[r][c]) cnt++;
      if (cnt === 3) badCol = c;
    }
    const found = entries.find(([k]) => k === `${badRow},${badCol}`);
    return found ? found[1] : "NONE";
  }, "Overloaded row/col intersection"),
};

/* ═══════════════════════════════════════════════════════════════════
   L2-E05: Bee-to-Flower Arrow Sequence Matching (Ecolier Classic)
   ═══════════════════════════════════════════════════════════════════ */
export const L2_E05_MODULE: TemplateGeneratorModule = {
  templateId: "L2-E05",
  axis: "PTH",
  version: "1.0.0",
  supportedPoints: [3, 4, 5],
  scenarios: ["bee-arrows-choice"],
  generate({ seed, points = 3, version = "1.0.0" }) {
    const rng = createDeterministicRng({
      seed,
      version,
      templateId: "L2-E05",
      scenarioId: "bee-arrows-choice",
    });

    const rows = 4;
    const cols = 4;
    const goalR = rng.int(2, 3);
    const goalC = rng.int(2, 3);

    const buildSeq = (rSteps: number, dSteps: number) => {
      const arr = [
        ...Array.from({ length: rSteps }, () => "→"),
        ...Array.from({ length: dSteps }, () => "↓"),
      ];
      return rng.shuffle(arr).join(" ");
    };

    const correctSeq = buildSeq(goalC, goalR);
    const wrongPairs: [number, number][] = [
      [goalC - 1, goalR],
      [goalC + 1, goalR],
      [goalC, goalR - 1],
      [goalC, goalR + 1],
    ];

    const { options, correctOptionId } = buildFiveLabeledOptions({
      rng,
      correct: {
        canonicalValue: `${goalC},${goalR}`,
        labelAr: correctSeq,
        labelEn: correctSeq,
      },
      distractors: wrongPairs.map(([c, r]) => {
        const s = buildSeq(c, r);
        return { canonicalValue: `${c},${r}`, labelAr: s, labelEn: s };
      }),
    });

    return assembleQuestion({
      templateId: "L2-E05",
      scenarioId: "bee-arrows-choice",
      axis: "PTH",
      points,
      seed,
      version,
      promptAr:
        "تريد النحلة الطيران من مربعها في الزاوية العلوية اليسرى إلى الزهرة. أي مجموعة من الأسهم (تُقرأ من اليسار إلى اليمين) ستوصلها إلى الزهرة بالضبط؟",
      promptEn:
        "Buzz the bee wants to fly from the top-left corner to the flower. Which set of arrows will bring the bee directly to the flower?",
      parameters: { goalR, goalC },
      visual: {
        component: "MotionScene",
        rendererVersion: "1.0.0",
        ariaLabelAr: "شبكة 4 في 4 فيها نحلة وزهرة",
        ariaLabelEn: "4x4 grid showing a bee and a flower",
        preserveLtrCoordinates: true,
        data: {
          rows,
          cols,
          markers: [
            { row: 0, col: 0, assetId: "bee", isStart: true },
            { row: goalR, col: goalC, assetId: "flower" },
          ],
          captionAr: "احسب عدد الخطوات لليمين وعدد الخطوات للأسفل",
          captionEn: "Count steps right (→) and steps down (↓)",
        },
      },
      options,
      correctOptionId,
      explanation: {
        summaryAr: `للوصول إلى الزهرة تحتاج النحلة بالضبط ${goalC} خطوات لليمين (→) و ${goalR} خطوات للأسفل (↓).`,
        summaryEn: `To reach the flower, the bee needs exactly ${goalC} right steps (→) and ${goalR} down steps (↓).`,
        stepsAr: [
          `المسافة الأفقية = ${goalC} خطوات نحو اليمين (→).`,
          `المسافة العمودية = ${goalR} خطوات نحو الأسفل (↓).`,
          "المسار الصحيح هو الخيار الذي يحتوي على هذا العدد من الأسهم بالضبط.",
        ],
        stepsEn: [
          `Horizontal distance = ${goalC} steps right (→).`,
          `Vertical distance = ${goalR} steps down (↓).`,
          "Match the choice with exactly those arrow counts.",
        ],
        hintsAr: [
          "عدّ كم مربعاً تحتاج النحلة للتحرك يميناً (→).",
          "عدّ كم مربعاً تحتاج النحلة للتحرك للأسفل (↓).",
          "ترتيب الأسهم لا يغيّر نقطة النهاية — المهم هو عدد كل اتجاه!",
        ],
        hintsEn: [
          "Count how many right arrows (→) are required.",
          "Count how many down arrows (↓) are required.",
          "Order doesn't change the endpoint — check the counts!",
        ],
      },
    });
  },
  solveIndependently: makeCanonicalSolver((params) => {
    return `${params.goalC},${params.goalR}`;
  }, "Net displacement (dx, dy)"),
};

/* ═══════════════════════════════════════════════════════════════════
   L2-E06: Two-Step Substitution Balance (Algebraic Animals)
   ═══════════════════════════════════════════════════════════════════ */
export const L2_E06_MODULE: TemplateGeneratorModule = {
  templateId: "L2-E06",
  axis: "MEA",
  version: "1.0.0",
  supportedPoints: [3, 4, 5],
  scenarios: ["animal-substitution"],
  generate({ seed, points = 3, version = "1.0.0" }) {
    const rng = createDeterministicRng({
      seed,
      version,
      templateId: "L2-E06",
      scenarioId: "animal-substitution",
    });

    const catsPerBear = rng.int(2, 3);
    const ducksPerCat = rng.int(2, 4);
    const extraCats = rng.int(1, 2);
    const totalDucks = (catsPerBear + extraCats) * ducksPerCat;

    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: totalDucks,
      pedagogicalDistractors: [
        catsPerBear * ducksPerCat,
        catsPerBear + ducksPerCat + extraCats,
        totalDucks + ducksPerCat,
        totalDucks - ducksPerCat,
      ],
      minAllowed: 4,
      maxAllowed: 30,
      formatAr: (n) => `${n} بطات`,
      formatEn: (n) => `${n} ducks`,
    });

    return assembleQuestion({
      templateId: "L2-E06",
      scenarioId: "animal-substitution",
      axis: "MEA",
      points,
      seed,
      version,
      promptAr: `إذا كان وزن الدب الواحد يساوي وزن ${catsPerBear} قطط، ووزن القطة الواحدة يساوي وزن ${ducksPerCat} بطات. فكم بطة توازن دباً واحداً ومعه ${extraCats === 1 ? "قطة واحدة" : "قطتان"}؟`,
      promptEn: `One bear weighs the same as ${catsPerBear} cats, and one cat weighs the same as ${ducksPerCat} ducks. How many ducks balance 1 bear plus ${extraCats} ${extraCats === 1 ? "cat" : "cats"}?`,
      parameters: { catsPerBear, ducksPerCat, extraCats },
      visual: {
        component: "EquationStrip",
        rendererVersion: "1.0.0",
        ariaLabelAr: "معادلتا وزن بالحيوانات: دب يساوي قططاً وقطة تساوي بطات",
        ariaLabelEn: "Animal weight equations linking bear, cats, and ducks",
        preserveLtrCoordinates: true,
        data: {
          variant: "substitution",
          rules: [
            { leftAsset: "bear", leftCount: 1, rightAsset: "cat", rightCount: catsPerBear },
            { leftAsset: "cat", leftCount: 1, rightAsset: "duck", rightCount: ducksPerCat },
          ],
        },
      },
      options,
      correctOptionId,
      explanation: {
        summaryAr: `الدب + ${extraCats} قطة = ${catsPerBear + extraCats} قطط، وبضربها في ${ducksPerCat} نحصل على ${totalDucks} بطات.`,
        summaryEn: `1 bear + ${extraCats} cat(s) = ${catsPerBear + extraCats} cats = ${catsPerBear + extraCats} × ${ducksPerCat} = ${totalDucks} ducks.`,
        stepsAr: [
          `نستبدل الدب بـ ${catsPerBear} قطط، فيصبح المجموع ${catsPerBear} + ${extraCats} = ${catsPerBear + extraCats} قطط.`,
          `كل قطة تساوي ${ducksPerCat} بطات، إذن: ${catsPerBear + extraCats} × ${ducksPerCat} = ${totalDucks} بطات.`,
        ],
        stepsEn: [
          `Replace the bear with ${catsPerBear} cats → ${catsPerBear + extraCats} cats total.`,
          `Each cat equals ${ducksPerCat} ducks → ${catsPerBear + extraCats} × ${ducksPerCat} = ${totalDucks} ducks.`,
        ],
        hintsAr: [
          "حوّل الدب إلى قطط أولاً ثم أضف القطط الإضافية.",
          `لديك الآن ${catsPerBear + extraCats} قطط في المجموع.`,
          `اضرب عدد القطط في ${ducksPerCat} لمعرفة عدد البطات.`,
        ],
        hintsEn: [
          "Convert the bear into cats first, then add the extra cat(s).",
          `You have ${catsPerBear + extraCats} cats altogether.`,
          `Multiply by ${ducksPerCat} ducks per cat.`,
        ],
      },
    });
  },
  solveIndependently: makeCanonicalSolver((params) => {
    const a = params.catsPerBear as number;
    const b = params.ducksPerCat as number;
    const c = params.extraCats as number;
    return String((a + c) * b);
  }, "Two-step weight substitution"),
};

/* ═══════════════════════════════════════════════════════════════════
   L2-E07: Missing Cubes to Complete a 3D Rectangular Box
   ═══════════════════════════════════════════════════════════════════ */
export const L2_E07_MODULE: TemplateGeneratorModule = {
  templateId: "L2-E07",
  axis: "SPA",
  version: "1.0.0",
  supportedPoints: [3, 4, 5],
  scenarios: ["complete-box-cubes"],
  generate({ seed, points = 3, version = "1.0.0" }) {
    const rng = createDeterministicRng({
      seed,
      version,
      templateId: "L2-E07",
      scenarioId: "complete-box-cubes",
    });

    const boxX = 2;
    const boxY = 3;
    const boxZ = 2;
    const fullVolume = boxX * boxY * boxZ; // 12 unit cubes
    const color = rng.pick(["sky", "purple", "emerald", "amber"] as const);

    // Back row full (height 2), front row partially filled so every missing spot is crystal clear!
    const h10 = rng.int(1, 2);
    const h11 = rng.int(0, 1);
    const h12 = rng.int(0, 1);
    const h02 = rng.int(1, 2);

    const heights = [
      [2, 2, h02],
      [h10, h11, h12],
    ];

    const voxels: { x: number; y: number; z: number; color: typeof color }[] = [];
    let present = 0;
    for (let x = 0; x < boxX; x++) {
      for (let y = 0; y < boxY; y++) {
        present += heights[x][y];
        for (let z = 0; z < heights[x][y]; z++) {
          voxels.push({ x, y, z, color });
        }
      }
    }

    const missing = fullVolume - present;

    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: missing,
      pedagogicalDistractors: [present, missing + 1, missing - 1, missing + 2],
      minAllowed: 1,
      maxAllowed: 12,
      formatAr: (n) => `${n} مكعبات`,
      formatEn: (n) => `${n} cubes`,
    });

    return assembleQuestion({
      templateId: "L2-E07",
      scenarioId: "complete-box-cubes",
      axis: "SPA",
      points,
      seed,
      version,
      promptAr:
        "يريد طارق إكمال هذا المجسم ليصبح صندوقاً كاملاً ممتلئاً بأبعاد (3 × 2 × 2) مكعبات. كم مكعباً صغيراً ينقصه لإكمال الصندوق؟",
      promptEn:
        "Tariq wants to complete this block into a solid (3 × 2 × 2) rectangular box. How many small cubes are missing?",
      parameters: { fullVolume, heights },
      visual: {
        component: "VoxelScene",
        rendererVersion: "1.0.0",
        ariaLabelAr: "مجسم ثلاثي الأبعاد ناقص بعض المكعبات لإكمال صندوق 3 في 2 في 2",
        ariaLabelEn: "3D cube structure missing cubes to form a full 3x2x2 box",
        preserveLtrCoordinates: true,
        data: {
          captionAr: "حجم الصندوق الكامل = 3 × 2 × 2 = 12 مكعباً",
          captionEn: "Full box = 3 × 2 × 2 = 12 unit cubes",
          voxels,
        },
      },
      options,
      correctOptionId,
      explanation: {
        summaryAr: `الصندوق الكامل يحتاج 12 مكعباً، والموجود حالياً ${present} مكعبات، إذن ينقص ${missing} مكعبات.`,
        summaryEn: `The full box holds 12 cubes and ${present} are already placed, so ${missing} cubes are missing.`,
        stepsAr: [
          "عدد المكعبات في الصندوق الكامل = 3 × 2 × 2 = 12 مكعباً.",
          `نعدّ المكعبات الموجودة حالياً = ${present} مكعبات.`,
          `المكعبات الناقصة = 12 − ${present} = ${missing} مكعبات.`,
        ],
        stepsEn: [
          "Full box volume = 3 × 2 × 2 = 12 cubes.",
          `Currently placed cubes = ${present}.`,
          `Missing cubes = 12 − ${present} = ${missing}.`,
        ],
        hintsAr: [
          "احسب أولاً عدد المكعبات في الطبقة السفلى والطبقة العليا (6 + 6 = 12).",
          "عدّ المكعبات الموجودة في الصورة حالياً.",
          "اطرح الموجود من 12.",
        ],
        hintsEn: [
          "A full 3×2×2 box has 6 cubes on bottom + 6 on top = 12.",
          "Count how many cubes are currently shown.",
          "Subtract from 12.",
        ],
      },
    });
  },
  solveIndependently: makeCanonicalSolver((params) => {
    const full = params.fullVolume as number;
    const heights = params.heights as number[][];
    const present = heights.flat().reduce((a, b) => a + b, 0);
    return String(full - present);
  }, "3D cuboid complement volume"),
};

/* ═══════════════════════════════════════════════════════════════════
   L2-E08: Multi-Step Analog Clock (Quarter-Hours & Crossing 12)
   ═══════════════════════════════════════════════════════════════════ */
export const L2_E08_MODULE: TemplateGeneratorModule = {
  templateId: "L2-E08",
  axis: "TIM",
  version: "1.0.0",
  supportedPoints: [3, 4, 5],
  scenarios: ["clock-quarter-hours"],
  generate({ seed, points = 3, version = "1.0.0" }) {
    const rng = createDeterministicRng({
      seed,
      version,
      templateId: "L2-E08",
      scenarioId: "clock-quarter-hours",
    });

    const startHour = rng.int(8, 11);
    const startMin = rng.pick([15, 30, 45]);
    const addMins = rng.pick([75, 90, 105, 135]);

    const total = startHour * 60 + startMin + addMins;
    const endHourRaw = Math.floor(total / 60) % 12;
    const endHour = endHourRaw === 0 ? 12 : endHourRaw;
    const endMin = total % 60;

    const fmt = (h: number, m: number) => `${h}:${String(m).padStart(2, "0")}`;
    const correctStr = fmt(endHour, endMin);

    const distractors = [-30, -15, 15, 30, 60].map((delta) => {
      const t = ((total + delta) % 720 + 720) % 720;
      const hRaw = Math.floor(t / 60) % 12;
      const h = hRaw === 0 ? 12 : hRaw;
      const m = t % 60;
      const s = fmt(h, m);
      return { canonicalValue: s, labelAr: s, labelEn: s };
    });

    const { options, correctOptionId } = buildFiveLabeledOptions({
      rng,
      correct: { canonicalValue: correctStr, labelAr: correctStr, labelEn: correctStr },
      distractors,
    });

    const addH = Math.floor(addMins / 60);
    const addM = addMins % 60;

    return assembleQuestion({
      templateId: "L2-E08",
      scenarioId: "clock-quarter-hours",
      axis: "TIM",
      points,
      seed,
      version,
      promptAr: `انطلق القطار في الوقت الظاهر على الساعة، واستغرقت الرحلة ${addH === 1 ? "ساعة" : "ساعتين"} و${addM} دقيقة. في أي وقت وصل القطار؟`,
      promptEn: `The train departed at the time shown on the clock, and the trip took ${addH} hour${addH > 1 ? "s" : ""} and ${addM} minutes. What time did the train arrive?`,
      parameters: { startHour, startMin, addMins },
      visual: {
        component: "ClockScene",
        rendererVersion: "1.0.0",
        ariaLabelAr: `ساعة عقارب تشير إلى ${fmt(startHour, startMin)}`,
        ariaLabelEn: `Analog clock showing ${fmt(startHour, startMin)}`,
        preserveLtrCoordinates: true,
        data: {
          hour: startHour,
          minute: startMin,
          captionAr: "اقرأ وقت الانطلاق بدقة (ربع / نصف / إلا ربع)",
          captionEn: "Read the departure time carefully",
        },
      },
      options,
      correctOptionId,
      explanation: {
        summaryAr: `وقت الانطلاق ${fmt(startHour, startMin)} + ${addH} ساعة و${addM} دقيقة = ${correctStr}.`,
        summaryEn: `${fmt(startHour, startMin)} + ${addH}h ${addM}m = ${correctStr}.`,
        stepsAr: [
          `تشير الساعة إلى ${fmt(startHour, startMin)}.`,
          `نضيف ${addH} ساعة ثم نضيف ${addM} دقيقة لنصل إلى ${correctStr}.`,
        ],
        stepsEn: [
          `The clock shows ${fmt(startHour, startMin)}.`,
          `Add ${addH} hour(s) and ${addM} minutes to reach ${correctStr}.`,
        ],
        hintsAr: [
          "أضف الساعات الكاملة أولاً، ثم أضف الدقائق.",
          "تذكر أن كل 60 دقيقة تساوي ساعة إضافية.",
          "بعد الساعة 12 نعود إلى الساعة 1.",
        ],
        hintsEn: [
          "Add full hours first, then add the minutes.",
          "Every 60 minutes rolls over into 1 extra hour.",
          "After 12 o'clock the hour wraps back to 1.",
        ],
      },
    });
  },
  solveIndependently: makeCanonicalSolver((params) => {
    const t =
      (params.startHour as number) * 60 +
      (params.startMin as number) +
      (params.addMins as number);
    const hRaw = Math.floor(t / 60) % 12;
    const h = hRaw === 0 ? 12 : hRaw;
    const m = t % 60;
    return `${h}:${String(m).padStart(2, "0")}`;
  }, "Clock quarter-hour addition"),
};

export const L2_TIER3_GENERATORS: readonly TemplateGeneratorModule[] = [
  L2_E01_MODULE,
  L2_E02_MODULE,
  L2_E03_MODULE,
  L2_E04_MODULE,
  L2_E05_MODULE,
  L2_E06_MODULE,
  L2_E07_MODULE,
  L2_E08_MODULE,
] as const;
