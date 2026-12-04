/**
 * L1-NUM-04 — التوزيع والباقي (Equal Sharing & Remainder: N = kq + r, 0 <= r < k)
 *
 * Rule: N = k*q + r with 0 <= r < k.
 * Validation: Explicitly tests BOTH exact division (r = 0) AND non-zero remainder (r > 0).
 * Scenarios (3):
 *   1. fruit-sharing-remainder: Share N apples equally into k baskets — how many left over (r, including 0!)?
 *   2. gift-packs-quotient: Pack k toys per gift box from N toys — how many full boxes (q)?
 *   3. extra-needed-to-complete: Share N balls among k friends — how many EXTRA balls needed for one more fair share (k - r)?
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
  formatArCount,
  formatEnCount,
  pointsToDifficulty,
  type ScenarioDescriptor,
} from "./shared";
import { AR_NOUNS, arCount } from "../../arabic-grammar";

export const L1_NUM_04_VERSION = "0.2.0";

export const L1_NUM_04_SCENARIOS: readonly ScenarioDescriptor[] = [
  {
    id: "fruit-sharing-remainder",
    nameAr: "توزيع الفواكه (كم يبقى؟ يشمل الباقي 0)",
    nameEn: "Fruit Sharing (Remainder, incl. 0)",
  },
  {
    id: "gift-packs-quotient",
    nameAr: "تعبئة علب الهدايا (كم علبة كاملة؟)",
    nameEn: "Gift Packing (Full Boxes)",
  },
  {
    id: "extra-needed-to-complete",
    nameAr: "إكمال الحصة العادلة (كم نحتاج إضافة؟)",
    nameEn: "Completing Fair Share (Extra Needed)",
  },
] as const;

interface Num04Parameters extends Record<string, unknown> {
  totalItems: number;
  divisor: number;
  ask: "remainder" | "quotient" | "extraNeeded";
}

export function solveL1Num04Independently(
  question: ChallengeQuestionInternal
): IndependentSolverResult {
  const { totalItems, divisor, ask } = question.parameters as Num04Parameters;

  if (
    !Number.isInteger(totalItems) ||
    !Number.isInteger(divisor) ||
    totalItems < 1 ||
    divisor < 2
  ) {
    return {
      matchingOptionIds: [],
      expectedCanonicalAnswer: "",
      notes: `Invalid parameters N=${totalItems}, k=${divisor}`,
    };
  }

  const q = Math.floor(totalItems / divisor);
  const r = totalItems % divisor;

  if (divisor * q + r !== totalItems || r < 0 || r >= divisor) {
    return {
      matchingOptionIds: [],
      expectedCanonicalAnswer: "",
      notes: "Division identity invariant failed",
    };
  }

  const expectedNum =
    ask === "remainder"
      ? r
      : ask === "quotient"
      ? q
      : r === 0
      ? 0
      : divisor - r;

  const expected = String(expectedNum);
  return {
    matchingOptionIds: question.options
      .filter((o) => o.canonicalValue === expected)
      .map((o) => o.id),
    expectedCanonicalAnswer: expected,
    notes: `Independently solved N=${totalItems}, k=${divisor} => q=${q}, r=${r}, ask=${ask} => ${expectedNum}.`,
  };
}

export function generateL1Num04(
  input: GeneratorInput
): ChallengeQuestionInternal {
  const version = input.version ?? L1_NUM_04_VERSION;
  const points: ChallengePoints = input.points;
  const rng = createDeterministicRng({
    seed: input.seed,
    version,
    templateId: "L1-NUM-04",
    scenarioId: input.scenarioId ?? "auto",
  });

  const scenarioId =
    input.scenarioId &&
    L1_NUM_04_SCENARIOS.some((s) => s.id === input.scenarioId)
      ? input.scenarioId
      : rng.pick(L1_NUM_04_SCENARIOS).id;

  // Age-appropriate ranges keeping totalItems <= 36 for crisp visual counting
  const divisor =
    points === 3
      ? rng.int(2, 4)
      : points === 4
      ? rng.int(3, 5)
      : rng.int(4, 6);

  const quotient =
    points === 3
      ? rng.int(2, 4)
      : points === 4
      ? rng.int(3, 5)
      : rng.int(4, 6);

  // Explicitly cover exact division (r = 0) ~25% of the time in remainder & quotient scenarios
  let remainder: number;
  if (scenarioId === "extra-needed-to-complete") {
    // Allow r = 0 occasionally (meaning 0 extra needed!), mostly 1..divisor-1
    remainder = rng.bool(0.15) ? 0 : rng.int(1, divisor - 1);
  } else {
    remainder = rng.bool(0.25) ? 0 : rng.int(1, divisor - 1);
  }

  const totalItems = divisor * quotient + remainder;
  const extraNeeded = remainder === 0 ? 0 : divisor - remainder;

  const ask: "remainder" | "quotient" | "extraNeeded" =
    scenarioId === "fruit-sharing-remainder"
      ? "remainder"
      : scenarioId === "gift-packs-quotient"
      ? "quotient"
      : "extraNeeded";

  const correctVal =
    ask === "remainder"
      ? remainder
      : ask === "quotient"
      ? quotient
      : extraNeeded;

  const { options, correctOptionId } = buildFiveNumericOptions({
    rng,
    correct: correctVal,
    pedagogicalDistractors:
      ask === "remainder"
        ? [
            0,
            1,
            divisor, // Common mistake: leaving a full group as remainder
            quotient, // Confused share per basket with remainder
            remainder + 1,
            remainder + 2,
          ]
        : ask === "quotient"
        ? [
            quotient + 1, // Rounded up partial box
            Math.max(1, quotient - 1),
            remainder > 0 ? remainder : quotient + 2,
            divisor,
            quotient + 2,
          ]
        : [
            remainder, // Answered leftover instead of extra needed!
            0,
            divisor,
            extraNeeded + 1,
            Math.max(0, extraNeeded - 1),
          ],
    minAllowed: ask === "quotient" ? 1 : 0,
    maxAllowed: Math.max(12, totalItems),
  });

  const parameters: Num04Parameters = {
    totalItems,
    divisor,
    ask,
  };

  let promptAr = "";
  let promptEn = "";
  let itemAssetId = "apple";
  let containerAssetId = "fruit-basket";
  let containerLabelAr = "سلال";
  let containerLabelEn = "baskets";
  let summaryAr = "";
  let summaryEn = "";
  let stepsAr: string[] = [];
  let stepsEn: string[] = [];
  let hintsAr: [string, string, string];
  let hintsEn: [string, string, string];

  if (scenarioId === "fruit-sharing-remainder") {
    itemAssetId = "apple";
    containerAssetId = "fruit-basket";
    containerLabelAr = formatArCount(divisor, {
      zero: "0 سلة",
      one: "سلة واحدة",
      two: "سلتين",
      few: "سلال",
      many: "سلة",
    });
    containerLabelEn = formatEnCount(divisor, "basket", "baskets");

    promptAr = `لدينا ${totalItems} تفاحة نريد توزيعها بالتساوي على ${containerLabelAr} بأكبر عدد ممكن لكل سلة. كم تفاحة تبقى خارج السلال؟`;
    promptEn = `We have ${totalItems} apples to share equally among ${containerLabelEn} as fairly as possible. How many apples are left over?`;

    summaryAr =
      remainder === 0
        ? `لا يبقى شيء (0)، لأن ${totalItems} تُوزَّع تماماً على ${divisor} سلال بواقع ${quotient} في كل سلة (${divisor} × ${quotient} = ${totalItems}).`
        : `تبقى ${remainder} خارج السلال، لأننا نضع ${quotient} في كل سلة (${divisor} × ${quotient} = ${divisor * quotient}) ويبقى ${totalItems} - ${divisor * quotient} = ${remainder}.`;
    summaryEn =
      remainder === 0
        ? `0 apples are left over because ${totalItems} divides evenly into ${divisor} baskets of ${quotient} (${divisor} × ${quotient} = ${totalItems}).`
        : `${remainder} left over because ${divisor} × ${quotient} = ${divisor * quotient}, and ${totalItems} - ${divisor * quotient} = ${remainder}.`;

    stepsAr = [
      `نوزّع التفاحات جولة بعد جولة: في كل جولة نضع تفاحة واحدة في كل سلة من السلال الـ ${divisor}.`,
      `يمكننا إكمال ${quotient} جولات كاملة، فيُوزَّع: ${divisor} × ${quotient} = ${divisor * quotient} تفاحة.`,
      `المتبقي خارج السلال = ${totalItems} - ${divisor * quotient} = ${remainder}.`,
    ];
    stepsEn = [
      `Share one apple into each of the ${divisor} baskets round by round.`,
      `We complete ${quotient} full rounds, placing ${divisor} × ${quotient} = ${divisor * quotient} apples.`,
      `Leftover apples = ${totalItems} - ${divisor * quotient} = ${remainder}.`,
    ];
    hintsAr = [
      `عدّ بالقفز بمقدار ${divisor} في كل مرة حتى تقترب من ${totalItems} دون أن تتجاوزه.`,
      `أكبر مضاعف للعدد ${divisor} لا يتجاوز ${totalItems} هو ${divisor * quotient}.`,
      `اطرح ${divisor * quotient} من ${totalItems} لتجد الباقي (قد يكون الباقي صفراً!).`,
    ];
    hintsEn = [
      `Skip-count by ${divisor} until you get as close to ${totalItems} as possible without going over.`,
      `The largest multiple of ${divisor} up to ${totalItems} is ${divisor * quotient}.`,
      `Subtract ${divisor * quotient} from ${totalItems} to find the remainder (it can be 0!).`,
    ];
  } else if (scenarioId === "gift-packs-quotient") {
    itemAssetId = "coin";
    containerAssetId = "gift-box";
    containerLabelAr = `كل ${arCount(divisor, AR_NOUNS.piece)} في علبة`;
    containerLabelEn = `${divisor} per box`;

    const totalCoinsAr = formatArCount(totalItems, {
      zero: "0 عملات",
      one: "عملةً ذهبيةً واحدةً",
      two: "عملتين ذهبيتين",
      few: "عملات ذهبية",
      many: "عملةً ذهبيةً",
    });
    const fullBoxesAr = formatArCount(quotient, {
      zero: "0 علب كاملة",
      one: "علبةً كاملةً واحدةً",
      two: "علبتين كاملتين",
      few: "علب كاملة",
      many: "علبةً كاملةً",
    });
    const remCoinsAr = formatArCount(remainder, {
      zero: "0 عملات",
      one: "عملة واحدة",
      two: "عملتان",
      few: "عملات",
      many: "عملةً",
    });

    promptAr = `جمع الروبوت ${totalCoinsAr}، ويريد وضع كل ${divisor} عملات معاً في علبة هدية كاملة. كم علبة هدية كاملة يستطيع تجهيزها؟`;
    promptEn = `The robot collected ${totalItems} gold coins and packs exactly ${divisor} coins into each full gift box. How many full gift boxes can be made?`;

    summaryAr =
      remainder === 0
        ? `يستطيع تجهيز ${fullBoxesAr} تماماً لأن ${quotient} × ${divisor} = ${totalItems}.`
        : `يستطيع تجهيز ${fullBoxesAr} (${quotient} × ${divisor} = ${divisor * quotient}) وتبقى ${remCoinsAr} لا تكفي لعلبة جديدة.`;
    summaryEn =
      remainder === 0
        ? `Exactly ${quotient} full boxes can be made because ${quotient} × ${divisor} = ${totalItems}.`
        : `${quotient} full boxes (${quotient} × ${divisor} = ${divisor * quotient}) with ${remainder} coins left over, not enough for another full box.`;

    stepsAr = [
      `كل علبة كاملة تحتاج ${divisor} عملات بالضبط.`,
      `نكوّن مجموعات من ${divisor}: ${Array.from({ length: quotient }, (_, i) => (i + 1) * divisor).join(" ، ")}.`,
      `إذن عدد العلب الكاملة هو ${quotient}${remainder > 0 ? ` (مع بقاء ${remainder} لا تكوّن علبة كاملة)` : " بدون أي باقٍ"}.`,
    ];
    stepsEn = [
      `Each full box requires exactly ${divisor} coins.`,
      `Counting groups of ${divisor}: ${Array.from({ length: quotient }, (_, i) => (i + 1) * divisor).join(", ")}.`,
      `So there are ${quotient} full boxes${remainder > 0 ? ` (with ${remainder} leftover coins)` : " with none left over"}.`,
    ];
    hintsAr = [
      `اصنع مجموعات متساوية في كل مجموعة ${divisor} عملات.`,
      `انتبه: العلبة الناقصة لا تُحسب ضمن «العلب الكاملة».`,
      `كم مرة يتكرر العدد ${divisor} بالكامل داخل ${totalItems}؟`,
    ];
    hintsEn = [
      `Group the coins into equal sets of ${divisor}.`,
      `Watch out: a partially filled box does NOT count as a full box.`,
      `How many complete groups of ${divisor} fit inside ${totalItems}?`,
    ];
  } else {
    itemAssetId = "ball";
    containerAssetId = "cup";
    containerLabelAr = formatArCount(divisor, {
      zero: "0 أكواب",
      one: "كوب واحد",
      two: "كوبين",
      few: "أكواب",
      many: "كوباً",
    });
    containerLabelEn = formatEnCount(divisor, "cup", "cups");

    promptAr = `لدينا ${arCount(totalItems, AR_NOUNS.ball)} نريد توزيعها بالتساوي التام على ${containerLabelAr} دون أي باقٍ. ما أقلّ عددٍ من الكرات الإضافية نحتاج إلى إحضاره ليكتمل التوزيع العادل؟`;
    promptEn = `We have ${totalItems} balls to distribute equally into ${containerLabelEn} with zero left over. What is the smallest number of EXTRA balls we need to add?`;

    summaryAr =
      remainder === 0
        ? `لا نحتاج إلى أي كرة إضافية (0) لأن ${totalItems} تُوزَّع بالتساوي على ${divisor} أكواب منذ البداية!`
        : `نحتاج إلى ${arCount(extraNeeded, AR_NOUNS.ball, "acc")} إضافية ليصبح المجموع ${totalItems + extraNeeded} ويُوزَّع بالتساوي على ${divisor} أكواب (${divisor} × ${quotient + 1}).`;
    summaryEn =
      remainder === 0
        ? `We need 0 extra balls because ${totalItems} already splits evenly into ${divisor} cups!`
        : `We need ${extraNeeded} extra balls to reach ${totalItems + extraNeeded} = ${divisor} × ${quotient + 1}.`;

    stepsAr =
      remainder === 0
        ? [
            `نفحص التوزيع الحالي: ${divisor} × ${quotient} = ${totalItems}.`,
            `التوزيع متساوٍ تماماً ولا يوجد أي باقٍ، إذن الإضافة المطلوبة = 0.`,
          ]
        : [
            `بعد توزيع ${arCount(quotient, AR_NOUNS.ball, "acc")} في كل كوب نستخدم ${arCount(divisor * quotient, AR_NOUNS.ball, "acc")} وتبقى ${arCount(remainder, AR_NOUNS.ball)} زائدة.`,
            `لتكوين جولة كاملة جديدة على ${divisor} أكواب، نكمل الباقي (${remainder}) إلى ${divisor}.`,
            `العدد الإضافي المطلوب = ${divisor} − ${remainder} = ${extraNeeded}.`,
          ];
    stepsEn =
      remainder === 0
        ? [
            `Check current distribution: ${divisor} × ${quotient} = ${totalItems}.`,
            `It is already completely fair with 0 remainder, so 0 extra balls are needed.`,
          ]
        : [
            `After placing ${quotient} in each cup (${divisor * quotient} used), ${remainder} balls remain.`,
            `To complete one more fair round across ${divisor} cups, top up ${remainder} to ${divisor}.`,
            `Extra balls needed = ${divisor} - ${remainder} = ${extraNeeded}.`,
          ];
    hintsAr = [
      `أوجد أولاً كم كرة تبقى بعد توزيع ${totalItems} بالتساوي على ${divisor}.`,
      `إذا كان الباقي صفراً فنحن لا نحتاج أي إضافة! وإلا فكم ينقص الباقي ليصل إلى ${divisor}؟`,
      `أكمل العدد ${totalItems} إلى أقرب مضاعف للعدد ${divisor} أكبر منه أو يساويه.`,
    ];
    hintsEn = [
      `First find how many balls remain after sharing ${totalItems} equally among ${divisor}.`,
      `If remainder is 0, you need 0 extra! Otherwise, how many more to turn the remainder into ${divisor}?`,
      `Round ${totalItems} up to the nearest multiple of ${divisor}.`,
    ];
  }

  const fingerprint = computeQuestionFingerprints({
    templateId: "L1-NUM-04",
    scenarioId,
    points,
    mathParameters: { totalItems, divisor, ask },
    canonicalAnswer: String(correctVal),
    promptAr,
    optionCanonicalOrder: options.map((o) => o.canonicalValue),
  });

  return {
    id: `l1_num_04_${fingerprint.display}`,
    templateId: "L1-NUM-04",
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
      ariaLabelAr: `صينية تحتوي على ${totalItems} عنصراً وأسفلها ${divisor} أوعية فارغة للتوزيع بالتساوي`,
      ariaLabelEn: `Tray with ${totalItems} items and ${divisor} empty containers for equal sharing`,
      preserveLtrCoordinates: true,
      data: {
        mode: "sharing-tray",
        itemAssetId,
        containerAssetId,
        totalItems,
        containerCount: divisor,
        groupRuleLabelAr: containerLabelAr,
        groupRuleLabelEn: containerLabelEn,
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

export const L1_NUM_04_MODULE: TemplateGeneratorModule = {
  templateId: "L1-NUM-04",
  axis: "NUM",
  version: L1_NUM_04_VERSION,
  supportedPoints: [3, 4, 5],
  scenarios: L1_NUM_04_SCENARIOS.map((s) => s.id),
  generate: generateL1Num04,
  solveIndependently: solveL1Num04Independently,
};
