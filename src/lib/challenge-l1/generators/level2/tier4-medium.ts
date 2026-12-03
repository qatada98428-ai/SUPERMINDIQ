/**
 * SUPER MIND CHALLENGE — Level 2 (Grades 3 & 4 / Ecolier Standard)
 * 8 Distinct Medium Tier (4 Points) Generators: L2-M01 .. L2-M08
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
   L2-M01: Sequential Car Overtaking Permutation (Ecolier Classic!)
   ═══════════════════════════════════════════════════════════════════ */
function simulateOvertakes(
  startOrder: number[],
  moves: { fromPos: number; jumpAhead: number }[]
): number[] {
  const arr = [...startOrder];
  for (const m of moves) {
    const [car] = arr.splice(m.fromPos, 1);
    const newPos = Math.max(0, m.fromPos - m.jumpAhead);
    arr.splice(newPos, 0, car);
  }
  return arr;
}

export const L2_M01_MODULE: TemplateGeneratorModule = {
  templateId: "L2-M01",
  axis: "TIM",
  version: "1.0.0",
  supportedPoints: [3, 4, 5],
  scenarios: ["car-overtaking"],
  generate({ seed, points = 4, version = "1.0.0" }) {
    const rng = createDeterministicRng({
      seed,
      version,
      templateId: "L2-M01",
      scenarioId: "car-overtaking",
    });

    const startOrder = [1, 2, 3, 4, 5];
    const movePresets = [
      {
        moves: [
          { fromPos: 4, jumpAhead: 2 },
          { fromPos: 3, jumpAhead: 2 },
          { fromPos: 2, jumpAhead: 2 },
        ],
        descAr:
          "أولاً تخطّت السيارة الأخيرة السيارتين اللتين أمامها، ثم تخطّت السيارة قبل الأخيرة السيارتين اللتين أمامها، وأخيراً تخطّت السيارة التي في المنتصف السيارتين اللتين أمامها.",
        descEn:
          "First, the last car overtakes the 2 cars ahead of it. Next, the second-to-last car overtakes the 2 cars ahead of it. Finally, the middle car overtakes the 2 cars ahead of it.",
      },
      {
        moves: [
          { fromPos: 4, jumpAhead: 3 },
          { fromPos: 4, jumpAhead: 2 },
          { fromPos: 2, jumpAhead: 1 },
        ],
        descAr:
          "أولاً تخطّت السيارة الأخيرة 3 سيارات أمامها، ثم تخطّت السيارة التي أصبحت أخيرة السيارتين اللتين أمامها، وأخيراً تخطّت السيارة التي في المنتصف السيارة التي أمامها مباشرة.",
        descEn:
          "First, the last car overtakes 3 cars ahead. Next, the new last car overtakes 2 cars ahead. Finally, the middle car overtakes the 1 car ahead of it.",
      },
    ];

    const chosen = rng.pick(movePresets);
    const finalOrder = simulateOvertakes(startOrder, chosen.moves);
    const key = finalOrder.join(" , ");

    // Generate 4 realistic distractor permutations
    const d1 = [...finalOrder];
    [d1[0], d1[1]] = [d1[1], d1[0]];
    const d2 = [...finalOrder];
    [d2[2], d2[3]] = [d2[3], d2[2]];
    const d3 = [...finalOrder];
    [d3[1], d3[2]] = [d3[2], d3[1]];
    const d4 = [...finalOrder];
    [d4[3], d4[4]] = [d4[4], d4[3]];

    const { options, correctOptionId } = buildFiveLabeledOptions({
      rng,
      correct: { canonicalValue: finalOrder.join(","), labelAr: key, labelEn: key },
      distractors: [d1, d2, d3, d4].map((d) => ({
        canonicalValue: d.join(","),
        labelAr: d.join(" , "),
        labelEn: d.join(" , "),
      })),
    });

    const carColors = ["#F43F5E", "#10B981", "#3B82F6", "#F59E0B", "#8B5CF6"];

    return assembleQuestion({
      templateId: "L2-M01",
      scenarioId: "car-overtaking",
      axis: "TIM",
      points,
      seed,
      version,
      promptAr: `تتحرك 5 سيارات مرقمة من 1 إلى 5 نحو اليسار. ${chosen.descAr} ما ترتيب السيارات من الأمام (اليسار) إلى الخلف الآن؟`,
      promptEn: `Five cars numbered 1 to 5 are driving left. ${chosen.descEn} What is their order from front (left) to back now?`,
      parameters: { startOrder, moves: chosen.moves },
      visual: {
        component: "EquationStrip",
        rendererVersion: "1.0.0",
        ariaLabelAr: "خمس سيارات مرقمة من 1 إلى 5 تسير باتجاه اليسار",
        ariaLabelEn: "Five numbered cars driving to the left",
        preserveLtrCoordinates: true,
        data: {
          variant: "cars",
          cars: startOrder.map((num, i) => ({ num, fill: carColors[i] })),
        },
      },
      options,
      correctOptionId,
      explanation: {
        summaryAr: `بتنفيذ كل عملية تجاوز بالترتيب يصبح الترتيب النهائي: ${key}.`,
        summaryEn: `Applying each overtake step by step gives the final order: ${key}.`,
        stepsAr: [
          `البداية: ${startOrder.join(" , ")}.`,
          `بعد الحركة الأولى: ${simulateOvertakes(startOrder, chosen.moves.slice(0, 1)).join(" , ")}.`,
          `بعد الحركة الثانية: ${simulateOvertakes(startOrder, chosen.moves.slice(0, 2)).join(" , ")}.`,
          `الترتيب النهائي: ${key}.`,
        ],
        stepsEn: [
          `Start: ${startOrder.join(", ")}.`,
          `After move 1: ${simulateOvertakes(startOrder, chosen.moves.slice(0, 1)).join(", ")}.`,
          `After move 2: ${simulateOvertakes(startOrder, chosen.moves.slice(0, 2)).join(", ")}.`,
          `Final order: ${key}.`,
        ],
        hintsAr: [
          "اكتب الأرقام (1، 2، 3، 4، 5) وطبق كل تجاوز على حدة.",
          "السيارة في المقدمة هي التي على اليسار.",
          "تأكد من موقع السيارة الجديدة قبل تنفيذ الحركة التالية!",
        ],
        hintsEn: [
          "Track the list 1, 2, 3, 4, 5 one move at a time.",
          "The front of the line is on the left.",
          "Use the updated order for the next move!",
        ],
      },
    });
  },
  solveIndependently: makeCanonicalSolver((params) => {
    const finalOrder = simulateOvertakes(
      params.startOrder as number[],
      params.moves as { fromPos: number; jumpAhead: number }[]
    );
    return finalOrder.join(",");
  }, "Sequential overtaking simulation"),
};

/* ═══════════════════════════════════════════════════════════════════
   L2-M02: Subset Sum Complement (Family Ages / 6 Cards Puzzle)
   ═══════════════════════════════════════════════════════════════════ */
export const L2_M02_MODULE: TemplateGeneratorModule = {
  templateId: "L2-M02",
  axis: "NUM",
  version: "1.0.0",
  supportedPoints: [3, 4, 5],
  scenarios: ["subset-ages"],
  generate({ seed, points = 4, version = "1.0.0" }) {
    const rng = createDeterministicRng({
      seed,
      version,
      templateId: "L2-M02",
      scenarioId: "subset-ages",
    });

    // Dynamically pick a set & pair with STRICTLY UNIQUE pair sum among all C(6,2)=15 pairs!
    const candidateSets = [
      [2, 4, 5, 6, 8, 10],
      [3, 5, 6, 8, 11, 13],
      [2, 5, 6, 9, 10, 13],
      [1, 4, 6, 8, 11, 14],
    ];
    const ages = rng.pick(candidateSets);
    const pairSumCounts = new Map<number, [number, number][]>();
    for (let i = 0; i < ages.length; i++) {
      for (let j = i + 1; j < ages.length; j++) {
        const s = ages[i] + ages[j];
        const list = pairSumCounts.get(s) || [];
        list.push([ages[i], ages[j]]);
        pairSumCounts.set(s, list);
      }
    }
    const uniquePairs = Array.from(pairSumCounts.values())
      .filter((l) => l.length === 1)
      .map((l) => l[0]);

    const [a1, a2] = rng.pick(uniquePairs);
    const totalAll = ages.reduce((acc, v) => acc + v, 0);
    const fourSum = totalAll - (a1 + a2);
    const correctKey = `${a1},${a2}`;

    const otherPairs: [number, number][] = [];
    for (let i = 0; i < ages.length; i++) {
      for (let j = i + 1; j < ages.length; j++) {
        if (ages[i] + ages[j] !== a1 + a2) {
          otherPairs.push([ages[i], ages[j]]);
        }
      }
    }
    const pickedDistractors = rng.sample(otherPairs, 4);

    const { options, correctOptionId } = buildFiveLabeledOptions({
      rng,
      correct: {
        canonicalValue: correctKey,
        labelAr: `${a1} و ${a2}`,
        labelEn: `${a1} and ${a2}`,
      },
      distractors: pickedDistractors.map(([x, y]) => ({
        canonicalValue: `${x},${y}`,
        labelAr: `${x} و ${y}`,
        labelEn: `${x} and ${y}`,
      })),
    });

    return assembleQuestion({
      templateId: "L2-M02",
      scenarioId: "subset-ages",
      axis: "NUM",
      points,
      seed,
      version,
      promptAr: `أعمار 6 قطط بالسنوات هي: (${ages.join("، ")}). إذا كان مجموع أعمار 4 قطط منها هو ${fourSum} سنة، فما عمرا القطتين الأخريين؟`,
      promptEn: `The ages of 6 cats are (${ages.join(", ")}). The sum of the ages of four of them is ${fourSum}. What are the ages of the other two cats?`,
      parameters: { ages, fourSum },
      visual: {
        component: "ChoiceScene",
        rendererVersion: "1.0.0",
        ariaLabelAr: "ست قطط تحمل أعمارها بالأرقام",
        ariaLabelEn: "Six cats labeled with their ages",
        preserveLtrCoordinates: true,
        data: {
          groups: [
            {
              titleAr: "أعمار القطط الست",
              titleEn: "Ages of the 6 Cats",
              items: ages.map((age, i) => ({
                assetId: "cat",
                fill: ["#FB923C", "#F59E0B", "#3B82F6", "#10B981", "#8B5CF6", "#F43F5E"][i],
                labelAr: `${age}`,
                labelEn: `${age}`,
              })),
            },
          ],
        },
      },
      options,
      correctOptionId,
      explanation: {
        summaryAr: `مجموع الأعمار الستة = ${totalAll}، إذن مجموع القطتين الأخريين = ${totalAll} − ${fourSum} = ${a1 + a2}، وهما ${a1} و ${a2}.`,
        summaryEn: `Total of all 6 ages = ${totalAll}. Remaining 2 sum to ${totalAll} − ${fourSum} = ${a1 + a2}, uniquely ${a1} and ${a2}.`,
        stepsAr: [
          `نجمع الأعمار الستة كلها: ${ages.join(" + ")} = ${totalAll}.`,
          `نطرح مجموع الأربعة: ${totalAll} − ${fourSum} = ${a1 + a2}.`,
          `الزوج الوحيد في القائمة الذي مجموعه ${a1 + a2} هو (${a1} و ${a2}).`,
        ],
        stepsEn: [
          `Sum all 6 ages: ${ages.join(" + ")} = ${totalAll}.`,
          `Subtract ${fourSum}: ${totalAll} − ${fourSum} = ${a1 + a2}.`,
          `The unique pair summing to ${a1 + a2} is ${a1} and ${a2}.`,
        ],
        hintsAr: [
          "اجمع أعمار القطط الست كلها أولاً!",
          `اطرح ${fourSum} من المجموع الكلي لتعرف مجموع القطتين الباقيتين.`,
          "ابحث عن خيارين مجموعهما يساوي الباقي.",
        ],
        hintsEn: [
          "Add all 6 ages together first!",
          `Subtract ${fourSum} from the grand total.`,
          "Find which pair sums to that difference.",
        ],
      },
    });
  },
  solveIndependently: makeCanonicalSolver((params) => {
    const ages = params.ages as number[];
    const fourSum = params.fourSum as number;
    const rem = ages.reduce((a, b) => a + b, 0) - fourSum;
    for (let i = 0; i < ages.length; i++) {
      for (let j = i + 1; j < ages.length; j++) {
        if (ages[i] + ages[j] === rem) return `${ages[i]},${ages[j]}`;
      }
    }
    return "NONE";
  }, "Complement pair sum"),
};

/* ═══════════════════════════════════════════════════════════════════
   L2-M03: 3×3 Equal-Sum Magic Grid — Spot the Single Mistake!
   ═══════════════════════════════════════════════════════════════════ */
export const L2_M03_MODULE: TemplateGeneratorModule = {
  templateId: "L2-M03",
  axis: "LOG",
  version: "1.0.0",
  supportedPoints: [3, 4, 5],
  scenarios: ["magic-grid-error"],
  generate({ seed, points = 4, version = "1.0.0" }) {
    const rng = createDeterministicRng({
      seed,
      version,
      templateId: "L2-M03",
      scenarioId: "magic-grid-error",
    });

    // Build a true 3×3 magic square (distinct digits 1..9 + shift k -> all rows & cols equal 15 + 3k!)
    const shift = rng.int(0, 3);
    const base = [
      [8, 1, 6],
      [3, 5, 7],
      [4, 9, 2],
    ].map((row) => row.map((v) => v + shift));

    // Apply random row/col permutation (preserves row & column sums!)
    const rp = rng.shuffle([0, 1, 2]);
    const cp = rng.shuffle([0, 1, 2]);
    const grid = rp.map((r) => cp.map((c) => base[r][c]));
    const targetSum = 15 + 3 * shift;

    // Pick ONE cell (er, ec) and perturb it by +2 or -2 (keeping it distinct from all other cells in grid!)
    const er = rng.int(0, 2);
    const ec = rng.int(0, 2);
    const existingVals = new Set(grid.flat());
    let wrongVal = grid[er][ec] + 2;
    for (const delta of [2, -2, 3, -3, 1, -1]) {
      const cand = grid[er][ec] + delta;
      if (cand >= 1 && !existingVals.has(cand)) {
        wrongVal = cand;
        break;
      }
    }
    grid[er][ec] = wrongVal;

    // Pick 4 other distinct numbers from the grid as distractors
    const otherNums = rng.sample(
      grid.flat().filter((v) => v !== wrongVal),
      4
    );

    const { options, correctOptionId } = buildFiveLabeledOptions({
      rng,
      correct: {
        canonicalValue: String(wrongVal),
        labelAr: `العدد ${wrongVal}`,
        labelEn: `${wrongVal}`,
      },
      distractors: otherNums.map((n) => ({
        canonicalValue: String(n),
        labelAr: `العدد ${n}`,
        labelEn: `${n}`,
      })),
    });

    return assembleQuestion({
      templateId: "L2-M03",
      scenarioId: "magic-grid-error",
      axis: "LOG",
      points,
      seed,
      version,
      promptAr:
        "أراد يوسف أن يكون مجموع الأعداد الثلاثة متساوياً في كل صف وفي كل عمود، لكنه أخطأ في كتابة عدد واحد فقط! ما العدد الذي يجب تصحيحه؟",
      promptEn:
        "Yosif wanted the sum of the 3 numbers in every row and every column to be the same, but he made ONE mistake. Which number must he correct?",
      parameters: { grid },
      visual: {
        component: "NumberGrid",
        rendererVersion: "1.0.0",
        ariaLabelAr: "شبكة أعداد 3 في 3 تحتوي على خطأ في عدد واحد",
        ariaLabelEn: "3x3 number grid containing a single error",
        preserveLtrCoordinates: true,
        data: {
          rows: 3,
          cols: 3,
          cells: grid.flat().map((n) => ({ text: String(n) })),
          captionAr: "احسب مجموع كل صف وكل عمود لتكتشف الخطأ!",
          captionEn: "Check every row sum and column sum!",
        },
      },
      options,
      correctOptionId,
      explanation: {
        summaryAr: `المجموع الصحيح لكل صف وعمود هو ${targetSum}، وتقاطع الصف والعمود المختلفين يقع عند العدد ${wrongVal}.`,
        summaryEn: `The common sum is ${targetSum}. The mismatched row and column intersect at ${wrongVal}.`,
        stepsAr: [
          `نجمع كل صف فنجد صفّين مجموعهما ${targetSum} وصفاً واحداً مختلفاً.`,
          `نجمع كل عمود فنجد عمودين مجموعهما ${targetSum} وعموداً واحداً مختلفاً.`,
          `تقاطع الصف المختلف والعمود المختلف يحدد العدد الخاطئ وهو ${wrongVal}.`,
        ],
        stepsEn: [
          `Two rows sum to ${targetSum}; one row has a different sum.`,
          `Two columns sum to ${targetSum}; one column has a different sum.`,
          `Their intersection pinpoints ${wrongVal}.`,
        ],
        hintsAr: [
          "اجمع أعداد كل صف أفقي على حدة، ستجد صفّين لهما نفس المجموع.",
          "اجمع أعداد كل عمود عمودي على حدة.",
          "العدد الخاطئ موجود في تقاطع الصف المختلف والعمود المختلف!",
        ],
        hintsEn: [
          "Add each row — two rows will share the exact same sum.",
          "Add each column — two columns will match that same sum.",
          "The wrong number sits at the intersection of the odd row and odd column!",
        ],
      },
    });
  },
  solveIndependently: makeCanonicalSolver((params) => {
    const grid = params.grid as number[][];
    const rSums = grid.map((r) => r[0] + r[1] + r[2]);
    const cSums = [0, 1, 2].map((c) => grid[0][c] + grid[1][c] + grid[2][c]);
    const target = rSums[0] === rSums[1] ? rSums[0] : rSums[2];
    const er = rSums.findIndex((s) => s !== target);
    const ec = cSums.findIndex((s) => s !== target);
    return String(grid[er][ec]);
  }, "3x3 magic sum anomaly detection"),
};

/* ═══════════════════════════════════════════════════════════════════
   L2-M04: Double Paper-Fold Number Square Punch Holes (Ecolier Classic!)
   ═══════════════════════════════════════════════════════════════════ */
export const L2_M04_MODULE: TemplateGeneratorModule = {
  templateId: "L2-M04",
  axis: "SPA",
  version: "1.0.0",
  supportedPoints: [3, 4, 5],
  scenarios: ["double-paper-fold"],
  generate({ seed, points = 4, version = "1.0.0" }) {
    const rng = createDeterministicRng({
      seed,
      version,
      templateId: "L2-M04",
      scenarioId: "double-paper-fold",
    });

    const N = 4; // 4×4 numbered 1..16 (super crisp & readable for Grades 3-4!)
    // Fold top half onto bottom (row r <-> 3-r), then left onto right (col c <-> 3-c)
    // Punch in top-left quadrant at (pr, pc) where pr in {0,1}, pc in {0,1}
    const pr = rng.int(0, 1);
    const pc = rng.int(0, 1);

    const cellNum = (r: number, c: number) => r * N + c + 1;
    const punched = [
      cellNum(pr, pc),
      cellNum(pr, N - 1 - pc),
      cellNum(N - 1 - pr, pc),
      cellNum(N - 1 - pr, N - 1 - pc),
    ].sort((a, b) => a - b);

    const correctKey = punched.join(",");
    const correctLabel = punched.join(" ، ");

    // Build 4 plausible distractor quadruples from the other 3 quadrants + off-by-1 shift
    const allQuads: number[][] = [];
    for (let r = 0; r < 2; r++) {
      for (let c = 0; c < 2; c++) {
        if (r === pr && c === pc) continue;
        allQuads.push(
          [
            cellNum(r, c),
            cellNum(r, N - 1 - c),
            cellNum(N - 1 - r, c),
            cellNum(N - 1 - r, N - 1 - c),
          ].sort((a, b) => a - b)
        );
      }
    }
    // Add one trap quadruple (translation instead of reflection!)
    allQuads.push(
      [
        cellNum(pr, pc),
        cellNum(pr, pc + 2),
        cellNum(pr + 2, pc),
        cellNum(pr + 2, pc + 2),
      ].sort((a, b) => a - b)
    );

    const { options, correctOptionId } = buildFiveLabeledOptions({
      rng,
      correct: { canonicalValue: correctKey, labelAr: correctLabel, labelEn: punched.join(", ") },
      distractors: allQuads.map((q) => ({
        canonicalValue: q.join(","),
        labelAr: q.join(" ، "),
        labelEn: q.join(", "),
      })),
    });

    const cells = Array.from({ length: 16 }, (_, idx) => {
      const r = Math.floor(idx / 4);
      const c = idx % 4;
      return {
        text: String(idx + 1),
        isPunchDot: r === pr && c === pc,
      };
    });

    return assembleQuestion({
      templateId: "L2-M04",
      scenarioId: "double-paper-fold",
      axis: "SPA",
      points,
      seed,
      version,
      promptAr:
        "طوت جنى ورقة الأعداد المربعة مرتين تماماً: أولاً على طول الخط الأحمر الأفقي، ثم على طول الخط الأخضر العمودي، ثم ثقبتها عند النقطة الحمراء. ما الأعداد الأربعة التي سيمر الثقب عبرها؟",
      promptEn:
        "Jana folded the numbered square paper twice: first along the red horizontal line, then along the green vertical line, and punched a hole at the red dot. Which 4 numbers get punched?",
      parameters: { N, pr, pc },
      visual: {
        component: "NumberGrid",
        rendererVersion: "1.0.0",
        ariaLabelAr: "مربع أعداد من 1 إلى 16 مع خطي طي ونقطة ثقب",
        ariaLabelEn: "4x4 numbered square with two fold lines and one punch dot",
        preserveLtrCoordinates: true,
        data: {
          rows: 4,
          cols: 4,
          cells,
          foldHorizontalAfterRow: 2,
          foldVerticalAfterCol: 2,
          captionAr: "طي أفقي (أحمر) ثم طي عمودي (أخضر)",
          captionEn: "Horizontal fold (red) + Vertical fold (green)",
        },
      },
      options,
      correctOptionId,
      explanation: {
        summaryAr: `انعكاس المربع ${cellNum(pr, pc)} عبر الخطين الأحمر والأخضر يعطينا الأعداد الأربعة: ${correctLabel}.`,
        summaryEn: `Reflecting square ${cellNum(pr, pc)} across both fold lines punches: ${punched.join(", ")}.`,
        stepsAr: [
          `نبدأ بمربع النقطة الحمراء وهو العدد ${cellNum(pr, pc)}.`,
          `عند فتح الطي العمودي (الأخضر) ينعكس إلى ${cellNum(pr, N - 1 - pc)}.`,
          `عند فتح الطي الأفقي (الأحمر) ينعكس المربعان إلى ${cellNum(N - 1 - pr, pc)} و ${cellNum(N - 1 - pr, N - 1 - pc)}.`,
        ],
        stepsEn: [
          `Start with the punched cell ${cellNum(pr, pc)}.`,
          `Unfolding horizontally mirrors to ${cellNum(pr, N - 1 - pc)}.`,
          `Unfolding vertically mirrors both to ${cellNum(N - 1 - pr, pc)} and ${cellNum(N - 1 - pr, N - 1 - pc)}.`,
        ],
        hintsAr: [
          "الطي يعمل مثل المرآة تماماً — المربع القريب من خط الطي ينعكس إلى القريب، والبعيد إلى البعيد.",
          "افتح الطية الخضراء أولاً لتجد العدد الثاني في نفس الصف.",
          "ثم افتح الطية الحمراء لتجد العددين المقابلين في النصف السفلي.",
        ],
        hintsEn: [
          "Each fold acts like a mirror across the line.",
          "Unfold across the green line first to get the pair in the same row.",
          "Then unfold across the red line to get the matching pair below.",
        ],
      },
    });
  },
  solveIndependently: makeCanonicalSolver((params) => {
    const N = params.N as number;
    const pr = params.pr as number;
    const pc = params.pc as number;
    const num = (r: number, c: number) => r * N + c + 1;
    return [
      num(pr, pc),
      num(pr, N - 1 - pc),
      num(N - 1 - pr, pc),
      num(N - 1 - pr, N - 1 - pc),
    ]
      .sort((a, b) => a - b)
      .join(",");
  }, "Double reflection coordinates"),
};

/* ═══════════════════════════════════════════════════════════════════
   L2-M05: 2D Classroom Seating Grid Multiplication (Ecolier Q15!)
   ═══════════════════════════════════════════════════════════════════ */
export const L2_M05_MODULE: TemplateGeneratorModule = {
  templateId: "L2-M05",
  axis: "NUM",
  version: "1.0.0",
  supportedPoints: [3, 4, 5],
  scenarios: ["classroom-array"],
  generate({ seed, points = 4, version = "1.0.0" }) {
    const rng = createDeterministicRng({
      seed,
      version,
      templateId: "L2-M05",
      scenarioId: "classroom-array",
    });

    const rowsAhead = rng.int(1, 3);
    const rowsBehind = rng.int(1, 2);
    const leftCount = rng.int(2, 4);
    const rightCount = rng.int(2, 5);

    const totalRows = rowsAhead + rowsBehind + 1;
    const totalCols = leftCount + rightCount + 1;
    const totalStudents = totalRows * totalCols;

    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: totalStudents,
      pedagogicalDistractors: [
        (rowsAhead + rowsBehind) * (leftCount + rightCount), // Forgot hero's own row/col!
        totalRows * (leftCount + rightCount),
        (rowsAhead + rowsBehind) * totalCols,
        totalRows + totalCols,
      ],
      minAllowed: 6,
      maxAllowed: 90,
      formatAr: (n) => `${n} طالباً`,
      formatEn: (n) => `${n} pupils`,
    });

    // Illustrative mini seating diagram showing hero's position concept
    const previewCells = Array.from({ length: 9 }, (_, i) => ({
      assetId: "kid",
      fill: i === 4 ? "#F59E0B" : "#7C5CFC",
      highlight: i === 4,
    }));

    return assembleQuestion({
      templateId: "L2-M05",
      scenarioId: "classroom-array",
      axis: "NUM",
      points,
      seed,
      version,
      promptAr: `يجلس طلاب الصف في صفوف متساوية العدد. هناك ${rowsAhead} صفوف أمام رائد و${rowsBehind === 1 ? "صف واحد" : "صفان"} خلفه. وفي صفّه يوجد ${leftCount} طلاب إلى يساره و${rightCount} طلاب إلى يمينه. كم عدد جميع طلاب الصف؟`,
      promptEn: `Pupils sit in equal rows in a classroom. There are ${rowsAhead} rows in front of Raed and ${rowsBehind} row(s) behind him. In his row, there are ${leftCount} pupils on his left and ${rightCount} on his right. How many pupils are in the class altogether?`,
      parameters: { rowsAhead, rowsBehind, leftCount, rightCount },
      visual: {
        component: "ShapeGrid",
        rendererVersion: "1.0.0",
        ariaLabelAr: "رسم توضيحي لموقع الطالب وسط صفوف الفصل",
        ariaLabelEn: "Diagram illustrating seating rows around a student",
        preserveLtrCoordinates: true,
        data: {
          variant: "matrix",
          rows: 3,
          cols: 3,
          cells: previewCells,
          captionAr: "لا تنسَ احتساب رائد وصفّه في المجموع!",
          captionEn: "Remember to include Raed and his row!",
        },
      },
      options,
      correctOptionId,
      explanation: {
        summaryAr: `عدد الصفوف = ${rowsAhead} + 1 + ${rowsBehind} = ${totalRows}، وعدد طلاب كل صف = ${leftCount} + 1 + ${rightCount} = ${totalCols}، إذن المجموع = ${totalRows} × ${totalCols} = ${totalStudents}.`,
        summaryEn: `Rows = ${rowsAhead} + 1 + ${rowsBehind} = ${totalRows}, Columns = ${leftCount} + 1 + ${rightCount} = ${totalCols}, Total = ${totalRows} × ${totalCols} = ${totalStudents}.`,
        stepsAr: [
          `عدد الصفوف الكلي = ${rowsAhead} (أمامه) + 1 (صفه) + ${rowsBehind} (خلفه) = ${totalRows} صفوف.`,
          `عدد الطلاب في كل صف = ${leftCount} (يساره) + 1 (رائد) + ${rightCount} (يمينه) = ${totalCols} طلاب.`,
          `العدد الكلي = ${totalRows} × ${totalCols} = ${totalStudents} طالباً.`,
        ],
        stepsEn: [
          `Total rows = ${rowsAhead} + 1 + ${rowsBehind} = ${totalRows}.`,
          `Pupils per row = ${leftCount} + 1 + ${rightCount} = ${totalCols}.`,
          `Total pupils = ${totalRows} × ${totalCols} = ${totalStudents}.`,
        ],
        hintsAr: [
          "كم صفاً يوجد في الفصل (مع صف رائد)؟",
          "كم طالباً يجلس في صف رائد (مع رائد نفسه)؟",
          "اضرب عدد الصفوف في عدد طلاب كل صف.",
        ],
        hintsEn: [
          "Count total rows including Raed's own row.",
          "Count pupils in Raed's row including Raed himself.",
          "Multiply rows × pupils per row.",
        ],
      },
    });
  },
  solveIndependently: makeCanonicalSolver((params) => {
    const r = (params.rowsAhead as number) + (params.rowsBehind as number) + 1;
    const c = (params.leftCount as number) + (params.rightCount as number) + 1;
    return String(r * c);
  }, "2D grid seating multiplication"),
};

/* ═══════════════════════════════════════════════════════════════════
   L2-M06: Square Carpet Border Dots (Corner Inclusion-Exclusion!)
   ═══════════════════════════════════════════════════════════════════ */
export const L2_M06_MODULE: TemplateGeneratorModule = {
  templateId: "L2-M06",
  axis: "SPA",
  version: "1.0.0",
  supportedPoints: [3, 4, 5],
  scenarios: ["carpet-border-dots"],
  generate({ seed, points = 4, version = "1.0.0" }) {
    const rng = createDeterministicRng({
      seed,
      version,
      templateId: "L2-M06",
      scenarioId: "carpet-border-dots",
    });

    const side = rng.pick([5, 6]); // 5×5 or 6×6 square with 1 outer border of colored tiles
    const borderThickness = rng.pick([1, 2]);
    // Ensure inner hollow exists
    const actualSide = borderThickness === 2 ? 6 : side;
    const inner = actualSide - 2 * borderThickness;
    const borderDots = actualSide * actualSide - inner * inner;

    const cells = Array.from({ length: actualSide * actualSide }, (_, idx) => {
      const r = Math.floor(idx / actualSide);
      const c = idx % actualSide;
      const isBorder =
        r < borderThickness ||
        r >= actualSide - borderThickness ||
        c < borderThickness ||
        c >= actualSide - borderThickness;
      return {
        isPunchDot: isBorder,
        bg: isBorder ? "#FEF3C7" : "#F8FAFC",
      };
    });

    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: borderDots,
      pedagogicalDistractors: [
        actualSide * 4 * borderThickness, // Classic trap: double-counting corners!
        actualSide * actualSide,
        borderDots - 4,
        borderDots + 4,
      ],
      minAllowed: 8,
      maxAllowed: 50,
      formatAr: (n) => `${n} نقطة`,
      formatEn: (n) => `${n} dots`,
    });

    return assembleQuestion({
      templateId: "L2-M06",
      scenarioId: "carpet-border-dots",
      axis: "SPA",
      points,
      seed,
      version,
      promptAr: `بساط مربع مقسّم إلى (${actualSide} × ${actualSide}) مربعات صغيرة، وُضعت نقاط حمراء على حافته بسمك ${borderThickness === 1 ? "صف واحد" : "صفّين"} حول الأضلاع الأربعة كما في الشكل. كم نقطة حمراء على البساط في المجموع؟`,
      promptEn: `A square (${actualSide} × ${actualSide}) carpet has red dots forming a ${borderThickness}-row border along all 4 sides as shown. How many red dots are on the carpet in total?`,
      parameters: { actualSide, borderThickness },
      visual: {
        component: "NumberGrid",
        rendererVersion: "1.0.0",
        ariaLabelAr: `بساط مربع ${actualSide} في ${actualSide} مزين بنقاط حمراء على الحافة`,
        ariaLabelEn: `${actualSide}x${actualSide} square carpet with red border dots`,
        preserveLtrCoordinates: true,
        data: {
          rows: actualSide,
          cols: actualSide,
          cells,
          captionAr: "احسب كل النقاط الحمراء دون تكرار الزوايا!",
          captionEn: "Count all red dots without double-counting corners!",
        },
      },
      options,
      correctOptionId,
      explanation: {
        summaryAr: `المربعات الكلية ${actualSide}×${actualSide} = ${actualSide * actualSide} ناقص المربع الفارغ في الوسط (${inner}×${inner} = ${inner * inner}) = ${borderDots} نقطة.`,
        summaryEn: `Total grid (${actualSide}×${actualSide} = ${actualSide * actualSide}) minus empty center (${inner}×${inner} = ${inner * inner}) = ${borderDots} dots.`,
        stepsAr: [
          `مجموع جميع مربعات البساط = ${actualSide} × ${actualSide} = ${actualSide * actualSide}.`,
          `المربعات الخالية في المنتصف = ${inner} × ${inner} = ${inner * inner}.`,
          `عدد النقاط الحمراء = ${actualSide * actualSide} − ${inner * inner} = ${borderDots} نقطة.`,
        ],
        stepsEn: [
          `Whole square = ${actualSide} × ${actualSide} = ${actualSide * actualSide}.`,
          `Unmarked center = ${inner} × ${inner} = ${inner * inner}.`,
          `Red dots = ${actualSide * actualSide} − ${inner * inner} = ${borderDots}.`,
        ],
        hintsAr: [
          "الطريقة الأذكى: احسب مساحة المربع الكلي ثم اطرح المربع الفارغ في الوسط!",
          `المربع الكلي = ${actualSide} × ${actualSide} = ${actualSide * actualSide}.`,
          `كم مربعاً فارغاً في الوسط؟ (${inner} × ${inner} = ${inner * inner}).`,
        ],
        hintsEn: [
          "Smart shortcut: subtract the blank inner square from the whole square!",
          `Whole grid = ${actualSide * actualSide} squares.`,
          `Blank middle = ${inner * inner} squares.`,
        ],
      },
    });
  },
  solveIndependently: makeCanonicalSolver((params) => {
    const s = params.actualSide as number;
    const b = params.borderThickness as number;
    const inner = s - 2 * b;
    return String(s * s - inner * inner);
  }, "Hollow square area subtraction"),
};

/* ═══════════════════════════════════════════════════════════════════
   L2-M07: Pascal Grid Shortest Routes (Right & Down Only)
   ═══════════════════════════════════════════════════════════════════ */
function pascalPaths(rows: number, cols: number): number {
  const dp: number[][] = Array.from({ length: rows }, () =>
    Array.from({ length: cols }, () => 1)
  );
  for (let r = 1; r < rows; r++) {
    for (let c = 1; c < cols; c++) {
      dp[r][c] = dp[r - 1][c] + dp[r][c - 1];
    }
  }
  return dp[rows - 1][cols - 1];
}

export const L2_M07_MODULE: TemplateGeneratorModule = {
  templateId: "L2-M07",
  axis: "COM",
  version: "1.0.0",
  supportedPoints: [3, 4, 5],
  scenarios: ["pascal-grid-routes"],
  generate({ seed, points = 4, version = "1.0.0" }) {
    const rng = createDeterministicRng({
      seed,
      version,
      templateId: "L2-M07",
      scenarioId: "pascal-grid-routes",
    });

    const dims = rng.pick([
      { rows: 3, cols: 3 }, // 6 routes
      { rows: 3, cols: 4 }, // 10 routes
      { rows: 4, cols: 3 }, // 10 routes
      { rows: 2, cols: 5 }, // 5 routes
    ]);

    const routes = pascalPaths(dims.rows, dims.cols);

    const cells = Array.from({ length: dims.rows * dims.cols }, (_, idx) => {
      const r = Math.floor(idx / dims.cols);
      const c = idx % dims.cols;
      if (r === 0 && c === 0) return { text: "بداية", bg: "#DCFCE7", textColor: "#166534" };
      if (r === dims.rows - 1 && c === dims.cols - 1)
        return { text: "هدف", bg: "#FEF3C7", textColor: "#92400E" };
      return { text: "" };
    });

    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: routes,
      pedagogicalDistractors: [
        dims.rows + dims.cols,
        dims.rows * dims.cols,
        routes - 1,
        routes + 2,
      ],
      minAllowed: 2,
      maxAllowed: 25,
      formatAr: (n) => `${n} طرق`,
      formatEn: (n) => `${n} routes`,
    });

    return assembleQuestion({
      templateId: "L2-M07",
      scenarioId: "pascal-grid-routes",
      axis: "COM",
      points,
      seed,
      version,
      promptAr:
        "يريد روبوت صغير الانتقال من مربع «بداية» إلى مربع «هدف» بالتحرك خطوة واحدة لليمين (→) أو للأسفل (↓) فقط. كم طريقاً مختلفاً يمكنه أن يسلك؟",
      promptEn:
        "A little robot moves from the Start square to the Goal square stepping only Right (→) or Down (↓). How many different shortest routes can it take?",
      parameters: dims,
      visual: {
        component: "NumberGrid",
        rendererVersion: "1.0.0",
        ariaLabelAr: `شبكة ${dims.rows} في ${dims.cols} من البداية إلى الهدف`,
        ariaLabelEn: `${dims.rows}x${dims.cols} grid from Start to Goal`,
        preserveLtrCoordinates: true,
        data: {
          rows: dims.rows,
          cols: dims.cols,
          cells,
          captionAr: "الحركة لليمين (→) أو للأسفل (↓) فقط",
          captionEn: "Move Right (→) or Down (↓) only",
        },
      },
      options,
      correctOptionId,
      explanation: {
        summaryAr: `بجمع عدد الطرق الواصلة لكل مربع (من الأعلى + من اليسار) نصل إلى الهدف بـ ${routes} طرق مختلفة.`,
        summaryEn: `Summing routes from above + from left in each cell yields ${routes} routes to the Goal.`,
        stepsAr: [
          "كل مربع في الصف الأول والعمود الأول له طريق واحد فقط (1).",
          "كل مربع داخلي يساوي مجموع المربع فوقه والمربع على يساره.",
          `نواصل الجمع حتى مربع الهدف لنحصل على ${routes} طرق.`,
        ],
        stepsEn: [
          "Every top-row and left-column square has 1 path.",
          "Each inner square equals (top neighbor) + (left neighbor).",
          `The bottom-right Goal equals ${routes} distinct routes.`,
        ],
        hintsAr: [
          "اكتب الرقم 1 في جميع مربعات الصف الأول والعمود الأول.",
          "لكل مربع آخر: اجمع الرقم الذي فوقه مع الرقم الذي على يساره.",
          "الرقم الذي تصل إليه في مربع «هدف» هو الإجابة!",
        ],
        hintsEn: [
          "Write 1 along the top row and left column.",
          "For every other square, add the number above + the number to its left.",
          "The final number in the Goal square is the answer!",
        ],
      },
    });
  },
  solveIndependently: makeCanonicalSolver((params) => {
    return String(pascalPaths(params.rows as number, params.cols as number));
  }, "Pascal DP grid path count"),
};

/* ═══════════════════════════════════════════════════════════════════
   L2-M08: 5-Ribbon Stacking Order (Deduce Exact 2nd or 3rd Ribbon!)
   ═══════════════════════════════════════════════════════════════════ */
export const L2_M08_MODULE: TemplateGeneratorModule = {
  templateId: "L2-M08",
  axis: "SPA",
  version: "1.0.0",
  supportedPoints: [3, 4, 5],
  scenarios: ["ribbon-mid-order"],
  generate({ seed, points = 4, version = "1.0.0" }) {
    const rng = createDeterministicRng({
      seed,
      version,
      templateId: "L2-M08",
      scenarioId: "ribbon-mid-order",
    });

    const defs = [
      { id: "1", ar: "الأحمر (1)", en: "Red (1)", fill: "#F43F5E" },
      { id: "2", ar: "الأزرق (2)", en: "Blue (2)", fill: "#3B82F6" },
      { id: "3", ar: "الأخضر (3)", en: "Green (3)", fill: "#10B981" },
      { id: "4", ar: "الأصفر (4)", en: "Yellow (4)", fill: "#F59E0B" },
      { id: "5", ar: "البنفسجي (5)", en: "Purple (5)", fill: "#8B5CF6" },
    ];

    const slots = [
      { x: 34, y: 40, w: 252, h: 30 },
      { x: 74, y: 20, w: 34, h: 162 },
      { x: 34, y: 92, w: 252, h: 30 },
      { x: 162, y: 20, w: 34, h: 162 },
      { x: 34, y: 142, w: 252, h: 30 },
    ];

    const zOrder = rng.shuffle(defs); // index 0 = 1st placed (bottom), index 4 = 5th placed (top)
    const askRank = rng.pick([2, 3]); // 2nd or 3rd placed!
    const target = zOrder[askRank - 1];

    const layers = zOrder.map((rib, zIdx) => ({
      id: rib.id,
      labelAr: rib.ar,
      labelEn: rib.en,
      fill: rib.fill,
      ...slots[zIdx],
    }));

    const { options, correctOptionId } = buildFiveLabeledOptions({
      rng,
      correct: { canonicalValue: target.id, labelAr: target.ar, labelEn: target.en },
      distractors: defs
        .filter((r) => r.id !== target.id)
        .map((r) => ({ canonicalValue: r.id, labelAr: r.ar, labelEn: r.en })),
    });

    const rankWordAr = askRank === 2 ? "الثاني" : "الثالث";
    const rankWordEn = askRank === 2 ? "SECOND" : "THIRD";

    return assembleQuestion({
      templateId: "L2-M08",
      scenarioId: "ribbon-mid-order",
      axis: "SPA",
      points,
      seed,
      version,
      promptAr: `وُضعت 5 أشرطة ملونة واحداً تلو الآخر على الطاولة (الشريط الأول في الأسفل والأخير في الأعلى). أي شريط وُضع بالترتيب ${rankWordAr}؟`,
      promptEn: `Five colored ribbons were laid down one by one on a table (first at the bottom, fifth on top). Which ribbon was placed ${rankWordEn}?`,
      parameters: { zOrderIds: zOrder.map((r) => r.id), askRank },
      visual: {
        component: "LayerScene",
        rendererVersion: "1.0.0",
        ariaLabelAr: "خمسة أشرطة ملونة متقاطعة فوق بعضها",
        ariaLabelEn: "Five overlapping ribbons stacked in order",
        preserveLtrCoordinates: true,
        data: {
          captionAr: "رتّب الأشرطة من الأسفل (الأول) إلى الأعلى (الخامس)",
          captionEn: "Order all ribbons from 1st (bottom) to 5th (top)",
          layers,
        },
      },
      options,
      correctOptionId,
      explanation: {
        summaryAr: `الترتيب من الأول إلى الخامس: ${zOrder.map((r) => r.id).join(" ← ")}، إذن الشريط ${rankWordAr} هو ${target.ar}.`,
        summaryEn: `Order from 1st to 5th: ${zOrder.map((r) => r.id).join(" → ")}. The ${rankWordEn.toLowerCase()} is ${target.en}.`,
        stepsAr: [
          "الشريط الكامل غير المقطوع هو الخامس (الأعلى).",
          "نتتبع كل تقاطع للأسفل لنرتب الأشرطة الخمسة بالكامل.",
          `نجد أن الشريط ${rankWordAr} هو ${target.ar}.`,
        ],
        stepsEn: [
          "The unbroken ribbon is 5th (top).",
          "Peel off one uncovered ribbon at a time from top to bottom.",
          `The ${rankWordEn.toLowerCase()} placed ribbon is ${target.en}.`,
        ],
        hintsAr: [
          "ابدأ من الأعلى (الشريط الكامل غير المقطوع هو الخامس) ثم ارجع للخلف.",
          "في كل خطوة احذف الشريط الأعلى في ذهنك وانظر أي شريط أصبح غير مقطوع.",
          `المطلوب هو الترتيب ${rankWordAr} من الأسفل!`,
        ],
        hintsEn: [
          "Find the top (5th) unbroken ribbon first and peel back one by one.",
          "At each crossing, the continuous ribbon is above the broken one.",
          `Count up from the bottom to find the ${rankWordEn.toLowerCase()}!`,
        ],
      },
    });
  },
  solveIndependently: makeCanonicalSolver((params) => {
    const ids = params.zOrderIds as string[];
    const rank = params.askRank as number;
    return ids[rank - 1];
  }, "Mid-stack ribbon order"),
};

export const L2_TIER4_GENERATORS: readonly TemplateGeneratorModule[] = [
  L2_M01_MODULE,
  L2_M02_MODULE,
  L2_M03_MODULE,
  L2_M04_MODULE,
  L2_M05_MODULE,
  L2_M06_MODULE,
  L2_M07_MODULE,
  L2_M08_MODULE,
] as const;
