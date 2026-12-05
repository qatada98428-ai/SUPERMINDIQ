/**
 * SUPER MIND CHALLENGE — Level 6 (Student — Grades 11 & 12 / الثاني والثالث الثانوي)
 * 12 Distinct Hard (5-Point) Kangaroo Student Olympiad Generators (L6-S5-01 .. L6-S5-12)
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

function nCr(n: number, r: number): number {
  if (r < 0 || r > n) return 0;
  let num = 1;
  let den = 1;
  const k = Math.min(r, n - r);
  for (let i = 1; i <= k; i++) {
    num *= n - i + 1;
    den *= i;
  }
  return Math.round(num / den);
}

function derangement(n: number): number {
  if (n === 0) return 1;
  if (n === 1) return 0;
  let d0 = 1;
  let d1 = 0;
  for (let i = 2; i <= n; i++) {
    const next = (i - 1) * (d1 + d0);
    d0 = d1;
    d1 = next;
  }
  return d1;
}

// L6-S5-01: Derangements & Partial Derangements (Letters in Envelopes)
const L6_S5_01 = makeKangarooTemplate({
  templateId: "L6-S5-01",
  axis: "COM",
  points: 5,
  build(rng) {
    const presets = [
      { n: 4, fixed: 0, ans: 9 },
      { n: 5, fixed: 0, ans: 44 },
      { n: 4, fixed: 1, ans: 8 },
      { n: 5, fixed: 1, ans: 45 },
      { n: 5, fixed: 2, ans: 20 },
    ];
    const pr = rng.pick(presets);
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: pr.ans,
      pedagogicalDistractors: [
        pr.ans + 1,
        pr.ans - 1,
        pr.ans + 4,
        pr.ans === 9 ? 12 : pr.ans === 44 ? 40 : pr.ans + 10,
        pr.n === 4 ? 24 : 120,
      ],
      minAllowed: 4,
      maxAllowed: 120,
    });
    const condAr =
      pr.fixed === 0
        ? "ألا تدخل أيُّ رسالةٍ في مظروفها الصحيح"
        : pr.fixed === 1
        ? "أن تدخل رسالةٌ واحدةٌ فقط في مظروفها الصحيح، ولا تدخل أيٌّ من البقية في مظروفها"
        : `أن تدخل رسالتان فقط في مظروفيهما الصحيحين، ولا تدخل أيٌّ من البقية في مظروفها`;
    const condEn =
      pr.fixed === 0
        ? "NO letter is placed in its matching envelope"
        : pr.fixed === 1
        ? "EXACTLY 1 letter is placed in its matching envelope"
        : `EXACTLY ${pr.fixed} letters are placed in their matching envelopes`;
    return {
      promptAr: `لدينا ${pr.n} رسائل مختلفة و${pr.n} مظاريفَ مُعنونة بأسماء أصحابها. بكم طريقةٍ يمكن وضع رسالةٍ واحدةٍ في كل مظروف بحيث ${condAr}؟`,
      promptEn: `There are ${pr.n} distinct letters and ${pr.n} addressed envelopes. In how many ways can we place one letter per envelope so that ${condEn}?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `التراتيب المختلة لـ ${pr.n} رسائل مع ${pr.fixed} ثابتة`,
        preserveLtrCoordinates: true,
        data: {
          badgeAr: "التباديل المختلّة (Derangements)",
          badgeEn: "Derangements",
          lines: [
            `${pr.n} letters → ${pr.n} envelopes`,
            `Fixed = ${pr.fixed}  ⇒  C(${pr.n},${pr.fixed}) · D(${pr.n - pr.fixed}) = ?`,
          ],
        },
      },
      options,
      correctOptionId,
      parameters: { n: pr.n, fixed: pr.fixed },
      summaryAr: `نختار الرسائل الثابتة بـ C(${pr.n}, ${pr.fixed}) = ${nCr(pr.n, pr.fixed)}، ثم نُخلّ ببقية الـ ${pr.n - pr.fixed} رسائل بـ D(${pr.n - pr.fixed}) = ${derangement(pr.n - pr.fixed)} ← المجموع = ${pr.ans}.`,
      summaryEn: `C(${pr.n}, ${pr.fixed}) × D(${pr.n - pr.fixed}) = ${nCr(pr.n, pr.fixed)} × ${derangement(pr.n - pr.fixed)} = ${pr.ans}.`,
      stepsAr: [
        `أعداد التباديل المختلّة الأساسية: D(2) = 1، D(3) = 2، D(4) = 9، D(5) = 44.`,
        `عدد الطرق = C(${pr.n}, ${pr.fixed}) × D(${pr.n - pr.fixed}) = ${nCr(pr.n, pr.fixed)} × ${derangement(pr.n - pr.fixed)} = ${pr.ans}.`,
      ],
      stepsEn: [`C(${pr.n}, ${pr.fixed}) · D(${pr.n - pr.fixed}) = ${pr.ans}.`],
      hintsAr: [
        "التبديل المختلّ D(k) هو عدد طرق ترتيب k عناصر بحيث لا يبقى أيّ عنصر في مكانه!",
        `تذكّر القيم: D(3) = 2، D(4) = 9، D(5) = 44.`,
        `اختر العناصر الثابتة أولاً بـ C(${pr.n}, ${pr.fixed}) ثم اضرب في D(${pr.n - pr.fixed}).`,
      ],
      hintsEn: [
        "Use derangement numbers D(k) where no element stays fixed!",
        "Recall D(3)=2, D(4)=9, D(5)=44.",
        `Compute C(${pr.n}, ${pr.fixed}) × D(${pr.n - pr.fixed}).`,
      ],
    };
  },
  solve: (p) => {
    const n = p.n as number;
    const fixed = p.fixed as number;
    return String(nCr(n, fixed) * derangement(n - fixed));
  },
});

// L6-S5-02: Cauchy-Schwarz Maximum of ax + by Given x² + y² = r²
const L6_S5_02 = makeKangarooTemplate({
  templateId: "L6-S5-02",
  axis: "NUM",
  points: 5,
  build(rng) {
    const triples: [number, number, number][] = [
      [3, 4, 5],
      [5, 12, 13],
      [8, 15, 17],
      [6, 8, 10],
    ];
    const [a, b, c] = rng.pick(triples);
    const r = rng.pick([2, 3, 4, 5]);
    const ans = c * r;
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [(a + b) * r, c * r * r, ans - r, ans + r, Math.max(a, b) * r],
      minAllowed: 8,
      maxAllowed: 140,
    });
    return {
      promptAr: `إذا كان x و y عددين حقيقيين يحققان x² + y² = ${r * r}، فما أكبر قيمة ممكنة للمقدار ${a}x + ${b}y؟`,
      promptEn: `If real numbers x and y satisfy x² + y² = ${r * r}, what is the MAXIMUM possible value of ${a}x + ${b}y?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `متباينة كوشي شوارتز لإيجاد القيمة العظمى`,
        preserveLtrCoordinates: true,
        data: {
          badgeAr: "متباينة كوشي – شوارتز",
          badgeEn: "Cauchy–Schwarz Inequality",
          lines: [`x² + y² = ${r * r}`, `max(${a}x + ${b}y) = ?`],
        },
      },
      options,
      correctOptionId,
      parameters: { a, b, r },
      summaryAr: `بمتباينة كوشي–شوارتز: (${a}x + ${b}y)² ≤ (${a}² + ${b}²)(x² + y²) = ${c * c} × ${r * r} ← القيمة العظمى = ${c} × ${r} = ${ans}.`,
      summaryEn: `By Cauchy–Schwarz, max = √(${a}² + ${b}²) · ${r} = ${c} × ${r} = ${ans}.`,
      stepsAr: [
        `نطبّق متباينة كوشي–شوارتز: (${a}x + ${b}y)² ≤ (${a}² + ${b}²)(x² + y²).`,
        `لدينا ${a}² + ${b}² = ${c * c}، و x² + y² = ${r * r}.`,
        `إذن القيمة العظمى = √(${c * c} × ${r * r}) = ${c} × ${r} = ${ans}.`,
      ],
      stepsEn: [`(${a}x + ${b}y)² ≤ ${c * c} · ${r * r} → max = ${ans}.`],
      hintsAr: [
        "استخدم متباينة كوشي–شوارتز: (ax + by)² ≤ (a² + b²)(x² + y²)!",
        `لاحظ أن √(${a}² + ${b}²) = ${c} (ثلاثية فيثاغورس!).`,
        `اضرب ${c} في √${r * r} = ${r}.`,
      ],
      hintsEn: [
        "Apply Cauchy–Schwarz: (ax + by)² ≤ (a² + b²)(x² + y²).",
        `Note √(${a}² + ${b}²) = ${c}.`,
        `Multiply ${c} × ${r}.`,
      ],
    };
  },
  solve: (p) =>
    String(Math.round(Math.hypot(p.a as number, p.b as number)) * (p.r as number)),
});

// L6-S5-03: Sum of Real Roots of Exponential Quadratic b^(2x) - s·b^x + b^k = 0
const L6_S5_03 = makeKangarooTemplate({
  templateId: "L6-S5-03",
  axis: "NUM",
  points: 5,
  build(rng) {
    const presets = [
      { b: 2, k: 4, s: 10 }, // p=16, Δ=36>0
      { b: 2, k: 5, s: 15 }, // p=32, Δ=97>0
      { b: 2, k: 6, s: 20 }, // p=64, Δ=144>0
      { b: 3, k: 3, s: 12 }, // p=27, Δ=36>0
      { b: 3, k: 4, s: 20 }, // p=81, Δ=76>0
      { b: 5, k: 2, s: 12 }, // p=25, Δ=44>0
    ];
    const pr = rng.pick(presets);
    const pVal = pr.b ** pr.k;
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: pr.k,
      pedagogicalDistractors: [pr.s, pr.k - 1, pr.k + 1, pr.k + 2, pVal],
      minAllowed: 1,
      maxAllowed: 30,
    });
    return {
      promptAr: `للمعادلة الأسّية ${pr.b}^(2x) − ${pr.s}·${pr.b}^x + ${pVal} = 0 جذران حقيقيان x₁ و x₂. ما مجموع الجذرين x₁ + x₂؟`,
      promptEn: `The exponential equation ${pr.b}^(2x) − ${pr.s}·${pr.b}^x + ${pVal} = 0 has two real roots x₁ and x₂. What is the sum x₁ + x₂?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `مجموع جذري معادلة أسية تربيعية`,
        preserveLtrCoordinates: true,
        data: {
          badgeAr: "المعادلات الأسّية وصيغ فييتا",
          badgeEn: "Exponential Quadratic & Vieta",
          lines: [`${pr.b}^(2x) − ${pr.s}·${pr.b}^x + ${pVal} = 0`, `x₁ + x₂ = ?`],
        },
      },
      options,
      correctOptionId,
      parameters: pr,
      summaryAr: `بوضع u = ${pr.b}^x نجد حاصل ضرب الجذرين u₁·u₂ = ${pVal} = ${pr.b}^${pr.k} ← إذن ${pr.b}^(x₁+x₂) = ${pr.b}^${pr.k} ومنه x₁ + x₂ = ${pr.k}.`,
      summaryEn: `With u = ${pr.b}^x, u₁u₂ = ${pVal} = ${pr.b}^${pr.k} → x₁ + x₂ = ${pr.k}.`,
      stepsAr: [
        `نعوّض u = ${pr.b}^x فتصبح المعادلة: u² − ${pr.s}u + ${pVal} = 0.`,
        `بحسب فييتا: حاصل ضرب الجذرين u₁ · u₂ = ${pVal} (وكلاهما موجب لأن المجموع موجب والجداء موجب والمميز موجب).`,
        `بما أن u₁·u₂ = ${pr.b}^(x₁+x₂) = ${pr.b}^${pr.k}، فإن x₁ + x₂ = ${pr.k}.`,
      ],
      stepsEn: [`${pr.b}^(x₁ + x₂) = u₁ · u₂ = ${pVal} = ${pr.b}^${pr.k} → x₁ + x₂ = ${pr.k}.`],
      hintsAr: [
        `ضع u = ${pr.b}^x لتحويلها إلى معادلة تربيعية في u!`,
        `لاحظ أن ${pr.b}^(x₁ + x₂) = ${pr.b}^x₁ × ${pr.b}^x₂ = u₁ · u₂!`,
        `أوجد جداء الجذرين u₁ · u₂ واكتبه كقوة للعدد ${pr.b}.`,
      ],
      hintsEn: [
        `Substitute u = ${pr.b}^x.`,
        `Notice ${pr.b}^(x₁+x₂) = u₁·u₂ = ${pVal}!`,
        `Write ${pVal} as a power of ${pr.b}.`,
      ],
    };
  },
  solve: (p) => String(p.k),
});

// L6-S5-04: Catalan Numbers (Valid Parentheses / Monotonic Lattice Paths)
const L6_S5_04 = makeKangarooTemplate({
  templateId: "L6-S5-04",
  axis: "COM",
  points: 5,
  build(rng) {
    const n = rng.pick([3, 4, 5]);
    const ans = Math.round(nCr(2 * n, n) / (n + 1));
    const isParen = rng.bool();
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [nCr(2 * n, n), 1 << n, ans - 2, ans + 2, ans + 4],
      minAllowed: 3,
      maxAllowed: 90,
    });
    return {
      promptAr: isParen
        ? `بكم طريقةٍ صحيحةٍ يمكن ترتيب ${n} أزواجٍ من الأقواس المتوازنة "(" و ")" بحيث لا يسبق أيُّ قوس إغلاق قوسَ الفتح المقابل له؟`
        : `كم مساراً متزايداً (خطوات للأعلى ولليمين فقط) يصل من (0, 0) إلى (${n}, ${n}) على الشبكة دون أن يرتفع أبداً فوق القطر y = x؟`,
      promptEn: isParen
        ? `In how many valid ways can ${n} pairs of parentheses "(" and ")" be balanced so that at no point do closing parentheses outnumber opening ones?`
        : `How many monotonic grid paths go from (0, 0) to (${n}, ${n}) using only Right and Up steps without ever rising above the diagonal y = x?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `أعداد كاتالان لـ n تساوي ${n}`,
        preserveLtrCoordinates: true,
        data: {
          badgeAr: "أعداد كاتالان (Catalan Numbers)",
          badgeEn: "Catalan Numbers",
          lines: [
            isParen ? `${n} balanced pairs of ( )` : `(0,0) → (${n},${n}) staying y ≤ x`,
            `C_${n} = C(${2 * n}, ${n}) / (${n} + 1) = ?`,
          ],
        },
      },
      options,
      correctOptionId,
      parameters: { n },
      summaryAr: `هذا هو عدد كاتالان رقم ${n}: C_${n} = C(${2 * n}, ${n}) ÷ (${n} + 1) = ${nCr(2 * n, n)} ÷ ${n + 1} = ${ans}.`,
      summaryEn: `Catalan number C_${n} = C(${2 * n}, ${n}) / ${n + 1} = ${ans}.`,
      stepsAr: [
        `نحسب التوافيق: C(${2 * n}, ${n}) = ${nCr(2 * n, n)}.`,
        `نقسم على (${n} + 1) = ${n + 1}: إذن C_${n} = ${ans}.`,
      ],
      stepsEn: [`C_${n} = ${nCr(2 * n, n)} / ${n + 1} = ${ans}.`],
      hintsAr: [
        "هذه المسألة الكلاسيكية تُعطى مباشرةً بأعداد كاتالان: C_n = C(2n, n) ÷ (n + 1)!",
        `احسب C(${2 * n}, ${n}) أولاً.`,
        `اقسم الناتج على ${n + 1}.`,
      ],
      hintsEn: [
        "Use the Catalan formula C_n = C(2n, n) / (n + 1)!",
        `Compute C(${2 * n}, ${n}) first.`,
        `Divide by ${n + 1}.`,
      ],
    };
  },
  solve: (p) => {
    const n = p.n as number;
    return String(Math.round(nCr(2 * n, n) / (n + 1)));
  },
});

// L6-S5-05: Cubic Vieta Reciprocal Root Sum (1/r₁ + 1/r₂ + 1/r₃ = b/c)
const L6_S5_05 = makeKangarooTemplate({
  templateId: "L6-S5-05",
  axis: "NUM",
  points: 5,
  build(rng) {
    const presets = [
      { r1: 1, r2: 2, r3: 3, a: 6, b: 11, c: 6, ans: "11/6" },
      { r1: 1, r2: 2, r3: 4, a: 7, b: 14, c: 8, ans: "7/4" },
      { r1: 1, r2: 3, r3: 6, a: 10, b: 27, c: 18, ans: "3/2" },
      { r1: 1, r2: 2, r3: 6, a: 9, b: 20, c: 12, ans: "5/3" },
      { r1: 2, r2: 3, r3: 4, a: 9, b: 26, c: 24, ans: "13/12" },
    ];
    const pr = rng.pick(presets);
    const dists = ["11/6", "7/4", "3/2", "5/3", "13/12", `${pr.a}/${pr.c}`, "2/3"].filter(
      (s) => s !== pr.ans
    );
    const { options, correctOptionId } = buildFiveChoiceOptions({
      rng,
      correct: { canonicalValue: pr.ans, labelAr: pr.ans, labelEn: pr.ans },
      distractors: dists.map((s) => ({ canonicalValue: s, labelAr: s, labelEn: s })),
    });
    return {
      promptAr: `إذا كانت r₁ و r₂ و r₃ هي الجذور الثلاثة للمعادلة التكعيبية:\nx³ − ${pr.a}x² + ${pr.b}x − ${pr.c} = 0،\nفما قيمة (1/r₁) + (1/r₂) + (1/r₃) في أبسط صورة؟`,
      promptEn: `If r₁, r₂, r₃ are the three roots of x³ − ${pr.a}x² + ${pr.b}x − ${pr.c} = 0, what is (1/r₁) + (1/r₂) + (1/r₃) in lowest terms?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: "صيغ فييتا لمجموع مقلوبات جذور معادلة تكعيبية",
        preserveLtrCoordinates: true,
        data: {
          badgeAr: "صيغ فييتا للتكعيبيات",
          badgeEn: "Cubic Vieta Formulas",
          lines: [
            `x³ − ${pr.a}x² + ${pr.b}x − ${pr.c} = 0`,
            `1/r₁ + 1/r₂ + 1/r₃ = ?`,
          ],
        },
      },
      options,
      correctOptionId,
      parameters: { b: pr.b, c: pr.c },
      summaryAr: `بتوحيد المقامات: (r₁r₂ + r₂r₃ + r₃r₁) ÷ (r₁r₂r₃) = ${pr.b}/${pr.c} = ${pr.ans}.`,
      summaryEn: `(r₁r₂ + r₂r₃ + r₃r₁) / (r₁r₂r₃) = ${pr.b}/${pr.c} = ${pr.ans}.`,
      stepsAr: [
        `نوحّد المقامات: 1/r₁ + 1/r₂ + 1/r₃ = (r₁r₂ + r₂r₃ + r₃r₁) / (r₁r₂r₃).`,
        `بصيغ فييتا: مجموع جداءات الجذور مثنى مثنى = ${pr.b}، وجداء الجذور الثلاثة = ${pr.c}.`,
        `إذن القيمة = ${pr.b}/${pr.c} = ${pr.ans}.`,
      ],
      stepsEn: [`Vieta gives ${pr.b} / ${pr.c} = ${pr.ans}.`],
      hintsAr: [
        "وحّد المقامات أولاً: (r₁r₂ + r₂r₃ + r₃r₁) / (r₁r₂r₃)!",
        `من صيغ فييتا للمعادلة x³ − ax² + bx − c = 0، البسط يساوي b والمقام يساوي c.`,
        `بسّط الكسر ${pr.b}/${pr.c} لأبسط صورة.`,
      ],
      hintsEn: [
        "Combine fractions over common denominator r₁r₂r₃!",
        "By Vieta, numerator is b and denominator is c.",
        `Reduce ${pr.b}/${pr.c}.`,
      ],
    };
  },
  solve: (p) => {
    const b = p.b as number;
    const c = p.c as number;
    const g = gcd(b, c);
    return `${b / g}/${c / g}`;
  },
});

// L6-S5-06: Probability All k Fair Dice Show Distinct Faces (or At Least Two Match)
const L6_S5_06 = makeKangarooTemplate({
  templateId: "L6-S5-06",
  axis: "COM",
  points: 5,
  build(rng) {
    const presets = [
      { k: 3, wantDistinct: true, ans: "5/9" },
      { k: 3, wantDistinct: false, ans: "4/9" },
      { k: 4, wantDistinct: true, ans: "5/18" },
      { k: 4, wantDistinct: false, ans: "13/18" },
      { k: 2, wantDistinct: true, ans: "5/6" },
    ];
    const pr = rng.pick(presets);
    const dists = ["5/9", "4/9", "5/18", "13/18", "5/6", "1/6", "1/2", "2/3"].filter(
      (s) => s !== pr.ans
    );
    const { options, correctOptionId } = buildFiveChoiceOptions({
      rng,
      correct: { canonicalValue: pr.ans, labelAr: pr.ans, labelEn: pr.ans },
      distractors: dists.map((s) => ({ canonicalValue: s, labelAr: s, labelEn: s })),
    });
    const diceWordAr = pr.k === 2 ? "حجري نرد عادلين" : `${pr.k} أحجار نرد عادلة`;
    return {
      promptAr: pr.wantDistinct
        ? `عند رمي ${diceWordAr} معاً، ما احتمال أن تظهر عليها جميعاً أرقامٌ مختلفةٌ مثنى مثنى (في أبسط صورة)؟`
        : `عند رمي ${diceWordAr} معاً، ما احتمال أن يظهر الرقم نفسه على حجرين على الأقل (في أبسط صورة)؟`,
      promptEn: pr.wantDistinct
        ? `When rolling ${pr.k} fair 6-sided dice simultaneously, what is the probability that ALL ${pr.k} faces are distinct (in lowest terms)?`
        : `When rolling ${pr.k} fair 6-sided dice simultaneously, what is the probability that AT LEAST TWO dice show the same face (in lowest terms)?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `احتمال رمي ${pr.k} أحجار نرد`,
        preserveLtrCoordinates: true,
        data: {
          badgeAr: "الاحتمالات التوافقية",
          badgeEn: "Combinatorial Probability",
          lines: [
            `${pr.k} fair dice (faces 1..6)`,
            pr.wantDistinct ? `P(all ${pr.k} distinct) = ?` : `P(at least one match) = ?`,
          ],
        },
      },
      options,
      correctOptionId,
      parameters: { k: pr.k, wantDistinct: pr.wantDistinct },
      summaryAr: pr.wantDistinct
        ? `احتمال اختلاف الأوجه = P(6, ${pr.k}) ÷ 6^${pr.k} = ${pr.ans}.`
        : `نستخدم الحدث المتمّم: 1 − P(كلها مختلفة) = ${pr.ans}.`,
      summaryEn: pr.wantDistinct
        ? `P(all distinct) = P(6,${pr.k}) / 6^${pr.k} = ${pr.ans}.`
        : `1 − P(all distinct) = ${pr.ans}.`,
      stepsAr: [
        `عدد النتائج التي تكون فيها جميع الأوجه مختلفة = 6 × 5${pr.k >= 3 ? " × 4" : ""}${pr.k >= 4 ? " × 3" : ""}.`,
        `إجمالي النتائج الممكنة = 6^${pr.k} = ${6 ** pr.k}.`,
        pr.wantDistinct
          ? `الاحتمال المطلوب بعد التبسيط = ${pr.ans}.`
          : `الاحتمال المتمّم = 1 − احتمال الاختلاف = ${pr.ans}.`,
      ],
      stepsEn: [`Simplify fraction → ${pr.ans}.`],
      hintsAr: [
        "احسب أولاً احتمال أن تكون جميع الأوجه مختلفةً: (6/6) × (5/6) × (4/6) ...",
        pr.wantDistinct ? "بسّط حاصل الضرب لأبسط صورة." : "اطرح احتمال الاختلاف التام من 1 (الحدث المتمّم)!",
        "تأكّد من اختصار البسط والمقام.",
      ],
      hintsEn: [
        "First compute P(all distinct) = (6/6)·(5/6)·...",
        pr.wantDistinct ? "Reduce to lowest terms." : "Subtract from 1 using the complement!",
        "Check your reduction.",
      ],
    };
  },
  solve: (p) => {
    const k = p.k as number;
    let num = 1;
    for (let i = 0; i < k; i++) num *= 6 - i;
    const den = 6 ** k;
    const finalNum = p.wantDistinct ? num : den - num;
    const g = gcd(finalNum, den);
    return `${finalNum / g}/${den / g}`;
  },
});

// L6-S5-07: Ptolemy's Theorem on Constructible Cyclic Quadrilaterals
const L6_S5_07 = makeKangarooTemplate({
  templateId: "L6-S5-07",
  axis: "SPA",
  points: 5,
  build(rng) {
    // Every preset is a 100% geometrically realizable cyclic quadrilateral (two right triangles on diameter AC or isosceles trapezoid)
    const quads = [
      { ab: 7, bc: 24, cd: 20, ad: 15, ac: 25, bd: 20 },
      { ab: 25, bc: 60, cd: 52, ad: 39, ac: 65, bd: 56 },
      { ab: 16, bc: 63, cd: 60, ad: 25, ac: 65, bd: 39 },
      { ab: 33, bc: 56, cd: 52, ad: 39, ac: 65, bd: 60 },
      { ab: 10, bc: 9, cd: 10, ad: 21, ac: 17, bd: 17 },
    ];
    const pr = rng.pick(quads);
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: pr.bd,
      pedagogicalDistractors: [pr.ac, pr.bd - 2, pr.bd + 2, pr.bd + 4, pr.bd - 4],
      minAllowed: 10,
      maxAllowed: 80,
      formatAr: (n) => `${n} سم`,
      formatEn: (n) => `${n} cm`,
    });
    return {
      promptAr: `الشكل الرباعي ABCD رباعيٌّ دائري (تمرّ برؤوسه دائرة واحدة)، أطوال أضلاعه المتتالية: AB = ${pr.ab} سم، BC = ${pr.bc} سم، CD = ${pr.cd} سم، AD = ${pr.ad} سم، وطول قطره AC = ${pr.ac} سم. ما طول قطره الآخر BD؟`,
      promptEn: `ABCD is a cyclic quadrilateral with consecutive side lengths AB = ${pr.ab} cm, BC = ${pr.bc} cm, CD = ${pr.cd} cm, AD = ${pr.ad} cm, and diagonal AC = ${pr.ac} cm. Find diagonal BD.`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `رباعي دائري لتطبيق مبرهنة بطليموس`,
        preserveLtrCoordinates: true,
        data: {
          badgeAr: "مبرهنة بطليموس للرباعي الدائري",
          badgeEn: "Ptolemy's Theorem",
          lines: [
            `AB=${pr.ab}, BC=${pr.bc}, CD=${pr.cd}, AD=${pr.ad}`,
            `AC = ${pr.ac}  ⇒  AC·BD = AB·CD + BC·AD`,
          ],
        },
      },
      options,
      correctOptionId,
      parameters: pr,
      summaryAr: `بمبرهنة بطليموس: ${pr.ac} × BD = (${pr.ab} × ${pr.cd}) + (${pr.bc} × ${pr.ad}) = ${pr.ab * pr.cd + pr.bc * pr.ad} ← إذن BD = ${pr.bd} سم.`,
      summaryEn: `BD = (${pr.ab}·${pr.cd} + ${pr.bc}·${pr.ad}) / ${pr.ac} = ${pr.bd} cm.`,
      stepsAr: [
        `في أيّ رباعي دائري: جداء القطرين = مجموع جداءَي كل ضلعين متقابلين.`,
        `نحسب الطرف الأيمن: (${pr.ab} × ${pr.cd}) + (${pr.bc} × ${pr.ad}) = ${pr.ab * pr.cd} + ${pr.bc * pr.ad} = ${pr.ab * pr.cd + pr.bc * pr.ad}.`,
        `نقسم على AC = ${pr.ac}: إذن BD = ${pr.bd} سم.`,
      ],
      stepsEn: [`BD = (${pr.ab * pr.cd} + ${pr.bc * pr.ad}) / ${pr.ac} = ${pr.bd} cm.`],
      hintsAr: [
        "استخدم مبرهنة بطليموس للرباعي الدائري: AC · BD = AB · CD + BC · AD!",
        `اضرب الأضلاع المتقابلة: (${pr.ab} × ${pr.cd}) و (${pr.bc} × ${pr.ad}) ثم اجمعهما.`,
        `اقسم المجموع على ${pr.ac}.`,
      ],
      hintsEn: [
        "Ptolemy's Theorem: AC·BD = AB·CD + BC·AD.",
        `Compute ${pr.ab}·${pr.cd} + ${pr.bc}·${pr.ad}.`,
        `Divide by ${pr.ac}.`,
      ],
    };
  },
  solve: (p) =>
    String(
      ((p.ab as number) * (p.cd as number) + (p.bc as number) * (p.ad as number)) /
        (p.ac as number)
    ),
});

// L6-S5-08: Sum of All Positive Divisors σ(n)
const L6_S5_08 = makeKangarooTemplate({
  templateId: "L6-S5-08",
  axis: "NUM",
  points: 5,
  build(rng) {
    const n = rng.pick([12, 18, 20, 24, 28, 30, 36, 40, 48]);
    let sigma = 0;
    const divs: number[] = [];
    for (let d = 1; d <= n; d++) {
      if (n % d === 0) {
        sigma += d;
        divs.push(d);
      }
    }
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: sigma,
      pedagogicalDistractors: [sigma - n, sigma - 1, sigma + 2, sigma - 2, sigma + 4],
      minAllowed: 15,
      maxAllowed: 160,
    });
    return {
      promptAr: `ما مجموع جميع القواسم الموجبة للعدد ${n} (بما في ذلك العدد 1 والعدد ${n} نفسه)؟`,
      promptEn: `What is the sum σ(${n}) of ALL positive divisors of ${n} (including 1 and ${n})?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `مجموع قواسم العدد ${n}`,
        preserveLtrCoordinates: true,
        data: {
          badgeAr: "دالة مجموع القواسم σ(n)",
          badgeEn: "Sum of Divisors Function",
          lines: [`n = ${n}`, `σ(${n}) = Σ d  (d | ${n}) = ?`],
        },
      },
      options,
      correctOptionId,
      parameters: { n },
      summaryAr: `قواسم العدد ${n} هي (${divs.join("، ")})، ومجموعها σ(${n}) = ${sigma}.`,
      summaryEn: `Divisors of ${n} are {${divs.join(", ")}}, summing to ${sigma}.`,
      stepsAr: [
        `نسرد جميع قواسم ${n} (أو نستخدم صيغة التحليل الأولي): ${divs.join(" + ")}.`,
        `المجموع الكلي = ${sigma}.`,
      ],
      stepsEn: [`Sum = ${divs.join(" + ")} = ${sigma}.`],
      hintsAr: [
        `حلّل العدد ${n} إلى عوامله الأولية p^a · q^b، فتكون σ(n) = (1+p+...+p^a)(1+q+...+q^b)!`,
        "أو اكتب قواسم العدد في أزواج (d و n/d) حتى لا تنسى أيّ قاسم!",
        `تأكّد من تضمين العدد 1 والعدد ${n} في المجموع.`,
      ],
      hintsEn: [
        `Prime factorize ${n} and multiply geometric sums of prime powers!`,
        "Or pair divisors (d, n/d) so none are missed.",
        `Remember to include both 1 and ${n}.`,
      ],
    };
  },
  solve: (p) => {
    const n = p.n as number;
    let s = 0;
    for (let d = 1; d <= n; d++) if (n % d === 0) s += d;
    return String(s);
  },
});

// L6-S5-09: Period-6 Recurrence a_{n+2} = a_{n+1} - a_n
const L6_S5_09 = makeKangarooTemplate({
  templateId: "L6-S5-09",
  axis: "LOG",
  points: 5,
  build(rng) {
    const a1 = rng.int(2, 7);
    const a2 = rng.int(a1 + 2, a1 + 9);
    const targetN = rng.pick([100, 123, 2024, 2025, 2026]);
    const cycle = [a1, a2, a2 - a1, -a1, -a2, a1 - a2];
    const ans = cycle[(targetN - 1) % 6];
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: cycle.filter((v) => v !== ans),
      minAllowed: -20,
      maxAllowed: 20,
    });
    return {
      promptAr: `في متتالية أعدادٍ تبدأ بالحدّين a₁ = ${a1} و a₂ = ${a2}، يُعطى كل حدّ تالٍ بالقاعدة aₙ₊₂ = aₙ₊₁ − aₙ. ما قيمة الحدّ رقم ${targetN} (أي a_${targetN})؟`,
      promptEn: `A sequence starts with a₁ = ${a1}, a₂ = ${a2} and satisfies aₙ₊₂ = aₙ₊₁ − aₙ for all n ≥ 1. What is the value of a_${targetN}?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `متتالية دورية طول دورتها 6 لإيجاد الحد ${targetN}`,
        preserveLtrCoordinates: true,
        data: {
          badgeAr: "المتتاليات الدورية (الدورة 6)",
          badgeEn: "Periodic Recurrence",
          lines: [
            `a₁ = ${a1}, a₂ = ${a2}, aₙ₊₂ = aₙ₊₁ − aₙ`,
            `a_${targetN} = ?`,
          ],
        },
      },
      options,
      correctOptionId,
      parameters: { a1, a2, targetN },
      summaryAr: `تتكرر المتتالية كل 6 حدود: (${cycle.join("، ")})، وبما أن ${targetN} ≡ ${((targetN - 1) % 6) + 1} (mod 6)، فإن a_${targetN} = ${ans}.`,
      summaryEn: `Period 6 cycle (${cycle.join(", ")}) → index ${((targetN - 1) % 6) + 1} gives ${ans}.`,
      stepsAr: [
        `نحسب أول 7 حدود: a₁=${cycle[0]}, a₂=${cycle[1]}, a₃=${cycle[2]}, a₄=${cycle[3]}, a₅=${cycle[4]}, a₆=${cycle[5]}, a₇=${cycle[0]} (تتكرر كل 6 حدود!).`,
        `نجد موقع ${targetN} داخل الدورة السداسية: الترتيب هو ${((targetN - 1) % 6) + 1}.`,
        `إذن a_${targetN} = ${ans}.`,
      ],
      stepsEn: [`Period = 6 → a_${targetN} = a_${((targetN - 1) % 6) + 1} = ${ans}.`],
      hintsAr: [
        "احسب أول 8 حدود من المتتالية — ستكتشف مفاجأةً دوريةً رائعة!",
        "تتكرر المتتالية تماماً كل 6 حدود!",
        `أوجد باقي قسمة ${targetN} على 6 لتحديد الحدّ المقابل داخل الدورة.`,
      ],
      hintsEn: [
        "Compute the first 8 terms — notice the cycle!",
        "The sequence repeats every 6 terms.",
        `Find ${targetN} mod 6 (using 6 when remainder is 0).`,
      ],
    };
  },
  solve: (p) => {
    let x = p.a1 as number;
    let y = p.a2 as number;
    const n = p.targetN as number;
    if (n === 1) return String(x);
    if (n === 2) return String(y);
    for (let i = 3; i <= n; i++) {
      const next = y - x;
      x = y;
      y = next;
    }
    return String(y);
  },
});

// L6-S5-10: Powers of Complex Number (1 + i)^(4m) = (-4)^m
const L6_S5_10 = makeKangarooTemplate({
  templateId: "L6-S5-10",
  axis: "NUM",
  points: 5,
  build(rng) {
    const m = rng.pick([1, 2, 3, 4]);
    const exp = 4 * m;
    const ans = (-4) ** m;
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [-ans, 2 ** exp, -(2 ** (2 * m - 1)), 2 ** (2 * m + 1), ans / 2],
      minAllowed: -300,
      maxAllowed: 600,
    });
    return {
      promptAr: `حيث i = √(−1) هي الوحدة التخيلية، ما القيمة الحقيقية الدقيقة للعدد المركّب (1 + i)^${exp}؟`,
      promptEn: `Where i = √(−1) is the imaginary unit, what is the exact real value of (1 + i)^${exp}?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `قوة العدد المركب واحد زائد آي أس ${exp}`,
        preserveLtrCoordinates: true,
        data: {
          badgeAr: "قوى الأعداد المركّبة (دي موافر)",
          badgeEn: "Complex Powers",
          lines: [`i² = −1`, `(1 + i)^${exp} = ?`],
        },
      },
      options,
      correctOptionId,
      parameters: { m },
      summaryAr: `بما أن (1 + i)² = 2i، فإن (1 + i)⁴ = (2i)² = −4، ومنه (1 + i)^${exp} = (−4)^${m} = ${ans}.`,
      summaryEn: `(1 + i)² = 2i → (1 + i)⁴ = −4 → (−4)^${m} = ${ans}.`,
      stepsAr: [
        `نحسب المربع أولاً: (1 + i)² = 1 + 2i + i² = 2i.`,
        `نربّع مرةً أخرى: (1 + i)⁴ = (2i)² = 4i² = −4.`,
        `نرفع للقوة ${m}: (1 + i)^${exp} = (−4)^${m} = ${ans}.`,
      ],
      stepsEn: [`(1 + i)^${exp} = ((1 + i)⁴)^${m} = (−4)^${m} = ${ans}.`],
      hintsAr: [
        "احسب (1 + i)² أولاً — الجزء الحقيقي يتلاشى ويبقى 2i فقط!",
        "إذن (1 + i)⁴ = (2i)² = −4!",
        `احسب (−4)^${m} مع الانتباه للإشارة!`,
      ],
      hintsEn: [
        "First compute (1 + i)² = 2i!",
        "Therefore (1 + i)⁴ = −4.",
        `Raise (−4) to the power ${m} carefully!`,
      ],
    };
  },
  solve: (p) => String((-4) ** (p.m as number)),
});

// L6-S5-11: Shortest Ant Path on a 3D Rectangular Box Surface (Unfolded Net)
const L6_S5_11 = makeKangarooTemplate({
  templateId: "L6-S5-11",
  axis: "SPA",
  points: 5,
  build(rng) {
    // L >= W >= H guaranteed so shortest surface path = sqrt(L^2 + (W+H)^2) = d
    const boxes = [
      { l: 4, w: 2, h: 1, d: 5 },
      { l: 8, w: 4, h: 2, d: 10 },
      { l: 12, w: 3, h: 2, d: 13 },
      { l: 15, w: 5, h: 3, d: 17 },
      { l: 12, w: 5, h: 4, d: 15 },
      { l: 24, w: 4, h: 3, d: 25 },
    ];
    const pr = rng.pick(boxes);
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: pr.d,
      pedagogicalDistractors: [pr.l + pr.w + pr.h, pr.d + 1, pr.d - 1, pr.d + 2, pr.l + pr.w],
      minAllowed: 4,
      maxAllowed: 40,
      formatAr: (n) => `${n} سم`,
      formatEn: (n) => `${n} cm`,
    });
    return {
      promptAr: `صندوق متوازي مستطيلات أبعاده ${pr.l} سم × ${pr.w} سم × ${pr.h} سم. تريد نملةٌ السير على السطح الخارجي للصندوق من أحد رؤوسه إلى الرأس المقابل له قطرياً تماماً. ما أقصر مسافة ممكنة تسيرها النملة؟`,
      promptEn: `A rectangular box has dimensions ${pr.l} cm × ${pr.w} cm × ${pr.h} cm. An ant crawls along the OUTER surface from one corner to the diametrically opposite corner. What is the shortest possible path length?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `أقصر مسار لنملة على سطح متوازي مستطيلات أبعاده ${pr.l} و ${pr.w} و ${pr.h}`,
        preserveLtrCoordinates: true,
        data: {
          badgeAr: "الهندسة الفراغية وفرد المجسمات",
          badgeEn: "3D Unfolding Shortest Path",
          lines: [
            `Box: ${pr.l} × ${pr.w} × ${pr.h} cm`,
            `Shortest surface path = ?`,
          ],
        },
      },
      options,
      correctOptionId,
      parameters: pr,
      summaryAr: `بفرد وجهين متجاورين بحيث يُجمع البعدان الأصغران (${pr.w} + ${pr.h} = ${pr.w + pr.h})، يكون أقصر مسار = √(${pr.l}² + ${pr.w + pr.h}²) = ${pr.d} سم.`,
      summaryEn: `Unfolding combines the two smaller sides (${pr.w} + ${pr.h}): √(${pr.l}² + ${pr.w + pr.h}²) = ${pr.d} cm.`,
      stepsAr: [
        `نفرد الصندوق إلى مستوى ثنائي الأبعاد؛ لأقصر وتر نجمع البعدين الأصغرين: ${pr.w} + ${pr.h} = ${pr.w + pr.h}.`,
        `بتطبيق فيثاغورس: d = √(${pr.l}² + ${pr.w + pr.h}²) = √(${pr.l * pr.l + (pr.w + pr.h) ** 2}) = ${pr.d} سم.`,
      ],
      stepsEn: [`√(${pr.l}² + (${pr.w} + ${pr.h})²) = ${pr.d} cm.`],
      hintsAr: [
        "افرد الصندوق إلى مستطيل مسطّح حتى يتحوّل المسار إلى خطٍّ مستقيم!",
        `للحصول على أقصر مسافة ممكنة، اجمع البعدين الأصغرين (${pr.w} + ${pr.h}) واجعل البعد الأكبر (${pr.l}) ضلعاً قائماً آخر!`,
        `طبّق نظرية فيثاغورس على الضلعين ${pr.l} و ${pr.w + pr.h}.`,
      ],
      hintsEn: [
        "Unfold two faces of the box into a flat rectangle!",
        `Combine the two smaller dimensions (${pr.w} + ${pr.h}) as one leg, and ${pr.l} as the other!`,
        "Apply Pythagoras!",
      ],
    };
  },
  solve: (p) => {
    const l = p.l as number;
    const w = p.w as number;
    const h = p.h as number;
    const d1 = Math.hypot(l, w + h);
    const d2 = Math.hypot(w, l + h);
    const d3 = Math.hypot(h, l + w);
    return String(Math.round(Math.min(d1, d2, d3)));
  },
});

// L6-S5-12: Multiplicative Cauchy Functional Equation f(x + y) = f(x) · f(y)
const L6_S5_12 = makeKangarooTemplate({
  templateId: "L6-S5-12",
  axis: "LOG",
  points: 5,
  build(rng) {
    const presets = [
      { a: 2, k: 3 }, // 2^3 + 1 = 9
      { a: 2, k: 4 }, // 17
      { a: 2, k: 5 }, // 33
      { a: 2, k: 6 }, // 65
      { a: 3, k: 2 }, // 10
      { a: 3, k: 3 }, // 28
      { a: 3, k: 4 }, // 82
    ];
    const pr = rng.pick(presets);
    const ans = pr.a ** pr.k + 1;
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [pr.a ** pr.k, pr.a * pr.k + 1, ans - 2, ans + 2, pr.a ** pr.k + pr.a],
      minAllowed: 5,
      maxAllowed: 110,
    });
    return {
      promptAr: `دالةٌ حقيقيةٌ f تحقق لكل عددين حقيقيين x و y الشرط f(x + y) = f(x) · f(y)، ويُعطى أن f(1) = ${pr.a}. ما قيمة f(${pr.k}) + f(0)؟`,
      promptEn: `A real function f satisfies f(x + y) = f(x) · f(y) for all real x, y, and f(1) = ${pr.a}. Find the value of f(${pr.k}) + f(0).`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `معادلة دالية f(x+y) = f(x)·f(y)`,
        preserveLtrCoordinates: true,
        data: {
          badgeAr: "المعادلات الدالية (Functional Equations)",
          badgeEn: "Functional Equation",
          lines: [
            `f(x + y) = f(x) · f(y)  ,  f(1) = ${pr.a}`,
            `f(${pr.k}) + f(0) = ?`,
          ],
        },
      },
      options,
      correctOptionId,
      parameters: pr,
      summaryAr: `من f(1) = f(1)·f(0) ينتج f(0) = 1، وبالتكرار f(${pr.k}) = ${pr.a}^${pr.k} = ${pr.a ** pr.k} ← المجموع = ${ans}.`,
      summaryEn: `f(0) = 1 and f(${pr.k}) = ${pr.a}^${pr.k} = ${pr.a ** pr.k} → sum = ${ans}.`,
      stepsAr: [
        `نعوّض x = 1, y = 0: f(1) = f(1)·f(0)، وبما أن f(1) = ${pr.a} ≠ 0، فإن f(0) = 1.`,
        `بالتكرار: f(${pr.k}) = (f(1))^${pr.k} = ${pr.a}^${pr.k} = ${pr.a ** pr.k}.`,
        `إذن f(${pr.k}) + f(0) = ${pr.a ** pr.k} + 1 = ${ans}.`,
      ],
      stepsEn: [`f(0) = 1, f(${pr.k}) = ${pr.a ** pr.k} → ${ans}.`],
      hintsAr: [
        "احسب f(0) أولاً بالتعويض x = 1 و y = 0 في المعادلة الدالية (انتبه: f(0) ليس صفراً!).",
        `استنتج أن f(n) = (f(1))^n = ${pr.a}^n للأعداد الصحيحة الموجبة!`,
        `اجمع f(${pr.k}) مع f(0) = 1.`,
      ],
      hintsEn: [
        "Plug in x = 1, y = 0 to find f(0) = 1 (NOT 0!).",
        `Inductively f(n) = (f(1))^n = ${pr.a}^n.`,
        `Add f(${pr.k}) + f(0).`,
      ],
    };
  },
  solve: (p) => String((p.a as number) ** (p.k as number) + 1),
});

export const L6_TIER5_GENERATORS: readonly TemplateGeneratorModule[] = [
  L6_S5_01,
  L6_S5_02,
  L6_S5_03,
  L6_S5_04,
  L6_S5_05,
  L6_S5_06,
  L6_S5_07,
  L6_S5_08,
  L6_S5_09,
  L6_S5_10,
  L6_S5_11,
  L6_S5_12,
];
