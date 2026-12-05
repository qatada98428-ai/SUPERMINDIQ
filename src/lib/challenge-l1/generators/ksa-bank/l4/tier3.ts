/**
 * SUPER MIND CHALLENGE — Official Kangaroo KSA Bank (2020–2025)
 * Level 4 (Cadet — Grades 7 & 8 / الأول والثاني المتوسط)
 * 15 Distinct Easy (3-Point) Templates: KSA-L4-T3-01 .. KSA-L4-T3-15
 */

import type { TemplateGeneratorModule } from "../../../types";
import {
  buildFiveChoiceOptions,
  buildFiveNumericOptions,
  makeKangarooTemplate,
} from "../../upper-factory";
import { AR_NOUNS, arCount } from "../../../arabic-grammar";

function countUniqueCardNumbers(cards: string[]): number {
  const n = cards.length;
  const used = new Array<boolean>(n).fill(false);
  const results = new Set<string>();
  const perm: string[] = [];

  function dfs() {
    if (perm.length === n) {
      const joined = perm.join("");
      if (!joined.startsWith("0")) results.add(joined);
      return;
    }
    for (let i = 0; i < n; i++) {
      if (used[i]) continue;
      used[i] = true;
      perm.push(cards[i]);
      dfs();
      perm.pop();
      used[i] = false;
    }
  }
  dfs();
  return results.size;
}

function comb(n: number, k: number): number {
  if (k < 0 || k > n) return 0;
  let res = 1;
  for (let i = 1; i <= k; i++) {
    res = (res * (n - k + i)) / i;
  }
  return Math.round(res);
}

function isLandingPos(x: number, largeCount: number, largeStep: number, smallCount: number): boolean {
  const period = largeCount * largeStep + smallCount;
  const r = ((x % period) + period) % period;
  for (let i = 0; i <= largeCount; i++) {
    if (r === i * largeStep) return true;
  }
  return r > largeCount * largeStep;
}

// Source: Kangaroo KSA 2024 Cadet Q4 & 2021 Cadet Q3
const KSA_L4_T3_01 = makeKangarooTemplate({
  templateId: "KSA-L4-T3-01",
  axis: "NUM",
  points: 3,
  build(rng) {
    const mode = rng.bool() ? "authentic" : "parallel";
    if (mode === "authentic") {
      // (A * B) / (a1 * a2 + b1 * b2) — 2024 Q4 authentic structure
      const cases: [number, number][] = [
        [20, 24], // 480 / (0 + 8) = 60
        [20, 15], // 300 / (0 + 5) = 60 -> use [30, 15] -> 90
        [20, 36], // 720 / (0 + 18) = 40
        [30, 24], // 720 / (0 + 8) = 90
        [40, 25], // 1000 / (0 + 10) = 100
        [20, 45], // 900 / (0 + 20) = 45
        [10, 24], // 240 / (0 + 8) = 30
      ];
      const [A, B] = rng.pick(cases);
      const a1 = Math.floor(A / 10);
      const a2 = A % 10;
      const b1 = Math.floor(B / 10);
      const b2 = B % 10;
      const denom = a1 * a2 + b1 * b2;
      const ans = (A * B) / denom;
      const expr = `(${A} × ${B}) ÷ (${a1}×${a2} + ${b1}×${b2})`;
      const { options, correctOptionId } = buildFiveNumericOptions({
        rng,
        correct: ans,
        pedagogicalDistractors: [ans / 2, ans * 2, ans - 10, ans + 12, Math.max(2, Math.round(ans * 0.8))],
        minAllowed: 5,
        maxAllowed: 250,
      });
      return {
        scenarioId: "authentic-2024-q4",
        promptAr: `ما ناتج المقدار التالي: (${A} × ${B}) ÷ (${a1} × ${a2} + ${b1} × ${b2})؟`,
        promptEn: `What is the value of (${A} × ${B}) / (${a1}×${a2} + ${b1}×${b2})?`,
        visual: {
          component: "MathCard",
          rendererVersion: "1.0.0",
          ariaLabelAr: `كسر بسطه ${A} ضرب ${B} ومقامه ${a1} ضرب ${a2} زائد ${b1} ضرب ${b2}`,
          preserveLtrCoordinates: true,
          data: {
            badgeAr: "حساب قيمة مقدار كسري",
            badgeEn: "Fraction Value",
            lines: [expr, "= ?"],
          },
        },
        options,
        correctOptionId,
        parameters: { mode, A, B },
        summaryAr: `المقام يساوي ${a1 * a2} + ${b1 * b2} = ${denom}، وبقسمة ${A} × ${B} = ${A * B} على ${denom} ينتج ${ans}.`,
        summaryEn: `The denominator is ${a1 * a2} + ${b1 * b2} = ${denom}, and (${A} × ${B}) / ${denom} = ${ans}.`,
        stepsAr: [
          `نحسب المقام أولاً: ${a1} × ${a2} + ${b1} × ${b2} = ${a1 * a2} + ${b1 * b2} = ${denom}.`,
          `نحسب البسط أو نختصر قبل الضرب: (${A} × ${B}) ÷ ${denom} = ${ans}.`,
        ],
        stepsEn: [
          `Compute denominator: ${a1}×${a2} + ${b1}×${b2} = ${denom}.`,
          `Simplify (${A} × ${B}) / ${denom} = ${ans}.`,
        ],
        hintsAr: [
          `تذكّر أن الضرب يُنفَّذ قبل الجمع داخل المقام.`,
          `قيمة المقام تساوي ${denom}.`,
          `اختصر ${B} أو ${A} مع ${denom} لتسهيل الحساب.`,
        ],
        hintsEn: [
          `Apply order of operations in the denominator.`,
          `The denominator equals ${denom}.`,
          `Cancel common factors with ${denom} before multiplying.`,
        ],
      };
    }

    // Parallel mode (2021 Q3 structure): (A * B) / (a1 + a2 + b1 + b2)
    const cases: [number, number][] = [
      [20, 21], // 420 / 5 = 84
      [20, 26], // 520 / 10 = 52
      [20, 35], // 700 / 10 = 70
      [20, 17], // 340 / 10 = 34
      [30, 16], // 480 / 10 = 48
      [20, 42], // 840 / 8 = 105
    ];
    const [A, B] = rng.pick(cases);
    const a1 = Math.floor(A / 10);
    const a2 = A % 10;
    const b1 = Math.floor(B / 10);
    const b2 = B % 10;
    const denom = a1 + a2 + b1 + b2;
    const ans = (A * B) / denom;
    const expr = `(${A} × ${B}) ÷ (${a1} + ${a2} + ${b1} + ${b2})`;
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [ans - 4, ans + 4, ans / 2, ans + 20, ans - 10],
      minAllowed: 10,
      maxAllowed: 250,
    });
    return {
      scenarioId: "parallel-2021-q3",
      promptAr: `ما قيمة المقدار التالي: (${A} × ${B}) ÷ (${a1} + ${a2} + ${b1} + ${b2})؟`,
      promptEn: `What is the value of (${A} × ${B}) / (${a1} + ${a2} + ${b1} + ${b2})?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `كسر بسطه ${A} ضرب ${B} ومقامه مجموع الأرقام ${a1} و ${a2} و ${b1} و ${b2}`,
        preserveLtrCoordinates: true,
        data: {
          badgeAr: "مقدار عددي من أرقام السنة",
          badgeEn: "Digit-Sum Quotient",
          lines: [expr, "= ?"],
        },
      },
      options,
      correctOptionId,
      parameters: { mode, A, B },
      summaryAr: `مجموع أرقام المقام هو ${denom}، فيكون الناتج (${A} × ${B}) ÷ ${denom} = ${ans}.`,
      summaryEn: `The denominator sums to ${denom}, so (${A} × ${B}) / ${denom} = ${ans}.`,
      stepsAr: [
        `نجمع أرقام المقام: ${a1} + ${a2} + ${b1} + ${b2} = ${denom}.`,
        `نقسم ${A} × ${B} على ${denom} فنحصل على ${ans}.`,
      ],
      stepsEn: [
        `Sum the denominator digits: ${denom}.`,
        `Divide ${A} × ${B} by ${denom} to get ${ans}.`,
      ],
      hintsAr: [
        `احسب مجموع الأعداد في المقام أولاً.`,
        `المقام يساوي ${denom}.`,
        `اقسم ${A} على عامل من عوامل ${denom} ثم اضرب في ${B}.`,
      ],
      hintsEn: [
        `Add the numbers in the denominator first.`,
        `The denominator is ${denom}.`,
        `Simplify the fraction before multiplying.`,
      ],
    };
  },
  solve(p) {
    const A = p.A as number;
    const B = p.B as number;
    const a1 = Math.floor(A / 10);
    const a2 = A % 10;
    const b1 = Math.floor(B / 10);
    const b2 = B % 10;
    const denom = p.mode === "authentic" ? a1 * a2 + b1 * b2 : a1 + a2 + b1 + b2;
    return String((A * B) / denom);
  },
});

// Source: Kangaroo KSA 2024 Cadet Q6
const KSA_L4_T3_02 = makeKangarooTemplate({
  templateId: "KSA-L4-T3-02",
  axis: "COM",
  points: 3,
  build(rng) {
    const mode = rng.bool() ? "authentic" : "parallel";
    if (mode === "authentic") {
      // 3 cards placed side by side to form 4-digit numbers
      const sets: { cards: string[]; nameAr: string; nameEn: string }[] = [
        { cards: ["1", "5", "11"], nameAr: "ريم", nameEn: "Reem" }, // 4
        { cards: ["2", "7", "22"], nameAr: "سارة", nameEn: "Sara" }, // 4
        { cards: ["3", "8", "38"], nameAr: "نورة", nameEn: "Noura" }, // 5 -> 3838 duplicates! Wait: 3,8,38 => 3838 appears twice!
        { cards: ["2", "5", "25"], nameAr: "لمى", nameEn: "Lama" }, // 5
        { cards: ["4", "9", "47"], nameAr: "هند", nameEn: "Hind" }, // 6
        { cards: ["3", "3", "31"], nameAr: "منى", nameEn: "Mona" }, // 3
      ];
      const chosen = rng.pick(sets);
      const ans = countUniqueCardNumbers(chosen.cards);
      const { options, correctOptionId } = buildFiveNumericOptions({
        rng,
        correct: ans,
        pedagogicalDistractors: [3, 4, 5, 6, 8, 9],
        minAllowed: 1,
        maxAllowed: 12,
      });
      return {
        scenarioId: "authentic-2024-q6",
        promptAr: `لدى ${chosen.nameAr} ثلاث بطاقات مرقمة بالأعداد ${chosen.cards[0]} و ${chosen.cards[1]} و ${chosen.cards[2]}، كما هو موضح. تريد وضعها جنباً إلى جنب لتكوين عدد مكون من أربع خانات. كم عدداً مختلفاً مكوناً من أربع خانات يمكنها أن تصنع؟`,
        promptEn: `${chosen.nameEn} has three cards marked ${chosen.cards[0]}, ${chosen.cards[1]}, and ${chosen.cards[2]}. She places them side by side to make a four-digit number. How many different four-digit numbers can she make?`,
        visual: {
          component: "NumberTiles",
          rendererVersion: "1.0.0",
          ariaLabelAr: `ثلاث بطاقات عليها الأعداد ${chosen.cards.join(" و ")}`,
          preserveLtrCoordinates: true,
          data: {
            captionAr: "بطاقات تكوين الأعداد",
            captionEn: "Number Cards",
            tiles: [
              { text: chosen.cards[0], tone: "purple" },
              { text: chosen.cards[1], tone: "amber" },
              { text: chosen.cards[2], tone: "emerald" },
            ],
          },
        },
        options,
        correctOptionId,
        parameters: { mode, cards: chosen.cards },
        summaryAr: `بترتيب البطاقات الثلاث بكل الطرق الممكنة (6 تراتيب) وحذف الأعداد المكررة نحصل على ${ans} أعداد مختلفة.`,
        summaryEn: `Testing all 6 permutations of the three cards and removing duplicates yields ${ans} distinct four-digit numbers.`,
        stepsAr: [
          `عدد التراتيب الكلي لثلاث بطاقات هو 3 × 2 × 1 = 6 تراتيب.`,
          `نكتب كل ترتيب ونستبعد الأعداد المتطابقة الناتجة عند تجاور البطاقات المتشابهة، فيتبقى ${ans}.`,
        ],
        stepsEn: [
          `There are 3! = 6 total orderings of three cards.`,
          `Eliminating identical concatenated results leaves ${ans} distinct numbers.`,
        ],
        hintsAr: [
          `كم ترتيباً ممكناً لثلاث بطاقات مختلفة في الأصل؟ 6 تراتيب.`,
          `تحقّق مما إذا كان تبديل بطاقتين متجاورتين يعطي العدد نفسه.`,
          `اكتب التراتيب الستة واحذف التكرار لتعدّ النواتج الفريدة.`,
        ],
        hintsEn: [
          `Start with all 3! = 6 permutations.`,
          `Check whether swapping two adjacent cards yields the same number.`,
          `List all 6 and remove duplicates.`,
        ],
      };
    }

    // Parallel mode: 4 cards forming 5-digit numbers
    const sets: string[][] = [
      ["1", "1", "5", "11"], // distinct 5-digit numbers
      ["2", "3", "22", "3"],
      ["1", "2", "12", "5"],
      ["4", "4", "4", "47"],
      ["2", "5", "22", "5"],
      ["1", "3", "13", "3"],
    ];
    const cards = rng.pick(sets);
    const ans = countUniqueCardNumbers(cards);
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [ans - 2, ans - 1, ans + 1, ans + 2, ans + 4, 24],
      minAllowed: 2,
      maxAllowed: 26,
    });
    return {
      scenarioId: "parallel-4-cards",
      promptAr: `لدى طارق أربع بطاقات مرقمة بالأعداد ${cards.join(" ، ")}. يريد رصّها جنباً إلى جنب لتكوين عدد من خمس خانات. كم عدداً مختلفاً من خمس خانات يمكنه تكوينه؟`,
      promptEn: `Tareq has four cards marked ${cards.join(", ")}. He places them side by side to form a five-digit number. How many different five-digit numbers can he form?`,
      visual: {
        component: "NumberTiles",
        rendererVersion: "1.0.0",
        ariaLabelAr: `أربع بطاقات عليها الأعداد ${cards.join(" و ")}`,
        preserveLtrCoordinates: true,
        data: {
          captionAr: "أربع بطاقات لعدد من خمس خانات",
          captionEn: "Four Cards for a 5-Digit Number",
          tiles: [
            { text: cards[0], tone: "purple" },
            { text: cards[1], tone: "amber" },
            { text: cards[2], tone: "emerald" },
            { text: cards[3], tone: "rose" },
          ],
        },
      },
      options,
      correctOptionId,
      parameters: { mode, cards },
      summaryAr: `بعد سرد جميع التراتيب الممكنة للبطاقات الأربع واستبعاد الأعداد المتكررة نجد ${ans} عدداً مختلفاً.`,
      summaryEn: `Counting all unique concatenations of the 4 cards gives ${ans} distinct 5-digit numbers.`,
      stepsAr: [
        `نرتب البطاقات الأربع بجميع الطرق الممكنة مع الانتباه إلى البطاقات المتكررة والبطاقة المكونة من خانتين.`,
        `بعد إزالة أي ناتج مكرر، نحصل على ${ans} عدداً مختلفاً.`,
      ],
      stepsEn: [
        `Enumerate permutations carefully accounting for repeated digits.`,
        `Removing duplicates leaves ${ans} distinct five-digit numbers.`,
      ],
      hintsAr: [
        `لاحظ الأرقام المتشابهة في البطاقات عند تجاورها.`,
        `اختر أولاً موضع البطاقة المكونة من خانتين أو البطاقة المميزة.`,
        `احسب الحالات المميزة وتأكّد من عدم تكرار أي عدد.`,
      ],
      hintsEn: [
        `Watch out for identical concatenations from repeated digits.`,
        `Group cases by the position of the distinctive card.`,
        `Count each distinct 5-digit result once.`,
      ],
    };
  },
  solve(p) {
    return String(countUniqueCardNumbers(p.cards as string[]));
  },
});

// Source: Kangaroo KSA 2024 Cadet Q8
const KSA_L4_T3_03 = makeKangarooTemplate({
  templateId: "KSA-L4-T3-03",
  axis: "MEA",
  points: 3,
  build(rng) {
    const mode = rng.bool() ? "authentic" : "parallel";
    if (mode === "authentic") {
      // Max children that can ride with k adults
      const cases: [number, number, number][] = [
        [12, 20, 9], // 5
        [12, 18, 8], // 6
        [15, 25, 9], // 10
        [16, 24, 10], // 9
        [10, 15, 6], // 6
        [18, 30, 12], // 10
      ];
      const [A, C, k] = rng.pick(cases);
      const ans = Math.floor(((A - k) * C) / A);
      const { options, correctOptionId } = buildFiveNumericOptions({
        rng,
        correct: ans,
        pedagogicalDistractors: [A - k, ans - 1, ans + 1, ans + 2, C - k],
        minAllowed: 1,
        maxAllowed: 25,
      });
      return {
        scenarioId: "authentic-2024-q8",
        promptAr: `تنص تعليمات الوزن في مصعد على أنه يمكن أن يحمل إما ${A} بالغاً أو ${arCount(C, AR_NOUNS.child, "acc")}. وفقاً لتعليمات الوزن، ما أكبر عدد من الأطفال يمكنهم الركوب في المصعد مع ${A - (A - k)} بالغين؟`,
        promptEn: `An elevator's weight notice states it can carry either ${A} adults or ${C} children. What is the largest number of children that can ride in the elevator with ${k} adults?`,
        visual: {
          component: "MathCard",
          rendererVersion: "1.0.0",
          ariaLabelAr: `سعة المصعد ${A} بالغاً أو ${C} طفلاً وبداخله ${k} بالغين`,
          preserveLtrCoordinates: true,
          data: {
            badgeAr: "سعة المصعد بالتناسب",
            badgeEn: "Elevator Capacity",
            lines: [`${A} بالغ = ${C} طفل`, `${k} بالغ + ? طفل`],
          },
        },
        options,
        correctOptionId,
        parameters: { mode, A, C, k },
        summaryAr: `السعة المتبقية تعادل ${A - k} بالغين، وبالتناسب تعادل (${A - k} × ${C}) ÷ ${A} = ${ans} أطفال.`,
        summaryEn: `Remaining capacity is ${A - k} adults, equivalent to (${A - k} × ${C}) / ${A} = ${ans} children.`,
        stepsAr: [
          `المتبقي لإكمال سعة المصعد من البالغين هو ${A} − ${k} = ${A - k}.`,
          `كل ${A} بالغين يعادلون ${C} طفلاً، إذن ${A - k} بالغين يعادلون (${A - k} × ${C}) ÷ ${A} = ${ans}.`,
        ],
        stepsEn: [
          `Remaining adult capacity: ${A} − ${k} = ${A - k}.`,
          `Convert to children: (${A - k} × ${C}) / ${A} = ${ans}.`,
        ],
        hintsAr: [
          `احسب عدد البالغين الإضافيين الذين يتسع لهم المصعد.`,
          `يتبقى مكان لـ ${A - k} بالغين.`,
          `استخدم التناسب لتحويل ${A - k} بالغين إلى عدد مكافئ من الأطفال.`,
        ],
        hintsEn: [
          `Find how many more adults could still fit.`,
          `There is room for ${A - k} more adults.`,
          `Use proportions to convert ${A - k} adults into children.`,
        ],
      };
    }

    // Parallel mode: m children already inside -> max adults who can ride
    const cases: [number, number, number][] = [
      [12, 20, 5], // 9
      [15, 25, 10], // 9
      [16, 24, 9], // 10
      [12, 30, 10], // 8
      [14, 21, 9], // 8
      [18, 27, 12], // 10
    ];
    const [A, C, m] = rng.pick(cases);
    const ans = Math.floor(((C - m) * A) / C);
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [A - m, ans - 1, ans + 1, ans + 2, ans - 2],
      minAllowed: 1,
      maxAllowed: 25,
    });
    return {
      scenarioId: "parallel-max-adults",
      promptAr: `يحمل مصعد إما ${A} بالغاً أو ${arCount(C, AR_NOUNS.child, "acc")} كحد أقصى. إذا كان في المصعد حالياً ${arCount(m, AR_NOUNS.child)}، فما أكبر عدد من البالغين يمكنهم الركوب معهم؟`,
      promptEn: `An elevator can carry either ${A} adults or ${C} children. If ${m} children are already inside, what is the largest number of adults who can also ride?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `سعة المصعد ${A} بالغاً أو ${C} طفلاً وبداخله ${m} طفلاً`,
        preserveLtrCoordinates: true,
        data: {
          badgeAr: "التناسب العكسي لسعة المصعد",
          badgeEn: "Reverse Elevator Capacity",
          lines: [`${A} بالغ = ${C} طفل`, `${m} طفل + ? بالغ`],
        },
      },
      options,
      correctOptionId,
      parameters: { mode, A, C, m },
      summaryAr: `المتبقي من سعة المصعد يعادل ${C - m} طفلاً، وهو ما يكافئ (${C - m} × ${A}) ÷ ${C} = ${ans} بالغين.`,
      summaryEn: `Remaining capacity is ${C - m} children, equivalent to (${C - m} × ${A}) / ${C} = ${ans} adults.`,
      stepsAr: [
        `المساحة المتبقية في المصعد تكفي لـ ${C} − ${m} = ${C - m} طفلاً.`,
        `نحوّلها إلى بالغين بالتناسب: (${C - m} × ${A}) ÷ ${C} = ${ans}.`,
      ],
      stepsEn: [
        `Remaining child capacity: ${C} − ${m} = ${C - m}.`,
        `Convert to adults: (${C - m} × ${A}) / ${C} = ${ans}.`,
      ],
      hintsAr: [
        `كم طفلاً إضافياً يمكنه الركوب في المصعد؟`,
        `السعة المتبقية تعادل ${C - m} طفلاً.`,
        `اضرب في ${A} واقسم على ${C} لإيجاد عدد البالغين.`,
      ],
      hintsEn: [
        `Find the remaining child capacity first.`,
        `It equals ${C - m} children.`,
        `Multiply by ${A}/${C} to convert to adults.`,
      ],
    };
  },
  solve(p) {
    const A = p.A as number;
    const C = p.C as number;
    if (p.mode === "authentic") {
      return String(Math.floor(((A - (p.k as number)) * C) / A));
    }
    return String(Math.floor(((C - (p.m as number)) * A) / C));
  },
});

// Source: Kangaroo KSA 2024 Cadet Q10
const KSA_L4_T3_04 = makeKangarooTemplate({
  templateId: "KSA-L4-T3-04",
  axis: "MEA",
  points: 3,
  build(rng) {
    const mode = rng.bool() ? "authentic" : "parallel";
    if (mode === "authentic") {
      const cases: [number, number, number, number][] = [
        // [single, step, n1, n2]
        [78, 10, 4, 10], // L1=108, L2=168 (2024 Q10)
        [64, 12, 3, 8], // L1=88, L2=148
        [72, 15, 4, 9], // L1=117, L2=192
        [85, 8, 5, 11], // L1=117, L2=165
        [90, 14, 3, 7], // L1=118, L2=174
        [66, 11, 5, 10], // L1=110, L2=165
      ];
      const [single, step, n1, n2] = rng.pick(cases);
      const L1 = single + (n1 - 1) * step;
      const L2 = single + (n2 - 1) * step;
      const { options, correctOptionId } = buildFiveNumericOptions({
        rng,
        correct: single,
        pedagogicalDistractors: [single - step, single + step, single - 2 * step, L1 - n1 * step, single + 2],
        minAllowed: 30,
        maxAllowed: 140,
        formatAr: (n) => `${n} سم`,
        formatEn: (n) => `${n} cm`,
      });
      return {
        scenarioId: "authentic-2024-q10",
        promptAr: `طول مجموعة من ${n1} عربات تسوق متداخلة بشكل منتظم هو ${L1} سم، وطول مجموعة من ${n2} عربات تسوق من النوع نفسه هو ${L2} سم. ما طول عربة التسوق الواحدة؟`,
        promptEn: `The length of a set of ${n1} nested supermarket trolleys is ${L1} cm, and the length of ${n2} trolleys is ${L2} cm. What is the length of a single trolley?`,
        visual: {
          component: "FunctionTable",
          rendererVersion: "1.0.0",
          ariaLabelAr: `جدول يربط عدد العربات بالطول: ${n1} عربات طولها ${L1} سم و ${n2} عربات طولها ${L2} سم`,
          preserveLtrCoordinates: true,
          data: {
            captionAr: "أطوال عربات التسوق المتداخلة",
            captionEn: "Nested Trolley Lengths",
            headers: ["عدد العربات", `${n1}`, `${n2}`, "1"],
            rows: [["الطول (سم)", `${L1}`, `${L2}`, "?"]],
          },
        },
        options,
        correctOptionId,
        parameters: { mode, n1, n2, L1, L2 },
        summaryAr: `إضافة ${n2 - n1} عربات تزيد الطول بمقدار ${L2 - L1} سم، أي ${step} سم لكل عربة إضافية، إذن طول العربة الواحدة = ${L1} − ${n1 - 1} × ${step} = ${single} سم.`,
        summaryEn: `Adding ${n2 - n1} trolleys adds ${L2 - L1} cm, so ${step} cm per extra trolley. Single trolley = ${L1} − ${n1 - 1}×${step} = ${single} cm.`,
        stepsAr: [
          `الزيادة لكل عربة إضافية = (${L2} − ${L1}) ÷ (${n2} − ${n1}) = ${step} سم.`,
          `طول عربة واحدة = ${L1} − (${n1} − 1) × ${step} = ${single} سم.`,
        ],
        stepsEn: [
          `Extra length per trolley = (${L2} − ${L1}) / (${n2} − ${n1}) = ${step} cm.`,
          `One trolley = ${L1} − ${n1 - 1} × ${step} = ${single} cm.`,
        ],
        hintsAr: [
          `احسب الفرق بين الطولين واقسمه على فرق عدد العربات.`,
          `كل عربة إضافية تزيد الطول بمقدار ${step} سم.`,
          `اطرح الطول الإضافي لـ ${n1 - 1} عربات من ${L1} سم.`,
        ],
        hintsEn: [
          `Divide the length difference by the difference in trolley counts.`,
          `Each extra trolley adds ${step} cm.`,
          `Subtract ${n1 - 1} × ${step} from ${L1} cm.`,
        ],
      };
    }

    // Parallel mode: Stacked chairs -> find height of n3 chairs
    const cases: [number, number, number, number, number][] = [
      // [single, step, n1, n2, n3]
      [42, 6, 3, 7, 10], // L1=54, L2=78, ans=96
      [50, 8, 2, 6, 9], // L1=58, L2=90, ans=114
      [45, 5, 4, 10, 12], // L1=60, L2=90, ans=100
      [38, 7, 3, 8, 11], // L1=52, L2=87, ans=108
      [48, 9, 2, 5, 8], // L1=57, L2=84, ans=111
      [40, 6, 4, 9, 13], // L1=58, L2=88, ans=112
    ];
    const [single, step, n1, n2, n3] = rng.pick(cases);
    const L1 = single + (n1 - 1) * step;
    const L2 = single + (n2 - 1) * step;
    const ans = single + (n3 - 1) * step;
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [ans - step, ans + step, ans + 2 * step, ans - 2 * step, ans + 3],
      minAllowed: 60,
      maxAllowed: 160,
      formatAr: (n) => `${n} سم`,
      formatEn: (n) => `${n} cm`,
    });
    return {
      scenarioId: "parallel-stacked-chairs",
      promptAr: `ارتفاع كومة من ${n1} كراسي متداخلة هو ${L1} سم، وارتفاع كومة من ${n2} كراسي من النوع نفسه هو ${L2} سم. ما ارتفاع كومة مكونة من ${n3} كرسياً متداخلاً؟`,
      promptEn: `A stack of ${n1} identical chairs is ${L1} cm tall, and a stack of ${n2} chairs is ${L2} cm tall. How tall is a stack of ${n3} chairs?`,
      visual: {
        component: "FunctionTable",
        rendererVersion: "1.0.0",
        ariaLabelAr: `جدول ارتفاع الكراسي المتداخلة: ${n1} كراسي ارتفاعها ${L1} سم و ${n2} كراسي ارتفاعها ${L2} سم`,
        preserveLtrCoordinates: true,
        data: {
          captionAr: "ارتفاع الكراسي المتداخلة",
          captionEn: "Stacked Chair Heights",
          headers: ["عدد الكراسي", `${n1}`, `${n2}`, `${n3}`],
          rows: [["الارتفاع (سم)", `${L1}`, `${L2}`, "?"]],
        },
      },
      options,
      correctOptionId,
      parameters: { mode, n1, n2, n3, L1, L2 },
      summaryAr: `كل كرسي إضافي يضيف ${step} سم، إذن ارتفاع ${n3} كرسياً = ${L2} + (${n3} − ${n2}) × ${step} = ${ans} سم.`,
      summaryEn: `Each extra chair adds ${step} cm, so ${n3} chairs = ${L2} + (${n3} − ${n2}) × ${step} = ${ans} cm.`,
      stepsAr: [
        `زيادة الارتفاع لكل كرسي إضافي = (${L2} − ${L1}) ÷ (${n2} − ${n1}) = ${step} سم.`,
        `نضيف ${n3 - n2} كراسي إلى الكومة ذات ${n2} كراسي: ${L2} + ${n3 - n2} × ${step} = ${ans} سم.`,
      ],
      stepsEn: [
        `Increase per extra chair = (${L2} − ${L1}) / (${n2} − ${n1}) = ${step} cm.`,
        `Height of ${n3} chairs = ${L2} + ${n3 - n2} × ${step} = ${ans} cm.`,
      ],
      hintsAr: [
        `أوجد الزيادة في الارتفاع مقابل كل كرسي إضافي.`,
        `كل كرسي إضافي يرفع الكومة بمقدار ${step} سم.`,
        `أضف ${n3 - n2} × ${step} سم إلى ارتفاع ${n2} كراسي.`,
      ],
      hintsEn: [
        `Find the height gain per added chair.`,
        `Each extra chair adds ${step} cm.`,
        `Add ${n3 - n2} × ${step} cm to ${L2} cm.`,
      ],
    };
  },
  solve(p) {
    const n1 = p.n1 as number;
    const n2 = p.n2 as number;
    const L1 = p.L1 as number;
    const L2 = p.L2 as number;
    const step = (L2 - L1) / (n2 - n1);
    const single = L1 - (n1 - 1) * step;
    if (p.mode === "authentic") return String(single);
    return String(single + ((p.n3 as number) - 1) * step);
  },
});

// Source: Kangaroo KSA 2024 Cadet Q9
const KSA_L4_T3_05 = makeKangarooTemplate({
  templateId: "KSA-L4-T3-05",
  axis: "NUM",
  points: 3,
  build(rng) {
    const mode = rng.bool() ? "authentic" : "parallel";
    // Guaranteed unique 2x2 grid of 4 distinct positive integers: [[1, p*k], [p^2, p]]
    const pairs: [number, number][] = [
      [2, 3], // 1,6,4,2 => r:6,8 c:4,12 sum=13 (exact 2024 Q9)
      [2, 5], // 1,10,4,2 => r:10,8 c:4,20 sum=17
      [2, 7], // 1,14,4,2 => r:14,8 c:4,28 sum=21
      [3, 4], // 1,12,9,3 => r:12,27 c:9,36 sum=25
      [3, 5], // 1,15,9,3 => r:15,27 c:9,45 sum=28
      [3, 7], // 1,21,9,3 => r:21,27 c:9,63 sum=34
    ];
    const [p, k] = rng.pick(pairs);
    const a = 1;
    const b = p * k;
    const c = p * p;
    const d = p;
    const r1 = a * b;
    const r2 = c * d;
    const c1 = a * c;
    const c2 = b * d;

    if (mode === "authentic") {
      const ans = a + b + c + d;
      const { options, correctOptionId } = buildFiveNumericOptions({
        rng,
        correct: ans,
        pedagogicalDistractors: [ans - 3, ans - 1, ans + 1, ans + 2, ans + 4],
        minAllowed: 8,
        maxAllowed: 60,
      });
      return {
        scenarioId: "authentic-2024-q9",
        promptAr: `تم وضع أربعة أعداد صحيحة موجبة مختلفة على شبكة 2 × 2 ثم تمت تغطيتها. يظهر في الجدول حاصل ضرب العددين في كل صف وفي كل عمود. ما مجموع الأعداد الأربعة؟`,
        promptEn: `Four different positive integers are placed in a 2 × 2 grid and covered up. The products of each row and each column are shown. What is the sum of the four integers?`,
        visual: {
          component: "FunctionTable",
          rendererVersion: "1.0.0",
          ariaLabelAr: `شبكة 2 في 2 حواصل ضرب الصفوف ${r1} و ${r2} وحواصل ضرب الأعمدة ${c1} و ${c2}`,
          preserveLtrCoordinates: true,
          data: {
            captionAr: "حواصل ضرب الصفوف والأعمدة",
            captionEn: "Row & Column Products",
            headers: ["العمود 1", "العمود 2", "حاصل ضرب الصف"],
            rows: [
              ["?", "?", `= ${r1}`],
              ["?", "?", `= ${r2}`],
              [`= ${c1}`, `= ${c2}`, "×"],
            ],
          },
        },
        options,
        correctOptionId,
        parameters: { mode, r1, r2, c1, c2 },
        summaryAr: `القواسم المشتركة بين ${r1} و ${c1} هي 1 و ${p}. لو وضعنا ${p} في الزاوية العليا اليسرى لتكرر ${p} في أسفلها؛ لذا يجب وضع 1 فتصبح الأعداد (${a}، ${b}، ${c}، ${d}) ومجموعها ${ans}.`,
        summaryEn: `Common divisors of ${r1} and ${c1} are 1 and ${p}. Placing ${p} top-left repeats ${p} below it, forcing 1 top-left and entries (${a}, ${b}, ${c}, ${d}) with sum ${ans}.`,
        stepsAr: [
          `القاسم المشترك للعددين ${r1} و ${c1} لا يمكن أن يكون ${p} لأن ذلك يكرر ${p} في العمود الأول.`,
          `إذن العدد العلوي الأيسر هو 1، فتكون بقية الأعداد ${b} و ${c} و ${d}.`,
          `مجموع الأعداد الأربعة = ${a} + ${b} + ${c} + ${d} = ${ans}.`,
        ],
        stepsEn: [
          `Top-left divides gcd(${r1}, ${c1}) = ${p}, but ${p} would force a duplicate in column 1.`,
          `Thus top-left is 1, giving entries ${a}, ${b}, ${c}, ${d}.`,
          `Sum = ${a} + ${b} + ${c} + ${d} = ${ans}.`,
        ],
        hintsAr: [
          `انظر إلى القواسم المشتركة بين حاصل ضرب الصف الأول (${r1}) والعمود الأول (${c1}).`,
          `تذكّر أن الأعداد الأربعة يجب أن تكون مختلفة.`,
          `جرّب وضع العدد 1 في الخلية العليا اليسرى وأكمل باقي الشبكة.`,
        ],
        hintsEn: [
          `Find the common divisors of ${r1} and ${c1}.`,
          `Remember all four integers must be distinct.`,
          `Try placing 1 in the top-left cell.`,
        ],
      };
    }

    // Parallel mode: Ask for the largest of the four integers
    const ans = Math.max(a, b, c, d);
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [c, ans - 2, ans + 2, ans + 3, ans - 1],
      minAllowed: 4,
      maxAllowed: 40,
    });
    return {
      scenarioId: "parallel-largest-cell",
      promptAr: `وُضعت أربعة أعداد صحيحة موجبة مختلفة في خلايا شبكة 2 × 2، وكانت حواصل ضرب الصفين ${r1} و ${r2}، وحواصل ضرب العمودين ${c1} و ${c2}. ما أكبر عدد من بين هذه الأعداد الأربعة؟`,
      promptEn: `Four distinct positive integers fill a 2 × 2 grid with row products ${r1}, ${r2} and column products ${c1}, ${c2}. What is the largest of the four integers?`,
      visual: {
        component: "FunctionTable",
        rendererVersion: "1.0.0",
        ariaLabelAr: `شبكة ضرب بحواصل صفوف ${r1} و ${r2} وأعمدة ${c1} و ${c2}`,
        preserveLtrCoordinates: true,
        data: {
          captionAr: "أكبر عدد في شبكة الضرب",
          captionEn: "Largest Grid Entry",
          headers: ["العمود 1", "العمود 2", "ضرب الصف"],
          rows: [
            ["?", "?", `= ${r1}`],
            ["?", "?", `= ${r2}`],
            [`= ${c1}`, `= ${c2}`, "×"],
          ],
        },
      },
      options,
      correctOptionId,
      parameters: { mode, r1, r2, c1, c2 },
      summaryAr: `الأعداد الأربعة الوحيدة المختلفة التي تحقق الشبكة هي ${a} و ${b} و ${c} و ${d}، وأكبرها هو ${ans}.`,
      summaryEn: `The unique four distinct entries are ${a}, ${b}, ${c}, ${d}; the largest is ${ans}.`,
      stepsAr: [
        `الخلية العليا اليسرى تقسم ${r1} و ${c1}، ووضع ${p} يؤدي لتكراره، إذن قيمتها 1.`,
        `بقية الخلايا تصبح ${b} و ${c} و ${d}، فيكون الأكبر هو ${ans}.`,
      ],
      stepsEn: [
        `Top-left must be 1 to avoid repeating ${p}.`,
        `The entries are ${a}, ${b}, ${c}, ${d}, so the maximum is ${ans}.`,
      ],
      hintsAr: [
        `ابدأ بإيجاد العدد في الخلية العليا اليسرى من القواسم المشتركة لـ ${r1} و ${c1}.`,
        `استبعد أي اختيار يؤدي إلى تكرار عدد داخل الشبكة.`,
        `قارن الأعداد الأربعة بعد إكمال الشبكة واختر الأكبر.`,
      ],
      hintsEn: [
        `Start with the common divisors of ${r1} and ${c1}.`,
        `Reject any divisor that creates duplicate entries.`,
        `Pick the maximum of the four entries.`,
      ],
    };
  },
  solve(p) {
    const r1 = p.r1 as number;
    const r2 = p.r2 as number;
    const c1 = p.c1 as number;
    const c2 = p.c2 as number;
    for (let a = 1; a <= Math.min(r1, c1); a++) {
      if (r1 % a !== 0 || c1 % a !== 0) continue;
      const b = r1 / a;
      const c = c1 / a;
      if (r2 % c !== 0) continue;
      const d = r2 / c;
      if (b * d !== c2) continue;
      if (new Set([a, b, c, d]).size === 4) {
        return p.mode === "authentic"
          ? String(a + b + c + d)
          : String(Math.max(a, b, c, d));
      }
    }
    return "0";
  },
});

// Source: Kangaroo KSA 2023 Cadet Q4
const KSA_L4_T3_06 = makeKangarooTemplate({
  templateId: "KSA-L4-T3-06",
  axis: "NUM",
  points: 3,
  build(rng) {
    const mode = rng.bool() ? "authentic" : "parallel";
    const cases: [number, number, number, number][] = [
      // Vertex values [a, b, c, d] -> edges e1=a+b, e2=b+c, e3=c+d, e4=d+a
      [3, 5, 4, 9], // e1=8, e2=9, e3=13, e4=12 (2023 Q4 exact!)
      [4, 7, 5, 10], // 11, 12, 15, 14
      [2, 9, 6, 8], // 11, 15, 14, 10
      [5, 8, 7, 12], // 13, 15, 19, 17
      [6, 10, 4, 11], // 16, 14, 15, 17
      [7, 6, 9, 13], // 13, 15, 22, 20
    ];
    const [a, b, c, d] = rng.pick(cases);
    const e1 = a + b;
    const e2 = b + c;
    const e3 = c + d;
    const e4 = d + a;

    if (mode === "authentic") {
      const { options, correctOptionId } = buildFiveNumericOptions({
        rng,
        correct: e4,
        pedagogicalDistractors: [e4 - 1, e4 + 1, e4 + 2, e4 - 2, e1 + e2 - e3],
        minAllowed: 4,
        maxAllowed: 40,
      });
      return {
        scenarioId: "authentic-2023-q4",
        promptAr: `يريد خالد أن يكتب عدداً عند كل رأس وعلى كل ضلع في معيّن، بحيث يكون العدد المكتوب على كل ضلع مساوياً لمجموع العددين عند رأسيه الطرفيين. إذا كانت الأعداد المكتوبة بالترتيب على ثلاثة أضلاع متتالية هي ${e1} و ${e2} و ${e3}، فما العدد المكتوب على الضلع الرابع؟`,
        promptEn: `Khalid writes a number at each vertex and on each edge of a rhombus so each edge equals the sum of its two endpoint vertices. Three consecutive edges are marked ${e1}, ${e2}, and ${e3}. What number is written on the fourth edge?`,
        visual: {
          component: "MathCard",
          rendererVersion: "1.0.0",
          ariaLabelAr: `معين أضلاعه المتتالية تحمل الأعداد ${e1} و ${e2} و ${e3} وعلامة استفهام`,
          preserveLtrCoordinates: true,
          data: {
            badgeAr: "أضلاع المعين ورؤوسه",
            badgeEn: "Rhombus Edge Sums",
            lines: [`الضلع 1 = ${e1}  |  الضلع 2 = ${e2}`, `الضلع 3 = ${e3}  |  الضلع 4 = ?`],
          },
        },
        options,
        correctOptionId,
        parameters: { mode, e1, e2, e3 },
        summaryAr: `مجموع الضلعين المتقابلين متساوٍ دائماً لأنه يساوي مجموع الرؤوس الأربعة، إذن ${e1} + ${e3} = ${e2} + ? ومنه العدد الرابع = ${e4}.`,
        summaryEn: `Opposite edges have equal sums (both equal the sum of all 4 vertices): ${e1} + ${e3} = ${e2} + ? ⇒ ${e4}.`,
        stepsAr: [
          `مجموع الضلعين المتقابلين الأول والثالث = ${e1} + ${e3} = ${e1 + e3}.`,
          `مجموع الضلعين الثاني والرابع يساوي ${e1 + e3} أيضاً، إذن الضلع الرابع = ${e1 + e3} − ${e2} = ${e4}.`,
        ],
        stepsEn: [
          `Sum of opposite edges 1 and 3: ${e1} + ${e3} = ${e1 + e3}.`,
          `Fourth edge = ${e1 + e3} − ${e2} = ${e4}.`,
        ],
        hintsAr: [
          `ارمز لأعداد الرؤوس الأربعة بالرموز a و b و c و d.`,
          `لاحظ أن مجموع أي ضلعين متقابلين يساوي a + b + c + d.`,
          `احسب (${e1} + ${e3}) − ${e2}.`,
        ],
        hintsEn: [
          `Label the four vertex numbers a, b, c, d.`,
          `Notice that each pair of opposite edges sums to a + b + c + d.`,
          `Compute (${e1} + ${e3}) − ${e2}.`,
        ],
      };
    }

    // Parallel mode: Find sum of all 4 vertex numbers directly
    const ans = e1 + e3;
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [e1 + e2, e2 + e3, ans + 2, ans - 2, e1 + e2 + e3],
      minAllowed: 10,
      maxAllowed: 70,
    });
    return {
      scenarioId: "parallel-vertex-sum",
      promptAr: `كتب خالد عدداً عند كل رأس من رؤوس معيّن، ثم كتب على كل ضلع مجموع العددين عند طرفيه. إذا كانت الأعداد المكتوبة بالترتيب على ثلاثة أضلاع متتالية هي ${e1} و ${e2} و ${e3}، فما مجموع الأعداد الأربعة المكتوبة عند الرؤوس؟`,
      promptEn: `Each edge of a rhombus is labeled with the sum of its two endpoint vertices. Three consecutive edges have values ${e1}, ${e2}, and ${e3}. What is the sum of all four vertex numbers?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `معين ثلاثة من أضلاعه المتتالية ${e1} و ${e2} و ${e3} والمطلوب مجموع الرؤوس الأربعة`,
        preserveLtrCoordinates: true,
        data: {
          badgeAr: "مجموع أعداد الرؤوس الأربعة",
          badgeEn: "Sum of Four Vertices",
          lines: [`أضلاع متتالية: ${e1} ، ${e2} ، ${e3}`, `a + b + c + d = ?`],
        },
      },
      options,
      correctOptionId,
      parameters: { mode, e1, e2, e3 },
      summaryAr: `الضلع الأول والضلع الثالث متقابلان ويشملان الرؤوس الأربعة تماماً، إذن مجموع الرؤوس = ${e1} + ${e3} = ${ans}.`,
      summaryEn: `The 1st and 3rd edges are opposite and cover all four vertices once each, so the vertex sum is ${e1} + ${e3} = ${ans}.`,
      stepsAr: [
        `الضلع الأول يجمع الرأسين (a + b) = ${e1}، والضلع المقابل له (الثالث) يجمع الرأسين (c + d) = ${e3}.`,
        `إذن مجموع الرؤوس الأربعة = ${e1} + ${e3} = ${ans}.`,
      ],
      stepsEn: [
        `Edge 1 = a + b = ${e1}, opposite edge 3 = c + d = ${e3}.`,
        `Total vertex sum = ${e1} + ${e3} = ${ans}.`,
      ],
      hintsAr: [
        `اختر ضلعين متقابلين من بين الأضلاع الثلاثة المعطاة.`,
        `الضلعان المتقابلان هما الأول (${e1}) والثالث (${e3}).`,
        `اجمع قيمتي الضلعين المتقابلين لتحصل على مجموع الرؤوس الأربعة.`,
      ],
      hintsEn: [
        `Pick a pair of opposite edges among the three given.`,
        `Edges 1 (${e1}) and 3 (${e3}) are opposite.`,
        `Add them to get a + b + c + d.`,
      ],
    };
  },
  solve(p) {
    const e1 = p.e1 as number;
    const e2 = p.e2 as number;
    const e3 = p.e3 as number;
    return p.mode === "authentic" ? String(e1 + e3 - e2) : String(e1 + e3);
  },
});

// Source: Kangaroo KSA 2023 Cadet Q7
const KSA_L4_T3_07 = makeKangarooTemplate({
  templateId: "KSA-L4-T3-07",
  axis: "NUM",
  points: 3,
  build(rng) {
    const mode = rng.bool() ? "authentic" : "parallel";
    if (mode === "authentic") {
      const cases: [number, number][] = [
        [150, 40], // 15 (exact 2023 Q7)
        [200, 35], // 30
        [120, 25], // 30
        [160, 45], // 8
        [180, 30], // 36
        [240, 35], // 36
      ];
      const [total, headsPct] = rng.pick(cases);
      const tailsPct = 100 - headsPct;
      const ans = ((50 - headsPct) * total) / 100;
      const { options, correctOptionId } = buildFiveNumericOptions({
        rng,
        correct: ans,
        pedagogicalDistractors: [ans * 2, ans + 5, ans - 5, ans + 10, (headsPct * total) / 100],
        minAllowed: 2,
        maxAllowed: 120,
      });
      return {
        scenarioId: "authentic-2023-q7",
        promptAr: `لدى طارق ${arCount(total, AR_NOUNS.coin)}. عندما ألقاها جميعاً على الطاولة، أظهرت ${headsPct}% منها شعاراً، وأظهرت ${tailsPct}% منها كتابةً. كم قطعةً نقديةً من التي أظهرت كتابةً يجب أن يقلبها طارق ليصبح عدد العملات التي تُظهر كتابةً مساوياً لعدد العملات التي تُظهر شعاراً؟`,
        promptEn: `Tarek has ${total} coins. When thrown on the table, ${headsPct}% show heads and ${tailsPct}% show tails. How many tails must he flip so heads equal tails?`,
        visual: {
          component: "MathCard",
          rendererVersion: "1.0.0",
          ariaLabelAr: `${total} قطعة نقدية منها ${headsPct} بالمئة شعار و ${tailsPct} بالمئة كتابة`,
          preserveLtrCoordinates: true,
          data: {
            badgeAr: "موازنة النسب المئوية",
            badgeEn: "Balancing Coin Percentages",
            lines: [`إجمالي القطع = ${total}`, `شعار: ${headsPct}%  |  كتابة: ${tailsPct}%`],
          },
        },
        options,
        correctOptionId,
        parameters: { mode, total, headsPct },
        summaryAr: `للوصول إلى 50% لكل وجه، يجب قلب (50% − ${headsPct}%) = ${50 - headsPct}% من القطع، أي ${ans} قطعةً نقديةً.`,
        summaryEn: `To reach 50% each, flip (50% − ${headsPct}%) = ${50 - headsPct}% of ${total}, which is ${ans} coins.`,
        stepsAr: [
          `نريد أن تصبح نسبة الشعار 50% بدلاً من ${headsPct}%.`,
          `النسبة المطلوب قلبها = 50% − ${headsPct}% = ${50 - headsPct}%.`,
          `عدد القطع = ${total} × ${50 - headsPct} ÷ 100 = ${ans}.`,
        ],
        stepsEn: [
          `We need heads to rise from ${headsPct}% to 50%.`,
          `Percentage to flip = ${50 - headsPct}%.`,
          `Number of coins = ${total} × ${50 - headsPct}% = ${ans}.`,
        ],
        hintsAr: [
          `تذكّر أن قلب قطعة واحدة ينقص الكتابة بمقدار 1 ويزيد الشعار بمقدار 1.`,
          `النسبة المطلوب تحويلها هي الفرق بين 50% و ${headsPct}%.`,
          `احسب ${50 - headsPct}% من العدد ${total}.`,
        ],
        hintsEn: [
          `Flipping one coin moves 1 from tails to heads.`,
          `We must transfer ${50 - headsPct}% of the coins.`,
          `Compute ${50 - headsPct}% of ${total}.`,
        ],
      };
    }

    // Parallel mode: Flip from headsPct (> targetPct) down to targetPct
    const cases: [number, number, number][] = [
      [200, 65, 40], // 50
      [150, 70, 50], // 30
      [120, 75, 50], // 30
      [160, 80, 55], // 40
      [250, 68, 48], // 50
      [180, 60, 35], // 45
    ];
    const [total, headsPct, targetPct] = rng.pick(cases);
    const ans = ((headsPct - targetPct) * total) / 100;
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [ans - 5, ans + 5, ans + 10, ans - 10, (targetPct * total) / 100],
      minAllowed: 5,
      maxAllowed: 150,
    });
    return {
      scenarioId: "parallel-target-pct",
      promptAr: `على الطاولة ${arCount(total, AR_NOUNS.coin)}، تُظهر ${headsPct}% منها شعاراً. كم قطعةً نقديةً من التي تُظهر شعاراً يجب قلبها لتصبح نسبة القطع التي تُظهر شعاراً ${targetPct}% فقط؟`,
      promptEn: `There are ${total} coins on a table, and ${headsPct}% show heads. How many heads must be turned over so that only ${targetPct}% show heads?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `${total} قطعة نقدية بنسبة شعار حالية ${headsPct} بالمئة ونسبة مطلوبة ${targetPct} بالمئة`,
        preserveLtrCoordinates: true,
        data: {
          badgeAr: "تعديل النسبة المئوية",
          badgeEn: "Target Percentage Flip",
          lines: [`العدد الكلي = ${total}`, `${headsPct}%  →  ${targetPct}%`],
        },
      },
      options,
      correctOptionId,
      parameters: { mode, total, headsPct, targetPct },
      summaryAr: `الفرق في النسبة هو ${headsPct}% − ${targetPct}% = ${headsPct - targetPct}%، إذن عدد القطع المطلوب قلبها = ${ans}.`,
      summaryEn: `The percentage drop is ${headsPct - targetPct}%, so ${total} × ${headsPct - targetPct}% = ${ans} coins.`,
      stepsAr: [
        `الفرق المطلوب في النسبة المئوية = ${headsPct}% − ${targetPct}% = ${headsPct - targetPct}%.`,
        `عدد القطع = ${total} × ${headsPct - targetPct} ÷ 100 = ${ans}.`,
      ],
      stepsEn: [
        `Percentage reduction = ${headsPct - targetPct}%.`,
        `Coins to flip = ${total} × ${headsPct - targetPct}% = ${ans}.`,
      ],
      hintsAr: [
        `العدد الكلي للقطع لا يتغير عند قلب بعضها.`,
        `اطرح النسبة المستهدفة (${targetPct}%) من النسبة الحالية (${headsPct}%).`,
        `احسب ${headsPct - targetPct}% من ${total}.`,
      ],
      hintsEn: [
        `The total number of coins stays ${total}.`,
        `Subtract ${targetPct}% from ${headsPct}%.`,
        `Compute ${headsPct - targetPct}% of ${total}.`,
      ],
    };
  },
  solve(p) {
    const total = p.total as number;
    const headsPct = p.headsPct as number;
    if (p.mode === "authentic") {
      return String(((50 - headsPct) * total) / 100);
    }
    return String(((headsPct - (p.targetPct as number)) * total) / 100);
  },
});

// Source: Kangaroo KSA 2023 Cadet Q9
const KSA_L4_T3_08 = makeKangarooTemplate({
  templateId: "KSA-L4-T3-08",
  axis: "COM",
  points: 3,
  build(rng) {
    const mode = rng.bool() ? "authentic" : "parallel";
    if (mode === "authentic") {
      const cases: [number, number][] = [
        [5, 3], // 10 (exact 2023 Q9)
        [6, 3], // 20
        [7, 3], // 35
        [6, 2], // 15
        [7, 2], // 21
        [8, 3], // 56
      ];
      const [n, k] = rng.pick(cases);
      const ans = comb(n, k);
      const { options, correctOptionId } = buildFiveNumericOptions({
        rng,
        correct: ans,
        pedagogicalDistractors: [n * k, ans - 2, ans + 5, ans + 2, comb(n - 1, k)],
        minAllowed: 3,
        maxAllowed: 80,
      });
      return {
        scenarioId: "authentic-2023-q9",
        promptAr: `لدى مها ${n} أقراص دائرية ذات أحجام مختلفة. قررت أن تبني برجاً باستخدام ${k} أقراص منها بحيث يكون كل قرص في برجها أصغر من القرص الموجود أسفله. كم برجاً مختلفاً يمكن أن تبنيه مها؟`,
        promptEn: `Maha has ${n} circular discs of different sizes. She builds a tower using ${k} of them so each disc is smaller than the one below it. How many different towers can she construct?`,
        visual: {
          component: "NumberTiles",
          rendererVersion: "1.0.0",
          ariaLabelAr: `${n} أقراص بأحجام مختلفة لاختيار ${k} منها لبناء برج متناقص`,
          preserveLtrCoordinates: true,
          data: {
            captionAr: `اختيار ${k} أقراص من أصل ${n}`,
            captionEn: `Choose ${k} of ${n} Discs`,
            tiles: Array.from({ length: n }, (_, i) => ({
              text: `D${i + 1}`,
              tone: i % 2 === 0 ? ("purple" as const) : ("amber" as const),
            })),
          },
        },
        options,
        correctOptionId,
        parameters: { mode, n, k },
        summaryAr: `كل مجموعة من ${k} أقراص لها ترتيب واحد فقط من الأكبر للأسفل إلى الأصغر للأعلى، لذا عدد الأبراج = توافيق C(${n}, ${k}) = ${ans}.`,
        summaryEn: `Every choice of ${k} discs determines a unique strictly decreasing tower, so the count is C(${n}, ${k}) = ${ans}.`,
        stepsAr: [
          `بمجرد اختيار ${k} أقراص مختلفة، فإن ترتيبها في البرج محدد تلقائياً من الأكبر أسفل إلى الأصغر أعلى.`,
          `إذن عدد الأبراج = C(${n}, ${k}) = ${ans}.`,
        ],
        stepsEn: [
          `Once ${k} discs are chosen, their order is uniquely forced from largest to smallest.`,
          `Total towers = C(${n}, ${k}) = ${ans}.`,
        ],
        hintsAr: [
          `هل يوجد أكثر من طريقة لترتيب ${k} أقراص مختلفة بحيث يكون كل قرص أصغر مما تحته؟`,
          `لا؛ الترتيب وحيد، لذا المسألة هي اختيار ${k} أقراص من ${n} دون ترتيب.`,
          `احسب التوافيق C(${n}, ${k}).`,
        ],
        hintsEn: [
          `Once ${k} discs are picked, how many valid ways can they stack?`,
          `Only one way! So just count subsets of size ${k}.`,
          `Evaluate C(${n}, ${k}).`,
        ],
      };
    }

    // Parallel mode: Largest disc MUST be at the base of the k-disc tower -> C(n-1, k-1)
    const cases: [number, number][] = [
      [6, 3], // C(5,2)=10
      [7, 3], // C(6,2)=15
      [8, 3], // C(7,2)=21
      [7, 4], // C(6,3)=20
      [8, 4], // C(7,3)=35
      [6, 4], // C(5,3)=10 -> use [9, 3] => C(8,2)=28
    ];
    const [n, k] = rng.pick(cases);
    const ans = comb(n - 1, k - 1);
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [comb(n, k), comb(n - 1, k), ans - 2, ans + 3, n * (k - 1)],
      minAllowed: 3,
      maxAllowed: 80,
    });
    return {
      scenarioId: "parallel-fixed-base",
      promptAr: `لدى مها ${n} أقراص دائرية مختلفة الأحجام. تريد بناء برج من ${k} أقراص بحيث يكون كل قرص أصغر من الذي تحته، وبشرط أن يكون القرص الأكبر دائماً في قاعدة البرج. كم برجاً مختلفاً يمكنها بناؤه؟`,
      promptEn: `Maha has ${n} circular discs of different sizes. She builds a tower of ${k} discs with each disc smaller than the one below it, and the largest disc must be at the bottom. How many different towers can she build?`,
      visual: {
        component: "NumberTiles",
        rendererVersion: "1.0.0",
        ariaLabelAr: `${n} أقراص مختلفة الأحجام والقرص الأكبر مثبت في القاعدة`,
        preserveLtrCoordinates: true,
        data: {
          captionAr: `تثبيت القرص الأكبر واختيار ${k - 1} أقراص`,
          captionEn: `Fixed Base + Choose ${k - 1} Discs`,
          tiles: Array.from({ length: n }, (_, i) => ({
            text: `D${i + 1}`,
            tone: i === n - 1 ? ("rose" as const) : ("slate" as const),
          })),
        },
      },
      options,
      correctOptionId,
      parameters: { mode, n, k },
      summaryAr: `القرص الأكبر محجوز للقاعدة، فيبقى اختيار ${k - 1} أقراص من بين ${n - 1} قرصاً متبقياً، وعدد الطرق = C(${n - 1}, ${k - 1}) = ${ans}.`,
      summaryEn: `The largest disc is fixed at the base, leaving C(${n - 1}, ${k - 1}) = ${ans} ways to pick the remaining ${k - 1} discs.`,
      stepsAr: [
        `نضع القرص الأكبر في القاعدة (طريقة واحدة).`,
        `نختار ${k - 1} أقراص من الأقراص المتبقية وعددها ${n - 1} بطرق عددها C(${n - 1}, ${k - 1}) = ${ans}.`,
      ],
      stepsEn: [
        `Fix the largest disc at the bottom.`,
        `Choose ${k - 1} of the remaining ${n - 1} discs: C(${n - 1}, ${k - 1}) = ${ans}.`,
      ],
      hintsAr: [
        `القرص الأكبر تم اختياره بالفعل ليكون في الأسفل.`,
        `كم قرصاً إضافياً نحتاج، ومن بين كم قرصاً متبقياً؟`,
        `احسب C(${n - 1}, ${k - 1}).`,
      ],
      hintsEn: [
        `The bottom disc is already fixed.`,
        `Choose ${k - 1} more discs from the other ${n - 1}.`,
        `Compute C(${n - 1}, ${k - 1}).`,
      ],
    };
  },
  solve(p) {
    const n = p.n as number;
    const k = p.k as number;
    return p.mode === "authentic" ? String(comb(n, k)) : String(comb(n - 1, k - 1));
  },
});

// Source: Kangaroo KSA 2023 Cadet Q10 & 2020 Cadet Q10
const KSA_L4_T3_09 = makeKangarooTemplate({
  templateId: "KSA-L4-T3-09",
  axis: "LOG",
  points: 3,
  build(rng) {
    const mode = rng.bool() ? "authentic" : "parallel";
    if (mode === "authentic") {
      // 2023 Q10: 2x4 grid filled with a..a+7, equal row sums and equal col sums
      // Base solution for 1..8: top=[6,4,1,7], bot=[3,5,8,2] (colSum=9, rowSum=18)
      // Shifted by s: every entry + s, colSum = 9 + 2s, rowSum = 18 + 4s
      const variants: { s: number; g0: number; g1: number; g2: number; target: number }[] = [
        { s: 0, g0: 3, g1: 4, g2: 8, target: 7 }, // exact 2023 Q10
        { s: 1, g0: 4, g1: 5, g2: 9, target: 8 }, // 2..9
        { s: 2, g0: 5, g1: 6, g2: 10, target: 9 }, // 3..10
        { s: 3, g0: 6, g1: 7, g2: 11, target: 10 }, // 4..11
        { s: 4, g0: 7, g1: 8, g2: 12, target: 11 }, // 5..12
        { s: 5, g0: 8, g1: 9, g2: 13, target: 12 }, // 6..13
      ];
      const v = rng.pick(variants);
      const lo = 1 + v.s;
      const hi = 8 + v.s;
      const colSum = lo + hi;
      const rowSum = colSum * 2;
      const ans = v.target;
      const { options, correctOptionId } = buildFiveNumericOptions({
        rng,
        correct: ans,
        pedagogicalDistractors: [lo, lo + 1, hi - 3, hi - 2, hi],
        minAllowed: lo,
        maxAllowed: hi + 2,
      });
      return {
        scenarioId: "authentic-2023-q10",
        promptAr: `تريد فاطمة كتابة الأعداد من ${lo} إلى ${hi} في مربعات شبكة 2 × 4 بحيث يتساوى مجموع الأعداد في كل صف، كما يتساوى مجموع الأعداد في كل عمود. إذا كتبت بالفعل الأعداد ${v.g0} (أسفل العمود الأول) و ${v.g1} (أعلى العمود الثاني) و ${v.g2} (أسفل العمود الثالث)، فما العدد الذي ستكتبه في المربع العلوي من العمود الرابع؟`,
        promptEn: `Fatimah writes the numbers ${lo} to ${hi} in a 2 × 4 grid so both rows have equal sums and all four columns have equal sums. She has written ${v.g0}, ${v.g1}, and ${v.g2} as shown. What number goes in the top-right shaded cell?`,
        visual: {
          component: "FunctionTable",
          rendererVersion: "1.0.0",
          ariaLabelAr: `شبكة 2 في 4 فيها الأعداد ${v.g0} و ${v.g1} و ${v.g2} وخلية مطلوبة في أعلى اليمين`,
          preserveLtrCoordinates: true,
          data: {
            captionAr: `شبكة الأعداد من ${lo} إلى ${hi}`,
            captionEn: `Grid (${lo} to ${hi})`,
            headers: ["ع1", "ع2", "ع3", "ع4"],
            rows: [
              ["", `${v.g1}`, "", "?"],
              [`${v.g0}`, "", `${v.g2}`, ""],
            ],
          },
        },
        options,
        correctOptionId,
        parameters: { mode, lo, hi, g0: v.g0, g1: v.g1, g2: v.g2 },
        summaryAr: `مجموع كل عمود يساوي ${colSum} ومجموع كل صف يساوي ${rowSum}. إذن أعلى العمود الأول = ${colSum - v.g0} وأعلى الثالث = ${colSum - v.g2}، فيكون أعلى الرابع = ${rowSum} − (${colSum - v.g0} + ${v.g1} + ${colSum - v.g2}) = ${ans}.`,
        summaryEn: `Each column sums to ${colSum} and each row to ${rowSum}. Top row entries are ${colSum - v.g0}, ${v.g1}, ${colSum - v.g2}, leaving ${ans} in the top-right cell.`,
        stepsAr: [
          `مجموع الأعداد من ${lo} إلى ${hi} هو ${rowSum * 2}، إذن مجموع كل صف = ${rowSum} ومجموع كل عمود = ${colSum}.`,
          `أعلى العمود الأول = ${colSum} − ${v.g0} = ${colSum - v.g0}، وأعلى العمود الثالث = ${colSum} − ${v.g2} = ${colSum - v.g2}.`,
          `الخلية المطلوبة = ${rowSum} − (${colSum - v.g0} + ${v.g1} + ${colSum - v.g2}) = ${ans}.`,
        ],
        stepsEn: [
          `Total sum is ${rowSum * 2}, so row sum = ${rowSum} and column sum = ${colSum}.`,
          `Top-left = ${colSum - v.g0}, top-third = ${colSum - v.g2}.`,
          `Top-right = ${rowSum} − (${colSum - v.g0} + ${v.g1} + ${colSum - v.g2}) = ${ans}.`,
        ],
        hintsAr: [
          `احسب المجموع الكلي للأعداد الثمانية واقسمه على 2 لإيجاد مجموع كل صف، وعلى 4 لإيجاد مجموع كل عمود.`,
          `مجموع كل عمود = ${colSum}، استنتج منه الخلايا العليا في العمودين الأول والثالث.`,
          `اطرح مجموع الخلايا الثلاث الأولى في الصف العلوي من ${rowSum}.`,
        ],
        hintsEn: [
          `Compute the total sum, then divide by 2 for rows and by 4 for columns.`,
          `Each column sums to ${colSum}; fill in the top row's 1st and 3rd cells.`,
          `Subtract the first three top-row entries from ${rowSum}.`,
        ],
      };
    }

    // Parallel mode (2020 Q10): 3x3 ink-covered table, row sums & 2 col sums given -> find 3rd col sum
    const cases: [number, number, number, number, number][] = [
      [24, 26, 40, 27, 20], // ans=43 (exact 2020 Q10)
      [18, 25, 37, 22, 29], // ans=29
      [30, 22, 28, 25, 19], // ans=36
      [15, 34, 41, 31, 27], // ans=32
      [21, 29, 35, 24, 26], // ans=35
      [19, 28, 33, 21, 30], // ans=29
    ];
    const [r1, r2, r3, c1, c2] = rng.pick(cases);
    const total = r1 + r2 + r3;
    const ans = total - c1 - c2;
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [ans - 2, ans + 1, ans + 2, ans + 4, ans - 1],
      minAllowed: 10,
      maxAllowed: 70,
    });
    return {
      scenarioId: "parallel-2020-q10",
      promptAr: `كُتب عدد في كل خلية من جدول 3 × 3 ثم انسكب الحبر وغطّى جميع الأعداد الداخلية، لكن مجموع كل صف (${r1} و ${r2} و ${r3}) ومجموع العمودين الأولين (${c1} و ${c2}) بقيت ظاهرة. ما مجموع الأعداد في العمود الثالث؟`,
      promptEn: `Numbers in a 3 × 3 table are covered in ink, leaving only the three row sums (${r1}, ${r2}, ${r3}) and the first two column sums (${c1}, ${c2}). What is the sum of the third column?`,
      visual: {
        component: "FunctionTable",
        rendererVersion: "1.0.0",
        ariaLabelAr: `جدول 3 في 3 مغطى بالحبر ومجاميع صفوفه ${r1} و ${r2} و ${r3} ومجموعا عموديه ${c1} و ${c2}`,
        preserveLtrCoordinates: true,
        data: {
          captionAr: "مجاميع الصفوف والأعمدة في جدول 3×3",
          captionEn: "3×3 Row & Column Sums",
          headers: ["ع1", "ع2", "ع3", "مجموع الصف"],
          rows: [
            ["■", "■", "■", `${r1}`],
            ["■", "■", "■", `${r2}`],
            ["■", "■", "■", `${r3}`],
            [`${c1}`, `${c2}`, "?", "Σ"],
          ],
        },
      },
      options,
      correctOptionId,
      parameters: { mode, r1, r2, r3, c1, c2 },
      summaryAr: `مجموع الصفوف الثلاثة يساوي مجموع الأعمدة الثلاثة = ${total}، إذن مجموع العمود الثالث = ${total} − (${c1} + ${c2}) = ${ans}.`,
      summaryEn: `Sum of all rows equals sum of all columns = ${total}, so column 3 = ${total} − (${c1} + ${c2}) = ${ans}.`,
      stepsAr: [
        `المجموع الكلي للجدول = ${r1} + ${r2} + ${r3} = ${total}.`,
        `مجموع العمود الثالث = ${total} − (${c1} + ${c2}) = ${ans}.`,
      ],
      stepsEn: [
        `Total sum of all cells = ${r1} + ${r2} + ${r3} = ${total}.`,
        `Third column = ${total} − (${c1} + ${c2}) = ${ans}.`,
      ],
      hintsAr: [
        `كل خلية في الجدول تُجمع مرة في صفها ومرة في عمودها.`,
        `إذن مجموع الصفوف الثلاثة يساوي مجموع الأعمدة الثلاثة.`,
        `احسب (${r1} + ${r2} + ${r3}) − (${c1} + ${c2}).`,
      ],
      hintsEn: [
        `Every cell belongs to one row and one column.`,
        `So the sum of row totals equals the sum of column totals.`,
        `Compute (${r1} + ${r2} + ${r3}) − (${c1} + ${c2}).`,
      ],
    };
  },
  solve(p) {
    if (p.mode === "authentic") {
      const colSum = (p.lo as number) + (p.hi as number);
      const rowSum = colSum * 2;
      const top0 = colSum - (p.g0 as number);
      const top1 = p.g1 as number;
      const top2 = colSum - (p.g2 as number);
      return String(rowSum - top0 - top1 - top2);
    }
    return String(
      (p.r1 as number) + (p.r2 as number) + (p.r3 as number) - (p.c1 as number) - (p.c2 as number)
    );
  },
});

// Source: Kangaroo KSA 2022 Cadet Q3
const KSA_L4_T3_10 = makeKangarooTemplate({
  templateId: "KSA-L4-T3-10",
  axis: "PTH",
  points: 3,
  build(rng) {
    const mode = rng.bool() ? "authentic" : "parallel";
    const patterns: { lc: number; ls: number; sc: number; mult: number }[] = [
      { lc: 2, ls: 3, sc: 3, mult: 9 }, // period 9: 81 + {3} -> 84 (exact 2022 Q3)
      { lc: 2, ls: 4, sc: 2, mult: 8 }, // period 10
      { lc: 3, ls: 3, sc: 2, mult: 7 }, // period 11
      { lc: 2, ls: 5, sc: 2, mult: 7 }, // period 12
      { lc: 3, ls: 4, sc: 2, mult: 6 }, // period 14
      { lc: 2, ls: 3, sc: 3, mult: 11 }, // period 9: 99 + {3} -> 102
    ];
    const pat = rng.pick(patterns);
    const period = pat.lc * pat.ls + pat.sc;
    const base = pat.mult * period;

    if (mode === "authentic") {
      // Find the ONE number that Kengu WILL land on
      const correctVal = base + pat.ls;
      const distractors: number[] = [];
      for (let x = base + 1; x < base + period && distractors.length < 4; x++) {
        if (!isLandingPos(x, pat.lc, pat.ls, pat.sc)) {
          distractors.push(x);
        }
      }
      const candidates = rng.shuffle([correctVal, ...distractors]);
      const { options, correctOptionId } = buildFiveChoiceOptions({
        rng,
        correct: { canonicalValue: String(correctVal), labelAr: String(correctVal), labelEn: String(correctVal) },
        distractors: distractors.map((d) => ({
          canonicalValue: String(d),
          labelAr: String(d),
          labelEn: String(d),
        })),
      });
      return {
        scenarioId: "authentic-2022-q3",
        promptAr: `يبدأ الكنغر القفز من العدد 0 على خط الأعداد؛ يقفز أولاً ${pat.lc} قفزات كبيرة طول كل منها ${pat.ls} وحدات، ثم ${pat.sc} قفزات صغيرة طول كل منها وحدة واحدة، ويكرر النمط نفسه باستمرار. أي الأعداد التالية سيهبط عليها الكنغر؟`,
        promptEn: `Kengu starts at 0 on the number line and repeats: ${pat.lc} large jumps of ${pat.ls} units followed by ${pat.sc} small jumps of 1 unit. On which of these numbers will Kengu land?`,
        visual: {
          component: "CoinTrack",
          rendererVersion: "1.0.0",
          ariaLabelAr: `مسار قفزات الكنغر بدورة طولها ${period} وحدات`,
          preserveLtrCoordinates: true,
          data: {
            maxNum: Math.min(14, period),
            markers: [
              { pos: pat.ls, label: `+${pat.ls}` },
              { pos: pat.lc * pat.ls, label: `كبير` },
              { pos: Math.min(14, period), label: `دورة` },
            ],
            ruleLineAr: `${pat.lc} قفزات × (${pat.ls}) ثم ${pat.sc} قفزات × (1) ← دورة = ${period}`,
            ruleLineEn: `${pat.lc} jumps of ${pat.ls}, then ${pat.sc} jumps of 1 (period ${period})`,
          },
        },
        options,
        correctOptionId,
        parameters: { mode, lc: pat.lc, ls: pat.ls, sc: pat.sc, candidates },
        summaryAr: `طول الدورة الكاملة ${period} وحدات. بعد ${pat.mult} دورات يصل الكنغر إلى ${base}، ثم تقفز قفزته الكبيرة الأولى إلى ${base} + ${pat.ls} = ${correctVal}.`,
        summaryEn: `Each cycle covers ${period} units. After ${pat.mult} cycles he is at ${base}, then jumps +${pat.ls} to ${correctVal}.`,
        stepsAr: [
          `في كل دورة يقطع الكنغر ${pat.lc} × ${pat.ls} + ${pat.sc} = ${period} وحدات.`,
          `أقرب مضاعف للعدد ${period} هو ${pat.mult} × ${period} = ${base}.`,
          `من ${base} يهبط على ${base + pat.ls} (العدد الصحيح الوحيد بين الخيارات).`,
        ],
        stepsEn: [
          `One cycle covers ${pat.lc}×${pat.ls} + ${pat.sc} = ${period} units.`,
          `${pat.mult} cycles reach ${base}.`,
          `Next landing is ${base} + ${pat.ls} = ${correctVal}.`,
        ],
        hintsAr: [
          `احسب المسافة الكلية التي يقطعها الكنغر في دورة كاملة واحدة.`,
          `طول الدورة هو ${period}، ابحث عن باقي قسمة كل خيار على ${period}.`,
          `في الدورة الواحدة يهبط الكنغر على مضاعفات ${pat.ls} حتى ${pat.lc * pat.ls} ثم كل عدد حتى ${period}.`,
        ],
        hintsEn: [
          `Compute the total distance of one full cycle.`,
          `Check each option modulo ${period}.`,
          `Valid residues are multiples of ${pat.ls} up to ${pat.lc * pat.ls}, plus the final ${pat.sc} steps.`,
        ],
      };
    }

    // Parallel mode: Which number will Kengu NOT land on?
    const forbiddenVal = base + 1;
    const validList: number[] = [];
    for (let x = base; x <= base + period + pat.ls && validList.length < 4; x++) {
      if (isLandingPos(x, pat.lc, pat.ls, pat.sc)) validList.push(x);
    }
    const candidates = rng.shuffle([forbiddenVal, ...validList]);
    const { options, correctOptionId } = buildFiveChoiceOptions({
      rng,
      correct: { canonicalValue: String(forbiddenVal), labelAr: String(forbiddenVal), labelEn: String(forbiddenVal) },
      distractors: validList.map((d) => ({
        canonicalValue: String(d),
        labelAr: String(d),
        labelEn: String(d),
      })),
    });
    return {
      scenarioId: "parallel-not-landing",
      promptAr: `يقفز الكنغر من 0 بنمط متكرر: ${pat.lc} قفزات كبيرة طول كل منها ${pat.ls} وحدات، تليها ${pat.sc} قفزات صغيرة طول كل منها وحدة واحدة. أي الأعداد التالية لن يهبط عليها الكنغر أبداً؟`,
      promptEn: `Kengu jumps from 0 repeating ${pat.lc} large jumps of ${pat.ls} units and ${pat.sc} small jumps of 1 unit. On which number will Kengu NEVER land?`,
      visual: {
        component: "CoinTrack",
        rendererVersion: "1.0.0",
        ariaLabelAr: `مسار قفزات بدورة ${period} وحدات للبحث عن العدد الذي لا يهبط عليه الكنغر`,
        preserveLtrCoordinates: true,
        data: {
          maxNum: Math.min(14, period),
          markers: [
            { pos: pat.ls, label: `+${pat.ls}` },
            { pos: Math.min(14, period), label: `دورة` },
          ],
          ruleLineAr: `دورة القفز = ${period} وحدة`,
          ruleLineEn: `Jump cycle = ${period} units`,
        },
      },
      options,
      correctOptionId,
      parameters: { mode, lc: pat.lc, ls: pat.ls, sc: pat.sc, candidates },
      summaryAr: `العدد ${forbiddenVal} يعطي باقياً 1 عند القسمة على ${period}، والكنغر يتجاوز الباقي 1 بقفزته الكبيرة الأولى، لذا لن يهبط عليه أبداً.`,
      summaryEn: `${forbiddenVal} leaves remainder 1 mod ${period}, which Kengu skips over during his first large jump.`,
      stepsAr: [
        `طول الدورة الكاملة = ${period}.`,
        `بفحص بواقي قسمة الخيارات على ${period} نجد أن ${forbiddenVal} باقيه 1 وهو موضع يتجاوزه الكنغر.`,
      ],
      stepsEn: [
        `Cycle length is ${period}.`,
        `Checking remainders mod ${period}, ${forbiddenVal} has remainder 1 and is skipped.`,
      ],
      hintsAr: [
        `أوجد طول الدورة الكاملة للقفزات (${period}).`,
        `اقسم كل خيار على ${period} وانظر إلى الباقي.`,
        `القفزة الأولى من مضاعف ${period} تقفز مباشرة إلى +${pat.ls}.`,
      ],
      hintsEn: [
        `Find the cycle length (${period}).`,
        `Take each option modulo ${period}.`,
        `The first jump skips from 0 directly to ${pat.ls}.`,
      ],
    };
  },
  solve(p) {
    const lc = p.lc as number;
    const ls = p.ls as number;
    const sc = p.sc as number;
    const candidates = p.candidates as number[];
    const matches = candidates.filter((x) =>
      p.mode === "authentic" ? isLandingPos(x, lc, ls, sc) : !isLandingPos(x, lc, ls, sc)
    );
    return String(matches[0]);
  },
});

// Source: Kangaroo KSA 2022 Cadet Q7
const KSA_L4_T3_11 = makeKangarooTemplate({
  templateId: "KSA-L4-T3-11",
  axis: "NUM",
  points: 3,
  build(rng) {
    const mode = rng.bool() ? "authentic" : "parallel";
    const progressions: { start: number; diff: number; minusIdx: number }[] = [
      { start: 6, diff: 3, minusIdx: 4 }, // 6,9,12,15,18,21 -> -18 => 45 (exact 2022 Q7)
      { start: 4, diff: 2, minusIdx: 3 }, // 4,6,8,10,12,14 -> -10 => 34
      { start: 5, diff: 4, minusIdx: 2 }, // 5,9,13,17,21,25 -> -13 => 64
      { start: 7, diff: 3, minusIdx: 5 }, // 7,10,13,16,19,22 -> -22 => 43
      { start: 8, diff: 2, minusIdx: 1 }, // 8,10,12,14,16,18 -> -10 => 58
      { start: 3, diff: 5, minusIdx: 4 }, // 3,8,13,18,23,28 -> -23 => 47
    ];
    const pr = rng.pick(progressions);
    const nums = Array.from({ length: 6 }, (_, i) => pr.start + i * pr.diff);
    const totalSum = nums.reduce((acc, v) => acc + v, 0);
    const target = totalSum - 2 * nums[pr.minusIdx];

    if (mode === "authentic") {
      const gapChoice = (idx: number) => ({
        canonicalValue: `${nums[idx - 1]}-${nums[idx]}`,
        labelAr: `بين ${nums[idx - 1]} و ${nums[idx]}`,
        labelEn: `Between ${nums[idx - 1]} and ${nums[idx]}`,
      });
      const allGaps = [1, 2, 3, 4, 5];
      const correct = gapChoice(pr.minusIdx);
      const distractors = allGaps.filter((g) => g !== pr.minusIdx).map(gapChoice);
      const { options, correctOptionId } = buildFiveChoiceOptions({ rng, correct, distractors });
      return {
        scenarioId: "authentic-2022-q7",
        promptAr: `في العبارة الرياضية: ${nums.join(" □ ")} = ${target}، يريد سامي ملء أربعة فراغات بعلامة الجمع (+) وفراغ واحد فقط بعلامة الطرح (−) لتصبح العبارة صحيحة. أين يجب أن يضع علامة الطرح (−)؟`,
        promptEn: `In ${nums.join(" □ ")} = ${target}, Sami fills four boxes with '+' and one box with '−'. Where must he place the minus sign?`,
        visual: {
          component: "NumberTiles",
          rendererVersion: "1.0.0",
          ariaLabelAr: `الأعداد ${nums.join(" و ")} تساوي ${target} بوضع أربع علامات جمع وعلامة طرح واحدة`,
          preserveLtrCoordinates: true,
          data: {
            captionAr: `المطلوب: أربع (+) وواحدة (−) = ${target}`,
            captionEn: `Four (+) and one (−) = ${target}`,
            tiles: [
              ...nums.map((v) => ({ text: String(v), tone: "slate" as const })),
              { text: `= ${target}`, tone: "emerald" as const },
            ],
          },
        },
        options,
        correctOptionId,
        parameters: { mode, nums, target },
        summaryAr: `مجموع الأعداد كلها = ${totalSum}. تبديل (+) إلى (−) قبل عدد ينقص المجموع بمقدار ضعفه، إذن العدد المطروح = (${totalSum} − ${target}) ÷ 2 = ${nums[pr.minusIdx]}، وتوضع (−) بين ${nums[pr.minusIdx - 1]} و ${nums[pr.minusIdx]}.`,
        summaryEn: `Total sum is ${totalSum}. Flipping '+' to '−' reduces the sum by twice that term: (${totalSum} − ${target})/2 = ${nums[pr.minusIdx]}, so place '−' between ${nums[pr.minusIdx - 1]} and ${nums[pr.minusIdx]}.`,
        stepsAr: [
          `مجموع جميع الأعداد بعلامة (+) يساوي ${totalSum}.`,
          `الفرق عن الناتج المطلوب = ${totalSum} − ${target} = ${totalSum - target}.`,
          `العدد المسبوق بعلامة (−) هو نصف الفرق = ${nums[pr.minusIdx]}، فتوضع العلامة بين ${nums[pr.minusIdx - 1]} و ${nums[pr.minusIdx]}.`,
        ],
        stepsEn: [
          `All-plus sum = ${totalSum}.`,
          `Excess = ${totalSum} − ${target} = ${totalSum - target}.`,
          `Subtracted number = half the excess = ${nums[pr.minusIdx]}.`,
        ],
        hintsAr: [
          `احسب مجموع الأعداد الستة أولاً لو كانت جميع العلامات (+).`,
          `عند تغيير (+) إلى (−) قبل عدد ما، ينقص المجموع بمقدار ضعف ذلك العدد.`,
          `اقسم (${totalSum} − ${target}) على 2 لمعرفة العدد المطروح.`,
        ],
        hintsEn: [
          `Find the sum when all signs are '+'.`,
          `Changing '+' to '−' drops the total by twice that number.`,
          `Divide (${totalSum} − ${target}) by 2.`,
        ],
      };
    }

    // Parallel mode: Directly ask which number must be subtracted (numeric options)
    const ans = nums[pr.minusIdx];
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: nums.filter((v) => v !== ans),
      minAllowed: 1,
      maxAllowed: 40,
    });
    return {
      scenarioId: "parallel-subtracted-term",
      promptAr: `عند جمع خمسة أعداد من القائمة (${nums.join(" ، ")}) وطرح العدد السادس منها، حصلنا على الناتج ${target}. ما العدد الذي تم طرحه؟`,
      promptEn: `When five numbers from (${nums.join(", ")}) are added and the remaining one is subtracted, the result is ${target}. Which number was subtracted?`,
      visual: {
        component: "NumberTiles",
        rendererVersion: "1.0.0",
        ariaLabelAr: `ستة أعداد هي ${nums.join(" و ")} ناتج جمع خمسة وطرح السادس يساوي ${target}`,
        preserveLtrCoordinates: true,
        data: {
          captionAr: `جمع 5 أعداد وطرح واحد = ${target}`,
          captionEn: `Add 5, Subtract 1 = ${target}`,
          tiles: nums.map((v) => ({ text: String(v), tone: "purple" as const })),
        },
      },
      options,
      correctOptionId,
      parameters: { mode, nums, target },
      summaryAr: `مجموع الأعداد الستة = ${totalSum}، إذن العدد المطروح = (${totalSum} − ${target}) ÷ 2 = ${ans}.`,
      summaryEn: `Sum of all six is ${totalSum}, so the subtracted number is (${totalSum} − ${target})/2 = ${ans}.`,
      stepsAr: [
        `نجمع الأعداد الستة: ${totalSum}.`,
        `العدد المطروح يساوي (${totalSum} − ${target}) ÷ 2 = ${ans}.`,
      ],
      stepsEn: [
        `Sum all six numbers: ${totalSum}.`,
        `Subtracted number = (${totalSum} − ${target}) / 2 = ${ans}.`,
      ],
      hintsAr: [
        `أوجد مجموع الأعداد الستة كلها.`,
        `اطرح ${target} من المجموع الكلي.`,
        `اقسم الفرق على 2.`,
      ],
      hintsEn: [
        `Sum all six numbers.`,
        `Subtract ${target} from the total.`,
        `Divide the difference by 2.`,
      ],
    };
  },
  solve(p) {
    const nums = p.nums as number[];
    const target = p.target as number;
    const total = nums.reduce((acc, v) => acc + v, 0);
    const sub = (total - target) / 2;
    if (p.mode === "authentic") {
      const idx = nums.indexOf(sub);
      return `${nums[idx - 1]}-${nums[idx]}`;
    }
    return String(sub);
  },
});

// Source: Kangaroo KSA 2022 Cadet Q9 & 2021 Cadet Q4
const KSA_L4_T3_12 = makeKangarooTemplate({
  templateId: "KSA-L4-T3-12",
  axis: "COM",
  points: 3,
  build(rng) {
    const mode = rng.bool() ? "authentic" : "parallel";
    if (mode === "authentic") {
      // 2022 Q9: Positive integers between lo and hi with only odd digits
      const ranges: [number, number][] = [
        [100, 300], // 25 (exact 2022 Q9)
        [100, 500], // 50
        [100, 700], // 75
        [100, 900], // 100
        [300, 700], // 50 -> use [200, 600] = 50, [300, 800] = 75, [100, 350] = 35
        [100, 350], // 25 + 10 = 35
        [200, 550], // 25 + 10 = 35 -> use [200, 760] = 50 + 15 = 65
        [100, 540], // 50 + 10 = 60
      ];
      const [lo, hi] = rng.pick(ranges);
      let ans = 0;
      for (let x = lo + 1; x < hi; x++) {
        if (String(x).split("").every((ch) => Number(ch) % 2 === 1)) ans++;
      }
      const { options, correctOptionId } = buildFiveNumericOptions({
        rng,
        correct: ans,
        pedagogicalDistractors: [ans + 25, Math.max(5, ans - 10), ans + 15, ans * 2, ans + 5],
        minAllowed: 5,
        maxAllowed: 200,
      });
      return {
        scenarioId: "authentic-2022-q9",
        promptAr: `كم عدداً صحيحاً موجباً بين ${lo} و ${hi} جميع أرقام منازله فردية؟`,
        promptEn: `How many positive integers between ${lo} and ${hi} have only odd digits?`,
        visual: {
          component: "MathCard",
          rendererVersion: "1.0.0",
          ariaLabelAr: `الأعداد الصحيحة بين ${lo} و ${hi} ذات الأرقام الفردية فقط`,
          preserveLtrCoordinates: true,
          data: {
            badgeAr: "العدّ بالأرقام الفردية",
            badgeEn: "All-Odd-Digit Integers",
            lines: [`${lo} < N < ${hi}`, "الأرقام المسموحة: {1, 3, 5, 7, 9}"],
          },
        },
        options,
        correctOptionId,
        parameters: { mode, lo, hi },
        summaryAr: `لكل منزلة مئات فردية مسموحة يوجد 5 × 5 = 25 عدداً (مع مراعاة الحد الأعلى ${hi})، فيكون المجموع ${ans} عدداً.`,
        summaryEn: `Counting valid combinations of odd digits {1,3,5,7,9} strictly between ${lo} and ${hi} gives ${ans} integers.`,
        stepsAr: [
          `الأرقام الفردية الخمسة هي 1 و 3 و 5 و 7 و 9.`,
          `لكل رقم مئات فردي كامل داخل الفترة يوجد 5 خيارات للعشرات × 5 للآحاد = 25 عدداً.`,
          `بإحصاء جميع الأعداد المحصورة بين ${lo} و ${hi} نحصل على ${ans}.`,
        ],
        stepsEn: [
          `The 5 odd digits are 1, 3, 5, 7, 9.`,
          `Each full odd-hundreds block contributes 5 × 5 = 25 numbers.`,
          `Total strictly between ${lo} and ${hi} is ${ans}.`,
        ],
        hintsAr: [
          `كم رقماً فردياً يوجد بين 0 و 9؟ خمسة أرقام: 1، 3، 5، 7، 9.`,
          `حدّد أولاً القيم الممكنة لرقم المئات بين ${lo} و ${hi}.`,
          `اضرب عدد خيارات العشرات في عدد خيارات الآحاد (5 × 5 = 25) لكل مئة كاملة.`,
        ],
        hintsEn: [
          `There are 5 odd digits: 1, 3, 5, 7, 9.`,
          `Check which hundreds digits fit between ${lo} and ${hi}.`,
          `Each full odd hundred has 5 × 5 = 25 valid numbers.`,
        ],
      };
    }

    // Parallel mode (2021 Q4): k-digit numbers with consecutive ascending/descending digits
    const cases: { k: number; dir: "asc" | "desc" }[] = [
      { k: 4, dir: "asc" }, // 6 (exact 2021 Q4)
      { k: 3, dir: "asc" }, // 7
      { k: 5, dir: "asc" }, // 5
      { k: 4, dir: "desc" }, // 7 (9876..3210)
      { k: 3, dir: "desc" }, // 8 (987..210)
      { k: 5, dir: "desc" }, // 6 (98765..43210)
    ];
    const ch = rng.pick(cases);
    const ans = ch.dir === "asc" ? 10 - ch.k : 11 - ch.k;
    const dirAr = ch.dir === "asc" ? "تصاعدياً" : "تنازلياً";
    const dirEn = ch.dir === "asc" ? "ascending" : "descending";
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [ans - 1, ans + 1, ans - 2, ans + 2, ans + 3],
      minAllowed: 2,
      maxAllowed: 12,
    });
    return {
      scenarioId: "parallel-2021-q4",
      promptAr: `كم عدداً مكوناً من ${ch.k} خانات بحيث تكون أرقام خاناته متتالية ومرتبة ${dirAr} من اليسار إلى اليمين؟`,
      promptEn: `How many ${ch.k}-digit numbers have consecutive digits in ${dirEn} order from left to right?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `أعداد من ${ch.k} خانات بأرقام متتالية مرتبة ${dirAr}`,
        preserveLtrCoordinates: true,
        data: {
          badgeAr: `أرقام متتالية (${dirAr})`,
          badgeEn: `Consecutive ${dirEn} digits`,
          lines: [
            ch.dir === "asc" ? "1234, 2345, ..." : "9876, 8765, ...",
            `عدد الخانات = ${ch.k}`,
          ],
        },
      },
      options,
      correctOptionId,
      parameters: { mode, k: ch.k, dir: ch.dir },
      summaryAr:
        ch.dir === "asc"
          ? `أصغر رقم بداية ممكن هو 1 وأكبر رقم بداية هو ${10 - ch.k}، فيكون عدد الأعداد = ${ans}.`
          : `أكبر رقم نهاية هو ${10 - ch.k} وأصغر رقم نهاية هو 0 (في الآحاد)، فيكون عدد الأعداد = ${ans}.`,
      summaryEn:
        ch.dir === "asc"
          ? `Starting digits range from 1 to ${10 - ch.k}, giving ${ans} numbers.`
          : `Ending digits range from 0 to ${10 - ch.k}, giving ${ans} numbers.`,
      stepsAr: [
        ch.dir === "asc"
          ? `لا يمكن للخانة اليسرى أن تكون 0، فتبدأ الأعداد من 1 حتى ${10 - ch.k}.`
          : `يمكن لخانة الآحاد أن تصل إلى 0، فتنتهي الأعداد من 0 حتى ${10 - ch.k}.`,
        `إذن عدد هذه الأعداد يساوي ${ans}.`,
      ],
      stepsEn: [
        ch.dir === "asc"
          ? `Leading digit cannot be 0, so first digit runs from 1 to ${10 - ch.k}.`
          : `Last digit can be 0, running from 0 to ${10 - ch.k}.`,
        `Total count = ${ans}.`,
      ],
      hintsAr: [
        `تذكّر أن الرقم الأيسر لا يجوز أن يكون صفراً.`,
        ch.dir === "asc"
          ? `ما أكبر رقم يمكن أن يبدأ به عدد من ${ch.k} خانات تصاعدية؟`
          : `هل يُسمح بوجود الصفر في خانة الآحاد في الترتيب التنازلي؟ نعم!`,
        `عدّ جميع الأعداد الممكنة من الأصغر إلى الأكبر.`,
      ],
      hintsEn: [
        `Remember a multi-digit number cannot start with 0.`,
        ch.dir === "asc"
          ? `What is the largest possible starting digit?`
          : `Can 0 appear at the right-hand end? Yes!`,
        `Count all valid starting digits.`,
      ],
    };
  },
  solve(p) {
    if (p.mode === "authentic") {
      const lo = p.lo as number;
      const hi = p.hi as number;
      let count = 0;
      for (let x = lo + 1; x < hi; x++) {
        if (String(x).split("").every((ch) => Number(ch) % 2 === 1)) count++;
      }
      return String(count);
    }
    const k = p.k as number;
    return p.dir === "asc" ? String(10 - k) : String(11 - k);
  },
});

// Source: Kangaroo KSA 2021 Cadet Q7 & 2020 Cadet Q8
const KSA_L4_T3_13 = makeKangarooTemplate({
  templateId: "KSA-L4-T3-13",
  axis: "NUM",
  points: 3,
  build(rng) {
    const mode = rng.bool() ? "authentic" : "parallel";
    if (mode === "authentic") {
      // 2021 Q7: AB + CD = S => ADCB + CBAD = 101 * S
      const sums = [137, 124, 148, 156, 163, 119];
      const S = rng.pick(sums);
      const ans = 101 * S;
      const { options, correctOptionId } = buildFiveNumericOptions({
        rng,
        correct: ans,
        pedagogicalDistractors: [
          ans - 100, // forgetting carry (13737 for 137)
          ans + 100,
          ans + 1000,
          S * 100 + (S % 100),
          S * 1000 + S,
        ],
        minAllowed: 10000,
        maxAllowed: 250000,
      });
      return {
        scenarioId: "authentic-2021-q7",
        promptAr: `جمع طالب عددين مكونين من خانتين على السبورة فحصل على AB + CD = ${S}. ما ناتج جمع العددين المكونين من أربع خانات: ADCB + CBAD؟`,
        promptEn: `A student added two two-digit numbers and got AB + CD = ${S}. What answer will he get for the four-digit addition ADCB + CBAD?`,
        visual: {
          component: "MathCard",
          rendererVersion: "1.0.0",
          ariaLabelAr: `AB زائد CD يساوي ${S} والمطلوب ADCB زائد CBAD`,
          preserveLtrCoordinates: true,
          data: {
            badgeAr: "الجمع بالقيمة المنزلية",
            badgeEn: "Place-Value Addition",
            lines: [`AB + CD = ${S}`, "ADCB + CBAD = ?"],
          },
        },
        options,
        correctOptionId,
        parameters: { mode, S },
        summaryAr: `لأن الجمع إبدالي فإن AD + CB = ${S} أيضاً، وبالتالي ADCB + CBAD = 100 × ${S} + ${S} = 101 × ${S} = ${ans}.`,
        summaryEn: `By commutativity AD + CB = ${S} as well, so ADCB + CBAD = 100×${S} + ${S} = 101×${S} = ${ans}.`,
        stepsAr: [
          `نلاحظ أن CB + AD لها نفس مجموع الآحاد (B + D) ونفس مجموع العشرات (A + C)، إذن تساوي ${S}.`,
          `نكتب ADCB + CBAD = 100 × (AD + CB) + (CB + AD) = 101 × ${S} = ${ans}.`,
        ],
        stepsEn: [
          `Notice AD + CB = AB + CD = ${S} since both add the same tens and units digits.`,
          `Thus ADCB + CBAD = 100 × ${S} + ${S} = ${ans}.`,
        ],
        hintsAr: [
          `هل يتغير ناتج جمع عددين من خانتين إذا بدّلنا رقمي الآحاد بينهما؟`,
          `إذن AD + CB = ${S} و CB + AD = ${S}.`,
          `احسب 100 × ${S} + ${S} مع الانتباه لرقم الحَمل.`,
        ],
        hintsEn: [
          `Does swapping the units digits of AB and CD change their sum?`,
          `No! Both AD + CB and CB + AD equal ${S}.`,
          `Compute 100 × ${S} + ${S}, watching the carry.`,
        ],
      };
    }

    // Parallel mode (2020 Q8): Smallest product of 3 distinct numbers from a 6-element signed set
    const sets: number[][] = [
      [-5, -3, -1, 2, 4, 6], // -120 (exact 2020 Q8)
      [-6, -4, -2, 1, 3, 5], // -90
      [-7, -2, -1, 2, 3, 5], // -105
      [-4, -3, -2, 3, 5, 6], // -120 -> use [-5, -2, -1, 3, 4, 7] => -140
      [-5, -2, -1, 3, 4, 7], // -140
      [-8, -3, -1, 2, 3, 5], // -120 -> use [-6, -5, -1, 2, 3, 4] => -72
      [-6, -5, -1, 2, 3, 4], // -72
      [-7, -3, -1, 2, 4, 5], // -140 -> use [-4, -2, -1, 3, 5, 7] => -140
    ];
    const arr = rng.pick(sets);
    let minProd = Infinity;
    for (let i = 0; i < arr.length; i++) {
      for (let j = i + 1; j < arr.length; j++) {
        for (let k = j + 1; k < arr.length; k++) {
          const prod = arr[i] * arr[j] * arr[k];
          if (prod < minProd) minProd = prod;
        }
      }
    }
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: minProd,
      pedagogicalDistractors: [
        arr[0] * arr[1] * arr[2],
        arr[0] * arr[3] * arr[5],
        arr[1] * arr[4] * arr[5],
        minProd - 30,
        minProd + 24,
      ],
      minAllowed: -300,
      maxAllowed: -5,
    });
    return {
      scenarioId: "parallel-2020-q8",
      promptAr: `ترغب فاطمة في ضرب ثلاثة أعداد مختلفة من المجموعة {${arr.join(" ، ")}}. ما أقل حاصل ضرب يمكنها الحصول عليه؟`,
      promptEn: `Fatima wants to multiply three different numbers from {${arr.join(", ")}}. What is the smallest result she can obtain?`,
      visual: {
        component: "NumberTiles",
        rendererVersion: "1.0.0",
        ariaLabelAr: `ستة أعداد صحيحة هي ${arr.join(" و ")}`,
        preserveLtrCoordinates: true,
        data: {
          captionAr: "أصغر حاصل ضرب لثلاثة أعداد",
          captionEn: "Minimum Triple Product",
          tiles: arr.map((v) => ({
            text: String(v),
            tone: v < 0 ? ("rose" as const) : ("emerald" as const),
          })),
        },
      },
      options,
      correctOptionId,
      parameters: { mode, arr },
      summaryAr: `للحصول على أصغر ناتج (أكثر سالبية) نختار إما عدداً سالباً واحداً مع أكبر عددين موجبين، أو ثلاثة أعداد سالبة، وأقل ناتج هنا هو ${minProd}.`,
      summaryEn: `To minimize a product of three numbers, make it negative with the largest magnitude; testing both (−,+,+) and (−,−,−) gives ${minProd}.`,
      stepsAr: [
        `لكي يكون الناتج سالباً نختار إما (سالب × موجب × موجب) أو (سالب × سالب × سالب).`,
        `بمقارنة النواتج السالبة الممكنة نجد أن أصغرها هو ${minProd}.`,
      ],
      stepsEn: [
        `A negative product uses either 1 negative and 2 positives, or 3 negatives.`,
        `Comparing the largest-magnitude negative triples yields ${minProd}.`,
      ],
      hintsAr: [
        `العدد السالب الأصغر هو الأبعد عن الصفر يساراً (الأكبر في القيمة المطلقة).`,
        `جرّب ضرب أصغر عدد سالب في أكبر عددين موجبين.`,
        `قارن ذلك بحاصل ضرب الأعداد السالبة الثلاثة.`,
      ],
      hintsEn: [
        `A smaller negative number has a larger absolute value.`,
        `Try the most negative number times the two largest positive numbers.`,
        `Compare with the product of all three negative numbers.`,
      ],
    };
  },
  solve(p) {
    if (p.mode === "authentic") {
      return String(101 * (p.S as number));
    }
    const arr = p.arr as number[];
    let minProd = Infinity;
    for (let i = 0; i < arr.length; i++) {
      for (let j = i + 1; j < arr.length; j++) {
        for (let k = j + 1; k < arr.length; k++) {
          const prod = arr[i] * arr[j] * arr[k];
          if (prod < minProd) minProd = prod;
        }
      }
    }
    return String(minProd);
  },
});

// Source: Kangaroo KSA 2020 Cadet Q9 & 2025 Cadet Q5
const KSA_L4_T3_14 = makeKangarooTemplate({
  templateId: "KSA-L4-T3-14",
  axis: "TIM",
  points: 3,
  build(rng) {
    const mode = rng.bool() ? "authentic" : "parallel";
    if (mode === "authentic") {
      // 2020 Q9: Bus + walk = Tmix hours, bus + bus = Tbus hours => walk + walk = 2*Tmix - Tbus
      const cases: [number, number][] = [
        [3, 1], // 5 hours (exact 2020 Q9)
        [4, 2], // 6 hours
        [5, 2], // 8 hours
        [4, 1], // 7 hours
        [6, 2], // 10 hours
        [5, 1], // 9 hours
      ];
      const [tMix, tBus] = rng.pick(cases);
      const ans = 2 * tMix - tBus;
      const { options, correctOptionId } = buildFiveNumericOptions({
        rng,
        correct: ans,
        pedagogicalDistractors: [ans - 1, ans + 1, tMix + tBus, 2 * tMix, ans - 2],
        minAllowed: 2,
        maxAllowed: 18,
        formatAr: (n) => arCount(n, AR_NOUNS.hour),
        formatEn: (n) => `${n} hours`,
      });
      return {
        scenarioId: "authentic-2020-q9",
        promptAr: `يستغرق يحيى ${arCount(tMix, AR_NOUNS.hour)} للذهاب إلى المدرسة بالحافلة والعودة ماشياً، ويستغرق ${arCount(tBus, AR_NOUNS.hour)} إذا ذهب وعاد بالحافلة. كم ساعةً يستغرق إذا ذهب وعاد ماشياً؟`,
        promptEn: `Yahya takes ${tMix} hours to go to school by bus and walk back, and ${tBus} hour(s) if he goes by bus both ways. How many hours does it take if he walks both ways?`,
        visual: {
          component: "MathCard",
          rendererVersion: "1.0.0",
          ariaLabelAr: `حافلة ومشي ${tMix} ساعات، حافلة ذهاباً وإياباً ${tBus} ساعات`,
          preserveLtrCoordinates: true,
          data: {
            badgeAr: "زمن الذهاب والإياب",
            badgeEn: "Round-Trip Time",
            lines: [`حافلة + مشي = ${tMix} س`, `حافلة + حافلة = ${tBus} س`, "مشي + مشي = ?"],
          },
        },
        options,
        correctOptionId,
        parameters: { mode, tMix, tBus },
        summaryAr: `ضعف رحلة (حافلة + مشي) = ${2 * tMix} ساعات، وبطرح (حافلة + حافلة) = ${tBus} نحصل على (مشي + مشي) = ${ans} ساعات.`,
        summaryEn: `Doubling (bus + walk) gives ${2 * tMix} hours; subtracting (bus + bus = ${tBus}) yields (walk + walk) = ${ans} hours.`,
        stepsAr: [
          `ذهابان بالحافلة + إيابان بالمشي = 2 × ${tMix} = ${2 * tMix} ساعات.`,
          `نطرح رحلتي الحافلة (${tBus})، فيتبقى رحلتا المشي = ${2 * tMix} − ${tBus} = ${ans}.`,
        ],
        stepsEn: [
          `2 × (bus + walk) = ${2 * tMix} hours.`,
          `Subtracting (2 × bus = ${tBus}) gives (2 × walk) = ${ans} hours.`,
        ],
        hintsAr: [
          `كم يستغرق الذهاب بالحافلة في اتجاه واحد فقط؟`,
          `اضرب معادلة (حافلة + مشي = ${tMix}) في 2.`,
          `اطرح زمن الحافلة ذهاباً وإياباً (${tBus}) من الناتج.`,
        ],
        hintsEn: [
          `How long is a one-way bus ride?`,
          `Double the mixed trip time: 2 × ${tMix} = ${2 * tMix}.`,
          `Subtract the bus round-trip time (${tBus}).`,
        ],
      };
    }

    // Parallel mode (2025 Q5): How many intervals of m minutes are in h hours?
    const cases: [number, number][] = [
      [12, 12], // 60 (exact 2025 Q5)
      [15, 8], // 32
      [10, 7], // 42
      [20, 9], // 27
      [15, 12], // 48
      [12, 15], // 75
    ];
    const [m, h] = rng.pick(cases);
    const ans = (60 * h) / m;
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [h, m, h * 2, ans / 2, ans + 12],
      minAllowed: 6,
      maxAllowed: 120,
    });
    return {
      scenarioId: "parallel-2025-q5",
      promptAr: `كم مجموعةً مكونةً من ${m} دقيقةً توجد في ${arCount(h, AR_NOUNS.hour)}؟`,
      promptEn: `How many lots of ${m} minutes are there in ${h} hours?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `كم فترة من ${m} دقيقة توجد في ${h} ساعة`,
        preserveLtrCoordinates: true,
        data: {
          badgeAr: "تحويل الساعات إلى فترات",
          badgeEn: "Minutes in Hours",
          lines: [`${h} ساعة = ${60 * h} دقيقة`, `${60 * h} ÷ ${m} = ?`],
        },
      },
      options,
      correctOptionId,
      parameters: { mode, m, h },
      summaryAr: `في كل ساعة 60 ÷ ${m} = ${60 / m} مجموعات، إذن في ${h} ساعة يوجد ${h} × ${60 / m} = ${ans} مجموعةً.`,
      summaryEn: `Each hour contains 60 / ${m} = ${60 / m} lots, so ${h} hours contain ${h} × ${60 / m} = ${ans} lots.`,
      stepsAr: [
        `عدد المجموعات في الساعة الواحدة = 60 ÷ ${m} = ${60 / m}.`,
        `في ${h} ساعة = ${h} × ${60 / m} = ${ans}.`,
      ],
      stepsEn: [
        `Lots per hour = 60 / ${m} = ${60 / m}.`,
        `In ${h} hours: ${h} × ${60 / m} = ${ans}.`,
      ],
      hintsAr: [
        `الساعة الواحدة تساوي 60 دقيقةً.`,
        `اقسم 60 على ${m} لمعرفة عدد المجموعات في ساعة واحدة.`,
        `اضرب الناتج في ${h}.`,
      ],
      hintsEn: [
        `One hour equals 60 minutes.`,
        `Find how many ${m}-minute lots fit in 1 hour.`,
        `Multiply by ${h}.`,
      ],
    };
  },
  solve(p) {
    if (p.mode === "authentic") {
      return String(2 * (p.tMix as number) - (p.tBus as number));
    }
    return String((60 * (p.h as number)) / (p.m as number));
  },
});

// Source: Kangaroo KSA 2025 Cadet Q8 & Q9
const KSA_L4_T3_15 = makeKangarooTemplate({
  templateId: "KSA-L4-T3-15",
  axis: "LOG",
  points: 3,
  build(rng) {
    const mode = rng.bool() ? "authentic" : "parallel";
    if (mode === "authentic") {
      // 2025 Q8: d more truth-tellers than liars; everyone asked "Are you a truth-teller?"; N say "Yes". How many liars?
      const cases: [number, number][] = [
        [20, 10], // 5 (exact 2025 Q8)
        [24, 8], // 8
        [30, 12], // 9
        [26, 14], // 6
        [32, 10], // 11
        [28, 12], // 8
      ];
      const [N, d] = rng.pick(cases);
      const ans = (N - d) / 2;
      const { options, correctOptionId } = buildFiveNumericOptions({
        rng,
        correct: ans,
        pedagogicalDistractors: [0, N - ans, N, d, ans + 5],
        minAllowed: 0,
        maxAllowed: 40,
      });
      return {
        scenarioId: "authentic-2025-q8",
        promptAr: `يوجد في غرفة أشخاص صادقون دائماً وأشخاص كاذبون دائماً، بحيث يزيد عدد الصادقين على عدد الكاذبين بمقدار ${d}. سُئل كل من في الغرفة: «هل أنت صادق؟» فأجاب الجميع، وكان عدد من أجابوا بـ «نعم» هو ${N} شخصاً. كم عدد الكاذبين في الغرفة؟`,
        promptEn: `There are ${d} more truth-tellers than liars in a room. Everyone is asked, "Are you a truth-teller?" A total of ${N} people answer "Yes". How many liars are in the room?`,
        visual: {
          component: "MathCard",
          rendererVersion: "1.0.0",
          ariaLabelAr: `الفرق بين الصادقين والكاذبين ${d} والذين أجابوا بنعم ${N}`,
          preserveLtrCoordinates: true,
          data: {
            badgeAr: "الصادقون والكاذبون",
            badgeEn: "Truth-Tellers & Liars",
            lines: [`الصادقون − الكاذبون = ${d}`, `المجيبون بـ «نعم» = ${N}`],
          },
        },
        options,
        correctOptionId,
        parameters: { mode, N, d },
        summaryAr: `كل شخص في الغرفة سيجيب بـ «نعم» (الصادق لصدقه والكاذب لكذبه)، إذن العدد الكلي = ${N}، وعدد الكاذبين = (${N} − ${d}) ÷ 2 = ${ans}.`,
        summaryEn: `Both truth-tellers and liars answer "Yes", so total people = ${N}, and liars = (${N} − ${d})/2 = ${ans}.`,
        stepsAr: [
          `الصادق يجيب «نعم» صدقاً، والكاذب يجيب «نعم» كذباً؛ إذن مجموع من في الغرفة = ${N}.`,
          `لدينا ص + ك = ${N} و ص − ك = ${d}، فبطرحهما نجد 2ك = ${N - d}، ومنه ك = ${ans}.`,
        ],
        stepsEn: [
          `Everyone answers "Yes", so T + L = ${N}.`,
          `With T − L = ${d}, we get 2L = ${N - d}, so L = ${ans}.`,
        ],
        hintsAr: [
          `بماذا يجيب الشخص الكاذب عندما يُسأل «هل أنت صادق؟»؟`,
          `كل من في الغرفة يجيب بـ «نعم»، لذا إجمالي الأشخاص هو ${N}.`,
          `احسب (${N} − ${d}) ÷ 2.`,
        ],
        hintsEn: [
          `What does a liar say when asked "Are you a truth-teller?"`,
          `Everyone says "Yes", so total people = ${N}.`,
          `Compute (${N} − ${d}) / 2.`,
        ],
      };
    }

    // Parallel mode (2025 Q9): k overlapping circles in a chain, each area A, each of (k-1) overlaps area o
    const cases: [number, number, number][] = [
      [4, 8, 1], // 32 - 3 = 29
      [4, 10, 2], // 40 - 6 = 34
      [3, 9, 2], // 27 - 4 = 23
      [4, 12, 3], // 48 - 9 = 39
      [3, 11, 3], // 33 - 6 = 27
      [4, 9, 2], // 36 - 6 = 30
    ];
    const [k, A, o] = rng.pick(cases);
    const ans = k * A - (k - 1) * o;
    const cards =
      k === 4
        ? [`${A - o}`, `${o}`, `${A - 2 * o}`, `${o}`, `${A - 2 * o}`, `${o}`, `${A - o}`]
        : [`${A - o}`, `${o}`, `${A - 2 * o}`, `${o}`, `${A - o}`];
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [k * A, k * A - k * o, ans + 2, ans - 2, ans + o],
      minAllowed: 10,
      maxAllowed: 60,
      formatAr: (n) => `${n} سم²`,
      formatEn: (n) => `${n} cm²`,
    });
    return {
      scenarioId: "parallel-2025-q9",
      promptAr: `تتداخل ${k} دوائر متطابقة في سلسلة كما في الشكل، مساحة كل دائرة منها ${A} سم²، ومساحة كل منطقة تداخل بين دائرتين متجاورتين تساوي ${o} سم². ما المساحة الكلية التي يغطيها الشكل؟`,
      promptEn: `${k} identical circles, each of area ${A} cm², overlap in a chain as shown. Each overlap between two adjacent circles has area ${o} cm². What is the total area covered by the figure?`,
      visual: {
        component: "OverlapRings",
        rendererVersion: "1.0.0",
        ariaLabelAr: `${k} حلقات متداخلة مساحة كل منها ${A} ومساحة كل تداخل ${o}`,
        preserveLtrCoordinates: true,
        data: {
          captionAr: `${k} دوائر متداخلة`,
          captionEn: `${k} Overlapping Circles`,
          cards: cards.map((_, idx) => (idx % 2 === 1 ? `${o}` : "")),
          ringSumLabel: `مساحة كل دائرة = ${A} سم²`,
        },
      },
      options,
      correctOptionId,
      parameters: { mode, k, A, o },
      summaryAr: `مجموع مساحات الدوائر = ${k} × ${A} = ${k * A} سم²، ونطرح منه ${k - 1} مناطق تداخل (${(k - 1) * o} سم²) فنحصل على ${ans} سم².`,
      summaryEn: `Total circle area is ${k}×${A} = ${k * A} cm²; subtracting ${k - 1} overlaps (${(k - 1) * o} cm²) gives ${ans} cm².`,
      stepsAr: [
        `مجموع مساحات الدوائر الـ ${k} دون طرح التداخل = ${k} × ${A} = ${k * A} سم².`,
        `يوجد ${k - 1} مناطق تداخل حُسبت كل منها مرتين، ومجموعها = ${k - 1} × ${o} = ${(k - 1) * o} سم².`,
        `المساحة الكلية المغطاة = ${k * A} − ${(k - 1) * o} = ${ans} سم².`,
      ],
      stepsEn: [
        `Sum of individual areas = ${k} × ${A} = ${k * A} cm².`,
        `Subtract the ${k - 1} doubled overlaps: ${k - 1} × ${o} = ${(k - 1) * o} cm².`,
        `Covered area = ${ans} cm².`,
      ],
      hintsAr: [
        `كم منطقة تداخل توجد بين ${k} دوائر متسلسلة؟ (${k - 1} مناطق).`,
        `كل منطقة تداخل حُسبت مرتين عند جمع مساحات الدوائر.`,
        `احسب (${k} × ${A}) − (${k - 1} × ${o}).`,
      ],
      hintsEn: [
        `Count the overlap lenses between ${k} chained circles (${k - 1}).`,
        `Each overlap is counted twice in ${k} × ${A}.`,
        `Compute ${k * A} − ${(k - 1) * o}.`,
      ],
    };
  },
  solve(p) {
    if (p.mode === "authentic") {
      return String(((p.N as number) - (p.d as number)) / 2);
    }
    const k = p.k as number;
    const A = p.A as number;
    const o = p.o as number;
    return String(k * A - (k - 1) * o);
  },
});

export const KSA_L4_TIER3: TemplateGeneratorModule[] = [
  KSA_L4_T3_01,
  KSA_L4_T3_02,
  KSA_L4_T3_03,
  KSA_L4_T3_04,
  KSA_L4_T3_05,
  KSA_L4_T3_06,
  KSA_L4_T3_07,
  KSA_L4_T3_08,
  KSA_L4_T3_09,
  KSA_L4_T3_10,
  KSA_L4_T3_11,
  KSA_L4_T3_12,
  KSA_L4_T3_13,
  KSA_L4_T3_14,
  KSA_L4_T3_15,
];
