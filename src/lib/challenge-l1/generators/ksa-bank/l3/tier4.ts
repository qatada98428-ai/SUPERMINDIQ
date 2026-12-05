/**
 * SUPER MIND CHALLENGE — Level 3 (Benjamin — Grades 5 & 6 / الخامس والسادس الابتدائي)
 * Official Kangaroo KSA (2020–2025) Bank — Tier 4 (Medium / 4 Points)
 * 15 Distinct Templates: KSA-L3-T4-01 .. KSA-L3-T4-15
 * Each template preserves authentic Kangaroo KSA Arabic wording with >= 5 numeric variants
 * PLUS >= 5 parallel-idea variants (>= 10 genuinely distinct verified questions per template).
 */

import type { TemplateGeneratorModule } from "../../../types";
import {
  buildFiveChoiceOptions,
  buildFiveNumericOptions,
  makeKangarooTemplate,
} from "../../upper-factory";
import { AR_NOUNS, arCount } from "../../../arabic-grammar";

// Braille black dot counts for digits 0..9 (Official Kangaroo KSA 2024 Q16)
const BRAILLE_DOTS: readonly number[] = [3, 1, 2, 2, 3, 2, 3, 4, 3, 2];

function countTwoDigitWithDotSum(dotCosts: readonly number[], targetDots: number): number {
  let count = 0;
  for (let tens = 1; tens <= 9; tens++) {
    for (let ones = 0; ones <= 9; ones++) {
      if (dotCosts[tens] + dotCosts[ones] === targetDots) {
        count++;
      }
    }
  }
  return count;
}

// Source: Kangaroo KSA 2024 Benjamin Q11
const KSA_L3_T4_01 = makeKangarooTemplate({
  templateId: "KSA-L3-T4-01",
  axis: "MEA",
  points: 4,
  build(rng) {
    const mode = rng.pick(["official", "parallel"] as const);
    if (mode === "official") {
      const area = rng.pick([12, 16, 18, 20, 24, 28, 32]); // 18 is official 2024 Q11 => 27
      const ans = (3 * area) / 2;
      const { options, correctOptionId } = buildFiveNumericOptions({
        rng,
        correct: ans,
        pedagogicalDistractors: [2 * area, area + 6, ans - 3, ans + 3, ans + 5],
        minAllowed: 12,
        maxAllowed: 70,
      });
      return {
        scenarioId: "official_overlap_3squares",
        promptAr: `مستطيلان متطابقان مساحة كلّ منهما ${area}، تداخلا ليشكّلا مستطيلاً كبيراً يمكن تقسيمه إلى ثلاثة مربعات متطابقة تماماً. ما مساحة المستطيل الجديد؟`,
        promptEn: `Two identical rectangles, each with an area of ${area}, overlap to form a new rectangle that can be divided into three identical squares. What is the area of the new rectangle?`,
        visual: {
          component: "GeometryDiagram",
          rendererVersion: "1.0.0",
          ariaLabelAr: `مستطيلان متطابقان مساحة كل منهما ${area} يتداخلان لتكوين ثلاثة مربعات متطابقة`,
          preserveLtrCoordinates: true,
          data: {
            variant: "shaded-grid",
            labels: ["3 squares", `Area each = ${area}`],
            captionAr: `كل مستطيل يغطي مربعين متجاورين، ومنطقة التداخل مربع واحد`,
            captionEn: `Each rectangle covers 2 squares; the overlap is 1 square`,
          },
        },
        options,
        correctOptionId,
        parameters: { mode, area },
        summaryAr: `كل مستطيل يتكوّن من مربعين متطابقين، فمساحة المربع الواحد = ${area} ÷ 2 = ${area / 2}، ومساحة المربعات الثلاثة = 3 × ${area / 2} = ${ans}.`,
        summaryEn: `Each rectangle equals 2 squares, so 1 square = ${area / 2}, and 3 squares = ${ans}.`,
        stepsAr: [
          `مجموع مساحتَي المستطيلين قبل التداخل = 2 × ${area} = ${2 * area}.`,
          `عند تداخلهما لتكوين 3 مربعات متطابقة، يغطي كل مستطيل مربعين ويتداخلان في مربع واحد مساحته ${area} ÷ 2 = ${area / 2}.`,
          `مساحة المستطيل الجديد = 3 × ${area / 2} = ${ans}.`,
        ],
        stepsEn: [
          `Each rectangle spans 2 squares, so 1 square has area ${area} ÷ 2 = ${area / 2}.`,
          `The new rectangle has 3 squares → area = 3 × ${area / 2} = ${ans}.`,
        ],
        hintsAr: [
          `قَسِّم المستطيل الجديد إلى 3 مربعات متساوية.`,
          `كل مستطيل أصلي يغطي مربعين من هذه المربعات الثلاثة.`,
          `أوجد مساحة المربع الواحد ثم اضربها في 3.`,
        ],
        hintsEn: [
          `Split the combined rectangle into 3 congruent squares.`,
          `Each original rectangle covers 2 of those squares.`,
          `Find the area of 1 square and multiply by 3.`,
        ],
      };
    }

    const area = rng.pick([15, 18, 24, 27, 30, 36]); // divisible by 3 -> overlap is 1/3 => 5 squares
    const sqArea = area / 3;
    const ans = 5 * sqArea;
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [2 * area, 4 * sqArea, ans + sqArea, ans - 2, ans + 3],
      minAllowed: 15,
      maxAllowed: 80,
    });
    return {
      scenarioId: "parallel_overlap_5squares",
      promptAr: `مستطيلان متطابقان مساحة كلّ منهما ${area}، تداخلا بمقدار ثلث مستطيل ليشكّلا مستطيلاً طويلاً ينقسم إلى خمسة مربعات متطابقة. ما مساحة المستطيل الجديد؟`,
      promptEn: `Two identical rectangles, each of area ${area}, overlap by one-third of a rectangle to form a long rectangle divisible into five identical squares. What is the area of the new rectangle?`,
      visual: {
        component: "GeometryDiagram",
        rendererVersion: "1.0.0",
        ariaLabelAr: `مستطيلان مساحة كل منهما ${area} يتداخلان في مربع واحد لتكوين خمسة مربعات`,
        preserveLtrCoordinates: true,
        data: {
          variant: "shaded-grid",
          labels: ["5 squares", `Area each = ${area}`],
          captionAr: `كل مستطيل يساوي 3 مربعات، ومنطقة التداخل مربع واحد`,
          captionEn: `Each rectangle = 3 squares; overlap = 1 square`,
        },
      },
      options,
      correctOptionId,
      parameters: { mode, area },
      summaryAr: `كل مستطيل يساوي 3 مربعات، فمساحة المربع الواحد = ${area} ÷ 3 = ${sqArea}، ومساحة 5 مربعات = 5 × ${sqArea} = ${ans}.`,
      summaryEn: `Each rectangle = 3 squares, so 1 square = ${sqArea}, and 5 squares = ${ans}.`,
      stepsAr: [
        `مساحة المربع الواحد = ${area} ÷ 3 = ${sqArea}.`,
        `المستطيل الناتج يتألف من 5 مربعات متطابقة، فتكون مساحته 5 × ${sqArea} = ${ans}.`,
      ],
      stepsEn: [
        `Area of 1 square = ${area} ÷ 3 = ${sqArea}.`,
        `Combined area = 5 × ${sqArea} = ${ans}.`,
      ],
      hintsAr: [
        `اقسم مساحة المستطيل الواحد على 3 لمعرفة مساحة المربع الواحد.`,
        `كم مربعاً يوجد في المستطيل الجديد؟ (5 مربعات).`,
        `اضرب مساحة المربع الواحد في 5.`,
      ],
      hintsEn: [
        `Divide ${area} by 3 to get the area of 1 square.`,
        `Multiply that square area by 5.`,
        `Alternatively compute 2 × ${area} − ${sqArea}.`,
      ],
    };
  },
  solve(p) {
    const area = Number(p.area);
    return p.mode === "official" ? String((3 * area) / 2) : String((5 * area) / 3);
  },
});

// Source: Kangaroo KSA 2024 Benjamin Q13
const KSA_L3_T4_02 = makeKangarooTemplate({
  templateId: "KSA-L3-T4-02",
  axis: "MEA",
  points: 4,
  build(rng) {
    const mode = rng.pick(["official", "parallel"] as const);
    if (mode === "official") {
      const cfg = rng.pick([
        { k: 5, L: 9, W: 4, a: 2, b: 3 },  // official 2024 Q13: width 45, height 30 => area 36!
        { k: 5, L: 8, W: 3, a: 2, b: 3 },  // width 40, height 25 => area 24
        { k: 4, L: 10, W: 4, a: 2, b: 3 }, // width 40, height 32 => area 40
        { k: 6, L: 7, W: 3, a: 2, b: 4 },  // width 42, height 26 => area 21
        { k: 5, L: 11, W: 4, a: 2, b: 3 }, // width 55, height 34 => area 44
        { k: 4, L: 12, W: 5, a: 2, b: 3 }, // width 48, height 39 => area 60
      ]);
      const totalW = cfg.k * cfg.L;
      const totalH = cfg.a * cfg.L + cfg.b * cfg.W;
      const ans = cfg.L * cfg.W;
      const { options, correctOptionId } = buildFiveNumericOptions({
        rng,
        correct: ans,
        pedagogicalDistractors: [ans - 6, ans - 3, ans + 3, ans + 6, cfg.L * cfg.L],
        minAllowed: 12,
        maxAllowed: 90,
        formatAr: (n) => `${n} سم²`,
        formatEn: (n) => `${n} cm²`,
      });
      return {
        scenarioId: "official_brick_pyramid_2024q13",
        promptAr: `رسمت نورة نموذجاً من مستطيلات متطابقة تماماً بحيث يتكوّن عرضه الكلي (${totalW} سم) من ${cfg.k} مستطيلات موضوعة أفقياً بالطول جنباً إلى جنب، ويتكوّن ارتفاعه الكلي (${totalH} سم) من طول ${arCount(cfg.a, { oneNom: "مستطيل", twoNom: "مستطيلين", twoAcc: "مستطيلين", few: "مستطيلات", manyAcc: "مستطيلاً" }, "acc")} بالإضافة إلى عرض ${cfg.b} مستطيلات. ما مساحة المستطيل الواحد بالسنتيمتر المربع؟`,
        promptEn: `Nora builds a figure from identical rectangles. Its total width (${totalW} cm) equals ${cfg.k} rectangle lengths, and its total height (${totalH} cm) equals ${cfg.a} lengths plus ${cfg.b} widths. What is the area of one rectangle in cm²?`,
        visual: {
          component: "FloorTilePattern",
          rendererVersion: "1.0.0",
          ariaLabelAr: `نموذج مستطيلات متطابقة عرضه ${totalW} سم وارتفاعه ${totalH} سم`,
          preserveLtrCoordinates: true,
          data: {
            rectLabel: `${cfg.k}L = ${totalW} cm`,
            squareLabel: `${cfg.a}L + ${cfg.b}W = ${totalH} cm`,
            captionAr: "أوجد طول المستطيل وعرضه ثم احسب مساحته",
            captionEn: "Find rectangle length L and width W, then L × W",
          },
        },
        options,
        correctOptionId,
        parameters: { mode, k: cfg.k, a: cfg.a, b: cfg.b, totalW, totalH },
        summaryAr: `طول المستطيل = ${totalW} ÷ ${cfg.k} = ${cfg.L} سم، وعرضه = (${totalH} − ${cfg.a * cfg.L}) ÷ ${cfg.b} = ${cfg.W} سم، فتكون المساحة = ${cfg.L} × ${cfg.W} = ${ans} سم².`,
        summaryEn: `L = ${totalW}/${cfg.k} = ${cfg.L} cm, W = (${totalH} - ${cfg.a * cfg.L})/${cfg.b} = ${cfg.W} cm, Area = ${ans} cm².`,
        stepsAr: [
          `طول المستطيل الواحد L = ${totalW} ÷ ${cfg.k} = ${cfg.L} سم.`,
          `ارتفاع ${cfg.a} أطوال = ${cfg.a} × ${cfg.L} = ${cfg.a * cfg.L} سم، فيتبقى للعرض ${totalH} − ${cfg.a * cfg.L} = ${cfg.b * cfg.W} سم.`,
          `عرض المستطيل الواحد W = ${cfg.b * cfg.W} ÷ ${cfg.b} = ${cfg.W} سم.`,
          `مساحة المستطيل الواحد = ${cfg.L} × ${cfg.W} = ${ans} سم².`,
        ],
        stepsEn: [
          `Length L = ${totalW} ÷ ${cfg.k} = ${cfg.L} cm.`,
          `Remaining height for ${cfg.b} widths = ${totalH} - ${cfg.a * cfg.L} = ${cfg.b * cfg.W} cm → W = ${cfg.W} cm.`,
          `Area = ${cfg.L} × ${cfg.W} = ${ans} cm².`,
        ],
        hintsAr: [
          `ابدأ بإيجاد طول المستطيل الواحد بقسمة ${totalW} على ${cfg.k}.`,
          `اطرح ${cfg.a} × الطول من الارتفاع الكلي ${totalH}.`,
          `اقسم الباقي على ${cfg.b} لتجد العرض، ثم اضرب الطول × العرض.`,
        ],
        hintsEn: [
          `First divide ${totalW} by ${cfg.k} to find length L.`,
          `Subtract ${cfg.a}L from the total height ${totalH}.`,
          `Divide by ${cfg.b} to find width W, then multiply L × W.`,
        ],
      };
    }

    // Parallel: FloorTilePattern interlocking L = W + 2s => find square tile area s^2
    const cfg = rng.pick([
      { L: 23, W: 11 }, // s = 6, area = 36
      { L: 25, W: 11 }, // s = 7, area = 49
      { L: 19, W: 9 },  // s = 5, area = 25
      { L: 28, W: 12 }, // s = 8, area = 64
      { L: 21, W: 13 }, // s = 4, area = 16
      { L: 30, W: 12 }, // s = 9, area = 81
    ]);
    const s = (cfg.L - cfg.W) / 2;
    const ans = s * s;
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [s * 4, (cfg.L - cfg.W) * (cfg.L - cfg.W), ans + 9, ans - 7, s * cfg.W],
      minAllowed: 9,
      maxAllowed: 150,
      formatAr: (n) => `${n} سم²`,
      formatEn: (n) => `${n} cm²`,
    });
    return {
      scenarioId: "parallel_floor_tile_square",
      promptAr: `بُلّطت أرضية بنمط متشابك من بلاطات مستطيلة متطابقة أبعاد كلّ منها ${cfg.L} سم × ${cfg.W} سم ومربعات صغيرة متطابقة كما في الشكل، بحيث يساوي طول المستطيل عرضَ مستطيل واحد مضافاً إليه ضلعا مربعين صغيرين. ما مساحة المربع الصغير الواحد؟`,
      promptEn: `A floor is tiled with identical ${cfg.L} cm × ${cfg.W} cm rectangles and small squares as shown, where each rectangle's length equals one rectangle width plus two small square sides. What is the area of one small square?`,
      visual: {
        component: "FloorTilePattern",
        rendererVersion: "1.0.0",
        ariaLabelAr: `نمط تبليط من مستطيلات ${cfg.L} في ${cfg.W} ومربعات صغيرة`,
        preserveLtrCoordinates: true,
        data: {
          rectLabel: `${cfg.L} × ${cfg.W}`,
          squareLabel: "? × ?",
          captionAr: "أوجد مساحة البلاطة المربعة الصغيرة",
          captionEn: "Find the area of one small square tile",
        },
      },
      options,
      correctOptionId,
      parameters: { mode, L: cfg.L, W: cfg.W },
      summaryAr: `ضلعا مربعين صغيرين = ${cfg.L} − ${cfg.W} = ${cfg.L - cfg.W} سم، فضلع المربع الصغير = ${s} سم، ومساحته = ${s} × ${s} = ${ans} سم².`,
      summaryEn: `Two square sides = ${cfg.L} - ${cfg.W} = ${2 * s} cm, so side = ${s} cm and area = ${ans} cm².`,
      stepsAr: [
        `من الشكل: طول المستطيل = عرض المستطيل + 2 × ضلع المربع.`,
        `إذن ضلع المربع الصغير = (${cfg.L} − ${cfg.W}) ÷ 2 = ${s} سم.`,
        `مساحة المربع الصغير = ${s} × ${s} = ${ans} سم².`,
      ],
      stepsEn: [
        `From the tiling: L = W + 2s.`,
        `Side s = (${cfg.L} - ${cfg.W}) ÷ 2 = ${s} cm.`,
        `Area = ${s}² = ${ans} cm².`,
      ],
      hintsAr: [
        `قارن طول البلاطة الأفقية بالبلاطات الملاصقة لها أسفلها.`,
        `اطرح العرض (${cfg.W}) من الطول (${cfg.L}) ثم اقسم على 2.`,
        `اضرب طول ضلع المربع الصغير في نفسه.`,
      ],
      hintsEn: [
        `Match the bottom edge of a horizontal rectangle with the vertical rectangle and two squares below it.`,
        `Compute s = (${cfg.L} - ${cfg.W}) / 2.`,
        `Square s to get the area.`,
      ],
    };
  },
  solve(p) {
    if (p.mode === "official") {
      const L = Number(p.totalW) / Number(p.k);
      const W = (Number(p.totalH) - Number(p.a) * L) / Number(p.b);
      return String(L * W);
    }
    const s = (Number(p.L) - Number(p.W)) / 2;
    return String(s * s);
  },
});

// Source: Kangaroo KSA 2024 Benjamin Q14
const KSA_L3_T4_03 = makeKangarooTemplate({
  templateId: "KSA-L3-T4-03",
  axis: "LOG",
  points: 4,
  build(rng) {
    const mode = rng.pick(["official", "parallel"] as const);
    if (mode === "official") {
      const cfg = rng.pick([
        { circles: 16, low: 5 },  // official 2024 Q14: 5 and 13 => 9 distinct numbers!
        { circles: 14, low: 4 },  // 4 and 11 => 8 distinct numbers
        { circles: 18, low: 3 },  // 3 and 12 => 10 distinct numbers
        { circles: 12, low: 6 },  // 6 and 12 => 7 distinct numbers
        { circles: 20, low: 2 },  // 2 and 12 => 11 distinct numbers
        { circles: 16, low: 9 },  // 9 and 17 => 9 distinct numbers
      ]);
      const half = cfg.circles / 2;
      const high = cfg.low + half;
      const ans = half + 1;
      const { options, correctOptionId } = buildFiveNumericOptions({
        rng,
        correct: ans,
        pedagogicalDistractors: [ans + 1, high, cfg.circles, cfg.circles - 2, ans - 1],
        minAllowed: 5,
        maxAllowed: 25,
      });
      return {
        scenarioId: "official_ring_diff1_2024q14",
        promptAr: `تحتوي كلّ دائرة من ${cfg.circles} دائرة مرتّبة على محيط حلقة على عدد صحيح، بحيث يكون الفرق بين أيّ عددين في دائرتين متجاورتين يساوي 1. إذا احتوت إحدى الدوائر على العدد ${cfg.low} واحتوت دائرة أخرى على العدد ${high}، فكم عدداً مختلفاً كُتب في الدوائر الـ ${cfg.circles}؟`,
        promptEn: `Each of ${cfg.circles} circles arranged in a ring contains an integer such that neighbouring circles differ by 1. One circle contains ${cfg.low} and another contains ${high}. How many different numbers are written in the ${cfg.circles} circles?`,
        visual: {
          component: "CirclePass",
          rendererVersion: "1.0.0",
          ariaLabelAr: `حلقة من ${cfg.circles} دائرة فيها العددان ${cfg.low} و${high}`,
          preserveLtrCoordinates: true,
          data: {
            count: Math.min(12, cfg.circles),
            step: Math.min(12, cfg.circles) / 2,
            startPlayer: 1,
            captionAr: `${cfg.circles} دائرة في حلقة — الفرق بين المتجاورين = 1 (تتضمن ${cfg.low} و${high})`,
            captionEn: `${cfg.circles}-circle ring — adjacent diff = 1 (contains ${cfg.low} and ${high})`,
          },
        },
        options,
        correctOptionId,
        parameters: { mode, circles: cfg.circles, low: cfg.low, high },
        summaryAr: `المسافة القصوى على حلقة من ${cfg.circles} دائرة هي ${half} خطوات، والفرق ${high} − ${cfg.low} = ${half} يفرض تدرج الأعداد من ${cfg.low} إلى ${high} في الجهتين؛ فيكون عدد الأعداد المختلفة ${ans}.`,
        summaryEn: `The max step distance around ${cfg.circles} circles is ${half}, matching ${high} - ${cfg.low} = ${half}. Both arcs must list ${cfg.low}..${high}, giving ${ans} distinct numbers.`,
        stepsAr: [
          `أكبر مسافة ممكنة بين دائرتين في حلقة من ${cfg.circles} دائرة هي ${cfg.circles} ÷ 2 = ${half} خطوات (قطرياً).`,
          `لأن الفرق بين ${cfg.low} و${high} يساوي ${half} والفرق بين المتجاورتين 1، فلا بد أن تكونا متقابلتين قطرياً.`,
          `تتدرّج الأعداد على الجانبين بالضبط من ${cfg.low} إلى ${high}، وعددها ${high} − ${cfg.low} + 1 = ${ans} أعداد مختلفة.`,
        ],
        stepsEn: [
          `Max graph distance on a ${cfg.circles}-cycle is ${half}, which equals ${high} - ${cfg.low}.`,
          `Thus ${cfg.low} and ${high} must be diametrically opposite, forcing every step to increase by 1.`,
          `The distinct numbers are ${cfg.low}..${high}, totalling ${ans}.`,
        ],
        hintsAr: [
          `كم خطوة تفصل بين دائرة والدائرة المقابلة لها تماماً؟ (${half} خطوات).`,
          `قارن هذا العدد بالفرق ${high} − ${cfg.low}.`,
          `كل الأعداد الصحيحة من ${cfg.low} إلى ${high} شاملةً الطرفين ستظهر.`,
        ],
        hintsEn: [
          `How many steps apart are opposite circles in a ${cfg.circles}-ring? (${half}).`,
          `Compare that with ${high} - ${cfg.low}.`,
          `Count integers from ${cfg.low} to ${high} inclusive.`,
        ],
      };
    }

    const cfg = rng.pick([
      { circles: 12, low: 4, step: 2 }, // high = 4 + 6*2 = 16
      { circles: 14, low: 5, step: 2 }, // high = 5 + 7*2 = 19
      { circles: 16, low: 3, step: 2 }, // high = 3 + 8*2 = 19
      { circles: 10, low: 4, step: 3 }, // high = 4 + 5*3 = 19
      { circles: 12, low: 2, step: 3 }, // high = 2 + 6*3 = 20
      { circles: 14, low: 3, step: 3 }, // high = 3 + 7*3 = 24
    ]);
    const half = cfg.circles / 2;
    const ans = cfg.low + half * cfg.step;
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [ans - cfg.step, ans + cfg.step, cfg.low + cfg.circles * cfg.step, ans + 1, ans - 1],
      minAllowed: 10,
      maxAllowed: 60,
    });
    return {
      scenarioId: "parallel_ring_max_value",
      promptAr: `كُتب عدد في كل دائرة من ${cfg.circles} دائرة تشكّل حلقة مغلقة، بحيث لا يتجاوز الفرق بين أيّ عددين متجاورين المقدار ${cfg.step}. إذا احتوت إحدى الدوائر على العدد ${cfg.low}، فما أكبر عدد ممكن يمكن كتابته في أيّ دائرة أخرى من الحلقة؟`,
      promptEn: `Numbers are written in ${cfg.circles} circles forming a closed ring so that neighbouring circles differ by at most ${cfg.step}. If one circle contains ${cfg.low}, what is the largest possible number in any other circle?`,
      visual: {
        component: "CirclePass",
        rendererVersion: "1.0.0",
        ariaLabelAr: `حلقة من ${cfg.circles} دائرة تبدأ من ${cfg.low} بفرق أقصى ${cfg.step}`,
        preserveLtrCoordinates: true,
        data: {
          count: Math.min(12, cfg.circles),
          step: 1,
          startPlayer: 1,
          captionAr: `${cfg.circles} دائرة — البداية ${cfg.low}، أقصى فرق بين متجاورين = ${cfg.step}`,
          captionEn: `${cfg.circles} circles — start ${cfg.low}, max step = ${cfg.step}`,
        },
      },
      options,
      correctOptionId,
      parameters: { mode, circles: cfg.circles, low: cfg.low, step: cfg.step },
      summaryAr: `أبعد دائرة عن ${cfg.low} تقع على بُعد ${half} خطوات، ويمكن أن تزيد في كل خطوة بـ ${cfg.step}، فأكبر عدد ممكن هو ${cfg.low} + ${half} × ${cfg.step} = ${ans}.`,
      summaryEn: `The farthest circle is ${half} steps away, giving max value ${cfg.low} + ${half} × ${cfg.step} = ${ans}.`,
      stepsAr: [
        `أي دائرة في الحلقة لا تبعد عن الدائرة (${cfg.low}) بأكثر من ${cfg.circles} ÷ 2 = ${half} خطوات.`,
        `في كل خطوة يمكن زيادة العدد بمقدار ${cfg.step} كحدّ أقصى.`,
        `أكبر قيمة ممكنة = ${cfg.low} + ${half} × ${cfg.step} = ${ans}.`,
      ],
      stepsEn: [
        `Maximum shortest-path distance in a ${cfg.circles}-ring is ${half} steps.`,
        `Each step adds at most ${cfg.step} → max = ${cfg.low} + ${half} × ${cfg.step} = ${ans}.`,
      ],
      hintsAr: [
        `ما أبعد مسافة بالخطوات بين دائرتين على حلقة من ${cfg.circles} دائرة؟`,
        `أبعد دائرة هي المقابلة قطرياً (على بُعد ${half} خطوات من الجهتين).`,
        `احسب ${cfg.low} + ${half} × ${cfg.step}.`,
      ],
      hintsEn: [
        `Find the distance to the diametrically opposite circle (${half}).`,
        `Multiply ${half} by the max step ${cfg.step}.`,
        `Add ${cfg.low}.`,
      ],
    };
  },
  solve(p) {
    const circles = Number(p.circles);
    const half = circles / 2;
    if (p.mode === "official") {
      return String(half + 1);
    }
    return String(Number(p.low) + half * Number(p.step));
  },
});

// Source: Kangaroo KSA 2024 Benjamin Q15
const KSA_L3_T4_04 = makeKangarooTemplate({
  templateId: "KSA-L3-T4-04",
  axis: "MEA",
  points: 4,
  build(rng) {
    const mode = rng.pick(["official", "parallel"] as const);
    if (mode === "official") {
      const cfg = rng.pick([
        { s1: 9, shadedSmall: 4 },  // official 2024 Q15: big=18, 4/9 * 18 = 8!
        { s1: 18, shadedSmall: 4 }, // big=36, 4/9 * 36 = 16
        { s1: 9, shadedSmall: 5 },  // big=18, 5/9 * 18 = 10
        { s1: 27, shadedSmall: 4 }, // big=54, 4/9 * 54 = 24
        { s1: 18, shadedSmall: 5 }, // big=36, 5/9 * 36 = 20
        { s1: 27, shadedSmall: 2 }, // big=54, 2/9 * 54 = 12
      ]);
      const bigArea = 2 * cfg.s1;
      const ans = (bigArea / 9) * cfg.shadedSmall;
      const { options, correctOptionId } = buildFiveNumericOptions({
        rng,
        correct: ans,
        pedagogicalDistractors: [cfg.s1, ans + 2, ans - 2, ans + 4, (cfg.s1 / 9) * cfg.shadedSmall],
        minAllowed: 2,
        maxAllowed: 50,
      });
      return {
        scenarioId: "official_two_squares_2024q15",
        promptAr: `مربعان كبيران لهما المساحة نفسها. في المربع الأول رُبطت منتصفات الأضلاع المتجاورة فكانت مساحة الجزء المظلّل (نصف المربع) تساوي ${cfg.s1}. وفي المربع الثاني ظُلّلت ${cfg.shadedSmall} مربعات صغيرة طول ضلع كلّ منها يساوي ثلث طول ضلع المربع الكبير. ما مساحة الجزء المظلّل في المربع الثاني؟`,
        promptEn: `Two large squares have the same area. In the first square, joining midpoints of adjacent sides shades half the square with area ${cfg.s1}. In the second square, ${cfg.shadedSmall} smaller squares of side 1/3 of the large side are shaded. What is the shaded area in the second square?`,
        visual: {
          component: "PaintGrid",
          rendererVersion: "1.0.0",
          ariaLabelAr: `شبكة 3 في 3 تمثل تقسيم المربع الثاني إلى تسعة مربعات صغيرة`,
          preserveLtrCoordinates: true,
          data: {
            rows: 3,
            cols: 3,
            shadedCells: [[0, 0], [0, 2], [2, 0], [2, 2], [1, 1]].slice(0, cfg.shadedSmall),
            captionAr: `المربع الثاني مقسّم إلى 9 مربعات متطابقة (${cfg.shadedSmall} منها مظلّلة)`,
            captionEn: `Second square split into 9 equal squares (${cfg.shadedSmall} shaded)`,
          },
        },
        options,
        correctOptionId,
        parameters: { mode, s1: cfg.s1, shadedSmall: cfg.shadedSmall },
        summaryAr: `مساحة المربع الكبير = 2 × ${cfg.s1} = ${bigArea}، ومساحة المربع الصغير = ${bigArea} ÷ 9 = ${bigArea / 9}، فتكون مساحة ${cfg.shadedSmall} مربعات صغيرة = ${ans}.`,
        summaryEn: `Large square area = ${bigArea}; each 1/3-side square has area ${bigArea / 9}; ${cfg.shadedSmall} of them have area ${ans}.`,
        stepsAr: [
          `في المربع الأول يمثل الجزء المظلّل نصف المساحة، إذن مساحة المربع الكبير = 2 × ${cfg.s1} = ${bigArea}.`,
          `المربع الصغير الذي طول ضلعه ثلث الضلع الكبير يمثل تسع (1/9) المساحة: ${bigArea} ÷ 9 = ${bigArea / 9}.`,
          `مساحة ${cfg.shadedSmall} مربعات صغيرة = ${cfg.shadedSmall} × ${bigArea / 9} = ${ans}.`,
        ],
        stepsEn: [
          `Big square area = 2 × ${cfg.s1} = ${bigArea}.`,
          `Each small square has area ${bigArea} ÷ 9 = ${bigArea / 9}.`,
          `Total shaded in second square = ${cfg.shadedSmall} × ${bigArea / 9} = ${ans}.`,
        ],
        hintsAr: [
          `احسب أولاً مساحة المربع الكبير الكاملة (ضعف ${cfg.s1}).`,
          `كم مربعاً صغيراً بطول ضلع (1/3) يملأ المربع الكبير؟ (3 × 3 = 9 مربعات).`,
          `اقسم مساحة المربع الكبير على 9 ثم اضرب في ${cfg.shadedSmall}.`,
        ],
        hintsEn: [
          `First double ${cfg.s1} to find the area of the large square.`,
          `A 3×3 grid contains 9 small squares.`,
          `Divide the large area by 9 and multiply by ${cfg.shadedSmall}.`,
        ],
      };
    }

    const cfg = rng.pick([
      { s1: 16, shadedSmall: 5 }, // big=32, 16 small squares => each 2 => 10
      { s1: 24, shadedSmall: 6 }, // big=48, each 3 => 18
      { s1: 16, shadedSmall: 7 }, // big=32, each 2 => 14
      { s1: 32, shadedSmall: 5 }, // big=64, each 4 => 20
      { s1: 24, shadedSmall: 9 }, // big=48, each 3 => 27
      { s1: 32, shadedSmall: 7 }, // big=64, each 4 => 28
    ]);
    const bigArea = 2 * cfg.s1;
    const ans = (bigArea / 16) * cfg.shadedSmall;
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [ans - 4, ans - 2, ans + 2, ans + 4, cfg.s1],
      minAllowed: 4,
      maxAllowed: 60,
    });
    return {
      scenarioId: "parallel_two_squares_4x4",
      promptAr: `مربعان كبيران متساويان في المساحة. نِصف المربع الأول مظلّل ومساحته ${cfg.s1} سم². والمربع الثاني مقسّم إلى 16 مربعاً صغيراً متطابقاً (4×4) ظُلِّل منها ${cfg.shadedSmall} مربعات صغيرة. ما مساحة الجزء المظلّل في المربع الثاني؟`,
      promptEn: `Two identical large squares have the same area. Half of the first square is shaded with area ${cfg.s1} cm². The second square is divided into a 4×4 grid of 16 small squares, of which ${cfg.shadedSmall} are shaded. What is the shaded area in the second square?`,
      visual: {
        component: "PaintGrid",
        rendererVersion: "1.0.0",
        ariaLabelAr: `شبكة 4 في 4 مظلل منها ${cfg.shadedSmall} مربعات صغيرة`,
        preserveLtrCoordinates: true,
        data: {
          rows: 4,
          cols: 4,
          shadedCells: [[0, 0], [0, 3], [3, 0], [3, 3], [1, 1], [1, 2], [2, 1], [2, 2], [0, 1]].slice(0, cfg.shadedSmall),
          captionAr: `شبكة 4×4 (16 مربعاً صغيراً — ${cfg.shadedSmall} مظلّلة)`,
          captionEn: `4×4 grid (16 small squares — ${cfg.shadedSmall} shaded)`,
        },
      },
      options,
      correctOptionId,
      parameters: { mode, s1: cfg.s1, shadedSmall: cfg.shadedSmall },
      summaryAr: `مساحة المربع الكبير = ${bigArea} سم²، ومساحة المربع الصغير = ${bigArea / 16} سم²، إذن مساحة ${cfg.shadedSmall} مربعات = ${ans} سم².`,
      summaryEn: `Large area = ${bigArea}, small square = ${bigArea / 16}, shaded = ${ans}.`,
      stepsAr: [
        `مساحة المربع الكبير = 2 × ${cfg.s1} = ${bigArea} سم².`,
        `مساحة المربع الصغير الواحد = ${bigArea} ÷ 16 = ${bigArea / 16} سم².`,
        `المساحة المظلّلة = ${cfg.shadedSmall} × ${bigArea / 16} = ${ans} سم².`,
      ],
      stepsEn: [
        `Large square = 2 × ${cfg.s1} = ${bigArea} cm².`,
        `Each 4×4 cell = ${bigArea} ÷ 16 = ${bigArea / 16} cm².`,
        `Shaded area = ${cfg.shadedSmall} × ${bigArea / 16} = ${ans} cm².`,
      ],
      hintsAr: [
        `أوجد أولاً مساحة المربع الكبير الكاملة.`,
        `اقسمها على 16 لتعرف مساحة المربع الصغير الواحد.`,
        `اضرب الناتج في ${cfg.shadedSmall}.`,
      ],
      hintsEn: [
        `Double ${cfg.s1} to find the full square area.`,
        `Divide by 16 to find one small cell's area.`,
        `Multiply by ${cfg.shadedSmall}.`,
      ],
    };
  },
  solve(p) {
    const bigArea = 2 * Number(p.s1);
    const divisor = p.mode === "official" ? 9 : 16;
    return String((bigArea / divisor) * Number(p.shadedSmall));
  },
});

// Source: Kangaroo KSA 2024 Benjamin Q16
const KSA_L3_T4_05 = makeKangarooTemplate({
  templateId: "KSA-L3-T4-05",
  axis: "COM",
  points: 4,
  build(rng) {
    const mode = rng.pick(["official", "parallel"] as const);
    if (mode === "official") {
      // Official 2024 Q16 Braille dot counts: {1}:1, {2,3,5,9}:2, {0,4,6,8}:3, {7}:4
      const targetDots = rng.pick([3, 4, 5, 6, 7]); // 5 is official 2024 Q16 => 30!
      const ans = countTwoDigitWithDotSum(BRAILLE_DOTS, targetDots);
      const { options, correctOptionId } = buildFiveNumericOptions({
        rng,
        correct: ans,
        pedagogicalDistractors: [ans - 2, ans + 2, ans + 4, ans - 4, ans + 6],
        minAllowed: 1,
        maxAllowed: 50,
      });
      return {
        scenarioId: "official_braille_2024q16",
        promptAr: `في الكتابة بنظام برايل تُكتب الأرقام من 0 إلى 9 بنقاط سوداء كما يلي: نقطة واحدة للرقم {1}، ونقطتان للأرقام {2، 3، 5، 9}، وثلاث نقاط للأرقام {0، 4، 6، 8}، وأربع نقاط للرقم {7}. كم عدداً مختلفاً مكوّناً من منزلتين يُكتب بالضبط بـ ${arCount(targetDots, AR_NOUNS.dot, "acc")} سوداء؟`,
        promptEn: `In Braille, digits use black dots as follows: 1 dot for {1}, 2 dots for {2, 3, 5, 9}, 3 dots for {0, 4, 6, 8}, and 4 dots for {7}. How many different 2-digit numbers contain exactly ${targetDots} black dots?`,
        visual: {
          component: "FunctionTable",
          rendererVersion: "1.0.0",
          ariaLabelAr: "جدول عدد نقاط برايل لكل رقم من 0 إلى 9",
          preserveLtrCoordinates: true,
          data: {
            headers: ["عدد النقاط", "الأرقام"],
            rows: [
              ["1 نقطة", "1"],
              ["2 نقطتان", "2 , 3 , 5 , 9"],
              ["3 نقاط", "0 , 4 , 6 , 8"],
              ["4 نقاط", "7"],
            ],
            captionAr: `المطلوب: أعداد من منزلتين مجموع نقاطها = ${targetDots}`,
            captionEn: `Target: 2-digit numbers with total dots = ${targetDots}`,
          },
        },
        options,
        correctOptionId,
        parameters: { mode, dotCosts: Array.from(BRAILLE_DOTS), targetDots },
        summaryAr: `بفحص جميع أزواج (العشرات ≠ 0، الآحاد) التي مجموع نقاطها ${targetDots} نجد ${ans} عدداً مختلفاً.`,
        summaryEn: `Counting all valid (tens ≠ 0, ones) digit pairs summing to ${targetDots} dots gives ${ans}.`,
        stepsAr: [
          `تذكّر أن رقم العشرات في عدد من منزلتين لا يمكن أن يكون 0.`,
          `نحصي كل التركيبات الممكنة (نقاط العشرات + نقاط الآحاد = ${targetDots}).`,
          `بجمع عدد الإمكانات في كل حالة نحصل على ${ans} عدداً مختلفاً.`,
        ],
        stepsEn: [
          `Remember the tens digit cannot be 0 (so {4, 6, 8} has 3 choices for tens, while {0, 4, 6, 8} has 4 for ones).`,
          `Sum the products of counts across all valid dot-sum splits totaling ${targetDots}.`,
          `Total = ${ans} two-digit numbers.`,
        ],
        hintsAr: [
          `قسّم المسألة إلى حالات حسب (نقاط العشرات + نقاط الآحاد = ${targetDots}).`,
          `انتبه جيداً: الصفر (3 نقاط) مسموح في الآحاد وممنوع في العشرات!`,
          `اضرب عدد خيارات العشرات في عدد خيارات الآحاد لكل حالة ثم اجمع.`,
        ],
        hintsEn: [
          `Break into cases for (tens dots + ones dots = ${targetDots}).`,
          `Careful: digit 0 (3 dots) is allowed in the ones place, NOT the tens place!`,
          `Multiply choices per case and add them up.`,
        ],
      };
    }

    // Parallel: Custom bar-code dot table for digits 0..9
    const cfg = rng.pick([
      { costs: [2, 1, 1, 2, 2, 3, 3, 3, 4, 4], target: 4 },
      { costs: [2, 1, 1, 2, 2, 3, 3, 3, 4, 4], target: 5 },
      { costs: [1, 1, 2, 2, 2, 3, 3, 3, 4, 4], target: 5 },
      { costs: [1, 1, 2, 2, 2, 3, 3, 3, 4, 4], target: 4 },
      { costs: [3, 1, 1, 2, 2, 2, 3, 3, 4, 4], target: 5 },
      { costs: [3, 1, 1, 2, 2, 2, 3, 3, 4, 4], target: 6 },
    ]);
    const ans = countTwoDigitWithDotSum(cfg.costs, cfg.target);
    const groups = [1, 2, 3, 4].map((c) =>
      cfg.costs.map((v, d) => (v === c ? d : -1)).filter((d) => d >= 0)
    );
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [ans - 3, ans - 1, ans + 1, ans + 3, ans + 5],
      minAllowed: 2,
      maxAllowed: 60,
    });
    return {
      scenarioId: "parallel_dot_code_2digit",
      promptAr: `في شيفرة إلكترونية تُرمَّز الأرقام من 0 إلى 9 بمصابيح مضاءة وفق الجدول الموضح. كم عدداً مختلفاً من منزلتين يحتاج إظهاره إلى ${cfg.target} مصابيح مضاءة بالضبط؟`,
      promptEn: `In an electronic code, digits 0 to 9 light up lamps according to the table shown. How many different 2-digit numbers require exactly ${cfg.target} lit lamps?`,
      visual: {
        component: "FunctionTable",
        rendererVersion: "1.0.0",
        ariaLabelAr: "جدول عدد المصابيح لكل رقم من 0 إلى 9",
        preserveLtrCoordinates: true,
        data: {
          headers: ["المصابيح", "الأرقام"],
          rows: [
            ["1", groups[0].join(" , ")],
            ["2", groups[1].join(" , ")],
            ["3", groups[2].join(" , ")],
            ["4", groups[3].join(" , ")],
          ],
          captionAr: `كم عدداً من منزلتين بمجموع ${cfg.target} مصابيح؟`,
          captionEn: `How many 2-digit numbers with ${cfg.target} lit lamps?`,
        },
      },
      options,
      correctOptionId,
      parameters: { mode, dotCosts: cfg.costs, targetDots: cfg.target },
      summaryAr: `بحساب جميع أزواج (رقم العشرات غير الصفري، رقم الآحاد) بمجموع مصابيح ${cfg.target} نحصل على ${ans} عدداً.`,
      summaryEn: `Summing all valid 2-digit combinations totaling ${cfg.target} lamps yields ${ans}.`,
      stepsAr: [
        `نستبعد الصفر من منزلة العشرات ونبقيه في منزلة الآحاد.`,
        `نجمع نواتج الضرب لكل زوج (أ، ب) يحقق أ + ب = ${cfg.target}.`,
        `المجموع الكلي = ${ans} عدداً.`,
      ],
      stepsEn: [
        `Exclude 0 from the tens digit, allow 0 in the ones digit.`,
        `Sum valid combinations for all splits summing to ${cfg.target} → ${ans}.`,
      ],
      hintsAr: [
        `تذكّر أن 0 لا يوضع في منزلة العشرات.`,
        `اكتب كل أزواج (عشرات، آحاد) التي مجموع مصابيحها ${cfg.target}.`,
        `اضرب عدد خيارات العشرات × عدد خيارات الآحاد في كل حالة ثم اجمع.`,
      ],
      hintsEn: [
        `0 cannot be the tens digit.`,
        `List every (tens cost, ones cost) pair adding to ${cfg.target}.`,
        `Multiply and add across all cases.`,
      ],
    };
  },
  solve(p) {
    const costs = p.dotCosts as number[];
    return String(countTwoDigitWithDotSum(costs, Number(p.targetDots)));
  },
});

// Source: Kangaroo KSA 2024 Benjamin Q18 & Kangaroo KSA 2022 Benjamin Q20
const KSA_L3_T4_06 = makeKangarooTemplate({
  templateId: "KSA-L3-T4-06",
  axis: "NUM",
  points: 4,
  build(rng) {
    const mode = rng.pick(["official", "parallel"] as const);
    if (mode === "official") {
      // 2024 Q18: Numbers 1..10 in 3 lines of 4 sharing 1 apex x => 3S = 55 + 2x => x = (3S - 55)/2
      // Valid odd x in {1, 3, 5, 7, 9} give integer S = (55 + 2x)/3? Wait:
      // 55 + 2x must be divisible by 3 => 1 + 2x ≡ 0 mod 3 => x ≡ 1 mod 3 => x in {1, 4, 7, 10}!
      // Let's check! x=1 => S=19; x=4 => S=21; x=7 => S=23 (official 2024 Q18!); x=10 => S=25!
      // And we can also shift the 10 consecutive numbers to start at `start` (e.g. start=1 or start=2 or start=3)!
      const cfg = rng.pick([
        { start: 1, x: 7 },  // official 2024 Q18: 1..10, sum=55, x=7 => S=23!
        { start: 1, x: 4 },  // 1..10, x=4 => S=21
        { start: 1, x: 10 }, // 1..10, x=10 => S=25
        { start: 2, x: 5 },  // 2..11, sum=65, 65+10=75 => S=25
        { start: 2, x: 8 },  // 2..11, 65+16=81 => S=27
        { start: 3, x: 6 },  // 3..12, sum=75, 75+12=87 => S=29
      ]);
      const end = cfg.start + 9;
      const total = (10 * (cfg.start + end)) / 2;
      const lineSum = (total + 2 * cfg.x) / 3;
      const { options, correctOptionId } = buildFiveNumericOptions({
        rng,
        correct: cfg.x,
        pedagogicalDistractors: [cfg.x - 3, cfg.x - 1, cfg.x + 1, cfg.x + 3, cfg.x - 2],
        minAllowed: cfg.start,
        maxAllowed: end,
      });
      return {
        scenarioId: "official_3lines_apex_2024q18",
        promptAr: `تريد أمل وضع الأعداد من ${cfg.start} إلى ${end} في 10 دوائر مرتّبة على ثلاثة خطوط مستقيمة (في كل خط 4 دوائر، وتشترك الخطوط الثلاثة جميعها في دائرة واحدة علوية عليها علامة "؟")، بحيث يكون مجموع الأعداد في كل خط يساوي ${lineSum}. ما العدد الذي يجب وضعه مكان علامة الاستفهام؟`,
        promptEn: `Amal places the numbers ${cfg.start} to ${end} into 10 circles arranged in 3 straight lines of 4 circles that all share one top circle marked "?". The sum along each line is ${lineSum}. What number must go in the "?" circle?`,
        visual: {
          component: "OverlapRings",
          rendererVersion: "1.0.0",
          ariaLabelAr: `ثلاثة خطوط من أربع دوائر تشترك في دائرة واحدة بمجموع ${lineSum} لكل خط`,
          preserveLtrCoordinates: true,
          data: {
            cards: ["", "", "?", "", ""],
            ringSumLabel: `Numbers ${cfg.start}..${end} | Line sum = ${lineSum}`,
            captionAr: `مجموع كل خط من الخطوط الثلاثة = ${lineSum}`,
            captionEn: `Each of the 3 lines sums to ${lineSum}`,
          },
        },
        options,
        correctOptionId,
        parameters: { mode, start: cfg.start, lineSum },
        summaryAr: `مجموع الأعداد من ${cfg.start} إلى ${end} هو ${total}، ومجموع الخطوط الثلاثة 3 × ${lineSum} = ${3 * lineSum}، والفرق ${3 * lineSum - total} يساوي ضعف العدد المشترك، فيكون ${cfg.x}.`,
        summaryEn: `Total of ${cfg.start}..${end} is ${total}. Three lines sum to ${3 * lineSum}, counting the apex twice extra: (${3 * lineSum} - ${total}) / 2 = ${cfg.x}.`,
        stepsAr: [
          `مجموع جميع الأعداد من ${cfg.start} إلى ${end} يساوي ${total}.`,
          `عند جمع الخطوط الثلاثة نحصل على 3 × ${lineSum} = ${3 * lineSum}، وهذا يَعُدّ الدائرة المشتركة ثلاث مرات (مرتين إضافيتين).`,
          `إذن ضعف العدد المشترك = ${3 * lineSum} − ${total} = ${3 * lineSum - total}.`,
          `العدد مكان علامة الاستفهام = ${3 * lineSum - total} ÷ 2 = ${cfg.x}.`,
        ],
        stepsEn: [
          `Sum of ${cfg.start}..${end} = ${total}.`,
          `3 × ${lineSum} = ${3 * lineSum} counts the shared top circle 3 times (2 extra times).`,
          `Shared number = (${3 * lineSum} - ${total}) ÷ 2 = ${cfg.x}.`,
        ],
        hintsAr: [
          `احسب أولاً مجموع الأعداد العشرة كلها من ${cfg.start} إلى ${end}.`,
          `اضرب مجموع الخط الواحد (${lineSum}) في 3.`,
          `اطرح مجموع الأعداد العشرة من الناتج، ثم اقسم الفرق على 2!`,
        ],
        hintsEn: [
          `First add all 10 numbers from ${cfg.start} to ${end}.`,
          `Multiply the line sum (${lineSum}) by 3.`,
          `Subtract the total sum, then divide the excess by 2.`,
        ],
      };
    }

    // Parallel: Kangaroo KSA 2022 Benjamin Q20 (7 consecutive numbers in 3 lines of 3 sharing center; find max or min line sum)
    const cfg = rng.pick([
      { start: 3, askMax: true },  // official 2022 Q20: 3..9 => center 9 => sum = (42 + 18)/3 = 20!
      { start: 1, askMax: true },  // 1..7 => center 7 => sum = (28 + 14)/3 = 14
      { start: 2, askMax: true },  // 2..8 => center 8 => sum = (35 + 16)/3 = 17
      { start: 4, askMax: true },  // 4..10 => center 10 => sum = (49 + 20)/3 = 23
      { start: 3, askMax: false }, // 3..9 => center 3 => sum = (42 + 6)/3 = 16
      { start: 5, askMax: false }, // 5..11 => center 5 => sum = (56 + 10)/3 = 22
    ]);
    const end = cfg.start + 6;
    const total = (7 * (cfg.start + end)) / 2;
    const center = cfg.askMax ? end : cfg.start;
    const ans = (total + 2 * center) / 3;
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [ans - 2, ans - 4, ans + 2, ans + 4, ans + 8],
      minAllowed: 10,
      maxAllowed: 40,
    });
    return {
      scenarioId: "parallel_7circles_2022q20",
      promptAr: `تريد ميار كتابة الأعداد السبعة المتتالية من ${cfg.start} إلى ${end} في 7 دوائر تشكّل ثلاثة خطوط مستقيمة (كل خط فيه 3 دوائر وتشترك الخطوط الثلاثة في دائرة المنتصف)، بحيث يتساوى مجموع كل 3 أعداد على خط واحد. ما ${cfg.askMax ? "أكبر" : "أصغر"} مجموع ممكن لثلاثة أعداد على خط واحد؟`,
      promptEn: `Mayar writes the 7 consecutive numbers ${cfg.start} to ${end} in 7 circles forming 3 lines of 3 circles that all share one center circle, with equal sums along every line. What is the ${cfg.askMax ? "largest" : "smallest"} possible line sum?`,
      visual: {
        component: "OverlapRings",
        rendererVersion: "1.0.0",
        ariaLabelAr: `سبع دوائر تشترك في المنتصف لوضع الأعداد من ${cfg.start} إلى ${end}`,
        preserveLtrCoordinates: true,
        data: {
          cards: ["", "", "?", "", ""],
          ringSumLabel: `Numbers ${cfg.start}..${end} | ${cfg.askMax ? "Max" : "Min"} line sum = ?`,
          captionAr: `الأعداد ${cfg.start} حتى ${end} — المطلوب ${cfg.askMax ? "أكبر" : "أصغر"} مجموع خط`,
          captionEn: `Numbers ${cfg.start}..${end} — find ${cfg.askMax ? "maximum" : "minimum"} line sum`,
        },
      },
      options,
      correctOptionId,
      parameters: { mode, start: cfg.start, askMax: cfg.askMax },
      summaryAr: `للحصول على ${cfg.askMax ? "أكبر" : "أصغر"} مجموع خط نضع ${cfg.askMax ? "أكبر" : "أصغر"} عدد (${center}) في المنتصف، فيكون المجموع = (${total} + 2 × ${center}) ÷ 3 = ${ans}.`,
      summaryEn: `Place ${center} in the center to get (${total} + 2 × ${center}) ÷ 3 = ${ans}.`,
      stepsAr: [
        `مجموع الأعداد السبعة من ${cfg.start} إلى ${end} هو ${total}.`,
        `العدد في المنتصف يُحسب في الخطوط الثلاثة (مرتين إضافيتين): 3 × المجموع = ${total} + 2 × المركز.`,
        `نختار المركز = ${center} (يحقق القسمة على 3)، فيكون المجموع = (${total} + ${2 * center}) ÷ 3 = ${ans}.`,
      ],
      stepsEn: [
        `Sum of ${cfg.start}..${end} = ${total}.`,
        `3 × (line sum) = ${total} + 2 × (center).`,
        `Setting center = ${center} gives (${total} + ${2 * center}) ÷ 3 = ${ans}.`,
      ],
      hintsAr: [
        `العدد الموضوع في دائرة المنتصف يتكرر جمعه 3 مرات.`,
        `لجعل مجموع الخط ${cfg.askMax ? "أكبر" : "أصغر"} ما يمكن، ضع ${cfg.askMax ? "أكبر" : "أصغر"} عدد في المنتصف.`,
        `احسب (${total} + 2 × ${center}) ÷ 3.`,
      ],
      hintsEn: [
        `The center number is counted in all 3 lines.`,
        `Put the ${cfg.askMax ? "largest" : "smallest"} number (${center}) in the center.`,
        `Evaluate (${total} + 2 × ${center}) ÷ 3.`,
      ],
    };
  },
  solve(p) {
    const start = Number(p.start);
    if (p.mode === "official") {
      const total = 5 * (2 * start + 9);
      return String((3 * Number(p.lineSum) - total) / 2);
    }
    const end = start + 6;
    const total = (7 * (start + end)) / 2;
    const center = p.askMax ? end : start;
    return String((total + 2 * center) / 3);
  },
});

// Source: Kangaroo KSA 2024 Benjamin Q19 & Kangaroo KSA 2025 Benjamin Q16
const KSA_L3_T4_07 = makeKangarooTemplate({
  templateId: "KSA-L3-T4-07",
  axis: "MEA",
  points: 4,
  build(rng) {
    const mode = rng.pick(["official", "parallel"] as const);
    if (mode === "official") {
      // 2024 Q19: 4 corner squares cut with sides a,b,c,d; remaining area = half original => 2*(a^2+b^2+c^2+d^2) = S^2
      const cfg = rng.pick([
        { sides: [1, 2, 3, 6] }, // official 2024 Q19: sumSq=50 => big=100 => S=10 => P=40
        { sides: [1, 2, 2, 3] }, // sumSq=18 => big=36 => S=6 => P=24
        { sides: [3, 3, 4, 4] }, // sumSq=50 => big=100 => S=10 => P=40
        { sides: [2, 4, 4, 6] }, // sumSq=72 => big=144 => S=12 => P=48
        { sides: [2, 3, 6, 7] }, // sumSq=98 => big=196 => S=14 => P=56
        { sides: [3, 3, 4, 8] }, // sumSq=98 => big=196 => S=14 => P=56
      ]);
      const cutArea = cfg.sides.reduce((s, x) => s + x * x, 0);
      const origArea = 2 * cutArea;
      const origSide = Math.round(Math.sqrt(origArea));
      const ans = 4 * origSide;
      const { options, correctOptionId } = buildFiveNumericOptions({
        rng,
        correct: ans,
        pedagogicalDistractors: [ans - 4, ans + 4, ans + 8, ans + 12, ans - 8],
        minAllowed: 16,
        maxAllowed: 80,
      });
      return {
        scenarioId: "official_cut_corners_2024q19",
        promptAr: `قصّ سالم أربعة مربعات من زوايا ورقة مربعة كبيرة، أطوال أضلاعها (${cfg.sides.join("، ")}) سم، فأصبحت مساحة الورقة المتبقية تساوي نصف مساحة الورقة الأصلية. ما محيط الورقة المتبقية بعد القص؟`,
        promptEn: `Salem cuts four squares of side lengths ${cfg.sides.join(", ")} cm from the four corners of a large square sheet, leaving half of the original area. What is the perimeter of the remaining shape?`,
        visual: {
          component: "GeometryDiagram",
          rendererVersion: "1.0.0",
          ariaLabelAr: `ورقة مربعة قُص من زواياها أربعة مربعات بأضلاع ${cfg.sides.join(" و")}`,
          preserveLtrCoordinates: true,
          data: {
            variant: "cut-square",
            labels: ["?", cfg.sides.join(",")],
            captionAr: `أضلاع المربعات المقصوصة: ${cfg.sides.join("، ")} سم (المتبقي = نصف المساحة)`,
            captionEn: `Cut corner sides: ${cfg.sides.join(", ")} cm (remaining = half area)`,
          },
        },
        options,
        correctOptionId,
        parameters: { mode, sides: cfg.sides },
        summaryAr: `مجموع مساحات المربعات المقصوصة = ${cutArea} سم²، فتكون مساحة المربع الأصلي = ${origArea} سم² وطول ضلعه = ${origSide} سم، ومحيط الشكل المتبقي يساوي محيط الأصلي = 4 × ${origSide} = ${ans} سم.`,
        summaryEn: `Cut area = ${cutArea}, so original area = ${origArea} and side = ${origSide}. Cutting corners preserves perimeter: 4 × ${origSide} = ${ans}.`,
        stepsAr: [
          `مجموع مساحات المربعات المقصوصة = ${cfg.sides.map((x) => `${x}²`).join(" + ")} = ${cutArea} سم².`,
          `لأن المتبقي نصف المساحة، فإن مساحة المربع الأصلي = 2 × ${cutArea} = ${origArea} سم²، وطول ضلعه = ${origSide} سم.`,
          `قصّ مربعات من الزوايا لا يغيّر المحيط لأن الأضلاع الداخلية تعوّض الأضلاع المقصوصة تماماً.`,
          `إذن محيط الورقة المتبقية = 4 × ${origSide} = ${ans} سم.`,
        ],
        stepsEn: [
          `Total cut area = ${cfg.sides.map((x) => `${x}²`).join(" + ")} = ${cutArea}.`,
          `Original square area = 2 × ${cutArea} = ${origArea} → side = ${origSide}.`,
          `Cutting corner squares preserves the perimeter → 4 × ${origSide} = ${ans}.`,
        ],
        hintsAr: [
          `احسب مجموع مساحات المربعات الأربعة المقصوصة.`,
          `ضاعِف الناتج لتحصل على مساحة الورقة المربعة الأصلية، ثم أوجد طول ضلعها.`,
          `تذكّر أن قص مربع من زاوية لا يغيّر المحيط!`,
        ],
        hintsEn: [
          `Add the areas of the 4 cut squares.`,
          `Double that to get the original square's area and find its side length.`,
          `Corner cuts preserve perimeter!`,
        ],
      };
    }

    // Parallel: Kangaroo KSA 2025 Benjamin Q16 (4 identical corners cut with total cutArea, remaining cross area = remArea)
    const cfg = rng.pick([
      { cutArea: 16, remArea: 9 },   // official 2025 Q16: total=25, side=5, P=20!
      { cutArea: 16, remArea: 20 },  // total=36, side=6, P=24
      { cutArea: 36, remArea: 13 },  // total=49, side=7, P=28
      { cutArea: 36, remArea: 28 },  // total=64, side=8, P=32
      { cutArea: 36, remArea: 45 },  // total=81, side=9, P=36
      { cutArea: 64, remArea: 36 },  // total=100, side=10, P=40
    ]);
    const totalArea = cfg.cutArea + cfg.remArea;
    const origSide = Math.round(Math.sqrt(totalArea));
    const ans = 4 * origSide;
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [cfg.remArea, cfg.cutArea, totalArea, ans + 4, ans + 8],
      minAllowed: 8,
      maxAllowed: 60,
      formatAr: (n) => `${n} سم`,
      formatEn: (n) => `${n} cm`,
    });
    return {
      scenarioId: "parallel_cross_perimeter_2025q16",
      promptAr: `تقوم يارا بقص أربعة مربعات متطابقة من زوايا ورقة مربعة الشكل. تبلغ المساحة الإجمالية التي قصّتها ${cfg.cutArea} سم²، والمساحة المتبقية على شكل علامة الزائد (+) تساوي ${cfg.remArea} سم². ما محيط الشكل المتبقي بالسنتيمترات؟`,
      promptEn: `Yara cuts four identical squares from the corners of a square sheet of paper. The total area she cuts off is ${cfg.cutArea} cm² and the area of the remaining cross is ${cfg.remArea} cm². What is the perimeter of the cross in cm?`,
      visual: {
        component: "GeometryDiagram",
        rendererVersion: "1.0.0",
        ariaLabelAr: `ورقة مربعة قُص من زواياها 4 مربعات بمساحة ${cfg.cutArea} وبقي صليب بمساحة ${cfg.remArea}`,
        preserveLtrCoordinates: true,
        data: {
          variant: "cut-square",
          labels: [`Area=${totalArea}`, `Cut=${cfg.cutArea}`],
          captionAr: `المقصوص = ${cfg.cutArea} سم² ، المتبقي = ${cfg.remArea} سم²`,
          captionEn: `Cut = ${cfg.cutArea} cm², Cross = ${cfg.remArea} cm²`,
        },
      },
      options,
      correctOptionId,
      parameters: { mode, cutArea: cfg.cutArea, remArea: cfg.remArea },
      summaryAr: `مساحة الورقة الأصلية = ${cfg.cutArea} + ${cfg.remArea} = ${totalArea} سم²، فطول ضلعها ${origSide} سم، ومحيط علامة الزائد يساوي محيط المربع الأصلي = ${ans} سم.`,
      summaryEn: `Original area = ${cfg.cutArea} + ${cfg.remArea} = ${totalArea} cm² → side = ${origSide} cm → perimeter = ${ans} cm.`,
      stepsAr: [
        `مساحة الورقة المربعة الأصلية = ${cfg.cutArea} + ${cfg.remArea} = ${totalArea} سم².`,
        `طول ضلع المربع الأصلي = √${totalArea} = ${origSide} سم.`,
        `لأن قصّ الزوايا يحافظ على المحيط، فإن محيط الشكل المتبقي = 4 × ${origSide} = ${ans} سم.`,
      ],
      stepsEn: [
        `Original square area = ${cfg.cutArea} + ${cfg.remArea} = ${totalArea} cm².`,
        `Original side = √${totalArea} = ${origSide} cm.`,
        `Perimeter of the cross equals the original square's perimeter = 4 × ${origSide} = ${ans} cm.`,
      ],
      hintsAr: [
        `اجمع المساحة المقصوصة مع المساحة المتبقية لإيجاد مساحة الورقة الأصلية.`,
        `أوجد طول ضلع المربع الأصلي بأخذ الجذر التربيعي.`,
        `تذكّر أن محيط علامة الزائد يساوي محيط المربع الأصلي بالضبط!`,
      ],
      hintsEn: [
        `Add the cut area and remaining area to get the original square's area.`,
        `Take the square root to find the side length.`,
        `The cross has the exact same perimeter as the original square.`,
      ],
    };
  },
  solve(p) {
    if (p.mode === "official") {
      const sides = p.sides as number[];
      const cutArea = sides.reduce((s, x) => s + x * x, 0);
      return String(4 * Math.round(Math.sqrt(2 * cutArea)));
    }
    const total = Number(p.cutArea) + Number(p.remArea);
    return String(4 * Math.round(Math.sqrt(total)));
  },
});

// Source: Kangaroo KSA 2023 Benjamin Q12
const KSA_L3_T4_08 = makeKangarooTemplate({
  templateId: "KSA-L3-T4-08",
  axis: "MEA",
  points: 4,
  build(rng) {
    const mode = rng.pick(["official", "parallel"] as const);
    if (mode === "official") {
      const cfg = rng.pick([
        { smallPerim: 80, c1: 5, c2: 5, c3: 2 },  // official 2023 Q12: s=20 => 5*20+5*40+2*60 = 420!
        { smallPerim: 60, c1: 4, c2: 5, c3: 2 },  // s=15 => 60+150+90 = 300
        { smallPerim: 100, c1: 3, c2: 4, c3: 2 }, // s=25 => 75+200+150 = 425
        { smallPerim: 40, c1: 6, c2: 4, c3: 3 },  // s=10 => 60+80+90 = 230
        { smallPerim: 80, c1: 4, c2: 3, c3: 3 },  // s=20 => 80+120+180 = 380
        { smallPerim: 48, c1: 5, c2: 4, c3: 2 },  // s=12 => 60+96+72 = 228
      ]);
      const s = cfg.smallPerim / 4;
      const ans = s * (cfg.c1 + 2 * cfg.c2 + 3 * cfg.c3);
      const { options, correctOptionId } = buildFiveNumericOptions({
        rng,
        correct: ans,
        pedagogicalDistractors: [ans - 2 * s, ans - s, ans + s, ans + 2 * s, ans * 4],
        minAllowed: 60,
        maxAllowed: 2000,
        formatAr: (n) => `${n} سم`,
        formatEn: (n) => `${n} cm`,
      });
      return {
        scenarioId: "official_snake_tiles_2023q12",
        promptAr: `بُلّط فناءٌ ببلاطات مربعة ذات ثلاثة مقاسات: صغيرة، ومتوسطة طول ضلعها ضعف الصغيرة، وكبيرة طول ضلعها ثلاثة أمثال الصغيرة. إذا كان محيط البلاطة الصغيرة ${cfg.smallPerim} سم، واستلقى ثعبان على خطوط الفواصل بمحاذاة ${cfg.c1} أضلاع صغيرة و${cfg.c2} أضلاع متوسطة و${cfg.c3} أضلاع كبيرة، فما طول هذا الثعبان بالسنتيمتر؟`,
        promptEn: `A patio is tiled with small, medium (2× side), and large (3× side) square tiles. The small tile has perimeter ${cfg.smallPerim} cm. A snake rests along ${cfg.c1} small edges, ${cfg.c2} medium edges, and ${cfg.c3} large edges. What is the snake's length in cm?`,
        visual: {
          component: "PaintGrid",
          rendererVersion: "1.0.0",
          ariaLabelAr: `فناء مبلط بثلاثة مقاسات مربعة بنسبة 1 إلى 2 إلى 3`,
          preserveLtrCoordinates: true,
          data: {
            rows: 4,
            cols: 6,
            shadedCells: [[0, 0], [0, 1], [1, 0], [1, 1], [0, 3], [0, 4], [0, 5], [1, 3], [1, 4], [1, 5], [2, 3], [2, 4], [2, 5]],
            captionAr: `محيط الصغيرة = ${cfg.smallPerim} سم | المسار: ${cfg.c1} صغيرة + ${cfg.c2} متوسطة + ${cfg.c3} كبيرة`,
            captionEn: `Small perimeter = ${cfg.smallPerim} cm | Path: ${cfg.c1}S + ${cfg.c2}M + ${cfg.c3}L`,
          },
        },
        options,
        correctOptionId,
        parameters: { mode, smallPerim: cfg.smallPerim, c1: cfg.c1, c2: cfg.c2, c3: cfg.c3 },
        summaryAr: `طول ضلع البلاطة الصغيرة = ${cfg.smallPerim} ÷ 4 = ${s} سم، والمتوسطة ${2 * s} سم، والكبيرة ${3 * s} سم، فيكون الطول = ${ans} سم.`,
        summaryEn: `Small side = ${s}, medium = ${2 * s}, large = ${3 * s}. Total snake length = ${ans} cm.`,
        stepsAr: [
          `ضلع الصغيرة = ${cfg.smallPerim} ÷ 4 = ${s} سم، وضلع المتوسطة = ${2 * s} سم، وضلع الكبيرة = ${3 * s} سم.`,
          `الطول الكلي = ${cfg.c1} × ${s} + ${cfg.c2} × ${2 * s} + ${cfg.c3} × ${3 * s} = ${ans} سم.`,
        ],
        stepsEn: [
          `Side lengths: small = ${s} cm, medium = ${2 * s} cm, large = ${3 * s} cm.`,
          `Total = ${cfg.c1}×${s} + ${cfg.c2}×${2 * s} + ${cfg.c3}×${3 * s} = ${ans} cm.`,
        ],
        hintsAr: [
          `اقسم محيط البلاطة الصغيرة على 4 لتحصل على طول ضلعها.`,
          `ضلع المتوسطة ضعف الصغيرة، وضلع الكبيرة 3 أمثال الصغيرة.`,
          `اضرب عدد كل نوع في طوله ثم اجمع.`,
        ],
        hintsEn: [
          `Divide ${cfg.smallPerim} by 4 to find the small tile side.`,
          `Multiply by 2 and 3 for medium and large sides.`,
          `Compute the weighted sum.`,
        ],
      };
    }

    const cfg = rng.pick([
      { s: 15, c1: 4, c2: 3, c3: 2 }, // units = 16, totalLen = 240, smallPerim = 60
      { s: 20, c1: 5, c2: 5, c3: 2 }, // units = 21, totalLen = 420, smallPerim = 80
      { s: 12, c1: 3, c2: 4, c3: 3 }, // units = 20, totalLen = 240, smallPerim = 48
      { s: 18, c1: 2, c2: 4, c3: 2 }, // units = 16, totalLen = 288, smallPerim = 72
      { s: 25, c1: 4, c2: 2, c3: 2 }, // units = 14, totalLen = 350, smallPerim = 100
      { s: 14, c1: 6, c2: 3, c3: 2 }, // units = 18, totalLen = 252, smallPerim = 56
    ]);
    const units = cfg.c1 + 2 * cfg.c2 + 3 * cfg.c3;
    const totalLen = cfg.s * units;
    const ans = 4 * cfg.s;
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [cfg.s, 2 * cfg.s, ans + 8, ans - 8, ans + 4],
      minAllowed: 12,
      maxAllowed: 140,
      formatAr: (n) => `${n} سم`,
      formatEn: (n) => `${n} cm`,
    });
    return {
      scenarioId: "parallel_find_small_perim",
      promptAr: `فناء مبلّط بثلاثة مقاسات من البلاطات المربعة (المتوسطة ضعف الصغيرة، والكبيرة 3 أمثال الصغيرة). يمتد حبل طوله ${totalLen} سم على طول ${cfg.c1} أضلاع صغيرة و${cfg.c2} أضلاع متوسطة و${cfg.c3} أضلاع كبيرة. ما محيط البلاطة الصغيرة الواحدة بالسنتيمتر؟`,
      promptEn: `A patio has small, medium (2×), and large (3×) square tiles. A rope of length ${totalLen} cm runs along ${cfg.c1} small edges, ${cfg.c2} medium edges, and ${cfg.c3} large edges. What is the perimeter of one small tile?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `طول الحبل ${totalLen} سم مقاس بوحدات أضلاع البلاطة الصغيرة`,
        preserveLtrCoordinates: true,
        data: {
          badgeAr: "إيجاد محيط البلاطة الصغيرة",
          badgeEn: "Find Small Tile Perimeter",
          lines: [`${cfg.c1}(1s) + ${cfg.c2}(2s) + ${cfg.c3}(3s) = ${totalLen} cm`, `Small perimeter = 4s = ?`],
        },
      },
      options,
      correctOptionId,
      parameters: { mode, totalLen, c1: cfg.c1, c2: cfg.c2, c3: cfg.c3 },
      summaryAr: `الطول يعادل ${units} أضلاع صغيرة، إذن ضلع الصغيرة = ${totalLen} ÷ ${units} = ${cfg.s} سم، ومحيطها = 4 × ${cfg.s} = ${ans} سم.`,
      summaryEn: `Path = ${units} small sides, so s = ${totalLen}/${units} = ${cfg.s} cm and perimeter = ${ans} cm.`,
      stepsAr: [
        `نعبّر عن الطول كله بدلالة ضلع الصغيرة (س): ${cfg.c1} + 2×${cfg.c2} + 3×${cfg.c3} = ${units} وحدة.`,
        `طول ضلع الصغيرة = ${totalLen} ÷ ${units} = ${cfg.s} سم.`,
        `محيط البلاطة الصغيرة = 4 × ${cfg.s} = ${ans} سم.`,
      ],
      stepsEn: [
        `Total in small-side units = ${cfg.c1} + ${2 * cfg.c2} + ${3 * cfg.c3} = ${units}.`,
        `Small side s = ${totalLen} ÷ ${units} = ${cfg.s} cm.`,
        `Perimeter = 4 × ${cfg.s} = ${ans} cm.`,
      ],
      hintsAr: [
        `حوّل كل الأضلاع إلى ما يعادلها من أضلاع البلاطة الصغيرة.`,
        `اقسم ${totalLen} على مجموع الوحدات (${units}) لتجد طول الضلع.`,
        `لا تنسَ ضرب طول الضلع في 4 لإيجاد المحيط!`,
      ],
      hintsEn: [
        `Convert all edges into small-side units (${units}).`,
        `Divide ${totalLen} by ${units} to find side s.`,
        `Multiply s by 4 to get the perimeter.`,
      ],
    };
  },
  solve(p) {
    const units = Number(p.c1) + 2 * Number(p.c2) + 3 * Number(p.c3);
    if (p.mode === "official") {
      return String((Number(p.smallPerim) / 4) * units);
    }
    return String(4 * (Number(p.totalLen) / units));
  },
});

// Source: Kangaroo KSA 2023 Benjamin Q14
const KSA_L3_T4_09 = makeKangarooTemplate({
  templateId: "KSA-L3-T4-09",
  axis: "LOG",
  points: 4,
  build(rng) {
    const mode = rng.pick(["official", "parallel"] as const);
    const nameSets: readonly [string, string, string, string][] = [
      ["ماجد", "بلال", "راشد", "تميم"],
      ["سالم", "كريم", "عمر", "فيصل"],
      ["ليلى", "سارة", "مريم", "نورة"],
      ["وليد", "طارق", "بدر", "خالد"],
      ["هدى", "ريم", "دانة", "جود"],
    ];
    const enSets: readonly [string, string, string, string][] = [
      ["Majid", "Bilal", "Rashid", "Tamim"],
      ["Salem", "Kareem", "Omar", "Faisal"],
      ["Laila", "Sarah", "Maryam", "Nora"],
      ["Waleed", "Tarek", "Badr", "Khalid"],
      ["Huda", "Reem", "Dana", "Joud"],
    ];
    const idx = rng.int(0, nameSets.length - 1);
    const names = nameSets[idx];
    const enNames = enSets[idx];

    if (mode === "official") {
      // Official 2023 Q14 pattern:
      // 0 says "It was 1", 1 says "It was 2", 2 says "Not me", 3 says "Not me".
      // Rotate who has which statement using permutation `perm` so any of 0..3 can be the culprit!
      const perm = rng.shuffle([0, 1, 2, 3]);
      // Person perm[0] blames perm[1], person perm[1] blames perm[2], person perm[2] denies, person perm[3] denies.
      // Only 1 tells truth => culprit MUST be perm[3]!
      const statements: { speaker: number; type: "blame" | "deny"; target: number }[] = ([
        { speaker: perm[0], type: "blame" as const, target: perm[1] },
        { speaker: perm[1], type: "blame" as const, target: perm[2] },
        { speaker: perm[2], type: "deny" as const, target: perm[2] },
        { speaker: perm[3], type: "deny" as const, target: perm[3] },
      ]).sort((a, b) => a.speaker - b.speaker);

      const culprit = perm[3];
      const stmtLinesAr = statements.map((st) =>
        st.type === "blame"
          ? `${names[st.speaker]}: "الفاعل هو ${names[st.target]}".`
          : `${names[st.speaker]}: "لم أفعلها".`
      );
      const stmtLinesEn = statements.map((st) =>
        st.type === "blame"
          ? `${enNames[st.speaker]}: "It was ${enNames[st.target]}."`
          : `${enNames[st.speaker]}: "It wasn't me."`
      );
      const { options, correctOptionId } = buildFiveChoiceOptions({
        rng,
        correct: {
          canonicalValue: String(culprit),
          labelAr: names[culprit],
          labelEn: enNames[culprit],
        },
        distractors: [
          ...([0, 1, 2, 3].filter((i) => i !== culprit).map((i) => ({
            canonicalValue: String(i),
            labelAr: names[i],
            labelEn: enNames[i],
          }))),
          {
            canonicalValue: "unknown",
            labelAr: "لا يمكن التحديد على وجه اليقين",
            labelEn: "Cannot be determined",
          },
        ],
      });
      return {
        scenarioId: "official_truth_window_2023q14",
        promptAr: `كسر أحد الأصدقاء الأربعة (${names.join("، ")}) نافذة الصف. وعندما سألهم المدير أجابوا: ${stmtLinesAr.join(" ")} إذا علمت أن واحداً فقط منهم قال الصدق والبقية غير صادقين، فمن كسر النافذة؟`,
        promptEn: `One of four friends (${enNames.join(", ")}) broke the classroom window. They answered: ${stmtLinesEn.join(" ")} Only ONE child told the truth. Who broke the window?`,
        visual: {
          component: "MathCard",
          rendererVersion: "1.0.0",
          ariaLabelAr: "تصريحات أربعة طلاب حول من كسر النافذة مع صادق واحد فقط",
          preserveLtrCoordinates: true,
          data: {
            badgeAr: "واحد فقط صادق والبقية كاذبون",
            badgeEn: "Exactly 1 Truth-Teller",
            lines: stmtLinesEn,
          },
        },
        options,
        correctOptionId,
        parameters: { mode, truthCount: 1, statements },
        summaryAr: `بافتراض أن ${names[culprit]} هو الفاعل، نجد أن ${names[perm[2]]} فقط صادق وبقية الثلاثة كاذبون، وهو الحل الوحيد الذي يحقق الشرط.`,
        summaryEn: `Assuming ${enNames[culprit]} broke it makes only ${enNames[perm[2]]} truthful, uniquely matching the condition.`,
        stepsAr: [
          `نختبر كل واحد من الأربعة بوصفه الفاعل ونعدّ كم شخصاً يصبح صادقاً.`,
          `إذا كان الفاعل ${names[culprit]}، فإن ${names[perm[2]]} فقط صادق (لأن قوله "لم أفعلها" صحيح)، والبقية الثلاثة غير صادقين.`,
          `في كل الفروض الأخرى يكون عدد الصادقين 2 أو 3، مما يناقض الشرط.`,
        ],
        stepsEn: [
          `Test each suspect and count how many statements become true.`,
          `Only when ${enNames[culprit]} did it is there strictly 1 truthful speaker (${enNames[perm[2]]}).`,
        ],
        hintsAr: [
          `جرّب افتراض كل طالب هو الفاعل واحسب عدد الصادقين في كل حالة.`,
          `لاحظ أن من يقول "لم أفعلها" يكون صادقاً دائماً إلا إذا كان هو الفاعل!`,
          `يجب أن يكون أحد النافين هو الفاعل حتى يصدق شخص واحد فقط.`,
        ],
        hintsEn: [
          `Test each of the 4 suspects one by one.`,
          `Anyone saying "It wasn't me" is truthful unless they are the culprit.`,
          `The culprit must be one of the two who denied it so only 1 person tells the truth.`,
        ],
      };
    }

    // Parallel: Exactly 3 tell the truth and 1 lies!
    // Structure: perm[0] blames perm[1], perm[1] denies, perm[2] denies, perm[3] denies.
    // Wait: if perm[1] is culprit: perm[0] TRUE, perm[1] FALSE, perm[2] TRUE, perm[3] TRUE => 3 TRUE!
    // Check other suspects:
    // perm[0]: perm[0] FALSE, perm[1] TRUE, perm[2] TRUE, perm[3] TRUE => ALSO 3 TRUE! Not unique!
    // Fix for strict uniqueness with 3 truth-tellers:
    // perm[0] says "Not perm[1]" (excuse), perm[1] says "Not me", perm[2] says "Not me", perm[3] says "It was perm[0] or perm[1]"?
    // Even cleaner: perm[0] says "It was perm[1]", perm[1] says "It was perm[1] or perm[2]"? No, simpler:
    // Let's use 2 blamers + 2 deniers? No:
    // perm[0]: "Not me", perm[1]: "Not me", perm[2]: "Not perm[3]", perm[3]: "Not me"?
    // Test: if 0 -> 0F, 1T, 2T, 3T (3T); if 1 -> 0T, 1F, 2T, 3T (3T). Still multiple.
    // To get UNIQUE 3 truth-tellers (exactly 1 liar):
    // perm[0] says "It was perm[1]", perm[1] says "Not perm[0]", perm[2] says "Not me", perm[3] says "Not me".
    // Let's check truth counts for all 4 suspects!
    // suspect = perm[0]: st0=F, st1=F, st2=T, st3=T => 2T
    // suspect = perm[1]: st0=T, st1=T, st2=T, st3=T => 4T
    // suspect = perm[2]: st0=F, st1=T, st2=F, st3=T => 2T
    // suspect = perm[3]: st0=F, st1=T, st2=T, st3=F => 2T
    // What if we want EXACTLY 2 truth-tellers? Wait:
    // Let's check: perm[0] blames perm[1], perm[1] blames perm[2], perm[2] blames perm[0], perm[3] says "Not me".
    // suspect = perm[0]: st0=F, st1=F, st2=T, st3=T => 2T
    // suspect = perm[1]: st0=T, st1=F, st2=F, st3=T => 2T
    // Better! Let's make:
    // perm[0]: "Not me", perm[1]: "It was perm[2]", perm[2]: "It was perm[1]", perm[3]: "Not me".
    // suspect = perm[0]: 0F, 1F, 2F, 3T => 1T
    // suspect = perm[1]: 0T, 1F, 2T, 3T => 3T
    // suspect = perm[2]: 0T, 1T, 2F, 3T => 3T
    // suspect = perm[3]: 0T, 1F, 2F, 3F => 1T
    // How about: perm[0]: "It was perm[2]", perm[1]: "It was perm[2]", perm[2]: "Not me", perm[3]: "Not me", with EXACTLY 3 truth-tellers!
    // Check ALL 4 suspects:
    // suspect = perm[0]: st0=F, st1=F, st2=T, st3=T => 2T
    // suspect = perm[1]: st0=F, st1=F, st2=T, st3=T => 2T
    // suspect = perm[2]: st0=T, st1=T, st2=F, st3=T => 3T  <-- STRICTLY UNIQUE!!
    // suspect = perm[3]: st0=F, st1=F, st2=T, st3=F => 1T
    // BRILLIANT!! Strictly unique culprit = perm[2] with truthCount = 3!
    const perm = rng.shuffle([0, 1, 2, 3]);
    const statements: { speaker: number; type: "blame" | "deny"; target: number }[] = ([
      { speaker: perm[0], type: "blame" as const, target: perm[2] },
      { speaker: perm[1], type: "blame" as const, target: perm[2] },
      { speaker: perm[2], type: "deny" as const, target: perm[2] },
      { speaker: perm[3], type: "deny" as const, target: perm[3] },
    ]).sort((a, b) => a.speaker - b.speaker);
    const culprit = perm[2];
    const stmtLinesAr = statements.map((st) =>
      st.type === "blame"
        ? `${names[st.speaker]}: "الفاعل هو ${names[st.target]}".`
        : `${names[st.speaker]}: "لم أفعلها".`
    );
    const stmtLinesEn = statements.map((st) =>
      st.type === "blame"
        ? `${enNames[st.speaker]}: "It was ${enNames[st.target]}."`
        : `${enNames[st.speaker]}: "It wasn't me."`
    );
    const { options, correctOptionId } = buildFiveChoiceOptions({
      rng,
      correct: {
        canonicalValue: String(culprit),
        labelAr: names[culprit],
        labelEn: enNames[culprit],
      },
      distractors: [
        ...([0, 1, 2, 3].filter((i) => i !== culprit).map((i) => ({
          canonicalValue: String(i),
          labelAr: names[i],
          labelEn: enNames[i],
        }))),
        {
          canonicalValue: "unknown",
          labelAr: "لا يمكن التحديد على وجه اليقين",
          labelEn: "Cannot be determined",
        },
      ],
    });
    return {
      scenarioId: "parallel_three_truthful",
      promptAr: `أكل أحد الأصدقاء الأربعة (${names.join("، ")}) قطعة الكعك الأخيرة. وعندما سُئلوا أجابوا: ${stmtLinesAr.join(" ")} إذا علمت أن ثلاثة منهم قالوا الصدق وواحداً فقط كذب، فمن أكل الكعك؟`,
      promptEn: `One of four friends (${enNames.join(", ")}) ate the last cake. They replied: ${stmtLinesEn.join(" ")} Exactly THREE told the truth and ONE lied. Who ate the cake?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: "تصريحات أربعة أصدقاء مع ثلاثة صادقين وكاذب واحد فقط",
        preserveLtrCoordinates: true,
        data: {
          badgeAr: "ثلاثة صادقون وكاذب واحد فقط",
          badgeEn: "3 Truth-Tellers & 1 Liar",
          lines: stmtLinesEn,
        },
      },
      options,
      correctOptionId,
      parameters: { mode, truthCount: 3, statements },
      summaryAr: `إذا كان ${names[culprit]} هو الفاعل يكون هناك ثلاثة صادقين ويكذب ${names[culprit]} وحده، وهذا هو الحل الوحيد الممكن.`,
      summaryEn: `Only when ${enNames[culprit]} ate it are exactly 3 speakers telling the truth.`,
      stepsAr: [
        `نجرّب كل احتمال ونحسب عدد الصادقين.`,
        `عند افتراض أن الفاعل هو ${names[culprit]}، يصدق ثلاثة أشخاص ويكذب ${names[culprit]} وحده.`,
        `باقي الافتراضات تعطي صادقاً واحداً أو صادقين فقط، فتُستبعد.`,
      ],
      stepsEn: [
        `Check each suspect against all 4 statements.`,
        `Only ${enNames[culprit]} yields strictly 3 true statements and 1 false statement.`,
      ],
      hintsAr: [
        `ثلاثة صادقون يعني أن هناك كاذباً واحداً فقط!`,
        `إذا اتفق اثنان على اتهام الشخص نفسه، فلو كذبا لصار لدينا كاذبان على الأقل!`,
        `إذن المتهمان صادقان، والفاعل هو ${names[culprit]}.`,
      ],
      hintsEn: [
        `Only 1 person can lie.`,
        `If two people make the exact same claim, they cannot both be lying.`,
        `Therefore their shared accusation must be true!`,
      ],
    };
  },
  solve(p) {
    const truthCount = Number(p.truthCount);
    const statements = p.statements as { speaker: number; type: "blame" | "deny"; target: number }[];
    for (let suspect = 0; suspect < 4; suspect++) {
      let trues = 0;
      for (let i = 0; i < statements.length; i++) {
        const st = statements[i];
        const isTrue = st.type === "blame" ? st.target === suspect : st.target !== suspect;
        if (isTrue) trues++;
      }
      if (trues === truthCount) return String(suspect);
    }
    return "unknown";
  },
});

// Source: Kangaroo KSA 2023 Benjamin Q19
const KSA_L3_T4_10 = makeKangarooTemplate({
  templateId: "KSA-L3-T4-10",
  axis: "NUM",
  points: 4,
  build(rng) {
    const mode = rng.pick(["official", "parallel"] as const);
    if (mode === "official") {
      // 2023 Q19: grey vs white cells; find the unique pair (g, w) to swap to equalize sums!
      const verifiedCfgs = [
        { grey: [1, 2, 4, 6, 7], white: [3, 5, 8, 11, 13] },    // official 2023 Q19: diff=10 -> ONLY (1, 11)
        { grey: [2, 3, 5, 7, 8], white: [4, 6, 9, 12, 14] },    // diff=10 -> ONLY (2, 12)
        { grey: [1, 3, 5, 6, 9], white: [4, 7, 8, 11, 14] },    // diff=10 -> ONLY (1, 11)
        { grey: [1, 4, 5, 7, 9], white: [2, 6, 10, 13, 15] },   // diff=10 -> ONLY (5, 15)
        { grey: [2, 4, 6, 8, 9], white: [3, 5, 7, 11, 17] },    // diff=7  -> ONLY (4, 11)
        { grey: [2, 5, 6, 8, 9], white: [3, 4, 10, 13, 18] },   // diff=9  -> ONLY (9, 18)
      ];
      const pickCfg = rng.pick(verifiedCfgs);
      const sumG = pickCfg.grey.reduce((s, x) => s + x, 0);
      const sumW = pickCfg.white.reduce((s, x) => s + x, 0);
      const needDiff = (sumW - sumG) / 2;
      let ansG = 0;
      let ansW = 0;
      for (let i = 0; i < pickCfg.grey.length; i++) {
        for (let j = 0; j < pickCfg.white.length; j++) {
          if (pickCfg.white[j] - pickCfg.grey[i] === needDiff) {
            ansG = pickCfg.grey[i];
            ansW = pickCfg.white[j];
          }
        }
      }
      const distPairs: [number, number][] = [];
      for (let i = 0; i < pickCfg.grey.length; i++) {
        for (let j = 0; j < pickCfg.white.length; j++) {
          if (pickCfg.white[j] - pickCfg.grey[i] !== needDiff && pickCfg.white[j] > pickCfg.grey[i]) {
            distPairs.push([pickCfg.grey[i], pickCfg.white[j]]);
          }
        }
      }
      const pickedDists = rng.sample(distPairs, 4);
      const { options, correctOptionId } = buildFiveChoiceOptions({
        rng,
        correct: {
          canonicalValue: `${ansG}-${ansW}`,
          labelAr: `${ansG} و ${ansW}`,
          labelEn: `${ansG}, ${ansW}`,
        },
        distractors: pickedDists.map(([g, w]) => ({
          canonicalValue: `${g}-${w}`,
          labelAr: `${g} و ${w}`,
          labelEn: `${g}, ${w}`,
        })),
      });
      return {
        scenarioId: "official_swap_equal_2023q19",
        promptAr: `يريد توفيق أن يجعل مجموع أعداد المربعات البيضاء (${pickCfg.white.join("، ")}) مساوياً لمجموع أعداد المربعات الرمادية (${pickCfg.grey.join("، ")}). أيّ عددين (واحد رمادي وآخر أبيض) يحتاج أن يستبدل كلّ منهما محل الآخر ليحقق ذلك؟`,
        promptEn: `Tawfik wants the sum of the white cells (${pickCfg.white.join(", ")}) to equal the sum of the grey cells (${pickCfg.grey.join(", ")}). Which grey-white pair of numbers does he need to swap?`,
        visual: {
          component: "FunctionTable",
          rendererVersion: "1.0.0",
          ariaLabelAr: "جدول أعداد المربعات الرمادية والبيضاء المطلوب موازنتها بتبديل واحد",
          preserveLtrCoordinates: true,
          data: {
            headers: ["المجموعة", "الأعداد"],
            rows: [
              ["الرمادية", pickCfg.grey.join("  |  ")],
              ["البيضاء", pickCfg.white.join("  |  ")],
            ],
            captionAr: "تبديل عدد واحد من كل مجموعة لتتساوى المجاميع",
            captionEn: "Swap one pair to equalize both sums",
          },
        },
        options,
        correctOptionId,
        parameters: { mode, grey: pickCfg.grey, white: pickCfg.white },
        summaryAr: `مجموع الرمادية = ${sumG} ومجموع البيضاء = ${sumW}، فالفرق بينهما ${sumW - sumG}؛ نحتاج تبديل عددين الفرق بينهما ${needDiff}، وهما ${ansG} و${ansW}.`,
        summaryEn: `Grey sum = ${sumG}, white sum = ${sumW}. We need a swap with difference (${sumW} - ${sumG})/2 = ${needDiff}, which is (${ansG}, ${ansW}).`,
        stepsAr: [
          `مجموع المربعات الرمادية = ${sumG}، ومجموع المربعات البيضاء = ${sumW}.`,
          `ليتساوى المجموعان يجب أن يصبح كل منهما (${sumG} + ${sumW}) ÷ 2 = ${(sumG + sumW) / 2}.`,
          `إذن نزيد الرمادية بمقدار ${needDiff} وننقص البيضاء بمقدار ${needDiff}، بالتبديل بين ${ansG} و${ansW}.`,
        ],
        stepsEn: [
          `Grey sum = ${sumG}, white sum = ${sumW}, target sum = ${(sumG + sumW) / 2}.`,
          `Swap difference needed = ${needDiff} → swap ${ansG} and ${ansW}.`,
        ],
        hintsAr: [
          `احسب مجموع الأعداد الرمادية ومجموع الأعداد البيضاء.`,
          `أوجد الفرق بين المجموعين ثم اقسمه على 2.`,
          `ابحث عن عدد أبيض وعدد رمادي الفرق بينهما يساوي ذلك الناتج.`,
        ],
        hintsEn: [
          `Compute both sums first.`,
          `Halve the difference between the two sums.`,
          `Find the pair whose difference equals that half-difference.`,
        ],
      };
    }

    // Parallel: Two wallets of Dinars — what must be the DIFFERENCE between the two swapped bills?
    const cfg = rng.pick([
      { a: [4, 7, 9, 12], b: [6, 11, 15, 18] },  // sumA=32, sumB=50, diff=9
      { a: [5, 8, 10, 13], b: [7, 12, 14, 19] }, // sumA=36, sumB=52, diff=8
      { a: [3, 6, 9, 12], b: [8, 10, 14, 20] },  // sumA=30, sumB=52, diff=11
      { a: [6, 8, 11, 15], b: [9, 13, 17, 21] }, // sumA=40, sumB=60, diff=10
      { a: [2, 5, 9, 14], b: [6, 10, 13, 15] },  // sumA=30, sumB=44, diff=7
      { a: [5, 7, 12, 16], b: [8, 11, 15, 18] }, // sumA=40, sumB=52, diff=6
    ]);
    const sumA = cfg.a.reduce((s, x) => s + x, 0);
    const sumB = cfg.b.reduce((s, x) => s + x, 0);
    const ans = (sumB - sumA) / 2;
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [sumB - sumA, ans - 2, ans - 1, ans + 1, ans + 2],
      minAllowed: 2,
      maxAllowed: 30,
      formatAr: (n) => arCount(n, AR_NOUNS.dinar),
      formatEn: (n) => `${n} Dinars`,
    });
    return {
      scenarioId: "parallel_dinar_swap_diff",
      promptAr: `في المحفظة الأولى أربع بطاقات مالية قيمها (${cfg.a.join("، ")}) ديناراً، وفي المحفظة الثانية أربع بطاقات قيمها (${cfg.b.join("، ")}) ديناراً. إذا أردنا تبديل بطاقة واحدة من المحفظة الأولى ببطاقة واحدة من المحفظة الثانية ليتساوى مجموع القيم في المحفظتين، فكم يجب أن يكون الفرق بين قيمتَي البطاقتين المتبادلتين؟`,
      promptEn: `Wallet 1 holds four Dinar cards (${cfg.a.join(", ")}) and Wallet 2 holds (${cfg.b.join(", ")}). To equalize both wallets by swapping one card from each, what must be the difference between the two swapped cards?`,
      visual: {
        component: "FunctionTable",
        rendererVersion: "1.0.0",
        ariaLabelAr: "محفظتان تحتويان على بطاقات مالية بالدينار",
        preserveLtrCoordinates: true,
        data: {
          headers: ["المحفظة", "البطاقات (دينار)"],
          rows: [
            ["الأولى", cfg.a.join(" , ")],
            ["الثانية", cfg.b.join(" , ")],
          ],
          captionAr: "ما الفرق بين البطاقتين المتبادلتين لتتساوى المحفظتان؟",
          captionEn: "Difference between swapped cards to equalize sums",
        },
      },
      options,
      correctOptionId,
      parameters: { mode, a: cfg.a, b: cfg.b },
      summaryAr: `الفرق بين مجموعي المحفظتين هو ${sumB} − ${sumA} = ${sumB - sumA} ديناراً، فيكون الفرق بين البطاقتين المتبادلتين نصف ذلك أي ${arCount(ans, AR_NOUNS.dinar)}.`,
      summaryEn: `Sum difference is ${sumB - sumA}, so the swapped cards must differ by ${ans} Dinars.`,
      stepsAr: [
        `مجموع المحفظة الأولى = ${sumA} ديناراً، ومجموع الثانية = ${sumB} ديناراً.`,
        `الفرق بين المحفظتين = ${sumB} − ${sumA} = ${sumB - sumA} ديناراً.`,
        `تبديل بطاقتين الفرق بينهما (ف) يغيّر الفارق بين المجموعين بمقدار 2ف، إذن ف = ${sumB - sumA} ÷ 2 = ${ans}.`,
      ],
      stepsEn: [
        `Wallet 1 sum = ${sumA}, Wallet 2 sum = ${sumB}, difference = ${sumB - sumA}.`,
        `Swapping cards differing by d changes the gap by 2d → d = ${ans}.`,
      ],
      hintsAr: [
        `احسب مجموع كل محفظة على حدة.`,
        `تذكّر أن التبديل ينقص الكبيرة ويزيد الصغيرة في الوقت نفسه!`,
        `اقسم الفرق بين المجموعين على 2.`,
      ],
      hintsEn: [
        `Find the sum of each wallet.`,
        `Swapping reduces one sum and increases the other simultaneously.`,
        `Divide the difference of sums by 2.`,
      ],
    };
  },
  solve(p) {
    if (p.mode === "official") {
      const grey = p.grey as number[];
      const white = p.white as number[];
      const sumG = grey.reduce((s, x) => s + x, 0);
      const sumW = white.reduce((s, x) => s + x, 0);
      const diff = (sumW - sumG) / 2;
      for (let i = 0; i < grey.length; i++) {
        for (let j = 0; j < white.length; j++) {
          if (white[j] - grey[i] === diff) return `${grey[i]}-${white[j]}`;
        }
      }
      return "";
    }
    const a = p.a as number[];
    const b = p.b as number[];
    return String((b.reduce((s, x) => s + x, 0) - a.reduce((s, x) => s + x, 0)) / 2);
  },
});

// Source: Kangaroo KSA 2022 Benjamin Q12
const KSA_L3_T4_11 = makeKangarooTemplate({
  templateId: "KSA-L3-T4-11",
  axis: "NUM",
  points: 4,
  build(rng) {
    const mode = rng.pick(["official", "parallel"] as const);
    if (mode === "official") {
      const cfg = rng.pick([
        { start: 12, down: 3, up: 3, right: 2, left: 3, mV: 4, mH: 2 }, // official 2022 Q12 => 12/2 = 6!
        { start: 18, down: 4, up: 3, right: 2, left: 3, mV: 2, mH: 3 }, // 18 * 2 / 3 = 12
        { start: 15, down: 3, up: 2, right: 2, left: 3, mV: 4, mH: 3 }, // 15 * 4 / 3 = 20
        { start: 24, down: 2, up: 3, right: 3, left: 2, mV: 4, mH: 2 }, // 24 / 4 * 2 = 12
        { start: 16, down: 4, up: 4, right: 4, left: 2, mV: 3, mH: 2 }, // 16 * 4 = 64
        { start: 20, down: 3, up: 2, right: 1, left: 3, mV: 3, mH: 2 }, // 20 * 3 / 4 = 15
      ]);
      const ans =
        (cfg.start * Math.pow(cfg.mV, Math.max(0, cfg.down - cfg.up)) * Math.pow(cfg.mH, Math.max(0, cfg.right - cfg.left))) /
        (Math.pow(cfg.mV, Math.max(0, cfg.up - cfg.down)) * Math.pow(cfg.mH, Math.max(0, cfg.left - cfg.right)));
      const { options, correctOptionId } = buildFiveNumericOptions({
        rng,
        correct: ans,
        pedagogicalDistractors: [cfg.start, ans * 2, Math.max(1, Math.floor(ans / 2)), ans + 4, ans + 6],
        minAllowed: 2,
        maxAllowed: 100,
      });
      return {
        scenarioId: "official_arrow_ops_2022q12",
        promptAr: `بدأت يارا بالعدد ${cfg.start} وتبعت مساراً من الأسهم وفق القواعد: السهم لأسفل (↓) يعني الضرب في ${cfg.mV}، والسهم لأعلى (↑) يعني القسمة على ${cfg.mV}، والسهم لليمين (→) يعني الضرب في ${cfg.mH}، والسهم لليسار (←) يعني القسمة على ${cfg.mH}. إذا احتوى المسار على ${cfg.down} أسهم لأسفل و${cfg.up} أسهم لأعلى و${cfg.right} أسهم لليمين و${cfg.left} أسهم لليسار، فما العدد الذي ستصل إليه في النهاية؟`,
        promptEn: `Yara starts with ${cfg.start} and follows arrows: ↓ means ×${cfg.mV}, ↑ means ÷${cfg.mV}, → means ×${cfg.mH}, and ← means ÷${cfg.mH}. The path has ${cfg.down} down, ${cfg.up} up, ${cfg.right} right, and ${cfg.left} left arrows. What number does she finish with?`,
        visual: {
          component: "MathCard",
          rendererVersion: "1.0.0",
          ariaLabelAr: `قواعد الأسهم الأربعة والعدد الابتدائي ${cfg.start}`,
          preserveLtrCoordinates: true,
          data: {
            badgeAr: "إلغاء العمليات المتعاكسة",
            badgeEn: "Cancelling Inverse Operations",
            lines: [
              `Start = ${cfg.start}`,
              `↓ (×${cfg.mV}): ${cfg.down}   |   ↑ (÷${cfg.mV}): ${cfg.up}`,
              `→ (×${cfg.mH}): ${cfg.right}   |   ← (÷${cfg.mH}): ${cfg.left}`,
            ],
          },
        },
        options,
        correctOptionId,
        parameters: { mode, start: cfg.start, down: cfg.down, up: cfg.up, right: cfg.right, left: cfg.left, mV: cfg.mV, mH: cfg.mH },
        summaryAr: `كل سهم لأسفل يلغي سهماً لأعلى، وكل سهم لليمين يلغي سهماً لليسار؛ وبعد الاختصار نصل من ${cfg.start} إلى ${ans}.`,
        summaryEn: `Opposite arrows cancel out! Applying only the net arrows to ${cfg.start} yields ${ans}.`,
        stepsAr: [
          `نختصر الأسهم المتعاكسة رأسياً (↓ مع ↑) وأفقياً (→ مع ←).`,
          `الفرق الرأسي: ${cfg.down - cfg.up}، والفرق الأفقي: ${cfg.right - cfg.left}.`,
          `بتطبيق العمليات الصافية على ${cfg.start} نحصل على ${ans}.`,
        ],
        stepsEn: [
          `Cancel opposite vertical arrows (↓ vs ↑) and horizontal arrows (→ vs ←).`,
          `Apply only the remaining net operations to ${cfg.start} to get ${ans}.`,
        ],
        hintsAr: [
          `لا داعي لتنفيذ الأسهم واحداً تلو الآخر، فالضرب والقسمة المتعاكسان يلغيان بعضهما!`,
          `عدّ كم سهماً يتبقى بعد إلغاء كل سهم مع معاكسه.`,
          `طبّق الأسهم المتبقية فقط على العدد ${cfg.start}.`,
        ],
        hintsEn: [
          `Each ↓ cancels one ↑, and each → cancels one ←.`,
          `Find the net leftover arrows.`,
          `Apply only the leftover arrows to ${cfg.start}.`,
        ],
      };
    }

    // Parallel: Reversed ask — given final result `end`, find starting number!
    const cfg = rng.pick([
      { start: 12, down: 4, up: 3, right: 2, left: 3, mV: 3, mH: 2 }, // end = 12 * 3 / 2 = 18
      { start: 16, down: 3, up: 2, right: 2, left: 4, mV: 5, mH: 2 }, // end = 16 * 5 / 4 = 20
      { start: 18, down: 2, up: 3, right: 4, left: 2, mV: 3, mH: 2 }, // end = 18 / 3 * 4 = 24
      { start: 15, down: 4, up: 3, right: 3, left: 4, mV: 4, mH: 3 }, // end = 15 * 4 / 3 = 20
      { start: 24, down: 3, up: 4, right: 3, left: 2, mV: 4, mH: 3 }, // end = 24 / 4 * 3 = 18
      { start: 10, down: 3, up: 1, right: 2, left: 3, mV: 3, mH: 2 }, // end = 10 * 9 / 2 = 45
    ]);
    const end =
      (cfg.start * Math.pow(cfg.mV, Math.max(0, cfg.down - cfg.up)) * Math.pow(cfg.mH, Math.max(0, cfg.right - cfg.left))) /
      (Math.pow(cfg.mV, Math.max(0, cfg.up - cfg.down)) * Math.pow(cfg.mH, Math.max(0, cfg.left - cfg.right)));
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: cfg.start,
      pedagogicalDistractors: [end, cfg.start + 4, cfg.start - 4, cfg.start + 6, cfg.start * 2],
      minAllowed: 4,
      maxAllowed: 70,
    });
    return {
      scenarioId: "parallel_arrow_reverse",
      promptAr: `اختار عمر عدداً سرياً ثم نفّذ مسار أسهم فيه ${cfg.down} أسهم لأسفل (×${cfg.mV}) و${cfg.up} أسهم لأعلى (÷${cfg.mV}) و${cfg.right} أسهم لليمين (×${cfg.mH}) و${cfg.left} أسهم لليسار (÷${cfg.mH})، فحصل في النهاية على العدد ${end}. ما العدد السري الذي بدأ به عمر؟`,
      promptEn: `Omar picked a secret number and followed ${cfg.down} down (×${cfg.mV}), ${cfg.up} up (÷${cfg.mV}), ${cfg.right} right (×${cfg.mH}), and ${cfg.left} left (÷${cfg.mH}) arrows, finishing with ${end}. What was his starting number?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `عكس مسار الأسهم للوصول من الناتج ${end} إلى العدد الابتدائي`,
        preserveLtrCoordinates: true,
        data: {
          badgeAr: "العمل العكسي لإيجاد البداية",
          badgeEn: "Work Backwards",
          lines: [
            `Start = ?  ──▶  End = ${end}`,
            `↓ (×${cfg.mV}): ${cfg.down}  |  ↑ (÷${cfg.mV}): ${cfg.up}`,
            `→ (×${cfg.mH}): ${cfg.right}  |  ← (÷${cfg.mH}): ${cfg.left}`,
          ],
        },
      },
      options,
      correctOptionId,
      parameters: { mode, end, down: cfg.down, up: cfg.up, right: cfg.right, left: cfg.left, mV: cfg.mV, mH: cfg.mH },
      summaryAr: `بعد اختصار الأسهم المتعاكسة ثم عكس العمليات الصافية على الناتج ${end} نجد أن العدد الابتدائي كان ${cfg.start}.`,
      summaryEn: `Cancel opposite arrows, then invert the net operations on ${end} to recover ${cfg.start}.`,
      stepsAr: [
        `نختصر كل سهم مع معاكسه لتبقى العمليات الصافية فقط.`,
        `نعكس العمليات الصافية (الضرب يصبح قسمة والقسمة تصبح ضرباً) بدءاً من ${end}.`,
        `نجد أن العدد الابتدائي = ${cfg.start}.`,
      ],
      stepsEn: [
        `Cancel matching opposite arrows.`,
        `Invert the remaining net operations starting from ${end} to obtain ${cfg.start}.`,
      ],
      hintsAr: [
        `ألغِ أولاً الأسهم المتعاكسة (↓ مع ↑) و(→ مع ←).`,
        `الآن اعكس العمليات المتبقية للعودة من ${end} إلى البداية.`,
        `تحقّق من إجابتك بالتعويض للأمام.`,
      ],
      hintsEn: [
        `Cancel opposite arrows first.`,
        `Reverse the leftover operations starting from ${end}.`,
        `Verify by running forward from your answer.`,
      ],
    };
  },
  solve(p) {
    const down = Number(p.down);
    const up = Number(p.up);
    const right = Number(p.right);
    const left = Number(p.left);
    const mV = Number(p.mV);
    const mH = Number(p.mH);
    const num = Math.pow(mV, Math.max(0, down - up)) * Math.pow(mH, Math.max(0, right - left));
    const den = Math.pow(mV, Math.max(0, up - down)) * Math.pow(mH, Math.max(0, left - right));
    if (p.mode === "official") {
      return String((Number(p.start) * num) / den);
    }
    return String((Number(p.end) * den) / num);
  },
});

// Source: Kangaroo KSA 2022 Benjamin Q14
const KSA_L3_T4_12 = makeKangarooTemplate({
  templateId: "KSA-L3-T4-12",
  axis: "MEA",
  points: 4,
  build(rng) {
    const mode = rng.pick(["official", "parallel"] as const);
    if (mode === "official") {
      const cfg = rng.pick([
        { a: 1, b: 2, c: 4, hCm: 25 }, // official 2022 Q14: 1m height -> 25cm (1/4), rotated to 4m height -> 100 cm!
        { a: 1, b: 2, c: 3, hCm: 20 }, // 20% of 300 = 60 cm
        { a: 1, b: 3, c: 4, hCm: 30 }, // 30% of 400 = 120 cm
        { a: 2, b: 3, c: 4, hCm: 50 }, // 50/200 = 1/4 of 400 = 100 cm
        { a: 2, b: 3, c: 5, hCm: 40 }, // 40/200 = 1/5 of 500 = 100 cm
        { a: 1, b: 2, c: 5, hCm: 15 }, // 15% of 500 = 75 cm
      ]);
      const ans = (cfg.hCm * cfg.c) / cfg.a;
      const { options, correctOptionId } = buildFiveNumericOptions({
        rng,
        correct: ans,
        pedagogicalDistractors: [cfg.hCm, ans / 2, ans + 25, ans - 25, (cfg.hCm * cfg.b) / cfg.a],
        minAllowed: 15,
        maxAllowed: 200,
        formatAr: (n) => (n === 100 ? "100 سم (1 م)" : `${n} سم`),
        formatEn: (n) => (n === 100 ? "100 cm (1 m)" : `${n} cm`),
      });
      return {
        scenarioId: "official_water_tank_2022q14",
        promptAr: `خزان ماء مغلق على شكل متوازي مستطيلات أبعاده ${cfg.a} م × ${cfg.b} م × ${cfg.c} م، موضوع أفقياً بحيث ارتفاعه ${cfg.a} م وفيه ماء ارتفاعه ${cfg.hCm} سم. إذا أدرنا الخزان ليقف عمودياً على القاعدة (${cfg.a} م × ${cfg.b} م) فيصبح ارتفاعه ${cfg.c} م، فكم سيصبح ارتفاع الماء بالسنتيمتر؟`,
        promptEn: `A sealed rectangular water tank has dimensions ${cfg.a}m × ${cfg.b}m × ${cfg.c}m. Lying with height ${cfg.a}m, it holds water to a depth of ${cfg.hCm} cm. When turned onto its ${cfg.a}m × ${cfg.b}m base (height ${cfg.c}m), what is the new water depth in cm?`,
        visual: {
          component: "MathCard",
          rendererVersion: "1.0.0",
          ariaLabelAr: `خزان ماء أبعاده ${cfg.a} في ${cfg.b} في ${cfg.c} متر يتغير ارتفاع مائه عند تدويره`,
          preserveLtrCoordinates: true,
          data: {
            badgeAr: "ثبات نسبة حجم الماء عند تدوير الخزان",
            badgeEn: "Constant Volume Fraction",
            lines: [
              `Tank: ${cfg.a} m × ${cfg.b} m × ${cfg.c} m`,
              `Before: height = ${cfg.a * 100} cm, water = ${cfg.hCm} cm`,
              `After: height = ${cfg.c * 100} cm, water = ? cm`,
            ],
          },
        },
        options,
        correctOptionId,
        parameters: { mode, a: cfg.a, c: cfg.c, hCm: cfg.hCm },
        summaryAr: `نسبة حجم الماء إلى حجم الخزان ثابتة وتساوي ${cfg.hCm} / ${cfg.a * 100}؛ وعندما يصبح الارتفاع ${cfg.c * 100} سم يكون ارتفاع الماء = ${ans} سم.`,
        summaryEn: `The filled fraction (${cfg.hCm}/${cfg.a * 100}) stays constant, giving ${cfg.hCm} × (${cfg.c}/${cfg.a}) = ${ans} cm.`,
        stepsAr: [
          `نسبة ارتفاع الماء إلى ارتفاع الخزان الأصلي = ${cfg.hCm} ÷ ${cfg.a * 100}.`,
          `عند تدوير الخزان تبقى نسبة امتلاء الخزان نفسها.`,
          `ارتفاع الماء الجديد = (${cfg.hCm} ÷ ${cfg.a * 100}) × ${cfg.c * 100} = ${cfg.hCm} × ${cfg.c} ÷ ${cfg.a} = ${ans} سم.`,
        ],
        stepsEn: [
          `Water fills ${cfg.hCm}/${cfg.a * 100} of the tank volume.`,
          `New depth = (${cfg.hCm}/${cfg.a}) × ${cfg.c} = ${ans} cm.`,
        ],
        hintsAr: [
          `كم نسبة ارتفاع الماء من ارتفاع الخزان في الوضع الأول؟`,
          `تلك النسبة نفسها تمثّل نسبة ارتفاع الماء في الوضع الجديد!`,
          `اضرب ${cfg.hCm} في (${cfg.c} ÷ ${cfg.a}).`,
        ],
        hintsEn: [
          `What fraction of the tank's height is filled initially?`,
          `The same fraction of the new height (${cfg.c} m) will be filled.`,
          `Multiply ${cfg.hCm} by ${cfg.c}/${cfg.a}.`,
        ],
      };
    }

    // Parallel: Reversed ask — given depth after rotating onto smallest base, find depth when laid flat!
    const cfg = rng.pick([
      { a: 1, b: 2, c: 4, newH: 80 },  // old = 20
      { a: 1, b: 3, c: 5, newH: 100 }, // old = 20
      { a: 2, b: 3, c: 6, newH: 90 },  // old = 30
      { a: 1, b: 2, c: 3, newH: 75 },  // old = 25
      { a: 2, b: 4, c: 5, newH: 100 }, // old = 40
      { a: 1, b: 2, c: 4, newH: 120 }, // old = 30
    ]);
    const ans = (cfg.newH * cfg.a) / cfg.c;
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [ans - 5, ans + 5, ans + 10, cfg.newH / 2, ans * 2],
      minAllowed: 10,
      maxAllowed: 90,
      formatAr: (n) => `${n} سم`,
      formatEn: (n) => `${n} cm`,
    });
    return {
      scenarioId: "parallel_tank_reverse",
      promptAr: `خزان ماء مغلق أبعاده ${cfg.a} م × ${cfg.b} م × ${cfg.c} م واقفٌ بحيث ارتفاعه ${cfg.c} م، وارتفاع الماء فيه ${cfg.newH} سم. إذا أملناه ليستقر أفقياً فيصبح ارتفاعه ${cfg.a} م، فكم سيصبح ارتفاع الماء بالسنتيمتر؟`,
      promptEn: `A sealed ${cfg.a}m × ${cfg.b}m × ${cfg.c}m tank stands upright with height ${cfg.c}m and water depth ${cfg.newH} cm. If tilted flat so its height becomes ${cfg.a}m, what will the water depth be in cm?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `تدوير خزان من ارتفاع ${cfg.c} متر إلى ارتفاع ${cfg.a} متر`,
        preserveLtrCoordinates: true,
        data: {
          badgeAr: "من الوضع الرأسي إلى الأفقي",
          badgeEn: "Upright to Flat Tank",
          lines: [
            `Upright: height = ${cfg.c * 100} cm, water = ${cfg.newH} cm`,
            `Flat: height = ${cfg.a * 100} cm, water = ? cm`,
          ],
        },
      },
      options,
      correctOptionId,
      parameters: { mode, a: cfg.a, c: cfg.c, newH: cfg.newH },
      summaryAr: `نسبة الامتلاء ثابتة (${cfg.newH} / ${cfg.c * 100})، لذا ارتفاع الماء في الوضع الأفقي = ${cfg.newH} × ${cfg.a} ÷ ${cfg.c} = ${ans} سم.`,
      summaryEn: `Constant fill ratio gives ${cfg.newH} × (${cfg.a}/${cfg.c}) = ${ans} cm.`,
      stepsAr: [
        `نسبة الماء = ${cfg.newH} ÷ ${cfg.c * 100}.`,
        `عندما يصبح الارتفاع ${cfg.a * 100} سم يكون ارتفاع الماء = ${cfg.newH} × ${cfg.a} ÷ ${cfg.c} = ${ans} سم.`,
      ],
      stepsEn: [
        `Fill fraction = ${cfg.newH} / ${cfg.c * 100}.`,
        `New depth = ${cfg.newH} × ${cfg.a} / ${cfg.c} = ${ans} cm.`,
      ],
      hintsAr: [
        `بكم مرة قلّ ارتفاع الخزان عند إمالته؟ (بمقدار ${cfg.c}/${cfg.a}).`,
        `ارتفاع الماء يقلّ بالنسبة نفسها!`,
        `احسب ${cfg.newH} × ${cfg.a} ÷ ${cfg.c}.`,
      ],
      hintsEn: [
        `The height scales by ${cfg.a}/${cfg.c}.`,
        `Water depth scales by the exact same ratio.`,
        `Compute ${cfg.newH} × ${cfg.a} ÷ ${cfg.c}.`,
      ],
    };
  },
  solve(p) {
    if (p.mode === "official") {
      return String((Number(p.hCm) * Number(p.c)) / Number(p.a));
    }
    return String((Number(p.newH) * Number(p.a)) / Number(p.c));
  },
});

// Source: Kangaroo KSA 2022 Benjamin Q19
const KSA_L3_T4_13 = makeKangarooTemplate({
  templateId: "KSA-L3-T4-13",
  axis: "NUM",
  points: 4,
  build(rng) {
    const mode = rng.pick(["official", "parallel"] as const);
    if (mode === "official") {
      // 2022 Q19: 4 dogs with distinct positive integer weights, total T, 2nd heaviest = w2.
      // Force w3 uniquely: T = (w2 + 1) + w2 + 2 + 1 = 2*w2 + 4 => w3 MUST be 2!
      // Wait: if w1 >= w2+1 and w4 >= 1, then w3 <= T - (w2+1) - w2 - 1 = 2, and w3 > w4 >= 1 => w3 >= 2 => w3 = 2!
      // Can we also vary the forced w3? Wait: if w4 >= 1 and w1 >= w2+1, max sum of (w3+w4) is T - 2*w2 - 1.
      // If T = 2*w2 + 4 -> w3+w4 <= 3, since w3 > w4 >= 1 -> ONLY (2, 1) -> w3 = 2!
      // What if we specify minimum weight is `minW` (e.g., each dog weighs at least `m` kg, m in {1, 2, 3, 4, 5})?
      // YES!! If each weighs at least m kg, w4 >= m, w3 >= m+1, w1 >= w2+1, and T = (w2+1) + w2 + (m+1) + m = 2*w2 + 2*m + 2 => w3 is UNIQUELY m+1!
      const cfg = rng.pick([
        { w2: 28, minW: 1 }, // official 2022 Q19: total=60, w2=28, min=1 => w3=2!
        { w2: 25, minW: 2 }, // total=56, min=2 => w3=3
        { w2: 30, minW: 3 }, // total=68, min=3 => w3=4
        { w2: 22, minW: 4 }, // total=54, min=4 => w3=5
        { w2: 35, minW: 5 }, // total=82, min=5 => w3=6
        { w2: 20, minW: 2 }, // total=46, min=2 => w3=3
      ]);
      const total = 2 * cfg.w2 + 2 * cfg.minW + 2;
      const ans = cfg.minW + 1;
      const { options, correctOptionId } = buildFiveNumericOptions({
        rng,
        correct: ans,
        pedagogicalDistractors: [ans + 1, ans + 2, ans + 3, ans + 4, cfg.minW],
        minAllowed: cfg.minW,
        maxAllowed: ans + 10,
        formatAr: (n) => `${n} كغم`,
        formatEn: (n) => `${n} kg`,
      });
      const minCondAr = cfg.minW === 1 ? "أعداد صحيحة موجبة مختلفة" : `أعداد صحيحة مختلفة لا يقلّ أيّ منها عن ${cfg.minW} كغم`;
      const minCondEn = cfg.minW === 1 ? "distinct positive integer weights" : `distinct integer weights of at least ${cfg.minW} kg each`;
      return {
        scenarioId: "official_four_dogs_2022q19",
        promptAr: `لدى ليلى 4 كلاب أوزانها ${minCondAr} من الكيلوغرامات، ومجموع أوزانها يساوي ${total} كغم. إذا كان وزن ثاني أثقل كلب هو ${cfg.w2} كغم، فما وزن ثالث أثقل كلب؟`,
        promptEn: `Laila has 4 dogs with ${minCondEn} (in kg) totaling ${total} kg. The second heaviest dog weighs ${cfg.w2} kg. How heavy is the third heaviest dog?`,
        visual: {
          component: "BalancePairs",
          rendererVersion: "1.0.0",
          ariaLabelAr: `أربعة أوزان مختلفة مجموعها ${total} وثانيها ${cfg.w2}`,
          preserveLtrCoordinates: true,
          data: {
            scales: [
              { items: ["rect", "tri"], weightLabel: `w1 > ${cfg.w2}` },
              { items: ["circ", "star"], weightLabel: `Total = ${total} kg` },
            ],
            captionAr: `w1 > ${cfg.w2} > w3 > w4 ≥ ${cfg.minW}`,
            captionEn: `w1 > ${cfg.w2} > w3 > w4 ≥ ${cfg.minW}`,
          },
        },
        options,
        correctOptionId,
        parameters: { mode, total, w2: cfg.w2, minW: cfg.minW },
        summaryAr: `أثقل كلب لا يقل عن ${cfg.w2 + 1} كغم وأخف كلب لا يقل عن ${cfg.minW} كغم؛ إذن المتبقي لثالث أثقل كلب لا يزيد على ${total} − (${cfg.w2 + 1} + ${cfg.w2} + ${cfg.minW}) = ${ans} كغم، ولا يقل عنه أيضاً، فهو ${ans} كغم.`,
        summaryEn: `Since w1 ≥ ${cfg.w2 + 1} and w4 ≥ ${cfg.minW}, w3 ≤ ${total} - ${cfg.w2 + 1} - ${cfg.w2} - ${cfg.minW} = ${ans}, and w3 > w4 forces w3 = ${ans} kg.`,
        stepsAr: [
          `لأن الأوزان أعداد صحيحة مختلفة: أثقل كلب ≥ ${cfg.w2 + 1} كغم، وأخف كلب ≥ ${cfg.minW} كغم.`,
          `إذن مجموع الأوزان الثلاثة الأخرى ≥ ${cfg.w2 + 1} + ${cfg.w2} + ${cfg.minW} = ${2 * cfg.w2 + cfg.minW + 1} كغم.`,
          `فيكون وزن ثالث أثقل كلب ≤ ${total} − ${2 * cfg.w2 + cfg.minW + 1} = ${ans} كغم.`,
          `ولأنه أكبر من أخف كلب (${cfg.minW})، فلا خيار وحيداً سوى ${ans} كغم.`,
        ],
        stepsEn: [
          `Heaviest ≥ ${cfg.w2 + 1}, lightest ≥ ${cfg.minW}.`,
          `Remaining weight for 3rd heaviest ≤ ${total} - (${cfg.w2 + 1} + ${cfg.w2} + ${cfg.minW}) = ${ans}.`,
          `Since it must exceed ${cfg.minW}, it is uniquely ${ans} kg.`,
        ],
        hintsAr: [
          `ما أقل وزن ممكن لأثقل كلب إذا كان الثاني ${cfg.w2} كغم؟ (${cfg.w2 + 1} كغم).`,
          `وما أقل وزن ممكن لأخف كلب؟ (${cfg.minW} كغم).`,
          `اطرح مجموع هذه القيم الدنيا من ${total} لتجد الحد الأقصى لثالث أثقل كلب.`,
        ],
        hintsEn: [
          `The heaviest dog weighs at least ${cfg.w2 + 1} kg.`,
          `The lightest weighs at least ${cfg.minW} kg.`,
          `Subtract their minimum sum from ${total}.`,
        ],
      };
    }

    // Parallel: 4 bags of Dinars with distinct integer amounts totaling T; 2nd lightest is w3. Find max heaviest!
    const cfg = rng.pick([
      { total: 50, w3: 5 },  // min others: 1, 5, 6 => max heaviest = 50 - 12 = 38
      { total: 65, w3: 8 },  // min others: 1, 8, 9 => max = 47
      { total: 48, w3: 6 },  // min others: 1, 6, 7 => max = 34
      { total: 72, w3: 9 },  // min others: 1, 9, 10 => max = 52
      { total: 55, w3: 7 },  // min others: 1, 7, 8 => max = 39
      { total: 80, w3: 10 }, // min others: 1, 10, 11 => max = 58
    ]);
    const ans = cfg.total - (1 + cfg.w3 + (cfg.w3 + 1));
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [ans + 1, ans - 1, ans - 2, ans + 2, cfg.total - 3 * cfg.w3],
      minAllowed: 20,
      maxAllowed: 70,
      formatAr: (n) => arCount(n, AR_NOUNS.dinar),
      formatEn: (n) => `${n} Dinars`,
    });
    return {
      scenarioId: "parallel_max_dinar_bag",
      promptAr: `وزّع تاجر ${arCount(cfg.total, AR_NOUNS.dinar, "acc")} على أربعة أكياس بحيث يحتوي كل كيس على عدد صحيح موجب مختلف من الدنانير. إذا كان في ثاني أقل كيس ${arCount(cfg.w3, AR_NOUNS.dinar)}، فما أكبر مبلغ ممكن أن يكون في الكيس الأكبر؟`,
      promptEn: `A merchant splits ${cfg.total} Dinars into 4 bags with distinct positive integer amounts. The second smallest bag holds ${cfg.w3} Dinars. What is the largest possible amount in the biggest bag?`,
      visual: {
        component: "NumberTiles",
        rendererVersion: "1.0.0",
        ariaLabelAr: `أربعة أكياس مجموعها ${cfg.total} ديناراً وثاني أصغرها ${cfg.w3}`,
        preserveLtrCoordinates: true,
        data: {
          tiles: [
            { text: "أصغر ≥ 1", tone: "slate" },
            { text: `${cfg.w3}`, tone: "amber" },
            { text: `> ${cfg.w3}`, tone: "purple" },
            { text: "الأكبر = ?", tone: "emerald" },
          ],
          captionAr: `المجموع الكلي = ${cfg.total} ديناراً`,
          captionEn: `Total = ${cfg.total} Dinars`,
        },
      },
      options,
      correctOptionId,
      parameters: { mode, total: cfg.total, w3: cfg.w3 },
      summaryAr: `لجعل الكيس الأكبر أكبر ما يمكن، نصغّر الأكياس الثلاثة الأخرى إلى 1 و${cfg.w3} و${cfg.w3 + 1}، فيكون الأكبر = ${cfg.total} − ${2 * cfg.w3 + 2} = ${ans} ديناراً.`,
      summaryEn: `Minimize the other three bags to 1, ${cfg.w3}, and ${cfg.w3 + 1}, leaving ${ans} Dinars for the largest.`,
      stepsAr: [
        `أصغر قيمة موجبة للأصغر هي 1 دينار.`,
        `الكيس الثاني هو ${cfg.w3} ديناراً، وأقل قيمة ممكنة للثالث هي ${cfg.w3 + 1} ديناراً.`,
        `أكبر قيمة للكيس الرابع = ${cfg.total} − (1 + ${cfg.w3} + ${cfg.w3 + 1}) = ${ans} ديناراً.`,
      ],
      stepsEn: [
        `Smallest bag ≥ 1, second = ${cfg.w3}, third ≥ ${cfg.w3 + 1}.`,
        `Max largest bag = ${cfg.total} - (1 + ${cfg.w3} + ${cfg.w3 + 1}) = ${ans} Dinars.`,
      ],
      hintsAr: [
        `لتكبير الكيس الرابع، صغّر الأكياس الثلاثة الأخرى قدر الإمكان.`,
        `ما أصغر قيم صحيحة موجبة مختلفة للأكياس الثلاثة الأولى؟`,
        `اطرح مجموعها من ${cfg.total}.`,
      ],
      hintsEn: [
        `Make the other three bags as small as possible.`,
        `Their minimum values are 1, ${cfg.w3}, and ${cfg.w3 + 1}.`,
        `Subtract their sum from ${cfg.total}.`,
      ],
    };
  },
  solve(p) {
    if (p.mode === "official") {
      return String(Number(p.total) - (Number(p.w2) + 1) - Number(p.w2) - Number(p.minW));
    }
    const w3 = Number(p.w3);
    return String(Number(p.total) - (1 + w3 + (w3 + 1)));
  },
});

// Source: Kangaroo KSA 2021 Benjamin Q15 & Kangaroo KSA 2021 Benjamin Q14
const KSA_L3_T4_14 = makeKangarooTemplate({
  templateId: "KSA-L3-T4-14",
  axis: "MEA",
  points: 4,
  build(rng) {
    const mode = rng.pick(["official", "parallel"] as const);
    if (mode === "official") {
      // 2021 Q15: 3 rectangles of same height side-by-side: areas A1, A2, A3; width(1+2) = w12 => find width(2+3)
      const cfg = rng.pick([
        { h: 5, A1: 12, A2: 18, A3: 22 }, // official 2021 Q15: w12 = 6, w23 = 8
        { h: 4, A1: 12, A2: 16, A3: 20 }, // w12 = 7, w23 = 9
        { h: 6, A1: 14, A2: 22, A3: 26 }, // w12 = 6, w23 = 8
        { h: 5, A1: 15, A2: 20, A3: 25 }, // w12 = 7, w23 = 9
        { h: 4, A1: 10, A2: 14, A3: 22 }, // w12 = 6, w23 = 9
        { h: 6, A1: 15, A2: 27, A3: 33 }, // w12 = 7, w23 = 10
      ]);
      const w12 = (cfg.A1 + cfg.A2) / cfg.h;
      const ans = (cfg.A2 + cfg.A3) / cfg.h;
      const { options, correctOptionId } = buildFiveNumericOptions({
        rng,
        correct: ans,
        pedagogicalDistractors: [ans - 2, ans - 1, ans + 1, ans + 2, w12],
        minAllowed: 4,
        maxAllowed: 20,
        formatAr: (n) => `${n} سم`,
        formatEn: (n) => `${n} cm`,
      });
      return {
        scenarioId: "official_three_rects_2021q15",
        promptAr: `ثلاثة مستطيلات متلاصقة جنباً إلى جنب لها الارتفاع نفسه، ومساحاتها على الترتيب من اليسار إلى اليمين هي ${cfg.A1} سم²، و${cfg.A2} سم²، و${cfg.A3} سم². إذا كان طول القطعة AB الممتدة أسفل المستطيلين الأول والثاني يساوي ${w12} سم، فما طول القطعة CD الممتدة أعلى المستطيلين الثاني والثالث؟`,
        promptEn: `Three side-by-side rectangles have the same height, with areas ${cfg.A1}, ${cfg.A2}, and ${cfg.A3} cm² from left to right. If the combined width AB of the first two rectangles is ${w12} cm, what is the combined width CD of the second and third rectangles?`,
        visual: {
          component: "FunctionTable",
          rendererVersion: "1.0.0",
          ariaLabelAr: `ثلاثة مستطيلات بنفس الارتفاع مساحاتها ${cfg.A1} و${cfg.A2} و${cfg.A3}`,
          preserveLtrCoordinates: true,
          data: {
            headers: ["المستطيل 1", "المستطيل 2", "المستطيل 3"],
            rows: [
              [`${cfg.A1} سم²`, `${cfg.A2} سم²`, `${cfg.A3} سم²`],
              [`← AB = ${w12} سم →`, "مشترك", "← CD = ? →"],
            ],
            captionAr: "المستطيلات الثلاثة متساوية الارتفاع",
            captionEn: "All three rectangles share the same height",
          },
        },
        options,
        correctOptionId,
        parameters: { mode, A1: cfg.A1, A2: cfg.A2, A3: cfg.A3, w12 },
        summaryAr: `الارتفاع المشترك = (${cfg.A1} + ${cfg.A2}) ÷ ${w12} = ${cfg.h} سم، ومنه طول CD = (${cfg.A2} + ${cfg.A3}) ÷ ${cfg.h} = ${ans} سم.`,
        summaryEn: `Shared height = (${cfg.A1} + ${cfg.A2}) / ${w12} = ${cfg.h} cm, so CD = (${cfg.A2} + ${cfg.A3}) / ${cfg.h} = ${ans} cm.`,
        stepsAr: [
          `مجموع مساحتَي المستطيلين الأول والثاني = ${cfg.A1} + ${cfg.A2} = ${cfg.A1 + cfg.A2} سم².`,
          `الارتفاع المشترك = ${cfg.A1 + cfg.A2} ÷ ${w12} = ${cfg.h} سم.`,
          `مجموع مساحتَي المستطيلين الثاني والثالث = ${cfg.A2} + ${cfg.A3} = ${cfg.A2 + cfg.A3} سم².`,
          `طول CD = ${cfg.A2 + cfg.A3} ÷ ${cfg.h} = ${ans} سم.`,
        ],
        stepsEn: [
          `Area of left two = ${cfg.A1 + cfg.A2} → shared height h = ${cfg.A1 + cfg.A2} ÷ ${w12} = ${cfg.h} cm.`,
          `Area of right two = ${cfg.A2 + cfg.A3} → CD = ${cfg.A2 + cfg.A3} ÷ ${cfg.h} = ${ans} cm.`,
        ],
        hintsAr: [
          `ادمج المستطيلين الأول والثاني في مستطيل واحد مساحته ${cfg.A1 + cfg.A2} سم².`,
          `اقسم مساحته على عرضه ${w12} سم لإيجاد الارتفاع المشترك.`,
          `اقسم مجموع مساحتَي الثاني والثالث (${cfg.A2 + cfg.A3}) على الارتفاع المشترك.`,
        ],
        hintsEn: [
          `Combine the left two rectangles (area ${cfg.A1 + cfg.A2}, width ${w12}) to find their height.`,
          `Now combine the right two rectangles (area ${cfg.A2 + cfg.A3}).`,
          `Divide by the shared height.`,
        ],
      };
    }

    // Parallel: Kangaroo KSA 2021 Benjamin Q14 (3 overlapping hexagons, each vertex sum = S)
    // Left 4 outer sum = L => shared left edge = S - L.
    // Right 4 outer sum = R => shared right edge = S - R.
    // Middle hexagon has shared left + shared right + topRight (m) + topLeft (?) = S
    // => ? = S - (S - L) - (S - R) - m = L + R - S - m!
    const cfg = rng.pick([
      { S: 30, left4: [3, 6, 1, 2], right4: [4, 6, 9, 4], m: 1 }, // official 2021 Q14: L=12, R=23, m=1 => 12+23-30-1 = 4!
      { S: 30, left4: [4, 5, 2, 3], right4: [5, 7, 6, 4], m: 1 }, // L=14, R=22, m=1 => 5
      { S: 32, left4: [3, 7, 4, 2], right4: [6, 8, 5, 4], m: 1 }, // L=16, R=23, m=1 => 6
      { S: 28, left4: [2, 5, 3, 4], right4: [4, 6, 7, 3], m: 3 }, // L=14, R=20, m=3 => 3
      { S: 35, left4: [5, 6, 4, 3], right4: [7, 8, 6, 5], m: 2 }, // L=18, R=26, m=2 => 7
      { S: 26, left4: [2, 4, 3, 2], right4: [5, 7, 6, 4], m: 2 }, // L=11, R=22, m=2 => 5
    ]);
    const L = cfg.left4.reduce((s, x) => s + x, 0);
    const R = cfg.right4.reduce((s, x) => s + x, 0);
    const ans = L + R - cfg.S - cfg.m;
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [ans - 2, ans - 1, ans + 1, ans + 2, ans + 3],
      minAllowed: 1,
      maxAllowed: 15,
    });
    return {
      scenarioId: "parallel_three_hexagons_2021q14",
      promptAr: `ثلاثة أشكال سداسية متلاصقة (أيسر وأوسط وأيمن)، بحيث يشترك الأوسط مع الأيسر في رأسين، ومع الأيمن في رأسين آخرين. مجموع الأعداد الستة عند رؤوس كل سداسي يساوي ${cfg.S}. الأعداد الأربعة الظاهرة على السداسي الأيسر هي (${cfg.left4.join("، ")})، والأربعة الظاهرة على السداسي الأيمن هي (${cfg.right4.join("، ")})، وفي أعلى السداسي الأوسط العدد ${cfg.m} وبجانبه علامة "؟". ما العدد مكان علامة الاستفهام؟`,
      promptEn: `Three hexagons sit side by side (left, middle, right): the middle shares 2 vertices with the left and 2 vertices with the right. The 6 vertices of each hexagon sum to ${cfg.S}. The 4 outer vertices on the left are (${cfg.left4.join(", ")}), on the right are (${cfg.right4.join(", ")}), and the middle's remaining two vertices are ${cfg.m} and "?". What is "?"?`,
      visual: {
        component: "OverlapRings",
        rendererVersion: "1.0.0",
        ariaLabelAr: `ثلاثة أشكال متداخلة مجموع رؤوس كل منها ${cfg.S}`,
        preserveLtrCoordinates: true,
        data: {
          cards: [String(L), "", `? + ${cfg.m}`, "", String(R)],
          ringSumLabel: `Each hexagon sum = ${cfg.S}`,
          captionAr: `مجموع الأربعة يساراً = ${L} ، ويميناً = ${R}`,
          captionEn: `Left 4 sum = ${L}, Right 4 sum = ${R}`,
        },
      },
      options,
      correctOptionId,
      parameters: { mode, S: cfg.S, left4: cfg.left4, right4: cfg.right4, m: cfg.m },
      summaryAr: `الرأسان المشتركان يساراً مجموعهما ${cfg.S - L} ويميناً مجموعهما ${cfg.S - R}؛ فيكون العدد المجهول = ${cfg.S} − (${cfg.S - L} + ${cfg.S - R} + ${cfg.m}) = ${ans}.`,
      summaryEn: `Shared left pair = ${cfg.S - L}, shared right pair = ${cfg.S - R}. Missing vertex = ${cfg.S} - ${cfg.S - L} - ${cfg.S - R} - ${cfg.m} = ${ans}.`,
      stepsAr: [
        `في السداسي الأيسر مجموع الأعداد الأربعة الظاهرة = ${L}، إذن مجموع الرأسين المشتركين مع الأوسط = ${cfg.S} − ${L} = ${cfg.S - L}.`,
        `في السداسي الأيمن مجموع الأعداد الأربعة الظاهرة = ${R}، إذن مجموع الرأسين المشتركين مع الأوسط = ${cfg.S} − ${R} = ${cfg.S - R}.`,
        `في السداسي الأوسط: ${cfg.S - L} + ${cfg.S - R} + ${cfg.m} + ؟ = ${cfg.S} ⇐ ؟ = ${ans}.`,
      ],
      stepsEn: [
        `Left shared pair = ${cfg.S} - ${L} = ${cfg.S - L}.`,
        `Right shared pair = ${cfg.S} - ${R} = ${cfg.S - R}.`,
        `Middle hexagon: ${cfg.S - L} + ${cfg.S - R} + ${cfg.m} + ? = ${cfg.S} → ? = ${ans}.`,
      ],
      hintsAr: [
        `لا تحتاج معرفة كل رأس مشترك منفرداً؛ يكفيك مجموع كل زوج مشترك!`,
        `أوجد مجموع الزوج المشترك يساراً (${cfg.S} − ${L}) والزوج المشترك يميناً (${cfg.S} − ${R}).`,
        `اطرح المجموعين والعدد ${cfg.m} من ${cfg.S}.`,
      ],
      hintsEn: [
        `You only need the sum of each shared pair, not individual vertices.`,
        `Left shared sum = ${cfg.S} - ${L}; right shared sum = ${cfg.S} - ${R}.`,
        `Subtract both sums and ${cfg.m} from ${cfg.S}.`,
      ],
    };
  },
  solve(p) {
    if (p.mode === "official") {
      const h = (Number(p.A1) + Number(p.A2)) / Number(p.w12);
      return String((Number(p.A2) + Number(p.A3)) / h);
    }
    const L = (p.left4 as number[]).reduce((s, x) => s + x, 0);
    const R = (p.right4 as number[]).reduce((s, x) => s + x, 0);
    return String(L + R - Number(p.S) - Number(p.m));
  },
});

// Source: Kangaroo KSA 2020 Benjamin Q16 & Kangaroo KSA 2025 Benjamin Q11
const KSA_L3_T4_15 = makeKangarooTemplate({
  templateId: "KSA-L3-T4-15",
  axis: "TIM",
  points: 4,
  build(rng) {
    const mode = rng.pick(["official", "parallel"] as const);
    if (mode === "official") {
      // 2020 Q16: Father age F, 3 children ages c1, c2, c3. Votes = age.
      // After t years: F + t < (c1+c2+c3) + 3t  =>  2t > F - sumC  =>  t = floor((F - sumC)/2) + 1
      const cfg = rng.pick([
        { F: 36, kids: [13, 6, 4] },  // official 2020 Q16: sum=23, diff=13 => 2t>13 => t=7!
        { F: 40, kids: [12, 8, 5] },  // sum=25, diff=15 => t=8
        { F: 38, kids: [14, 9, 5] },  // sum=28, diff=10 => t=6
        { F: 42, kids: [15, 7, 6] },  // sum=28, diff=14 => t=8
        { F: 34, kids: [11, 7, 4] },  // sum=22, diff=12 => t=7
        { F: 45, kids: [14, 10, 6] }, // sum=30, diff=15 => t=8
      ]);
      const sumC = cfg.kids[0] + cfg.kids[1] + cfg.kids[2];
      const ans = Math.floor((cfg.F - sumC) / 2) + 1;
      const { options, correctOptionId } = buildFiveNumericOptions({
        rng,
        correct: ans,
        pedagogicalDistractors: [ans - 2, ans - 1, ans + 1, cfg.F - sumC, cfg.F - sumC + 1],
        minAllowed: 2,
        maxAllowed: 20,
        formatAr: (n) => arCount(n, AR_NOUNS.year),
        formatEn: (n) => `${n} years`,
      });
      return {
        scenarioId: "official_kangaroo_vote_2020q16",
        promptAr: `يعيش الكنغر الأب مع أطفاله الثلاثة، وهم يحسمون أيّ قرار بالتصويت بحيث يُحسب لكل فرد عدد أصوات مساوٍ لعمره. إذا كان عمر الأب ${cfg.F} عاماً وأعمار الأبناء ${cfg.kids[0]} و${cfg.kids[1]} و${cfg.kids[2]} أعوام، فبعد كم سنة على الأقل يمكن للأبناء أن يفوزوا في التصويت (بأغلبية صارمة) إذا اتفقوا جميعاً على الرأي نفسه؟`,
        promptEn: `A father kangaroo (aged ${cfg.F}) lives with his three children (aged ${cfg.kids.join(", ")}). Each gets votes equal to their age. After how many years will the children first be able to strictly outvote their father if they all agree?`,
        visual: {
          component: "MathCard",
          rendererVersion: "1.0.0",
          ariaLabelAr: `عمر الأب ${cfg.F} وأعمار الأبناء الثلاثة ${cfg.kids.join(" و")}`,
          preserveLtrCoordinates: true,
          data: {
            badgeAr: "التصويت حسب العمر بعد عدة سنوات",
            badgeEn: "Age-Weighted Voting",
            lines: [
              `Father: ${cfg.F} (+1 / year)`,
              `3 Children: ${cfg.kids.join(" + ")} = ${sumC} (+3 / year)`,
              `When will Children > Father ?`,
            ],
          },
        },
        options,
        correctOptionId,
        parameters: { mode, F: cfg.F, kids: cfg.kids },
        summaryAr: `كل سنة يتقلّص الفارق (${cfg.F - sumC}) بمقدار سنتين لأن مجموع أعمار الأبناء يزيد 3 مقابل 1 للأب؛ فيتجاوزون الأب بعد ${arCount(ans, AR_NOUNS.year)}.`,
        summaryEn: `Each year the gap (${cfg.F - sumC}) shrinks by 2. They strictly pass the father after ${ans} years.`,
        stepsAr: [
          `مجموع أعمار الأبناء الآن = ${cfg.kids.join(" + ")} = ${sumC}، والفارق لصالح الأب = ${cfg.F} − ${sumC} = ${cfg.F - sumC}.`,
          `في كل سنة يزيد الأب 1 ويزيد مجموع الأبناء 3، أي ينقص الفارق بمقدار 2 كل سنة.`,
          `نريد 2 × ن > ${cfg.F - sumC}، وأصغر عدد صحيح يحقق ذلك هو ن = ${ans} سنوات.`,
        ],
        stepsEn: [
          `Children's sum = ${sumC}; initial gap = ${cfg.F} - ${sumC} = ${cfg.F - sumC}.`,
          `Gap shrinks by 3 - 1 = 2 per year.`,
          `Need 2t > ${cfg.F - sumC} → smallest integer t = ${ans} years.`,
        ],
        hintsAr: [
          `اجمع أعمار الأبناء الثلاثة الآن وقارنها بعمر الأب.`,
          `بكم يزيد مجموع أعمار الأبناء كل سنة مقارنةً بعمر الأب؟ (أسرع بسنتين كل سنة).`,
          `ابحث عن أصغر عدد سنوات يجعل مجموعهم أكبر تماماً من عمر الأب.`,
        ],
        hintsEn: [
          `Find the current gap between the father's age and the sum of the children's ages.`,
          `The children catch up by 2 votes every year.`,
          `Find the first year where their votes strictly exceed the father's.`,
        ],
      };
    }

    // Parallel: Kangaroo KSA 2025 Benjamin Q11 (3 turtles race of D km; when T1 finishes, T2 at 1/p, T3 at 1/q)
    const cfg = rng.pick([
      { D: 10, p: 4, q: 5 },  // official 2025 Q11: 10*(1 - 4/5) = 2 km!
      { D: 12, p: 3, q: 4 },  // 12*(1 - 3/4) = 3 km
      { D: 15, p: 3, q: 5 },  // 15*(1 - 3/5) = 6 km
      { D: 20, p: 4, q: 5 },  // 20*(1 - 4/5) = 4 km
      { D: 18, p: 2, q: 3 },  // 18*(1 - 2/3) = 6 km
      { D: 24, p: 3, q: 4 },  // 24*(1 - 3/4) = 6 km
    ]);
    const fracAr = (d: number) => (d === 2 ? "نصف" : d === 3 ? "ثلث" : d === 4 ? "ربع" : "خُمس");
    const ans = Math.round(cfg.D * (1 - cfg.p / cfg.q));
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [ans - 1, ans + 1, ans + 2, ans + 3, cfg.D - ans],
      minAllowed: 1,
      maxAllowed: cfg.D - 1,
      formatAr: (n) => `${n} كم`,
      formatEn: (n) => `${n} km`,
    });
    return {
      scenarioId: "parallel_three_turtles_2025q11",
      promptAr: `تشارك ثلاث سلاحف في سباق طوله ${cfg.D} كيلومترات، وتتحرك كلّ منها بسرعة ثابتة. عند وصول السلحفاة الأولى إلى خط النهاية، تكون السلحفاة الثانية قد قطعت ${fracAr(cfg.p)} المسافة، بينما تكون السلحفاة الثالثة قد قطعت ${fracAr(cfg.q)} المسافة. كم ستبعد السلحفاة الثالثة عن خط النهاية بالكيلومتر عندما تنهي السلحفاة الثانية السباق؟`,
      promptEn: `Three turtles run a ${cfg.D}-km race at constant speeds. When the first finishes, the second has covered 1/${cfg.p} of the distance and the third has covered 1/${cfg.q}. How far from the finish line (in km) will the third turtle be when the second finishes?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `سباق سلاحف طوله ${cfg.D} كم بنسب سرعات ثابتة`,
        preserveLtrCoordinates: true,
        data: {
          badgeAr: "نسبة المسافات بالسرعة الثابتة",
          badgeEn: "Constant-Speed Ratios",
          lines: [
            `Race = ${cfg.D} km`,
            `When T1 = 1:  T2 = 1/${cfg.p} ,  T3 = 1/${cfg.q}`,
            `When T2 = 1:  T3 remaining = ? km`,
          ],
        },
      },
      options,
      correctOptionId,
      parameters: { mode, D: cfg.D, p: cfg.p, q: cfg.q },
      summaryAr: `لتكمل السلحفاة الثانية السباق تحتاج ${cfg.p} أمثال الزمن الأول، وخلاله تقطع الثالثة ${cfg.p}/${cfg.q} من المسافة، فيتبقى لها ${cfg.q - cfg.p}/${cfg.q} من ${cfg.D} كم أي ${ans} كم.`,
      summaryEn: `Turtle 2 takes ${cfg.p}× the time to finish, so Turtle 3 covers ${cfg.p}/${cfg.q} of ${cfg.D} km, leaving ${ans} km.`,
      stepsAr: [
        `لأن السلحفاة الثانية قطعت 1/${cfg.p} المسافة، فإنها تحتاج ${cfg.p} أضعاف ذلك الزمن لإكمال السباق.`,
        `في الزمن نفسه تقطع السلحفاة الثالثة ${cfg.p} × (1/${cfg.q}) = ${cfg.p}/${cfg.q} من المسافة = ${(cfg.D * cfg.p) / cfg.q} كم.`,
        `المسافة المتبقية للسلحفاة الثالثة = ${cfg.D} − ${(cfg.D * cfg.p) / cfg.q} = ${ans} كم.`,
      ],
      stepsEn: [
        `Turtle 2 needs ${cfg.p}× the time to reach the finish line.`,
        `In that time, Turtle 3 covers ${cfg.p}/${cfg.q} × ${cfg.D} = ${(cfg.D * cfg.p) / cfg.q} km.`,
        `Remaining distance = ${cfg.D} - ${(cfg.D * cfg.p) / cfg.q} = ${ans} km.`,
      ],
      hintsAr: [
        `إذا قطعت الثانية 1/${cfg.p} المسافة في زمن (ز)، فكم زمناً تحتاج لتقطع المسافة كاملة؟ (${cfg.p} ز).`,
        `اضرب المسافة التي قطعتها الثالثة (1/${cfg.q}) في ${cfg.p}.`,
        `اطرح ما قطعته الثالثة من المسافة الكلية ${cfg.D} كم.`,
      ],
      hintsEn: [
        `To go from 1/${cfg.p} to 1, multiply the time by ${cfg.p}.`,
        `Multiply Turtle 3's fraction (1/${cfg.q}) by ${cfg.p}.`,
        `Subtract from ${cfg.D} km to find the remaining distance.`,
      ],
    };
  },
  solve(p) {
    if (p.mode === "official") {
      const kids = p.kids as number[];
      const sumC = kids[0] + kids[1] + kids[2];
      return String(Math.floor((Number(p.F) - sumC) / 2) + 1);
    }
    return String(Math.round(Number(p.D) * (1 - Number(p.p) / Number(p.q))));
  },
});

export const KSA_L3_TIER4: readonly TemplateGeneratorModule[] = [
  KSA_L3_T4_01,
  KSA_L3_T4_02,
  KSA_L3_T4_03,
  KSA_L3_T4_04,
  KSA_L3_T4_05,
  KSA_L3_T4_06,
  KSA_L3_T4_07,
  KSA_L3_T4_08,
  KSA_L3_T4_09,
  KSA_L3_T4_10,
  KSA_L3_T4_11,
  KSA_L3_T4_12,
  KSA_L3_T4_13,
  KSA_L3_T4_14,
  KSA_L3_T4_15,
] as const;
