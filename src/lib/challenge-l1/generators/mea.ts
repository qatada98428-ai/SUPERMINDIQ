/**
 * Axis 04 (MEA — Broken Ruler Measurement, Multi-Scale Weights & Tower Heights)
 * 3 distinct Kangaroo-grade Level 1 generators: L1-MEA-01, L1-MEA-02, L1-MEA-03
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
   L1-MEA-01: Broken / Offset Centimeter Ruler Measurement
   ═══════════════════════════════════════════════════════════════════ */
export const L1_MEA_01_MODULE: TemplateGeneratorModule = {
  templateId: "L1-MEA-01",
  axis: "MEA",
  version: "1.0.0",
  supportedPoints: [3, 4, 5],
  scenarios: ["default"],
  generate({ seed, points, version = "1.0.0" }) {
    const rng = createDeterministicRng({
      seed,
      version,
      templateId: "L1-MEA-01",
      scenarioId: "offset-ruler",
    });

    const startCm = points === 3 ? rng.int(1, 3) : rng.int(2, 5);
    const lengthCm = points === 3 ? rng.int(4, 7) : rng.int(5, 9);
    const endCm = startCm + lengthCm;
    const rulerMin = Math.max(0, startCm - 1);
    const rulerMax = endCm + 1;

    const objectChoice = rng.pick([
      { kind: "pencil" as const, ar: "القلم", en: "pencil", color: "#F59E0B" },
      { kind: "crayon" as const, ar: "الشريط الملون", en: "colored ribbon", color: "#10B981" },
      { kind: "pencil" as const, ar: "قلم التلوين الأزرق", en: "blue pencil", color: "#3B82F6" },
    ]);

    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: lengthCm,
      pedagogicalDistractors: [endCm, endCm + 1, lengthCm + 1, lengthCm - 1],
      minAllowed: 1,
      maxAllowed: 20,
      formatAr: (n) => `${n} سم`,
      formatEn: (n) => `${n} cm`,
    });

    return assembleQuestion({
      templateId: "L1-MEA-01",
      scenarioId: "offset-ruler",
      axis: "MEA",
      points,
      seed,
      version,
      promptAr: `وُضع ${objectChoice.ar} فوق مسطرة مكسورة تبدأ من الرقم ${rulerMin}. ما الطول الحقيقي لـ${objectChoice.ar} بالسنتيمتر؟`,
      promptEn: `The ${objectChoice.en} is placed along a broken ruler starting at ${rulerMin}. What is its true length in centimeters?`,
      parameters: { startCm, endCm },
      visual: {
        component: "RulerScene",
        rendererVersion: "1.0.0",
        ariaLabelAr: `مسطرة تقيس جسماً يبدأ عند ${startCm} وينتهي عند ${endCm}`,
        ariaLabelEn: `Ruler measuring an object from ${startCm} cm to ${endCm} cm`,
        preserveLtrCoordinates: true,
        data: {
          objectKind: objectChoice.kind,
          objectColor: objectChoice.color,
          startCm,
          endCm,
          rulerMin,
          rulerMax,
          captionAr: "انتبه! القياس لا يبدأ من الصفر",
          captionEn: "Careful! Measurement does not start at 0",
        },
      },
      options,
      correctOptionId,
      explanation: {
        summaryAr: `الطول الحقيقي = ${endCm} − ${startCm} = ${lengthCm} سم.`,
        summaryEn: `True length = ${endCm} − ${startCm} = ${lengthCm} cm.`,
        stepsAr: [
          `يبدأ الجسم عند العلامة ${startCm} سم وينتهي عند ${endCm} سم.`,
          `نطرح نقطة البداية من نقطة النهاية: ${endCm} − ${startCm} = ${lengthCm} سم.`,
        ],
        stepsEn: [
          `The object starts at ${startCm} cm and ends at ${endCm} cm.`,
          `Subtract start from end: ${endCm} − ${startCm} = ${lengthCm} cm.`,
        ],
        hintsAr: [
          "لا تقرأ الرقم الأخير فقط — انظر أين بدأ القلم أيضاً!",
          "عدّ القفزات بين الخطين المتقطعين على المسطرة.",
          `احسب الفرق بين ${endCm} و ${startCm}.`,
        ],
        hintsEn: [
          "Do not just read the end mark — check where it starts too!",
          "Count the 1-cm jumps between the two dashed lines.",
          `Find ${endCm} minus ${startCm}.`,
        ],
      },
    });
  },
  solveIndependently: makeCanonicalSolver((params) => {
    return String((params.endCm as number) - (params.startCm as number));
  }, "Offset ruler length subtraction"),
};

/* ═══════════════════════════════════════════════════════════════════
   L1-MEA-02: Dual Seesaw Weight Ranking (Heaviest / Lightest Animal!)
   ═══════════════════════════════════════════════════════════════════ */
export const L1_MEA_02_MODULE: TemplateGeneratorModule = {
  templateId: "L1-MEA-02",
  axis: "MEA",
  version: "1.0.0",
  supportedPoints: [3, 4, 5],
  scenarios: ["default"],
  generate({ seed, points, version = "1.0.0" }) {
    const rng = createDeterministicRng({
      seed,
      version,
      templateId: "L1-MEA-02",
      scenarioId: "seesaw-weights",
    });

    const animalPool = [
      { id: "bear", assetId: "bear", ar: "الدب", en: "Bear" },
      { id: "cat", assetId: "cat", ar: "القطة", en: "Cat" },
      { id: "bunny", assetId: "bunny", ar: "الأرنب", en: "Bunny" },
      { id: "duck", assetId: "duck", ar: "البطة", en: "Duck" },
      { id: "sheep", assetId: "sheep", ar: "الخروف", en: "Sheep" },
    ];

    const picked = rng.sample(animalPool, 5);
    // Strict ranking: heaviest (a0) > middle (a1) > lightest (a2)
    const [heaviest, middle, lightest, extra1, extra2] = picked;

    const askType: "heaviest" | "lightest" | "middle" =
      points === 3 ? "heaviest" : points === 4 ? "lightest" : "middle";

    // Build 2 unambiguous seesaw comparisons: (heaviest vs middle) and (middle vs lightest)
    const swap1 = rng.bool();
    const swap2 = rng.bool();
    const scale1 = swap1
      ? {
          leftAsset: middle.assetId,
          leftLabelAr: middle.ar,
          leftLabelEn: middle.en,
          rightAsset: heaviest.assetId,
          rightLabelAr: heaviest.ar,
          rightLabelEn: heaviest.en,
          tilt: 1 as const,
        }
      : {
          leftAsset: heaviest.assetId,
          leftLabelAr: heaviest.ar,
          leftLabelEn: heaviest.en,
          rightAsset: middle.assetId,
          rightLabelAr: middle.ar,
          rightLabelEn: middle.en,
          tilt: -1 as const,
        };

    const scale2 = swap2
      ? {
          leftAsset: lightest.assetId,
          leftLabelAr: lightest.ar,
          leftLabelEn: lightest.en,
          rightAsset: middle.assetId,
          rightLabelAr: middle.ar,
          rightLabelEn: middle.en,
          tilt: 1 as const,
        }
      : {
          leftAsset: middle.assetId,
          leftLabelAr: middle.ar,
          leftLabelEn: middle.en,
          rightAsset: lightest.assetId,
          rightLabelAr: lightest.ar,
          rightLabelEn: lightest.en,
          tilt: -1 as const,
        };

    const scales = rng.bool() ? [scale1, scale2] : [scale2, scale1];
    const target =
      askType === "heaviest"
        ? heaviest
        : askType === "lightest"
          ? lightest
          : middle;

    const { options, correctOptionId } = buildFiveLabeledOptions({
      rng,
      correct: {
        canonicalValue: target.id,
        labelAr: target.ar,
        labelEn: target.en,
      },
      distractors: [heaviest, middle, lightest, extra1, extra2]
        .filter((a) => a.id !== target.id)
        .map((a) => ({
          canonicalValue: a.id,
          labelAr: a.ar,
          labelEn: a.en,
        })),
    });

    const promptAr =
      askType === "heaviest"
        ? "تأمّل الميزانين جيداً (الكفة الأثقل تنزل للأسفل). أي حيوان هو الأثقل بين الثلاثة؟"
        : askType === "lightest"
          ? "تأمّل الميزانين جيداً (الكفة الأخف ترتفع للأعلى). أي حيوان هو الأخف بين الثلاثة؟"
          : "تأمّل الميزانين جيداً. أي حيوان يقع وزنه في الوسط بين الحيوانين الآخرين؟";

    const promptEn =
      askType === "heaviest"
        ? "Look at both seesaws (the heavier side goes down). Which animal is the HEAVIEST of the three?"
        : askType === "lightest"
          ? "Look at both seesaws (the lighter side goes up). Which animal is the LIGHTEST of the three?"
          : "Look at both seesaws. Which animal has the MIDDLE weight between the other two?";

    return assembleQuestion({
      templateId: "L1-MEA-02",
      scenarioId: "seesaw-weights",
      axis: "MEA",
      points,
      seed,
      version,
      promptAr,
      promptEn,
      parameters: {
        ranking: [heaviest.id, middle.id, lightest.id],
        askType,
      },
      visual: {
        component: "WeightComparison",
        rendererVersion: "1.0.0",
        ariaLabelAr: "ميزانان يقارنان أوزان ثلاثة حيوانات",
        ariaLabelEn: "Two seesaw scales comparing weights of three animals",
        preserveLtrCoordinates: true,
        data: { scales },
      },
      options,
      correctOptionId,
      explanation: {
        summaryAr: `الترتيب من الأثقل للأخف: ${heaviest.ar} ← ${middle.ar} ← ${lightest.ar}، إذن الإجابة هي ${target.ar}.`,
        summaryEn: `From heaviest to lightest: ${heaviest.en} > ${middle.en} > ${lightest.en}, so the answer is ${target.en}.`,
        stepsAr: [
          `من الميزانين نستنتج أن ${heaviest.ar} أثقل من ${middle.ar}.`,
          `وأن ${middle.ar} أثقل من ${lightest.ar}.`,
          `إذن الإجابة الصحيحة هي ${target.ar}.`,
        ],
        stepsEn: [
          `From the seesaws, ${heaviest.en} is heavier than ${middle.en}.`,
          `And ${middle.en} is heavier than ${lightest.en}.`,
          `Therefore the answer is ${target.en}.`,
        ],
        hintsAr: [
          "الجهة التي تنزل للأسفل هي دائماً الأثقل.",
          "ابحث عن الحيوان المشترك بين الميزانين لتربط بينهما.",
          "رتّب الحيوانات الثلاثة من الأثقل إلى الأخف.",
        ],
        hintsEn: [
          "The lower side of a seesaw is always heavier.",
          "Spot the animal that appears on both seesaws.",
          "Line up all three animals from heaviest to lightest.",
        ],
      },
    });
  },
  solveIndependently: makeCanonicalSolver((params) => {
    const ranking = params.ranking as string[];
    const askType = params.askType as string;
    if (askType === "heaviest") return ranking[0];
    if (askType === "lightest") return ranking[2];
    return ranking[1];
  }, "Transitive seesaw ranking"),
};

/* ═══════════════════════════════════════════════════════════════════
   L1-MEA-03: Equalizing Two Block Towers (Move Half the Difference!)
   ═══════════════════════════════════════════════════════════════════ */
export const L1_MEA_03_MODULE: TemplateGeneratorModule = {
  templateId: "L1-MEA-03",
  axis: "MEA",
  version: "1.0.0",
  supportedPoints: [3, 4, 5],
  scenarios: ["default"],
  generate({ seed, points, version = "1.0.0" }) {
    const rng = createDeterministicRng({
      seed,
      version,
      templateId: "L1-MEA-03",
      scenarioId: "tower-equalize",
    });

    const moveCount = points === 3 ? rng.int(1, 2) : points === 4 ? rng.int(2, 3) : rng.int(3, 4);
    const shortTower = rng.int(2, 4);
    const tallTower = shortTower + moveCount * 2;
    const diff = tallTower - shortTower;

    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: moveCount,
      pedagogicalDistractors: [diff, moveCount + 1, moveCount + 2, tallTower],
      minAllowed: 1,
      maxAllowed: 14,
      formatAr: (n) => arCount(n, AR_NOUNS.cube),
      formatEn: (n) => (n === 1 ? "1 block" : `${n} blocks`),
    });

    return assembleQuestion({
      templateId: "L1-MEA-03",
      scenarioId: "tower-equalize",
      axis: "MEA",
      points,
      seed,
      version,
      promptAr: `لدى نور برجان من المكعبات: الأول فيه ${arCount(tallTower, AR_NOUNS.cube)} والثاني فيه ${arCount(shortTower, AR_NOUNS.cube)}. كم مكعباً يجب أن تنقل من البرج الطويل إلى البرج القصير ليصبح لهما الارتفاع نفسه تماماً؟`,
      promptEn: `Noor has two block towers: one has ${tallTower} blocks and the other has ${shortTower} blocks. How many blocks must she move from the tall tower to the short one so both are the exact same height?`,
      parameters: { tallTower, shortTower },
      visual: {
        component: "StackScene",
        rendererVersion: "1.0.0",
        ariaLabelAr: `برجان من المكعبات بارتفاع ${tallTower} و ${shortTower}`,
        ariaLabelEn: `Two block towers of heights ${tallTower} and ${shortTower}`,
        preserveLtrCoordinates: true,
        data: {
          towers: [
            {
              labelAr: `البرج الطويل (${tallTower})`,
              labelEn: `Tall (${tallTower})`,
              blocks: tallTower,
              color: "#7C5CFC",
            },
            {
              labelAr: `البرج القصير (${shortTower})`,
              labelEn: `Short (${shortTower})`,
              blocks: shortTower,
              color: "#10B981",
            },
          ],
        },
      },
      options,
      correctOptionId,
      explanation: {
        summaryAr: `الفرق بين البرجين ${arCount(diff, AR_NOUNS.cube)}، فننقل نصف الفرق فقط وهو ${arCount(moveCount, AR_NOUNS.cube)} ليصبح كل برج بارتفاع ${shortTower + moveCount}.`,
        summaryEn: `The difference is ${diff}, so moving half (${moveCount} blocks) makes both towers ${shortTower + moveCount} high.`,
        stepsAr: [
          `الفرق بين البرجين = ${tallTower} − ${shortTower} = ${arCount(diff, AR_NOUNS.cube)}.`,
          `عندما ننقل مكعباً واحداً ينقص الطويل 1 ويزيد القصير 1، لذا ننقل نصف الفرق: ${diff} ÷ 2 = ${moveCount}.`,
          `التحقق: ${tallTower} − ${moveCount} = ${shortTower + moveCount} و ${shortTower} + ${moveCount} = ${shortTower + moveCount}.`,
        ],
        stepsEn: [
          `Difference = ${tallTower} − ${shortTower} = ${diff} blocks.`,
          `Move half the difference: ${diff} ÷ 2 = ${moveCount} blocks.`,
          `Check: both towers become ${shortTower + moveCount} blocks tall.`,
        ],
        hintsAr: [
          "انتبه! إذا نقلت الفرق كله سيصبح البرج القصير أطول من الأول.",
          `الفرق بين البرجين هو ${arCount(diff, AR_NOUNS.cube)} — خذ نصفه فقط.`,
          "جرّب نقل مكعب تلو الآخر وتأكد متى يتساويان.",
        ],
        hintsEn: [
          "Careful! Moving the entire difference would flip which tower is taller.",
          `The height difference is ${diff} — share it equally.`,
          "Move one block at a time in your head until they match.",
        ],
      },
    });
  },
  solveIndependently: makeCanonicalSolver((params) => {
    const tall = params.tallTower as number;
    const short = params.shortTower as number;
    return String((tall - short) / 2);
  }, "Tower equalization half-difference"),
};

export const MEA_GENERATOR_MODULES: readonly TemplateGeneratorModule[] = [
  L1_MEA_01_MODULE,
  L1_MEA_02_MODULE,
  L1_MEA_03_MODULE,
] as const;
