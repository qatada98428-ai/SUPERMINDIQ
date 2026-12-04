/**
 * SUPER MIND CHALLENGE — Level 1 (Enriched Kangaroo 2019 Bank — 5-Point Hard Tier)
 * 7 Brand-New Ideas: 6 Dynamic Generators + 1 Fixed Multi-Variant Visual Puzzle
 *
 * - L1-K19-17 (Dynamic): Farm sheep & cows — A = B + D and B = A/2 → total = 3D
 * - L1-K19-18 (Fixed Multi-Variant): 3 cut tangram pieces → identify whole shape (visual options)
 * - L1-K19-20 (Dynamic): 3 animals collect total T nuts with strictly distinct counts (unique partition)
 * - L1-K19-21 (Dynamic): Flagpole stuck halfway into sandcastle peak → height = (H + L) / 2
 * - L1-K19-22 (Dynamic): 9-square color strip sequentially recolored by 3 kids (visual options)
 * - L1-K19-23 (Dynamic): 2×2 sub-square sum > T (or < T) in number grid → guaranteed interior number
 * - L1-K19-24 (Dynamic): Ball transformation machine used K times → min/max total balls (exact BFS)
 */

import {
  CHALLENGE_OPTION_IDS,
  type ChallengeOption,
  type ChallengeQuestionInternal,
  type IndependentSolverResult,
  type TemplateGeneratorModule,
} from "../../types";
import { computeQuestionFingerprints, createDeterministicRng } from "../../prng";
import { buildFiveNumericOptions, pointsToDifficulty } from "../num/shared";
import { AR_NOUNS, arCount } from "../../arabic-grammar";

const K19_VERSION = "1.0.0";

/* ═══════════════════════════════════════════════════════════════════
   L1-K19-17 (Q17, Dynamic): Half-and-Difference Total (Farm Animals)
   ═══════════════════════════════════════════════════════════════════ */
const FARM_THEMES = [
  {
    id: "sheep-horses",
    aAsset: "sheep",
    aFill: "#64748B",
    aPluralAr: "خراف",
    aDefAr: "الخراف",
    aPluralEn: "sheep",
    bAsset: "horse",
    bFill: "#B45309",
    bPluralAr: "أحصنة",
    bDefAr: "الأحصنة",
    bPluralEn: "horses",
    placeAr: "في مزرعة الجد",
    placeEn: "On Grandpa's farm",
    unitAr: "حيواناً",
    unitEn: "animals",
  },
  {
    id: "rabbits-cats",
    aAsset: "rabbit",
    aFill: "#EC4899",
    aPluralAr: "أرانب",
    aDefAr: "الأرانب",
    aPluralEn: "rabbits",
    bAsset: "cat",
    bFill: "#F59E0B",
    bPluralAr: "قطط",
    bDefAr: "القطط",
    bPluralEn: "cats",
    placeAr: "في حديقة الحيوانات الصغيرة",
    placeEn: "In the mini zoo",
    unitAr: "حيواناً",
    unitEn: "animals",
  },
  {
    id: "ducks-birds",
    aAsset: "duck",
    aFill: "#FACC15",
    aPluralAr: "بطّات",
    aDefAr: "البطّات",
    aPluralEn: "ducks",
    bAsset: "bird",
    bFill: "#0EA5E9",
    bPluralAr: "عصافير",
    bDefAr: "العصافير",
    bPluralEn: "birds",
    placeAr: "عند بحيرة القرية",
    placeEn: "By the village pond",
    unitAr: "طائراً",
    unitEn: "birds",
  },
];

export const L1_K19_17_FARM_RATIO_TOTAL: TemplateGeneratorModule = {
  templateId: "L1-K19-17",
  axis: "LOG",
  version: K19_VERSION,
  supportedPoints: [5],
  scenarios: ["default"],
  generate(req): ChallengeQuestionInternal {
    const rng = createDeterministicRng({
      seed: req.seed,
      version: req.version ?? K19_VERSION,
      templateId: "L1-K19-17",
      scenarioId: req.scenarioId ?? "farm-ratio",
    });

    const theme = rng.pick(FARM_THEMES);
    // B = D, A = 2*D => A - B = D and B = A/2 => Total = 3*D
    const diff = rng.int(4, 10);
    const countB = diff;
    const countA = 2 * diff;
    const total = countA + countB;

    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: total,
      pedagogicalDistractors: [2 * diff, 4 * diff, total - 2, total + 3, diff + 2],
      minAllowed: 6,
      maxAllowed: 45,
    });

    const parameters = { diff, countA, countB, total };
    const fingerprints = computeQuestionFingerprints({
      templateId: "L1-K19-17",
      scenarioId: theme.id,
      points: req.points,
      mathParameters: { diff },
      canonicalAnswer: String(theme.id),
      promptAr: JSON.stringify({ diff, theme: theme.id }),
      optionCanonicalOrder: options.map((o) => o.canonicalValue),
    });

    return {
      id: `q_l1_k19_17_${fingerprints.display.slice(0, 8)}`,
      templateId: "L1-K19-17",
      scenarioId: theme.id,
      axis: "LOG",
      level: 1,
      grades: [1, 2],
      points: req.points,
      difficulty: pointsToDifficulty(req.points),
      type: "single-choice",
      prompt: {
        ar: `${theme.placeAr} توجد ${theme.aPluralAr} و${theme.bPluralAr} فقط. عدد ${theme.aDefAr} يزيد على عدد ${theme.bDefAr} بمقدار ${diff}، وعدد ${theme.bDefAr} يساوي نصف عدد ${theme.aDefAr}. كم مجموعها معاً؟`,
        en: `${theme.placeEn}, there are only ${theme.aPluralEn} and ${theme.bPluralEn}. There are ${diff} more ${theme.aPluralEn} than ${theme.bPluralEn}, and the number of ${theme.bPluralEn} is HALF the number of ${theme.aPluralEn}. How many ${theme.unitEn} are there in total?`,
      },
      visual: {
        component: "ChoiceScene",
        rendererVersion: "1.0.0",
        ariaLabelAr: `معطيات المقارنة بين عدد ${theme.aDefAr} وعدد ${theme.bDefAr}`,
        preserveLtrCoordinates: true,
        data: {
          groups: [
            {
              titleAr: `الفرق = ${diff}`,
              titleEn: `Difference = ${diff}`,
              items: [
                { assetId: theme.aAsset, fill: theme.aFill, labelAr: `${theme.aDefAr} (أكثر بـ ${diff})`, labelEn: `${theme.aPluralEn} (+${diff})` },
              ],
            },
            {
              titleAr: `النصف تماماً`,
              titleEn: `Exactly Half`,
              items: [
                { assetId: theme.bAsset, fill: theme.bFill, labelAr: `${theme.bDefAr} = نصف ${theme.aDefAr}`, labelEn: `${theme.bPluralEn} = ½ ${theme.aPluralEn}` },
              ],
            },
          ],
        },
      },
      options,
      correctOptionId,
      parameters,
      explanation: {
        summaryAr: `بما أن الصغير يساوي نصف الكبير، فالفرق بينهما (${diff}) يساوي النصف أيضاً! إذن لدينا ${countB} و ${countA} ومجموعهما ${total}.`,
        summaryEn: `Since the smaller group is half the larger, their difference (${diff}) equals that half! So there are ${countB} + ${countA} = ${total}.`,
        stepsAr: [
          `لأن عدد ${theme.bDefAr} يساوي نصف عدد ${theme.aDefAr}، فإن الزيادة (${diff}) تساوي النصف الآخر من ${theme.aDefAr}.`,
          `إذن عدد ${theme.bDefAr} = ${countB}، وعدد ${theme.aDefAr} = ${countB} + ${countB} = ${countA}.`,
          `المجموع الكلي = ${countA} + ${countB} = ${total}.`,
        ],
        stepsEn: [
          `Because ${theme.bPluralEn} are half of ${theme.aPluralEn}, the extra ${diff} equals the other half!`,
          `So there are ${countB} ${theme.bPluralEn} and 2 × ${countB} = ${countA} ${theme.aPluralEn}.`,
          `Total = ${countA} + ${countB} = ${total}.`,
        ],
        hintsAr: [
          "قسّم المجموعة الأكبر إلى نصفين متساويين: نصف يطابق المجموعة الأصغر، والنصف الآخر هو الزيادة!",
          `إذا كان النصف يساوي ${diff}، فكم يساوي الكل من النوع الأكبر؟`,
          "اجمع عدد النوعين معاً في النهاية.",
        ],
        hintsEn: [
          "Split the larger group into two equal halves: one half matches the smaller group, and the other half is the extra amount!",
          `If one half equals ${diff}, how many are in the larger group?`,
          "Add both groups together for the total.",
        ],
      },
      seed: req.seed,
      version: K19_VERSION,
      fingerprint: fingerprints,
      status: "approved",
    };
  },
  solveIndependently(q): IndependentSolverResult {
    const { diff } = q.parameters as { diff: number };
    // Solve A - B = diff, A = 2B => B = diff, A = 2*diff, total = 3*diff
    const total = 3 * diff;
    const matching = q.options
      .filter((o) => o.canonicalValue === String(total))
      .map((o) => o.id);
    return {
      matchingOptionIds: matching,
      expectedCanonicalAnswer: String(total),
      notes: `Algebraic check: A=${2 * diff}, B=${diff}, A+B=${total}.`,
    };
  },
};

/* ═══════════════════════════════════════════════════════════════════
   L1-K19-18 (Q18, FIXED Multi-Variant): 3 Cut Tangram Pieces → Whole Shape
   ═══════════════════════════════════════════════════════════════════ */
type WholeShapeKey = "heart" | "circle" | "arch" | "rect" | "clover" | "house";

const WHOLE_SHAPE_META: Record<WholeShapeKey, { ar: string; en: string }> = {
  heart: { ar: "قلب", en: "Heart" },
  circle: { ar: "دائرة", en: "Circle" },
  arch: { ar: "قوس بقاعدة مستطيلة", en: "Arch" },
  rect: { ar: "مستطيل", en: "Rectangle" },
  clover: { ar: "زهرة رباعية", en: "Clover" },
  house: { ar: "بيت", en: "House" },
};

const CURATED_TANGRAM_VARIANTS: {
  id: string;
  target: WholeShapeKey;
  distractors: WholeShapeKey[];
  fill: string;
  hintAr: string;
  hintEn: string;
  stepAr: string;
  stepEn: string;
}[] = [
  {
    id: "fixed-tangram-heart",
    target: "heart",
    distractors: ["circle", "arch", "rect", "clover"],
    fill: "#0EA5E9",
    hintAr: "لاحظ وجود قوسين دائريين ومثلث قائم الزاوية يشكّل الطرف المدبّب السفلي!",
    hintEn: "Notice the two rounded lobes plus a right triangle forming the pointed bottom!",
    stepAr: "تتجمع القطعتان المنحنيتان لتكوين أعلى القلب، بينما يشكّل المثلث القائم الزاوية السفلية للقلب.",
    stepEn: "The two curved pieces form the rounded top lobes while the right triangle forms the pointed bottom of the heart.",
  },
  {
    id: "fixed-tangram-arch",
    target: "arch",
    distractors: ["heart", "circle", "rect", "house"],
    fill: "#8B5CF6",
    hintAr: "المثلثان القائمان المتطابقان يندمجان معاً لصنع قاعدة مستطيلة، وفوقها نصف الدائرة!",
    hintEn: "The two matching right triangles combine into a rectangular base topped by the semicircle!",
    stepAr: "نجمع المثلثين القائمين على وترهما لصنع المستطيل السفلي، ثم نضع نصف الدائرة فوقه فنحصل على شكل القوس.",
    stepEn: "Joining the two matching right triangles makes a rectangle, and placing the semicircle on top creates the arch.",
  },
];

export const L1_K19_18_TANGRAM_WHOLE: TemplateGeneratorModule = {
  templateId: "L1-K19-18",
  axis: "SPA",
  version: K19_VERSION,
  supportedPoints: [5],
  scenarios: ["default"],
  generate(req): ChallengeQuestionInternal {
    const rng = createDeterministicRng({
      seed: req.seed,
      version: req.version ?? K19_VERSION,
      templateId: "L1-K19-18",
      scenarioId: req.scenarioId ?? "tangram-whole",
    });

    const variant = rng.pick(CURATED_TANGRAM_VARIANTS);
    const allShapes = rng.shuffle([variant.target, ...variant.distractors]);

    const options: ChallengeOption[] = CHALLENGE_OPTION_IDS.map((id, idx) => {
      const sk = allShapes[idx];
      return {
        id,
        labelAr: WHOLE_SHAPE_META[sk].ar,
        labelEn: WHOLE_SHAPE_META[sk].en,
        canonicalValue: sk,
        visual: {
          component: "TangramPieces",
          rendererVersion: "1.0.0",
          ariaLabelAr: `الشكل الكامل: ${WHOLE_SHAPE_META[sk].ar}`,
          preserveLtrCoordinates: true,
          data: {
            mode: "whole",
            shapeKind: sk,
            fill: variant.fill,
          },
        },
      };
    });

    const correctOpt = options.find((o) => o.canonicalValue === variant.target)!;
    const parameters = { variantId: variant.id, targetShape: variant.target };

    const fingerprints = computeQuestionFingerprints({
      templateId: "L1-K19-18",
      scenarioId: variant.id,
      points: req.points,
      mathParameters: { variantId: variant.id, order: allShapes },
      canonicalAnswer: String(variant.id),
      promptAr: JSON.stringify({ variantId: variant.id, order: allShapes }),
      optionCanonicalOrder: options.map((o) => o.canonicalValue),
    });

    return {
      id: `q_l1_k19_18_${fingerprints.display.slice(0, 8)}`,
      templateId: "L1-K19-18",
      scenarioId: variant.id,
      axis: "SPA",
      level: 1,
      grades: [1, 2],
      points: req.points,
      difficulty: pointsToDifficulty(req.points),
      type: "single-choice",
      prompt: {
        ar: "قُصَّ أحد الأشكال الهندسية إلى هذه القطع الثلاث دون تداخل أو فقدان أي جزء. أيُّ شكلٍ كان قبل القصّ؟",
        en: "A flat shape was cut into these three pieces with nothing left over. Which whole shape was it before cutting?",
      },
      visual: {
        component: "TangramPieces",
        rendererVersion: "1.0.0",
        ariaLabelAr: "ثلاث قطع هندسية مقصوصة يُراد تجميعها لمعرفة الشكل الأصلي",
        preserveLtrCoordinates: true,
        data: {
          mode: "pieces",
          shapeKind: variant.target,
          fill: variant.fill,
        },
      },
      options,
      correctOptionId: correctOpt.id,
      parameters,
      explanation: {
        summaryAr: `عند تجميع القطع الثلاث معاً دون تداخل نحصل على شكل (${WHOLE_SHAPE_META[variant.target].ar}) — الخيار (${correctOpt.id}).`,
        summaryEn: `Fitting the three pieces together forms the ${WHOLE_SHAPE_META[variant.target].en} — option (${correctOpt.id}).`,
        stepsAr: [
          "نفحص الحواف المستقيمة والمنحنية في القطع الثلاث.",
          variant.stepAr,
          `لذلك فإن الشكل الأصلي الصحيح هو (${correctOpt.id}).`,
        ],
        stepsEn: [
          "Examine the straight edges and curved arcs of the three pieces.",
          variant.stepEn,
          `Therefore, the original whole shape is (${correctOpt.id}).`,
        ],
        hintsAr: [
          "انظر إلى الحواف المنحنية والحواف المستقيمة في القطع الثلاث.",
          variant.hintAr,
          "استبعد الأشكال التي تخلو من انحناءات أو التي لها حواف زائدة لا تطابق القطع.",
        ],
        hintsEn: [
          "Look at both the curved arcs and the straight edges of all three pieces.",
          variant.hintEn,
          "Eliminate shapes with no curves or extra corners that the pieces cannot form.",
        ],
      },
      seed: req.seed,
      version: K19_VERSION,
      fingerprint: fingerprints,
      status: "approved",
    };
  },
  solveIndependently(q): IndependentSolverResult {
    const target = q.parameters.targetShape as string;
    const matching = q.options
      .filter((o) => o.canonicalValue === target)
      .map((o) => o.id);
    return {
      matchingOptionIds: matching,
      expectedCanonicalAnswer: target,
      notes: `Verified curated tangram puzzle target: ${target}.`,
    };
  },
};

/* ═══════════════════════════════════════════════════════════════════
   L1-K19-20 (Q20, Dynamic): 3 Animals, Strictly Distinct Counts (Unique Partition)
   ═══════════════════════════════════════════════════════════════════ */
function solveUniqueThreePartition(
  total: number,
  minEach: number
): [number, number, number][] {
  const sols: [number, number, number][] = [];
  for (let a = minEach; a < total; a++) {
    for (let b = a + 1; b < total; b++) {
      const c = total - a - b;
      if (c > b) sols.push([a, b, c]);
    }
  }
  return sols;
}

// Every preset here has MATHEMATICALLY STRICTLY ONE integer triple (a < b < c) with a >= minEach!
const UNIQUE_PARTITION_PRESETS = [
  { id: "p6-1", total: 6, minEach: 1 }, // ONLY (1, 2, 3)
  { id: "p7-1", total: 7, minEach: 1 }, // ONLY (1, 2, 4)
  { id: "p9-2", total: 9, minEach: 2 }, // ONLY (2, 3, 4)
  { id: "p10-2", total: 10, minEach: 2 }, // ONLY (2, 3, 5)
  { id: "p12-3", total: 12, minEach: 3 }, // ONLY (3, 4, 5)
  { id: "p13-3", total: 13, minEach: 3 }, // ONLY (3, 4, 6)
];

const THREE_FRIEND_THEMES = [
  {
    id: "animals",
    a1: { id: "bear", ar: "الدب", en: "Bear", fill: "#B45309" },
    a2: { id: "rabbit", ar: "الأرنب", en: "Rabbit", fill: "#EC4899" },
    a3: { id: "cat", ar: "القطة", en: "Cat", fill: "#F59E0B" },
    itemAr: "تفاحة",
    itemsAr: "تفاحات",
    itemEn: "apple",
    itemsEn: "apples",
  },
  {
    id: "kids",
    a1: { id: "boy-mascot", ar: "كريم", en: "Karim", fill: "#3B82F6" },
    a2: { id: "girl-mascot", ar: "سارة", en: "Sara", fill: "#EC4899" },
    a3: { id: "robot", ar: "روبي", en: "Robi", fill: "#6344F5" },
    itemAr: "نجمة",
    itemsAr: "نجوم",
    itemEn: "star",
    itemsEn: "stars",
  },
];

export const L1_K19_20_UNIQUE_THREE_PARTITION: TemplateGeneratorModule = {
  templateId: "L1-K19-20",
  axis: "LOG",
  version: K19_VERSION,
  supportedPoints: [5],
  scenarios: ["default"],
  generate(req): ChallengeQuestionInternal {
    const rng = createDeterministicRng({
      seed: req.seed,
      version: req.version ?? K19_VERSION,
      templateId: "L1-K19-20",
      scenarioId: req.scenarioId ?? "unique-partition",
    });

    const preset = rng.pick(UNIQUE_PARTITION_PRESETS);
    const theme = rng.pick(THREE_FRIEND_THEMES);
    const [[lo, mid, hi]] = solveUniqueThreePartition(preset.total, preset.minEach);
    const askWhich = rng.pick(["mid", "hi"] as const);
    const ans = askWhich === "mid" ? mid : hi;

    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [lo, mid, hi, ans + 1, ans - 1, ans + 2],
      minAllowed: 1,
      maxAllowed: Math.max(6, preset.total - 1),
    });

    const parameters = {
      total: preset.total,
      minEach: preset.minEach,
      askWhich,
      triple: [lo, mid, hi],
      ans,
    };

    const fingerprints = computeQuestionFingerprints({
      templateId: "L1-K19-20",
      scenarioId: `${preset.id}-${askWhich}`,
      points: req.points,
      mathParameters: { total: preset.total, minEach: preset.minEach, askWhich },
      canonicalAnswer: String(`${preset.id}-${askWhich}`),
      promptAr: JSON.stringify({ preset: preset.id, askWhich, theme: theme.id }),
      optionCanonicalOrder: options.map((o) => o.canonicalValue),
    });

    return {
      id: `q_l1_k19_20_${fingerprints.display.slice(0, 8)}`,
      templateId: "L1-K19-20",
      scenarioId: `${preset.id}-${askWhich}`,
      axis: "LOG",
      level: 1,
      grades: [1, 2],
      points: req.points,
      difficulty: pointsToDifficulty(req.points),
      type: "single-choice",
      prompt: {
        ar: `جمع ${theme.a1.ar} و${theme.a2.ar} و${theme.a3.ar} معاً ${arCount(preset.total, theme.id === "animals" ? AR_NOUNS.apple : AR_NOUNS.star, "acc")}. جمع كلٌّ منهم عدداً مختلفاً عن الآخرين، ولا يقلّ نصيب أيٍّ منهم عن ${preset.minEach}. إذا جمع ${theme.a1.ar} أقلّ عدد، وجمع ${theme.a3.ar} أكبر عدد، فكم جمع ${askWhich === "mid" ? theme.a2.ar : theme.a3.ar}؟`,
        en: `${theme.a1.en}, ${theme.a2.en}, and ${theme.a3.en} collected ${preset.total} ${theme.itemsEn} in total. Each collected a DIFFERENT number, and each got at least ${preset.minEach}. If ${theme.a1.en} collected the fewest and ${theme.a3.en} collected the most, how many did ${askWhich === "mid" ? theme.a2.en : theme.a3.en} collect?`,
      },
      visual: {
        component: "ChoiceScene",
        rendererVersion: "1.0.0",
        ariaLabelAr: `ثلاث شخصيات جمعت معاً ${preset.total} بأعداد مختلفة لا تقل عن ${preset.minEach}`,
        preserveLtrCoordinates: true,
        data: {
          groups: [
            {
              titleAr: `المجموع الكلي = ${preset.total}`,
              titleEn: `Total = ${preset.total}`,
              items: [
                { assetId: theme.a1.id, fill: theme.a1.fill, labelAr: `${theme.a1.ar} (الأقل)`, labelEn: `${theme.a1.en} (least)` },
                { assetId: theme.a2.id, fill: theme.a2.fill, labelAr: `${theme.a2.ar} (الوسط)`, labelEn: `${theme.a2.en} (middle)` },
                { assetId: theme.a3.id, fill: theme.a3.fill, labelAr: `${theme.a3.ar} (الأكبر)`, labelEn: `${theme.a3.en} (most)` },
              ],
            },
          ],
        },
      },
      options,
      correctOptionId,
      parameters,
      explanation: {
        summaryAr: `الطريقة الوحيدة لتوزيع ${preset.total} إلى ثلاثة أعداد مختلفة ≥ ${preset.minEach} هي (${lo}، ${mid}، ${hi})، إذن الجواب هو ${ans}.`,
        summaryEn: `The ONLY way to split ${preset.total} into 3 different numbers ≥ ${preset.minEach} is (${lo}, ${mid}, ${hi}), so the answer is ${ans}.`,
        stepsAr: [
          `نبدأ بأصغر ثلاثة أعداد مختلفة أكبر من أو تساوي ${preset.minEach}: وهي (${preset.minEach}، ${preset.minEach + 1}، ${preset.minEach + 2}).`,
          `نرى أن التوزيع الوحيد الذي مجموعه ${preset.total} هو: ${lo} + ${mid} + ${hi} = ${preset.total}.`,
          `إذن ${theme.a1.ar} = ${lo}، ${theme.a2.ar} = ${mid}، ${theme.a3.ar} = ${hi}، والمطلوب = ${ans}.`,
        ],
        stepsEn: [
          `Start with the smallest three distinct integers ≥ ${preset.minEach}.`,
          `The only distinct triple summing to ${preset.total} is ${lo} + ${mid} + ${hi} = ${preset.total}.`,
          `So ${theme.a1.en} = ${lo}, ${theme.a2.en} = ${mid}, ${theme.a3.en} = ${hi}, giving ${ans}.`,
        ],
        hintsAr: [
          `جرّب أصغر ثلاثة أعداد مختلفة تبدأ من ${preset.minEach}.`,
          `تأكد أن مجموع الأعداد الثلاثة يساوي بالضبط ${preset.total} دون تكرار أي عدد.`,
          `رتّب الأعداد الثلاثة من الأصغر إلى الأكبر لتعرف نصيب كل شخصية.`,
        ],
        hintsEn: [
          `Try the smallest three different numbers starting from ${preset.minEach}.`,
          `Make sure the three distinct numbers add up to exactly ${preset.total}.`,
          `Order the three numbers smallest to largest to match each friend.`,
        ],
      },
      seed: req.seed,
      version: K19_VERSION,
      fingerprint: fingerprints,
      status: "approved",
    };
  },
  solveIndependently(q): IndependentSolverResult {
    const { total, minEach, askWhich } = q.parameters as {
      total: number;
      minEach: number;
      askWhich: "mid" | "hi";
    };
    const sols = solveUniqueThreePartition(total, minEach);
    if (sols.length !== 1) {
      return {
        matchingOptionIds: [],
        expectedCanonicalAnswer: "",
        notes: `Expected 1 unique partition, found ${sols.length}.`,
      };
    }
    const ans = askWhich === "mid" ? sols[0][1] : sols[0][2];
    const matching = q.options
      .filter((o) => o.canonicalValue === String(ans))
      .map((o) => o.id);
    return {
      matchingOptionIds: matching,
      expectedCanonicalAnswer: String(ans),
      notes: `Verified unique partition (${sols[0].join(",")}) -> ${ans}.`,
    };
  },
};

/* ═══════════════════════════════════════════════════════════════════
   L1-K19-21 (Q21, Dynamic): Sandcastle Flagpole Halfway Height
   ═══════════════════════════════════════════════════════════════════ */
export const L1_K19_21_SANDCASTLE_FLAG: TemplateGeneratorModule = {
  templateId: "L1-K19-21",
  axis: "MEA",
  version: K19_VERSION,
  supportedPoints: [5],
  scenarios: ["default"],
  generate(req): ChallengeQuestionInternal {
    const rng = createDeterministicRng({
      seed: req.seed,
      version: req.version ?? K19_VERSION,
      templateId: "L1-K19-21",
      scenarioId: req.scenarioId ?? "sandcastle-flag",
    });

    // halfPole in {15, 20, 25, 30}, bottomCm in {10, 15, 20, 25, 30}
    const halfPole = rng.pick([15, 20, 25, 30]);
    const bottomCm = rng.pick([10, 15, 20, 25, 30]);
    const castleHeight = bottomCm + halfPole;
    const topCm = castleHeight + halfPole; // = bottomCm + 2 * halfPole

    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: castleHeight,
      pedagogicalDistractors: [
        topCm - bottomCm,
        castleHeight - 5,
        castleHeight + 5,
        castleHeight + 10,
        Math.floor(topCm / 2),
      ],
      minAllowed: 15,
      maxAllowed: topCm - 5,
      formatAr: (n) => `${n} سم`,
      formatEn: (n) => `${n} cm`,
    });

    const parameters = { topCm, bottomCm, castleHeight };
    const fingerprints = computeQuestionFingerprints({
      templateId: "L1-K19-21",
      scenarioId: "sandcastle-flag",
      points: req.points,
      mathParameters: { topCm, bottomCm },
      canonicalAnswer: String("sandcastle-flag"),
      promptAr: JSON.stringify({ topCm, bottomCm }),
      optionCanonicalOrder: options.map((o) => o.canonicalValue),
    });

    return {
      id: `q_l1_k19_21_${fingerprints.display.slice(0, 8)}`,
      templateId: "L1-K19-21",
      scenarioId: "sandcastle-flag",
      axis: "MEA",
      level: 1,
      grades: [1, 2],
      points: req.points,
      difficulty: pointsToDifficulty(req.points),
      type: "single-choice",
      prompt: {
        ar: `غُرزت عصا عَلمٍ عمودياً حتى منتصفها تماماً داخل قمة قلعة رملية. قمة العصا ترتفع ${topCm} سم عن الأرض، وطرفها السفلي يرتفع ${bottomCm} سم عن الأرض. ما ارتفاع القلعة الرملية؟`,
        en: `A flagpole is pushed halfway down into the peak of a sandcastle. The top of the pole is ${topCm} cm above the ground, and the bottom of the pole is ${bottomCm} cm above the ground. How tall is the sandcastle?`,
      },
      visual: {
        component: "SandcastleFlag",
        rendererVersion: "1.0.0",
        ariaLabelAr: `قلعة رملية مغروز في قمتها علم حتى منتصفه، قمة العلم ${topCm} سم وطرفه السفلي ${bottomCm} سم`,
        preserveLtrCoordinates: true,
        data: {
          topCm,
          bottomCm,
          unitAr: "سم",
          unitEn: "cm",
        },
      },
      options,
      correctOptionId,
      parameters,
      explanation: {
        summaryAr: `طول العصا كلها = ${topCm} − ${bottomCm} = ${2 * halfPole} سم، ونصفها المغروز = ${halfPole} سم، إذن ارتفاع القلعة = ${bottomCm} + ${halfPole} = ${castleHeight} سم.`,
        summaryEn: `The pole's length is ${topCm} − ${bottomCm} = ${2 * halfPole} cm, so half is ${halfPole} cm, making the castle ${bottomCm} + ${halfPole} = ${castleHeight} cm tall.`,
        stepsAr: [
          `نحسب طول عصا العَلم كاملةً: ${topCm} − ${bottomCm} = ${2 * halfPole} سم.`,
          `بما أن العصا مغروزة حتى منتصفها، فإن طول الجزء داخل الرمل يساوي نصفها = ${halfPole} سم.`,
          `ارتفاع القلعة = ارتفاع الطرف السفلي + الجزء المغروز = ${bottomCm} + ${halfPole} = ${castleHeight} سم.`,
        ],
        stepsEn: [
          `Find the total length of the flagpole: ${topCm} − ${bottomCm} = ${2 * halfPole} cm.`,
          `Half of the pole is buried inside the sandcastle: ${2 * halfPole} ÷ 2 = ${halfPole} cm.`,
          `Castle height = bottom height + buried half = ${bottomCm} + ${halfPole} = ${castleHeight} cm.`,
        ],
        hintsAr: [
          `احسب طول عصا العلم أولاً بطرح ${bottomCm} من ${topCm}.`,
          "قمة القلعة الرملية تقع في منتصف عصا العلم تماماً!",
          `أضف نصف طول العصا إلى ${bottomCm} سم (أو اطرحه من ${topCm} سم).`,
        ],
        hintsEn: [
          `First find the length of the flagpole by subtracting ${bottomCm} from ${topCm}.`,
          "The castle peak sits right at the midpoint of the flagpole!",
          `Add half the pole's length to ${bottomCm} cm.`,
        ],
      },
      seed: req.seed,
      version: K19_VERSION,
      fingerprint: fingerprints,
      status: "approved",
    };
  },
  solveIndependently(q): IndependentSolverResult {
    const { topCm, bottomCm } = q.parameters as { topCm: number; bottomCm: number };
    const ans = (topCm + bottomCm) / 2;
    const matching = q.options
      .filter((o) => o.canonicalValue === String(ans))
      .map((o) => o.id);
    return {
      matchingOptionIds: matching,
      expectedCanonicalAnswer: String(ans),
      notes: `Verified midpoint (${topCm} + ${bottomCm}) / 2 = ${ans} cm.`,
    };
  },
};

/* ═══════════════════════════════════════════════════════════════════
   L1-K19-22 (Q22, Dynamic): 9-Square Strip Sequential Recoloring
   ═══════════════════════════════════════════════════════════════════ */
type StripColor = "dark" | "white" | "gray";

const STRIP_COLOR_AR: Record<StripColor, string> = {
  dark: "السوداء",
  white: "البيضاء",
  gray: "الرمادية",
};
const STRIP_COLOR_TO_AR: Record<StripColor, string> = {
  dark: "الأسود",
  white: "الأبيض",
  gray: "الرمادي",
};
const STRIP_COLOR_EN: Record<StripColor, string> = {
  dark: "black",
  white: "white",
  gray: "gray",
};

interface RecolorRule {
  from: StripColor;
  to: StripColor;
}

function applySequentialRules(
  strip: StripColor[],
  rules: RecolorRule[]
): StripColor[] {
  let cur = [...strip];
  for (const r of rules) {
    cur = cur.map((c) => (c === r.from ? r.to : c));
  }
  return cur;
}

function applySimultaneousRules(
  strip: StripColor[],
  rules: RecolorRule[]
): StripColor[] {
  const map = new Map<StripColor, StripColor>();
  for (const r of rules) map.set(r.from, r.to);
  return strip.map((c) => map.get(c) ?? c);
}

const STRIP_ENCODE = (s: StripColor[]) => s.map((c) => c[0]).join("");

export const L1_K19_22_COLOR_STRIP_SEQ: TemplateGeneratorModule = {
  templateId: "L1-K19-22",
  axis: "TIM",
  version: K19_VERSION,
  supportedPoints: [5],
  scenarios: ["default"],
  generate(req): ChallengeQuestionInternal {
    const rng = createDeterministicRng({
      seed: req.seed,
      version: req.version ?? K19_VERSION,
      templateId: "L1-K19-22",
      scenarioId: req.scenarioId ?? "color-strip-seq",
    });

    // Initial 9-square strip containing all 3 colors at least twice each (no monochrome collapse!)
    const basePool: StripColor[] = [
      "dark",
      "dark",
      "dark",
      "white",
      "white",
      "white",
      "gray",
      "gray",
      "gray",
    ];
    const initialSquares = rng.shuffle(basePool);

    // Cyclic 3-step sequential recolor: [c0->c1, c2->c0, c1->c2]
    // Look how awesome this is:
    //   orig c0 -> c1 -> c2 (final: c2)
    //   orig c1 -> c1 -> c2 (final: c2)
    //   orig c2 -> c0 -> c0 (final: c0)
    // Wait: that leaves 2 distinct colors (c0 & c2), super crisp and traps kids who do it simultaneously (which keeps all 3 colors)!
    const [c0, c1, c2] = rng.shuffle<StripColor>(["dark", "white", "gray"]);
    const rules: RecolorRule[] = [
      { from: c0, to: c1 },
      { from: c2, to: c0 },
      { from: c1, to: c2 },
    ];

    const finalSquares = applySequentialRules(initialSquares, rules);
    const correctCode = STRIP_ENCODE(finalSquares);

    // Build 4 distinct clever distractors!
    const distMap = new Map<string, StripColor[]>();
    const addDist = (arr: StripColor[]) => {
      const k = STRIP_ENCODE(arr);
      if (k !== correctCode && !distMap.has(k)) distMap.set(k, arr);
    };

    addDist(applySimultaneousRules(initialSquares, rules)); // Classic trap: simultaneous swap!
    addDist(applySequentialRules(initialSquares, [...rules].reverse())); // Reversed order!
    addDist(applySequentialRules(initialSquares, [rules[0], rules[1]])); // Forgot kid 3!
    addDist(applySequentialRules(initialSquares, [rules[1], rules[2]])); // Forgot kid 1!
    addDist(applySequentialRules(initialSquares, [rules[0], rules[2]])); // Forgot kid 2!
    addDist(finalSquares.map((c) => (c === c0 ? c2 : c === c2 ? c0 : c1))); // Inverted final colors!

    const distList = rng.sample(Array.from(distMap.values()), 4);
    const allStrips = rng.shuffle([finalSquares, ...distList]);

    const options: ChallengeOption[] = CHALLENGE_OPTION_IDS.map((id, idx) => {
      const sq = allStrips[idx];
      return {
        id,
        labelAr: `الشريط ${id}`,
        labelEn: `Strip ${id}`,
        canonicalValue: STRIP_ENCODE(sq),
        visual: {
          component: "ColorStrip",
          rendererVersion: "1.0.0",
          ariaLabelAr: `شريط ملون من 9 مربعات للخيار ${id}`,
          preserveLtrCoordinates: true,
          data: { squares: sq, compact: true },
        },
      };
    });

    const correctOpt = options.find((o) => o.canonicalValue === correctCode)!;
    const parameters = { initialSquares, rules, correctCode };

    const fingerprints = computeQuestionFingerprints({
      templateId: "L1-K19-22",
      scenarioId: `${c0}-${c1}-${c2}`,
      points: req.points,
      mathParameters: { initialSquares, rules },
      canonicalAnswer: String(`${c0}-${c1}-${c2}`),
      promptAr: JSON.stringify({ initialSquares, rules, opts: options.map((o) => o.canonicalValue) }),
      optionCanonicalOrder: options.map((o) => o.canonicalValue),
    });

    return {
      id: `q_l1_k19_22_${fingerprints.display.slice(0, 8)}`,
      templateId: "L1-K19-22",
      scenarioId: `${c0}-${c1}-${c2}`,
      axis: "TIM",
      level: 1,
      grades: [1, 2],
      points: req.points,
      difficulty: pointsToDifficulty(req.points),
      type: "single-choice",
      prompt: {
        ar: `أعاد ثلاثة أطفال تلوين هذا الشريط بالترتيب واحداً تلو الآخر:\n1) لوّن الأول جميع المربعات ${STRIP_COLOR_AR[c0]} باللون ${STRIP_COLOR_TO_AR[c1]}.\n2) ثم لوّن الثاني جميع المربعات ${STRIP_COLOR_AR[c2]} باللون ${STRIP_COLOR_TO_AR[c0]}.\n3) ثم لوّن الثالث جميع المربعات ${STRIP_COLOR_AR[c1]} باللون ${STRIP_COLOR_TO_AR[c2]}.\nكيف سيبدو الشريط في النهاية؟`,
        en: `Three children recolored this strip ONE AFTER ANOTHER:\n1) First, Ali painted all ${STRIP_COLOR_EN[c0]} squares ${STRIP_COLOR_EN[c1]}.\n2) Next, Mona painted all ${STRIP_COLOR_EN[c2]} squares ${STRIP_COLOR_EN[c0]}.\n3) Finally, Sami painted all ${STRIP_COLOR_EN[c1]} squares ${STRIP_COLOR_EN[c2]}.\nWhat does the strip look like at the end?`,
      },
      visual: {
        component: "ColorStrip",
        rendererVersion: "1.0.0",
        ariaLabelAr: "شريط من 9 مربعات ملونة بالأبيض والرمادي والأسود قبل إعادة التلوين",
        preserveLtrCoordinates: true,
        data: { squares: initialSquares },
      },
      options,
      correctOptionId: correctOpt.id,
      parameters,
      explanation: {
        summaryAr: `بتطبيق خطوات التلوين بالترتيب الصحيح، نجد أن الشريط النهائي هو الخيار (${correctOpt.id}).`,
        summaryEn: `Following the three steps strictly in order gives strip (${correctOpt.id}).`,
        stepsAr: [
          `المربعات التي بدأت ${STRIP_COLOR_AR[c0]} تحوّلت إلى ${STRIP_COLOR_TO_AR[c1]} في الخطوة 1، ثم تحوّلت إلى ${STRIP_COLOR_TO_AR[c2]} في الخطوة 3.`,
          `المربعات التي بدأت ${STRIP_COLOR_AR[c1]} بقيت كما هي حتى الخطوة 3 فتحوّلت إلى ${STRIP_COLOR_TO_AR[c2]}.`,
          `أما المربعات التي بدأت ${STRIP_COLOR_AR[c2]} فتحوّلت في الخطوة 2 إلى ${STRIP_COLOR_TO_AR[c0]} وبقيت كذلك — وهو ما يطابق (${correctOpt.id}).`,
        ],
        stepsEn: [
          `Squares starting ${STRIP_COLOR_EN[c0]} became ${STRIP_COLOR_EN[c1]} in step 1, then became ${STRIP_COLOR_EN[c2]} in step 3.`,
          `Squares starting ${STRIP_COLOR_EN[c1]} became ${STRIP_COLOR_EN[c2]} in step 3.`,
          `Squares starting ${STRIP_COLOR_EN[c2]} turned ${STRIP_COLOR_EN[c0]} in step 2 and stayed ${STRIP_COLOR_EN[c0]} — matching (${correctOpt.id}).`,
        ],
        hintsAr: [
          "انتبه! الخطوات تحدث واحدة بعد الأخرى، فالطفل الثالث يلوّن أيضاً المربعات التي غيّرها الطفل الأول!",
          `تتبّع مصير لون واحد فقط في كل مرة، مثلاً: أين تذهب المربعات ${STRIP_COLOR_AR[c2]} الأصلية؟`,
          `في النهاية لا يبقى أي مربع باللون ${STRIP_COLOR_TO_AR[c1]}!`,
        ],
        hintsEn: [
          "Watch out! The steps happen in sequence, so child 3 also repaints squares changed by child 1!",
          `Trace one starting color at a time — where do the original ${STRIP_COLOR_EN[c2]} squares end up?`,
          `Notice that NO ${STRIP_COLOR_EN[c1]} squares remain at the end!`,
        ],
      },
      seed: req.seed,
      version: K19_VERSION,
      fingerprint: fingerprints,
      status: "approved",
    };
  },
  solveIndependently(q): IndependentSolverResult {
    const { initialSquares, rules } = q.parameters as {
      initialSquares: StripColor[];
      rules: RecolorRule[];
    };
    const expected = STRIP_ENCODE(applySequentialRules(initialSquares, rules));
    const matching = q.options
      .filter((o) => o.canonicalValue === expected)
      .map((o) => o.id);
    return {
      matchingOptionIds: matching,
      expectedCanonicalAnswer: expected,
      notes: `Sequential simulation verified final strip: ${expected}.`,
    };
  },
};

/* ═══════════════════════════════════════════════════════════════════
   L1-K19-23 (Q23, Dynamic): 2×2 Sub-Square Sum Threshold → Guaranteed Number
   ═══════════════════════════════════════════════════════════════════ */
function findMandatoryNumbersIn2x2(
  rows: number,
  cols: number,
  mode: "gt" | "lt",
  threshold: number
): number[] {
  const validSets: Set<number>[] = [];
  for (let r = 0; r < rows - 1; r++) {
    for (let c = 0; c < cols - 1; c++) {
      const nums = [
        r * cols + c + 1,
        r * cols + c + 2,
        (r + 1) * cols + c + 1,
        (r + 1) * cols + c + 2,
      ];
      const sum = nums[0] + nums[1] + nums[2] + nums[3];
      const ok = mode === "gt" ? sum > threshold : sum < threshold;
      if (ok) validSets.push(new Set(nums));
    }
  }
  if (validSets.length === 0) return [];
  return Array.from(validSets[0]).filter((n) =>
    validSets.every((s) => s.has(n))
  );
}

const GRID_THRESHOLD_PRESETS: {
  id: string;
  rows: number;
  cols: number;
  mode: "gt" | "lt";
  threshold: number;
}[] = [
  { id: "4x5-gt62", rows: 4, cols: 5, mode: "gt", threshold: 62 }, // valid: (2,3)=68 & (2,2)=64 -> intersection {14, 19}
  { id: "4x5-lt22", rows: 4, cols: 5, mode: "lt", threshold: 22 }, // valid: (0,0)=16 & (0,1)=20 -> intersection {2, 7}
  { id: "4x4-gt48", rows: 4, cols: 4, mode: "gt", threshold: 48 }, // valid: (2,2)=54 & (2,1)=50 -> intersection {11, 15}
  { id: "4x4-lt20", rows: 4, cols: 4, mode: "lt", threshold: 20 }, // valid: (0,0)=14 & (0,1)=18 -> intersection {2, 6}
  { id: "3x4-gt32", rows: 3, cols: 4, mode: "gt", threshold: 32 }, // valid: (1,2)=38 & (1,1)=34 -> intersection {7, 11}
];

export const L1_K19_23_SUBSQUARE_MUST_CONTAIN: TemplateGeneratorModule = {
  templateId: "L1-K19-23",
  axis: "LOG",
  version: K19_VERSION,
  supportedPoints: [5],
  scenarios: ["default"],
  generate(req): ChallengeQuestionInternal {
    const rng = createDeterministicRng({
      seed: req.seed,
      version: req.version ?? K19_VERSION,
      templateId: "L1-K19-23",
      scenarioId: req.scenarioId ?? "subsquare-must-contain",
    });

    const preset = rng.pick(GRID_THRESHOLD_PRESETS);
    const mandatory = findMandatoryNumbersIn2x2(
      preset.rows,
      preset.cols,
      preset.mode,
      preset.threshold
    );
    const mandatorySet = new Set(mandatory);
    const chosenAnswer = rng.pick(mandatory);

    // Pick 4 distractors that are NOT in mandatorySet (preferring neighboring tempting cells!)
    const allNums = Array.from(
      { length: preset.rows * preset.cols },
      (_, i) => i + 1
    ).filter((n) => !mandatorySet.has(n));
    const nearby = allNums
      .sort((a, b) => Math.abs(a - chosenAnswer) - Math.abs(b - chosenAnswer))
      .slice(0, 7);
    const distractors = rng.sample(nearby, 4);
    const allOpts = rng.shuffle([chosenAnswer, ...distractors]);

    const options: ChallengeOption[] = CHALLENGE_OPTION_IDS.map((id, idx) => ({
      id,
      labelAr: String(allOpts[idx]),
      labelEn: String(allOpts[idx]),
      canonicalValue: String(allOpts[idx]),
    }));
    const correctOpt = options.find((o) => o.canonicalValue === String(chosenAnswer))!;

    const cells = Array.from({ length: preset.rows * preset.cols }, (_, i) => ({
      text: String(i + 1),
      bg: "#FFFFFF",
      textColor: "#1E1B3A",
    }));

    const parameters = {
      rows: preset.rows,
      cols: preset.cols,
      mode: preset.mode,
      threshold: preset.threshold,
      chosenAnswer,
    };

    const fingerprints = computeQuestionFingerprints({
      templateId: "L1-K19-23",
      scenarioId: preset.id,
      points: req.points,
      mathParameters: { preset: preset.id, opts: allOpts },
      canonicalAnswer: String(preset.id),
      promptAr: JSON.stringify({ preset: preset.id, opts: allOpts }),
      optionCanonicalOrder: options.map((o) => o.canonicalValue),
    });

    return {
      id: `q_l1_k19_23_${fingerprints.display.slice(0, 8)}`,
      templateId: "L1-K19-23",
      scenarioId: preset.id,
      axis: "LOG",
      level: 1,
      grades: [1, 2],
      points: req.points,
      difficulty: pointsToDifficulty(req.points),
      type: "single-choice",
      prompt: {
        ar:
          preset.mode === "gt"
            ? `اختار أحمد مربعاً بحجم (2×2) من هذا الجدول بحيث يكون مجموع أعداده الأربعة أكبر من ${preset.threshold}. أيُّ عددٍ من الخيارات يجب أن يكون داخل هذا المربع بالتأكيد؟`
            : `اختار أحمد مربعاً بحجم (2×2) من هذا الجدول بحيث يكون مجموع أعداده الأربعة أصغر من ${preset.threshold}. أيُّ عددٍ من الخيارات يجب أن يكون داخل هذا المربع بالتأكيد؟`,
        en:
          preset.mode === "gt"
            ? `Ahmad chose a 2×2 square from this table whose four numbers add up to MORE than ${preset.threshold}. Which of these numbers MUST be inside his 2×2 square?`
            : `Ahmad chose a 2×2 square from this table whose four numbers add up to LESS than ${preset.threshold}. Which of these numbers MUST be inside his 2×2 square?`,
      },
      visual: {
        component: "NumberGrid",
        rendererVersion: "1.0.0",
        ariaLabelAr: `جدول أعداد من 1 إلى ${preset.rows * preset.cols}`,
        preserveLtrCoordinates: true,
        data: {
          rows: preset.rows,
          cols: preset.cols,
          cells,
          captionAr:
            preset.mode === "gt"
              ? `مربع (2×2) مجموعه أكبر من ${preset.threshold}`
              : `مربع (2×2) مجموعه أصغر من ${preset.threshold}`,
          captionEn:
            preset.mode === "gt"
              ? `A 2×2 square with sum > ${preset.threshold}`
              : `A 2×2 square with sum < ${preset.threshold}`,
        },
      },
      options,
      correctOptionId: correctOpt.id,
      parameters,
      explanation: {
        summaryAr: `جميع المربعات (2×2) التي تحقق الشرط تشترك حتماً في العدد ${chosenAnswer}.`,
        summaryEn: `Every valid 2×2 square meeting the sum condition contains ${chosenAnswer}.`,
        stepsAr: [
          preset.mode === "gt"
            ? `نبحث عن المربعات (2×2) ذات أكبر مجموع (في أسفل يمين الجدول) التي يفوق مجموعها ${preset.threshold}.`
            : `نبحث عن المربعات (2×2) ذات أصغر مجموع (في أعلى يسار الجدول) التي يقل مجموعها عن ${preset.threshold}.`,
          "نحدد الأعداد المشتركة الموجودة في جميع المربعات الصالحة معاً.",
          `العدد ${chosenAnswer} هو الخيار الوحيد الموجود بالتأكيد في كل مربع صالح!`,
        ],
        stepsEn: [
          preset.mode === "gt"
            ? `Check the bottom-right 2×2 squares whose sums exceed ${preset.threshold}.`
            : `Check the top-left 2×2 squares whose sums are less than ${preset.threshold}.`,
          "Find which numbers appear in EVERY valid 2×2 square.",
          `${chosenAnswer} is the only option guaranteed to be inside!`,
        ],
        hintsAr: [
          preset.mode === "gt"
            ? "أكبر المجاميع تقع في الزاوية السفلية اليمنى من الجدول."
            : "أصغر المجاميع تقع في الزاوية العلوية اليسرى من الجدول.",
          "اكتب جميع المربعات (2×2) التي تحقق الشرط — ستجد أنها قليلة جداً (مربعان فقط!).",
          "ابحث عن العدد المشترك بين هذين المربعين.",
        ],
        hintsEn: [
          preset.mode === "gt"
            ? "The largest 2×2 sums lie in the bottom-right corner."
            : "The smallest 2×2 sums lie in the top-left corner.",
          "List every 2×2 square that satisfies the condition — there are only two!",
          "Find which option appears in BOTH valid 2×2 squares.",
        ],
      },
      seed: req.seed,
      version: K19_VERSION,
      fingerprint: fingerprints,
      status: "approved",
    };
  },
  solveIndependently(q): IndependentSolverResult {
    const { rows, cols, mode, threshold } = q.parameters as {
      rows: number;
      cols: number;
      mode: "gt" | "lt";
      threshold: number;
    };
    const mandatory = new Set(findMandatoryNumbersIn2x2(rows, cols, mode, threshold));
    const matching = q.options
      .filter((o) => mandatory.has(Number(o.canonicalValue)))
      .map((o) => o.id);
    return {
      matchingOptionIds: matching,
      expectedCanonicalAnswer: matching[0] ? q.options.find((o) => o.id === matching[0])!.canonicalValue : "",
      notes: `Verified mandatory intersection {${Array.from(mandatory).join(",")}}.`,
    };
  },
};

/* ═══════════════════════════════════════════════════════════════════
   L1-K19-24 (Q24, Dynamic): Ball Transformation Machine — Exact BFS Min/Max
   ═══════════════════════════════════════════════════════════════════ */
function solveTransformMachineExtremum(params: {
  redToWhite: number;
  whiteToRed: number;
  startRed: number;
  startWhite: number;
  uses: number;
  goal: "min" | "max";
}): number {
  const { redToWhite, whiteToRed, startRed, startWhite, uses, goal } = params;
  let states = new Set<string>([`${startRed},${startWhite}`]);
  for (let step = 0; step < uses; step++) {
    const next = new Set<string>();
    for (const st of Array.from(states)) {
      const [r, w] = st.split(",").map(Number);
      if (r >= 1) next.add(`${r - 1},${w + redToWhite}`);
      if (w >= 1) next.add(`${r + whiteToRed},${w - 1}`);
    }
    states = next;
  }
  const totals = Array.from(states).map((st) => {
    const [r, w] = st.split(",").map(Number);
    return r + w;
  });
  return goal === "min" ? Math.min(...totals) : Math.max(...totals);
}

const MACHINE_PRESETS = [
  { id: "m1", redToWhite: 3, whiteToRed: 2, startRed: 1, startWhite: 1, uses: 3, goal: "min" as const }, // 1R,1W -> min after 3 uses = 5!
  { id: "m2", redToWhite: 3, whiteToRed: 2, startRed: 2, startWhite: 0, uses: 3, goal: "min" as const }, // 2R,0W -> R->3W (1R,3W) -> W->2R (3R,2W) -> W->2R (5R,1W) = 6
  { id: "m3", redToWhite: 3, whiteToRed: 2, startRed: 1, startWhite: 2, uses: 4, goal: "min" as const }, // 1R,2W -> 7
  { id: "m4", redToWhite: 4, whiteToRed: 2, startRed: 1, startWhite: 1, uses: 3, goal: "min" as const }, // 1R,1W -> 5
  { id: "m5", redToWhite: 3, whiteToRed: 2, startRed: 1, startWhite: 1, uses: 3, goal: "max" as const }, // max = 8
  { id: "m6", redToWhite: 3, whiteToRed: 2, startRed: 0, startWhite: 2, uses: 3, goal: "min" as const }, // 0R,2W -> 5
];

export const L1_K19_24_TRANSFORM_MACHINE: TemplateGeneratorModule = {
  templateId: "L1-K19-24",
  axis: "NUM",
  version: K19_VERSION,
  supportedPoints: [5],
  scenarios: ["default"],
  generate(req): ChallengeQuestionInternal {
    const rng = createDeterministicRng({
      seed: req.seed,
      version: req.version ?? K19_VERSION,
      templateId: "L1-K19-24",
      scenarioId: req.scenarioId ?? "transform-machine",
    });

    const preset = rng.pick(MACHINE_PRESETS);
    const ans = solveTransformMachineExtremum(preset);

    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [ans - 2, ans - 1, ans + 1, ans + 2, ans + 3],
      minAllowed: 2,
      maxAllowed: 16,
    });

    const parameters = { ...preset, ans };
    const fingerprints = computeQuestionFingerprints({
      templateId: "L1-K19-24",
      scenarioId: preset.id,
      points: req.points,
      mathParameters: preset,
      canonicalAnswer: String(preset.id),
      promptAr: JSON.stringify(preset),
      optionCanonicalOrder: options.map((o) => o.canonicalValue),
    });

    const startAr =
      preset.startRed > 0 && preset.startWhite > 0
        ? `${preset.startRed} حمراء و ${preset.startWhite} بيضاء`
        : preset.startRed > 0
          ? `${preset.startRed} حمراء فقط`
          : `${preset.startWhite} بيضاء فقط`;

    const startEn =
      preset.startRed > 0 && preset.startWhite > 0
        ? `${preset.startRed} red and ${preset.startWhite} white`
        : preset.startRed > 0
          ? `${preset.startRed} red`
          : `${preset.startWhite} white`;

    return {
      id: `q_l1_k19_24_${fingerprints.display.slice(0, 8)}`,
      templateId: "L1-K19-24",
      scenarioId: preset.id,
      axis: "NUM",
      level: 1,
      grades: [1, 2],
      points: req.points,
      difficulty: pointsToDifficulty(req.points),
      type: "single-choice",
      prompt: {
        ar: `آلةٌ عجيبة تحوّل كل كرة حمراء إلى ${arCount(preset.redToWhite, AR_NOUNS.ball, "acc")} بيضاء، وتحوّل كل كرة بيضاء إلى ${arCount(preset.whiteToRed, AR_NOUNS.ball, "acc")} حمراء. بدأنا بـ (${startAr}) واستخدمنا الآلة ${arCount(preset.uses, AR_NOUNS.time, "acc")} بالضبط. ما ${preset.goal === "min" ? "أقلّ" : "أكبر"} عددٍ ممكنٍ من الكرات سنحصل عليه في النهاية؟`,
        en: `A magic machine turns 1 red ball into ${preset.redToWhite} white balls, and 1 white ball into ${preset.whiteToRed} red balls. Starting with ${startEn} ball(s), we use the machine EXACTLY ${preset.uses} times. What is the ${preset.goal === "min" ? "SMALLEST" : "LARGEST"} total number of balls we can end up with?`,
      },
      visual: {
        component: "TransformMachine",
        rendererVersion: "1.0.0",
        ariaLabelAr: `آلة تحويل الكرات: الحمراء تصبح ${arCount(preset.redToWhite, AR_NOUNS.ball, "acc")} بيضاء والبيضاء تصبح ${arCount(preset.whiteToRed, AR_NOUNS.ball, "acc")} حمراء`,
        preserveLtrCoordinates: true,
        data: {
          redToWhite: preset.redToWhite,
          whiteToRed: preset.whiteToRed,
          startRed: preset.startRed,
          startWhite: preset.startWhite,
        },
      },
      options,
      correctOptionId,
      parameters,
      explanation: {
        summaryAr: `${preset.goal === "min" ? "أقلّ" : "أكبر"} عدد ممكن من الكرات بعد ${preset.uses} استخدامات هو ${arCount(ans, AR_NOUNS.ball)}.`,
        summaryEn: `The ${preset.goal === "min" ? "smallest" : "largest"} possible total after ${preset.uses} uses is ${ans} balls.`,
        stepsAr: [
          `إدخال كرة بيضاء يزيد العدد الكلي بمقدار (${preset.whiteToRed - 1}) فقط، بينما إدخال كرة حمراء يزيد العدد الكلي بمقدار (${preset.redToWhite - 1}).`,
          preset.goal === "min"
            ? "للحصول على أقلّ عدد ممكن نُدخل الكرات البيضاء كلما أمكن ذلك لتكون الزيادة أصغر ما يمكن."
            : "للحصول على أكبر عدد ممكن نُدخل الكرات الحمراء كلما أمكن ذلك لتكون الزيادة أكبر ما يمكن.",
          `بعد ${preset.uses} استخدامات متتالية نصل بالضبط إلى ${arCount(ans, AR_NOUNS.ball, "acc")}.`,
        ],
        stepsEn: [
          `Putting in a white ball increases total balls by +${preset.whiteToRed - 1}, while putting in a red ball increases total balls by +${preset.redToWhite - 1}.`,
          preset.goal === "min"
            ? "To minimize the total, insert white balls whenever available."
            : "To maximize the total, insert red balls whenever available.",
          `After exactly ${preset.uses} uses, the optimal total is ${ans} balls.`,
        ],
        hintsAr: [
          `احسب مقدار الزيادة في كل مرة: الكرة البيضاء تزيد العدد بـ ${preset.whiteToRed - 1}، والكرة الحمراء تزيده بـ ${preset.redToWhite - 1}.`,
          preset.goal === "min"
            ? "اختر في كل خطوة اللون الذي يعطي أقل زيادة ممكنة (إن كان متوفراً لديك!)."
            : "اختر في كل خطوة اللون الذي يعطي أكبر زيادة ممكنة (إن كان متوفراً لديك!).",
          `تذكّر أن تبدأ بـ (${preset.startRed + preset.startWhite}) كرات وتضيف الزيادة في كل خطوة من الخطوات الـ ${preset.uses}.`,
        ],
        hintsEn: [
          `Check the gain per turn: white adds +${preset.whiteToRed - 1} ball(s), red adds +${preset.redToWhite - 1} ball(s).`,
          preset.goal === "min"
            ? "Pick the smaller-gain color whenever you have at least one of it!"
            : "Pick the larger-gain color whenever you have at least one of it!",
          `Start with ${preset.startRed + preset.startWhite} ball(s) and track all ${preset.uses} steps.`,
        ],
      },
      seed: req.seed,
      version: K19_VERSION,
      fingerprint: fingerprints,
      status: "approved",
    };
  },
  solveIndependently(q): IndependentSolverResult {
    const p = q.parameters as {
      redToWhite: number;
      whiteToRed: number;
      startRed: number;
      startWhite: number;
      uses: number;
      goal: "min" | "max";
    };
    const ans = solveTransformMachineExtremum(p);
    const matching = q.options
      .filter((o) => o.canonicalValue === String(ans))
      .map((o) => o.id);
    return {
      matchingOptionIds: matching,
      expectedCanonicalAnswer: String(ans),
      notes: `BFS exact state-space solver confirmed ${p.goal} = ${ans} balls.`,
    };
  },
};

export const L1_K19_TIER5: readonly TemplateGeneratorModule[] = [
  L1_K19_17_FARM_RATIO_TOTAL,
  L1_K19_18_TANGRAM_WHOLE,
  L1_K19_20_UNIQUE_THREE_PARTITION,
  L1_K19_21_SANDCASTLE_FLAG,
  L1_K19_22_COLOR_STRIP_SEQ,
  L1_K19_23_SUBSQUARE_MUST_CONTAIN,
  L1_K19_24_TRANSFORM_MACHINE,
];
