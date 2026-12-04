/**
 * Axis 08 (COM — Combinatorics, Coin Puzzles & Creative Problem Solving)
 * 3 distinct Kangaroo-grade Level 1 generators: L1-COM-01, L1-COM-02, L1-COM-03
 */

import type { TemplateGeneratorModule } from "../types";
import { createDeterministicRng } from "../prng";
import { AR_NOUNS, arCount } from "../arabic-grammar";
import { buildFiveNumericOptions } from "./num/shared";
import { assembleQuestion, makeCanonicalSolver } from "./axis-helpers";

/* ═══════════════════════════════════════════════════════════════════
   L1-COM-01: Outfits Combinations (T-Shirts × Hats)
   ═══════════════════════════════════════════════════════════════════ */
export const L1_COM_01_MODULE: TemplateGeneratorModule = {
  templateId: "L1-COM-01",
  axis: "COM",
  version: "1.0.0",
  supportedPoints: [3, 4, 5],
  scenarios: ["default"],
  generate({ seed, points, version = "1.0.0" }) {
    const rng = createDeterministicRng({
      seed,
      version,
      templateId: "L1-COM-01",
      scenarioId: "outfit-combos",
    });

    const shirtsCount = points === 3 ? 2 : rng.int(2, 3);
    const hatsCount = points === 3 ? rng.int(2, 3) : points === 4 ? rng.int(3, 4) : rng.int(4, 5);
    const totalCombos = shirtsCount * hatsCount;

    const palette = ["#F43F5E", "#3B82F6", "#10B981", "#F59E0B", "#8B5CF6"];

    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: totalCombos,
      pedagogicalDistractors: [
        shirtsCount + hatsCount, // Classic trap: adding instead of multiplying!
        totalCombos - 1,
        totalCombos + 2,
        totalCombos + 1,
      ],
      minAllowed: 2,
      maxAllowed: 24,
      formatAr: (n) => `${n} تشكيلات`,
      formatEn: (n) => `${n} outfits`,
    });

    return assembleQuestion({
      templateId: "L1-COM-01",
      scenarioId: "outfit-combos",
      axis: "COM",
      points,
      seed,
      version,
      promptAr: `لدى ليلى ${shirtsCount} قمصان مختلفة و${hatsCount} قبعات مختلفة. كم تشكيلة مختلفة (قميص واحد + قبعة واحدة) يمكن أن ترتدي؟`,
      promptEn: `Laila has ${shirtsCount} different shirts and ${hatsCount} different hats. How many different outfits (1 shirt + 1 hat) can she make?`,
      parameters: { shirtsCount, hatsCount },
      visual: {
        component: "ChoiceScene",
        rendererVersion: "1.0.0",
        ariaLabelAr: `${shirtsCount} قمصان ملونة و ${hatsCount} قبعات ملونة`,
        ariaLabelEn: `${shirtsCount} colorful shirts and ${hatsCount} colorful hats`,
        preserveLtrCoordinates: true,
        data: {
          groups: [
            {
              titleAr: `القمصان (${shirtsCount})`,
              titleEn: `Shirts (${shirtsCount})`,
              items: Array.from({ length: shirtsCount }, (_, i) => ({
                assetId: "tshirt",
                fill: palette[i % palette.length],
              })),
            },
            {
              titleAr: `القبعات (${hatsCount})`,
              titleEn: `Hats (${hatsCount})`,
              items: Array.from({ length: hatsCount }, (_, i) => ({
                assetId: "hat",
                fill: palette[(i + 2) % palette.length],
              })),
            },
          ],
        },
      },
      options,
      correctOptionId,
      explanation: {
        summaryAr: `لكل قميص ${hatsCount} قبعات ممكنة، إذن العدد الكلي = ${shirtsCount} × ${hatsCount} = ${totalCombos}.`,
        summaryEn: `Each shirt pairs with ${hatsCount} hats, giving ${shirtsCount} × ${hatsCount} = ${totalCombos} outfits.`,
        stepsAr: [
          `مع القميص الأول يمكن اختيار أي قبعة من القبعات الـ ${hatsCount}.`,
          `نكرر ذلك لكل قميص: ${shirtsCount} × ${hatsCount} = ${totalCombos} تشكيلات.`,
        ],
        stepsEn: [
          `The first shirt can be paired with all ${hatsCount} hats.`,
          `Multiply for all ${shirtsCount} shirts: ${shirtsCount} × ${hatsCount} = ${totalCombos} outfits.`,
        ],
        hintsAr: [
          `اختر قميصاً واحداً أولاً وعدّ كم قبعة تناسبه (${hatsCount}).`,
          "كرر العدد نفسه لكل قميص آخر.",
          "لا تجمع القمصان والقبعات — اضرب عددهما أو اجمع بالتكرار.",
        ],
        hintsEn: [
          `Pick one shirt and count how many hats match it (${hatsCount}).`,
          "Repeat for every shirt.",
          "Multiply the counts rather than adding them.",
        ],
      },
    });
  },
  solveIndependently: makeCanonicalSolver((params) => {
    return String((params.shirtsCount as number) * (params.hatsCount as number));
  }, "Outfit multiplication principle"),
};

/* ═══════════════════════════════════════════════════════════════════
   L1-COM-02: Smart Coin Payment (Fewest Coins from 1, 2, 5, 10)
   ═══════════════════════════════════════════════════════════════════ */
function minCoinsForPrice(price: number): number {
  let rem = price;
  let count = 0;
  for (const denom of [10, 5, 2, 1]) {
    count += Math.floor(rem / denom);
    rem %= denom;
  }
  return count;
}

export const L1_COM_02_MODULE: TemplateGeneratorModule = {
  templateId: "L1-COM-02",
  axis: "COM",
  version: "1.0.0",
  supportedPoints: [3, 4, 5],
  scenarios: ["default"],
  generate({ seed, points, version = "1.0.0" }) {
    const rng = createDeterministicRng({
      seed,
      version,
      templateId: "L1-COM-02",
      scenarioId: "fewest-coins",
    });

    const price =
      points === 3
        ? rng.pick([7, 8, 9, 12])
        : points === 4
          ? rng.pick([13, 14, 16, 17, 18])
          : rng.pick([19, 23, 24, 27, 28]);

    const answer = minCoinsForPrice(price);

    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: answer,
      pedagogicalDistractors: [answer - 1, answer + 1, answer + 2, answer + 3],
      minAllowed: 1,
      maxAllowed: 12,
      formatAr: (n) => arCount(n, AR_NOUNS.piece),
      formatEn: (n) => (n === 1 ? "1 coin" : `${n} coins`),
    });

    return assembleQuestion({
      templateId: "L1-COM-02",
      scenarioId: "fewest-coins",
      axis: "COM",
      points,
      seed,
      version,
      promptAr: `ثمن لعبة الروبوت ${arCount(price, AR_NOUNS.riyal)}. لدينا قطع نقدية من فئات (1، 2، 5، 10). ما أقلّ عددٍ من القطع النقدية يلزم لدفع المبلغ بالضبط؟`,
      promptEn: `A toy robot costs ${price} coins. We have coins of value 1, 2, 5, and 10. What is the FEWEST number of coins needed to pay the exact price?`,
      parameters: { price },
      visual: {
        component: "ChoiceScene",
        rendererVersion: "1.0.0",
        ariaLabelAr: `لعبة روبوت بسعر ${price} وفئات نقدية 1 و 2 و 5 و 10`,
        ariaLabelEn: `Toy robot priced at ${price} with 1, 2, 5, and 10 coins`,
        preserveLtrCoordinates: true,
        data: {
          groups: [
            {
              titleAr: `السعر: ${price}`,
              titleEn: `Price: ${price}`,
              items: [{ assetId: "robot", labelAr: `${price}`, labelEn: `${price}` }],
            },
            {
              titleAr: "الفئات المتاحة",
              titleEn: "Available Coins",
              items: [10, 5, 2, 1].map((v) => ({
                assetId: "coin",
                labelAr: `${v}`,
                labelEn: `${v}`,
              })),
            },
          ],
        },
      },
      options,
      correctOptionId,
      explanation: {
        summaryAr: `باستخدام أكبر الفئات أولاً نحتاج إلى ${arCount(answer, AR_NOUNS.coin, "acc")} فقط لدفع ${price}.`,
        summaryEn: `Picking the largest coin values first needs only ${answer} coins to make ${price}.`,
        stepsAr: [
          `نبدأ بأكبر قطعة لا تتجاوز ${price} (فئة 10 ثم 5 ثم 2 ثم 1).`,
          `نصل إلى المبلغ بالضبط باستخدام ${arCount(answer, AR_NOUNS.piece, "acc")} فقط.`,
        ],
        stepsEn: [
          `Repeatedly choose the largest coin that fits into ${price} (10, 5, 2, 1).`,
          `This uses the minimum of ${answer} coins.`,
        ],
        hintsAr: [
          "لتقليل عدد القطع، استخدم أكبر فئة ممكنة أولاً (10 ثم 5 ثم 2).",
          `كم قطعة من فئة 10 تدخل في ${price}؟`,
          "أكمل الباقي بأكبر القطع المتاحة.",
        ],
        hintsEn: [
          "To use fewer coins, pick the biggest coin values first (10, then 5, then 2).",
          `How many 10-coins fit inside ${price}?`,
          "Fill the remainder with the next largest coins.",
        ],
      },
    });
  },
  solveIndependently: makeCanonicalSolver((params) => {
    return String(minCoinsForPrice(params.price as number));
  }, "Optimal coin count"),
};

/* ═══════════════════════════════════════════════════════════════════
   L1-COM-03: Friends Handshakes & Pigeonhole Pair Guarantee
   ═══════════════════════════════════════════════════════════════════ */
export const L1_COM_03_MODULE: TemplateGeneratorModule = {
  templateId: "L1-COM-03",
  axis: "COM",
  version: "1.0.0",
  supportedPoints: [3, 4, 5],
  scenarios: ["default"],
  generate({ seed, points, version = "1.0.0" }) {
    const rng = createDeterministicRng({
      seed,
      version,
      templateId: "L1-COM-03",
      scenarioId: "handshakes-graph",
    });

    const friendsCount = points === 3 ? 3 : points === 4 ? 4 : 5;
    const handshakes = (friendsCount * (friendsCount - 1)) / 2;

    const namesAr = ["علي", "سارة", "عمر", "لينا", "زيد"];
    const namesEn = ["Ali", "Sara", "Omar", "Lina", "Zaid"];
    const fills = ["#F43F5E", "#3B82F6", "#10B981", "#F59E0B", "#8B5CF6"];

    // Place friends around a circle so every handshake edge is cleanly visible or suggested
    const cx = 190;
    const cy = 94;
    const radius = 64;
    const nodes = Array.from({ length: friendsCount }, (_, i) => {
      const ang = (i * 2 * Math.PI) / friendsCount - Math.PI / 2;
      return {
        id: `F${i}`,
        x: Math.round(cx + Math.cos(ang) * radius),
        y: Math.round(cy + Math.sin(ang) * radius),
        labelAr: namesAr[i],
        labelEn: namesEn[i],
        fill: fills[i],
      };
    });

    // Show edges for easy/medium (3 or 4 friends) or show partial cue for 5 friends
    const edges: { from: string; to: string }[] = [];
    for (let i = 0; i < friendsCount; i++) {
      for (let j = i + 1; j < friendsCount; j++) {
        if (points === 5 && i > 0) continue; // On 5-pt boss question, show only first friend's 4 lines as a hint!
        edges.push({ from: `F${i}`, to: `F${j}` });
      }
    }

    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: handshakes,
      pedagogicalDistractors: [
        friendsCount,
        friendsCount * 2,
        handshakes - 1,
        handshakes + 2,
      ],
      minAllowed: 2,
      maxAllowed: 20,
      formatAr: (n) => `${n} مصافحات`,
      formatEn: (n) => `${n} handshakes`,
    });

    return assembleQuestion({
      templateId: "L1-COM-03",
      scenarioId: "handshakes-graph",
      axis: "COM",
      points,
      seed,
      version,
      promptAr: `التقى ${friendsCount} أصدقاء في الحديقة، وصافح كل صديق جميع أصدقائه الآخرين مرة واحدة فقط. كم مصافحة حدثت في المجموع؟`,
      promptEn: `${friendsCount} friends met at the park, and every friend shook hands with every other friend exactly once. How many handshakes happened in total?`,
      parameters: { friendsCount },
      visual: {
        component: "GraphScene",
        rendererVersion: "1.0.0",
        ariaLabelAr: `${friendsCount} أصدقاء في دائرة يتصافحون`,
        ariaLabelEn: `${friendsCount} friends arranged in a circle shaking hands`,
        preserveLtrCoordinates: true,
        data: {
          captionAr: "كل خط يمثل مصافحة واحدة بين صديقين",
          captionEn: "Each line stands for 1 handshake between two friends",
          nodes,
          edges,
        },
      },
      options,
      correctOptionId,
      explanation: {
        summaryAr: `نعدّ المصافحات دون تكرار: ${Array.from({ length: friendsCount - 1 }, (_, i) => friendsCount - 1 - i).join(" + ")} = ${handshakes} مصافحات.`,
        summaryEn: `Count without double-counting: ${Array.from({ length: friendsCount - 1 }, (_, i) => friendsCount - 1 - i).join(" + ")} = ${handshakes} handshakes.`,
        stepsAr: [
          `الصديق الأول يصافح ${friendsCount - 1} أصدقاء.`,
          `الصديق الثاني يصافح ${friendsCount - 2} جدد، وهكذا حتى آخر صديق.`,
          `المجموع = ${handshakes} مصافحات.`,
        ],
        stepsEn: [
          `Friend 1 shakes ${friendsCount - 1} hands.`,
          `Friend 2 shakes ${friendsCount - 2} new hands, and so on.`,
          `Total = ${handshakes} handshakes.`,
        ],
        hintsAr: [
          "تذكّر أن مصافحة علي مع سارة هي نفسها مصافحة سارة مع علي (نعدّها مرة واحدة).",
          `ابدأ بالصديق الأول: كم شخصاً يصافح؟ (${friendsCount - 1}).`,
          "اجمع تنازلياً حتى تصل إلى 1.",
        ],
        hintsEn: [
          "Ali shaking Sara's hand is the same handshake as Sara with Ali — count once!",
          `Start with friend 1: they shake ${friendsCount - 1} hands.`,
          "Add downward to 1.",
        ],
      },
    });
  },
  solveIndependently: makeCanonicalSolver((params) => {
    const n = params.friendsCount as number;
    return String((n * (n - 1)) / 2);
  }, "Complete graph K_n edge count"),
};

export const COM_GENERATOR_MODULES: readonly TemplateGeneratorModule[] = [
  L1_COM_01_MODULE,
  L1_COM_02_MODULE,
  L1_COM_03_MODULE,
] as const;
