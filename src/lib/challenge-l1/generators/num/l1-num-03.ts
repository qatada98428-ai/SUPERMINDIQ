/**
 * L1-NUM-03 — المجموع والفرق (Sum and Difference: A = (S+D)/2, B = (S-D)/2)
 *
 * Rule: Generate A > B >= 1 first, derive S = A + B and D = A - B (same parity guaranteed).
 * Validation: Independent solver derives A, B strictly from (sum, diff) and verifies parity.
 * Scenarios (3):
 *   1. two-baskets-greater: Find the LARGER amount A (two fruit baskets)
 *   2. two-friends-smaller: Find the SMALLER amount B (two robots collecting coins/stars)
 *   3. marble-jars-both: Choose the exact PAIR (A, B) among 5 pairs (ball boxes)
 */

import {
  CHALLENGE_OPTION_IDS,
  type ChallengeOption,
  type ChallengeOptionId,
  type ChallengePoints,
  type ChallengeQuestionInternal,
  type GeneratorInput,
  type IndependentSolverResult,
  type TemplateGeneratorModule,
} from "../../types";
import {
  computeQuestionFingerprints,
  createDeterministicRng,
} from "../../prng";
import {
  buildFiveNumericOptions,
  pointsToDifficulty,
  type ScenarioDescriptor,
} from "./shared";

export const L1_NUM_03_VERSION = "0.2.0";

export const L1_NUM_03_SCENARIOS: readonly ScenarioDescriptor[] = [
  {
    id: "two-baskets-greater",
    nameAr: "سلتا الفواكه (إيجاد الأكبر)",
    nameEn: "Fruit Baskets (Find Larger)",
  },
  {
    id: "two-friends-smaller",
    nameAr: "روبوتا العملات (إيجاد الأصغر)",
    nameEn: "Robot Coins (Find Smaller)",
  },
  {
    id: "marble-jars-both",
    nameAr: "علبتا الكرات (إيجاد العددين معاً)",
    nameEn: "Ball Boxes (Find Both Numbers)",
  },
] as const;

interface Num03Parameters extends Record<string, unknown> {
  sum: number;
  diff: number;
  target: "larger" | "smaller" | "pair";
}

export function solveL1Num03Independently(
  question: ChallengeQuestionInternal
): IndependentSolverResult {
  const { sum, diff, target } = question.parameters as Num03Parameters;

  if (
    !Number.isInteger(sum) ||
    !Number.isInteger(diff) ||
    diff <= 0 ||
    sum <= diff ||
    (sum + diff) % 2 !== 0
  ) {
    return {
      matchingOptionIds: [],
      expectedCanonicalAnswer: "",
      notes: `Invalid sum=${sum}, diff=${diff} parity or bounds.`,
    };
  }

  const larger = (sum + diff) / 2;
  const smaller = (sum - diff) / 2;

  if (smaller < 1 || larger <= smaller) {
    return {
      matchingOptionIds: [],
      expectedCanonicalAnswer: "",
      notes: `Derived A=${larger}, B=${smaller} out of valid range.`,
    };
  }

  const expected =
    target === "larger"
      ? String(larger)
      : target === "smaller"
      ? String(smaller)
      : `${larger},${smaller}`;

  return {
    matchingOptionIds: question.options
      .filter((o) => o.canonicalValue === expected)
      .map((o) => o.id),
    expectedCanonicalAnswer: expected,
    notes: `Independently solved A=${larger}, B=${smaller} from S=${sum}, D=${diff}.`,
  };
}

export function generateL1Num03(
  input: GeneratorInput
): ChallengeQuestionInternal {
  const version = input.version ?? L1_NUM_03_VERSION;
  const points: ChallengePoints = input.points;
  const rng = createDeterministicRng({
    seed: input.seed,
    version,
    templateId: "L1-NUM-03",
    scenarioId: input.scenarioId ?? "auto",
  });

  const scenarioId =
    input.scenarioId &&
    L1_NUM_03_SCENARIOS.some((s) => s.id === input.scenarioId)
      ? input.scenarioId
      : rng.pick(L1_NUM_03_SCENARIOS).id;

  // Generate B and D first so A = B + D, S = A + B always share parity
  const smaller =
    points === 3 ? rng.int(2, 6) : points === 4 ? rng.int(3, 10) : rng.int(5, 16);
  const diff =
    points === 3
      ? rng.pick([2, 3, 4])
      : points === 4
      ? rng.int(2, 7)
      : rng.int(3, 11);
  const larger = smaller + diff;
  const sum = larger + smaller;

  const target: "larger" | "smaller" | "pair" =
    scenarioId === "two-baskets-greater"
      ? "larger"
      : scenarioId === "two-friends-smaller"
      ? "smaller"
      : "pair";

  let options: ChallengeOption[];
  let correctOptionId: ChallengeOptionId;

  if (target === "pair") {
    const pairKey = (a: number, b: number) => `${a},${b}`;
    const pairs: [number, number][] = [[larger, smaller]];
    const seen = new Set<string>([pairKey(larger, smaller)]);

    const candidatePairs: [number, number][] = [
      // Right sum, wrong difference
      [larger + 1, Math.max(1, smaller - 1)],
      [Math.max(2, larger - 1), smaller + 1],
      // Right difference, wrong sum
      [larger + 1, smaller + 1],
      [Math.max(2, larger - 1), Math.max(1, smaller - 1)],
      // Equal split ignoring difference
      [Math.ceil(sum / 2), Math.floor(sum / 2)],
      // S - D trap
      [sum - diff, diff],
      [larger + 2, smaller],
      [larger, Math.max(1, smaller - 2)],
    ];

    for (const [ca, cb] of candidatePairs) {
      if (pairs.length >= 5) break;
      const hi = Math.max(ca, cb);
      const lo = Math.min(ca, cb);
      const k = pairKey(hi, lo);
      if (lo >= 1 && hi >= lo && !seen.has(k) && !(hi + lo === sum && hi - lo === diff)) {
        seen.add(k);
        pairs.push([hi, lo]);
      }
    }

    let delta = 2;
    while (pairs.length < 5) {
      const hi = larger + delta;
      const lo = Math.max(1, smaller + 1);
      const k = pairKey(hi, lo);
      if (!seen.has(k)) {
        seen.add(k);
        pairs.push([hi, lo]);
      }
      delta++;
    }

    const shuffled = rng.shuffle(pairs);
    options = CHALLENGE_OPTION_IDS.map((id, idx) => {
      const [a, b] = shuffled[idx];
      return {
        id,
        labelAr: `${a} و ${b}`,
        labelEn: `${a} and ${b}`,
        canonicalValue: pairKey(a, b),
      };
    });
    correctOptionId = options.find(
      (o) => o.canonicalValue === pairKey(larger, smaller)
    )!.id;
  } else {
    const correctVal = target === "larger" ? larger : smaller;
    const otherVal = target === "larger" ? smaller : larger;
    const built = buildFiveNumericOptions({
      rng,
      correct: correctVal,
      pedagogicalDistractors: [
        otherVal, // Picked the opposite quantity!
        sum - diff, // Forgot to divide by 2
        Math.floor(sum / 2), // Split equally ignoring diff
        correctVal + 1,
        correctVal - 1,
        correctVal + 2,
      ],
      minAllowed: 1,
      maxAllowed: sum + 5,
    });
    options = built.options;
    correctOptionId = built.correctOptionId;
  }

  const parameters: Num03Parameters = { sum, diff, target };

  let promptAr = "";
  let promptEn = "";
  let assetId = "apple";
  let leftLabelAr = "السلة الأولى";
  let rightLabelAr = "السلة الثانية";
  let leftLabelEn = "First Basket";
  let rightLabelEn = "Second Basket";
  let summaryAr = "";
  let summaryEn = "";
  let stepsAr: string[] = [];
  let stepsEn: string[] = [];
  let hintsAr: [string, string, string];
  let hintsEn: [string, string, string];

  if (scenarioId === "two-baskets-greater") {
    assetId = "fruit-basket";
    leftLabelAr = "السلة الكبرى";
    rightLabelAr = "السلة الصغرى";
    leftLabelEn = "Larger Basket";
    rightLabelEn = "Smaller Basket";
    promptAr = `في سلتين معاً ${sum} تفاحة. إذا كان في السلة الكبرى ${diff} تفاحات أكثر من السلة الصغرى، فكم تفاحة في السلة الكبرى؟`;
    promptEn = `Two baskets hold ${sum} apples in total. The larger basket has ${diff} more apples than the smaller basket. How many apples are in the larger basket?`;
    summaryAr = `في السلة الكبرى ${larger} تفاحة (وفي الصغرى ${smaller}، ومجموعهما ${larger} + ${smaller} = ${sum} والفرق ${diff}).`;
    summaryEn = `The larger basket has ${larger} apples (the smaller has ${smaller}; ${larger} + ${smaller} = ${sum} and difference is ${diff}).`;
    stepsAr = [
      `نطرح الزيادة (${diff}) مؤقتاً من المجموع الكلي: ${sum} - ${diff} = ${sum - diff}.`,
      `نقسّم الباقي بالتساوي على السلتين: ${sum - diff} ÷ 2 = ${smaller} (هذا عدد السلة الصغرى).`,
      `نعيد الزيادة (${diff}) إلى السلة الكبرى: ${smaller} + ${diff} = ${larger}.`,
    ];
    stepsEn = [
      `Temporarily remove the extra ${diff} from the total: ${sum} - ${diff} = ${sum - diff}.`,
      `Split equally between the two baskets: ${sum - diff} ÷ 2 = ${smaller} (smaller basket).`,
      `Add back the difference (${diff}) to get the larger basket: ${smaller} + ${diff} = ${larger}.`,
    ];
    hintsAr = [
      `جرّب أن تأخذ الزيادة (${diff}) جانباً أولاً من المجموع (${sum}).`,
      `بعد أخذ الزيادة يبقى ${sum - diff}؛ قسّمه بالتساوي على السلتين.`,
      `لا تنسَ أن السؤال يطلب السلة الكبرى، فأضف ${diff} إلى النصف.`,
    ];
    hintsEn = [
      `Set aside the extra ${diff} from the total ${sum} first.`,
      `Split the remaining ${sum - diff} equally into two baskets.`,
      `Remember we want the LARGER basket, so add ${diff} back!`,
    ];
  } else if (scenarioId === "two-friends-smaller") {
    assetId = "coin";
    leftLabelAr = "الروبوت زايد";
    rightLabelAr = "الروبوت نور";
    leftLabelEn = "Robot Zaid";
    rightLabelEn = "Robot Noor";
    promptAr = `جمع الروبوتان زايد ونور معاً ${sum} عملة ذهبية. جمع زايد أكثر من نور بمقدار ${diff} عملات. كم عملة جمع نور (الأقل)؟`;
    promptEn = `Robots Zaid and Noor collected ${sum} gold coins together. Zaid collected ${diff} more coins than Noor. How many coins did Noor (the smaller share) collect?`;
    summaryAr = `جمع نور ${smaller} عملة (وجمع زايد ${larger}، فالمجموع ${sum} والفرق ${diff}).`;
    summaryEn = `Noor collected ${smaller} coins (Zaid collected ${larger}; sum is ${sum} and difference is ${diff}).`;
    stepsAr = [
      `نطرح الفرق (${diff}) من المجموع الكلي: ${sum} - ${diff} = ${sum - diff}.`,
      `نقسّم الباقي بالتساوي بين الروبوتين: ${sum - diff} ÷ 2 = ${smaller}.`,
      `إذن حصة نور (الأقل) هي ${smaller}، وللتحقق: ${smaller} + (${smaller} + ${diff}) = ${sum}.`,
    ];
    stepsEn = [
      `Subtract the difference (${diff}) from the total: ${sum} - ${diff} = ${sum - diff}.`,
      `Divide equally by 2: ${sum - diff} ÷ 2 = ${smaller}.`,
      `So Noor's smaller share is ${smaller}. Check: ${smaller} + ${larger} = ${sum}.`,
    ];
    hintsAr = [
      `اطرح مقدار الزيادة (${diff}) من المجموع الكلي (${sum}) أولاً.`,
      `العدد المتبقي يساوي ضعف ما جمعه نور.`,
      `اقسم (${sum - diff}) على 2 لتعرف عدد عملات نور مباشرة.`,
    ];
    hintsEn = [
      `Subtract the difference (${diff}) from the total (${sum}) first.`,
      `The remainder is double what Noor collected.`,
      `Divide ${sum - diff} by 2 to get Noor's coins directly.`,
    ];
  } else {
    assetId = "ball";
    leftLabelAr = "العلبة الأولى";
    rightLabelAr = "العلبة الثانية";
    leftLabelEn = "Box 1";
    rightLabelEn = "Box 2";
    promptAr = `في علبتين معاً ${sum} كرة ملونة، والفرق بين عدد الكرات في العلبتين هو ${diff}. أيّ زوج يمثل عدد الكرات في العلبتين؟`;
    promptEn = `Two boxes hold ${sum} colored balls in total, and the difference between the two boxes is ${diff}. Which pair shows the counts in the two boxes?`;
    summaryAr = `العددان هما ${larger} و ${smaller} لأن ${larger} + ${smaller} = ${sum} و ${larger} - ${smaller} = ${diff}.`;
    summaryEn = `The two counts are ${larger} and ${smaller} because ${larger} + ${smaller} = ${sum} and ${larger} - ${smaller} = ${diff}.`;
    stepsAr = [
      `نبحث عن عددين مجموعهما ${sum} والفرق بينهما ${diff}.`,
      `العدد الأصغر = (${sum} - ${diff}) ÷ 2 = ${smaller}، والأكبر = ${smaller} + ${diff} = ${larger}.`,
      `نتحقق: ${larger} + ${smaller} = ${sum}، و ${larger} - ${smaller} = ${diff}.`,
    ];
    stepsEn = [
      `We need two numbers that add to ${sum} and differ by ${diff}.`,
      `Smaller = (${sum} - ${diff}) ÷ 2 = ${smaller}; Larger = ${smaller} + ${diff} = ${larger}.`,
      `Verify: ${larger} + ${smaller} = ${sum} and ${larger} - ${smaller} = ${diff}.`,
    ];
    hintsAr = [
      `تأكد أولاً من أن مجموع العددين في الخيار يساوي ${sum}.`,
      `ثم اطرح العدد الأصغر من الأكبر وتأكد أن الفرق يساوي ${diff}.`,
      `خيار واحد فقط يحقق الشرطين معاً: المجموع ${sum} والفرق ${diff}.`,
    ];
    hintsEn = [
      `First check which pairs add up to ${sum}.`,
      `Then check which of those pairs has a difference of ${diff}.`,
      `Only one pair satisfies both sum = ${sum} and difference = ${diff}.`,
    ];
  }

  const canonicalAnswer =
    target === "larger"
      ? String(larger)
      : target === "smaller"
      ? String(smaller)
      : `${larger},${smaller}`;

  const fingerprint = computeQuestionFingerprints({
    templateId: "L1-NUM-03",
    scenarioId,
    points,
    mathParameters: { sum, diff, target },
    canonicalAnswer,
    promptAr,
    optionCanonicalOrder: options.map((o) => o.canonicalValue),
  });

  return {
    id: `l1_num_03_${fingerprint.display}`,
    templateId: "L1-NUM-03",
    scenarioId,
    level: 1,
    grades: [1, 2],
    axis: "NUM",
    difficulty: pointsToDifficulty(points),
    points,
    type: "numeric-choice",
    prompt: { ar: promptAr, en: promptEn },
    parameters,
    visual: {
      component: "CountGroup",
      rendererVersion: "0.2.0",
      ariaLabelAr: `مقارنة مجموعتين مجهولتي العدد: المجموع الكلي ${sum} والفرق بينهما ${diff}`,
      ariaLabelEn: `Two mystery containers with total sum ${sum} and difference ${diff}`,
      preserveLtrCoordinates: true,
      data: {
        mode: "sum-diff-bars",
        assetId,
        sum,
        diff,
        leftLabelAr,
        rightLabelAr,
        leftLabelEn,
        rightLabelEn,
        highlightTarget: target,
      },
    },
    options,
    correctOptionId,
    explanation: {
      summaryAr,
      summaryEn,
      stepsAr,
      stepsEn,
      hintsAr,
      hintsEn,
    },
    seed: input.seed,
    version,
    fingerprint,
    status: "draft",
  };
}

export const L1_NUM_03_MODULE: TemplateGeneratorModule = {
  templateId: "L1-NUM-03",
  axis: "NUM",
  version: L1_NUM_03_VERSION,
  supportedPoints: [3, 4, 5],
  scenarios: L1_NUM_03_SCENARIOS.map((s) => s.id),
  generate: generateL1Num03,
  solveIndependently: solveL1Num03Independently,
};
