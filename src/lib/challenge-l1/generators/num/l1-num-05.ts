/**
 * L1-NUM-05 — مجموعتان (Two Groups Linear System: x + y = N; a*x + b*y = T)
 *
 * Rule: x + y = N; a*x + b*y = T with a != b and non-negative integer solutions.
 * Validation: Independent solver solves x = (T - b*N) / (a - b), y = N - x
 * strictly from public givens (totalCount, totalUnits, unitA, unitB, askGroup).
 * Scenarios (3):
 *   1. vehicles-wheels: Toy cars (4 wheels) & bicycles (2 wheels)
 *   2. farm-animals-legs: Sheep (4 legs) & birds (2 legs)
 *   3. tricycles-and-bikes: Tricycles (3 wheels) & bicycles (2 wheels)
 */

import {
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

export const L1_NUM_05_VERSION = "0.2.0";

export const L1_NUM_05_SCENARIOS: readonly ScenarioDescriptor[] = [
  {
    id: "vehicles-wheels",
    nameAr: "السيارات والدراجات (4 و 2 عجلة)",
    nameEn: "Cars & Bicycles (4 & 2 Wheels)",
  },
  {
    id: "farm-animals-legs",
    nameAr: "الخراف والعصافير (4 و 2 رجل)",
    nameEn: "Sheep & Birds (4 & 2 Legs)",
  },
  {
    id: "tricycles-and-bikes",
    nameAr: "الدراجات الثلاثية والثنائية (3 و 2 عجلة)",
    nameEn: "Tricycles & Bicycles (3 & 2 Wheels)",
  },
] as const;

interface Num05Parameters extends Record<string, unknown> {
  totalCount: number;
  totalUnits: number;
  unitA: number;
  unitB: number;
  askGroup: "A" | "B";
}

export function solveL1Num05Independently(
  question: ChallengeQuestionInternal
): IndependentSolverResult {
  const { totalCount, totalUnits, unitA, unitB, askGroup } =
    question.parameters as Num05Parameters;

  if (
    !Number.isInteger(totalCount) ||
    !Number.isInteger(totalUnits) ||
    !Number.isInteger(unitA) ||
    !Number.isInteger(unitB) ||
    unitA === unitB ||
    totalCount <= 0
  ) {
    return {
      matchingOptionIds: [],
      expectedCanonicalAnswer: "",
      notes: "Invalid linear system coefficients (a === b or non-positive count).",
    };
  }

  const numerator = totalUnits - unitB * totalCount;
  const denom = unitA - unitB;
  if (numerator % denom !== 0) {
    return {
      matchingOptionIds: [],
      expectedCanonicalAnswer: "",
      notes: "System does not yield an integer solution.",
    };
  }

  const countA = numerator / denom;
  const countB = totalCount - countA;

  if (
    countA < 0 ||
    countB < 0 ||
    countA + countB !== totalCount ||
    unitA * countA + unitB * countB !== totalUnits
  ) {
    return {
      matchingOptionIds: [],
      expectedCanonicalAnswer: "",
      notes: `Negative or inconsistent solution countA=${countA}, countB=${countB}.`,
    };
  }

  const expectedNum = askGroup === "A" ? countA : countB;
  const expected = String(expectedNum);

  return {
    matchingOptionIds: question.options
      .filter((o) => o.canonicalValue === expected)
      .map((o) => o.id),
    expectedCanonicalAnswer: expected,
    notes: `Independently solved countA=${countA}, countB=${countB} for N=${totalCount}, T=${totalUnits}.`,
  };
}

interface TwoGroupTheme {
  unitA: number;
  unitB: number;
  assetA: string;
  assetB: string;
  nameASingularAr: string;
  nameAPluralAr: string;
  nameBSingularAr: string;
  nameBPluralAr: string;
  nameASingularEn: string;
  nameAPluralEn: string;
  nameBSingularEn: string;
  nameBPluralEn: string;
  unitNameAr: string;
  unitNameEn: string;
  collectiveAr: string;
  collectiveEn: string;
  placeAr: string;
  placeEn: string;
}

const THEMES: Record<string, TwoGroupTheme> = {
  "vehicles-wheels": {
    unitA: 4,
    unitB: 2,
    assetA: "toy-car",
    assetB: "bicycle",
    nameASingularAr: "سيارة",
    nameAPluralAr: "سيارات",
    nameBSingularAr: "دراجة",
    nameBPluralAr: "دراجات",
    nameASingularEn: "car",
    nameAPluralEn: "cars",
    nameBSingularEn: "bicycle",
    nameBPluralEn: "bicycles",
    unitNameAr: "عجلات",
    unitNameEn: "wheels",
    collectiveAr: "مركبات",
    collectiveEn: "vehicles",
    placeAr: "في ساحة الألعاب",
    placeEn: "In the toy park",
  },
  "farm-animals-legs": {
    unitA: 4,
    unitB: 2,
    assetA: "sheep",
    assetB: "bird",
    nameASingularAr: "خروف",
    nameAPluralAr: "خراف",
    nameBSingularAr: "عصفور",
    nameBPluralAr: "عصافير",
    nameASingularEn: "sheep",
    nameAPluralEn: "sheep",
    nameBSingularEn: "bird",
    nameBPluralEn: "birds",
    unitNameAr: "أرجل",
    unitNameEn: "legs",
    collectiveAr: "حيوانات",
    collectiveEn: "animals",
    placeAr: "في المزرعة",
    placeEn: "On the farm",
  },
  "tricycles-and-bikes": {
    unitA: 3,
    unitB: 2,
    assetA: "tricycle",
    assetB: "bicycle",
    nameASingularAr: "دراجة ثلاثية",
    nameAPluralAr: "دراجات ثلاثية",
    nameBSingularAr: "دراجة ثنائية",
    nameBPluralAr: "دراجات ثنائية",
    nameASingularEn: "tricycle",
    nameAPluralEn: "tricycles",
    nameBSingularEn: "bicycle",
    nameBPluralEn: "bicycles",
    unitNameAr: "عجلات",
    unitNameEn: "wheels",
    collectiveAr: "دراجات",
    collectiveEn: "cycles",
    placeAr: "في الحديقة",
    placeEn: "In the garden",
  },
};

export function generateL1Num05(
  input: GeneratorInput
): ChallengeQuestionInternal {
  const version = input.version ?? L1_NUM_05_VERSION;
  const points: ChallengePoints = input.points;
  const rng = createDeterministicRng({
    seed: input.seed,
    version,
    templateId: "L1-NUM-05",
    scenarioId: input.scenarioId ?? "auto",
  });

  const scenarioId =
    input.scenarioId &&
    L1_NUM_05_SCENARIOS.some((s) => s.id === input.scenarioId)
      ? input.scenarioId
      : rng.pick(L1_NUM_05_SCENARIOS).id;

  const theme = THEMES[scenarioId] || THEMES["vehicles-wheels"];

  // Keep totalCount >= 4 so 5 distinct non-negative integers always exist in [0..totalCount]
  const totalCount =
    points === 3 ? rng.int(4, 6) : points === 4 ? rng.int(5, 8) : rng.int(7, 11);

  // Choose natural positive counts (1..totalCount-1) so both groups appear clearly
  const countA = rng.int(1, totalCount - 1);
  const countB = totalCount - countA;
  const totalUnits = theme.unitA * countA + theme.unitB * countB;

  const askGroup: "A" | "B" = rng.bool(0.55) ? "A" : "B";
  const correctVal = askGroup === "A" ? countA : countB;
  const otherVal = askGroup === "A" ? countB : countA;

  const { options, correctOptionId } = buildFiveNumericOptions({
    rng,
    correct: correctVal,
    pedagogicalDistractors: [
      otherVal, // Answered the OTHER group!
      correctVal + 1,
      Math.max(0, correctVal - 1),
      Math.floor(totalUnits / theme.unitA), // Divided total units blindly by unitA
      totalCount,
      0,
    ],
    minAllowed: 0,
    maxAllowed: Math.max(totalCount, 6),
  });

  const parameters: Num05Parameters = {
    totalCount,
    totalUnits,
    unitA: theme.unitA,
    unitB: theme.unitB,
    askGroup,
  };

  const askedNameAr =
    askGroup === "A" ? theme.nameASingularAr : theme.nameBSingularAr;
  const askedNameEn =
    askGroup === "A" ? theme.nameAPluralEn : theme.nameBPluralEn;

  const promptAr = `${theme.placeAr} يوجد ${totalCount} ${theme.collectiveAr} من نوعين: ${theme.nameAPluralAr} (لكل منها ${theme.unitA} ${theme.unitNameAr}) و${theme.nameBPluralAr} (لكل منها ${theme.unitB} ${theme.unitNameAr}). إذا كان مجموع الـ${theme.unitNameAr} كلها هو ${totalUnits}، فكم ${askedNameAr} يوجد؟`;
  const promptEn = `${theme.placeEn} there are ${totalCount} ${theme.collectiveEn} in total: ${theme.nameAPluralEn} (${theme.unitA} ${theme.unitNameEn} each) and ${theme.nameBPluralEn} (${theme.unitB} ${theme.unitNameEn} each). If there are ${totalUnits} ${theme.unitNameEn} altogether, how many ${askedNameEn} are there?`;

  const baseIfAllB = totalCount * theme.unitB;
  const extraUnits = totalUnits - baseIfAllB;
  const diffPerItem = theme.unitA - theme.unitB;

  const summaryAr = `يوجد ${countA} ${theme.nameAPluralAr} و ${countB} ${theme.nameBPluralAr} (لأن ${countA} × ${theme.unitA} + ${countB} × ${theme.unitB} = ${totalUnits})، إذن عدد الـ${askedNameAr} هو ${correctVal}.`;
  const summaryEn = `There are ${countA} ${theme.nameAPluralEn} and ${countB} ${theme.nameBPluralEn} (${countA} × ${theme.unitA} + ${countB} × ${theme.unitB} = ${totalUnits}), so the answer is ${correctVal}.`;

  const stepsAr = [
    `لو كانت جميع الـ ${totalCount} من النوع الأصغر (${theme.unitB} ${theme.unitNameAr} لكل منها) لكان المجموع: ${totalCount} × ${theme.unitB} = ${baseIfAllB}.`,
    `الزيادة في الـ${theme.unitNameAr} عن ذلك = ${totalUnits} - ${baseIfAllB} = ${extraUnits}.`,
    `كل تبديل من النوع الأصغر إلى الأكبر يضيف ${diffPerItem} ${theme.unitNameAr}، إذن عدد ${theme.nameAPluralAr} = ${extraUnits} ÷ ${diffPerItem} = ${countA}، وعدد ${theme.nameBPluralAr} = ${totalCount} - ${countA} = ${countB}.`,
  ];

  const stepsEn = [
    `If all ${totalCount} had ${theme.unitB} ${theme.unitNameEn} each, the total would be ${totalCount} × ${theme.unitB} = ${baseIfAllB}.`,
    `The extra ${theme.unitNameEn} = ${totalUnits} - ${baseIfAllB} = ${extraUnits}.`,
    `Each swap adds ${diffPerItem} ${theme.unitNameEn}, so ${theme.nameAPluralEn} = ${extraUnits} ÷ ${diffPerItem} = ${countA}, and ${theme.nameBPluralEn} = ${totalCount} - ${countA} = ${countB}.`,
  ];

  const hintsAr: [string, string, string] = [
    `تخيّل أولاً أن كل الـ ${totalCount} لها ${theme.unitB} ${theme.unitNameAr} فقط؛ كم سيكون المجموع؟`,
    `احسب الفرق بين المجموع الحقيقي (${totalUnits}) وبين (${baseIfAllB}).`,
    `كل قطعة من النوع الأكبر تزيد ${diffPerItem} ${theme.unitNameAr}؛ جرّب التأكد بجمع ${theme.unitA}×الأول + ${theme.unitB}×الثاني = ${totalUnits}.`,
  ];

  const hintsEn: [string, string, string] = [
    `Imagine all ${totalCount} had only ${theme.unitB} ${theme.unitNameEn} each — what would the total be?`,
    `Find the extra ${theme.unitNameEn}: ${totalUnits} - ${baseIfAllB}.`,
    `Each larger item adds ${diffPerItem} extra ${theme.unitNameEn}. Check that both counts add up to ${totalCount}.`,
  ];

  const fingerprint = computeQuestionFingerprints({
    templateId: "L1-NUM-05",
    scenarioId,
    points,
    mathParameters: {
      totalCount,
      totalUnits,
      unitA: theme.unitA,
      unitB: theme.unitB,
      askGroup,
    },
    canonicalAnswer: String(correctVal),
    promptAr,
    optionCanonicalOrder: options.map((o) => o.canonicalValue),
  });

  return {
    id: `l1_num_05_${fingerprint.display}`,
    templateId: "L1-NUM-05",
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
      ariaLabelAr: `بطاقة معطيات: نوعان (${theme.nameASingularAr} بـ ${theme.unitA} ${theme.unitNameAr} و${theme.nameBSingularAr} بـ ${theme.unitB} ${theme.unitNameAr})، العدد الكلي ${totalCount} والمجموع الكلي ${totalUnits}`,
      ariaLabelEn: `Two item types (${theme.nameASingularEn}: ${theme.unitA} ${theme.unitNameEn}, ${theme.nameBSingularEn}: ${theme.unitB} ${theme.unitNameEn}), total count ${totalCount}, total ${theme.unitNameEn} ${totalUnits}`,
      preserveLtrCoordinates: true,
      data: {
        mode: "two-group-legend",
        itemA: {
          assetId: theme.assetA,
          nameAr: theme.nameASingularAr,
          nameEn: theme.nameASingularEn,
          units: theme.unitA,
          unitNameAr: theme.unitNameAr,
          unitNameEn: theme.unitNameEn,
        },
        itemB: {
          assetId: theme.assetB,
          nameAr: theme.nameBSingularAr,
          nameEn: theme.nameBSingularEn,
          units: theme.unitB,
          unitNameAr: theme.unitNameAr,
          unitNameEn: theme.unitNameEn,
        },
        totalCount,
        totalUnits,
        collectiveAr: theme.collectiveAr,
        collectiveEn: theme.collectiveEn,
        unitNameAr: theme.unitNameAr,
        unitNameEn: theme.unitNameEn,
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

export const L1_NUM_05_MODULE: TemplateGeneratorModule = {
  templateId: "L1-NUM-05",
  axis: "NUM",
  version: L1_NUM_05_VERSION,
  supportedPoints: [3, 4, 5],
  scenarios: L1_NUM_05_SCENARIOS.map((s) => s.id),
  generate: generateL1Num05,
  solveIndependently: solveL1Num05Independently,
};
