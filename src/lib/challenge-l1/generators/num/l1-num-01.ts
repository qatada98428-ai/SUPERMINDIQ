/**
 * L1-NUM-01 — مقارنة الأعداد (Number Comparison & All-Elements Condition)
 *
 * Rule: Choose the single group whose EVERY element satisfies the condition.
 * Validation: Strictly 1 of 5 groups passes; independent solver checks every element.
 * Scenarios (3):
 *   1. apples-less-than: Basket where ALL numbered apples are strictly less than T
 *   2. toy-cars-greater-than: Garage lane where ALL car numbers are strictly greater than T
 *   3. robot-between-range: Robot team where ALL badges are strictly between L and U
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
import { pointsToDifficulty, type ScenarioDescriptor } from "./shared";

export const L1_NUM_01_VERSION = "0.2.0";

export const L1_NUM_01_SCENARIOS: readonly ScenarioDescriptor[] = [
  {
    id: "apples-less-than",
    nameAr: "سلال التفاح (أصغر من حد)",
    nameEn: "Apple Baskets (Less Than)",
  },
  {
    id: "toy-cars-greater-than",
    nameAr: "مرآب السيارات (أكبر من حد)",
    nameEn: "Toy Car Lanes (Greater Than)",
  },
  {
    id: "robot-between-range",
    nameAr: "بطاقات الروبوتات (بين عددين)",
    nameEn: "Robot Badges (Between Two Numbers)",
  },
] as const;

type ConditionType = "lt" | "gt" | "between";

interface Num01Parameters extends Record<string, unknown> {
  conditionType: ConditionType;
  threshold?: number;
  minBound?: number;
  maxBound?: number;
  groupSize: number;
  groups: Record<ChallengeOptionId, number[]>;
}

function satisfiesCondition(n: number, params: Num01Parameters): boolean {
  if (params.conditionType === "lt") {
    return typeof params.threshold === "number" && n < params.threshold;
  }
  if (params.conditionType === "gt") {
    return typeof params.threshold === "number" && n > params.threshold;
  }
  return (
    typeof params.minBound === "number" &&
    typeof params.maxBound === "number" &&
    n > params.minBound &&
    n < params.maxBound
  );
}

function groupKey(nums: number[]): string {
  return nums.join(",");
}

function formatGroupAr(nums: number[]): string {
  return nums.join(" ، ");
}

function formatGroupEn(nums: number[]): string {
  return nums.join(", ");
}

export function solveL1Num01Independently(
  question: ChallengeQuestionInternal
): IndependentSolverResult {
  const params = question.parameters as Num01Parameters;
  const matchingOptionIds: ChallengeOptionId[] = [];
  let expectedCanonicalAnswer = "";

  for (const opt of question.options) {
    const nums = params.groups?.[opt.id];
    if (!Array.isArray(nums) || nums.length === 0) continue;
    const allPass = nums.every((n) => satisfiesCondition(n, params));
    if (allPass) {
      matchingOptionIds.push(opt.id);
      expectedCanonicalAnswer = groupKey(nums);
    }
  }

  return {
    matchingOptionIds,
    expectedCanonicalAnswer,
    notes: `Checked all ${question.options.length} groups element-by-element against condition=${params.conditionType}.`,
  };
}

export function generateL1Num01(
  input: GeneratorInput
): ChallengeQuestionInternal {
  const version = input.version ?? L1_NUM_01_VERSION;
  const points: ChallengePoints = input.points;
  const rng = createDeterministicRng({
    seed: input.seed,
    version,
    templateId: "L1-NUM-01",
    scenarioId: input.scenarioId ?? "auto",
  });

  const scenarioId =
    input.scenarioId &&
    L1_NUM_01_SCENARIOS.some((s) => s.id === input.scenarioId)
      ? input.scenarioId
      : rng.pick(L1_NUM_01_SCENARIOS).id;

  const groupSize = points === 3 ? 3 : 4;

  let conditionType: ConditionType = "lt";
  let threshold: number | undefined;
  let minBound: number | undefined;
  let maxBound: number | undefined;
  const validPool: number[] = [];
  let boundaryTraps: number[] = [];
  const invalidPool: number[] = [];

  if (scenarioId === "apples-less-than") {
    conditionType = "lt";
    threshold =
      points === 3
        ? rng.int(7, 12)
        : points === 4
        ? rng.int(13, 24)
        : rng.int(25, 45);
    const lo = points === 5 ? Math.max(2, threshold - 18) : 1;
    for (let n = lo; n < threshold; n++) validPool.push(n);
    boundaryTraps = [threshold];
    for (let n = threshold + 1; n <= threshold + 10; n++) invalidPool.push(n);
  } else if (scenarioId === "toy-cars-greater-than") {
    conditionType = "gt";
    threshold =
      points === 3
        ? rng.int(5, 11)
        : points === 4
        ? rng.int(12, 24)
        : rng.int(25, 44);
    for (let n = threshold + 1; n <= threshold + 16; n++) validPool.push(n);
    boundaryTraps = [threshold];
    const lo = Math.max(1, threshold - 10);
    for (let n = lo; n < threshold; n++) invalidPool.push(n);
  } else {
    conditionType = "between";
    minBound =
      points === 3
        ? rng.int(3, 8)
        : points === 4
        ? rng.int(10, 20)
        : rng.int(20, 38);
    const span = points === 3 ? rng.int(7, 10) : rng.int(9, 14);
    maxBound = minBound + span;
    for (let n = minBound + 1; n < maxBound; n++) validPool.push(n);
    boundaryTraps = [minBound, maxBound];
    for (let n = Math.max(1, minBound - 5); n < minBound; n++)
      invalidPool.push(n);
    for (let n = maxBound + 1; n <= maxBound + 6; n++) invalidPool.push(n);
  }

  // Construct 1 valid group (strictly passing every element)
  const validGroup = rng.sample(validPool, groupSize).sort((a, b) => a - b);
  const usedSignatures = new Set<string>([groupKey(validGroup)]);

  const makeDistractor = (
    badPool: number[],
    badCount: number,
    placeBadAtEnd?: boolean
  ): number[] => {
    for (let attempt = 0; attempt < 40; attempt++) {
      const goodItems = rng.sample(validPool, groupSize - badCount);
      const badItems = rng.sample(
        badPool.length >= badCount ? badPool : [...badPool, ...invalidPool],
        badCount
      );
      const combined = placeBadAtEnd
        ? [...goodItems, ...badItems]
        : rng.shuffle([...goodItems, ...badItems]);
      const sig = groupKey(combined);
      if (!usedSignatures.has(sig)) {
        usedSignatures.add(sig);
        return combined;
      }
    }
    // Guaranteed deterministic fallback
    const fallback = [
      ...validPool.slice(0, groupSize - 1),
      invalidPool[usedSignatures.size % invalidPool.length],
    ];
    usedSignatures.add(groupKey(fallback));
    return fallback;
  };

  // 4 pedagogically targeted distractors:
  // 1) Boundary trap (= threshold / minBound / maxBound)
  const d1 = makeDistractor(boundaryTraps, 1, true);
  // 2) Single subtle outlier placed at the end (catches checking first item only)
  const d2 = makeDistractor(invalidPool, 1, true);
  // 3) Single outlier shuffled into the middle
  const d3 = makeDistractor(invalidPool, 1, false);
  // 4) Mixed group with 2 invalid elements
  const d4 = makeDistractor(invalidPool, Math.min(2, groupSize - 1), false);

  const allGroupsShuffled = rng.shuffle([
    { nums: validGroup, isCorrect: true },
    { nums: d1, isCorrect: false },
    { nums: d2, isCorrect: false },
    { nums: d3, isCorrect: false },
    { nums: d4, isCorrect: false },
  ]);

  const groupsRecord = {} as Record<ChallengeOptionId, number[]>;
  let correctOptionId: ChallengeOptionId = "A";

  const options: ChallengeOption[] = CHALLENGE_OPTION_IDS.map((id, idx) => {
    const entry = allGroupsShuffled[idx];
    groupsRecord[id] = entry.nums;
    if (entry.isCorrect) correctOptionId = id;
    return {
      id,
      labelAr: `المجموعة (${id}): ${formatGroupAr(entry.nums)}`,
      labelEn: `Group (${id}): ${formatGroupEn(entry.nums)}`,
      canonicalValue: groupKey(entry.nums),
    };
  });

  const parameters: Num01Parameters = {
    conditionType,
    ...(threshold !== undefined ? { threshold } : {}),
    ...(minBound !== undefined ? { minBound } : {}),
    ...(maxBound !== undefined ? { maxBound } : {}),
    groupSize,
    groups: groupsRecord,
  };

  // Scenario-specific rich wording & visual specs
  let promptAr = "";
  let promptEn = "";
  let conditionLabelAr = "";
  let conditionLabelEn = "";
  let assetId = "apple";
  let ariaLabelAr = "";
  let ariaLabelEn = "";
  let summaryAr = "";
  let summaryEn = "";
  let stepsAr: string[] = [];
  let stepsEn: string[] = [];
  let hintsAr: [string, string, string];
  let hintsEn: [string, string, string];

  if (scenarioId === "apples-less-than" && threshold !== undefined) {
    assetId = "apple";
    conditionLabelAr = `كل عدد أصغر من ${threshold}`;
    conditionLabelEn = `All < ${threshold}`;
    promptAr = `في البستان 5 سلال تفاح مرقّمة. أيّ سلة جميع الأعداد فيها أصغر من ${threshold}؟`;
    promptEn = `There are 5 baskets of numbered apples. Which basket has ALL numbers strictly less than ${threshold}?`;
    ariaLabelAr = `خمس سلال تفاح مرقمة من A إلى E والشرط أن تكون جميع الأعداد أصغر من ${threshold}`;
    ariaLabelEn = `Five apple baskets A to E; condition is all numbers less than ${threshold}`;
    summaryAr = `السلة الصحيحة هي (${correctOptionId}) لأن كل أعدادها (${formatGroupAr(validGroup)}) أصغر من ${threshold}.`;
    summaryEn = `Basket (${correctOptionId}) is correct because every number (${formatGroupEn(validGroup)}) is less than ${threshold}.`;
    stepsAr = [
      `الشرط: يجب أن يكون كل عدد في السلة أصغر تماماً من ${threshold} (حتى العدد ${threshold} نفسه لا يُقبل).`,
      `نفحص السلال الخمس واحدة تلو الأخرى ونستبعد أي سلة تحتوي على عدد يساوي ${threshold} أو أكبر منه.`,
      `في السلة (${correctOptionId}) نجد الأعداد (${formatGroupAr(validGroup)}) وكلها أصغر من ${threshold}.`,
    ];
    stepsEn = [
      `Condition: every number must be strictly smaller than ${threshold} (even ${threshold} itself is excluded).`,
      `Check all 5 baskets and eliminate any basket containing ${threshold} or larger.`,
      `Basket (${correctOptionId}) has (${formatGroupEn(validGroup)}), all smaller than ${threshold}.`,
    ];
    hintsAr = [
      `تذكّر: نريد أن تكون "جميع" الأعداد في السلة أصغر من ${threshold} وليس أول عدد فقط.`,
      `انتبه للفخ! العدد ${threshold} نفسه ليس أصغر من ${threshold}.`,
      `افحص آخر عدد في كل سلة؛ ستجد سلة واحدة فقط لا تضم أي عدد يساوي أو يفوق ${threshold}.`,
    ];
    hintsEn = [
      `Remember: EVERY number in the basket must be smaller than ${threshold}, not just the first.`,
      `Watch the boundary trap! ${threshold} itself is NOT less than ${threshold}.`,
      `Check every number in each basket; only one basket stays strictly below ${threshold}.`,
    ];
  } else if (scenarioId === "toy-cars-greater-than" && threshold !== undefined) {
    assetId = "toy-car";
    conditionLabelAr = `كل عدد أكبر من ${threshold}`;
    conditionLabelEn = `All > ${threshold}`;
    promptAr = `تصطف السيارات في 5 مسارات مرقّمة. أيّ مسار تحمل جميع سياراته أرقاماً أكبر من ${threshold}؟`;
    promptEn = `Toy cars line up in 5 numbered lanes. Which lane has ALL car numbers strictly greater than ${threshold}?`;
    ariaLabelAr = `خمسة مسارات سيارات مرقمة من A إلى E والشرط أن تكون كل الأرقام أكبر من ${threshold}`;
    ariaLabelEn = `Five toy car lanes A to E; condition is all numbers greater than ${threshold}`;
    summaryAr = `المسار الصحيح هو (${correctOptionId}) لأن جميع أرقامه (${formatGroupAr(validGroup)}) أكبر من ${threshold}.`;
    summaryEn = `Lane (${correctOptionId}) is correct because all its numbers (${formatGroupEn(validGroup)}) are greater than ${threshold}.`;
    stepsAr = [
      `الشرط: يجب أن يكون كل رقم سيارة أكبر تماماً من ${threshold}.`,
      `نستبعد أي مسار يحتوي على رقم أصغر من ${threshold} أو يساوي ${threshold}.`,
      `في المسار (${correctOptionId}) جميع الأرقام (${formatGroupAr(validGroup)}) أكبر من ${threshold}.`,
    ];
    stepsEn = [
      `Condition: every car number must be strictly larger than ${threshold}.`,
      `Eliminate any lane that contains ${threshold} or a smaller number.`,
      `In lane (${correctOptionId}), every number (${formatGroupEn(validGroup)}) is greater than ${threshold}.`,
    ];
    hintsAr = [
      `نبحث عن مسار لا توجد فيه أي سيارة رقمها ${threshold} أو أقل.`,
      `ابحث عن أصغر رقم داخل كل مسار وقارنه بالعدد ${threshold}.`,
      `المسار الصحيح يكون أصغر رقم فيه أكبر من ${threshold}.`,
    ];
    hintsEn = [
      `Look for a lane with no car numbered ${threshold} or lower.`,
      `Find the smallest number in each lane and compare it with ${threshold}.`,
      `In the right lane, even the smallest number is greater than ${threshold}.`,
    ];
  } else {
    assetId = "robot";
    conditionLabelAr = `بين ${minBound} و ${maxBound}`;
    conditionLabelEn = `Between ${minBound} & ${maxBound}`;
    promptAr = `يحمل كل فريق روبوتات بطاقات أعداد. أيّ فريق جميع أعداده تقع بين ${minBound} و ${maxBound} (أكبر من ${minBound} وأصغر من ${maxBound})؟`;
    promptEn = `Each robot team holds numbered badges. Which team has ALL numbers strictly between ${minBound} and ${maxBound}?`;
    ariaLabelAr = `خمس مجموعات بطاقات روبوتات من A إلى E والشرط أن تقع جميع الأعداد بين ${minBound} و ${maxBound}`;
    ariaLabelEn = `Five robot badge groups A to E; condition is all numbers between ${minBound} and ${maxBound}`;
    summaryAr = `الفريق الصحيح هو (${correctOptionId}) لأن جميع بطاقاته (${formatGroupAr(validGroup)}) تقع بين ${minBound} و ${maxBound}.`;
    summaryEn = `Team (${correctOptionId}) is correct because all badges (${formatGroupEn(validGroup)}) lie strictly between ${minBound} and ${maxBound}.`;
    stepsAr = [
      `يجب أن يكون كل عدد أكبر تماماً من ${minBound} وأصغر تماماً من ${maxBound}.`,
      `نستبعد أي فريق فيه عدد يساوي ${minBound} أو ${maxBound} أو خارج هذا النطاق.`,
      `الفريق (${correctOptionId}) يحمل (${formatGroupAr(validGroup)}) وكلها داخل النطاق المطلوب.`,
    ];
    stepsEn = [
      `Every number must be strictly larger than ${minBound} and strictly smaller than ${maxBound}.`,
      `Eliminate any team with ${minBound}, ${maxBound}, or numbers outside the range.`,
      `Team (${correctOptionId}) holds (${formatGroupEn(validGroup)}), all strictly inside the range.`,
    ];
    hintsAr = [
      `افحص شرطين معاً: أكبر من ${minBound}، وأصغر من ${maxBound}.`,
      `الحدّان ${minBound} و ${maxBound} نفساهما لا يحققان شرط "بين".`,
      `قارن أصغر عدد وأكبر عدد في كل فريق للتأكد بسرعة.`,
    ];
    hintsEn = [
      `Check both bounds: larger than ${minBound} AND smaller than ${maxBound}.`,
      `The endpoints ${minBound} and ${maxBound} themselves do not count as strictly between.`,
      `Check the smallest and largest number in each team to filter quickly.`,
    ];
  }

  const fingerprint = computeQuestionFingerprints({
    templateId: "L1-NUM-01",
    scenarioId,
    points,
    mathParameters: {
      conditionType,
      threshold,
      minBound,
      maxBound,
      validGroup,
    },
    canonicalAnswer: groupKey(validGroup),
    promptAr,
    optionCanonicalOrder: options.map((o) => o.canonicalValue),
  });

  return {
    id: `l1_num_01_${fingerprint.display}`,
    templateId: "L1-NUM-01",
    scenarioId,
    level: 1,
    grades: [1, 2],
    axis: "NUM",
    difficulty: pointsToDifficulty(points),
    points,
    type: "visual-choice",
    prompt: { ar: promptAr, en: promptEn },
    parameters,
    visual: {
      component: "CountGroup",
      rendererVersion: "0.2.0",
      ariaLabelAr,
      ariaLabelEn,
      preserveLtrCoordinates: true,
      data: {
        mode: "choice-groups",
        assetId,
        conditionLabelAr,
        conditionLabelEn,
        groups: CHALLENGE_OPTION_IDS.map((id) => ({
          id,
          values: groupsRecord[id],
        })),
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

export const L1_NUM_01_MODULE: TemplateGeneratorModule = {
  templateId: "L1-NUM-01",
  axis: "NUM",
  version: L1_NUM_01_VERSION,
  supportedPoints: [3, 4, 5],
  scenarios: L1_NUM_01_SCENARIOS.map((s) => s.id),
  generate: generateL1Num01,
  solveIndependently: solveL1Num01Independently,
};
