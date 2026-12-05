/**
 * SUPER MIND CHALLENGE — Level 6 (Student — Grades 11 & 12 / الثاني والثالث الثانوي)
 * 12 Distinct Medium (4-Point) Kangaroo Student Generators (L6-S4-01 .. L6-S4-12)
 */

import type { TemplateGeneratorModule } from "../../types";
import { AR_NOUNS, arCount } from "../../arabic-grammar";
import {
  buildFiveChoiceOptions,
  buildFiveNumericOptions,
  makeKangarooTemplate,
} from "../upper-factory";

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

function fact(n: number): number {
  let r = 1;
  for (let i = 2; i <= n; i++) r *= i;
  return r;
}

function modPow(a: number, b: number, m: number): number {
  let r = 1;
  let base = a % m;
  let e = b;
  while (e > 0) {
    if (e & 1) r = (r * base) % m;
    base = (base * base) % m;
    e >>= 1;
  }
  return r;
}

// L6-S4-01: Definite Integral of Polynomial ∫_0^b (3ax² + 2cx) dx = a b³ + c b²
const L6_S4_01 = makeKangarooTemplate({
  templateId: "L6-S4-01",
  axis: "NUM",
  points: 4,
  build(rng) {
    const a = rng.pick([1, 2]);
    const c = rng.int(1, 4);
    const b = rng.pick([2, 3]);
    const ans = a * b ** 3 + c * b ** 2;
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [3 * a * b * b + 2 * c * b, ans - b, ans + b, ans + 4, a * b ** 3],
      minAllowed: 6,
      maxAllowed: 120,
    });
    return {
      promptAr: `احسب قيمة التكامل المحدود: ∫₀^${b} (${3 * a}x² + ${2 * c}x) dx؟`,
      promptEn: `Evaluate the definite integral ∫₀^${b} (${3 * a}x² + ${2 * c}x) dx.`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `تكامل محدود من 0 إلى ${b}`,
        preserveLtrCoordinates: true,
        data: { badgeAr: "التكامل المحدود", badgeEn: "Definite Integral", lines: [`∫₀^${b} (${3 * a}x² + ${2 * c}x) dx = ?`] },
      },
      options,
      correctOptionId,
      parameters: { a, c, b },
      summaryAr: `الدالة الأصلية هي F(x) = ${a === 1 ? "" : a}x³ + ${c}x²، إذن F(${b}) − F(0) = ${a * b ** 3} + ${c * b ** 2} = ${ans}.`,
      summaryEn: `Antiderivative F(x) = ${a}x³ + ${c}x² → F(${b}) − F(0) = ${ans}.`,
      stepsAr: [`نكامل كل حدّ: F(x) = ${a}x³ + ${c}x².`, `نعوّض الحدود: F(${b}) − F(0) = ${a}(${b ** 3}) + ${c}(${b ** 2}) = ${ans}.`],
      stepsEn: [`F(${b}) = ${a * b ** 3} + ${c * b ** 2} = ${ans}.`],
      hintsAr: [`تكامل ${3 * a}x² هو ${a}x³، وتكامل ${2 * c}x هو ${c}x²!`, `عوّض x = ${b} ثم اطرح قيمته عند x = 0.`, "تأكّد من حساب التكعيب والتربيع بدقة."],
      hintsEn: [`Antiderivative is ${a}x³ + ${c}x².`, `Plug in x = ${b} and subtract value at 0.`, "Double-check powers."],
    };
  },
  solve: (p) => String((p.a as number) * (p.b as number) ** 3 + (p.c as number) * (p.b as number) ** 2),
});

// L6-S4-02: Double-Angle Identity cos(2θ) = 1 - 2sin²θ
const L6_S4_02 = makeKangarooTemplate({
  templateId: "L6-S4-02",
  axis: "NUM",
  points: 4,
  build(rng) {
    const presets = [
      { sinStr: "1/3", num: 1, den: 3, ans: "7/9" },
      { sinStr: "1/4", num: 1, den: 4, ans: "7/8" },
      { sinStr: "2/3", num: 2, den: 3, ans: "1/9" },
      { sinStr: "3/5", num: 3, den: 5, ans: "7/25" },
      { sinStr: "1/5", num: 1, den: 5, ans: "23/25" },
    ];
    const pr = rng.pick(presets);
    const dists = ["7/9", "7/8", "1/9", "7/25", "23/25", "1/2", "3/4"].filter((s) => s !== pr.ans);
    const { options, correctOptionId } = buildFiveChoiceOptions({
      rng,
      correct: { canonicalValue: pr.ans, labelAr: pr.ans, labelEn: pr.ans },
      distractors: dists.map((s) => ({ canonicalValue: s, labelAr: s, labelEn: s })),
    });
    return {
      promptAr: `إذا كان sin(θ) = ${pr.sinStr}، فما القيمة الدقيقة لـ cos(2θ) في أبسط صورة؟`,
      promptEn: `If sin(θ) = ${pr.sinStr}, what is the exact value of cos(2θ) in lowest terms?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `حساب جيب تمام ضعف الزاوية`,
        preserveLtrCoordinates: true,
        data: { badgeAr: "قانون ضعف الزاوية", badgeEn: "Double-Angle Formula", lines: [`sin(θ) = ${pr.sinStr}`, `cos(2θ) = 1 − 2sin²(θ) = ?`] },
      },
      options,
      correctOptionId,
      parameters: pr,
      summaryAr: `cos(2θ) = 1 − 2(${pr.sinStr})² = ${pr.ans}.`,
      summaryEn: `1 − 2(${pr.sinStr})² = ${pr.ans}.`,
      stepsAr: [`نستخدم القانون: cos(2θ) = 1 − 2sin²(θ).`, `نعوّض: 1 − 2(${pr.num * pr.num}/${pr.den * pr.den}) = ${pr.ans}.`],
      stepsEn: [`1 − 2(${pr.num * pr.num}/${pr.den * pr.den}) = ${pr.ans}.`],
      hintsAr: ["استخدم متطابقة ضعف الزاوية: cos(2θ) = 1 − 2sin²(θ).", `ربّع ${pr.sinStr} واضربه في 2.`, "اطرح الناتج من 1 وبسّط الكسر."],
      hintsEn: ["Use cos(2θ) = 1 − 2sin²θ.", `Square ${pr.sinStr} and double it.`, "Subtract from 1 and reduce."],
    };
  },
  solve: (p) => {
    const n = p.num as number;
    const d = p.den as number;
    const num = d * d - 2 * n * n;
    const den = d * d;
    const g = gcd(num, den);
    return `${num / g}/${den / g}`;
  },
});

// L6-S4-03: Logarithmic Equation log_b(x) + log_b(x - d) = k
const L6_S4_03 = makeKangarooTemplate({
  templateId: "L6-S4-03",
  axis: "NUM",
  points: 4,
  build(rng) {
    const presets = [
      { b: 2, d: 2, k: 3, x: 4 }, // x(x-2)=8 -> x=4
      { b: 2, d: 6, k: 4, x: 8 }, // x(x-6)=16 -> x=8
      { b: 3, d: 6, k: 3, x: 9 }, // x(x-6)=27 -> x=9
      { b: 2, d: 7, k: 3, x: 8 }, // x(x-7)=8 -> x=8
      { b: 3, d: 8, k: 2, x: 9 }, // x(x-8)=9 -> x=9
    ];
    const pr = rng.pick(presets);
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: pr.x,
      pedagogicalDistractors: [pr.x - 1, pr.x + 1, pr.x - 2, pr.x + 2, pr.b ** pr.k],
      minAllowed: 2,
      maxAllowed: 20,
    });
    return {
      promptAr: `حلّ المعادلة اللوغاريتمية للأعداد الحقيقية: log_${pr.b}(x) + log_${pr.b}(x − ${pr.d}) = ${pr.k}. ما قيمة x؟`,
      promptEn: `Solve for real x: log_${pr.b}(x) + log_${pr.b}(x − ${pr.d}) = ${pr.k}.`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: "معادلة لوغاريتمية بحل موجب وحيد",
        preserveLtrCoordinates: true,
        data: { badgeAr: "المعادلات اللوغاريتمية", badgeEn: "Logarithmic Equation", lines: [`log_${pr.b}(x) + log_${pr.b}(x − ${pr.d}) = ${pr.k}`, `x > ${pr.d} ⇒ x = ?`] },
      },
      options,
      correctOptionId,
      parameters: pr,
      summaryAr: `بدمج اللوغاريتمين: x(x − ${pr.d}) = ${pr.b}^${pr.k} = ${pr.b ** pr.k}، والحل الموجب الصالح هو x = ${pr.x}.`,
      summaryEn: `x(x − ${pr.d}) = ${pr.b ** pr.k} → valid positive root x = ${pr.x}.`,
      stepsAr: [`نجمع اللوغاريتمين إلى ضرب: log_${pr.b}(x(x − ${pr.d})) = ${pr.k}.`, `إذن x(x − ${pr.d}) = ${pr.b ** pr.k}.`, `بتجريب أو تحليل المعادلة التربيعية نجد x = ${pr.x} (ونستبعد الجذر السالب).`],
      stepsEn: [`x(x − ${pr.d}) = ${pr.b ** pr.k} → x = ${pr.x}.`],
      hintsAr: ["تذكّر: log(A) + log(B) = log(A × B)!", `حوّلها إلى x(x − ${pr.d}) = ${pr.b}^${pr.k}.`, "تأكّد أن قيمة x تجعل ما داخل اللوغاريتم موجباً!"],
      hintsEn: ["Combine into log(x(x − d))!", `Solve x(x − ${pr.d}) = ${pr.b ** pr.k}.`, `Check x > ${pr.d}.`],
    };
  },
  solve: (p) => String(p.x),
});

// L6-S4-04: Drawing Two Matching Balls Without Replacement
const L6_S4_04 = makeKangarooTemplate({
  templateId: "L6-S4-04",
  axis: "COM",
  points: 4,
  build(rng) {
    const red = rng.pick([4, 5, 6]);
    const blue = rng.pick([3, 4, 5]);
    const total = red + blue;
    // P(both red) = red*(red-1) / (total*(total-1))
    const numRaw = red * (red - 1);
    const denRaw = total * (total - 1);
    const g = gcd(numRaw, denRaw);
    const ans = `${numRaw / g}/${denRaw / g}`;
    const dists = [`${red}/${total}`, `${red * red}/${total * total}`, `${(red - 1)}/${total - 1}`, `1/3`, `1/4`, `2/7`, `3/10`].filter((s) => s !== ans);
    const { options, correctOptionId } = buildFiveChoiceOptions({
      rng,
      correct: { canonicalValue: ans, labelAr: ans, labelEn: ans },
      distractors: dists.map((s) => ({ canonicalValue: s, labelAr: s, labelEn: s })),
    });
    return {
      promptAr: `يحتوي صندوق على ${red} كرات حمراء و${blue} كرات زرقاء. سُحبت كرتان على التوالي دون إرجاع. ما احتمال أن تكون الكرتان حمراوين معاً (في أبسط صورة)؟`,
      promptEn: `A box contains ${red} red and ${blue} blue balls. Two balls are drawn sequentially WITHOUT replacement. What is the probability BOTH are red (in lowest terms)?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `سحب كرتين دون إرجاع من ${red} حمراء و ${blue} زرقاء`,
        preserveLtrCoordinates: true,
        data: { badgeAr: "الاحتمال الشرطي (دون إرجاع)", badgeEn: "Without Replacement Probability", lines: [`${red} Red  ,  ${blue} Blue`, `P(Red then Red) = ?`] },
      },
      options,
      correctOptionId,
      parameters: { red, blue },
      summaryAr: `P = (${red}/${total}) × (${red - 1}/${total - 1}) = ${numRaw}/${denRaw} = ${ans}.`,
      summaryEn: `(${red}/${total}) × (${red - 1}/${total - 1}) = ${ans}.`,
      stepsAr: [`احتمال الأولى حمراء = ${red}/${total}.`, `احتمال الثانية حمراء دون إرجاع = ${red - 1}/${total - 1}.`, `الاحتمال المشترك = (${red} × ${red - 1}) / (${total} × ${total - 1}) = ${ans}.`],
      stepsEn: [`(${red}/${total}) · (${red - 1}/${total - 1}) = ${ans}.`],
      hintsAr: ["لأن السحب دون إرجاع، ينقص عدد الكرات الحمراء والعدد الكلي بواحد في السحبة الثانية!", `اضرب (${red}/${total}) × (${red - 1}/${total - 1}).`, "بسّط الكسر لأبسط صورة."],
      hintsEn: ["Both numerator and denominator decrease by 1 on the 2nd draw!", `Multiply (${red}/${total}) × (${red - 1}/${total - 1}).`, "Simplify!"],
    };
  },
  solve: (p) => {
    const r = p.red as number;
    const t = r + (p.blue as number);
    const num = r * (r - 1);
    const den = t * (t - 1);
    const g = gcd(num, den);
    return `${num / g}/${den / g}`;
  },
});

// L6-S4-05: Circular Permutations Around a Round Table ((n - 1)!)
const L6_S4_05 = makeKangarooTemplate({
  templateId: "L6-S4-05",
  axis: "COM",
  points: 4,
  build(rng) {
    const n = rng.pick([5, 6, 7]);
    const ans = fact(n - 1);
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [fact(n), fact(n - 2), ans / 2, ans + 12, n * (n - 1)],
      minAllowed: 12,
      maxAllowed: 1000,
    });
    return {
      promptAr: `بكم طريقةً مختلفةً يمكن جلوس ${n} أشخاص حول طاولة مستديرة (حيث تُعدّ الترتيبات الناتجة عن التدوير متماثلةً)؟`,
      promptEn: `In how many distinct ways can ${n} people sit around a circular table (rotations are considered the same)?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `التباديل الدائرية لـ ${n} أشخاص`,
        preserveLtrCoordinates: true,
        data: { badgeAr: "التباديل الدائرية", badgeEn: "Circular Permutations", lines: [`${n} people around a round table`, `Ways = (${n} − 1)! = ?`] },
      },
      options,
      correctOptionId,
      parameters: { n },
      summaryAr: `عدد التباديل الدائرية لـ ${n} عناصر هو (${n} − 1)! = ${n - 1}! = ${ans}.`,
      summaryEn: `(${n} − 1)! = ${ans} ways.`,
      stepsAr: [`نثبّت شخصاً واحداً كمرجع للتخلص من التدوير.`, `نرتّب بقية الـ (${n - 1}) أشخاص بـ (${n - 1})! = ${ans} طريقةً.`],
      stepsEn: [`Fix 1 seat to remove rotation symmetry → (${n - 1})! = ${ans}.`],
      hintsAr: ["في الترتيب الدائري ثبّت شخصاً واحداً في مكانه لتزيل التكرار الناتج عن الدوران!", `رتّب بقية الـ (${n - 1}) أشخاص.`, `احسب (${n - 1})!`],
      hintsEn: ["Fix one person's seat first!", `Arrange the remaining ${n - 1} people.`, `Compute (${n - 1})!`],
    };
  },
  solve: (p) => String(fact((p.n as number) - 1)),
});

// L6-S4-06: Sum of Even Binomial Coefficients C(n,0) + C(n,2) + ... = 2^(n-1)
const L6_S4_06 = makeKangarooTemplate({
  templateId: "L6-S4-06",
  axis: "COM",
  points: 4,
  build(rng) {
    const n = rng.pick([6, 7, 8, 9]);
    const ans = 1 << (n - 1);
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [1 << n, 1 << (n - 2), ans - 1, ans + 1, n * n],
      minAllowed: 16,
      maxAllowed: 600,
    });
    return {
      promptAr: `ما قيمة مجموع التوافيق الزوجية: C(${n}, 0) + C(${n}, 2) + C(${n}, 4) + ...؟`,
      promptEn: `Evaluate the sum of even-indexed binomial coefficients: C(${n}, 0) + C(${n}, 2) + C(${n}, 4) + ...`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `مجموع التوافيق ذات الدليل الزوجي للصف ${n}`,
        preserveLtrCoordinates: true,
        data: { badgeAr: "خواص مثلث باسكال", badgeEn: "Even Binomial Sum", lines: [`C(${n},0) + C(${n},2) + C(${n},4) + ... = ?`] },
      },
      options,
      correctOptionId,
      parameters: { n },
      summaryAr: `مجموع الحدود الزوجية يساوي تماماً نصف المجموع الكلي 2^${n}، أي 2^${n - 1} = ${ans}.`,
      summaryEn: `Half of 2^${n} equals 2^${n - 1} = ${ans}.`,
      stepsAr: [`مجموع جميع حدود الصف ${n} في مثلث باسكال يساوي 2^${n} = ${1 << n}.`, `بما أن مجموع الحدود الزوجية يساوي مجموع الفردية (من مفكوك (1−1)^${n} = 0)، فكل منهما يساوي 2^${n - 1} = ${ans}.`],
      stepsEn: [`(1 + 1)^${n} = 2^${n} and (1 − 1)^${n} = 0 → even sum = 2^${n - 1} = ${ans}.`],
      hintsAr: ["تذكّر أن مجموع جميع معاملات الصف n يساوي 2^n.", "الحدود الزوجية تشكّل بالضبط نصف المجموع الكلي!", `احسب 2^${n - 1}.`],
      hintsEn: ["All coefficients sum to 2^n.", "Even indices account for exactly half!", `Compute 2^${n - 1}.`],
    };
  },
  solve: (p) => String(1 << ((p.n as number) - 1)),
});

// L6-S4-07: Local Minimum of Cubic f(x) = x³ - 3a²x + c
const L6_S4_07 = makeKangarooTemplate({
  templateId: "L6-S4-07",
  axis: "NUM",
  points: 4,
  build(rng) {
    const a = rng.pick([1, 2, 3]);
    const c = rng.int(10, 25);
    // f'(x) = 3x² - 3a² = 0 => x = ±a. f''(a) = 6a > 0 => local minimum at x = a: a³ - 3a³ + c = c - 2a³!
    const localMin = c - 2 * a ** 3;
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: localMin,
      pedagogicalDistractors: [c + 2 * a ** 3, a, localMin - 2, localMin + 2, c],
      minAllowed: -50,
      maxAllowed: 80,
    });
    return {
      promptAr: `ما القيمة الصغرى المحلية للدالة التكعيبية f(x) = x³ − ${3 * a * a}x + ${c}؟`,
      promptEn: `What is the LOCAL MINIMUM value of the cubic function f(x) = x³ − ${3 * a * a}x + ${c}?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `القيمة الصغرى المحلية لدالة تكعيبية`,
        preserveLtrCoordinates: true,
        data: { badgeAr: "القيم القصوى المحلية (التفاضل)", badgeEn: "Local Extremum", lines: [`f(x) = x³ − ${3 * a * a}x + ${c}`, `Local minimum value = ?`] },
      },
      options,
      correctOptionId,
      parameters: { a, c },
      summaryAr: `المشتقة f'(x) = 3x² − ${3 * a * a} = 0 تعطي x = ±${a}، وعند x = ${a} (حيث f'' > 0) تكون القيمة الصغرى المحلية = ${localMin}.`,
      summaryEn: `f'(x) = 0 at x = ±${a}; local min at x = ${a} gives f(${a}) = ${localMin}.`,
      stepsAr: [`نضع المشتقة صفراً: 3x² − ${3 * a * a} = 0 ← x = ${a} أو x = −${a}.`, `المشتقة الثانية f''(x) = 6x موجبة عند x = ${a} (قيمة صغرى محلية).`, `نعوّض: f(${a}) = ${a ** 3} − ${3 * a ** 3} + ${c} = ${localMin}.`],
      stepsEn: [`f'(${a}) = 0 and f''(${a}) > 0 → f(${a}) = ${localMin}.`],
      hintsAr: ["اشتقّ الدالة وساوِ المشتقة بالصفر لإيجاد النقاط الحرجة!", `ستجد x = ±${a}؛ اختبر إشارة f''(x) = 6x لمعرفة الصغرى المحلية.`, `عوّض x = +${a} في الدالة الأصلية f(x).`],
      hintsEn: ["Set f'(x) = 0 to find critical points.", `Check f''(x) = 6x > 0 at x = +${a}.`, `Evaluate f(${a}).`],
    };
  },
  solve: (p) => String((p.c as number) - 2 * (p.a as number) ** 3),
});

// L6-S4-08: Law of Sines Circumradius (a / sin(30°) = 2R => R = a!)
const L6_S4_08 = makeKangarooTemplate({
  templateId: "L6-S4-08",
  axis: "SPA",
  points: 4,
  build(rng) {
    const a = rng.pick([6, 8, 9, 10, 12, 14]);
    // If ∠A = 30°, 2R = a / (1/2) = 2a => R = a! If ∠A = 150°, sin(150°) = 1/2 => R = a!
    const angle = rng.pick([30, 150]);
    const diameter = 2 * a;
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: a,
      pedagogicalDistractors: [diameter, a / 2, a - 2, a + 2, a + 4],
      minAllowed: 3,
      maxAllowed: 32,
      formatAr: (n) => `${n} سم`,
      formatEn: (n) => `${n} cm`,
    });
    return {
      promptAr: `في مثلث ABC، طول الضلع المقابل للزاوية A يساوي ${a} سم، وقياس الزاوية ∠A يساوي ${angle}°. ما طول نصف قطر الدائرة المحيطة برؤوس هذا المثلث (R)؟`,
      promptEn: `In triangle ABC, side a = ${a} cm is opposite angle ∠A = ${angle}°. What is the circumradius R of the circle passing through A, B, and C?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `قانون الجيوب لنصف قطر الدائرة المحيطة بالمثلث`,
        preserveLtrCoordinates: true,
        data: { badgeAr: "قانون الجيوب والدائرة المحيطة", badgeEn: "Extended Law of Sines", lines: [`a = ${a} cm  ,  ∠A = ${angle}°`, `a / sin(A) = 2R  ⇒  R = ?`] },
      },
      options,
      correctOptionId,
      parameters: { a },
      summaryAr: `بقانون الجيوب الموسّع: 2R = ${a} / sin(${angle}°) = ${a} / (1/2) = ${diameter} ← إذن R = ${a} سم.`,
      summaryEn: `2R = ${a} / (1/2) = ${diameter} → R = ${a} cm.`,
      stepsAr: [`نطبّق قانون الجيوب: 2R = a / sin(A).`, `بما أن sin(${angle}°) = ½، فإن 2R = 2 × ${a} ← إذن R = ${a} سم.`],
      stepsEn: [`sin(${angle}°) = 1/2 → 2R = 2a → R = ${a} cm.`],
      hintsAr: ["تذكّر قانون الجيوب الموسّع: a / sin(A) = 2R (حيث R نصف قطر الدائرة المحيطة).", `قيمة sin(${angle}°) تساوي 1/2!`, "لا تنسَ القسمة على 2 للانتقال من القطر 2R إلى نصف القطر R!"],
      hintsEn: ["Use a / sin(A) = 2R!", `sin(${angle}°) = 1/2.`, "Divide 2R by 2 to get R."],
    };
  },
  solve: (p) => String(p.a),
});

// L6-S4-09: Fermat's Little Theorem (a^N mod p for Prime p)
const L6_S4_09 = makeKangarooTemplate({
  templateId: "L6-S4-09",
  axis: "NUM",
  points: 4,
  build(rng) {
    const presets = [
      { a: 3, p: 11, exp: 102 }, // 3^10 ≡ 1 mod 11 => 3^2 = 9
      { a: 2, p: 11, exp: 103 }, // 2^3 = 8
      { a: 2, p: 13, exp: 124 }, // 2^12 ≡ 1 => 2^4 = 16 ≡ 3
      { a: 5, p: 7, exp: 62 }, // 5^6 ≡ 1 => 5^2 = 25 ≡ 4
      { a: 3, p: 13, exp: 122 }, // 3^2 = 9
    ];
    const pr = rng.pick(presets);
    const ans = modPow(pr.a, pr.exp, pr.p);
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [1, 2, 3, 4, 5, 6, 7, 8, 9].filter((x) => x !== ans && x < pr.p),
      minAllowed: 1,
      maxAllowed: pr.p - 1,
    });
    return {
      promptAr: `باستخدام مبرهنة فيرما الصغرى، ما باقي قسمة العدد ${pr.a}^${pr.exp} على العدد الأوّلي ${pr.p}؟`,
      promptEn: `Using Fermat's Little Theorem, what is the remainder when ${pr.a}^${pr.exp} is divided by the prime ${pr.p}?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `مبرهنة فيرما الصغرى لحساب باقي ${pr.a} أس ${pr.exp} على ${pr.p}`,
        preserveLtrCoordinates: true,
        data: { badgeAr: "مبرهنة فيرما الصغرى", badgeEn: "Fermat's Little Theorem", lines: [`a^(p−1) ≡ 1 (mod p)`, `${pr.a}^${pr.exp} mod ${pr.p} = ?`] },
      },
      options,
      correctOptionId,
      parameters: pr,
      summaryAr: `بما أن ${pr.a}^${pr.p - 1} ≡ 1 (mod ${pr.p})، فإن ${pr.a}^${pr.exp} ≡ ${pr.a}^${pr.exp % (pr.p - 1)} ≡ ${ans} (mod ${pr.p}).`,
      summaryEn: `${pr.a}^${pr.p - 1} ≡ 1 (mod ${pr.p}), so remainder is ${pr.a}^${pr.exp % (pr.p - 1)} mod ${pr.p} = ${ans}.`,
      stepsAr: [`بمبرهنة فيرما الصغرى: ${pr.a}^${pr.p - 1} ≡ 1 (mod ${pr.p}).`, `نختزل الأسّ: ${pr.exp} mod ${pr.p - 1} = ${pr.exp % (pr.p - 1)}.`, `نحسب ${pr.a}^${pr.exp % (pr.p - 1)} mod ${pr.p} = ${ans}.`],
      stepsEn: [`Reduce exponent mod ${pr.p - 1}: ${pr.exp % (pr.p - 1)} → ${ans}.`],
      hintsAr: [`للعدد الأولي p = ${pr.p}، لدينا a^${pr.p - 1} ≡ 1 (mod ${pr.p}).`, `أوجد باقي قسمة الأسّ ${pr.exp} على ${pr.p - 1}.`, "احسب القوّة الصغيرة الناتجة ثم باقيها على p."],
      hintsEn: [`a^${pr.p - 1} ≡ 1 (mod ${pr.p}).`, `Find ${pr.exp} mod ${pr.p - 1}.`, `Compute ${pr.a}^rem mod ${pr.p}.`],
    };
  },
  solve: (p) => String(modPow(p.a as number, p.exp as number, p.p as number)),
});

// L6-S4-10: Telescoping Radical Sum 1/(√1+√2) + ... + 1/(√(n²-1)+√n²) = n - 1
const L6_S4_10 = makeKangarooTemplate({
  templateId: "L6-S4-10",
  axis: "NUM",
  points: 4,
  build(rng) {
    const n = rng.pick([6, 7, 8, 9, 10]);
    const end = n * n;
    const ans = n - 1;
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [n, n + 1, ans - 1, end - 1, n - 2],
      minAllowed: 3,
      maxAllowed: 20,
    });
    return {
      promptAr: `ما القيمة الدقيقة للمجموع:\n1/(√1 + √2) + 1/(√2 + √3) + ... + 1/(√${end - 1} + √${end})؟`,
      promptEn: `Evaluate the exact sum 1/(√1 + √2) + 1/(√2 + √3) + ... + 1/(√${end - 1} + √${end}).`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `مجموع كسور جذرية متسلسلة حتى جذر ${end}`,
        preserveLtrCoordinates: true,
        data: { badgeAr: "إنطاق المقام والمجموع التلسكوبي", badgeEn: "Rationalizing Telescoping Sum", lines: [`1/(√1+√2) + 1/(√2+√3) + ... + 1/(√${end - 1}+√${end})`, `Hint: 1/(√k + √(k+1)) = √(k+1) − √k`] },
      },
      options,
      correctOptionId,
      parameters: { n },
      summaryAr: `بإنطاق المقام يتحوّل كل حدّ إلى (√(k+1) − √k)، فتختصر جميع الحدود الوسطى ويبقى √${end} − √1 = ${n} − 1 = ${ans}.`,
      summaryEn: `Rationalizing yields √${end} − √1 = ${n} − 1 = ${ans}.`,
      stepsAr: [`نضرب بسط ومقام كل كسر بالمرافق (√(k+1) − √k).`, `تتلاشى الجذور الوسطى ويبقى √${end} − √1 = ${n} − 1 = ${ans}.`],
      stepsEn: [`All inner roots cancel, leaving √${end} − 1 = ${ans}.`],
      hintsAr: ["اضرب بسط ومقام كل كسر في المرافق (√(k+1) − √k)!", "كل كسر يصبح فرقاً بين جذرين متتاليين.", `يبقى √${end} − √1 فقط!`],
      hintsEn: ["Multiply top and bottom by the conjugate (√(k+1) − √k)!", "Middle terms telescope away.", `Only √${end} − √1 survives!`],
    };
  },
  solve: (p) => String((p.n as number) - 1),
});

// L6-S4-11: Heron's Formula for Exact Heronian Triangles
const L6_S4_11 = makeKangarooTemplate({
  templateId: "L6-S4-11",
  axis: "SPA",
  points: 4,
  build(rng) {
    const triangles = [
      { a: 13, b: 14, c: 15, area: 84 },
      { a: 10, b: 13, c: 13, area: 60 },
      { a: 10, b: 17, c: 21, area: 84 },
      { a: 13, b: 20, c: 21, area: 126 },
      { a: 4, b: 13, c: 15, area: 24 },
    ];
    const pr = rng.pick(triangles);
    const s = (pr.a + pr.b + pr.c) / 2;
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: pr.area,
      pedagogicalDistractors: [pr.area - 6, pr.area + 6, pr.area + 12, s * 2, Math.round(pr.area / 2)],
      minAllowed: 16,
      maxAllowed: 180,
      formatAr: (n) => `${n} سم²`,
      formatEn: (n) => `${n} cm²`,
    });
    return {
      promptAr: `مثلث أطوال أضلاعه الثلاثة ${pr.a} سم و ${pr.b} سم و ${pr.c} سم. ما مساحته باستخدام صيغة هيرون؟`,
      promptEn: `A triangle has side lengths ${pr.a} cm, ${pr.b} cm, and ${pr.c} cm. Find its exact area using Heron's formula.`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `مثلث أضلاعه ${pr.a} و ${pr.b} و ${pr.c} سم`,
        preserveLtrCoordinates: true,
        data: { badgeAr: "صيغة هيرون لمساحة المثلث", badgeEn: "Heron's Formula", lines: [`Sides: ${pr.a}, ${pr.b}, ${pr.c}`, `Area = √(s(s−a)(s−b)(s−c))`] },
      },
      options,
      correctOptionId,
      parameters: pr,
      summaryAr: `نصف المحيط s = ${s}، وبالتعويض في صيغة هيرون: √(${s}×${s - pr.a}×${s - pr.b}×${s - pr.c}) = ${pr.area} سم².`,
      summaryEn: `s = ${s} → √(${s}·${s - pr.a}·${s - pr.b}·${s - pr.c}) = ${pr.area} cm².`,
      stepsAr: [`نصف المحيط s = (${pr.a} + ${pr.b} + ${pr.c}) ÷ 2 = ${s}.`, `المساحة = √(${s} × ${s - pr.a} × ${s - pr.b} × ${s - pr.c}) = ${pr.area} سم².`],
      stepsEn: [`Area = √(${s * (s - pr.a) * (s - pr.b) * (s - pr.c)}) = ${pr.area} cm².`],
      hintsAr: [`احسب نصف المحيط s = (${pr.a} + ${pr.b} + ${pr.c}) ÷ 2 = ${s}.`, `احسب الفروق: (s−a) و (s−b) و (s−c).`, "اضرب القيم الأربع وخذ الجذر التربيعي."],
      hintsEn: [`Semi-perimeter s = ${s}.`, "Compute s−a, s−b, s−c.", "Take the square root of the product."],
    };
  },
  solve: (p) => {
    const a = p.a as number;
    const b = p.b as number;
    const c = p.c as number;
    const s = (a + b + c) / 2;
    return String(Math.round(Math.sqrt(s * (s - a) * (s - b) * (s - c))));
  },
});

// L6-S4-12: Expected Value of a Prize Game
const L6_S4_12 = makeKangarooTemplate({
  templateId: "L6-S4-12",
  axis: "COM",
  points: 4,
  build(rng) {
    // 6-sided fair die: even pays ePrize dinars, odd pays oPrize dinars (or 6 pays bigPrize, 1..5 pays smallPrize)
    const big = rng.pick([12, 18, 24, 30]);
    const small = rng.pick([6, 12]);
    // P(6)=1/6 pays big, P(1..5)=5/6? Wait: keep expected value clean integer! (big + 5*small) divisible by 6 => big ≡ small (mod 6) -> both multiples of 6!
    const ev = (big + 5 * small) / 6;
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ev,
      pedagogicalDistractors: [(big + small) / 2, ev - 1, ev + 1, ev + 2, small],
      minAllowed: 4,
      maxAllowed: 25,
      formatAr: (n) => arCount(n, AR_NOUNS.dinar),
      formatEn: (n) => `${n} dinars`,
    });
    return {
      promptAr: `في لعبة رمي حجر نرد عادل، إذا ظهر الرقم 6 يربح اللاعب ${arCount(big, AR_NOUNS.dinar)}، وإذا ظهر أي رقم من 1 إلى 5 يربح ${arCount(small, AR_NOUNS.dinar)}. ما القيمة المتوقّعة (Expected Value) للربح في الرمية الواحدة؟`,
      promptEn: `In a fair die game, rolling a 6 wins ${big} dinars, and rolling 1–5 wins ${small} dinars. What is the EXPECTED VALUE of a single roll?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `القيمة المتوقعة للعبة نرد عادل`,
        preserveLtrCoordinates: true,
        data: { badgeAr: "القيمة المتوقعة (E[X])", badgeEn: "Expected Value", lines: [`P(6) = 1/6 → ${big}  |  P(1..5) = 5/6 → ${small}`, `E[X] = ?`] },
      },
      options,
      correctOptionId,
      parameters: { big, small },
      summaryAr: `E[X] = (1/6)×${big} + (5/6)×${small} = (${big + 5 * small}) ÷ 6 = ${arCount(ev, AR_NOUNS.dinar)}.`,
      summaryEn: `E[X] = (1/6)(${big}) + (5/6)(${small}) = ${ev} dinars.`,
      stepsAr: [`نضرب كل جائزة في احتمالها ونجمع: (${big} × 1 + ${small} × 5) ÷ 6.`, `الناتج = ${big + 5 * small} ÷ 6 = ${arCount(ev, AR_NOUNS.dinar)}.`],
      stepsEn: [`(${big} + ${5 * small}) / 6 = ${ev} dinars.`],
      hintsAr: ["القيمة المتوقّعة = مجموع (كل نتيجة × احتمالها).", `احتمال الرقم 6 هو 1/6، واحتمال الأرقام الخمسة الأخرى 5/6.`, `احسب (${big} + 5 × ${small}) ÷ 6.`],
      hintsEn: ["E[X] = Σ x · P(x).", `Multiply ${big} by 1/6 and ${small} by 5/6.`, "Add them together."],
    };
  },
  solve: (p) => String(((p.big as number) + 5 * (p.small as number)) / 6),
});

export const L6_TIER4_GENERATORS: readonly TemplateGeneratorModule[] = [
  L6_S4_01,
  L6_S4_02,
  L6_S4_03,
  L6_S4_04,
  L6_S4_05,
  L6_S4_06,
  L6_S4_07,
  L6_S4_08,
  L6_S4_09,
  L6_S4_10,
  L6_S4_11,
  L6_S4_12,
];
