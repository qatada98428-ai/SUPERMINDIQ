/**
 * SUPER MIND CHALLENGE — Level 4 (Cadet — Grades 7 & 8 / الأول والثاني المتوسط)
 * 12 Distinct Hard (5-Point) Kangaroo Cadet Generators (L4-C5-01 .. L4-C5-12)
 */

import type { TemplateGeneratorModule } from "../../types";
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

function comb(n: number, k: number): number {
  let r = 1;
  for (let i = 1; i <= k; i++) r = (r * (n - k + i)) / i;
  return Math.round(r);
}

// L4-C5-01 (Kangaroo Cadet/Junior 2023): Folding Rectangle So Opposite Corners Meet -> Crease Length
const L4_C5_01 = makeKangarooTemplate({
  templateId: "L4-C5-01",
  axis: "SPA",
  points: 5,
  build(rng) {
    // Rectangle W × H (W > H), diagonal D = sqrt(W² + H²). By similar right triangles, crease length = H * D / W!
    const presets = [
      { w: 8, h: 6, d: 10, crease: "7.5" },
      { w: 16, h: 12, d: 20, crease: "15" },
      { w: 24, h: 18, d: 30, crease: "22.5" },
      { w: 32, h: 24, d: 40, crease: "30" },
    ];
    const pr = rng.pick(presets);
    const val = Number(pr.crease);
    const dists = [String(pr.h), String(pr.d), String(val - 1.5), String(val + 1.5), String(pr.w)].filter(
      (s) => s !== pr.crease
    );
    const { options, correctOptionId } = buildFiveChoiceOptions({
      rng,
      correct: { canonicalValue: pr.crease, labelAr: `${pr.crease} سم`, labelEn: `${pr.crease} cm` },
      distractors: dists.map((s) => ({ canonicalValue: s, labelAr: `${s} سم`, labelEn: `${s} cm` })),
    });
    return {
      promptAr: `ورقة مستطيلة أبعادها ${pr.h} سم × ${pr.w} سم طُويت على طول خطٍّ مستقيم بحيث انطبق رأسان متقابلان تماماً على بعضهما. ما طول خطّ الطيّ (الخطّ الأحمر)؟`,
      promptEn: `A rectangular sheet of dimensions ${pr.h} cm × ${pr.w} cm is folded along a straight crease so that two opposite corners coincide. What is the length of the crease?`,
      visual: {
        component: "GeometryDiagram",
        rendererVersion: "1.0.0",
        ariaLabelAr: `مستطيل ${pr.h} في ${pr.w} مطوي بحيث ينطبق الرأسان المتقابلان`,
        preserveLtrCoordinates: true,
        data: {
          variant: "folded-rect",
          labels: [`${pr.w} سم`, `${pr.h} سم`],
          captionAr: "خطّ الطيّ عمودي على القطر وينصّفه تماماً!",
          captionEn: "The fold crease is the perpendicular bisector of the diagonal!",
        },
      },
      options,
      correctOptionId,
      parameters: pr,
      summaryAr: `بتشابه المثلثات القائمة: طول خطّ الطيّ = (العرض × القطر) ÷ الطول = (${pr.h} × ${pr.d}) ÷ ${pr.w} = ${pr.crease} سم.`,
      summaryEn: `By similar right triangles, crease = (${pr.h} × ${pr.d}) ÷ ${pr.w} = ${pr.crease} cm.`,
      stepsAr: [
        `نحسب طول القطر بفيثاغورس: D = √(${pr.h}² + ${pr.w}²) = ${pr.d} سم.`,
        `خطّ الطيّ عمودي على القطر في منتصفه (نصف القطر = ${pr.d / 2} سم) ويشكّل مثلثين قائمين يشابهان نصف المستطيل.`,
        `نصف خطّ الطيّ ÷ (${pr.d / 2}) = ${pr.h} ÷ ${pr.w} ← إذن خطّ الطيّ الكامل = (${pr.h} × ${pr.d}) ÷ ${pr.w} = ${pr.crease} سم.`,
      ],
      stepsEn: [`Diagonal D = ${pr.d} cm.`, `By similar triangles, crease = (H × D) / W = ${pr.crease} cm.`],
      hintsAr: [
        `احسب طول قطر المستطيل أولاً باستخدام فيثاغورس (${pr.d} سم).`,
        "خطّ الطيّ ينصّف القطر عمودياً ويصنع مثلثاً قائماً مشابهاً لنصف المستطيل!",
        `استخدم التناسب: خط الطيّ = (${pr.h} × ${pr.d}) ÷ ${pr.w}.`,
      ],
      hintsEn: [`Diagonal = ${pr.d} cm.`, "The crease is the perpendicular bisector of the diagonal.", `Use similar triangles: (${pr.h} × ${pr.d}) ÷ ${pr.w}.`],
    };
  },
  solve: (p) => String(((p.h as number) * (p.d as number)) / (p.w as number)),
});

// L4-C5-02: Positive Integer Solutions to Linear Diophantine Equation ax + by = c
function countPosDiophantine(a: number, b: number, c: number): number {
  let cnt = 0;
  for (let x = 1; a * x < c; x++) {
    if ((c - a * x) % b === 0) cnt++;
  }
  return cnt;
}

const L4_C5_02 = makeKangarooTemplate({
  templateId: "L4-C5-02",
  axis: "NUM",
  points: 5,
  build(rng) {
    const presets = [
      { a: 3, b: 5, c: 50 }, // x=5,10,15 -> 3 sols
      { a: 2, b: 5, c: 34 }, // x=2,7,12 -> 3 sols
      { a: 3, b: 4, c: 50 }, // x=2,6,10,14 -> 4 sols
      { a: 2, b: 3, c: 31 }, // x=2,5,8,11,14 -> 5 sols
      { a: 3, b: 7, c: 65 }, // x=1,8,15 -> 3 sols
    ];
    const pr = rng.pick(presets);
    const ans = countPosDiophantine(pr.a, pr.b, pr.c);
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [ans - 1, ans + 1, ans + 2, ans + 3, 1],
      minAllowed: 1,
      maxAllowed: 9,
    });
    return {
      promptAr: `كم زوجاً من الأعداد الصحيحة الموجبة (x, y) يحقّق المعادلة: ${pr.a}x + ${pr.b}y = ${pr.c}؟`,
      promptEn: `How many pairs of positive integers (x, y) satisfy ${pr.a}x + ${pr.b}y = ${pr.c}?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `معادلة ديوفانتية ${pr.a}x + ${pr.b}y = ${pr.c}`,
        preserveLtrCoordinates: true,
        data: { badgeAr: "الحلول الصحيحة الموجبة", badgeEn: "Diophantine Solutions", lines: [`${pr.a}x + ${pr.b}y = ${pr.c}`, `x, y ∈ {1, 2, 3, ...}`] },
      },
      options,
      correctOptionId,
      parameters: pr,
      summaryAr: `بتجريب القيم الموجبة للعدد y (أو x) نجد بالضبط ${ans} أزواج صحيحة موجبة تحقّق المعادلة.`,
      summaryEn: `Testing valid positive values gives exactly ${ans} integer solution pairs.`,
      stepsAr: [
        `نجرّب قيم y الموجبة بحيث يبقى (${pr.c} − ${pr.b}y) موجباً ويقبل القسمة على ${pr.a}.`,
        `نجد أن عدد الأزواج الصالحة بالضبط هو ${ans}.`,
      ],
      stepsEn: [`Count positive y where ${pr.c} − ${pr.b}y > 0 is divisible by ${pr.a}: ${ans} pairs.`],
      hintsAr: [
        `ابدأ بأكبر معامل (${pr.b}) وجرّب y = 1, 2, 3...`,
        `في كل مرة تحقق هل (${pr.c} − ${pr.b}y) يقبل القسمة على ${pr.a}.`,
        "لاحظ أن قيم y الصالحة تزيد دائماً بخطوة ثابتة تساوي معامل x!",
      ],
      hintsEn: [`Test y = 1, 2, 3... and check divisibility of ${pr.c} − ${pr.b}y by ${pr.a}.`, `Valid y values jump by +${pr.a} each time!`, "Count all pairs with x > 0 and y > 0."],
    };
  },
  solve: (p) => String(countPosDiophantine(p.a as number, p.b as number, p.c as number)),
});

// L4-C5-03: Smallest Positive Integer k Making N * k a Perfect Square
function squareFreePart(n: number): number {
  let rem = n;
  let k = 1;
  for (let d = 2; d * d <= rem; d++) {
    let cnt = 0;
    while (rem % d === 0) {
      rem /= d;
      cnt++;
    }
    if (cnt % 2 === 1) k *= d;
  }
  if (rem > 1) k *= rem;
  return k;
}

const L4_C5_03 = makeKangarooTemplate({
  templateId: "L4-C5-03",
  axis: "NUM",
  points: 5,
  build(rng) {
    const n = rng.pick([48, 72, 75, 98, 108, 120, 150, 180]);
    const ans = squareFreePart(n);
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [2, 3, 5, 6, 10, 15, 30],
      minAllowed: 2,
      maxAllowed: 40,
    });
    return {
      promptAr: `ما أصغر عددٍ صحيحٍ موجبٍ k إذا ضربناه في ${n} يصبح الناتج (${n} × k) مربعاً كاملاً؟`,
      promptEn: `What is the SMALLEST positive integer k such that ${n} × k is a perfect square?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `إيجاد أصغر عدد k يجعل ${n} ضرب k مربعاً كاملاً`,
        preserveLtrCoordinates: true,
        data: { badgeAr: "إكمال المربع الكامل", badgeEn: "Perfect Square Factor", lines: [`${n} × k = m²`, `Min k = ?`] },
      },
      options,
      correctOptionId,
      parameters: { n },
      summaryAr: `بتحليل ${n} إلى عوامله الأولية نجد أن العوامل ذات الأسّ الفردي حاصل ضربها ${ans}، إذن k = ${ans}.`,
      summaryEn: `Prime factorization of ${n} leaves unmatched primes multiplying to ${ans} → k = ${ans}.`,
      stepsAr: [
        `نحلّل العدد ${n} إلى عوامله الأولية.`,
        `لكي يكون الناتج مربعاً كاملاً يجب أن تكون جميع أسس العوامل الأولية زوجية.`,
        `العامل الناقص لإكمال الأسس الزوجية هو k = ${ans} (فيصبح الناتج ${n * ans} = ${Math.round(Math.sqrt(n * ans))}²).`,
      ],
      stepsEn: [`Factor ${n} into primes; multiply the primes with odd exponents → k = ${ans}.`],
      hintsAr: [`حلّل ${n} إلى عوامله الأولية (أو أخرج أكبر مربع كامل يقسمه).`, "كل عامل أولي أسّه فردي يحتاج إلى نسخة إضافية منه ليصبح زوجياً!", `تحقّق أن (${n} × إجابتك) له جذر تربيعي صحيح.`],
      hintsEn: [`Factor ${n} into primes.`, "Multiply every prime that appears an odd number of times.", "Check that N × k is a perfect square."],
    };
  },
  solve: (p) => String(squareFreePart(p.n as number)),
});

// L4-C5-04: Two-Dice Sum Probability
const L4_C5_04 = makeKangarooTemplate({
  templateId: "L4-C5-04",
  axis: "COM",
  points: 5,
  build(rng) {
    const presets = [
      { target: 9, mode: "ge" as const, fav: 10 }, // sums 9(4)+10(3)+11(2)+12(1) = 10/36 = 5/18
      { target: 10, mode: "ge" as const, fav: 6 }, // sums 10(3)+11(2)+12(1) = 6/36 = 1/6
      { target: 8, mode: "ge" as const, fav: 15 }, // 15/36 = 5/12
      { target: 7, mode: "eq" as const, fav: 6 }, // 6/36 = 1/6
      { target: 5, mode: "le" as const, fav: 10 }, // sums 2(1)+3(2)+4(3)+5(4) = 10/36 = 5/18
    ];
    const pr = rng.pick(presets);
    const g = gcd(pr.fav, 36);
    const ans = `${pr.fav / g}/${36 / g}`;
    const dists = ["1/4", "1/3", "1/6", "5/18", "5/12", "7/36", "1/9"].filter((s) => s !== ans);
    const { options, correctOptionId } = buildFiveChoiceOptions({
      rng,
      correct: { canonicalValue: ans, labelAr: ans, labelEn: ans },
      distractors: dists.map((s) => ({ canonicalValue: s, labelAr: s, labelEn: s })),
    });
    const condAr =
      pr.mode === "ge"
        ? `أكبر من أو يساوي ${pr.target}`
        : pr.mode === "le"
          ? `أصغر من أو يساوي ${pr.target}`
          : `يساوي ${pr.target} بالضبط`;
    const condEn =
      pr.mode === "ge" ? `at least ${pr.target}` : pr.mode === "le" ? `at most ${pr.target}` : `equal to ${pr.target}`;
    return {
      promptAr: `عند رمي حجري نرد عاديين معاً، ما احتمال أن يكون مجموع العددين الظاهرين ${condAr} (في أبسط صورة)؟`,
      promptEn: `Two standard dice are rolled. What is the probability that their sum is ${condEn} (in lowest terms)?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `رمي حجري نرد عاديين من 36 نتيجة ممكنة`,
        preserveLtrCoordinates: true,
        data: { badgeAr: "احتمال حجري النرد (36 نتيجة)", badgeEn: "Two Dice (36 Outcomes)", lines: [`Total outcomes = 6 × 6 = 36`, `P(sum ${pr.mode === "ge" ? "≥" : pr.mode === "le" ? "≤" : "="} ${pr.target}) = ?`] },
      },
      options,
      correctOptionId,
      parameters: pr,
      summaryAr: `يوجد ${pr.fav} نتائج محقّقة من أصل 36 نتيجة، أي ${pr.fav}/36 = ${ans}.`,
      summaryEn: `${pr.fav} favorable outcomes out of 36 → ${ans}.`,
      stepsAr: [`إجمالي النتائج الممكنة عند رمي حجرين = 6 × 6 = 36.`, `نعدّ الأزواج (a, b) التي تحقق الشرط فنجد ${pr.fav} أزواج.`, `نبسّط الكسر ${pr.fav}/36 ← ${ans}.`],
      stepsEn: [`Count favorable pairs out of 36: ${pr.fav}.`, `Reduce ${pr.fav}/36 → ${ans}.`],
      hintsAr: ["إجمالي النتائج الممكنة لرمي حجري نرد هو 36.", "اكتب عدد الطرق لكل مجموع مطلوب (مثلاً مجموع 12 له طريقة واحدة: 6+6).", "بسّط الكسر على 36 لأبسط صورة!"],
      hintsEn: ["Total outcomes = 36.", "Count pairs for each qualifying sum.", "Reduce the fraction to lowest terms."],
    };
  },
  solve: (p) => {
    let fav = 0;
    for (let a = 1; a <= 6; a++) {
      for (let b = 1; b <= 6; b++) {
        const s = a + b;
        const ok = p.mode === "ge" ? s >= (p.target as number) : p.mode === "le" ? s <= (p.target as number) : s === (p.target as number);
        if (ok) fav++;
      }
    }
    const g = gcd(fav, 36);
    return `${fav / g}/${36 / g}`;
  },
});

// L4-C5-05: Telescoping Fraction Sum 1/(1*2) + 1/(2*3) + ... + 1/(n(n+1))
const L4_C5_05 = makeKangarooTemplate({
  templateId: "L4-C5-05",
  axis: "NUM",
  points: 5,
  build(rng) {
    const n = rng.pick([9, 11, 14, 19, 24, 99]);
    const ans = `${n}/${n + 1}`;
    const dists = [`${n - 1}/${n}`, `${n}/${n + 2}`, `1/${n + 1}`, `${n + 1}/${n + 2}`, `${n - 1}/${n + 1}`];
    const { options, correctOptionId } = buildFiveChoiceOptions({
      rng,
      correct: { canonicalValue: ans, labelAr: ans, labelEn: ans },
      distractors: dists.map((s) => ({ canonicalValue: s, labelAr: s, labelEn: s })),
    });
    return {
      promptAr: `ما قيمة المجموع التالي في أبسط صورة:\n1/(1×2) + 1/(2×3) + 1/(3×4) + ... + 1/(${n}×${n + 1})؟`,
      promptEn: `What is the exact value of the telescoping sum 1/(1×2) + 1/(2×3) + ... + 1/(${n}×${n + 1})?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `مجموع كسور متسلسلة من 1 على 1 ضرب 2 حتى 1 على ${n} ضرب ${n + 1}`,
        preserveLtrCoordinates: true,
        data: {
          badgeAr: "المجموع التلسكوبي",
          badgeEn: "Telescoping Sum",
          lines: [`1/(1·2) + 1/(2·3) + ... + 1/(${n}·${n + 1}) = ?`, `Hint: 1/(k(k+1)) = 1/k − 1/(k+1)`],
        },
      },
      options,
      correctOptionId,
      parameters: { n },
      summaryAr: `بفكّ كل كسر إلى (1/k − 1/(k+1)) تختصر جميع الحدود الوسطى ويبقى 1 − 1/${n + 1} = ${ans}.`,
      summaryEn: `Splitting 1/(k(k+1)) = 1/k − 1/(k+1) cancels all middle terms, leaving 1 − 1/${n + 1} = ${ans}.`,
      stepsAr: [
        "نلاحظ أن 1/(1×2) = 1 − 1/2، و 1/(2×3) = 1/2 − 1/3، وهكذا!",
        `تتلاشى جميع الحدود الوسطى معاً (-1/2 + 1/2 - 1/3 + 1/3 ...).`,
        `يبقى الحد الأول والأخير فقط: 1 − 1/${n + 1} = ${ans}.`,
      ],
      stepsEn: [`All inner terms cancel: 1 − 1/${n + 1} = ${ans}.`],
      hintsAr: ["جرّب حساب مجموع أول كسرين (1/2 + 1/6 = 2/3) ثم أول ثلاثة كسور (3/4)!", "لاحظ النمط: مجموع أول n كسوراً يساوي n/(n + 1).", `عوّض n = ${n}.`],
      hintsEn: ["Try the first 2 terms (2/3) and first 3 terms (3/4)!", "Spot the pattern: n/(n + 1).", `Plug in n = ${n}.`],
    };
  },
  solve: (p) => `${p.n}/${(p.n as number) + 1}`,
});

// L4-C5-06: Vieta's Formulas (Sum of Squares of Roots)
const L4_C5_06 = makeKangarooTemplate({
  templateId: "L4-C5-06",
  axis: "NUM",
  points: 5,
  build(rng) {
    const r1 = rng.int(2, 6);
    const r2 = rng.int(3, 8);
    const s = r1 + r2;
    const pVal = r1 * r2;
    const ans = r1 * r1 + r2 * r2;
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [s * s, s * s - pVal, s * s + 2 * pVal, ans - 2, ans + 2],
      minAllowed: 10,
      maxAllowed: 180,
    });
    return {
      promptAr: `إذا كان a و b هما جذرا المعادلة التربيعية x² − ${s}x + ${pVal} = 0، فما قيمة (a² + b²)؟`,
      promptEn: `If a and b are the roots of x² − ${s}x + ${pVal} = 0, what is the value of a² + b²?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `معادلة تربيعية مجموع جذريها ${s} وحاصل ضربهما ${pVal}`,
        preserveLtrCoordinates: true,
        data: { badgeAr: "علاقات فييتا للجذور", badgeEn: "Vieta's Formulas", lines: [`x² − ${s}x + ${pVal} = 0`, `a² + b² = ?`] },
      },
      options,
      correctOptionId,
      parameters: { s, pVal },
      summaryAr: `مجموع الجذرين a + b = ${s}، وضربهما ab = ${pVal}، إذن a² + b² = ${s}² − 2(${pVal}) = ${ans}.`,
      summaryEn: `a + b = ${s}, ab = ${pVal} → a² + b² = ${s}² − 2(${pVal}) = ${ans}.`,
      stepsAr: [`من علاقات فييتا: a + b = ${s}، و a·b = ${pVal}.`, `نستخدم المتطابقة: a² + b² = (a + b)² − 2ab = ${s * s} − ${2 * pVal} = ${ans}.`],
      stepsEn: [`a² + b² = (a + b)² − 2ab = ${s * s} − ${2 * pVal} = ${ans}.`],
      hintsAr: ["مجموع الجذرين = معامل x بعكس الإشارة، وحاصل ضربهما = الحد الثابت.", "تذكّر المتطابقة: a² + b² = (a + b)² − 2ab.", `احسب ${s * s} − ${2 * pVal}.`],
      hintsEn: [`a + b = ${s} and ab = ${pVal}.`, "Use a² + b² = (a + b)² − 2ab.", `Compute ${s * s} − ${2 * pVal}.`],
    };
  },
  solve: (p) => String((p.s as number) ** 2 - 2 * (p.pVal as number)),
});

// L4-C5-07: Modular Arithmetic Remainder of a^b mod m
function modPow(a: number, b: number, m: number): number {
  let r = 1;
  for (let i = 0; i < b; i++) r = (r * a) % m;
  return r;
}

const L4_C5_07 = makeKangarooTemplate({
  templateId: "L4-C5-07",
  axis: "NUM",
  points: 5,
  build(rng) {
    const presets = [
      { a: 2, b: 20, m: 7 }, // 2^3 ≡ 1 mod 7 => 2^20 ≡ 2^2 = 4
      { a: 2, b: 25, m: 7 }, // 2^1 = 2
      { a: 3, b: 20, m: 7 }, // 3^6 ≡ 1 => 3^2 = 2
      { a: 2, b: 30, m: 5 }, // 2^4 ≡ 1 => 2^2 = 4
      { a: 3, b: 23, m: 5 }, // 3^4 ≡ 1 => 3^3 = 2
      { a: 2, b: 29, m: 9 }, // 2^6 ≡ 1 => 2^5 = 5
    ];
    const pr = rng.pick(presets);
    const ans = modPow(pr.a, pr.b, pr.m);
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [0, 1, 2, 3, 4, 5, 6].filter((x) => x !== ans && x < pr.m),
      minAllowed: 0,
      maxAllowed: pr.m - 1,
    });
    return {
      promptAr: `ما باقي قسمة العدد ${pr.a}^${pr.b} على ${pr.m}؟`,
      promptEn: `What is the REMAINDER when ${pr.a}^${pr.b} is divided by ${pr.m}?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `حساب باقي قسمة ${pr.a} أس ${pr.b} على ${pr.m}`,
        preserveLtrCoordinates: true,
        data: { badgeAr: "الحساب المعياري (باقي القسمة)", badgeEn: "Modular Arithmetic", lines: [`${pr.a}^${pr.b}  mod  ${pr.m}  =  ?`] },
      },
      options,
      correctOptionId,
      parameters: pr,
      summaryAr: `بدراسة دورية بواقي قوى العدد ${pr.a} عند القسمة على ${pr.m} نجد أن الباقي يساوي ${ans}.`,
      summaryEn: `Using the repeating cycle of powers of ${pr.a} mod ${pr.m} yields remainder ${ans}.`,
      stepsAr: [
        `نحسب بواقي القوى الأولى للعدد ${pr.a} عند القسمة على ${pr.m} حتى يتكرر الباقي 1.`,
        `نقسم الأسّ ${pr.b} على طول الدورة ونجد الباقي المطابق وهو ${ans}.`,
      ],
      stepsEn: [`Find the cycle length of ${pr.a}^k mod ${pr.m}, reduce ${pr.b} modulo that cycle → ${ans}.`],
      hintsAr: [
        `احسب بواقي قسمة ${pr.a}¹، ${pr.a}²، ${pr.a}³، ${pr.a}⁴... على ${pr.m} حتى يظهر الباقي 1!`,
        "بعد ظهور الباقي 1 تتكرر البواقي في دورة ثابتة.",
        `استخدم باقي قسمة الأسّ (${pr.b}) على طول الدورة.`,
      ],
      hintsEn: [`Compute ${pr.a}¹, ${pr.a}², ${pr.a}³... mod ${pr.m} until you hit 1!`, "Use the repeating cycle length.", `Reduce ${pr.b} modulo the cycle length.`],
    };
  },
  solve: (p) => String(modPow(p.a as number, p.b as number, p.m as number)),
});

// L4-C5-08: Similar Triangles Area Scaling Ratio
const L4_C5_08 = makeKangarooTemplate({
  templateId: "L4-C5-08",
  axis: "SPA",
  points: 5,
  build(rng) {
    const k = rng.pick([2, 3, 4]);
    const smallArea = rng.pick([5, 6, 8, 9, 12]);
    const bigArea = smallArea * k * k;
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: bigArea,
      pedagogicalDistractors: [smallArea * k, bigArea - smallArea, bigArea + smallArea, smallArea * (k + 1), bigArea / 2],
      minAllowed: 10,
      maxAllowed: 250,
      formatAr: (n) => `${n} سم²`,
      formatEn: (n) => `${n} cm²`,
    });
    return {
      promptAr: `مثلثان متشابهان، نسبة أطوال أضلاع المثلث الكبير إلى الصغير تساوي (${k} : 1). إذا كانت مساحة المثلث الصغير ${smallArea} سم²، فما مساحة المثلث الكبير؟`,
      promptEn: `Two triangles are similar with side-length ratio ${k} : 1 (large to small). If the smaller triangle has area ${smallArea} cm², what is the area of the larger triangle?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `مثلثان متشابهان نسبة التشابه ${k} إلى 1 ومساحة الصغير ${smallArea}`,
        preserveLtrCoordinates: true,
        data: { badgeAr: "تشابه المثلثات ونسبة المساحتين", badgeEn: "Similar Triangles Area Ratio", lines: [`Side ratio = ${k} : 1`, `Small Area = ${smallArea} cm²`, `Large Area = ?`] },
      },
      options,
      correctOptionId,
      parameters: { k, smallArea },
      summaryAr: `نسبة المساحتين تساوي مربع نسبة التشابه (${k}² = ${k * k})، إذن مساحة الكبير = ${smallArea} × ${k * k} = ${bigArea} سم².`,
      summaryEn: `Area scales by k² = ${k * k} → ${smallArea} × ${k * k} = ${bigArea} cm².`,
      stepsAr: [`في الأشكال المتشابهة: نسبة المساحتين = (نسبة التشابه)² = ${k}² = ${k * k}.`, `مساحة الكبير = ${smallArea} × ${k * k} = ${bigArea} سم².`],
      stepsEn: [`Area ratio = ${k}² = ${k * k}.`, `Large area = ${smallArea} × ${k * k} = ${bigArea} cm².`],
      hintsAr: ["انتبه! المساحة لا تُضرب في k فقط، بل في k² لأن القاعدة والارتفاع يتضاعفان معاً!", `احسب ${k}² = ${k * k}.`, `اضرب ${smallArea} × ${k * k}.`],
      hintsEn: ["Both base and height scale by k, so area scales by k²!", `Compute ${k}² = ${k * k}.`, `Multiply ${smallArea} × ${k * k}.`],
    };
  },
  solve: (p) => String((p.smallArea as number) * (p.k as number) ** 2),
});

// L4-C5-09: Committee Selection With One Mandatory Member
const L4_C5_09 = makeKangarooTemplate({
  templateId: "L4-C5-09",
  axis: "COM",
  points: 5,
  build(rng) {
    const total = rng.pick([6, 7, 8]);
    const teamSize = rng.pick([3, 4]);
    const ans = comb(total - 1, teamSize - 1);
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [comb(total, teamSize), comb(total - 1, teamSize), ans - 2, ans + 3, total * teamSize],
      minAllowed: 5,
      maxAllowed: 80,
    });
    return {
      promptAr: `نريد اختيار فريق مكوّن من ${teamSize} طلاب من بين ${total} طلاب للمشاركة في الأولمبياد، بشرط أن يكون القائد «زيد» ضمن الفريق بالتأكيد. بكم طريقةً مختلفةً يمكن اختيار الفريق؟`,
      promptEn: `We want to choose a team of ${teamSize} students from ${total} candidates, where captain Zaid MUST be included. In how many different ways can the team be chosen?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `اختيار ${teamSize} من ${total} مع ثبات عضو واحد`,
        preserveLtrCoordinates: true,
        data: { badgeAr: "التوافيق مع شرط ثابت", badgeEn: "Combinations With Fixed Member", lines: [`Choose ${teamSize} of ${total} (Zaid fixed)`, `= C(${total - 1}, ${teamSize - 1}) = ?`] },
      },
      options,
      correctOptionId,
      parameters: { total, teamSize },
      summaryAr: `بعد تثبيت زيد، نختار (${teamSize - 1}) طلاب من بقية الـ (${total - 1}) طلاب ← C(${total - 1}, ${teamSize - 1}) = ${ans}.`,
      summaryEn: `With Zaid fixed, choose ${teamSize - 1} of the remaining ${total - 1}: C(${total - 1}, ${teamSize - 1}) = ${ans}.`,
      stepsAr: [`نضع زيداً في الفريق أولاً؛ فيبقى لنا ${teamSize - 1} مقاعد شاغرة.`, `نختارها من بين ${total - 1} طالباً متبقياً دون اهتمام بالترتيب: C(${total - 1}, ${teamSize - 1}) = ${ans}.`],
      stepsEn: [`Fix Zaid, then choose ${teamSize - 1} from ${total - 1} → ${ans} ways.`],
      hintsAr: ["بما أن زيداً مختارٌ بالتأكيد، استبعده من الحسابين معاً!", `يتبقى عليك اختيار ${teamSize - 1} من بين ${total - 1} طالباً.`, "استخدم التوافيق (الترتيب غير مهم)."],
      hintsEn: ["Place Zaid on the team first.", `Now choose ${teamSize - 1} more from ${total - 1} students.`, "Use combinations since order doesn't matter."],
    };
  },
  solve: (p) => String(comb((p.total as number) - 1, (p.teamSize as number) - 1)),
});

// L4-C5-10: Two-Digit Number Reversal Difference
const L4_C5_10 = makeKangarooTemplate({
  templateId: "L4-C5-10",
  axis: "NUM",
  points: 5,
  build(rng) {
    const a = rng.int(5, 9);
    const b = rng.int(1, a - 2);
    const orig = 10 * a + b;
    const rev = 10 * b + a;
    const diff = orig - rev; // = 9*(a-b)
    const sum = a + b;
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: orig,
      pedagogicalDistractors: [rev, orig - 9, orig + 9, orig + 1, orig - 1],
      minAllowed: 20,
      maxAllowed: 99,
    });
    return {
      promptAr: `عدد مكوّن من منزلتين مجموع رقميه يساوي ${sum}. إذا عكسنا ترتيب رقميه ينقص العدد بمقدار ${diff}. ما العدد الأصلي؟`,
      promptEn: `A 2-digit number has digit sum ${sum}. When its two digits are reversed, the number decreases by ${diff}. What is the original number?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `عدد من منزلتين مجموع رقميه ${sum} والفرق بعد العكس ${diff}`,
        preserveLtrCoordinates: true,
        data: { badgeAr: "عكس أرقام عدد", badgeEn: "Digit Reversal", lines: [`a + b = ${sum}`, `ab − ba = ${diff}`, `ab = ?`] },
      },
      options,
      correctOptionId,
      parameters: { sum, diff },
      summaryAr: `بما أن ab − ba = 9(a − b) = ${diff} نجد a − b = ${a - b}، ومع a + b = ${sum} نحصل على العدد ${orig}.`,
      summaryEn: `9(a − b) = ${diff} → a − b = ${a - b}; with a + b = ${sum}, the number is ${orig}.`,
      stepsAr: [`الفرق ab − ba = 9(a − b) = ${diff} ← إذن a − b = ${a - b}.`, `نحلّ مع a + b = ${sum}: نجد a = ${a} و b = ${b}.`, `العدد الأصلي هو ${orig}.`],
      stepsEn: [`a − b = ${diff} ÷ 9 = ${a - b}.`, `With a + b = ${sum}, a = ${a}, b = ${b} → ${orig}.`],
      hintsAr: ["الفرق بين أي عدد من منزلتين ومعكوسه يساوي دائماً 9 × (الفرق بين رقميه)!", `اقسم ${diff} على 9 لتجد (a − b).`, `لديك الآن (a + b = ${sum}) و (a − b = ${a - b}).`],
      hintsEn: ["ab − ba = 9(a − b)!", `Divide ${diff} by 9 to get a − b.`, `Solve together with a + b = ${sum}.`],
    };
  },
  solve: (p) => {
    const d = (p.diff as number) / 9;
    const s = p.sum as number;
    const a = (s + d) / 2;
    const b = (s - d) / 2;
    return String(10 * a + b);
  },
});

// L4-C5-11: Recursive Sequence (a_{n+1} = 2 a_n - c)
const L4_C5_11 = makeKangarooTemplate({
  templateId: "L4-C5-11",
  axis: "LOG",
  points: 5,
  build(rng) {
    const a1 = rng.pick([3, 4, 5]);
    const c = rng.pick([1, 2]);
    const seq = [a1];
    for (let i = 1; i < 6; i++) seq.push(2 * seq[i - 1] - c);
    const ans = seq[5];
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [ans - 2, ans + 2, seq[4] * 2, ans - c, ans + 4],
      minAllowed: 20,
      maxAllowed: 200,
    });
    return {
      promptAr: `تُعرَّف متتالية بالقاعدة: كل حدّ يساوي (ضعف الحدّ السابق − ${c}). إذا كان الحدّ الأول a₁ = ${a1}، فما قيمة الحدّ السادس a₆؟`,
      promptEn: `A sequence follows the rule a_{n+1} = 2·a_n − ${c}, starting with a₁ = ${a1}. What is the 6th term a₆?`,
      visual: {
        component: "FunctionTable",
        rendererVersion: "1.0.0",
        ariaLabelAr: `جدول متتالية تراجعية حتى الحد السادس`,
        preserveLtrCoordinates: true,
        data: {
          headers: ["n", "1", "2", "3", "4", "5", "6"],
          rows: [["aₙ", String(seq[0]), String(seq[1]), String(seq[2]), "?", "?", "?"]],
          captionAr: `القاعدة: aₙ₊₁ = 2aₙ − ${c}`,
          captionEn: `Rule: a_{n+1} = 2a_n − ${c}`,
        },
      },
      options,
      correctOptionId,
      parameters: { a1, c },
      summaryAr: `نتدرّج بالقاعدة خطوة بخطوة: ${seq.join(" ← ")}، إذن a₆ = ${ans}.`,
      summaryEn: `Stepping forward: ${seq.join(" → ")}, so a₆ = ${ans}.`,
      stepsAr: [`a₄ = 2(${seq[2]}) − ${c} = ${seq[3]}.`, `a₅ = 2(${seq[3]}) − ${c} = ${seq[4]}.`, `a₆ = 2(${seq[4]}) − ${c} = ${ans}.`],
      stepsEn: [`a₄ = ${seq[3]}, a₅ = ${seq[4]}, a₆ = ${ans}.`],
      hintsAr: [`ابدأ من a₃ = ${seq[2]} واضربه في 2 ثم اطرح ${c}.`, "كرّر الخطوة لإيجاد a₄ ثم a₅ ثم a₆.", "تحقّق من كل عملية ضرب وطرح بهدوء."],
      hintsEn: [`From a₃ = ${seq[2]}, double and subtract ${c}.`, "Repeat to get a₄, a₅, and a₆.", "Double-check each arithmetic step."],
    };
  },
  solve: (p) => {
    let v = p.a1 as number;
    for (let i = 1; i < 6; i++) v = 2 * v - (p.c as number);
    return String(v);
  },
});

// L4-C5-12: Maximum Area of a Rectangle for Fixed Perimeter P
const L4_C5_12 = makeKangarooTemplate({
  templateId: "L4-C5-12",
  axis: "MEA",
  points: 5,
  build(rng) {
    const side = rng.pick([6, 8, 9, 10, 12, 14]);
    const perim = 4 * side;
    const maxArea = side * side;
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: maxArea,
      pedagogicalDistractors: [(side - 1) * (side + 1), (side - 2) * (side + 2), maxArea + side, perim, maxArea - 4],
      minAllowed: 20,
      maxAllowed: 250,
      formatAr: (n) => `${n} م²`,
      formatEn: (n) => `${n} m²`,
    });
    return {
      promptAr: `لدى مزارع سياج طوله ${perim} متراً يريد أن يحيط به قطعة أرض مستطيلة. ما أكبر مساحة ممكنة يمكن أن يحصل عليها؟`,
      promptEn: `A farmer has ${perim} m of fencing to enclose a rectangular plot of land. What is the MAXIMUM possible area he can enclose?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `تعظيم مساحة مستطيل محيطه ${perim} متراً`,
        preserveLtrCoordinates: true,
        data: { badgeAr: "تعظيم المساحة لمحيط ثابت", badgeEn: "Maximum Area Optimization", lines: [`Perimeter = 2(L + W) = ${perim} m`, `Max Area = L × W = ?`] },
      },
      options,
      correctOptionId,
      parameters: { perim },
      summaryAr: `تتحقق أكبر مساحة لمستطيل بمحيط ثابت عندما يكون مربعاً (طول ضلعه ${side} م) ← المساحة القصوى = ${maxArea} م².`,
      summaryEn: `Maximum area occurs for a square of side ${side} m → ${maxArea} m².`,
      stepsAr: [`نصف المحيط L + W = ${perim / 2} م.`, `أكبر حاصل ضرب لعددين مجموعهما ثابت يتحقق عند تساويهما: L = W = ${side} م.`, `المساحة القصوى = ${side} × ${side} = ${maxArea} م².`],
      stepsEn: [`L + W = ${perim / 2}; max product occurs at L = W = ${side}.`, `Max area = ${maxArea} m².`],
      hintsAr: ["تتحقق أكبر مساحة للمستطيل عندما تتساوى أضلاعه (أي يصبح مربعاً)!", `اقسم المحيط (${perim}) على 4 لإيجاد طول ضلع المربع.`, "ربّع طول الضلع لتحصل على المساحة القصوى."],
      hintsEn: ["Among all rectangles with the same perimeter, a SQUARE has the largest area!", `Side = ${perim} ÷ 4 = ${side}.`, `Area = ${side}².`],
    };
  },
  solve: (p) => String(((p.perim as number) / 4) ** 2),
});

export const L4_TIER5_GENERATORS: readonly TemplateGeneratorModule[] = [
  L4_C5_01,
  L4_C5_02,
  L4_C5_03,
  L4_C5_04,
  L4_C5_05,
  L4_C5_06,
  L4_C5_07,
  L4_C5_08,
  L4_C5_09,
  L4_C5_10,
  L4_C5_11,
  L4_C5_12,
];
