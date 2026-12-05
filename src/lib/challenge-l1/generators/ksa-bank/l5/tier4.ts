/**
 * SUPER MIND CHALLENGE — Level 5 (Junior — Grades 9 & 10 / الثالث المتوسط والرابع الإعدادي)
 * Official Kangaroo KSA Bank (2020–2025) — Tier 4 (15 Distinct Medium 4-Point Templates)
 *
 * Every template preserves authentic official Kangaroo KSA Arabic wording in its primary mode
 * (>= 5 numeric variants) AND provides a parallel-idea mode (>= 5 shifted/reversed variants),
 * generating >= 10 distinct verified questions per template.
 */

import type { TemplateGeneratorModule } from "../../../types";
import { arCount, AR_NOUNS } from "../../../arabic-grammar";
import {
  buildFiveNumericOptions,
  makeKangarooTemplate,
} from "../../upper-factory";

function isPrime(n: number): boolean {
  if (n < 2) return false;
  if (n % 2 === 0) return n === 2;
  for (let i = 3; i * i <= n; i += 2) {
    if (n % i === 0) return false;
  }
  return true;
}

function minDistinctPrimeMean(k: number, minPrime: number): number {
  const primes: number[] = [];
  for (let p = minPrime; p <= 80; p++) {
    if (isPrime(p)) primes.push(p);
  }
  const maxSum = 240;
  const dp: boolean[][] = Array.from({ length: k + 1 }, () =>
    Array(maxSum + 1).fill(false)
  );
  dp[0][0] = true;
  for (const p of primes) {
    for (let c = k; c >= 1; c--) {
      for (let s = maxSum; s >= p; s--) {
        if (dp[c - 1][s - p]) dp[c][s] = true;
      }
    }
  }
  for (let s = k; s <= maxSum; s += k) {
    if (dp[k][s]) return s / k;
  }
  return 0;
}

function solveStairWays(n: number, holes: number[]): number {
  const holeSet = new Set(holes);
  const dp = Array(n + 1).fill(0);
  dp[0] = 1;
  for (let i = 1; i <= n; i++) {
    if (holeSet.has(i)) {
      dp[i] = 0;
    } else {
      dp[i] = dp[i - 1] + (i >= 2 ? dp[i - 2] : 0);
    }
  }
  return dp[n];
}

// Source: Kangaroo KSA 2024 Junior Q14
const KSA_L5_T4_01 = makeKangarooTemplate({
  templateId: "KSA-L5-T4-01",
  axis: "NUM",
  points: 4,
  build(rng) {
    const mode = rng.bool() ? "official" : "parallel";
    // Odd prime pairs (d < m) so Y = 2 * (2d) * (2m) = 8dm has a UNIQUE factorization into 2*(even)*(even)
    const pair = rng.pick([
      { d: 11, m: 23 }, // Y = 2024 (Official 2024 Q14: Mariam=44, daughter=20)
      { d: 11, m: 29 }, // Y = 2552
      { d: 13, m: 23 }, // Y = 2392
      { d: 13, m: 29 }, // Y = 3016
      { d: 13, m: 31 }, // Y = 3224
      { d: 11, m: 31 }, // Y = 2728
      { d: 17, m: 29 }, // Y = 3944
      { d: 17, m: 31 }, // Y = 4216
    ]);
    const product = 8 * pair.d * pair.m;
    const mariamNow = 2 * pair.m - 2;
    const daughterNow = 2 * pair.d - 2;
    const ans = mode === "official" ? mariamNow : daughterNow;

    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [ans - 4, ans - 2, ans + 2, ans + 4, ans + 6],
      minAllowed: 14,
      maxAllowed: 70,
    });

    const isOfficial = mode === "official";
    return {
      scenarioId: mode,
      promptAr: isOfficial
        ? `أنجبت ابنة مريم طفلةً اليوم. بعد عامين سيكون حاصل ضرب أعمار مريم وابنتها وحفيدتها ${product}. إذا كان عمر كلٍّ من مريم وابنتها عدداً زوجياً، فما عمر مريم الآن؟`
        : `أنجبت ابنة مريم طفلةً اليوم. بعد عامين سيكون حاصل ضرب أعمار مريم وابنتها وحفيدتها ${product}. إذا كان عمر كلٍّ من مريم وابنتها عدداً زوجياً، فما عمر ابنة مريم الآن؟`,
      promptEn: isOfficial
        ? `Mariam's daughter gave birth to a baby girl today. In two years' time, the product of the ages of Mariam, her daughter, and her granddaughter will be ${product}. Both Mariam's and her daughter's ages are even numbers. What is Mariam's age now?`
        : `Mariam's daughter gave birth today. In two years' time, the product of the ages of Mariam, her daughter, and her granddaughter will be ${product}. Both Mariam's and her daughter's ages are even numbers. What is her daughter's age now?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `حاصل ضرب أعمار الجدة وابنتها وحفيدتها بعد عامين يساوي ${product}`,
        preserveLtrCoordinates: true,
        data: {
          badgeAr: "تحليل الأعمار إلى عوامل أولية",
          badgeEn: "Age Prime Factorization",
          lines: [
            `2 × (2d) × (2m) = ${product}`,
            `d < m  (odd primes)`,
            isOfficial ? `Mariam now = 2m − 2 = ?` : `Daughter now = 2d − 2 = ?`,
          ],
        },
      },
      options,
      correctOptionId,
      parameters: { mode, product },
      summaryAr: `بتحليل ${product} = 2 × (2×${pair.d}) × (2×${pair.m}) نجد أن عمر ${isOfficial ? `مريم بعد عامين ${2 * pair.m} والآن ${mariamNow}` : `الابنة بعد عامين ${2 * pair.d} والآن ${daughterNow}`}.`,
      summaryEn: `${product} = 2 × ${2 * pair.d} × ${2 * pair.m}, so ${isOfficial ? `Mariam is ${mariamNow}` : `the daughter is ${daughterNow}`} now.`,
      stepsAr: [
        `بعد عامين يكون عمر الحفيدة 2، وعمر الابنة 2d، وعمر مريم 2m.`,
        `نقسم ${product} على 8 فنجد d × m = ${pair.d * pair.m} = ${pair.d} × ${pair.m}.`,
        `بما أن ${pair.d} و${pair.m} عددان أوليان و ${pair.d} < ${pair.m}، إذن عمر الابنة بعد عامين ${2 * pair.d} ومريم ${2 * pair.m}.`,
        `نطرح عامين لنحصل على العمر الآن: ${ans} عاماً.`,
      ],
      stepsEn: [
        `${product} / 8 = ${pair.d * pair.m} = ${pair.d} × ${pair.m}.`,
        `Ages in 2 years: 2, ${2 * pair.d}, ${2 * pair.m} → answer now = ${ans}.`,
      ],
      hintsAr: [
        `كم سيكون عمر الطفلة المولودة اليوم بعد عامين؟`,
        `بما أن عمري مريم وابنتها زوجيان، فالمنتج ${product} يقبل القسمة على 2 × 2 × 2 = 8.`,
        `حلّل ${product / 8} إلى عاملين أوليين ثم لا تنسَ طرح عامين لإيجاد العمر الآن.`,
      ],
      hintsEn: [
        `The baby will be 2 years old in two years.`,
        `Divide ${product} by 8 and factor into two primes.`,
        `Multiply by 2 and subtract 2 years to get the current age.`,
      ],
    };
  },
  solve: (p) => {
    const prod = p.product as number;
    const q = prod / 8;
    let d = 2;
    while (q % d !== 0) d++;
    const m = q / d;
    return String(p.mode === "official" ? 2 * m - 2 : 2 * d - 2);
  },
});

// Source: Kangaroo KSA 2024 Junior Q18
const KSA_L5_T4_02 = makeKangarooTemplate({
  templateId: "KSA-L5-T4-02",
  axis: "SPA",
  points: 4,
  build(rng) {
    const mode = rng.bool() ? "official" : "parallel";
    if (mode === "official") {
      // m1 * 6(n-2)^2 = m2 * (n-2)^3 => n = 6*m1/m2 + 2
      const cfg = rng.pick([
        { m1: 1, m2: 1, labelAr: "يساوي عدد", labelEn: "equals the number of" }, // n=8 (Official 2024 Q18)
        { m1: 2, m2: 1, labelAr: "يساوي نصف عدد", labelEn: "is half the number of" }, // n=14 -> wait: if 1-face = (1/2) * 0-face => 2*6(n-2)^2 = (n-2)^3 => n=14
        { m1: 3, m2: 2, labelAr: "يساوي ثلثي عدد", labelEn: "is two-thirds of the number of" }, // n=11
        { m1: 4, m2: 3, labelAr: "يساوي ثلاثة أرباع عدد", labelEn: "is three-quarters of the number of" }, // n=10
        { m1: 5, m2: 3, labelAr: "يساوي ثلاثة أخماس عدد", labelEn: "is three-fifths of the number of" }, // n=12
        { m1: 1, m2: 2, labelAr: "يساوي ضعف عدد", labelEn: "is twice the number of" }, // n=5
      ]);
      const ans = (6 * cfg.m1) / cfg.m2 + 2;
      const { options, correctOptionId } = buildFiveNumericOptions({
        rng,
        correct: ans,
        pedagogicalDistractors: [ans - 2, ans - 1, ans + 1, ans + 2, ans + 4],
        minAllowed: 3,
        maxAllowed: 20,
      });
      return {
        scenarioId: mode,
        promptAr: `لدى جاسم n³ من المكعبات الصغيرة المتطابقة (حيث n > 2)، صنع منها مكعباً كبيراً وطلَى السطح الخارجي بالكامل. إذا كان عدد المكعبات الصغيرة التي طُلي وجه واحد فقط منها ${cfg.labelAr} المكعبات التي لم يُطلَ أي وجه منها، فما قيمة n؟`,
        promptEn: `Jassem builds an n × n × n cube (n > 2) from small cubes and paints its entire outer surface. If the number of small cubes with exactly 1 painted face ${cfg.labelEn} those with 0 painted faces, what is n?`,
        visual: {
          component: "CubeNetView",
          rendererVersion: "1.0.0",
          ariaLabelAr: `شبكة مكعب كبير مكون من n³ مكعباً صغيراً`,
          preserveLtrCoordinates: true,
          data: {
            captionAr: `مكعب n × n × n مطلي من الخارج`,
            captionEn: `Painted n × n × n cube`,
            faces: [
              { c: 1, r: 0, label: "1", fill: "#DDD6FE" },
              { c: 0, r: 1, label: "2", fill: "#FDE68A" },
              { c: 1, r: 1, label: "3", fill: "#DDD6FE" },
              { c: 2, r: 1, label: "4", fill: "#FDE68A" },
              { c: 3, r: 1, label: "5", fill: "#DDD6FE" },
              { c: 1, r: 2, label: "6", fill: "#A7F3D0" },
            ],
          },
        },
        options,
        correctOptionId,
        parameters: { mode, m1: cfg.m1, m2: cfg.m2 },
        summaryAr: `المعادلة ${cfg.m1} × 6(n − 2)² = ${cfg.m2} × (n − 2)³، وبالقسمة على (n − 2)² > 0 نجد n − 2 = ${ans - 2} ← n = ${ans}.`,
        summaryEn: `${cfg.m1}·6(n − 2)² = ${cfg.m2}(n − 2)³ → n − 2 = ${ans - 2} → n = ${ans}.`,
        stepsAr: [
          `عدد المكعبات ذات الوجه الواحد المطلي = 6(n − 2)².`,
          `عدد المكعبات غير المطلية إطلاقاً (الداخلية) = (n − 2)³.`,
          `من الشرط: ${cfg.m1} × 6(n − 2)² = ${cfg.m2}(n − 2)³ ← n − 2 = ${ans - 2} ← n = ${ans}.`,
        ],
        stepsEn: [`Divide by (n − 2)² > 0 to get n = ${ans}.`],
        hintsAr: [
          `على كل وجه من أوجه المكعب الستة يوجد (n − 2)² مكعب طُلي وجه واحد فقط منها.`,
          `المكعبات الداخلية غير المطلية تشكّل مكعباً أبعاده (n − 2) × (n − 2) × (n − 2).`,
          `اختصر (n − 2)² من طرفي المعادلة لأن n > 2.`,
        ],
        hintsEn: [
          `1-face painted cubes = 6(n − 2)².`,
          `0-face painted cubes = (n − 2)³.`,
          `Cancel (n − 2)² since n > 2.`,
        ],
      };
    }

    // Parallel: 1-face painted = k * (2-face painted) => 6(n-2)^2 = k * 12(n-2) => n = 2k + 2
    const k = rng.pick([2, 3, 4, 5, 6, 7]);
    const ans = 2 * k + 2;
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [ans - 2, ans - 1, ans + 1, ans + 2, 2 * k],
      minAllowed: 4,
      maxAllowed: 22,
    });
    return {
      scenarioId: mode,
      promptAr: `صنع جاسم مكعباً كبيراً من n³ مكعباً صغيراً متطابقاً (n > 2) وطلَى سطحه الخارجي بالكامل. إذا كان عدد المكعبات الصغيرة التي طُلي وجه واحد فقط منها يساوي ${k} أمثال عدد المكعبات التي طُلي وجهان فقط منها، فما قيمة n؟`,
      promptEn: `Jassem builds an n × n × n cube (n > 2) and paints its entire surface. If the number of small cubes with 1 painted face is ${k} times the number with 2 painted faces, what is n?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `معادلة المكعبات ذات الوجه الواحد والوجهين`,
        preserveLtrCoordinates: true,
        data: {
          badgeAr: "الأوجه مقابل الحواف",
          badgeEn: "Face vs Edge Cubes",
          lines: [`1-face = 6(n − 2)²`, `2-face = 12(n − 2)`, `6(n − 2)² = ${k} × 12(n − 2) ⇒ n = ?`],
        },
      },
      options,
      correctOptionId,
      parameters: { mode, k },
      summaryAr: `6(n − 2)² = ${k} × 12(n − 2) ← n − 2 = ${2 * k} ← إذن n = ${ans}.`,
      summaryEn: `6(n − 2)² = 12·${k}(n − 2) → n = ${ans}.`,
      stepsAr: [
        `عدد المكعبات ذات الوجه الواحد = 6(n − 2)²، وذات الوجهين (على الحواف الـ 12) = 12(n − 2).`,
        `نقسم المعادلة 6(n − 2)² = ${12 * k}(n − 2) على 6(n − 2) > 0.`,
        `نجد n − 2 = ${2 * k}، إذن n = ${ans}.`,
      ],
      stepsEn: [`n − 2 = 2×${k} → n = ${ans}.`],
      hintsAr: [
        `المكعب له 12 حرفاً، على كل حرف يوجد (n − 2) مكعب مطلي من وجهين فقط.`,
        `قارن 6(n − 2)² مع ${k} × 12(n − 2).`,
        `اقسم الطرفين على 6(n − 2).`,
      ],
      hintsEn: [
        `A cube has 12 edges, giving 12(n − 2) two-face cubes.`,
        `Set 6(n − 2)² = ${k}·12(n − 2).`,
        `Divide by 6(n − 2).`,
      ],
    };
  },
  solve: (p) => {
    if (p.mode === "official") {
      return String((6 * (p.m1 as number)) / (p.m2 as number) + 2);
    }
    return String(2 * (p.k as number) + 2);
  },
});

// Source: Kangaroo KSA 2024 Junior Q15
const KSA_L5_T4_03 = makeKangarooTemplate({
  templateId: "KSA-L5-T4-03",
  axis: "MEA",
  points: 4,
  build(rng) {
    const mode = rng.bool() ? "official" : "parallel";
    const triple = rng.pick([
      { a: 2, b: 3, c: 6 }, // side=11, perim=33 (Official 2024 Q15!)
      { a: 3, b: 4, c: 5 }, // side=12, perim=36
      { a: 2, b: 5, c: 7 }, // side=14, perim=42
      { a: 4, b: 5, c: 6 }, // side=15, perim=45
      { a: 3, b: 6, c: 8 }, // side=17, perim=51
      { a: 5, b: 7, c: 8 }, // side=20, perim=60
      { a: 4, b: 6, c: 9 }, // side=19, perim=57
    ]);
    const side = triple.a + triple.b + triple.c;
    const perim = 3 * side;
    const ans = mode === "official" ? perim : triple.c;

    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors:
        mode === "official"
          ? [2 * side, 4 * side, perim - 3, perim + 3, perim - 6]
          : [ans - 2, ans - 1, ans + 1, ans + 2, side - triple.a],
      minAllowed: 2,
      maxAllowed: 90,
      formatAr: (n) => `${n} م`,
      formatEn: (n) => `${n} m`,
    });

    const isOfficial = mode === "official";
    return {
      scenarioId: mode,
      promptAr: isOfficial
        ? `اختيرت نقطة P داخل مثلث متطابق الأضلاع، ورُسمت من P ثلاث قطع مستقيمة موازية لأضلاع المثلث (تصل كل قطعة إلى أحد الأضلاع). إذا كانت أطوال هذه القطع هي ${triple.a} م، ${triple.b} م، ${triple.c} م، فما محيط المثلث؟`
        : `اختيرت نقطة P داخل مثلث متطابق الأضلاع محيطه ${perim} متراً، ورُسمت من P ثلاث قطع مستقيمة موازية لأضلاع المثلث. إذا كان طولا قطعتين منها ${triple.a} م و${triple.b} م، فما طول القطعة الثالثة؟`,
      promptEn: isOfficial
        ? `Point P lies inside an equilateral triangle. Three segments parallel to the sides are drawn from P to the sides, with lengths ${triple.a} m, ${triple.b} m, and ${triple.c} m. What is the perimeter of the triangle?`
        : `Point P lies inside an equilateral triangle of perimeter ${perim} m. Three segments parallel to the sides are drawn from P; two of them have lengths ${triple.a} m and ${triple.b} m. What is the length of the third segment?`,
      visual: {
        component: "AngleFigure",
        rendererVersion: "1.0.0",
        ariaLabelAr: `مثلث متطابق الأضلاع داخله ثلاث قطع موازية للأضلاع`,
        preserveLtrCoordinates: true,
        data: {
          figure: "isosceles-tri",
          captionAr: isOfficial
            ? `القطع الموازية: ${triple.a} م، ${triple.b} م، ${triple.c} م`
            : `المحيط = ${perim} م • قطعتان: ${triple.a} م و ${triple.b} م`,
          captionEn: isOfficial
            ? `Parallel segments: ${triple.a}, ${triple.b}, ${triple.c} m`
            : `Perimeter = ${perim} m • segments: ${triple.a}, ${triple.b} m`,
          labels: ["60°", "60°", "60°"],
        },
      },
      options,
      correctOptionId,
      parameters: { mode, a: triple.a, b: triple.b, c: triple.c, perim },
      summaryAr: `مجموع أطوال القطع الثلاث الموازية لأضلاع المثلث المتطابق الأضلاع يساوي طول ضلعه (${side} م)، فيكون ${isOfficial ? `المحيط 3 × ${side} = ${perim} م` : `طول القطعة الثالثة ${side} − ${triple.a} − ${triple.b} = ${ans} م`}.`,
      summaryEn: `The sum of the three parallel segments equals the side length (${side} m), giving ${ans} m.`,
      stepsAr: [
        `عند مدّ القطع الموازية داخل المثلث المتطابق الأضلاع تتشكّل متوازيات أضلاع ومثلثات صغيرة متطابقة الأضلاع.`,
        `ينتج أن طول ضلع المثلث الكبير = مجموع أطوال القطع الثلاث = a + b + c.`,
        isOfficial
          ? `طول الضلع = ${triple.a} + ${triple.b} + ${triple.c} = ${side} م، والمحيط = 3 × ${side} = ${perim} م.`
          : `طول الضلع = ${perim} ÷ 3 = ${side} م، إذن القطعة الثالثة = ${side} − (${triple.a} + ${triple.b}) = ${ans} م.`,
      ],
      stepsEn: [`Side = a + b + c = ${side} m → answer = ${ans} m.`],
      hintsAr: [
        `مدّ إحدى القطع المرسومة من P على استقامتها حتى تقطع ضلعاً آخر للمثلث.`,
        `ستلاحظ تشكّل متوازي أضلاع ومثلث صغير متطابق الأضلاع.`,
        `طول ضلع المثلث الأصلي يساوي تماماً مجموع أطوال القطع الثلاث!`,
      ],
      hintsEn: [
        `Extend one segment through P to form a parallelogram and a small equilateral triangle.`,
        `The side length equals the sum of the three segments.`,
        isOfficial ? `Multiply the side length by 3.` : `Subtract ${triple.a} + ${triple.b} from ${side}.`,
      ],
    };
  },
  solve: (p) => {
    if (p.mode === "official") {
      return String(3 * ((p.a as number) + (p.b as number) + (p.c as number)));
    }
    return String((p.perim as number) / 3 - (p.a as number) - (p.b as number));
  },
});

// Source: Kangaroo KSA 2023 Junior Q13
const KSA_L5_T4_04 = makeKangarooTemplate({
  templateId: "KSA-L5-T4-04",
  axis: "MEA",
  points: 4,
  build(rng) {
    const mode = rng.bool() ? "official" : "parallel";
    const u = rng.pick([4, 5, 6, 7, 8, 9, 10]); // official 2023 Q13 is u=5 -> L=95, largest=45
    const totalLen = 19 * u;
    const smallest = 4 * u;
    const largest = 9 * u;
    const ans = mode === "official" ? largest : largest - smallest;

    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [
        smallest,
        6 * u,
        ans - 3,
        ans + 3,
        ans + 1,
        ans - 1,
      ],
      minAllowed: 10,
      maxAllowed: 110,
      formatAr: (n) => `${n} م`,
      formatEn: (n) => `${n} m`,
    });

    const isOfficial = mode === "official";
    return {
      scenarioId: mode,
      promptAr: isOfficial
        ? `تم قطع سلك طوله ${totalLen} متراً إلى ثلاث قطع بحيث يكون طول كل قطعة أطول من القطعة السابقة بنسبة 50%. ما طول أكبر قطعة؟`
        : `تم قطع سلك طوله ${totalLen} متراً إلى ثلاث قطع بحيث يكون طول كل قطعة أطول من القطعة السابقة بنسبة 50%. ما الفرق بين طول أكبر قطعة وطول أصغر قطعة؟`,
      promptEn: isOfficial
        ? `A wire of length ${totalLen} m is cut into three pieces so each piece is 50% longer than the previous piece. What is the length of the largest piece?`
        : `A wire of length ${totalLen} m is cut into three pieces so each piece is 50% longer than the previous piece. What is the difference between the largest and smallest pieces?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `تقسيم سلك طوله ${totalLen} متراً بنسب متتالية +50%`,
        preserveLtrCoordinates: true,
        data: {
          badgeAr: "النسبة الهندسية (+50%)",
          badgeEn: "Geometric Wire Split (+50%)",
          lines: [
            `4k + 6k + 9k = ${totalLen} m`,
            isOfficial ? `Largest = 9k = ?` : `9k − 4k = ?`,
          ],
        },
      },
      options,
      correctOptionId,
      parameters: { mode, totalLen },
      summaryAr: `النسبة بين القطع الثلاث هي 4 : 6 : 9 ومجموع أجزائها 19، فيكون الجزء الواحد ${u} م و${isOfficial ? `أكبر قطعة 9 × ${u} = ${ans} م` : `الفرق (9 − 4) × ${u} = ${ans} م`}.`,
      summaryEn: `The ratio is 4 : 6 : 9 (sum 19), unit = ${u} m, giving ${ans} m.`,
      stepsAr: [
        `الزيادة بنسبة 50% تعني الضرب في 3/2، لذا نفرض القطع 4k، 6k، 9k.`,
        `مجموعها 19k = ${totalLen} ← k = ${u}.`,
        isOfficial
          ? `طول القطعة الكبرى = 9 × ${u} = ${largest} م.`
          : `الفرق بين الكبرى والصغرى = 9k − 4k = 5 × ${u} = ${ans} م.`,
      ],
      stepsEn: [`19k = ${totalLen} → k = ${u} → answer = ${ans} m.`],
      hintsAr: [
        `افرض طول القطعة الصغرى 4k لتتجنب الكسور عند الضرب في 3/2 مرتين.`,
        `تصبح أطوال القطع الثلاث 4k و 6k و 9k.`,
        `اقسم ${totalLen} على 19 لإيجاد k.`,
      ],
      hintsEn: [
        `Let the pieces be 4k, 6k, and 9k.`,
        `Solve 19k = ${totalLen}.`,
        isOfficial ? `Compute 9k.` : `Compute 9k − 4k = 5k.`,
      ],
    };
  },
  solve: (p) => {
    const u = (p.totalLen as number) / 19;
    return String(p.mode === "official" ? 9 * u : 5 * u);
  },
});

function solveBlackSteps(steps: number, period: number, mode: string): number {
  // Black steps at multiples of period (period is odd: 3 or 5).
  // Cycle of (2 * period) has 2 black steps: one at odd index (period), one at even index (2*period).
  const fullCycle = 2 * period;
  const oddBlacks = Math.floor((steps + period) / fullCycle);
  const evenBlacks = Math.floor(steps / fullCycle);
  return mode === "official"
    ? Math.min(oddBlacks, evenBlacks)
    : Math.max(oddBlacks, evenBlacks);
}

// Source: Kangaroo KSA 2023 Junior Q17
const KSA_L5_T4_05 = makeKangarooTemplate({
  templateId: "KSA-L5-T4-05",
  axis: "COM",
  points: 4,
  build(rng) {
    const mode = rng.bool() ? "official" : "parallel";
    const cfg =
      mode === "official"
        ? rng.pick([
            { steps: 2023, period: 3 }, // 337 (Official 2023 Q17!)
            { steps: 2025, period: 3 }, // 337
            { steps: 2026, period: 3 }, // 337
            { steps: 1805, period: 3 }, // 300
            { steps: 1504, period: 3 }, // 250
            { steps: 2403, period: 3 }, // 400
          ])
        : rng.pick([
            { steps: 2025, period: 3 }, // max = 338
            { steps: 2026, period: 3 }, // max = 338
            { steps: 1803, period: 3 }, // max = 301
            { steps: 2025, period: 5 }, // odd at 5 mod 10 -> floor(2030/10)=203
            { steps: 2027, period: 5 }, // max = 203
            { steps: 1506, period: 5 }, // max = 151
          ]);

    const ans = solveBlackSteps(cfg.steps, cfg.period, mode);
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [
        ans - 1,
        ans + 1,
        ans - 4,
        Math.floor(cfg.steps / cfg.period),
        ans + 2,
      ],
      minAllowed: 50,
      maxAllowed: 1000,
    });

    const isOfficial = mode === "official";
    const ordAr = cfg.period === 3 ? "ثالث" : "خامس";
    return {
      scenarioId: mode,
      promptAr: isOfficial
        ? `يُلوَّن كل ${ordAr} درجة من درج مكوّن من ${cfg.steps} درجةً باللون الأسود (الدرجات ${cfg.period}، ${2 * cfg.period}، ...). تصعد آية الدرج درجةً تلو الأخرى بدءاً بقدمها اليمنى أو اليسرى، بالتناوب لكل خطوة. ما أقل عدد من الدرجات السوداء تخطوها بقدمها اليمنى؟`
        : `يُلوَّن كل ${ordAr} درجة من درج مكوّن من ${cfg.steps} درجةً باللون الأسود (الدرجات ${cfg.period}، ${2 * cfg.period}، ...). تصعد آية الدرج درجةً تلو الأخرى بدءاً بقدمها اليمنى أو اليسرى، بالتناوب لكل خطوة. ما أكبر عدد من الدرجات السوداء يمكن أن تخطوها بقدمها اليمنى؟`,
      promptEn: isOfficial
        ? `Every ${cfg.period === 3 ? "third" : "fifth"} step of a staircase with ${cfg.steps} steps is black. Ayah climbs one step at a time, alternating feet, starting with either foot. What is the smallest number of black steps she can step on with her right foot?`
        : `Every ${cfg.period === 3 ? "third" : "fifth"} step of a staircase with ${cfg.steps} steps is black. Ayah climbs one step at a time, alternating feet, starting with either foot. What is the largest number of black steps she can step on with her right foot?`,
      visual: {
        component: "CoinTrack",
        rendererVersion: "1.0.0",
        ariaLabelAr: `نمط الدرجات السوداء كل ${cfg.period} درجات`,
        preserveLtrCoordinates: true,
        data: {
          maxNum: cfg.period === 3 ? 9 : 10,
          markers:
            cfg.period === 3
              ? [
                  { pos: 3, label: "أسود" },
                  { pos: 6, label: "أسود" },
                  { pos: 9, label: "أسود" },
                ]
              : [
                  { pos: 5, label: "أسود" },
                  { pos: 10, label: "أسود" },
                ],
          ruleLineAr: `إجمالي الدرجات = ${cfg.steps} • دورة القدم واللون كل ${2 * cfg.period} درجات`,
          ruleLineEn: `Total steps = ${cfg.steps} • Foot-color cycle = ${2 * cfg.period}`,
        },
      },
      options,
      correctOptionId,
      parameters: { mode, ...cfg },
      summaryAr: `يتكرر نمط (القدم + اللون) كل ${2 * cfg.period} درجات، وتخطو القدم اليمنى على درجة سوداء واحدة في كل دورة، وباختيار قدم البداية يكون العدد ${isOfficial ? "الأقل" : "الأكبر"} = ${ans}.`,
      summaryEn: `The foot-color pattern repeats every ${2 * cfg.period} steps; choosing the starting foot gives ${isOfficial ? "min" : "max"} = ${ans}.`,
      stepsAr: [
        `كل دورة من ${2 * cfg.period} درجات تحوي درجتين سوداوين: واحدة فردية الترتيب وأخرى زوجية الترتيب.`,
        `عدد الدرجات السوداء الزوجية = ⌊${cfg.steps} / ${2 * cfg.period}⌋ = ${Math.floor(cfg.steps / (2 * cfg.period))}.`,
        `عدد الدرجات السوداء الفردية = ⌊(${cfg.steps} + ${cfg.period}) / ${2 * cfg.period}⌋ = ${Math.floor((cfg.steps + cfg.period) / (2 * cfg.period))}.`,
        `العدد المطلوب = ${ans}.`,
      ],
      stepsEn: [`Even-indexed black steps = ${Math.floor(cfg.steps / (2 * cfg.period))}; odd-indexed = ${Math.floor((cfg.steps + cfg.period) / (2 * cfg.period))} → ${ans}.`],
      hintsAr: [
        `القدم اليمنى تطأ إما جميع الدرجات الفردية أو جميع الدرجات الزوجية.`,
        `الدرجات السوداء تتناوب بين الفردية والزوجية لأن ${cfg.period} عدد فردي.`,
        `اقسم ${cfg.steps} على ${2 * cfg.period} وتحقق من الدرجات المتبقية في النهاية.`,
      ],
      hintsEn: [
        `The right foot lands either on all odd steps or on all even steps.`,
        `Black steps alternate parity every ${cfg.period} steps.`,
        `Divide ${cfg.steps} by ${2 * cfg.period} and check the remainder.`,
      ],
    };
  },
  solve: (p) =>
    String(solveBlackSteps(p.steps as number, p.period as number, p.mode as string)),
});

// Source: Kangaroo KSA 2023 Junior Q20
const KSA_L5_T4_06 = makeKangarooTemplate({
  templateId: "KSA-L5-T4-06",
  axis: "NUM",
  points: 4,
  build(rng) {
    const mode = rng.bool() ? "official" : "parallel";
    const k = rng.pick([3, 4, 5, 6, 7]);
    const minPrime = mode === "official" ? 2 : rng.pick([3, 5]);
    const ans = minDistinctPrimeMean(k, minPrime);

    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [ans - 2, ans - 1, ans + 1, ans + 2, ans + 4, 2 * ans],
      minAllowed: 2,
      maxAllowed: 30,
    });

    const isOfficial = mode === "official";
    const condAr =
      minPrime === 2
        ? "أعداد أولية مختلفة"
        : minPrime === 3
        ? "أعداد أولية فردية مختلفة"
        : "أعداد أولية مختلفة أكبر من 3";
    const condEn =
      minPrime === 2
        ? "different prime numbers"
        : minPrime === 3
        ? "different odd prime numbers"
        : "different prime numbers greater than 3";

    return {
      scenarioId: mode,
      promptAr: `يحسب خالد متوسط ${k} ${condAr}، وكان الناتج عدداً صحيحاً. ما أصغر عدد صحيح ممكن أن يحصل عليه؟`,
      promptEn: `Khaled calculates the mean of ${k} ${condEn}, and his answer is an integer. What is the smallest possible integer he could obtain?`,
      visual: {
        component: "NumberTiles",
        rendererVersion: "1.0.0",
        ariaLabelAr: `متوسط ${k} ${condAr}`,
        preserveLtrCoordinates: true,
        data: {
          captionAr: `أصغر متوسط صحيح لـ ${k} ${condAr}`,
          captionEn: `Smallest integer mean of ${k} ${condEn}`,
          tiles: [
            ...Array.from({ length: Math.min(k, 5) }, (_, i) => ({
              text: `p${i + 1}`,
              tone: "purple" as const,
            })),
            { text: `÷ ${k}`, tone: "emerald" },
          ],
        },
      },
      options,
      correctOptionId,
      parameters: { mode, k, minPrime },
      summaryAr: `يجب أن يكون مجموع الأعداد الأولية الـ ${k} مضاعفاً للعدد ${k}؛ وأصغر مجموع محقق لذلك هو ${ans * k}، فيكون المتوسط = ${ans}.`,
      summaryEn: `The smallest sum of ${k} ${condEn} divisible by ${k} is ${ans * k}, giving mean ${ans}.`,
      stepsAr: [
        `كي يكون المتوسط عدداً صحيحاً، يجب أن يقبل مجموع الأعداد الـ ${k} القسمة على ${k}.`,
        isOfficial
          ? `نبدأ بأصغر ${k} أعداد أولية ثم نرفع أحدها (أو نستبعد 2 إذا لزم التوافق الزوجي) لأصغر مضاعف للعدد ${k}.`
          : `نبدأ بأصغر ${k} أعداد أولية ≥ ${minPrime} ونبحث عن أصغر مجموع يقبل القسمة على ${k}.`,
        `أصغر مجموع ممكن هو ${ans * k}، ومنه أصغر متوسط = ${ans * k} ÷ ${k} = ${ans}.`,
      ],
      stepsEn: [`Smallest valid sum divisible by ${k} is ${ans * k} → mean = ${ans}.`],
      hintsAr: [
        `تذكّر أن المتوسط الصحيح يعني أن مجموع الأعداد الأولية الـ ${k} من مضاعفات ${k}.`,
        `انتبه للشفعية (الزوجي والفردي) إذا كان ${k} عدداً زوجياً!`,
        `جرّب استبدال أكبر عدد أولي في أصغر مجموعة بالعدد الأولي الذي يليه.`,
      ],
      hintsEn: [
        `The sum of the ${k} primes must be a multiple of ${k}.`,
        `Watch parity when ${k} is even (2 is the only even prime)!`,
        `Increase the smallest sum to the next achievable multiple of ${k}.`,
      ],
    };
  },
  solve: (p) => String(minDistinctPrimeMean(p.k as number, p.minPrime as number)),
});

// Source: Kangaroo KSA 2022 Junior Q14
const KSA_L5_T4_07 = makeKangarooTemplate({
  templateId: "KSA-L5-T4-07",
  axis: "NUM",
  points: 4,
  build(rng) {
    const mode = rng.bool() ? "official" : "parallel";
    const cfg =
      mode === "official"
        ? rng.pick([
            { m: 337, k: 6 }, // N=2022, rem=1011 (Official 2022 Q14!)
            { m: 250, k: 6 }, // N=1500, rem=750
            { m: 300, k: 7 }, // N=2100, rem=1200
            { m: 400, k: 5 }, // N=2000, rem=800
            { m: 320, k: 6 }, // N=1920, rem=960
            { m: 280, k: 8 }, // N=2240, rem=1400
          ])
        : rng.pick([
            { m: 337, k: 6 }, // N=2022, removed by first 2 = 674
            { m: 250, k: 6 }, // removed by first 2 = 500
            { m: 300, k: 7 }, // removed by first 2 = 600
            { m: 400, k: 5 }, // removed by first 2 = 800
            { m: 350, k: 6 }, // removed by first 2 = 700
            { m: 240, k: 8 }, // removed by first 2 = 480
          ]);

    const N = cfg.m * cfg.k;
    const ans = mode === "official" ? cfg.m * (cfg.k - 3) : 2 * cfg.m;

    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [
        cfg.m,
        2 * cfg.m,
        3 * cfg.m,
        4 * cfg.m,
        cfg.m * (cfg.k - 2),
        cfg.m * (cfg.k - 4),
      ],
      minAllowed: 100,
      maxAllowed: 2200,
    });

    const isOfficial = mode === "official";
    return {
      scenarioId: mode,
      promptAr: isOfficial
        ? `وضعت جودي ${N} بلاطةً في صف واحد. أزالت لين كل بلاطة ترتيبها من مضاعفات ${cfg.k} من الصف، ثم أزالت نوف كل بلاطة ترتيبها من مضاعفات ${cfg.k - 1} من المتبقية، ثم أزالت مريم كل بلاطة ترتيبها من مضاعفات ${cfg.k - 2} من المتبقية. في النهاية أزالت ريما كل البلاطات المتبقية. كم بلاطةً أزالت ريما؟`
        : `وضعت جودي ${N} بلاطةً في صف واحد. أزالت لين كل بلاطة ترتيبها من مضاعفات ${cfg.k} من الصف، ثم أزالت نوف كل بلاطة ترتيبها من مضاعفات ${cfg.k - 1} من البلاطات المتبقية. ما مجموع عدد البلاطات التي أزالتها لين ونوف معاً؟`,
      promptEn: isOfficial
        ? `Judy puts ${N} tiles in a line. Leen removes every ${cfg.k}th tile, then Noof removes every ${cfg.k - 1}th remaining tile, then Mariam removes every ${cfg.k - 2}th remaining tile. Finally, Reema removes all remaining tiles. How many tiles does Reema remove?`
        : `Judy puts ${N} tiles in a line. Leen removes every ${cfg.k}th tile, then Noof removes every ${cfg.k - 1}th remaining tile. How many tiles did Leen and Noof remove altogether?`,
      visual: {
        component: "NumberTiles",
        rendererVersion: "1.0.0",
        ariaLabelAr: `تقسيم ${N} بلاطة إلى مجموعات بحجم ${cfg.k}`,
        preserveLtrCoordinates: true,
        data: {
          captionAr: `${N} = ${cfg.m} × ${cfg.k} (مجموعات متساوية)`,
          captionEn: `${N} = ${cfg.m} groups of ${cfg.k}`,
          tiles: [
            { text: `${cfg.k}`, tone: "purple" },
            { text: `→ ${cfg.k - 1}`, tone: "amber" },
            { text: `→ ${cfg.k - 2}`, tone: "emerald" },
            { text: `→ ${cfg.k - 3}`, tone: "rose" },
          ],
        },
      },
      options,
      correctOptionId,
      parameters: { mode, m: cfg.m, k: cfg.k },
      summaryAr: `نقسّم البلاطات إلى ${cfg.m} مجموعةً كل منها تحوي ${cfg.k} بلاطات؛ كل فتاة تزيل بلاطةً واحدةً من كل مجموعة (أي ${cfg.m} بلاطةً)، فيكون الجواب ${ans}.`,
      summaryEn: `Split into ${cfg.m} groups of ${cfg.k}; each girl removes 1 tile per group (${cfg.m} tiles), yielding ${ans}.`,
      stepsAr: [
        `بما أن ${N} = ${cfg.m} × ${cfg.k}، نقسّم الصف إلى ${cfg.m} مجموعةً بحجم ${cfg.k}.`,
        `لين تزيل البلاطة الأخيرة من كل مجموعة فيبقى ${cfg.k - 1} في كل مجموعة.`,
        isOfficial
          ? `نوف ثم مريم تزيلان بلاطةً من كل مجموعة على التوالي فيبقى ${cfg.k - 3} في كل مجموعة: ${cfg.m} × ${cfg.k - 3} = ${ans}.`
          : `أزالت كل من لين ونوف ${cfg.m} بلاطةً، فالمجموع = 2 × ${cfg.m} = ${ans}.`,
      ],
      stepsEn: [`Each round removes ${cfg.m} tiles → answer = ${ans}.`],
      hintsAr: [
        `قسّم البلاطات الـ ${N} إلى مجموعات، حجم كل مجموعة ${cfg.k} بلاطات.`,
        `كم بلاطةً تزيل لين من كل مجموعة؟ وكم يبقى في كل مجموعة؟`,
        `عندما تزيل نوف كل ${cfg.k - 1} بلاطة من الباقي، فإنها تزيل بلاطةً واحدةً من كل مجموعة أيضاً!`,
      ],
      hintsEn: [
        `Group the ${N} tiles into ${cfg.m} blocks of ${cfg.k}.`,
        `Each girl removes exactly 1 tile from each block!`,
        isOfficial ? `Remaining = ${cfg.m} × ${cfg.k - 3}.` : `Removed = 2 × ${cfg.m}.`,
      ],
    };
  },
  solve: (p) => {
    const m = p.m as number;
    const k = p.k as number;
    return String(p.mode === "official" ? m * (k - 3) : 2 * m);
  },
});

// Source: Kangaroo KSA 2022 Junior Q17
const KSA_L5_T4_08 = makeKangarooTemplate({
  templateId: "KSA-L5-T4-08",
  axis: "TIM",
  points: 4,
  build(rng) {
    const mode = rng.bool() ? "official" : "parallel";
    const cfg = rng.pick([
      { L: 550, v1: 10, v2: 1 }, // meet=50s, hedge=100s, rab=55s, diff=45s, hedgeDist=100m (Official 2022 Q17!)
      { L: 360, v1: 10, v2: 2 }, // meet=30s, hedge=60s, rab=36s, diff=24s, hedgeDist=120m
      { L: 420, v1: 12, v2: 2 }, // meet=30s, hedge=60s, rab=35s, diff=25s, hedgeDist=120m
      { L: 480, v1: 12, v2: 4 }, // meet=30s, hedge=60s, rab=40s, diff=20s, hedgeDist=240m
      { L: 600, v1: 12, v2: 3 }, // meet=40s, hedge=80s, rab=50s, diff=30s, hedgeDist=240m
      { L: 720, v1: 15, v2: 3 }, // meet=40s, hedge=80s, rab=48s, diff=32s, hedgeDist=240m
      { L: 630, v1: 18, v2: 3 }, // meet=30s, hedge=60s, rab=35s, diff=25s, hedgeDist=180m
    ]);
    const tMeet = cfg.L / (cfg.v1 + cfg.v2);
    const tRabbit = cfg.L / cfg.v1;
    const tHedge = 2 * tMeet;
    const ans = mode === "official" ? tHedge - tRabbit : 2 * cfg.v2 * tMeet;

    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors:
        mode === "official"
          ? [tMeet, tRabbit, tHedge, ans - 5, ans + 5]
          : [cfg.v2 * tMeet, ans + 20, ans - 20, ans + 40, cfg.L - cfg.v2 * tMeet],
      minAllowed: 10,
      maxAllowed: 500,
      formatAr: (n) => (mode === "official" ? `${n} ثانية` : `${n} م`),
      formatEn: (n) => (mode === "official" ? `${n} sec` : `${n} m`),
    });

    const isOfficial = mode === "official";
    return {
      scenarioId: mode,
      promptAr: isOfficial
        ? `بدأ أرنب وقنفذ سباقاً في مضمار دائري طوله ${cfg.L} متراً. ركض الأرنب بسرعة ${cfg.v1} م/ث والقنفذ بسرعة ${cfg.v2} م/ث ولكن في الاتجاه المعاكس. عندما تقابلا استدار القنفذ مباشرةً وعاد ركضاً نحو خط النهاية (نقطة البداية). ما فرق الوقت بالثواني بين وصول الأرنب ووصول القنفذ؟`
        : `بدأ أرنب وقنفذ سباقاً في مضمار دائري طوله ${cfg.L} متراً. ركض الأرنب بسرعة ${cfg.v1} م/ث والقنفذ بسرعة ${cfg.v2} م/ث في الاتجاه المعاكس. عندما تقابلا استدار القنفذ مباشرةً وعاد نحو خط النهاية (نقطة البداية). ما المسافة الكلية بالمتر التي قطعها القنفذ في السباق؟`,
      promptEn: isOfficial
        ? `A rabbit (${cfg.v1} m/s) and a hedgehog (${cfg.v2} m/s) race around a ${cfg.L} m circular track, starting in opposite directions. When they meet, the hedgehog turns around and runs back to the start/finish line. How many seconds after the rabbit does the hedgehog finish?`
        : `A rabbit (${cfg.v1} m/s) and a hedgehog (${cfg.v2} m/s) start in opposite directions around a ${cfg.L} m circular track. When they meet, the hedgehog turns back to the finish. What total distance (in meters) does the hedgehog run?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `سباق أرنب وقنفذ على مضمار دائري طوله ${cfg.L} متراً`,
        preserveLtrCoordinates: true,
        data: {
          badgeAr: "الحركة على مضمار دائري",
          badgeEn: "Circular Track Race",
          lines: [
            `Track = ${cfg.L} m`,
            `v(rabbit) = ${cfg.v1} m/s  |  v(hedgehog) = ${cfg.v2} m/s`,
            isOfficial ? `Δt = ? sec` : `Total hedgehog distance = ? m`,
          ],
        },
      },
      options,
      correctOptionId,
      parameters: { mode, ...cfg },
      summaryAr: `يتقابلان بعد ${tMeet} ثانية، فيحتاج القنفذ مثلي هذا الزمن (${tHedge} ثانية) للعودة، ومنه ${isOfficial ? `فرق الوصول = ${tHedge} − ${tRabbit} = ${ans} ثانية` : `المسافة الكلية للقنفذ = ${ans} م`}.`,
      summaryEn: `They meet after ${tMeet} s; hedgehog runs ${tHedge} s total → ${ans} ${isOfficial ? "sec" : "m"}.`,
      stepsAr: [
        `يتقابلان عندما يقطعان معاً دورةً كاملةً: الزمن = ${cfg.L} ÷ (${cfg.v1} + ${cfg.v2}) = ${tMeet} ثانية.`,
        `يعود القنفذ المسافة نفسها بالسرعة نفسها فيستغرق زمناً كلياً = 2 × ${tMeet} = ${tHedge} ثانية.`,
        isOfficial
          ? `زمن الأرنب = ${cfg.L} ÷ ${cfg.v1} = ${tRabbit} ثانية، إذن الفرق = ${tHedge} − ${tRabbit} = ${ans} ثانية.`
          : `المسافة الكلية التي قطعها القنفذ = ${tHedge} × ${cfg.v2} = ${ans} متراً.`,
      ],
      stepsEn: [`t_meet = ${tMeet} s, t_hedgehog = ${tHedge} s → answer = ${ans}.`],
      hintsAr: [
        `لأنهما يتحركان في اتجاهين متعاكسين، اجمع سرعتيهما لإيجاد زمن التقابل.`,
        `عند التقابل يعود القنفذ على الطريق نفسه، فيكون زمنه الكلي ضعف زمن التقابل.`,
        isOfficial ? `اطرح زمن الأرنب من زمن القنفذ.` : `اضرب الزمن الكلي للقنفذ في سرعته ${cfg.v2}.`,
      ],
      hintsEn: [
        `Add both speeds to find meeting time t = ${cfg.L} / (${cfg.v1} + ${cfg.v2}).`,
        `Hedgehog's total time is 2t.`,
        isOfficial ? `Subtract rabbit's time ${cfg.L}/${cfg.v1}.` : `Multiply 2t by ${cfg.v2}.`,
      ],
    };
  },
  solve: (p) => {
    const L = p.L as number;
    const v1 = p.v1 as number;
    const v2 = p.v2 as number;
    const tMeet = L / (v1 + v2);
    if (p.mode === "official") {
      return String(2 * tMeet - L / v1);
    }
    return String(2 * v2 * tMeet);
  },
});

// Source: Kangaroo KSA 2021 Junior Q12
const KSA_L5_T4_09 = makeKangarooTemplate({
  templateId: "KSA-L5-T4-09",
  axis: "COM",
  points: 4,
  build(rng) {
    const mode = rng.bool() ? "official" : "parallel";
    const cfg =
      mode === "official"
        ? rng.pick([
            { n: 8, holes: [6] }, // 8 (Official 2021 Q12!)
            { n: 8, holes: [4] }, // 9
            { n: 9, holes: [6] }, // 16
            { n: 9, holes: [5] }, // 15
            { n: 10, holes: [6] }, // 24
            { n: 10, holes: [7] }, // 26
            { n: 11, holes: [7] }, // 39
          ])
        : rng.pick([
            { n: 9, holes: [3, 6] },
            { n: 10, holes: [4, 7] },
            { n: 10, holes: [3, 7] },
            { n: 11, holes: [4, 8] },
            { n: 11, holes: [5, 8] },
            { n: 12, holes: [4, 9] },
          ]);

    const ans = solveStairWays(cfg.n, cfg.holes);
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [ans - 2, ans - 1, ans + 1, ans + 2, ans + 4],
      minAllowed: 2,
      maxAllowed: 80,
    });

    const isOfficial = mode === "official";
    return {
      scenarioId: mode,
      promptAr: isOfficial
        ? `يريد فيصل أن يصعد درجاً يتكوّن من ${cfg.n} درجات، وفي كل خطوة يمكنه أن يصعد درجةً واحدةً أو درجتين. توجد فجوة في الدرجة رقم ${cfg.holes[0]} ولذلك لا يستطيع استخدامها. كم عدد الطرق المختلفة التي يصعد بها فيصل إلى الدرجة العلوية (رقم ${cfg.n})؟`
        : `يريد فيصل أن يصعد درجاً يتكوّن من ${cfg.n} درجات، وفي كل خطوة يمكنه صعود درجة واحدة أو درجتين. توجد فجوتان في الدرجتين رقم ${cfg.holes[0]} ورقم ${cfg.holes[1]} فلا يستطيع استخدامهما. كم عدد الطرق المختلفة لوصوله إلى الدرجة رقم ${cfg.n}؟`,
      promptEn: isOfficial
        ? `Faisal walks up ${cfg.n} steps, taking 1 or 2 steps at a time. There is a hole on step ${cfg.holes[0]} that he cannot use. In how many different ways can he reach step ${cfg.n}?`
        : `Faisal walks up ${cfg.n} steps, taking 1 or 2 steps at a time. There are holes on steps ${cfg.holes[0]} and ${cfg.holes[1]} that he cannot use. In how many different ways can he reach step ${cfg.n}?`,
      visual: {
        component: "CoinTrack",
        rendererVersion: "1.0.0",
        ariaLabelAr: `مسار درج من ${cfg.n} درجات مع فجوة محظورة`,
        preserveLtrCoordinates: true,
        data: {
          maxNum: cfg.n,
          markers: cfg.holes.map((h) => ({ pos: h, label: "✕" })),
          ruleLineAr: `الخطوة: +1 أو +2 • ممنوع الوقوف على ✕`,
          ruleLineEn: `Move +1 or +2 • Avoid ✕`,
        },
      },
      options,
      correctOptionId,
      parameters: { mode, n: cfg.n, holes: cfg.holes },
      summaryAr: `بحساب عدد الطرق تدريجياً لكل درجة (جمع طرُق الدرجتين السابقتين مع وضع 0 عند الفجوات) نحصل على ${ans} طريقةً.`,
      summaryEn: `Counting ways step-by-step (Fibonacci with 0 at holes) gives ${ans} ways.`,
      stepsAr: [
        `نبدأ من الأرض (الدرجة 0) بطريق واحد: W(0) = 1.`,
        `لكل درجة سليمة i: W(i) = W(i−1) + W(i−2)، وعند أي فجوة نضع W(i) = 0.`,
        `بمتابعة الحساب حتى الدرجة ${cfg.n} نحصل على W(${cfg.n}) = ${ans}.`,
      ],
      stepsEn: [`Recurrence W(i) = W(i−1) + W(i−2) with W(hole) = 0 gives W(${cfg.n}) = ${ans}.`],
      hintsAr: [
        `لكل درجة يمكنك الوصول إليها إما من الدرجة التي تسبقها مباشرةً أو من قبلها بدرجتين.`,
        `لذلك عدد الطرق للوصول لدرجة سليمة يساوي مجموع طرق الدرجتين السابقتين لها.`,
        `ضع العدد 0 عند كل درجة بها فجوة وأكمل الحساب حتى الدرجة ${cfg.n}.`,
      ],
      hintsEn: [
        `To reach step i, you must come from step i−1 or step i−2.`,
        `Set W(hole) = 0 and add up like Fibonacci numbers.`,
        `Continue until step ${cfg.n}.`,
      ],
    };
  },
  solve: (p) => String(solveStairWays(p.n as number, p.holes as number[])),
});

// Source: Kangaroo KSA 2021 Junior Q18
const KSA_L5_T4_10 = makeKangarooTemplate({
  templateId: "KSA-L5-T4-10",
  axis: "LOG",
  points: 4,
  build(rng) {
    const mode = rng.bool() ? "official" : "parallel";
    const a = rng.int(5, 14);
    const b = rng.int(6, 15);
    const c = rng.int(7, 16);
    const d = rng.int(8, 18);
    const topMid = a + b;
    const center = a + b + c + d;
    const botMid = c + d;
    const ans = mode === "official" ? d : 4 * center;

    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors:
        mode === "official"
          ? [ans - 2, ans - 1, ans + 1, ans + 2, ans + 3]
          : [center, 2 * center, 3 * center, ans - 4, ans + 4],
      minAllowed: 4,
      maxAllowed: 300,
    });

    const isOfficial = mode === "official";
    return {
      scenarioId: mode,
      promptAr: isOfficial
        ? `لدينا جدول 3 × 3 تحوي كل خلية فيه العدد 0 في البداية. في كل خطوة نختار مربعاً جزئياً 2 × 2 ونضيف 1 لكل خلية من خلاياه الأربع. بعد عدة خطوات ظهرت الأعداد الموضحة في الجدول. ما العدد المكتوب في الخلية ذات علامة الاستفهام؟`
        : `لدينا جدول 3 × 3 تحوي كل خلية فيه العدد 0 في البداية. في كل خطوة نختار مربعاً جزئياً 2 × 2 ونضيف 1 لكل خلية من خلاياه الأربع. بعد عدة خطوات أصبح العدد في الخلية المركزية ${center}. ما مجموع الأعداد في جميع الخلايا التسع للجدول؟`,
      promptEn: isOfficial
        ? `A 3 × 3 grid starts with 0 in every cell. In each step we add 1 to all four cells of a chosen 2 × 2 subsquare. After several steps, we obtain the grid shown. What number is in the cell marked '?'?`
        : `A 3 × 3 grid starts with 0 in every cell. In each step we add 1 to all four cells of a chosen 2 × 2 subsquare. After several steps, the center cell contains ${center}. What is the sum of all nine numbers in the grid?`,
      visual: {
        component: "FunctionTable",
        rendererVersion: "1.0.0",
        ariaLabelAr: `جدول 3 في 3 بعد خطوات زيادة المربعات 2 في 2`,
        preserveLtrCoordinates: true,
        data: {
          captionAr: "جدول 3 × 3 بعد عدة خطوات",
          captionEn: "3 × 3 Grid After Moves",
          headers: ["عمود 1", "عمود 2", "عمود 3"],
          rows: isOfficial
            ? [
                ["■", String(topMid), "■"],
                ["■", String(center), "■"],
                [String(c), "■", "?"],
              ]
            : [
                ["■", "■", "■"],
                ["■", String(center), "■"],
                ["■", "■", "■"],
              ],
        },
      },
      options,
      correctOptionId,
      parameters: { mode, topMid, center, c, botMid },
      summaryAr: isOfficial
        ? `الخلية المركزية تساوي (a + b + c + d) = ${center}، والوسطى العليا (a + b) = ${topMid}، والسفلى اليسرى c = ${c}، إذن السفلى اليمنى d = ${center} − ${topMid} − ${c} = ${ans}.`
        : `كل خطوة تضيف 1 إلى الخلية المركزية وتضيف 4 إلى مجموع الجدول كاملاً، إذن المجموع الكلي = 4 × ${center} = ${ans}.`,
      summaryEn: isOfficial
        ? `d = center − topMid − bottomLeft = ${center} − ${topMid} − ${c} = ${ans}.`
        : `Every move adds 1 to the center and 4 to the total sum, so total = 4 × ${center} = ${ans}.`,
      stepsAr: isOfficial
        ? [
            `نرمز لعدد مرات اختيار المربعات الأربعة بـ a, b, c, d.`,
            `الخلية المركزية تشترك في المربعات الأربعة كلها فقيمتها a + b + c + d = ${center}.`,
            `إذن d = (a + b + c + d) − (a + b) − c = ${center} − ${topMid} − ${c} = ${ans}.`,
          ]
        : [
            `أي مربع 2 × 2 داخل شبكة 3 × 3 يحتوي حتماً على الخلية المركزية.`,
            `إذن العدد في الخلية المركزية (${center}) يساوي إجمالي عدد الخطوات المنفّذة.`,
            `بما أن كل خطوة تزيد مجموع الجدول بـ 4، فالمجموع الكلي = 4 × ${center} = ${ans}.`,
          ],
      stepsEn: [isOfficial ? `d = ${center} − ${topMid} − ${c} = ${ans}.` : `Total = 4 × ${center} = ${ans}.`],
      hintsAr: [
        `كم مربعاً جزئياً بحجم 2 × 2 يوجد داخل شبكة 3 × 3؟ (توجد 4 مربعات فقط).`,
        `لاحظ أن الخلية المركزية تقع داخل جميع المربعات الأربعة 2 × 2.`,
        isOfficial
          ? `اطرح العددين ${topMid} و ${c} من العدد المركزي ${center}.`
          : `اضرب العدد المركزي في 4.`,
      ],
      hintsEn: [
        `There are only four 2 × 2 subsquares, and all four contain the center cell!`,
        isOfficial ? `Center = (a+b) + c + d.` : `Each move increases the center by 1 and total sum by 4.`,
        isOfficial ? `Compute ${center} − ${topMid} − ${c}.` : `Compute 4 × ${center}.`,
      ],
    };
  },
  solve: (p) => {
    const center = p.center as number;
    if (p.mode === "official") {
      return String(center - (p.topMid as number) - (p.c as number));
    }
    return String(4 * center);
  },
});

// Source: Kangaroo KSA 2020 Junior Q12
const KSA_L5_T4_11 = makeKangarooTemplate({
  templateId: "KSA-L5-T4-11",
  axis: "NUM",
  points: 4,
  build(rng) {
    const mode = rng.bool() ? "official" : "parallel";
    const k = rng.pick([2, 3, 5, 6, 7]);
    const squares = [4, 9, 16, 25, 36, 49, 64, 81, 100];
    const nonSquares = [6, 8, 10, 12, 15, 18, 20, 24, 30, 50];

    if (mode === "official") {
      const validSq = rng.sample(squares, 4);
      const invalidR = rng.pick(nonSquares);
      const ans = k * invalidR;
      const distractors = validSq.map((sq) => k * sq);
      const { options, correctOptionId } = buildFiveNumericOptions({
        rng,
        correct: ans,
        pedagogicalDistractors: distractors,
        minAllowed: 1,
        maxAllowed: 1000,
      });
      return {
        scenarioId: mode,
        promptAr: `إذا كانت a و b و c و d أربعة أعداد صحيحة تحقق ab = ${k}cd، فأي الأعداد التالية لا يمكن أن يكون قيمةً لناتج الضرب abcd؟`,
        promptEn: `The integers a, b, c, and d satisfy ab = ${k}cd. Which of the following numbers CANNOT be the value of the product abcd?`,
        visual: {
          component: "MathCard",
          rendererVersion: "1.0.0",
          ariaLabelAr: `معادلة ab يساوي ${k}cd وإيجاد القيمة المستحيلة لـ abcd`,
          preserveLtrCoordinates: true,
          data: {
            badgeAr: "شرط المربع الكامل",
            badgeEn: "Perfect Square Condition",
            lines: [`ab = ${k}cd`, `abcd = ? (impossible)`],
          },
        },
        options,
        correctOptionId,
        parameters: { mode, k, ans, candidates: [ans, ...distractors] },
        summaryAr: `بضرب الطرفين في cd نجد abcd = ${k}(cd)²، أي يجب أن يكون abcd ÷ ${k} مربعاً كاملاً؛ العدد الوحيد الذي لا يحقق ذلك هو ${ans}.`,
        summaryEn: `abcd = ${k}(cd)², so abcd/${k} must be a perfect square; only ${ans} fails (${invalidR} is not a square).`,
        stepsAr: [
          `نضرب طرفي ab = ${k}cd في cd فنحصل على abcd = ${k}(cd)².`,
          `إذن عند قسمة abcd على ${k} يجب أن ينتج مربع كامل (cd)².`,
          `بقسمة ${ans} على ${k} نحصل على ${invalidR} وهو ليس مربعاً كاملاً.`,
        ],
        stepsEn: [`abcd / ${k} = (cd)² must be a perfect square. ${ans}/${k} = ${invalidR} is not a square.`],
        hintsAr: [
          `اضرب طرفي المعادلة ab = ${k}cd في المقدار cd.`,
          `ستحصل على abcd = ${k} × (cd)² — ماذا يعني ذلك لناتج قسمة abcd على ${k}؟`,
          `اقسم كل خيار على ${k} واكتشف العدد غير المربع الكامل.`,
        ],
        hintsEn: [
          `Multiply ab = ${k}cd by cd.`,
          `abcd/${k} must be a perfect square.`,
          `Divide each option by ${k} and find the non-square.`,
        ],
      };
    }

    // Parallel: which ONE CAN be abcd?
    const validSq = rng.pick(squares);
    const ans = k * validSq;
    const distractors = rng.sample(nonSquares, 4).map((r) => k * r);
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: distractors,
      minAllowed: 1,
      maxAllowed: 1000,
    });
    return {
      scenarioId: mode,
      promptAr: `إذا كانت a و b و c و d أربعة أعداد صحيحة تحقق ab = ${k}cd، فأي الأعداد التالية يمكن أن يكون قيمةً لناتج الضرب abcd؟`,
      promptEn: `The integers a, b, c, and d satisfy ab = ${k}cd. Which of the following numbers CAN be the value of the product abcd?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `معادلة ab يساوي ${k}cd وإيجاد القيمة الممكنة لـ abcd`,
        preserveLtrCoordinates: true,
        data: {
          badgeAr: "القيمة الممكنة لناتج الضرب",
          badgeEn: "Possible Product Value",
          lines: [`ab = ${k}cd`, `abcd = ${k}(cd)² = ?`],
        },
      },
      options,
      correctOptionId,
      parameters: { mode, k, ans, candidates: [ans, ...distractors] },
      summaryAr: `يجب أن يكون abcd ÷ ${k} مربعاً كاملاً؛ والخيار الوحيد الذي يحقق ذلك هو ${ans} لأن ${ans} ÷ ${k} = ${validSq} = ${Math.round(Math.sqrt(validSq))}².`,
      summaryEn: `Only ${ans}/${k} = ${validSq} is a perfect square.`,
      stepsAr: [
        `نعوّض ab = ${k}cd في abcd فنجد abcd = ${k}(cd)².`,
        `نفحص قسمة كل خيار على ${k}؛ الخيار الوحيد الذي يعطي مربعاً كاملاً هو ${ans} (${validSq}).`,
      ],
      stepsEn: [`Only ${ans}/${k} = ${validSq} is a perfect square.`],
      hintsAr: [
        `عوّض ab = ${k}cd داخل ناتج الضرب abcd.`,
        `ابحث عن الخيار الذي إذا قُسم على ${k} أعطى مربعاً كاملاً.`,
        `تحقق من ${ans} ÷ ${k}.`,
      ],
      hintsEn: [
        `Substitute ab = ${k}cd into abcd.`,
        `Divide each option by ${k} to find the sole perfect square.`,
        `Check ${ans} / ${k}.`,
      ],
    };
  },
  solve: (p) => {
    const k = p.k as number;
    const cands = p.candidates as number[];
    const isSq = (v: number) => {
      if (v % k !== 0) return false;
      const q = v / k;
      const r = Math.round(Math.sqrt(q));
      return r * r === q;
    };
    const match =
      p.mode === "official"
        ? cands.find((v) => !isSq(v))!
        : cands.find((v) => isSq(v))!;
    return String(match);
  },
});

// Source: Kangaroo KSA 2020 Junior Q14
const KSA_L5_T4_12 = makeKangarooTemplate({
  templateId: "KSA-L5-T4-12",
  axis: "MEA",
  points: 4,
  build(rng) {
    const mode = rng.bool() ? "official" : "parallel";
    // Require 2p < q so only (q, q, p) satisfies triangle inequality!
    const cfg = rng.pick([
      { p: 2, q: 5, scale: 4 }, // side=20, base=8, perim=48 (Official 2020 Q14!)
      { p: 2, q: 5, scale: 6 }, // side=30, base=12, perim=72
      { p: 1, q: 3, scale: 6 }, // side=18, base=6, perim=42
      { p: 1, q: 4, scale: 5 }, // side=20, base=5, perim=45
      { p: 2, q: 7, scale: 3 }, // side=21, base=6, perim=48
      { p: 3, q: 7, scale: 4 }, // side=28, base=12, perim=68
      { p: 3, q: 8, scale: 3 }, // side=24, base=9, perim=57
    ]);
    const leg = cfg.q * cfg.scale;
    const base = cfg.p * cfg.scale;
    const perim = 2 * leg + base;
    const ans = mode === "official" ? perim : base;

    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors:
        mode === "official"
          ? [3 * leg, 2 * base + leg, ans - 12, ans + 12, Math.round(leg * (2 + cfg.q / cfg.p))]
          : [leg, ans - 2, ans + 2, ans + 4, Math.round(perim / 3)],
      minAllowed: 3,
      maxAllowed: 140,
      formatAr: (n) => `${n} سم`,
      formatEn: (n) => `${n} cm`,
    });

    const isOfficial = mode === "official";
    return {
      scenarioId: mode,
      promptAr: isOfficial
        ? `مثلث متساوي الساقين طول أحد أضلاعه ${leg} سم، وطول أحد الضلعين الآخرين يساوي ${cfg.p}/${cfg.q} طول الضلع الآخر. ما محيط هذا المثلث؟`
        : `مثلث متساوي الساقين محيطه ${perim} سم، وطول أحد أضلاعه يساوي ${cfg.p}/${cfg.q} طول ضلع آخر فيه. ما طول أقصر ضلع في هذا المثلث؟`,
      promptEn: isOfficial
        ? `An isosceles triangle has one side of length ${leg} cm. Of the other two sides, one is ${cfg.p}/${cfg.q} of the other. What is the perimeter of the triangle?`
        : `An isosceles triangle has perimeter ${perim} cm, and one side is ${cfg.p}/${cfg.q} of another side. What is the length of its shortest side?`,
      visual: {
        component: "AngleFigure",
        rendererVersion: "1.0.0",
        ariaLabelAr: `مثلث متساوي الساقين بنسبة أضلاع ${cfg.p} إلى ${cfg.q}`,
        preserveLtrCoordinates: true,
        data: {
          figure: "isosceles-tri",
          captionAr: isOfficial
            ? `أحد الأضلاع = ${leg} سم • النسبة ${cfg.p}/${cfg.q}`
            : `المحيط = ${perim} سم • النسبة ${cfg.p}/${cfg.q}`,
          captionEn: isOfficial
            ? `One side = ${leg} cm • ratio ${cfg.p}/${cfg.q}`
            : `Perimeter = ${perim} cm • ratio ${cfg.p}/${cfg.q}`,
          labels: [`${cfg.q}x`, `${cfg.q}x`, `${cfg.p}x`],
        },
      },
      options,
      correctOptionId,
      parameters: { mode, p: cfg.p, q: cfg.q, leg, perim },
      summaryAr: `بسبب متباينة المثلث (${2 * cfg.p} < ${cfg.q}) لا بد أن يكون الساقان المتساويان هما الأكبر (نسبتهما ${cfg.q}:${cfg.q}:${cfg.p})، ومنه ${isOfficial ? `المحيط = ${leg} + ${leg} + ${base} = ${perim} سم` : `أقصر ضلع = ${base} سم`}.`,
      summaryEn: `By the triangle inequality (${2 * cfg.p} < ${cfg.q}), sides are in ratio ${cfg.q}:${cfg.q}:${cfg.p}, giving ${ans} cm.`,
      stepsAr: [
        `نفرض طولي الضلعين المختلفين ${cfg.p}x و ${cfg.q}x.`,
        `لو كان الساقان المتساويان هما ${cfg.p}x فإن ${cfg.p}x + ${cfg.p}x = ${2 * cfg.p}x < ${cfg.q}x، وهذا يناقض متباينة المثلث.`,
        `إذن الأضلاع هي ${cfg.q}x و ${cfg.q}x و ${cfg.p}x، ونجد x = ${cfg.scale}، فيكون المطلوب = ${ans} سم.`,
      ],
      stepsEn: [`Valid ratio is ${cfg.q}x, ${cfg.q}x, ${cfg.p}x with x = ${cfg.scale} → ${ans} cm.`],
      hintsAr: [
        `تذكّر متباينة المثلث: مجموع طولي أي ضلعين يجب أن يكون أكبر من طول الضلع الثالث.`,
        `هل يمكن أن تكون أضلاع المثلث بنسبة ${cfg.p} : ${cfg.p} : ${cfg.q}؟`,
        `إذن الأضلاع بنسبة ${cfg.q} : ${cfg.q} : ${cfg.p}.`,
      ],
      hintsEn: [
        `Apply the triangle inequality: sum of two sides > third side.`,
        `${cfg.p} + ${cfg.p} < ${cfg.q}, so the shorter side cannot be repeated.`,
        `Sides must be in ratio ${cfg.q} : ${cfg.q} : ${cfg.p}.`,
      ],
    };
  },
  solve: (p) => {
    const num = p.p as number;
    const den = p.q as number;
    if (p.mode === "official") {
      const leg = p.leg as number;
      return String(2 * leg + (leg * num) / den);
    }
    const perim = p.perim as number;
    return String((perim * num) / (2 * den + num));
  },
});

// Source: Kangaroo KSA 2025 Junior Q13
const KSA_L5_T4_13 = makeKangarooTemplate({
  templateId: "KSA-L5-T4-13",
  axis: "NUM",
  points: 4,
  build(rng) {
    const mode = rng.bool() ? "official" : "parallel";
    const cfg = rng.pick([
      { p: 19, q: 17, t: 2, lo: 40, hi: 100 }, // K=38, A=34, sum=72 (Official 2025 Q13!)
      { p: 17, q: 13, t: 2, lo: 40, hi: 80 }, // K=34, A=26, sum=60
      { p: 13, q: 11, t: 3, lo: 50, hi: 90 }, // K=39, A=33, sum=72
      { p: 15, q: 11, t: 2, lo: 30, hi: 70 }, // K=30, A=22, sum=52
      { p: 19, q: 15, t: 2, lo: 40, hi: 95 }, // K=38, A=30, sum=68
      { p: 11, q: 9, t: 3, lo: 45, hi: 75 }, // K=33, A=27, sum=60
      { p: 21, q: 17, t: 2, lo: 50, hi: 100 }, // K=42, A=34, sum=76
    ]);
    const khawlah = cfg.p * cfg.t;
    const ahmed = cfg.q * cfg.t;
    const ans = mode === "official" ? khawlah : khawlah - ahmed;

    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors:
        mode === "official"
          ? [cfg.p, ahmed, 3 * cfg.p, 4 * cfg.p, khawlah + 2]
          : [cfg.p - cfg.q, ans + 2, ans - 2, ans + 4, 3 * (cfg.p - cfg.q)],
      minAllowed: 2,
      maxAllowed: 95,
    });

    const isOfficial = mode === "official";
    return {
      scenarioId: mode,
      promptAr: isOfficial
        ? `تحتفل خولة وأحمد بعيد ميلادهما اليوم. لاحظ أحمد أن 1/${cfg.p} من عمر خولة يساوي 1/${cfg.q} من عمره. إذا كان مجموع عمريهما أكبر من ${cfg.lo} وأقل من ${cfg.hi} (وعمراهما عددان صحيحان)، فكم عمر خولة؟`
        : `تحتفل خولة وأحمد بعيد ميلادهما اليوم. لاحظ أحمد أن 1/${cfg.p} من عمر خولة يساوي 1/${cfg.q} من عمره. إذا كان مجموع عمريهما أكبر من ${cfg.lo} وأقل من ${cfg.hi} (وعمراهما عددان صحيحان)، فما الفرق بين عمريهما بالسنوات؟`,
      promptEn: isOfficial
        ? `Khawlah and Ahmed celebrate their birthday today. Ahmed notices that 1/${cfg.p} of Khawlah's age equals 1/${cfg.q} of his age. The sum of their integer ages is between ${cfg.lo} and ${cfg.hi}. How old is Khawlah?`
        : `Khawlah and Ahmed celebrate their birthday today. 1/${cfg.p} of Khawlah's age equals 1/${cfg.q} of Ahmed's age, and the sum of their integer ages is between ${cfg.lo} and ${cfg.hi}. What is the difference between their ages?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `نسبة عمري خولة وأحمد ضمن نطاق محدد`,
        preserveLtrCoordinates: true,
        data: {
          badgeAr: "النسبة والمضاعف الوحيد",
          badgeEn: "Ratio & Unique Multiple",
          lines: [
            `K / ${cfg.p} = A / ${cfg.q}`,
            `${cfg.lo} < K + A < ${cfg.hi}`,
            isOfficial ? `K = ?` : `K − A = ?`,
          ],
        },
      },
      options,
      correctOptionId,
      parameters: { mode, p: cfg.p, q: cfg.q, lo: cfg.lo, hi: cfg.hi },
      summaryAr: `عمر خولة ${cfg.p}t وعمر أحمد ${cfg.q}t، فيكون مجموعهما ${cfg.p + cfg.q}t؛ والمضاعف الوحيد بين ${cfg.lo} و${cfg.hi} يعطي t = ${cfg.t}، إذن الجواب ${ans}.`,
      summaryEn: `K = ${cfg.p}t, A = ${cfg.q}t, sum = ${cfg.p + cfg.q}t ∈ (${cfg.lo}, ${cfg.hi}) uniquely gives t = ${cfg.t} → ${ans}.`,
      stepsAr: [
        `بما أن ${cfg.p} و${cfg.q} أوليان نسبياً، فإن عمر خولة = ${cfg.p}t وعمر أحمد = ${cfg.q}t لعدد صحيح موجب t.`,
        `مجموع العمريين = (${cfg.p} + ${cfg.q})t = ${cfg.p + cfg.q}t.`,
        `القيمة الوحيدة التي تحقق ${cfg.lo} < ${cfg.p + cfg.q}t < ${cfg.hi} هي t = ${cfg.t}.`,
        isOfficial
          ? `إذن عمر خولة = ${cfg.p} × ${cfg.t} = ${khawlah}.`
          : `إذن الفرق بين عمريهما = (${cfg.p} − ${cfg.q}) × ${cfg.t} = ${ans}.`,
      ],
      stepsEn: [`Unique integer t = ${cfg.t} → answer = ${ans}.`],
      hintsAr: [
        `بما أن 1/${cfg.p} من عمر خولة يساوي 1/${cfg.q} من عمر أحمد، فإن نسبة عمريهما هي ${cfg.p} : ${cfg.q}.`,
        `إذن مجموع عمريهما يجب أن يكون من مضاعفات (${cfg.p} + ${cfg.q}) = ${cfg.p + cfg.q}.`,
        `أوجد المضاعف الوحيد للعدد ${cfg.p + cfg.q} المحصور بين ${cfg.lo} و${cfg.hi}.`,
      ],
      hintsEn: [
        `Their ages are in the ratio ${cfg.p} : ${cfg.q}.`,
        `Their sum must be a multiple of ${cfg.p + cfg.q}.`,
        `Find the unique multiple of ${cfg.p + cfg.q} strictly between ${cfg.lo} and ${cfg.hi}.`,
      ],
    };
  },
  solve: (p) => {
    const a = p.p as number;
    const b = p.q as number;
    const lo = p.lo as number;
    const hi = p.hi as number;
    let t = 1;
    while ((a + b) * t <= lo) t++;
    if ((a + b) * t >= hi) return "0";
    return String(p.mode === "official" ? a * t : (a - b) * t);
  },
});

// Source: Kangaroo KSA 2025 Junior Q14
const KSA_L5_T4_14 = makeKangarooTemplate({
  templateId: "KSA-L5-T4-14",
  axis: "NUM",
  points: 4,
  build(rng) {
    const mode = rng.bool() ? "official" : "parallel";
    const cfg = rng.pick([
      { x1: 12, x2: 15, p1: 50, p2: 80 }, // N=27, miss=6+3=9, hit1=6, hit2=12 (Official 2025 Q14!)
      { x1: 10, x2: 20, p1: 50, p2: 80 }, // N=30, miss=5+4=9, hit1=5, hit2=16
      { x1: 14, x2: 15, p1: 50, p2: 80 }, // N=29, miss=7+3=10, hit1=7, hit2=12
      { x1: 16, x2: 10, p1: 50, p2: 80 }, // N=26, miss=8+2=10, hit1=8, hit2=8
      { x1: 12, x2: 20, p1: 50, p2: 75 }, // N=32, miss=6+5=11, hit1=6, hit2=15
      { x1: 10, x2: 16, p1: 60, p2: 75 }, // N=26, miss=4+4=8, hit1=6, hit2=12
      { x1: 15, x2: 20, p1: 60, p2: 80 }, // N=35, miss=6+4=10, hit1=9, hit2=16
    ]);
    const totalShots = cfg.x1 + cfg.x2;
    const misses = Math.round((cfg.x1 * (100 - cfg.p1)) / 100 + (cfg.x2 * (100 - cfg.p2)) / 100);
    const hit1 = Math.round((cfg.x1 * cfg.p1) / 100);
    const hit2 = Math.round((cfg.x2 * cfg.p2) / 100);
    const ans = mode === "official" ? hit1 : hit2;

    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [ans - 2, ans - 1, ans + 1, ans + 2, cfg.x1],
      minAllowed: 2,
      maxAllowed: 30,
    });

    const isOfficial = mode === "official";
    return {
      scenarioId: mode,
      promptAr: isOfficial
        ? `أطلق باسم ${totalShots} طلقةً على هدفين (العلوي الأيسر والسفلي الأيمن). أصاب ${cfg.p1}% من الطلقات التي صوّبها على الهدف العلوي الأيسر و${cfg.p2}% من الطلقات على الهدف السفلي الأيمن، وأخطأ في ${misses} طلقات إجمالاً. كم مرةً صوّب وأصاب الهدف العلوي الأيسر؟`
        : `أطلق باسم ${totalShots} طلقةً على هدفين (العلوي الأيسر والسفلي الأيمن). أصاب ${cfg.p1}% من الطلقات التي صوّبها على الهدف العلوي الأيسر و${cfg.p2}% من الطلقات على الهدف السفلي الأيمن، وأخطأ في ${misses} طلقات إجمالاً. كم مرةً صوّب وأصاب الهدف السفلي الأيمن؟`,
      promptEn: isOfficial
        ? `Basem shoots ${totalShots} times at two targets. He hits ${cfg.p1}% of his shots at the top-left target and ${cfg.p2}% at the bottom-right target, missing ${misses} shots in total. How many times did he hit the top-left target?`
        : `Basem shoots ${totalShots} times at two targets, hitting ${cfg.p1}% at top-left and ${cfg.p2}% at bottom-right, with ${misses} total misses. How many times did he hit the bottom-right target?`,
      visual: {
        component: "FunctionTable",
        rendererVersion: "1.0.0",
        ariaLabelAr: `جدول نسب الإصابة والإخفاق على الهدفين`,
        preserveLtrCoordinates: true,
        data: {
          captionAr: `الإجمالي: ${totalShots} طلقة • الإخفاق: ${misses} طلقات`,
          captionEn: `Total: ${totalShots} shots • Missed: ${misses}`,
          headers: ["الهدف", "نسبة الإصابة", "نسبة الإخفاق"],
          rows: [
            ["العلوي الأيسر", `${cfg.p1}%`, `${100 - cfg.p1}%`],
            ["السفلي الأيمن", `${cfg.p2}%`, `${100 - cfg.p2}%`],
          ],
        },
      },
      options,
      correctOptionId,
      parameters: { mode, totalShots, p1: cfg.p1, p2: cfg.p2, misses },
      summaryAr: `بحل معادلة الإخفاق نجد أنه صوّب ${cfg.x1} طلقةً للأول و${cfg.x2} للثاني، فيكون عدد الإصابات للهدف ${isOfficial ? "العلوي الأيسر" : "السفلي الأيمن"} = ${ans}.`,
      summaryEn: `Solving the miss equation gives ${cfg.x1} and ${cfg.x2} shots, so hits = ${ans}.`,
      stepsAr: [
        `افرض أنه صوّب x طلقةً على الهدف الأول و(${totalShots} − x) على الثاني.`,
        `معادلة الإخفاق: ${100 - cfg.p1}% x + ${100 - cfg.p2}% (${totalShots} − x) = ${misses}.`,
        `بحل المعادلة نجد x = ${cfg.x1} وعدد طلقات الثاني = ${cfg.x2}.`,
        isOfficial
          ? `عدد إصابات الهدف الأول = ${cfg.p1}% × ${cfg.x1} = ${hit1}.`
          : `عدد إصابات الهدف الثاني = ${cfg.p2}% × ${cfg.x2} = ${hit2}.`,
      ],
      stepsEn: [`x = ${cfg.x1}, y = ${cfg.x2} → hits = ${ans}.`],
      hintsAr: [
        `حول نسب الإصابة إلى نسب إخفاق: ${100 - cfg.p1}% و ${100 - cfg.p2}%.`,
        `كوّن معادلة خطية لمجموع الطلقات الخاطئة (${misses}).`,
        `بعد إيجاد عدد الطلقات المصوّبة على الهدف، اضربه في نسبة إصابته.`,
      ],
      hintsEn: [
        `Miss rates are ${100 - cfg.p1}% and ${100 - cfg.p2}%.`,
        `Solve for the shots aimed at each target.`,
        `Multiply shots aimed by the hit percentage.`,
      ],
    };
  },
  solve: (p) => {
    const N = p.totalShots as number;
    const p1 = p.p1 as number;
    const p2 = p.p2 as number;
    const misses = p.misses as number;
    const m1 = 100 - p1;
    const m2 = 100 - p2;
    const x1 = Math.round((100 * misses - m2 * N) / (m1 - m2));
    const x2 = N - x1;
    return String(
      p.mode === "official"
        ? Math.round((x1 * p1) / 100)
        : Math.round((x2 * p2) / 100)
    );
  },
});

function solveGuaranteeDraw(n: number, k: number, mode: string, divisor: number): number {
  let good = 0;
  for (let i = 1; i <= n; i++) {
    if (mode === "official") {
      if (isPrime(i)) good++;
    } else {
      if (i % divisor === 0) good++;
    }
  }
  return n - good + k;
}

// Source: Kangaroo KSA 2025 Junior Q15
const KSA_L5_T4_15 = makeKangarooTemplate({
  templateId: "KSA-L5-T4-15",
  axis: "COM",
  points: 4,
  build(rng) {
    const mode = rng.bool() ? "official" : "parallel";
    const cfg =
      mode === "official"
        ? rng.pick([
            { n: 18, k: 3, divisor: 0 }, // 11 non-primes + 3 = 14 (Official 2025 Q15!)
            { n: 20, k: 3, divisor: 0 }, // 12 + 3 = 15
            { n: 20, k: 4, divisor: 0 }, // 12 + 4 = 16
            { n: 24, k: 3, divisor: 0 }, // 15 + 3 = 18
            { n: 25, k: 4, divisor: 0 }, // 16 + 4 = 20
            { n: 30, k: 3, divisor: 0 }, // 20 + 3 = 23
          ])
        : rng.pick([
            { n: 20, k: 3, divisor: 3 }, // 6 mults -> 14+3=17
            { n: 24, k: 4, divisor: 3 }, // 8 mults -> 16+4=20
            { n: 25, k: 3, divisor: 4 }, // 6 mults -> 19+3=22
            { n: 28, k: 4, divisor: 4 }, // 7 mults -> 21+4=25
            { n: 30, k: 3, divisor: 5 }, // 6 mults -> 24+3=27
            { n: 32, k: 4, divisor: 5 }, // 6 mults -> 26+4=30
          ]);

    const ans = solveGuaranteeDraw(cfg.n, cfg.k, mode, cfg.divisor);
    const badCount = ans - cfg.k;
    const goodCount = cfg.n - badCount;
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [ans - 2, ans - 1, ans + 1, ans + 2, badCount],
      minAllowed: 5,
      maxAllowed: 35,
    });

    const isOfficial = mode === "official";
    const targetAr = isOfficial ? "أعداد أولية" : `مضاعفات العدد ${cfg.divisor}`;
    const targetEn = isOfficial ? "prime numbers" : `multiples of ${cfg.divisor}`;

    return {
      scenarioId: mode,
      promptAr: `لدى سارة كيس به ${cfg.n} كرةً مرقمةً من 1 إلى ${cfg.n}. ما أصغر عدد من الكرات يجب على سارة إخراجها (دون نظر) لضمان إخراج ${arCount(cfg.k, AR_NOUNS.ball)} على الأقل تحمل ${targetAr}؟`,
      promptEn: `Sara has a bag of ${cfg.n} balls numbered 1 to ${cfg.n}. What is the smallest number of balls she must remove to guarantee at least ${cfg.k} balls with ${targetEn}?`,
      visual: {
        component: "NumberTiles",
        rendererVersion: "1.0.0",
        ariaLabelAr: `كرات مرقمة من 1 إلى ${cfg.n} ومبدأ برج الحمام`,
        preserveLtrCoordinates: true,
        data: {
          captionAr: `الكرات: 1 إلى ${cfg.n} • المطلوب ضمان ${cfg.k} من ${targetAr}`,
          captionEn: `Balls 1..${cfg.n} • Guarantee ${cfg.k} ${targetEn}`,
          tiles: [
            { text: "1", tone: "slate" },
            { text: "2", tone: "purple" },
            { text: "3", tone: "purple" },
            { text: "...", tone: "slate" },
            { text: String(cfg.n), tone: "amber" },
          ],
        },
      },
      options,
      correctOptionId,
      parameters: { mode, ...cfg },
      summaryAr: `من بين الأعداد 1..${cfg.n} يوجد ${goodCount} من ${targetAr} و${badCount} غير ذلك. في أسوأ حال نخرج جميع الـ ${badCount} أولاً ثم ${cfg.k}، فيكون الجواب ${badCount} + ${cfg.k} = ${ans}.`,
      summaryEn: `There are ${goodCount} target numbers and ${badCount} others; worst case needs ${badCount} + ${cfg.k} = ${ans}.`,
      stepsAr: [
        `نعدّ الأعداد التي تمثّل ${targetAr} من 1 إلى ${cfg.n} فنجد عددها ${goodCount}.`,
        `إذن عدد الكرات غير المطلوبة = ${cfg.n} − ${goodCount} = ${badCount}.`,
        `لضمان الحصول على ${cfg.k} كرات مطلوبة، نفترض أسوأ سيناريو: ${badCount} + ${cfg.k} = ${ans}.`,
      ],
      stepsEn: [`Non-target balls = ${badCount}; guaranteed draw = ${badCount} + ${cfg.k} = ${ans}.`],
      hintsAr: [
        `استخدم مبدأ أسوأ احتمال (مبدأ برج الحمام).`,
        `تذكّر أن العدد 1 ليس عدداً أولياً!`,
        `أضف ${cfg.k} إلى عدد الكرات التي لا تحقق الشرط.`,
      ],
      hintsEn: [
        `Use the worst-case (Pigeonhole) principle.`,
        `Remember that 1 is NOT a prime number!`,
        `Add ${cfg.k} to the count of non-qualifying balls.`,
      ],
    };
  },
  solve: (p) =>
    String(
      solveGuaranteeDraw(
        p.n as number,
        p.k as number,
        p.mode as string,
        p.divisor as number
      )
    ),
});

export const KSA_L5_TIER4: readonly TemplateGeneratorModule[] = [
  KSA_L5_T4_01,
  KSA_L5_T4_02,
  KSA_L5_T4_03,
  KSA_L5_T4_04,
  KSA_L5_T4_05,
  KSA_L5_T4_06,
  KSA_L5_T4_07,
  KSA_L5_T4_08,
  KSA_L5_T4_09,
  KSA_L5_T4_10,
  KSA_L5_T4_11,
  KSA_L5_T4_12,
  KSA_L5_T4_13,
  KSA_L5_T4_14,
  KSA_L5_T4_15,
] as const;
