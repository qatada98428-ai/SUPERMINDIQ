/**
 * SUPER MIND CHALLENGE — Level 5 (Junior — Grades 9 & 10 / الثالث المتوسط والأول الثانوي)
 * 12 Distinct Medium (4-Point) Kangaroo Junior Generators (L5-J4-01 .. L5-J4-12)
 */

import type { TemplateGeneratorModule } from "../../types";
import {
  buildFiveChoiceOptions,
  buildFiveNumericOptions,
  makeKangarooTemplate,
} from "../upper-factory";

function comb(n: number, k: number): number {
  let r = 1;
  for (let i = 1; i <= k; i++) r = (r * (n - k + i)) / i;
  return Math.round(r);
}

// L5-J4-01: x + y = S, xy = P => x³ + y³ = S³ - 3PS
const L5_J4_01 = makeKangarooTemplate({
  templateId: "L5-J4-01",
  axis: "NUM",
  points: 4,
  build(rng) {
    const s = rng.pick([4, 5, 6]);
    const pr = rng.pick([2, 3, 4, 5]);
    const ans = s ** 3 - 3 * pr * s;
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [s ** 3, s ** 3 - pr * s, s ** 3 + 3 * pr * s, ans - 6, ans + 6],
      minAllowed: 10,
      maxAllowed: 250,
    });
    return {
      promptAr: `إذا كان x + y = ${s} و xy = ${pr}، فما قيمة (x³ + y³)؟`,
      promptEn: `If x + y = ${s} and xy = ${pr}, what is the value of x³ + y³?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `معادلتان لمجموع وضرب متغيرين لإيجاد مجموع مكعبيهما`,
        preserveLtrCoordinates: true,
        data: { badgeAr: "مجموع مكعبين", badgeEn: "Sum of Cubes", lines: [`x + y = ${s}   ,   xy = ${pr}`, `x³ + y³ = ?`] },
      },
      options,
      correctOptionId,
      parameters: { s, pr },
      summaryAr: `x³ + y³ = (x + y)³ − 3xy(x + y) = ${s ** 3} − ${3 * pr * s} = ${ans}.`,
      summaryEn: `x³ + y³ = ${s}³ − 3(${pr})(${s}) = ${ans}.`,
      stepsAr: [`نستخدم المتطابقة: x³ + y³ = (x + y)³ − 3xy(x + y).`, `نعوّض: ${s ** 3} − 3 × ${pr} × ${s} = ${ans}.`],
      stepsEn: [`${s ** 3} − 3·${pr}·${s} = ${ans}.`],
      hintsAr: ["لا تحلّ لإيجاد x و y!", "استخدم (x + y)³ = x³ + y³ + 3xy(x + y).", `احسب ${s ** 3} − 3 × ${pr} × ${s}.`],
      hintsEn: ["Use (x + y)³ = x³ + y³ + 3xy(x + y).", `Plug in S = ${s} and P = ${pr}.`, `Compute ${s ** 3} − ${3 * pr * s}.`],
    };
  },
  solve: (p) => String((p.s as number) ** 3 - 3 * (p.pr as number) * (p.s as number)),
});

// L5-J4-02: Exponential Factoring Equation (2^(x+1) + 2^x = 3 * 2^k)
const L5_J4_02 = makeKangarooTemplate({
  templateId: "L5-J4-02",
  axis: "NUM",
  points: 4,
  build(rng) {
    const x = rng.int(4, 9);
    const rhs = 3 * (1 << x);
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: x,
      pedagogicalDistractors: [x - 1, x + 1, x + 2, x - 2, x + 3],
      minAllowed: 2,
      maxAllowed: 14,
    });
    return {
      promptAr: `إذا كان 2^(x+1) + 2^x = ${rhs}، فما قيمة x؟`,
      promptEn: `If 2^(x+1) + 2^x = ${rhs}, what is x?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `معادلة أسية 2^(x+1) + 2^x = ${rhs}`,
        preserveLtrCoordinates: true,
        data: { badgeAr: "المعادلات الأسية", badgeEn: "Exponential Equation", lines: [`2^(x+1) + 2^x = ${rhs}`, "x = ?"] },
      },
      options,
      correctOptionId,
      parameters: { rhs },
      summaryAr: `بأخذ 2^x عاملاً مشتركاً: 2^x(2 + 1) = 3 × 2^x = ${rhs} ← إذن 2^x = ${rhs / 3} ← x = ${x}.`,
      summaryEn: `Factor 2^x: 3·2^x = ${rhs} → 2^x = ${rhs / 3} → x = ${x}.`,
      stepsAr: [`نخرج 2^x عاملاً مشتركاً: 2^x(2 + 1) = 3·2^x = ${rhs}.`, `نقسم على 3: 2^x = ${rhs / 3} = 2^${x} ← x = ${x}.`],
      stepsEn: [`3·2^x = ${rhs} → 2^x = ${rhs / 3} = 2^${x} → x = ${x}.`],
      hintsAr: ["أخرج 2^x عاملاً مشتركاً من الطرف الأيسر!", "2^(x+1) + 2^x = 2·2^x + 2^x = 3·2^x.", `اقسم ${rhs} على 3 ثم اكتب الناتج كقوّة للعدد 2.`],
      hintsEn: ["Factor out 2^x!", "2^(x+1) + 2^x = 3·2^x.", `Divide ${rhs} by 3 and express as a power of 2.`],
    };
  },
  solve: (p) => String(Math.round(Math.log2((p.rhs as number) / 3))),
});

// L5-J4-03: Tangent-Secant Theorem (PT² = PA × PB)
const L5_J4_03 = makeKangarooTemplate({
  templateId: "L5-J4-03",
  axis: "SPA",
  points: 4,
  build(rng) {
    const presets = [
      { pa: 4, ab: 5, pt: 6 }, // 4*(4+5)=36 -> 6
      { pa: 4, ab: 12, pt: 8 }, // 4*16=64 -> 8
      { pa: 3, ab: 9, pt: 6 }, // 3*12=36 -> 6
      { pa: 5, ab: 15, pt: 10 }, // 5*20=100 -> 10
      { pa: 9, ab: 7, pt: 12 }, // 9*16=144 -> 12
    ];
    const pr = rng.pick(presets);
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: pr.pt,
      pedagogicalDistractors: [Math.round(Math.sqrt(pr.pa * pr.ab)), pr.pt - 1, pr.pt + 1, pr.pt + 2, pr.pa + pr.ab],
      minAllowed: 3,
      maxAllowed: 20,
      formatAr: (n) => `${n} سم`,
      formatEn: (n) => `${n} cm`,
    });
    return {
      promptAr: `من نقطة P خارج دائرة رُسم مماس PT وقاطع يقطع الدائرة في A ثم B (حيث A بين P و B). إذا كان PA = ${pr.pa} سم و AB = ${pr.ab} سم، فما طول المماس PT؟`,
      promptEn: `From an exterior point P, tangent PT and secant PAB are drawn to a circle (A between P and B). If PA = ${pr.pa} cm and AB = ${pr.ab} cm, find PT.`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `نظرية المماس والقاطع PA = ${pr.pa} و AB = ${pr.ab}`,
        preserveLtrCoordinates: true,
        data: { badgeAr: "نظرية المماس والقاطع", badgeEn: "Tangent-Secant Theorem", lines: [`PT² = PA × PB = PA × (PA + AB)`, `PA = ${pr.pa}  ,  AB = ${pr.ab}  ⇒  PT = ?`] },
      },
      options,
      correctOptionId,
      parameters: pr,
      summaryAr: `PB = ${pr.pa} + ${pr.ab} = ${pr.pa + pr.ab}، إذن PT² = ${pr.pa} × ${pr.pa + pr.ab} = ${pr.pt * pr.pt} ← PT = ${pr.pt} سم.`,
      summaryEn: `PB = ${pr.pa + pr.ab}, PT² = ${pr.pa} × ${pr.pa + pr.ab} = ${pr.pt * pr.pt} → PT = ${pr.pt} cm.`,
      stepsAr: [`طول القاطع الكامل PB = PA + AB = ${pr.pa + pr.ab} سم.`, `PT² = ${pr.pa} × ${pr.pa + pr.ab} = ${pr.pt * pr.pt} ← PT = ${pr.pt} سم.`],
      stepsEn: [`PT = √(${pr.pa} × ${pr.pa + pr.ab}) = ${pr.pt} cm.`],
      hintsAr: ["انتبه! القانون يستخدم طول القاطع الكامل PB = PA + AB وليس AB وحده!", `احسب ${pr.pa} × ${pr.pa + pr.ab}.`, "خذ الجذر التربيعي للناتج."],
      hintsEn: ["PB = PA + AB (the ENTIRE secant)!", `Compute ${pr.pa} × ${pr.pa + pr.ab}.`, "Take the square root."],
    };
  },
  solve: (p) => String(Math.round(Math.sqrt((p.pa as number) * ((p.pa as number) + (p.ab as number))))),
});

// L5-J4-04: At Least One Success Complementary Probability (1 - q^n)
const L5_J4_04 = makeKangarooTemplate({
  templateId: "L5-J4-04",
  axis: "COM",
  points: 4,
  build(rng) {
    const n = rng.pick([3, 4]);
    const den = 1 << n;
    const num = den - 1;
    const ans = `${num}/${den}`;
    const dists = [`1/${den}`, `${n}/${den}`, `${num - 1}/${den}`, `${den - 2}/${den}`, `1/2`, `${n}/${2 * n}`].filter((s) => s !== ans);
    const { options, correctOptionId } = buildFiveChoiceOptions({
      rng,
      correct: { canonicalValue: ans, labelAr: ans, labelEn: ans },
      distractors: dists.map((s) => ({ canonicalValue: s, labelAr: s, labelEn: s })),
    });
    return {
      promptAr: `عند رمي قطعة نقود عادلة ${n} مرّات متتالية، ما احتمال ظهور «الصورة» مرةً واحدةً على الأقل؟`,
      promptEn: `A fair coin is tossed ${n} times. What is the probability of getting AT LEAST ONE head?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `رمي عملة عادلة ${n} مرات`,
        preserveLtrCoordinates: true,
        data: { badgeAr: "الاحتمال المتمّم", badgeEn: "Complementary Probability", lines: [`${n} fair coin tosses`, `P(at least 1 Head) = 1 − P(all Tails)`] },
      },
      options,
      correctOptionId,
      parameters: { n },
      summaryAr: `احتمال عدم ظهور أي صورة (كلها كتابة) = 1/${den}، إذن احتمال ظهور صورة واحدة على الأقل = 1 − 1/${den} = ${ans}.`,
      summaryEn: `1 − (1/2)^${n} = 1 − 1/${den} = ${ans}.`,
      stepsAr: [`عدد جميع النتائج الممكنة = 2^${n} = ${den}.`, `نتيجة واحدة فقط لا تحتوي أي صورة (كلها كتابة) ← الباقي ${num} نتائج ← الاحتمال = ${ans}.`],
      stepsEn: [`P(all tails) = 1/${den} → P(at least 1 head) = ${ans}.`],
      hintsAr: ["الطريقة الأسرع: احسب احتمال الحدث المعاكس (عدم ظهور أي صورة إطلاقاً)!", `احتمال ظهور كتابة في كل الرميات = (1/2)^${n}.`, "اطرح الناتج من 1."],
      hintsEn: ["Use the complement: P(zero heads)!", `P(all tails) = 1/${den}.`, "Subtract from 1."],
    };
  },
  solve: (p) => `${(1 << (p.n as number)) - 1}/${1 << (p.n as number)}`,
});

// L5-J4-05: Perpendicular Line Slope Product (m1 * m2 = -1)
const L5_J4_05 = makeKangarooTemplate({
  templateId: "L5-J4-05",
  axis: "SPA",
  points: 4,
  build(rng) {
    // Line 1: y = a*x + 1 (slope a). Line 2 perpendicular => slope = -1/a, passing through (0, y0) and (a*m, y0 - m)
    const a = rng.pick([3, 4, 5, 6, 7]);
    const m = rng.int(2, 5);
    const y0 = rng.int(8, 14);
    const xTarget = a * m;
    const yTarget = y0 - m;
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: yTarget,
      pedagogicalDistractors: [y0 + m, yTarget - 1, yTarget + 1, yTarget + 2, y0 - a],
      minAllowed: 1,
      maxAllowed: 20,
    });
    return {
      promptAr: `المستقيم L₁ معادلته y = ${a}x + 1، والمستقيم L₂ عمودي عليه ويمرّ بالنقطة (0, ${y0}). ما قيمة الإحداثي الصادي y للنقطة (${xTarget}, y) الواقعة على المستقيم L₂؟`,
      promptEn: `Line L₁ has equation y = ${a}x + 1. Line L₂ is PERPENDICULAR to L₁ and passes through (0, ${y0}). Find y such that (${xTarget}, y) lies on L₂.`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `مستقيمان متعامدان ميل الأول ${a}`,
        preserveLtrCoordinates: true,
        data: { badgeAr: "تعامد المستقيمات", badgeEn: "Perpendicular Lines", lines: [`L₁: y = ${a}x + 1   (L₂ ⊥ L₁)`, `L₂ passes (0, ${y0}) and (${xTarget}, y)`] },
      },
      options,
      correctOptionId,
      parameters: { a, y0, xTarget },
      summaryAr: `ميل المستقيم العمودي = −1/${a}، إذن معادلة L₂ هي y = (−1/${a})x + ${y0}، وعند x = ${xTarget} يكون y = ${yTarget}.`,
      summaryEn: `Perpendicular slope = −1/${a} → y = −x/${a} + ${y0}; at x = ${xTarget}, y = ${yTarget}.`,
      stepsAr: [`ميل L₁ يساوي ${a}، إذن ميل L₂ العمودي عليه = −1/${a}.`, `معادلة L₂ هي y = −(1/${a})x + ${y0}.`, `نعوّض x = ${xTarget}: y = −${m} + ${y0} = ${yTarget}.`],
      stepsEn: [`Slope of L₂ = −1/${a}.`, `y = −${xTarget}/${a} + ${y0} = ${yTarget}.`],
      hintsAr: ["حاصل ضرب ميلي مستقيمين متعامدين يساوي (−1) دائماً!", `إذن ميل L₂ هو (−1/${a}).`, `عوّض x = ${xTarget} في معادلة L₂.`],
      hintsEn: ["Perpendicular slopes multiply to −1!", `Slope of L₂ = −1/${a}.`, `Plug x = ${xTarget} into y = (−1/${a})x + ${y0}.`],
    };
  },
  solve: (p) => String((p.y0 as number) - (p.xTarget as number) / (p.a as number)),
});

// L5-J4-06: Arithmetic Progression Sum S_n
const L5_J4_06 = makeKangarooTemplate({
  templateId: "L5-J4-06",
  axis: "NUM",
  points: 4,
  build(rng) {
    const a1 = rng.int(3, 9);
    const d = rng.int(2, 5);
    const n = rng.pick([10, 12, 14, 16]);
    const an = a1 + (n - 1) * d;
    const sum = (n * (a1 + an)) / 2;
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: sum,
      pedagogicalDistractors: [sum - n, sum + n, an * n, sum - a1, sum + d],
      minAllowed: 100,
      maxAllowed: 900,
    });
    return {
      promptAr: `متتالية حسابية حدّها الأول ${a1} وحدّها الأخير رقم ${n} يساوي ${an}. ما مجموع حدودها الـ ${n} كلها؟`,
      promptEn: `An arithmetic progression has ${n} terms, starting at ${a1} and ending at ${an}. What is the sum of all ${n} terms?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `متتالية حسابية من ${n} حداً تبدأ بـ ${a1} وتنتهي بـ ${an}`,
        preserveLtrCoordinates: true,
        data: { badgeAr: "مجموع المتسلسلة الحسابية", badgeEn: "Arithmetic Series Sum", lines: [`a₁ = ${a1}  ,  a_${n} = ${an}  ,  n = ${n}`, `S_${n} = ?`] },
      },
      options,
      correctOptionId,
      parameters: { a1, an, n },
      summaryAr: `S_${n} = (${n}/2) × (${a1} + ${an}) = ${n / 2} × ${a1 + an} = ${sum}.`,
      summaryEn: `S = (${n}/2)(${a1} + ${an}) = ${sum}.`,
      stepsAr: [`نستخدم القانون: Sₙ = (n/2) × (الحد الأول + الحد الأخير).`, `S = ${n / 2} × (${a1} + ${an}) = ${sum}.`],
      stepsEn: [`S = ${n / 2} × ${a1 + an} = ${sum}.`],
      hintsAr: ["مجموع المتسلسلة الحسابية = (عدد الحدود ÷ 2) × (الأول + الأخير).", `احسب ${a1} + ${an} = ${a1 + an}.`, `اضرب في ${n / 2}.`],
      hintsEn: ["S = (n/2)(first + last).", `Add ${a1} + ${an}.`, `Multiply by ${n / 2}.`],
    };
  },
  solve: (p) => String(((p.n as number) * ((p.a1 as number) + (p.an as number))) / 2),
});

// L5-J4-07: Logarithm Laws Evaluation
const L5_J4_07 = makeKangarooTemplate({
  templateId: "L5-J4-07",
  axis: "NUM",
  points: 4,
  build(rng) {
    const b = rng.pick([2, 3]);
    const e1 = rng.int(2, 4);
    const e2 = rng.int(2, 4);
    const ans = e1 + e2;
    const v1 = b ** e1;
    const v2 = b ** e2;
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [e1 * e2, ans - 1, ans + 1, ans + 2, b ** 2],
      minAllowed: 2,
      maxAllowed: 14,
    });
    return {
      promptAr: `ما قيمة المقدار اللوغاريتمي: log_${b}(${v1}) + log_${b}(${v2})؟`,
      promptEn: `Evaluate log_${b}(${v1}) + log_${b}(${v2}).`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `جمع لوغاريتمين للأساس ${b}`,
        preserveLtrCoordinates: true,
        data: { badgeAr: "خواص اللوغاريتمات", badgeEn: "Logarithm Evaluation", lines: [`log_${b}(${v1}) + log_${b}(${v2}) = ?`] },
      },
      options,
      correctOptionId,
      parameters: { e1, e2 },
      summaryAr: `log_${b}(${v1}) = ${e1} و log_${b}(${v2}) = ${e2}، فالمجموع = ${e1} + ${e2} = ${ans}.`,
      summaryEn: `${e1} + ${e2} = ${ans}.`,
      stepsAr: [`بما أن ${b}^${e1} = ${v1} و ${b}^${e2} = ${v2}، فإن القيمتين هما ${e1} و ${e2}.`, `نجمعهما: ${e1} + ${e2} = ${ans}.`],
      stepsEn: [`log_${b}(${v1}) = ${e1} and log_${b}(${v2}) = ${e2} → sum = ${ans}.`],
      hintsAr: [`اسأل نفسك: ${b} أسّ كم يساوي ${v1}؟`, `و ${b} أسّ كم يساوي ${v2}؟`, "اجمع الأسّين معاً."],
      hintsEn: [`${b}^? = ${v1}`, `${b}^? = ${v2}`, "Add both exponents."],
    };
  },
  solve: (p) => String((p.e1 as number) + (p.e2 as number)),
});

// L5-J4-08: Stars and Bars (Identical Candies into 3 Distinct Boxes, >= 1 each)
const L5_J4_08 = makeKangarooTemplate({
  templateId: "L5-J4-08",
  axis: "COM",
  points: 4,
  build(rng) {
    const n = rng.pick([6, 7, 8, 9, 10]);
    // Positive integer solutions to x + y + z = n is C(n - 1, 2)!
    const ans = comb(n - 1, 2);
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [comb(n + 2, 2), comb(n, 2), ans - 3, ans + 3, 3 * n],
      minAllowed: 6,
      maxAllowed: 60,
    });
    return {
      promptAr: `بكم طريقةً مختلفةً يمكن توزيع ${n} كرات متماثلة تماماً على 3 صناديق مختلفة (أحمر، أزرق، أخضر) بحيث يحتوي كلّ صندوقٍ على كرة واحدة على الأقل؟`,
      promptEn: `In how many ways can ${n} identical balls be placed into 3 distinct boxes (Red, Blue, Green) so that every box gets AT LEAST 1 ball?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `توزيع ${n} كرات متماثلة على 3 صناديق مختلفة`,
        preserveLtrCoordinates: true,
        data: { badgeAr: "التوزيع بالنجوم والفواصل", badgeEn: "Stars & Bars", lines: [`x + y + z = ${n}`, `x, y, z ≥ 1  ⇒  C(${n - 1}, 2) = ?`] },
      },
      options,
      correctOptionId,
      parameters: { n },
      summaryAr: `بوضع فاصلين في الفجوات الـ (${n - 1}) بين الكرات: C(${n - 1}, 2) = ${ans} طريقةً.`,
      summaryEn: `Place 2 dividers into ${n - 1} gaps: C(${n - 1}, 2) = ${ans}.`,
      stepsAr: [`نرتّب الكرات الـ ${n} في صف فتتشكل بينها (${n - 1}) فجوة.`, `نختار فجوتين لوضع فاصلين يقسمانها إلى 3 صناديق غير فارغة: (${n - 1} × ${n - 2}) ÷ 2 = ${ans}.`],
      stepsEn: [`C(${n - 1}, 2) = (${n - 1} × ${n - 2}) ÷ 2 = ${ans}.`],
      hintsAr: ["رتّب الكرات في خطّ مستقيم ثم ضع عصوين لتقسيمها إلى 3 مجموعات غير فارغة!", `عدد الفجوات بين ${n} كرات هو (${n - 1}).`, `احسب C(${n - 1}, 2) = (${n - 1} × ${n - 2}) ÷ 2.`],
      hintsEn: ["Line up the balls and place 2 dividers in the gaps!", `There are ${n - 1} gaps between ${n} balls.`, `Compute (${n - 1} × ${n - 2}) ÷ 2.`],
    };
  },
  solve: (p) => String(comb((p.n as number) - 1, 2)),
});

// L5-J4-09: Triangle Area Using 1/2 * a * b * sin(30°)
const L5_J4_09 = makeKangarooTemplate({
  templateId: "L5-J4-09",
  axis: "SPA",
  points: 4,
  build(rng) {
    const a = rng.pick([6, 8, 10, 12]);
    const b = rng.pick([8, 10, 12, 14]);
    const area = (a * b) / 4; // since sin(30°) = 1/2, Area = 1/2 * a * b * 1/2 = ab/4!
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: area,
      pedagogicalDistractors: [(a * b) / 2, a * b, area - 4, area + 4, area + 6],
      minAllowed: 8,
      maxAllowed: 100,
      formatAr: (n) => `${n} سم²`,
      formatEn: (n) => `${n} cm²`,
    });
    return {
      promptAr: `مثلث طولا ضلعين فيه ${a} سم و ${b} سم، وقياس الزاوية المحصورة بينهما 30°. ما مساحة هذا المثلث؟`,
      promptEn: `A triangle has two sides of lengths ${a} cm and ${b} cm with an included angle of 30°. What is its area?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `مثلث ضلعاه ${a} و ${b} والزاوية بينهما 30 درجة`,
        preserveLtrCoordinates: true,
        data: { badgeAr: "مساحة المثلث بحساب المثلثات", badgeEn: "Trigonometric Area", lines: [`a = ${a} cm , b = ${b} cm , ∠C = 30°`, `Area = ½ a b sin(30°) = ?`] },
      },
      options,
      correctOptionId,
      parameters: { a, b },
      summaryAr: `بما أن sin(30°) = ½، فالمساحة = ½ × ${a} × ${b} × ½ = ${area} سم².`,
      summaryEn: `Area = ½ × ${a} × ${b} × ½ = ${area} cm².`,
      stepsAr: [`نستخدم قانون المساحة: ½ × a × b × sin(30°).`, `نعوّض sin(30°) = ½ ← (${a} × ${b}) ÷ 4 = ${area} سم².`],
      stepsEn: [`Area = (${a} × ${b}) / 4 = ${area} cm².`],
      hintsAr: ["تذكّر أن sin(30°) = 1/2.", "مساحة المثلث = ½ × الضلع الأول × الضلع الثاني × جيب الزاوية بينهما.", `احسب (${a} × ${b}) ÷ 4.`],
      hintsEn: ["Remember sin(30°) = 1/2.", "Area = ½ a b sin(C).", `Compute (${a} × ${b}) ÷ 4.`],
    };
  },
  solve: (p) => String(((p.a as number) * (p.b as number)) / 4),
});

// L5-J4-10: Complementary Counting — 3-Digit Numbers Containing At Least One Target Digit d
const L5_J4_10 = makeKangarooTemplate({
  templateId: "L5-J4-10",
  axis: "COM",
  points: 4,
  build(rng) {
    const d = rng.int(1, 9);
    // Total 3-digit numbers = 900. Without digit d (d != 0): 8 * 9 * 9 = 648. With at least one d = 900 - 648 = 252!
    // Vary with 2-digit vs 3-digit (2-digit: 90 - 8*9 = 18; 3-digit: 900 - 648 = 252; 3-digit containing 0: 900 - 9*9*9 = 171!)
    const isZero = rng.bool();
    const without = isZero ? 9 * 9 * 9 : 8 * 9 * 9;
    const ans = 900 - without;
    const targetDigit = isZero ? 0 : d;
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [without, ans - 10, ans + 10, 270, 180, 243],
      minAllowed: 100,
      maxAllowed: 400,
    });
    return {
      promptAr: `كم عدداً صحيحاً مكوّناً من 3 منازل (من 100 إلى 999) يحتوي على الرقم (${targetDigit}) مرةً واحدةً على الأقل؟`,
      promptEn: `How many 3-digit numbers (from 100 to 999) contain the digit ${targetDigit} AT LEAST ONCE?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `الأعداد من 3 منازل التي تحتوي الرقم ${targetDigit}`,
        preserveLtrCoordinates: true,
        data: { badgeAr: "العدّ بالمتمّم", badgeEn: "Complementary Counting", lines: [`Total 3-digit = 900`, `With at least one '${targetDigit}' = 900 − (none)`] },
      },
      options,
      correctOptionId,
      parameters: { isZero },
      summaryAr: `إجمالي الأعداد 900، وعدد الأعداد الخالية من (${targetDigit}) هو ${without}، إذن المطلوب = 900 − ${without} = ${ans}.`,
      summaryEn: `900 − ${without} = ${ans}.`,
      stepsAr: [
        `إجمالي الأعداد من 3 منازل = 900.`,
        isZero
          ? "عدد الأعداد التي لا تحتوي صفراً أبداً = 9 × 9 × 9 = 729."
          : `عدد الأعداد التي لا تحتوي (${targetDigit}) أبداً = 8 × 9 × 9 = 648 (للمئات 8 خيارات دون الصفر و${targetDigit}).`,
        `نطرح من 900: 900 − ${without} = ${ans}.`,
      ],
      stepsEn: [`Without '${targetDigit}': ${without}.`, `With at least one '${targetDigit}': 900 − ${without} = ${ans}.`],
      hintsAr: [
        `أسهل طريقة: عدّ الأعداد التي لا تحتوي الرقم (${targetDigit}) إطلاقاً ثم اطرح من 900!`,
        isZero ? "للمئات 9 خيارات، وللعشرات 9، وللآحاد 9." : "للمئات 8 خيارات (بلا صفر وبلا الرقم المطلوب)، وللعشرات 9، وللآحاد 9.",
        `احسب 900 − ${without}.`,
      ],
      hintsEn: [`Count 3-digit numbers with NO '${targetDigit}' first!`, isZero ? "9 × 9 × 9 = 729." : "8 × 9 × 9 = 648.", "Subtract from 900."],
    };
  },
  solve: (p) => String(900 - (p.isZero ? 729 : 648)),
});

// L5-J4-11: Nested Radical Simplification √(a + 2√b) = √m + √n => m + n or m * n
const L5_J4_11 = makeKangarooTemplate({
  templateId: "L5-J4-11",
  axis: "NUM",
  points: 4,
  build(rng) {
    const pairs: [number, number][] = [[3, 2], [5, 2], [5, 3], [7, 2], [7, 3], [6, 5]];
    const [m, n] = rng.pick(pairs);
    const a = m + n;
    const b = m * n;
    const ans = m - n;
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [m, n, a, ans + 1, ans + 2],
      minAllowed: 1,
      maxAllowed: 12,
    });
    return {
      promptAr: `إذا كان √(${a} + 2√${b}) = √m + √n حيث m > n عددان صحيحان موجبان، فما قيمة (m − n)؟`,
      promptEn: `If √(${a} + 2√${b}) = √m + √n for positive integers m > n, what is m − n?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `تبسيط جذر مركب`,
        preserveLtrCoordinates: true,
        data: { badgeAr: "تبسيط الجذور المركّبة", badgeEn: "Nested Radicals", lines: [`√(${a} + 2√${b}) = √m + √n`, `m > n ⇒ m − n = ?`] },
      },
      options,
      correctOptionId,
      parameters: { m, n },
      summaryAr: `بتربيع الطرفين: m + n = ${a} و m·n = ${b}، إذن m = ${m} و n = ${n} ← الفرق = ${ans}.`,
      summaryEn: `m + n = ${a}, mn = ${b} → m = ${m}, n = ${n} → m − n = ${ans}.`,
      stepsAr: [`نربّع الطرفين: ${a} + 2√${b} = (m + n) + 2√(mn).`, `نبحث عن عددين مجموعهما ${a} وضربهما ${b}: هما ${m} و ${n}.`, `إذن m − n = ${m} − ${n} = ${ans}.`],
      stepsEn: [`m = ${m}, n = ${n} → m − n = ${ans}.`],
      hintsAr: ["ربّع طرفي المعادلة!", `ستجد أن m + n = ${a} و m × n = ${b}.`, "أوجد العددين ثم احسب الفرق بينهما."],
      hintsEn: ["Square both sides!", `Match m + n = ${a} and mn = ${b}.`, "Find m and n, then subtract."],
    };
  },
  solve: (p) => String((p.m as number) - (p.n as number)),
});

// L5-J4-12: Cyclic Quadrilateral Opposite Angles Algebraic Equation
const L5_J4_12 = makeKangarooTemplate({
  templateId: "L5-J4-12",
  axis: "SPA",
  points: 4,
  build(rng) {
    // Opposite angles (2x + c1) + (3x + c2) = 180 => 5x + (c1 + c2) = 180
    const x = rng.pick([22, 24, 26, 28, 30, 32]);
    const c1 = rng.pick([10, 15, 20]);
    const c2 = 180 - 5 * x - c1;
    const angleA = 2 * x + c1;
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: angleA,
      pedagogicalDistractors: [180 - angleA, x, angleA - 10, angleA + 10, 90],
      minAllowed: 30,
      maxAllowed: 140,
      formatAr: (n) => `${n}°`,
      formatEn: (n) => `${n}°`,
    });
    const signStr = c2 >= 0 ? `+ ${c2}` : `− ${Math.abs(c2)}`;
    return {
      promptAr: `في شكل رباعي دائري (تقع رؤوسه الأربعة على محيط دائرة)، قياسا زاويتين متقابلتين هما (2x + ${c1})° و (3x ${signStr})°. ما قياس الزاوية الأولى (2x + ${c1})°؟`,
      promptEn: `In a cyclic quadrilateral, two opposite angles measure (2x + ${c1})° and (3x ${signStr})°. What is the measure of the first angle (2x + ${c1})°?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: "زاويتان متقابلتان في رباعي دائري",
        preserveLtrCoordinates: true,
        data: { badgeAr: "الرباعي الدائري", badgeEn: "Cyclic Quadrilateral", lines: [`∠A = (2x + ${c1})°`, `∠C = (3x ${signStr})°`, `∠A + ∠C = 180°`] },
      },
      options,
      correctOptionId,
      parameters: { x, c1 },
      summaryAr: `مجموع الزاويتين المتقابلتين 180° ← 5x + ${c1 + c2} = 180 ← x = ${x} ← ∠A = ${angleA}°.`,
      summaryEn: `5x + ${c1 + c2} = 180 → x = ${x} → ∠A = ${angleA}°.`,
      stepsAr: [`في الرباعي الدائري كل زاويتين متقابلتين متكاملتان: (2x + ${c1}) + (3x ${signStr}) = 180.`, `5x = ${5 * x} ← x = ${x}.`, `إذن ∠A = 2(${x}) + ${c1} = ${angleA}°.`],
      stepsEn: [`5x = ${5 * x} → x = ${x} → ∠A = ${angleA}°.`],
      hintsAr: ["مجموع كل زاويتين متقابلتين في الرباعي الدائري يساوي 180°!", "اجمع المقدارين وساوهما بـ 180 لإيجاد x.", `عوّض قيمة x في (2x + ${c1})!`],
      hintsEn: ["Opposite angles in a cyclic quadrilateral sum to 180°!", "Solve for x first.", `Plug x into 2x + ${c1}.`],
    };
  },
  solve: (p) => String(2 * (p.x as number) + (p.c1 as number)),
});

export const L5_TIER4_GENERATORS: readonly TemplateGeneratorModule[] = [
  L5_J4_01,
  L5_J4_02,
  L5_J4_03,
  L5_J4_04,
  L5_J4_05,
  L5_J4_06,
  L5_J4_07,
  L5_J4_08,
  L5_J4_09,
  L5_J4_10,
  L5_J4_11,
  L5_J4_12,
];
