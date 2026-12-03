/**
 * L1-NUM-02 — المجهول (Unknown Value in Balanced Equation: x + b = c + d)
 *
 * Rule: x + b = c + d (all positive integers; supports swapped side orientation).
 * Validation: Positive integers only, 5 unique options, independent solver solves
 * directly from public givens (leftKnowns, rightKnowns, unknownSide) without seeing x.
 * Scenarios (3):
 *   1. balance-weights: Beam balance with mystery crate (?) + weight b vs weights c + d
 *   2. robot-blocks: Equal-power robot towers with reversed/relational equality framing
 *   3. fruit-baskets-equal: Two equal fruit baskets (apples + pears vs known + mystery bag)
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

export const L1_NUM_02_VERSION = "0.2.0";

export const L1_NUM_02_SCENARIOS: readonly ScenarioDescriptor[] = [
  {
    id: "balance-weights",
    nameAr: "كفتا الميزان المتعادل",
    nameEn: "Balanced Scale Weights",
  },
  {
    id: "robot-blocks",
    nameAr: "برجا مكعبات الروبوت",
    nameEn: "Equal Robot Block Towers",
  },
  {
    id: "fruit-baskets-equal",
    nameAr: "سلتا الفواكه المتساويتان",
    nameEn: "Equal Fruit Baskets",
  },
] as const;

interface Num02Parameters extends Record<string, unknown> {
  unknownSide: "left" | "right";
  leftKnowns: number[];
  rightKnowns: number[];
}

export function solveL1Num02Independently(
  question: ChallengeQuestionInternal
): IndependentSolverResult {
  const params = question.parameters as Num02Parameters;
  const leftSum = (params.leftKnowns || []).reduce((acc, v) => acc + v, 0);
  const rightSum = (params.rightKnowns || []).reduce((acc, v) => acc + v, 0);

  const solvedX =
    params.unknownSide === "left" ? rightSum - leftSum : leftSum - rightSum;

  if (!Number.isInteger(solvedX) || solvedX <= 0) {
    return {
      matchingOptionIds: [],
      expectedCanonicalAnswer: "",
      notes: `Invalid non-positive solution solvedX=${solvedX}`,
    };
  }

  const expected = String(solvedX);
  return {
    matchingOptionIds: question.options
      .filter((o) => o.canonicalValue === expected)
      .map((o) => o.id),
    expectedCanonicalAnswer: expected,
    notes: `Independently solved unknown=${solvedX} from leftKnowns=[${params.leftKnowns}] rightKnowns=[${params.rightKnowns}].`,
  };
}

export function generateL1Num02(
  input: GeneratorInput
): ChallengeQuestionInternal {
  const version = input.version ?? L1_NUM_02_VERSION;
  const points: ChallengePoints = input.points;
  const rng = createDeterministicRng({
    seed: input.seed,
    version,
    templateId: "L1-NUM-02",
    scenarioId: input.scenarioId ?? "auto",
  });

  const scenarioId =
    input.scenarioId &&
    L1_NUM_02_SCENARIOS.some((s) => s.id === input.scenarioId)
      ? input.scenarioId
      : rng.pick(L1_NUM_02_SCENARIOS).id;

  // Age-calibrated positive integer ranges for Grades 1–2
  const x =
    points === 3 ? rng.int(2, 9) : points === 4 ? rng.int(5, 16) : rng.int(8, 25);
  const b =
    points === 3 ? rng.int(1, 6) : points === 4 ? rng.int(3, 12) : rng.int(6, 18);
  const total = x + b;

  // Split total = c + d with distinct, non-trivial parts (c !== b and d !== b when possible)
  let c = rng.int(1, total - 1);
  let d = total - c;
  for (let i = 0; i < 15; i++) {
    const tryC = rng.int(Math.max(1, Math.floor(total * 0.25)), Math.max(1, Math.floor(total * 0.75)));
    const tryD = total - tryC;
    if (tryC > 0 && tryD > 0 && tryC !== b && tryD !== b) {
      c = tryC;
      d = tryD;
      break;
    }
  }

  // In robot-blocks or 5-point questions, place unknown on the right side to practice relational '='
  const unknownSide: "left" | "right" =
    scenarioId === "robot-blocks" && (points === 5 || rng.bool(0.5))
      ? "right"
      : "left";

  const leftKnowns = unknownSide === "left" ? [b] : [c, d];
  const rightKnowns = unknownSide === "left" ? [c, d] : [b];

  const { options, correctOptionId } = buildFiveNumericOptions({
    rng,
    correct: x,
    pedagogicalDistractors: [
      total, // Forgot to subtract b
      x + 1,
      x - 1,
      total + b, // Added b instead of subtracting
      Math.abs(c - b) || x + 2,
      Math.abs(d - b) || x + 3,
    ],
    minAllowed: 1,
    maxAllowed: Math.max(50, total + 15),
  });

  const parameters: Num02Parameters = {
    unknownSide,
    leftKnowns,
    rightKnowns,
  };

  let promptAr = "";
  let promptEn = "";
  let visual: ChallengeQuestionInternal["visual"];
  let summaryAr = "";
  let summaryEn = "";
  let stepsAr: string[] = [];
  let stepsEn: string[] = [];
  let hintsAr: [string, string, string];
  let hintsEn: [string, string, string];

  if (scenarioId === "balance-weights") {
    promptAr = `كفتا الميزان في الصورة متعادلتان تماماً. في الكفة اليسرى صندوق غامض (?) وكتلة وزنها ${b}، وفي الكفة اليمنى كتلتان وزنهما ${c} و ${d}. ما وزن الصندوق الغامض (?)؟`;
    promptEn = `The balance scale is completely level. The left pan holds a mystery box (?) and a weight of ${b}. The right pan holds weights ${c} and ${d}. What is the weight of the mystery box (?)?`;
    visual = {
      component: "Balance",
      rendererVersion: "0.2.0",
      ariaLabelAr: `ميزان متعادل: في الكفة اليسرى صندوق مجهول وكتلة ${b}، وفي الكفة اليمنى كتلتان ${c} و ${d}`,
      ariaLabelEn: `Balanced scale: left pan has mystery box and ${b}; right pan has ${c} and ${d}`,
      preserveLtrCoordinates: true,
      data: {
        theme: "weights",
        unitAr: "",
        unitEn: "",
        leftItems: [
          { kind: "unknown", label: "?", assetId: "gift-box" },
          { kind: "known", value: b, assetId: "cube" },
        ],
        rightItems: [
          { kind: "known", value: c, assetId: "cube" },
          { kind: "known", value: d, assetId: "cube" },
        ],
      },
    };
    summaryAr = `وزن الصندوق الغامض هو ${x} لأن ${c} + ${d} = ${total}، ثم ${total} - ${b} = ${x}.`;
    summaryEn = `The mystery box weighs ${x} because ${c} + ${d} = ${total}, and ${total} - ${b} = ${x}.`;
    stepsAr = [
      `نحسب مجموع الكفة الكاملة أولاً: ${c} + ${d} = ${total}.`,
      `بما أن الميزان متعادل، يجب أن يكون مجموع الكفة اليسرى ${total} أيضاً.`,
      `نطرح الكتلة المعروفة (${b}) من المجموع: ${total} - ${b} = ${x}.`,
    ];
    stepsEn = [
      `First add the complete pan: ${c} + ${d} = ${total}.`,
      `Since the scale is balanced, the left pan must also total ${total}.`,
      `Subtract the known weight (${b}): ${total} - ${b} = ${x}.`,
    ];
    hintsAr = [
      `ابدأ بالكفة التي تحتوي على عددين معروفين واجمعهما معاً.`,
      `تذكّر: الكفة اليسرى يجب أن تساوي نفس مجموع الكفة اليمنى (${total}).`,
      `ما العدد الذي إذا أضفناه إلى ${b} يعطينا ${total}؟`,
    ];
    hintsEn = [
      `Start with the pan that has two known numbers and add them together.`,
      `Remember: both pans must have the exact same total (${total}).`,
      `What number plus ${b} equals ${total}?`,
    ];
  } else if (scenarioId === "robot-blocks") {
    const eqTextAr =
      unknownSide === "left"
        ? `? + ${b} = ${c} + ${d}`
        : `${c} + ${d} = ${b} + ?`;
    promptAr = `بنى الروبوت كفتين متساويتين من مكعبات الطاقة بحيث: (${eqTextAr}). ما قيمة المكعب الغامض (?)؟`;
    promptEn = `The robot built two equal energy pans such that (${eqTextAr}). What is the value of the mystery block (?)?`;
    visual = {
      component: "Balance",
      rendererVersion: "0.2.0",
      ariaLabelAr: `ميزان طاقة الروبوت متعادل: ${eqTextAr}`,
      ariaLabelEn: `Robot energy balance scale: ${eqTextAr}`,
      preserveLtrCoordinates: true,
      data: {
        theme: "robot-blocks",
        unitAr: "",
        unitEn: "",
        leftItems:
          unknownSide === "left"
            ? [
                { kind: "unknown", label: "?", assetId: "robot" },
                { kind: "known", value: b, assetId: "square" },
              ]
            : [
                { kind: "known", value: c, assetId: "square" },
                { kind: "known", value: d, assetId: "square" },
              ],
        rightItems:
          unknownSide === "left"
            ? [
                { kind: "known", value: c, assetId: "square" },
                { kind: "known", value: d, assetId: "square" },
              ]
            : [
                { kind: "known", value: b, assetId: "square" },
                { kind: "unknown", label: "?", assetId: "robot" },
              ],
      },
    };
    summaryAr = `قيمة المكعب الغامض هي ${x} لأن ${c} + ${d} = ${total} و ${total} - ${b} = ${x}.`;
    summaryEn = `The mystery block equals ${x} because ${c} + ${d} = ${total} and ${total} - ${b} = ${x}.`;
    stepsAr = [
      `نجمع مكعبَي الطاقة المعروفين معاً: ${c} + ${d} = ${total}.`,
      `الطرف الآخر يجب أن يساوي ${total} أيضاً.`,
      `إذن المكعب الغامض = ${total} - ${b} = ${x}.`,
    ];
    stepsEn = [
      `Add the two known energy blocks: ${c} + ${d} = ${total}.`,
      `The other side must equal ${total} as well.`,
      `So the mystery block = ${total} - ${b} = ${x}.`,
    ];
    hintsAr = [
      `أوجد مجموع الطرف الذي لا يحتوي على علامة الاستفهام أولاً.`,
      `علامة (=) تعني أن الطرفين متساويان في المجموع تماماً.`,
      `اطرح ${b} من المجموع (${total}) لتحصل على قيمة (?).`,
    ];
    hintsEn = [
      `Find the sum of the side without the question mark first.`,
      `The equals sign (=) means both sides have the exact same total.`,
      `Subtract ${b} from ${total} to find (?).`,
    ];
  } else {
    promptAr = `تملك سارة وعمر العدد نفسه من الفواكه تماماً. في سلة عمر ${c} تفاحات و ${d} كمثرى، وفي سلة سارة ${b} فواكه وكيس مغلق (?). كم فاكهة داخل الكيس المغلق؟`;
    promptEn = `Sara and Omar have the exact same total number of fruits. Omar's basket has ${c} apples and ${d} pears. Sara's basket has ${b} fruits plus a sealed bag (?). How many fruits are inside the sealed bag?`;
    visual = {
      component: "CountGroup",
      rendererVersion: "0.2.0",
      ariaLabelAr: `سلتا فواكه متساويتان: سلة عمر فيها ${c} تفاحات و${d} كمثرى، وسلة سارة فيها ${b} فواكه وكيس مغلق مجهول`,
      ariaLabelEn: `Two equal fruit baskets: Omar has ${c} apples and ${d} pears; Sara has ${b} fruits and a sealed mystery bag`,
      preserveLtrCoordinates: true,
      data: {
        mode: "equal-containers",
        leftTitleAr: "سلة سارة",
        leftTitleEn: "Sara's Basket",
        rightTitleAr: "سلة عمر",
        rightTitleEn: "Omar's Basket",
        leftParts: [
          { kind: "unknown", label: "?", assetId: "gift-box" },
          { kind: "count", count: b, assetId: "apple" },
        ],
        rightParts: [
          { kind: "count", count: c, assetId: "apple" },
          { kind: "count", count: d, assetId: "pear" },
        ],
      },
    };
    summaryAr = `داخل الكيس المغلق ${x} فواكه، لأن مجموع فواكه عمر ${c} + ${d} = ${total}، و ${total} - ${b} = ${x}.`;
    summaryEn = `There are ${x} fruits in the bag because Omar has ${c} + ${d} = ${total} and ${total} - ${b} = ${x}.`;
    stepsAr = [
      `نحسب كل فواكه عمر: ${c} + ${d} = ${total} فاكهة.`,
      `سلة سارة فيها نفس المجموع (${total})، منها ${b} ظاهرة خارج الكيس.`,
      `العدد داخل الكيس = ${total} - ${b} = ${x}.`,
    ];
    stepsEn = [
      `Count all of Omar's fruits: ${c} + ${d} = ${total}.`,
      `Sara has the same total (${total}), with ${b} visible outside the bag.`,
      `Fruits inside the bag = ${total} - ${b} = ${x}.`,
    ];
    hintsAr = [
      `احسب كم فاكهة في سلة عمر أولاً بجمع التفاح والكمثرى.`,
      `سلة سارة تساوي سلة عمر، وفيها ${b} فواكه ظاهرة.`,
      `كم نحتاج فوق ${b} لنصل إلى ${total}؟`,
    ];
    hintsEn = [
      `First find Omar's total by adding apples and pears.`,
      `Sara's basket equals Omar's total, with ${b} fruits already visible.`,
      `How many more do you need from ${b} to reach ${total}?`,
    ];
  }

  const fingerprint = computeQuestionFingerprints({
    templateId: "L1-NUM-02",
    scenarioId,
    points,
    mathParameters: { b, c: Math.min(c, d), d: Math.max(c, d), unknownSide },
    canonicalAnswer: String(x),
    promptAr,
    optionCanonicalOrder: options.map((o) => o.canonicalValue),
  });

  return {
    id: `l1_num_02_${fingerprint.display}`,
    templateId: "L1-NUM-02",
    scenarioId,
    level: 1,
    grades: [1, 2],
    axis: "NUM",
    difficulty: pointsToDifficulty(points),
    points,
    type: "numeric-choice",
    prompt: { ar: promptAr, en: promptEn },
    parameters,
    visual,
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

export const L1_NUM_02_MODULE: TemplateGeneratorModule = {
  templateId: "L1-NUM-02",
  axis: "NUM",
  version: L1_NUM_02_VERSION,
  supportedPoints: [3, 4, 5],
  scenarios: L1_NUM_02_SCENARIOS.map((s) => s.id),
  generate: generateL1Num02,
  solveIndependently: solveL1Num02Independently,
};
