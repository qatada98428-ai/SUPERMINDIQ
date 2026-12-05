/**
 * SUPER MIND CHALLENGE — Level 3 (Benjamin — Grades 5 & 6)
 * 12 Distinct Easy (3-Point) Kangaroo Generators (L3-B3-01 .. L3-B3-12)
 */

import type { TemplateGeneratorModule } from "../../types";
import {
  buildFiveChoiceOptions,
  buildFiveNumericOptions,
  makeKangarooTemplate,
} from "../upper-factory";
import { AR_NOUNS, arCount } from "../../arabic-grammar";

function isPrime(n: number): boolean {
  if (n < 2) return false;
  for (let i = 2; i * i <= n; i++) if (n % i === 0) return false;
  return true;
}

function digitSum(n: number): number {
  return String(Math.abs(n))
    .split("")
    .reduce((s, ch) => s + Number(ch), 0);
}

function gcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    const t = x % y;
    x = y;
    y = t;
  }
  return x || 1;
}

function lcm(a: number, b: number): number {
  return (a * b) / gcd(a, b);
}

// L3-B3-01 (Kangaroo Benjamin 2024): Which number has a PRIME digit sum?
const L3_B3_01 = makeKangarooTemplate({
  templateId: "L3-B3-01",
  axis: "NUM",
  points: 3,
  build(rng) {
    const baseYear = rng.pick([2020, 2030, 2040, 2050]);
    const pool = Array.from({ length: 18 }, (_, i) => baseYear + i);
    const primeSumNums = pool.filter((n) => isPrime(digitSum(n)));
    const compSumNums = pool.filter((n) => !isPrime(digitSum(n)));
    const correct = rng.pick(primeSumNums);
    const dists = rng.sample(compSumNums, 4);
    const { options, correctOptionId } = buildFiveChoiceOptions({
      rng,
      correct: { canonicalValue: String(correct), labelAr: String(correct), labelEn: String(correct) },
      distractors: dists.map((n) => ({
        canonicalValue: String(n),
        labelAr: String(n),
        labelEn: String(n),
      })),
    });
    return {
      promptAr: "أيُّ عددٍ من الأعداد التالية يكون مجموع أرقامه عدداً أوّلياً؟",
      promptEn: "Which of the following numbers has a digit sum that is a PRIME number?",
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: "مقارنة مجموع الأرقام لتحديد العدد الأولي",
        preserveLtrCoordinates: true,
        data: {
          badgeAr: "مجموع الأرقام والأعداد الأولية",
          badgeEn: "Digit Sum & Prime Numbers",
          lines: ["2 + 0 + 2 + 4 = 8 (Not Prime)", "Sum of digits = Prime ?"],
        },
      },
      options,
      correctOptionId,
      parameters: { correct },
      summaryAr: `مجموع أرقام العدد ${correct} هو ${digitSum(correct)}، وهو عدد أوّلي (لا يقبل القسمة إلّا على 1 ونفسه).`,
      summaryEn: `The digit sum of ${correct} is ${digitSum(correct)}, which is prime.`,
      stepsAr: [
        "نجمع أرقام كل خيار على حدة.",
        `مجموع أرقام ${correct} يساوي ${String(correct).split("").join(" + ")} = ${digitSum(correct)} وهو عدد أوّلي.`,
        "بقية الخيارات مجموع أرقامها أعداد مؤلّفة (غير أوّلية).",
      ],
      stepsEn: [
        "Add the digits of each option.",
        `${correct} has digit sum ${digitSum(correct)}, which is the only prime sum.`,
      ],
      hintsAr: [
        "الأعداد الأوّلية الأولى هي: 2، 3، 5، 7، 11، 13.",
        "اجمع أرقام كل عدد من الخيارات الخمسة.",
        "اختر العدد الذي ناتج جمع أرقامه أوّلي.",
      ],
      hintsEn: [
        "Small prime numbers are 2, 3, 5, 7, 11, 13.",
        "Add the digits of each choice.",
        "Pick the one whose sum is prime.",
      ],
    };
  },
  solve: (p) => String(p.correct),
});

// L3-B3-02 (Kangaroo Benjamin 2021): LCM Simultaneous Departure
const L3_B3_02 = makeKangarooTemplate({
  templateId: "L3-B3-02",
  axis: "TIM",
  points: 3,
  build(rng) {
    const pairs = [
      { a: 12, b: 15 }, // 60
      { a: 15, b: 20 }, // 60
      { a: 10, b: 15 }, // 30
      { a: 12, b: 18 }, // 36
      { a: 15, b: 25 }, // 75
      { a: 16, b: 24 }, // 48
    ];
    const pr = rng.pick(pairs);
    const L = lcm(pr.a, pr.b);
    const startH = rng.int(6, 9);
    const totalM = startH * 60 + L;
    const fmt = (m: number) =>
      `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
    const ans = fmt(totalM);
    const { options, correctOptionId } = buildFiveChoiceOptions({
      rng,
      correct: { canonicalValue: ans, labelAr: ans, labelEn: ans },
      distractors: [
        fmt(startH * 60 + pr.a + pr.b),
        fmt(totalM - 10),
        fmt(totalM + 15),
        fmt(totalM + 30),
        fmt(startH * 60 + pr.b * 2),
      ].map((t) => ({ canonicalValue: t, labelAr: t, labelEn: t })),
    });
    return {
      promptAr: `ينطلق قطار من المحطة كلّ ${pr.a} دقيقةً، وتنطلق حافلة كلّ ${pr.b} دقيقةً. إذا انطلقا معاً الساعة ${fmt(startH * 60)} صباحاً، ففي أيّ وقتٍ سينطلقان معاً في المرة القادمة مباشرةً؟`,
      promptEn: `A train departs every ${pr.a} minutes and a bus departs every ${pr.b} minutes. Both leave together at ${fmt(startH * 60)}. At what earliest time will they next leave together?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `القطار كل ${pr.a} دقيقة والحافلة كل ${pr.b} دقيقة بدءاً من ${fmt(startH * 60)}`,
        preserveLtrCoordinates: true,
        data: {
          badgeAr: "المضاعف المشترك الأصغر",
          badgeEn: "Least Common Multiple",
          lines: [`Start: ${fmt(startH * 60)}`, `Train: +${pr.a} min  |  Bus: +${pr.b} min`],
        },
      },
      options,
      correctOptionId,
      parameters: { a: pr.a, b: pr.b, startH },
      summaryAr: `المضاعف المشترك الأصغر للعددين ${pr.a} و${pr.b} هو ${L} دقيقةً، فيلتقيان الساعة ${ans}.`,
      summaryEn: `LCM(${pr.a}, ${pr.b}) = ${L} minutes, so they next depart together at ${ans}.`,
      stepsAr: [
        `نوجد المضاعف المشترك الأصغر للعددين ${pr.a} و${pr.b} وهو ${L} دقيقةً.`,
        `نضيف ${L} دقيقةً إلى الساعة ${fmt(startH * 60)} فنصل إلى ${ans}.`,
      ],
      stepsEn: [
        `LCM(${pr.a}, ${pr.b}) = ${L} minutes.`,
        `Add ${L} minutes to ${fmt(startH * 60)} → ${ans}.`,
      ],
      hintsAr: [
        `اكتب مضاعفات ${pr.a} ومضاعفات ${pr.b} حتى تجد أول عدد مشترك بينهما!`,
        `أول مضاعف مشترك هو ${L} دقيقةً.`,
        `أضف ${L} دقيقةً إلى ساعة الانطلاق.`,
      ],
      hintsEn: [
        `List multiples of ${pr.a} and ${pr.b} to find their first match.`,
        `The LCM is ${L} minutes.`,
        `Add ${L} minutes to ${fmt(startH * 60)}.`,
      ],
    };
  },
  solve: (p) => {
    const m = (p.startH as number) * 60 + lcm(p.a as number, p.b as number);
    return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
  },
});

// L3-B3-03: Fraction of a Budget in Dinars
const L3_B3_03 = makeKangarooTemplate({
  templateId: "L3-B3-03",
  axis: "NUM",
  points: 3,
  build(rng) {
    const den = rng.pick([4, 5, 6, 8]);
    const num = rng.int(2, den - 1);
    const mult = rng.int(4, 12);
    const total = den * mult;
    const spent = num * mult;
    const left = total - spent;
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: left,
      pedagogicalDistractors: [spent, left - mult, left + mult, mult, total - num],
      minAllowed: 2,
      maxAllowed: total - 1,
      formatAr: (n) => arCount(n, AR_NOUNS.dinar),
      formatEn: (n) => `${n} dinars`,
    });
    return {
      promptAr: `كان مع طارق ${arCount(total, AR_NOUNS.dinar)}، أنفق ${num}/${den} من المبلغ في شراء كتب علمية. كم ديناراً بقي معه؟`,
      promptEn: `Tariq had ${total} dinars and spent ${num}/${den} of his money on science books. How many dinars does he have left?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `مبلغ ${total} ديناراً أُنفق منه ${num} على ${den}`,
        preserveLtrCoordinates: true,
        data: {
          badgeAr: "الكسور من كمية",
          badgeEn: "Fractions of a Quantity",
          lines: [`Total = ${total}`, `Spent = ${num}/${den} × ${total}`, `Left = ?`],
        },
      },
      options,
      correctOptionId,
      parameters: { total, num, den },
      summaryAr: `المبلغ المتبقي يمثل (${den - num}/${den}) من ${total}، أي ${arCount(left, AR_NOUNS.dinar)}.`,
      summaryEn: `The remaining ${den - num}/${den} of ${total} equals ${left} dinars.`,
      stepsAr: [
        `قيمة الجزء الواحد (1/${den}) = ${total} ÷ ${den} = ${mult}.`,
        `أنفق ${num} أجزاء = ${spent}، وتبقى ${den - num} أجزاء = ${den - num} × ${mult} = ${arCount(left, AR_NOUNS.dinar)}.`,
      ],
      stepsEn: [
        `One part (1/${den}) = ${total} ÷ ${den} = ${mult}.`,
        `Remaining (${den - num} parts) = ${den - num} × ${mult} = ${left} dinars.`,
      ],
      hintsAr: [
        `اقسم ${total} على المقام (${den}) لإيجاد قيمة الجزء الواحد.`,
        `إذا أنفق ${num} أجزاء من ${den}، فكم جزءاً بقي معه؟`,
        `اضرب عدد الأجزاء المتبقية (${den - num}) في قيمة الجزء الواحد.`,
      ],
      hintsEn: [
        `Divide ${total} by ${den} to find 1/${den}.`,
        `There are ${den - num} parts left out of ${den}.`,
        `Multiply ${den - num} × ${mult}.`,
      ],
    };
  },
  solve: (p) => String(((p.total as number) * ((p.den as number) - (p.num as number))) / (p.den as number)),
});

// L3-B3-04: Triangle Interior Angle Deduction (Isosceles / General)
const L3_B3_04 = makeKangarooTemplate({
  templateId: "L3-B3-04",
  axis: "SPA",
  points: 3,
  build(rng) {
    const a = rng.pick([35, 40, 45, 50, 55, 65]);
    const b = rng.pick([40, 50, 60, 70, 75]);
    const c = 180 - a - b;
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: c,
      pedagogicalDistractors: [c - 10, c + 10, 90 - a, a + b, 360 - a - b],
      minAllowed: 15,
      maxAllowed: 140,
      formatAr: (n) => `${n}°`,
      formatEn: (n) => `${n}°`,
    });
    return {
      promptAr: `في مثلثٍ ما، قياس الزاوية الأولى ${a}° وقياس الزاوية الثانية ${b}°. ما قياس الزاوية الثالثة؟`,
      promptEn: `In a triangle, two angles measure ${a}° and ${b}°. What is the measure of the third angle?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `زاويتان في مثلث قياسهما ${a} و ${b} درجة`,
        preserveLtrCoordinates: true,
        data: {
          badgeAr: "مجموع زوايا المثلث = 180°",
          badgeEn: "Triangle Angle Sum = 180°",
          lines: [`∠A = ${a}°   |   ∠B = ${b}°`, `∠C = ?`],
        },
      },
      options,
      correctOptionId,
      parameters: { a, b },
      summaryAr: `مجموع زوايا المثلث 180°، إذن الزاوية الثالثة = 180° − (${a}° + ${b}°) = ${c}°.`,
      summaryEn: `180° − (${a}° + ${b}°) = ${c}°.`,
      stepsAr: [
        `نجمع الزاويتين المعلومتين: ${a}° + ${b}° = ${a + b}°.`,
        `نطرح من 180°: 180° − ${a + b}° = ${c}°.`,
      ],
      stepsEn: [`Add: ${a}° + ${b}° = ${a + b}°.`, `Subtract from 180°: ${c}°.`],
      hintsAr: [
        "تذكّر أن مجموع زوايا أي مثلث يساوي 180° دائماً.",
        `اجمع ${a} + ${b} أولاً.`,
        "اطرح المجموع من 180.",
      ],
      hintsEn: ["Angles in any triangle add up to 180°.", `Add ${a} + ${b}.`, "Subtract from 180."],
    };
  },
  solve: (p) => String(180 - (p.a as number) - (p.b as number)),
});

// L3-B3-05: Nested Midpoint Squares Area Ratio
const L3_B3_05 = makeKangarooTemplate({
  templateId: "L3-B3-05",
  axis: "MEA",
  points: 3,
  build(rng) {
    const outerSide = rng.pick([4, 6, 8, 10, 12]);
    const layers = rng.pick([2, 3]);
    const outerArea = outerSide * outerSide;
    const innerArea = layers === 2 ? outerArea / 2 : outerArea / 4;
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: innerArea,
      pedagogicalDistractors: [outerArea, outerArea / 2, outerArea / 4, innerArea + 4, innerArea - 4],
      minAllowed: 2,
      maxAllowed: outerArea,
      formatAr: (n) => `${n} سم²`,
      formatEn: (n) => `${n} cm²`,
    });
    return {
      promptAr:
        layers === 2
          ? `رُسم مربع أصفر داخل مربع كبير طول ضلعه ${outerSide} سم بحيث تقع رؤوس المربع الأصفر في منتصفات أضلاع المربع الكبير تماماً. ما مساحة المربع الأصفر؟`
          : `رُسم مربع أصفر بتوصيل منتصفات أضلاع مربع كبير طول ضلعه ${outerSide} سم، ثم رُسم مربع أخضر صغير بتوصيل منتصفات أضلاع المربع الأصفر. ما مساحة المربع الأخضر الصغير؟`,
      promptEn:
        layers === 2
          ? `A yellow square is formed by connecting the midpoints of a ${outerSide} cm × ${outerSide} cm square. What is the area of the yellow square?`
          : `A yellow square connects the midpoints of a ${outerSide} cm × ${outerSide} cm square, and a green square connects the midpoints of the yellow square. What is the area of the green square?`,
      visual: {
        component: "GeometryDiagram",
        rendererVersion: "1.0.0",
        ariaLabelAr: `مربعات متداخلة مرسومة من منتصفات الأضلاع، الضلع الخارجي ${outerSide} سم`,
        preserveLtrCoordinates: true,
        data: {
          variant: "nested-squares",
          labels: [`${outerSide} سم`],
          params: { layers },
          captionAr: "كل مربع مرسوم من منتصفات أضلاع مربع آخر تساوي مساحته نصفه تماماً!",
          captionEn: "Each midpoint square has EXACTLY HALF the area of the square around it!",
        },
      },
      options,
      correctOptionId,
      parameters: { outerSide, layers },
      summaryAr: `مساحة المربع الكبير = ${outerArea} سم²، وبالتنصيف ${layers === 2 ? "مرة واحدة" : "مرتين"} تصبح المساحة المطلوبة = ${innerArea} سم².`,
      summaryEn: `Outer area = ${outerArea} cm²; halving ${layers - 1} time(s) gives ${innerArea} cm².`,
      stepsAr: [
        `مساحة المربع الكبير = ${outerSide} × ${outerSide} = ${outerArea} سم².`,
        `مساحة المربع الأصفر = ${outerArea} ÷ 2 = ${outerArea / 2} سم².`,
        ...(layers === 3 ? [`مساحة المربع الأخضر = ${outerArea / 2} ÷ 2 = ${innerArea} سم².`] : []),
      ],
      stepsEn: [
        `Outer area = ${outerSide}² = ${outerArea} cm².`,
        `Yellow area = ${outerArea / 2} cm²${layers === 3 ? `; Green area = ${innerArea} cm²` : ""}.`,
      ],
      hintsAr: [
        `احسب مساحة المربع الخارجي أولاً: ${outerSide} × ${outerSide}.`,
        "عند توصيل منتصفات أضلاع مربع، تنقسم المساحة إلى النصف بالضبط!",
        layers === 3 ? "قسّم على 2 مرتين متتاليتين." : "قسّم المساحة الخارجية على 2.",
      ],
      hintsEn: [
        `Outer area = ${outerSide} × ${outerSide}.`,
        "Connecting midpoints cuts the area exactly in half.",
        layers === 3 ? "Halve twice!" : "Divide by 2.",
      ],
    };
  },
  solve: (p) => {
    const a = (p.outerSide as number) ** 2;
    return String(p.layers === 2 ? a / 2 : a / 4);
  },
});

// L3-B3-06: Divisibility by 9 — Find Missing Digit
const L3_B3_06 = makeKangarooTemplate({
  templateId: "L3-B3-06",
  axis: "NUM",
  points: 3,
  build(rng) {
    const d1 = rng.int(1, 8);
    const d2 = rng.int(1, 8);
    const d4 = rng.int(1, 8);
    const sumKnown = d1 + d2 + d4;
    const missing = (9 - (sumKnown % 9)) % 9;
    const finalMissing = missing === 0 ? 9 : missing;
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: finalMissing,
      pedagogicalDistractors: [1, 2, 3, 4, 5, 6, 7, 8, 9].filter((x) => x !== finalMissing).slice(0, 4),
      minAllowed: 1,
      maxAllowed: 9,
    });
    return {
      promptAr: `العدد المكوّن من أربع منازل (${d1}${d2}□${d4}) يقبل القسمة على 9 دون باقٍ، والرقم المخفي (□) أكبر من الصفر. ما الرقم المخفي (□)؟`,
      promptEn: `The 4-digit number ${d1}${d2}□${d4} is divisible by 9 with no remainder, and □ > 0. What digit is □?`,
      visual: {
        component: "NumberTiles",
        rendererVersion: "1.0.0",
        ariaLabelAr: `العدد ${d1}${d2} ومربع فارغ ثم ${d4} يقبل القسمة على 9`,
        preserveLtrCoordinates: true,
        data: {
          tiles: [
            { text: String(d1), tone: "slate" },
            { text: String(d2), tone: "slate" },
            { text: "?", tone: "rose" },
            { text: String(d4), tone: "slate" },
          ],
          captionAr: "قاعدة القسمة على 9: يجب أن يقبل مجموع الأرقام القسمة على 9",
          captionEn: "Divisibility by 9: the sum of all digits must be a multiple of 9",
        },
      },
      options,
      correctOptionId,
      parameters: { d1, d2, d4 },
      summaryAr: `مجموع الأرقام المعلومة = ${sumKnown}، وأقرب مضاعف للعدد 9 أكبر منه هو ${sumKnown + finalMissing}، إذن الرقم المفقود = ${finalMissing}.`,
      summaryEn: `Known digits sum to ${sumKnown}; adding ${finalMissing} gives ${sumKnown + finalMissing}, a multiple of 9.`,
      stepsAr: [
        `نجمع الأرقام المعلومة: ${d1} + ${d2} + ${d4} = ${sumKnown}.`,
        `نبحث عن رقم بين 1 و 9 نضيفه إلى ${sumKnown} ليصبح الناتج من مضاعفات 9.`,
        `العدد المطلوب هو ${finalMissing} لأن ${sumKnown} + ${finalMissing} = ${sumKnown + finalMissing}.`,
      ],
      stepsEn: [
        `Sum known digits: ${d1} + ${d2} + ${d4} = ${sumKnown}.`,
        `Next multiple of 9 is ${sumKnown + finalMissing}, so □ = ${finalMissing}.`,
      ],
      hintsAr: [
        "يقبل العدد القسمة على 9 إذا كان مجموع أرقامه من مضاعفات 9 (9، 18، 27...).",
        `اجمع ${d1} + ${d2} + ${d4} = ${sumKnown}.`,
        `كم ينقص ${sumKnown} ليصل إلى أقرب مضاعف للعدد 9؟`,
      ],
      hintsEn: [
        "A number is divisible by 9 iff its digit sum is a multiple of 9.",
        `Add ${d1} + ${d2} + ${d4} = ${sumKnown}.`,
        "Find how much more reaches the next multiple of 9.",
      ],
    };
  },
  solve: (p) => {
    const s = (p.d1 as number) + (p.d2 as number) + (p.d4 as number);
    const m = (9 - (s % 9)) % 9;
    return String(m === 0 ? 9 : m);
  },
});

// L3-B3-07: Arithmetic Sequence N-th Term
const L3_B3_07 = makeKangarooTemplate({
  templateId: "L3-B3-07",
  axis: "NUM",
  points: 3,
  build(rng) {
    const a1 = rng.int(3, 11);
    const d = rng.int(3, 7);
    const n = rng.pick([10, 12, 15, 20]);
    const ans = a1 + (n - 1) * d;
    const seq = [a1, a1 + d, a1 + 2 * d, a1 + 3 * d];
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [a1 + n * d, ans - d, ans + d, ans - 1, ans + 1],
      minAllowed: 10,
      maxAllowed: 200,
    });
    return {
      promptAr: `تبدأ متتالية حسابية منتظمة بالأعداد: ${seq.join(" ، ")} ، ... ما الحدّ رقم ${n} في هذه المتتالية؟`,
      promptEn: `An arithmetic sequence begins ${seq.join(", ")}, ... What is the ${n}th term of this sequence?`,
      visual: {
        component: "NumberTiles",
        rendererVersion: "1.0.0",
        ariaLabelAr: `بداية متتالية حسابية: ${seq.join(" و ")}`,
        preserveLtrCoordinates: true,
        data: {
          tiles: [
            ...seq.map((v) => ({ text: String(v), tone: "purple" as const })),
            { text: "...", tone: "slate" as const },
            { text: `#${n}: ?`, tone: "rose" as const },
          ],
          captionAr: `الزيادة الثابتة في كلّ خطوة = +${d}`,
          captionEn: `Constant step = +${d}`,
        },
      },
      options,
      correctOptionId,
      parameters: { a1, d, n },
      summaryAr: `للانتقال من الحد الأول إلى الحد رقم ${n} نقفز (${n - 1}) قفزةً بمقدار ${d}، فيكون الناتج = ${a1} + ${n - 1} × ${d} = ${ans}.`,
      summaryEn: `Term #${n} = ${a1} + (${n} − 1) × ${d} = ${ans}.`,
      stepsAr: [
        `نلاحظ أن كل حدّ يزيد على السابق بمقدار ثابت = ${d}.`,
        `عدد القفزات من الحد الأول إلى الحد رقم ${n} هو (${n - 1}) قفزةً.`,
        `الحد رقم ${n} = ${a1} + (${n - 1} × ${d}) = ${ans}.`,
      ],
      stepsEn: [
        `Common difference d = ${d}.`,
        `Term #${n} = ${a1} + ${n - 1} × ${d} = ${ans}.`,
      ],
      hintsAr: [
        `الزيادة الثابتة بين كل حدّين متتاليين هي ${d}.`,
        `انتبه! عدد القفزات للوصول إلى الحد رقم ${n} هو ${n - 1} وليس ${n}!`,
        `احسب: ${a1} + (${n - 1} × ${d}).`,
      ],
      hintsEn: [
        `Each step adds ${d}.`,
        `Careful: from term 1 to term ${n} is ${n - 1} jumps, not ${n}!`,
        `Compute ${a1} + ${n - 1} × ${d}.`,
      ],
    };
  },
  solve: (p) => String((p.a1 as number) + ((p.n as number) - 1) * (p.d as number)),
});

// L3-B3-08: Trapezoid Area
const L3_B3_08 = makeKangarooTemplate({
  templateId: "L3-B3-08",
  axis: "MEA",
  points: 3,
  build(rng) {
    const a = rng.pick([6, 8, 10]);
    const b = a + rng.pick([4, 6, 8]);
    const h = rng.pick([4, 6, 8]);
    const area = ((a + b) * h) / 2;
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: area,
      pedagogicalDistractors: [(a + b) * h, a * h, b * h, area + h, area - h],
      minAllowed: 12,
      maxAllowed: 200,
      formatAr: (n) => `${n} سم²`,
      formatEn: (n) => `${n} cm²`,
    });
    return {
      promptAr: `شبه منحرف طولا قاعدتيه المتوازيتين ${a} سم و ${b} سم، وارتفاعه ${h} سم. ما مساحته؟`,
      promptEn: `A trapezoid has parallel bases of lengths ${a} cm and ${b} cm, and height ${h} cm. What is its area?`,
      visual: {
        component: "GeometryDiagram",
        rendererVersion: "1.0.0",
        ariaLabelAr: `شبه منحرف قاعدتاه ${a} و ${b} سم وارتفاعه ${h} سم`,
        preserveLtrCoordinates: true,
        data: {
          variant: "trapezoid-area",
          labels: [`${a} سم`, `${b} سم`, `${h} سم`],
          captionAr: "مساحة شبه المنحرف = نصف مجموع القاعدتين × الارتفاع",
          captionEn: "Area = ½ × (base₁ + base₂) × height",
        },
      },
      options,
      correctOptionId,
      parameters: { a, b, h },
      summaryAr: `المساحة = ((${a} + ${b}) ÷ 2) × ${h} = ${(a + b) / 2} × ${h} = ${area} سم².`,
      summaryEn: `Area = ½(${a} + ${b}) × ${h} = ${area} cm².`,
      stepsAr: [
        `نجمع القاعدتين المتوازيتين: ${a} + ${b} = ${a + b} سم.`,
        `نأخذ متوسطهما: ${a + b} ÷ 2 = ${(a + b) / 2} سم.`,
        `نضرب في الارتفاع: ${(a + b) / 2} × ${h} = ${area} سم².`,
      ],
      stepsEn: [
        `Average of bases = (${a} + ${b}) ÷ 2 = ${(a + b) / 2} cm.`,
        `Multiply by height: ${(a + b) / 2} × ${h} = ${area} cm².`,
      ],
      hintsAr: [
        "اجمع طول القاعدة العليا والقاعدة السفلى معاً.",
        "اقسم مجموع القاعدتين على 2.",
        "اضرب الناتج في الارتفاع.",
      ],
      hintsEn: ["Add both bases.", "Divide by 2.", "Multiply by the height."],
    };
  },
  solve: (p) => String((((p.a as number) + (p.b as number)) * (p.h as number)) / 2),
});

// L3-B3-09: Speed, Distance, and Time
const L3_B3_09 = makeKangarooTemplate({
  templateId: "L3-B3-09",
  axis: "MEA",
  points: 3,
  build(rng) {
    const speed = rng.pick([60, 75, 80, 90, 100]);
    const hours = rng.pick([2, 3, 4, 5]);
    const dist = speed * hours;
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: hours,
      pedagogicalDistractors: [hours - 1, hours + 1, hours + 2, hours + 3, 6],
      minAllowed: 1,
      maxAllowed: 10,
      formatAr: (n) => arCount(n, AR_NOUNS.hour),
      formatEn: (n) => (n === 1 ? "1 hour" : `${n} hours`),
    });
    return {
      promptAr: `تسير سيارة بسرعة ثابتة قدرها ${speed} كم في الساعة. كم ساعةً تحتاج لقطع مسافة ${dist} كم؟`,
      promptEn: `A car travels at a constant speed of ${speed} km/h. How many hours does it take to travel ${dist} km?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `السرعة ${speed} كيلومتر في الساعة والمسافة ${dist} كيلومتر`,
        preserveLtrCoordinates: true,
        data: {
          badgeAr: "المسافة والسرعة والزمن",
          badgeEn: "Distance = Speed × Time",
          lines: [`Distance = ${dist} km`, `Speed = ${speed} km/h`, `Time = ?`],
        },
      },
      options,
      correctOptionId,
      parameters: { dist, speed },
      summaryAr: `الزمن = المسافة ÷ السرعة = ${dist} ÷ ${speed} = ${arCount(hours, AR_NOUNS.hour)}.`,
      summaryEn: `Time = ${dist} ÷ ${speed} = ${hours} hours.`,
      stepsAr: [`نستخدم العلاقة: الزمن = المسافة ÷ السرعة = ${dist} ÷ ${speed} = ${arCount(hours, AR_NOUNS.hour)}.`],
      stepsEn: [`Time = Distance ÷ Speed = ${dist} ÷ ${speed} = ${hours} hours.`],
      hintsAr: [
        "الزمن يساوي المسافة مقسومةً على السرعة.",
        `كم مرة تتكرر ${speed} داخل ${dist}؟`,
        `احسب ${dist} ÷ ${speed}.`,
      ],
      hintsEn: ["Time = Distance ÷ Speed.", `Divide ${dist} by ${speed}.`, `Check ${speed} × time = ${dist}.`],
    };
  },
  solve: (p) => String((p.dist as number) / (p.speed as number)),
});

// L3-B3-10: Percentage Discount Price in Dinars
const L3_B3_10 = makeKangarooTemplate({
  templateId: "L3-B3-10",
  axis: "NUM",
  points: 3,
  build(rng) {
    const price = rng.pick([40, 60, 80, 100, 120, 200]);
    const pct = rng.pick([10, 20, 25, 30]);
    const disc = (price * pct) / 100;
    const finalPrice = price - disc;
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: finalPrice,
      pedagogicalDistractors: [disc, price - pct, finalPrice - 5, finalPrice + 5, price + disc],
      minAllowed: 10,
      maxAllowed: 250,
      formatAr: (n) => arCount(n, AR_NOUNS.dinar),
      formatEn: (n) => `${n} dinars`,
    });
    return {
      promptAr: `حقيبة مدرسية سعرها الأصلي ${arCount(price, AR_NOUNS.dinar)}، وعليها خصم بنسبة ${pct}%. ما سعرها بعد الخصم؟`,
      promptEn: `A backpack originally costs ${price} dinars and is discounted by ${pct}%. What is its sale price?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `السعر الأصلي ${price} ديناراً مع خصم ${pct} بالمئة`,
        preserveLtrCoordinates: true,
        data: {
          badgeAr: "النسبة المئوية والخصم",
          badgeEn: "Percentage Discount",
          lines: [`Original = ${price}`, `Discount = −${pct}%`, `Sale Price = ?`],
        },
      },
      options,
      correctOptionId,
      parameters: { price, pct },
      summaryAr: `قيمة الخصم = ${disc}، إذن السعر بعد الخصم = ${price} − ${disc} = ${arCount(finalPrice, AR_NOUNS.dinar)}.`,
      summaryEn: `Discount = ${disc}, so sale price = ${price} − ${disc} = ${finalPrice} dinars.`,
      stepsAr: [
        `نحسب مقدار الخصم: (${pct} ÷ 100) × ${price} = ${arCount(disc, AR_NOUNS.dinar)}.`,
        `نطرح الخصم من السعر الأصلي: ${price} − ${disc} = ${arCount(finalPrice, AR_NOUNS.dinar)}.`,
      ],
      stepsEn: [
        `Discount amount = ${pct}% of ${price} = ${disc}.`,
        `Sale price = ${price} − ${disc} = ${finalPrice} dinars.`,
      ],
      hintsAr: [
        `احسب قيمة الخصم (${pct}% من ${price}) أولاً.`,
        "انتبه! المطلوب هو السعر النهائي بعد طرح الخصم، وليس مقدار الخصم وحده.",
        `اطرح ${disc} من ${price}.`,
      ],
      hintsEn: [
        `Compute ${pct}% of ${price} first.`,
        "Subtract the discount from the original price.",
        `Compute ${price} − ${disc}.`,
      ],
    };
  },
  solve: (p) => String((p.price as number) * (1 - (p.pct as number) / 100)),
});

// L3-B3-11: GCD Maximum Equal Gift Packs
const L3_B3_11 = makeKangarooTemplate({
  templateId: "L3-B3-11",
  axis: "NUM",
  points: 3,
  build(rng) {
    const g = rng.pick([4, 6, 8, 9, 12]);
    const [m1, m2] = rng.pick([[2, 3], [3, 4], [3, 5], [2, 5], [4, 5]]);
    const a = g * m1;
    const b = g * m2;
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: g,
      pedagogicalDistractors: [g / 2, g + 2, g - 2, m1 + m2, Math.min(a, b)],
      minAllowed: 2,
      maxAllowed: 30,
    });
    return {
      promptAr: `لدى معلّمة ${a} قلماً و${b} دفتراً، وتريد توزيعها في أكبر عددٍ ممكنٍ من الحقائب المتطابقة تماماً دون أن يبقى أي قلمٍ أو دفترٍ. ما أكبر عددٍ من الحقائب يمكن تجهيزه؟`,
      promptEn: `A teacher has ${a} pens and ${b} notebooks and wants to pack them into the LARGEST number of identical gift bags with nothing left over. What is the maximum number of bags?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `القاسم المشترك الأكبر للعددين ${a} و ${b}`,
        preserveLtrCoordinates: true,
        data: {
          badgeAr: "القاسم المشترك الأكبر",
          badgeEn: "Greatest Common Divisor",
          lines: [`Pens = ${a}   |   Notebooks = ${b}`, `Max identical bags = ?`],
        },
      },
      options,
      correctOptionId,
      parameters: { a, b },
      summaryAr: `أكبر عدد من الحقائب المتطابقة يساوي القاسم المشترك الأكبر للعددين ${a} و${b} وهو ${g}.`,
      summaryEn: `The maximum number of identical bags is GCD(${a}, ${b}) = ${g}.`,
      stepsAr: [
        `يجب أن يقبل كلّ من ${a} و${b} القسمة على عدد الحقائب دون باقٍ.`,
        `القاسم المشترك الأكبر للعددين ${a} و${b} هو ${g} (حيث ${a} = ${g}×${m1} و ${b} = ${g}×${m2}).`,
      ],
      stepsEn: [
        `The number of bags must divide both ${a} and ${b}.`,
        `GCD(${a}, ${b}) = ${g}.`,
      ],
      hintsAr: [
        `ابحث عن أكبر عدد يقسم كلاً من ${a} و${b} دون باقٍ!`,
        "جرّب الخيارات من الأكبر إلى الأصغر وتحقّق من قابلية القسمة.",
        `تذكّر القاسم المشترك الأكبر للعددين ${a} و${b}.`,
      ],
      hintsEn: [
        `Find the greatest common divisor of ${a} and ${b}.`,
        "Test options from largest to smallest to see which divides both evenly.",
        `Check ${a} ÷ ans and ${b} ÷ ans.`,
      ],
    };
  },
  solve: (p) => String(gcd(p.a as number, p.b as number)),
});

// L3-B3-12: Rectangular Prism Volume
const L3_B3_12 = makeKangarooTemplate({
  templateId: "L3-B3-12",
  axis: "SPA",
  points: 3,
  build(rng) {
    const l = rng.int(4, 7);
    const w = rng.int(3, 5);
    const h = rng.int(2, 4);
    const vol = l * w * h;
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: vol,
      pedagogicalDistractors: [l * w, 2 * (l * w + w * h + l * h), vol - l, vol + w, l + w + h],
      minAllowed: 12,
      maxAllowed: 200,
      formatAr: (n) => arCount(n, AR_NOUNS.cube),
      formatEn: (n) => `${n} cubes`,
    });
    return {
      promptAr: `صندوق على شكل متوازي مستطيلات أبعاده الداخلية ${l} سم × ${w} سم × ${h} سم. كم مكعباً صغيراً طول ضلعه 1 سم يلزم لملء الصندوق بالكامل؟`,
      promptEn: `A rectangular box has inside dimensions ${l} cm × ${w} cm × ${h} cm. How many 1 cm unit cubes fit inside to completely fill the box?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `متوازي مستطيلات أبعاده ${l} و ${w} و ${h} سم`,
        preserveLtrCoordinates: true,
        data: {
          badgeAr: "حجم متوازي المستطيلات",
          badgeEn: "Volume of a Rectangular Prism",
          lines: [`${l} cm × ${w} cm × ${h} cm = ?`],
        },
      },
      options,
      correctOptionId,
      parameters: { l, w, h },
      summaryAr: `الحجم = الطول × العرض × الارتفاع = ${l} × ${w} × ${h} = ${arCount(vol, AR_NOUNS.cube)}.`,
      summaryEn: `Volume = ${l} × ${w} × ${h} = ${vol} unit cubes.`,
      stepsAr: [
        `في الطبقة السفلية الواحدة نضع ${l} × ${w} = ${l * w} مكعباً.`,
        `لدينا ${h} طبقات متطابقة، فالمجموع = ${l * w} × ${h} = ${arCount(vol, AR_NOUNS.cube)}.`,
      ],
      stepsEn: [`Base layer = ${l} × ${w} = ${l * w} cubes.`, `Multiply by ${h} layers = ${vol} cubes.`],
      hintsAr: [
        `احسب عدد المكعبات في الطبقة السفلية الواحدة: ${l} × ${w}.`,
        `اضرب الناتج في عدد الطبقات (${h}).`,
        "الحجم = الطول × العرض × الارتفاع.",
      ],
      hintsEn: [`Base layer = ${l} × ${w}.`, `Multiply by height ${h}.`, "Volume = L × W × H."],
    };
  },
  solve: (p) => String((p.l as number) * (p.w as number) * (p.h as number)),
});

export const L3_TIER3_GENERATORS: readonly TemplateGeneratorModule[] = [
  L3_B3_01,
  L3_B3_02,
  L3_B3_03,
  L3_B3_04,
  L3_B3_05,
  L3_B3_06,
  L3_B3_07,
  L3_B3_08,
  L3_B3_09,
  L3_B3_10,
  L3_B3_11,
  L3_B3_12,
];
