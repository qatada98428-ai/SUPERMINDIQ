/**
 * SUPER MIND CHALLENGE — Level 3 (Benjamin — Grades 5 & 6)
 * 12 Distinct Hard (5-Point) Kangaroo Generators (L3-B5-01 .. L3-B5-12)
 */

import type { TemplateGeneratorModule } from "../../types";
import { buildFiveNumericOptions, makeKangarooTemplate } from "../upper-factory";
import { AR_NOUNS, arCount } from "../../arabic-grammar";

function comb(n: number, k: number): number {
  let r = 1;
  for (let i = 1; i <= k; i++) r = (r * (n - k + i)) / i;
  return Math.round(r);
}

// L3-B5-01 (Kangaroo Classic): Two-Condition Transfer Puzzle
const L3_B5_01 = makeKangarooTemplate({
  templateId: "L3-B5-01",
  axis: "LOG",
  points: 5,
  build(rng) {
    // A - x = B + x  => A = B + 2x
    // A + y = 2(B - y) => B + 2x + y = 2B - 2y => B = 2x + 3y, A = 4x + 3y
    const x = rng.pick([3, 4, 5, 6]);
    const y = rng.pick([4, 6, 8, 10]);
    const b = 2 * x + 3 * y;
    const a = 4 * x + 3 * y;
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: a,
      pedagogicalDistractors: [b, a - x, a + x, b + y, a + 2 * x],
      minAllowed: 15,
      maxAllowed: 90,
      formatAr: (n) => arCount(n, AR_NOUNS.ball),
      formatEn: (n) => `${n} marbles`,
    });
    return {
      promptAr: `لدى أنس وباسم عددٌ من الكرات الزجاجية. إذا أعطى أنس ${arCount(x, AR_NOUNS.ball, "acc")} لباسم يتساوى ما معهما تماماً، أما إذا أعطى باسم ${arCount(y, AR_NOUNS.ball, "acc")} لأنس فيصبح لدى أنس ضعف ما لدى باسم. كم كرةً لدى أنس في البداية؟`,
      promptEn: `Anas and Basem have some marbles. If Anas gives ${x} marbles to Basem, they have equal amounts. If instead Basem gives ${y} marbles to Anas, Anas will have TWICE as many as Basem. How many marbles does Anas have initially?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `معادلتا تبادل كرات بين أنس وباسم`,
        preserveLtrCoordinates: true,
        data: {
          badgeAr: "مسألة التبادل",
          badgeEn: "Marble Transfer System",
          lines: [`A − ${x} = B + ${x}`, `A + ${y} = 2(B − ${y})`, `A = ?`],
        },
      },
      options,
      correctOptionId,
      parameters: { x, y },
      summaryAr: `الفرق بينهما = ${2 * x}، وبعد التبادل الثاني يصبح الفرق = ${2 * x + 2 * y} وهو يساوي نصيب باسم الجديد (${b - y})، إذن A = ${a}.`,
      summaryEn: `A − B = ${2 * x}, and substituting into A + ${y} = 2(B − ${y}) gives B = ${b} and A = ${a}.`,
      stepsAr: [
        `من الشرط الأول: A − ${x} = B + ${x} ← إذن A = B + ${2 * x}.`,
        `نعوّض في الشرط الثاني: (B + ${2 * x}) + ${y} = 2B − ${2 * y} ← إذن B = ${b}.`,
        `وبالتالي A = ${b} + ${2 * x} = ${arCount(a, AR_NOUNS.ball)}.`,
      ],
      stepsEn: [`A = B + ${2 * x}.`, `Substitute: B + ${2 * x + y} = 2B − ${2 * y} → B = ${b}.`, `A = ${a}.`],
      hintsAr: [
        `إذا أعطى أنس ${x} لباسم وتساويا، فكم كان الفرق الأصلي بينهما؟ (${2 * x} وليس ${x}!).`,
        `عندما يعطي باسم ${y} لأنس يصبح الفرق بينهما ${2 * x + 2 * y}، وهذا يساوي نصيب باسم الجديد!`,
        `أضف ${y} إلى نصيب باسم الجديد لتجد B، ثم أضف ${2 * x} لتجد A.`,
      ],
      hintsEn: [
        `Anas starts with ${2 * x} more than Basem.`,
        `After Basem gives ${y}, the gap becomes ${2 * x + 2 * y}, which equals Basem's new amount!`,
        `Find B, then add ${2 * x} to get A.`,
      ],
    };
  },
  solve: (p) => String(4 * (p.x as number) + 3 * (p.y as number)),
});

// L3-B5-02: Angle Between Clock Hands at H:30 or H:00
const L3_B5_02 = makeKangarooTemplate({
  templateId: "L3-B5-02",
  axis: "TIM",
  points: 5,
  build(rng) {
    const h = rng.pick([1, 2, 3, 4, 8, 9, 10]);
    const m = 30;
    const raw = Math.abs(30 * h + 0.5 * m - 6 * m);
    const ans = Math.min(raw, 360 - raw);
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [ans - 15, ans + 15, Math.abs(30 * h - 180), ans + 30, 90],
      minAllowed: 15,
      maxAllowed: 180,
      formatAr: (n) => `${n}°`,
      formatEn: (n) => `${n}°`,
    });
    return {
      promptAr: `ما قياس الزاوية الصغرى بين عقرب الساعات وعقرب الدقائق عندما تشير الساعة تماماً إلى ${h}:30؟`,
      promptEn: `What is the SMALLER angle between the hour hand and minute hand at exactly ${h}:30?`,
      visual: {
        component: "ClockScene",
        rendererVersion: "1.0.0",
        ariaLabelAr: `ساعة عقارب تشير إلى ${h}:30`,
        preserveLtrCoordinates: true,
        data: {
          hour: h,
          minute: m,
          captionAr: "تذكّر: عند الدقيقة 30 يكون عقرب الساعات في منتصف المسافة بين رقمين!",
          captionEn: "At :30, the hour hand sits halfway between two hour marks!",
        },
      },
      options,
      correctOptionId,
      parameters: { h, m },
      summaryAr: `كل ساعة تساوي 30°، وعند ${h}:30 يقع عقرب الساعات عند ${h}.5 وعقرب الدقائق عند 6، فالزاوية = ${ans}°.`,
      summaryEn: `Hour hand is at ${30 * h + 15}°, minute hand at 180° → smaller angle = ${ans}°.`,
      stepsAr: [
        "الدائرة الكاملة 360° ÷ 12 ساعة = 30° لكل ساعة.",
        `عقرب الدقائق عند الرقم 6 (180°)، وعقرب الساعات في منتصف المسافة بين ${h} و${h + 1} (${30 * h + 15}°).`,
        `الزاوية الصغرى بينهما = ${ans}°.`,
      ],
      stepsEn: [`Hour hand = ${30 * h + 15}°, minute hand = 180°.`, `Smaller angle = ${ans}°.`],
      hintsAr: [
        "المسافة بين كل رقمين متتاليين على الساعة تساوي 30°.",
        `عقرب الساعات لا يقف على ${h} تماماً، بل تحرّك نصف المسافة (15°) نحو ${h + 1}!`,
        "احسب الفرق بين موقع العقربين بالدرجات.",
      ],
      hintsEn: ["Each hour mark is 30°.", `The hour hand moved 15° past ${h}.`, "Find the smaller gap to 6 (180°)."],
    };
  },
  solve: (p) => {
    const raw = Math.abs(30 * (p.h as number) + 0.5 * (p.m as number) - 6 * (p.m as number));
    return String(Math.min(raw, 360 - raw));
  },
});

// L3-B5-03: Pigeonhole Principle Worst-Case Draws
const L3_B5_03 = makeKangarooTemplate({
  templateId: "L3-B5-03",
  axis: "COM",
  points: 5,
  build(rng) {
    const colors = rng.pick([3, 4]);
    const needSame = rng.pick([3, 4]);
    const ans = colors * (needSame - 1) + 1;
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [colors * needSame, colors + needSame, ans - 1, ans + 1, needSame + 1],
      minAllowed: 4,
      maxAllowed: 20,
      formatAr: (n) => arCount(n, AR_NOUNS.ball),
      formatEn: (n) => `${n} balls`,
    });
    return {
      promptAr: `في صندوق مظلم توجد 10 كرات من كلّ لونٍ من ${colors} ألوانٍ مختلفة (أحمر، أزرق، أخضر${colors === 4 ? "، أصفر" : ""}). ما أقلّ عددٍ من الكرات يجب سحبه دون النظر لضمان الحصول على ${arCount(needSame, AR_NOUNS.ball, "acc")} من اللون نفسه؟`,
      promptEn: `A dark box holds 10 balls of each of ${colors} colors. What is the MINIMUM number of balls you must draw blindfolded to GUARANTEE getting ${needSame} balls of the SAME color?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `${colors} ألوان والمطلوب ضمان ${needSame} كرات من اللون نفسه`,
        preserveLtrCoordinates: true,
        data: {
          badgeAr: "مبدأ برج الحمام (أسوأ احتمال)",
          badgeEn: "Pigeonhole Principle",
          lines: [`${colors} colors  |  Goal: ${needSame} same color`, `Min draws = ?`],
        },
      },
      options,
      correctOptionId,
      parameters: { colors, needSame },
      summaryAr: `في أسوأ احتمال نسحب (${needSame - 1}) كرات من كلّ لونٍ (${colors * (needSame - 1)})، والكرة التالية (+1) تضمن المطلوب ← ${arCount(ans, AR_NOUNS.ball)}.`,
      summaryEn: `Worst case: ${colors} × ${needSame - 1} = ${colors * (needSame - 1)} balls without ${needSame} matching; +1 guarantees it → ${ans}.`,
      stepsAr: [
        `لضمان النتيجة نفترض أسوأ حظّ ممكن: أن نسحب (${needSame - 1}) كرات من كلّ لونٍ من الألوان الـ ${colors}.`,
        `مجموع كرات أسوأ احتمال = ${colors} × ${needSame - 1} = ${colors * (needSame - 1)}.`,
        `الكرة التالية مباشرةً (+1) ستكمل بالتأكيد ${needSame} من أحد الألوان ← المجموع = ${arCount(ans, AR_NOUNS.ball)}.`,
      ],
      stepsEn: [
        `Worst case before succeeding: ${needSame - 1} of each of the ${colors} colors = ${colors * (needSame - 1)}.`,
        `One more ball guarantees ${needSame} of one color: ${ans}.`,
      ],
      hintsAr: [
        "فكّر في أسوأ حظّ ممكن قبل أن تنجح مباشرة!",
        `يمكنك سحب (${needSame - 1}) من كل لون دون أن تحصل على ${needSame} متماثلة.`,
        "أضف كرةً واحدةً فقط فوق أسوأ احتمال!",
      ],
      hintsEn: [`Think of the worst luck possible: ${needSame - 1} of each color.`, "Then add 1 more ball!", `Compute ${colors} × ${needSame - 1} + 1.`],
    };
  },
  solve: (p) => String((p.colors as number) * ((p.needSame as number) - 1) + 1),
});

// L3-B5-04: Count Positive Divisors of N
function countDivisors(n: number): number {
  let c = 0;
  for (let i = 1; i <= n; i++) if (n % i === 0) c++;
  return c;
}

const L3_B5_04 = makeKangarooTemplate({
  templateId: "L3-B5-04",
  axis: "NUM",
  points: 5,
  build(rng) {
    const n = rng.pick([24, 30, 36, 40, 48, 60, 72]);
    const ans = countDivisors(n);
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [ans - 2, ans - 1, ans + 1, ans + 2, ans / 2],
      minAllowed: 4,
      maxAllowed: 18,
    });
    return {
      promptAr: `كم قاسماً موجباً مختلفاً للعدد ${n} (بما في ذلك العدد 1 والعدد ${n} نفسه)؟`,
      promptEn: `How many different positive divisors does ${n} have (including 1 and ${n} itself)?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `حساب عدد القواسم الموجبة للعدد ${n}`,
        preserveLtrCoordinates: true,
        data: {
          badgeAr: "قواسم العدد",
          badgeEn: "Number of Divisors",
          lines: [`N = ${n}`, `Count of positive divisors = ?`],
        },
      },
      options,
      correctOptionId,
      parameters: { n },
      summaryAr: `بكتابة جميع أزواج القواسم للعدد ${n} نجد أن له بالضبط ${ans} قاسماً موجباً.`,
      summaryEn: `Listing all divisor pairs of ${n} gives exactly ${ans} positive divisors.`,
      stepsAr: [
        `نكتب أزواج العوامل التي حاصل ضربها ${n} (بدءاً من 1 × ${n}).`,
        `بإحصاء جميع القواسم المختلفة دون تكرار نجد ${ans} قاسماً.`,
      ],
      stepsEn: [`List all factor pairs multiplying to ${n}.`, `Total distinct positive divisors = ${ans}.`],
      hintsAr: [
        `اكتب القواسم على شكل أزواج (1 × ${n}، 2 × ${n / 2}...).`,
        "انتبه: إذا كان العدد مربعاً كاملاً مثل 36 فإن 6 × 6 يُحسب قاسماً واحداً فقط!",
        "عدّ كل القواسم الناتجة دون تكرار.",
      ],
      hintsEn: ["List divisor pairs starting from 1 × N.", "Don't double-count the square root if N is a square!", "Count all distinct factors."],
    };
  },
  solve: (p) => String(countDivisors(p.n as number)),
});

// L3-B5-05: Combined Work Rate (Two Pipes / Painters)
const L3_B5_05 = makeKangarooTemplate({
  templateId: "L3-B5-05",
  axis: "NUM",
  points: 5,
  build(rng) {
    const pairs = [
      { a: 6, b: 3, t: 2 },
      { a: 12, b: 4, t: 3 },
      { a: 12, b: 6, t: 4 },
      { a: 15, b: 10, t: 6 },
      { a: 20, b: 5, t: 4 },
      { a: 18, b: 9, t: 6 },
    ];
    const pr = rng.pick(pairs);
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: pr.t,
      pedagogicalDistractors: [Math.round((pr.a + pr.b) / 2), pr.t - 1, pr.t + 1, pr.t + 2, pr.b],
      minAllowed: 1,
      maxAllowed: 12,
      formatAr: (n) => arCount(n, AR_NOUNS.hour),
      formatEn: (n) => (n === 1 ? "1 hour" : `${n} hours`),
    });
    return {
      promptAr: `يملأ الصنبور الأول خزاناً كاملاً في ${arCount(pr.a, AR_NOUNS.hour, "acc")} وحده، ويملأ الصنبور الثاني الخزان نفسه في ${arCount(pr.b, AR_NOUNS.hour, "acc")} وحده. كم ساعةً يستغرق ملء الخزان إذا فُتح الصنبوران معاً؟`,
      promptEn: `Tap A alone fills a tank in ${pr.a} hours, and Tap B alone fills the same tank in ${pr.b} hours. How many hours does it take when BOTH taps are opened together?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `صنبور أول يملأ في ${pr.a} ساعات وثانٍ في ${pr.b} ساعات`,
        preserveLtrCoordinates: true,
        data: {
          badgeAr: "معدّل الإنجاز المشترك",
          badgeEn: "Combined Work Rate",
          lines: [`Tap A: ${pr.a} h  |  Tap B: ${pr.b} h`, `Together = ?`],
        },
      },
      options,
      correctOptionId,
      parameters: { a: pr.a, b: pr.b },
      summaryAr: `في الساعة الواحدة يملآن معاً (1/${pr.a} + 1/${pr.b}) = 1/${pr.t} من الخزان، فيمتلئ بالكامل في ${arCount(pr.t, AR_NOUNS.hour)}.`,
      summaryEn: `Together they fill 1/${pr.a} + 1/${pr.b} = 1/${pr.t} per hour → ${pr.t} hours.`,
      stepsAr: [
        `في ساعة واحدة يملأ الأول (1/${pr.a}) ويملأ الثاني (1/${pr.b}).`,
        `معاً في ساعة واحدة: 1/${pr.a} + 1/${pr.b} = ${pr.a + pr.b}/${pr.a * pr.b} = 1/${pr.t} من الخزان.`,
        `إذن يمتلئ الخزان بالكامل في ${arCount(pr.t, AR_NOUNS.hour)}.`,
      ],
      stepsEn: [`Combined rate = 1/${pr.a} + 1/${pr.b} = 1/${pr.t} tank/hour.`, `Time = ${pr.t} hours.`],
      hintsAr: [
        "انتبه! الزمن المشترك يكون دائماً أقلّ من زمن أسرع صنبور وحده!",
        `افترض سعة الخزان ${pr.a * pr.b} لتراً واحسب كم لتراً يضخ كل صنبور في الساعة.`,
        "اقسم السعة الكلية على مجموع الضخّين في الساعة.",
      ],
      hintsEn: ["Together is ALWAYS faster than the faster tap alone!", `Pick a tank size of ${pr.a * pr.b} L and find each hourly rate.`, "Divide total liters by combined rate."],
    };
  },
  solve: (p) => String(((p.a as number) * (p.b as number)) / ((p.a as number) + (p.b as number))),
});

// L3-B5-06: Gauss Sum (1 + 2 + ... + N) or Sum of First N Odd Numbers
const L3_B5_06 = makeKangarooTemplate({
  templateId: "L3-B5-06",
  axis: "NUM",
  points: 5,
  build(rng) {
    const isOddSum = rng.bool();
    const n = isOddSum ? rng.pick([8, 9, 10, 11, 12]) : rng.pick([12, 15, 16, 20]);
    const ans = isOddSum ? n * n : (n * (n + 1)) / 2;
    const last = isOddSum ? 2 * n - 1 : n;
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [ans - n, ans + n, ans - 1, ans + 1, last * n],
      minAllowed: 30,
      maxAllowed: 260,
    });
    return {
      promptAr: isOddSum
        ? `ما ناتج مجموع الأعداد الفردية المتتالية: 1 + 3 + 5 + ... + ${last}؟`
        : `ما ناتج مجموع الأعداد الصحيحة المتتالية: 1 + 2 + 3 + ... + ${last}؟`,
      promptEn: isOddSum
        ? `What is the sum of consecutive odd numbers 1 + 3 + 5 + ... + ${last}?`
        : `What is the sum 1 + 2 + 3 + ... + ${last}?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: isOddSum ? `مجموع الأعداد الفردية من 1 إلى ${last}` : `مجموع الأعداد من 1 إلى ${last}`,
        preserveLtrCoordinates: true,
        data: {
          badgeAr: "مجموع المتسلسلة (طريقة غاوس)",
          badgeEn: "Gauss Pairing Sum",
          lines: [isOddSum ? `1 + 3 + 5 + ... + ${last} = ?` : `1 + 2 + 3 + ... + ${last} = ?`],
        },
      },
      options,
      correctOptionId,
      parameters: { isOddSum, n },
      summaryAr: isOddSum
        ? `مجموع أول ${n} أعداد فردية يساوي دائماً ${n}² = ${ans}.`
        : `بقاعدة غاوس: (${n} × ${n + 1}) ÷ 2 = ${ans}.`,
      summaryEn: isOddSum ? `Sum of first ${n} odd numbers = ${n}² = ${ans}.` : `Gauss sum = ${n} × ${n + 1} ÷ 2 = ${ans}.`,
      stepsAr: isOddSum
        ? [`عدد الأعداد الفردية من 1 إلى ${last} هو ${n}.`, `بقاعدة الأعداد الفردية: المجموع = ${n} × ${n} = ${ans}.`]
        : [`نجمع كل طرفين متقابلين: (1 + ${n}) = ${n + 1}.`, `لدينا (${n} ÷ 2) أزواج ← (${n} × ${n + 1}) ÷ 2 = ${ans}.`],
      stepsEn: isOddSum
        ? [`There are ${n} odd terms; sum = ${n}² = ${ans}.`]
        : [`Pairs sum to ${n + 1}; total = ${n}(${n + 1})/2 = ${ans}.`],
      hintsAr: [
        "اجمع العدد الأول مع العدد الأخير، ثم الثاني مع قبل الأخير!",
        isOddSum ? "لاحظ أن 1+3=4 (2²)، و1+3+5=9 (3²)، و1+3+5+7=16 (4²)!" : `استخدم قاعدة غاوس: n × (n + 1) ÷ 2.`,
        `عدد الحدود هو ${n}.`,
      ],
      hintsEn: ["Pair the first and last terms!", isOddSum ? "Sum of first n odds = n²!" : "Use n(n+1)/2.", `There are ${n} terms.`],
    };
  },
  solve: (p) => {
    const n = p.n as number;
    return String(p.isOddSum ? n * n : (n * (n + 1)) / 2);
  },
});

// L3-B5-07: Number of Diagonals of a Convex N-gon
const L3_B5_07 = makeKangarooTemplate({
  templateId: "L3-B5-07",
  axis: "SPA",
  points: 5,
  build(rng) {
    const n = rng.pick([6, 7, 8, 9, 10]);
    const diag = (n * (n - 3)) / 2;
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: diag,
      pedagogicalDistractors: [n * (n - 3), (n * (n - 1)) / 2, diag - n, diag + n, diag - 2],
      minAllowed: 5,
      maxAllowed: 50,
    });
    return {
      promptAr: `كم قطراً مختلفاً يمكن رسمه داخل مضلّعٍ محدّبٍ له ${n} أضلاع؟`,
      promptEn: `How many diagonals does a convex ${n}-sided polygon have?`,
      visual: {
        component: "GeometryDiagram",
        rendererVersion: "1.0.0",
        ariaLabelAr: `مضلع محدب له ${n} أضلاع`,
        preserveLtrCoordinates: true,
        data: {
          variant: "polygon-angles",
          labels: [`n = ${n}`],
          params: { sides: n },
          captionAr: "من كلّ رأسٍ تخرج (n − 3) أقطار، وكلّ قطر يُحسب مرّتين!",
          captionEn: "Each vertex sends out (n − 3) diagonals, counted twice!",
        },
      },
      options,
      correctOptionId,
      parameters: { n },
      summaryAr: `عدد الأقطار = ${n} × (${n} − 3) ÷ 2 = ${diag} قطراً.`,
      summaryEn: `Diagonals = ${n} × (${n} − 3) ÷ 2 = ${diag}.`,
      stepsAr: [
        `من كلّ رأسٍ يمكن رسم أقطار إلى جميع الرؤوس ما عدا نفسه والرأسين المجاورين له = (${n - 3}) أقطار.`,
        `نضرب في ${n} رؤوس ثم نقسم على 2 (لأن كل قطر له طرفان): (${n} × ${n - 3}) ÷ 2 = ${diag}.`,
      ],
      stepsEn: [`Each of ${n} vertices has ${n - 3} diagonals; divide by 2 → ${diag}.`],
      hintsAr: [
        "كم قطراً يخرج من رأسٍ واحدٍ فقط؟ استبعد الرأس نفسه وجاريه المباشرين!",
        `اضرب ${n} في (${n - 3}).`,
        "لا تنسَ القسمة على 2 حتى لا تعدّ كل قطر مرتين!",
      ],
      hintsEn: [`From one vertex, you can draw ${n - 3} diagonals.`, `Multiply ${n} × ${n - 3}.`, "Divide by 2 to avoid double counting!"],
    };
  },
  solve: (p) => {
    const n = p.n as number;
    return String((n * (n - 3)) / 2);
  },
});

// L3-B5-08: Weighted Average of Two Groups
const L3_B5_08 = makeKangarooTemplate({
  templateId: "L3-B5-08",
  axis: "NUM",
  points: 5,
  build(rng) {
    const n1 = rng.pick([4, 6]);
    const n2 = rng.pick([4, 6]);
    const avg1 = rng.pick([70, 75, 80]);
    const diffStep = n1 === n2 ? rng.pick([6, 8, 10, 12]) : rng.pick([5, 10, 15]);
    const avg2 = avg1 + diffStep;
    const totalAvg = (n1 * avg1 + n2 * avg2) / (n1 + n2);
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: totalAvg,
      pedagogicalDistractors: [Math.round((avg1 + avg2) / 2), totalAvg - 1, totalAvg + 1, totalAvg + 2, totalAvg - 2],
      minAllowed: 65,
      maxAllowed: 98,
    });
    return {
      promptAr: `في فصلٍ دراسي مجموعتان: الأولى تضم ${n1} طلاب معدل درجاتهم ${avg1}، والثانية تضم ${n2} طلاب معدل درجاتهم ${avg2}. ما معدل درجات الفصل بالكامل؟`,
      promptEn: `A class has two groups: ${n1} students averaging ${avg1}, and ${n2} students averaging ${avg2}. What is the overall average of all ${n1 + n2} students?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `مجموعتان من ${n1} و ${n2} طلاب بمعدلي ${avg1} و ${avg2}`,
        preserveLtrCoordinates: true,
        data: {
          badgeAr: "المتوسط الموزون",
          badgeEn: "Weighted Average",
          lines: [`Group 1: ${n1} × ${avg1}`, `Group 2: ${n2} × ${avg2}`, `Class Avg = ?`],
        },
      },
      options,
      correctOptionId,
      parameters: { n1, avg1, n2, avg2 },
      summaryAr: `مجموع درجات الفصل = ${n1 * avg1 + n2 * avg2}، وبقسمته على ${n1 + n2} طالباً يكون المعدل = ${totalAvg}.`,
      summaryEn: `Total points = ${n1 * avg1 + n2 * avg2} ÷ ${n1 + n2} students = ${totalAvg}.`,
      stepsAr: [
        `مجموع المجموعة الأولى = ${n1} × ${avg1} = ${n1 * avg1}.`,
        `مجموع المجموعة الثانية = ${n2} × ${avg2} = ${n2 * avg2}.`,
        `المعدل الكلي = (${n1 * avg1} + ${n2 * avg2}) ÷ ${n1 + n2} = ${totalAvg}.`,
      ],
      stepsEn: [`Total = ${n1 * avg1} + ${n2 * avg2} = ${n1 * avg1 + n2 * avg2}.`, `Divide by ${n1 + n2} → ${totalAvg}.`],
      hintsAr: [
        "احسب مجموع الدرجات الكلي لكل مجموعة أولاً.",
        "اجمع المجموعين معاً.",
        `اقسم الناتج على إجمالي عدد الطلاب (${n1 + n2}).`,
      ],
      hintsEn: ["Find the sum of scores for each group.", "Add both sums.", `Divide by ${n1 + n2}.`],
    };
  },
  solve: (p) =>
    String(((p.n1 as number) * (p.avg1 as number) + (p.n2 as number) * (p.avg2 as number)) / ((p.n1 as number) + (p.n2 as number))),
});

// L3-B5-09: Count 3-Digit Palindromes in a Given Range
const L3_B5_09 = makeKangarooTemplate({
  templateId: "L3-B5-09",
  axis: "COM",
  points: 5,
  build(rng) {
    const startH = rng.pick([1, 2, 3, 4]);
    const endH = startH + rng.pick([2, 3, 4]);
    const lo = startH * 100;
    const hi = endH * 100;
    // Palindromes ABA strictly between lo and hi have A in [startH..endH-1] and B in [0..9] -> (endH - startH) * 10!
    const ans = (endH - startH) * 10;
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [ans - 10, ans + 10, (endH - startH) * 9, ans + 1, ans - 1],
      minAllowed: 10,
      maxAllowed: 90,
    });
    return {
      promptAr: `العدد المتناظر (Palindromic) يُقرأ بالطريقة نفسها من اليمين ومن اليسار مثل 252. كم عدداً متناظراً يقع بين ${lo} و ${hi}؟`,
      promptEn: `A palindrome reads the same forwards and backwards (like 252). How many palindromic numbers lie between ${lo} and ${hi}?`,
      visual: {
        component: "NumberTiles",
        rendererVersion: "1.0.0",
        ariaLabelAr: `الأعداد المتناظرة بين ${lo} و ${hi}`,
        preserveLtrCoordinates: true,
        data: {
          tiles: [
            { text: "A", tone: "purple" },
            { text: "B", tone: "amber" },
            { text: "A", tone: "purple" },
          ],
          captionAr: `بين ${lo} و ${hi}`,
          captionEn: `Between ${lo} and ${hi}`,
        },
      },
      options,
      correctOptionId,
      parameters: { startH, endH },
      summaryAr: `للرقم A توجد (${endH - startH}) قيم ممكنة وللرقم الأوسط B توجد 10 قيم (0–9)، فالمجموع = ${(endH - startH)} × 10 = ${ans}.`,
      summaryEn: `A has ${endH - startH} choices and B has 10 choices (0–9) → ${ans} palindromes.`,
      stepsAr: [
        `كل عدد متناظر من 3 منازل يأخذ الصورة (ABA).`,
        `الرقم A يأخذ القيم من ${startH} إلى ${endH - 1} (أي ${endH - startH} قيم).`,
        `الرقم الأوسط B يأخذ أي رقم من 0 إلى 9 (10 قيم) ← المجموع = ${endH - startH} × 10 = ${ans}.`,
      ],
      stepsEn: [`Form ABA: A ∈ {${startH}..${endH - 1}} (${endH - startH} values), B ∈ {0..9} (10 values).`, `Total = ${ans}.`],
      hintsAr: [
        "العدد المتناظر من 3 منازل يكون رقم مئاته مساوياً لرقم آحاده (مثل 303، 313...).",
        "في كل مئة كاملة (مثل 200–299) يوجد بالضبط 10 أعداد متناظرة!",
        `كم مئة كاملة تقع بين ${lo} و ${hi}؟`,
      ],
      hintsEn: ["Every block of 100 (like 200–299) has exactly 10 palindromes!", `Count how many hundreds lie between ${lo} and ${hi}.`, "Multiply by 10."],
    };
  },
  solve: (p) => String(((p.endH as number) - (p.startH as number)) * 10),
});

// L3-B5-10 (Kangaroo Benjamin/Cadet 2021): Equilateral Triangle Inside a Square — Angle with Diagonal
const L3_B5_10 = makeKangarooTemplate({
  templateId: "L3-B5-10",
  axis: "SPA",
  points: 5,
  build(rng) {
    // Square ABCD, equilateral triangle ABE on bottom side AB.
    // Diagonal AC makes 45° with AB; side AE makes 60° with AB!
    // Variant 1: angle ∠EAC = 60° - 45° = 15°!
    // Variant 2: angle ∠EAD = 90° - 60° = 30°!
    // Variant 3: isosceles triangle ADE (AD=AE, ∠DAE=30°) -> ∠AED = (180-30)/2 = 75°!
    const variants = [
      {
        id: "eac",
        qAr: "رُسم مثلث متطابق الأضلاع ABE داخل المربع ABCD كما في الشكل، ورُسم القطر AC. ما قياس الزاوية الحادّة المحصورة بين ضلع المثلث AE وقطر المربع AC؟",
        qEn: "An equilateral triangle ABE is drawn inside square ABCD along with diagonal AC. What is the angle ∠EAC between side AE and diagonal AC?",
        ans: 15,
        expAr: "زاوية المثلث متطابق الأضلاع ∠EAB = 60°، وزاوية قطر المربع ∠CAB = 45°، إذن الزاوية بينهما = 60° − 45° = 15°.",
        expEn: "∠EAB = 60° and diagonal ∠CAB = 45°, so ∠EAC = 60° − 45° = 15°.",
      },
      {
        id: "aed",
        qAr: "رُسم مثلث متطابق الأضلاع ABE داخل المربع ABCD (حيث AD = AB = AE). ما قياس الزاوية ∠AED في المثلث متطابق الضلعين ADE؟",
        qEn: "Equilateral triangle ABE is drawn inside square ABCD (so AD = AB = AE). What is angle ∠AED in isosceles triangle ADE?",
        ans: 75,
        expAr: "الزاوية ∠DAE = 90° − 60° = 30°، وبما أن AD = AE فالمثلث ADE متطابق الضلعين، إذن ∠AED = (180° − 30°) ÷ 2 = 75°.",
        expEn: "∠DAE = 90° − 60° = 30°; since AD = AE, ∠AED = (180° − 30°) ÷ 2 = 75°.",
      },
    ];
    const v = rng.pick(variants);
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: v.ans,
      pedagogicalDistractors: [15, 20, 30, 45, 60, 75],
      minAllowed: 10,
      maxAllowed: 90,
      formatAr: (n) => `${n}°`,
      formatEn: (n) => `${n}°`,
    });
    return {
      scenarioId: v.id,
      promptAr: v.qAr,
      promptEn: v.qEn,
      visual: {
        component: "GeometryDiagram",
        rendererVersion: "1.0.0",
        ariaLabelAr: "مثلث متطابق الأضلاع داخل مربع مع قطر المربع",
        preserveLtrCoordinates: true,
        data: {
          variant: "tri-in-square",
          labels: ["?"],
          captionAr: "زاوية المربع = 90° • زاوية القطر = 45° • زاوية المثلث المتطابق الأضلاع = 60°",
          captionEn: "Square corner = 90° • Diagonal = 45° • Equilateral triangle = 60°",
        },
      },
      options,
      correctOptionId,
      parameters: { ans: v.ans },
      summaryAr: v.expAr,
      summaryEn: v.expEn,
      stepsAr: [v.expAr],
      stepsEn: [v.expEn],
      hintsAr: [
        "كل زاوية في المثلث متطابق الأضلاع تساوي 60°.",
        "قطر المربع ينصّف زاوية 90° إلى 45° و 45°.",
        "استخدم الطرح بين الزوايا أو خاصية المثلث متطابق الضلعين!",
      ],
      hintsEn: [
        "Every angle of an equilateral triangle is 60°.",
        "A square's diagonal splits 90° into 45°.",
        "Subtract the known angles!",
      ],
    };
  },
  solve: (p) => String(p.ans),
});

// L3-B5-11: Grid Paths Through a Forced Checkpoint (Combinatorics Product Rule)
const L3_B5_11 = makeKangarooTemplate({
  templateId: "L3-B5-11",
  axis: "PTH",
  points: 5,
  build(rng) {
    const r1 = rng.pick([1, 2]);
    const c1 = rng.pick([2, 3]);
    const r2 = rng.pick([1, 2]);
    const c2 = rng.pick([1, 2]);
    const ways1 = comb(r1 + c1, r1);
    const ways2 = comb(r2 + c2, r2);
    const total = ways1 * ways2;
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: total,
      pedagogicalDistractors: [ways1 + ways2, total - ways1, total + ways2, comb(r1 + r2 + c1 + c2, r1 + r2), total + 2],
      minAllowed: 4,
      maxAllowed: 120,
      formatAr: (n) => arCount(n, AR_NOUNS.route),
      formatEn: (n) => `${n} paths`,
    });
    return {
      promptAr: `على شبكة شوارع، يسير سامي من النقطة A(0, 0) إلى النقطة C(${c1 + c2}, ${r1 + r2}) متجهاً يميناً أو لأعلى فقط، بشرط أن يمرّ بالمكتبة عند النقطة B(${c1}, ${r1}). كم طريقاً مختلفاً يمكنه سلوكه؟`,
      promptEn: `Moving only Right or Up on a street grid, Sami walks from A(0, 0) to C(${c1 + c2}, ${r1 + r2}) passing through the library at B(${c1}, ${r1}). How many different shortest routes can he take?`,
      visual: {
        component: "CoordinateGraph",
        rendererVersion: "1.0.0",
        ariaLabelAr: `مسار شبكي من (0,0) إلى (${c1 + c2},${r1 + r2}) مروراً بالنقطة (${c1},${r1})`,
        preserveLtrCoordinates: true,
        data: {
          points: [
            { x: 0, y: 0, label: "A(0,0)" },
            { x: c1, y: r1, label: `B(${c1},${r1})` },
            { x: c1 + c2, y: r1 + r2, label: `C(${c1 + c2},${r1 + r2})` },
          ],
          maxCoord: 6,
          captionAr: "عدد الطرق الكلي = طرق (A ← B) × طرق (B ← C)",
          captionEn: "Total paths = Paths(A→B) × Paths(B→C)",
        },
      },
      options,
      correctOptionId,
      parameters: { r1, c1, r2, c2 },
      summaryAr: `من A إلى B يوجد ${ways1} طرق، ومن B إلى C يوجد ${ways2} طرق، فالمجموع = ${ways1} × ${ways2} = ${arCount(total, AR_NOUNS.route)}.`,
      summaryEn: `Paths A→B = ${ways1}, Paths B→C = ${ways2}, total = ${ways1} × ${ways2} = ${total}.`,
      stepsAr: [
        `من A(0,0) إلى B(${c1},${r1}) نحتاج ${c1} خطوات يميناً و${r1} لأعلى ← عدد الطرق = ${ways1}.`,
        `من B(${c1},${r1}) إلى C(${c1 + c2},${r1 + r2}) نحتاج ${c2} يميناً و${r2} لأعلى ← عدد الطرق = ${ways2}.`,
        `نضرب المرحلتين: ${ways1} × ${ways2} = ${arCount(total, AR_NOUNS.route)}.`,
      ],
      stepsEn: [`A→B: C(${r1 + c1},${r1}) = ${ways1}.`, `B→C: C(${r2 + c2},${r2}) = ${ways2}.`, `Product = ${total}.`],
      hintsAr: [
        "قسّم الرحلة إلى جزأين: من A إلى B، ثم من B إلى C.",
        "احسب عدد الطرق في كل جزء بمثلث باسكال (جمع اليسار + الأسفل).",
        "اضرب عدد طرق الجزء الأول في عدد طرق الجزء الثاني!",
      ],
      hintsEn: ["Split into two legs: A→B and B→C.", "Count paths in each leg.", "Multiply both counts together!"],
    };
  },
  solve: (p) => String(comb((p.r1 as number) + (p.c1 as number), p.r1 as number) * comb((p.r2 as number) + (p.c2 as number), p.r2 as number)),
});

// L3-B5-12: Father & Son Age Ratio Future Shift
const L3_B5_12 = makeKangarooTemplate({
  templateId: "L3-B5-12",
  axis: "LOG",
  points: 5,
  build(rng) {
    // Now: F = 4*S. After y years: F + y = 3*(S + y) => 4S + y = 3S + 3y => S = 2y!
    // Or Now: F = 5*S, after y years F+y = 3(S+y) => 2S = 2y => S = y (with y >= 6).
    const y = rng.pick([4, 5, 6, 7, 8]);
    const son = 2 * y;
    const father = 4 * son;
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: son,
      pedagogicalDistractors: [y, son + y, son - 2, son + 2, father],
      minAllowed: 4,
      maxAllowed: 45,
      formatAr: (n) => arCount(n, AR_NOUNS.year),
      formatEn: (n) => `${n} years`,
    });
    return {
      promptAr: `عمر الأب الآن يساوي 4 أضعاف عمر ابنه. وبعد ${arCount(y, AR_NOUNS.year, "acc")} سيصبح عمر الأب 3 أضعاف عمر ابنه. كم عمر الابن الآن؟`,
      promptEn: `A father is currently 4 times as old as his son. In ${y} years, the father will be 3 times as old as his son. How old is the son right now?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `عمر الأب 4 أضعاف ابنه الآن وبعد ${y} سنوات يصبح 3 أضعافه`,
        preserveLtrCoordinates: true,
        data: {
          badgeAr: "نسبة الأعمار",
          badgeEn: "Age Ratio Equation",
          lines: [`Now:  F = 4 × S`, `In +${y} yrs:  F + ${y} = 3 × (S + ${y})`, `S = ?`],
        },
      },
      options,
      correctOptionId,
      parameters: { y },
      summaryAr: `بحلّ المعادلة 4S + ${y} = 3(S + ${y}) نجد S = 2 × ${y} = ${arCount(son, AR_NOUNS.year)}.`,
      summaryEn: `Solving 4S + ${y} = 3(S + ${y}) yields S = ${son} years.`,
      stepsAr: [
        `نفرض عمر الابن الآن S، فيكون عمر الأب 4S.`,
        `بعد ${arCount(y, AR_NOUNS.year, "acc")}: 4S + ${y} = 3(S + ${y}) = 3S + ${3 * y}.`,
        `بطرح 3S و${y} من الطرفين: S = ${2 * y} ← إذن عمر الابن الآن ${arCount(son, AR_NOUNS.year)}.`,
      ],
      stepsEn: [`4S + ${y} = 3S + ${3 * y}.`, `S = ${2 * y} = ${son} years.`],
      hintsAr: [
        `عوّض عن عمر الأب بـ (4S) في معادلة المستقبل.`,
        `لا تنسَ أن تضرب (${y}) أيضاً في 3 عند فكّ الأقواس 3(S + ${y})!`,
        `جرّب التحقّق بالخيارات: إذا كان الابن ${son} والأب ${father}، فماذا يصبحان بعد ${y} سنوات؟`,
      ],
      hintsEn: ["Substitute F = 4S into the future equation.", `Expand 3(S + ${y}) = 3S + ${3 * y}.`, "Solve for S."],
    };
  },
  solve: (p) => String(2 * (p.y as number)),
});

export const L3_TIER5_GENERATORS: readonly TemplateGeneratorModule[] = [
  L3_B5_01,
  L3_B5_02,
  L3_B5_03,
  L3_B5_04,
  L3_B5_05,
  L3_B5_06,
  L3_B5_07,
  L3_B5_08,
  L3_B5_09,
  L3_B5_10,
  L3_B5_11,
  L3_B5_12,
];
