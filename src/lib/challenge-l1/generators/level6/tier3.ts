/**
 * SUPER MIND CHALLENGE — Level 6 (Student — Grades 11 & 12 / الثاني والثالث الثانوي)
 * 12 Distinct Easy (3-Point) Kangaroo Student Generators (L6-S3-01 .. L6-S3-12)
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

function fact(n: number): number {
  let r = 1;
  for (let i = 2; i <= n; i++) r *= i;
  return r;
}

// L6-S3-01: Telescoping Logarithm Chain log_2(3) * log_3(4) * ... * log_{2^k - 1}(2^k) = k
const L6_S3_01 = makeKangarooTemplate({
  templateId: "L6-S3-01",
  axis: "NUM",
  points: 3,
  build(rng) {
    const k = rng.pick([4, 5, 6, 7]);
    const top = 1 << k;
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: k,
      pedagogicalDistractors: [k - 1, k + 1, top, top / 2, k + 2],
      minAllowed: 2,
      maxAllowed: 14,
    });
    return {
      promptAr: `ما قيمة حاصل الضرب اللوغاريتمي:\nlog₂(3) × log₃(4) × log₄(5) × ... × log_${top - 1}(${top})؟`,
      promptEn: `Evaluate the telescoping logarithm product:\nlog₂(3) · log₃(4) · log₄(5) · ... · log_${top - 1}(${top}).`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `سلسلة ضرب لوغاريتمات حتى ${top}`,
        preserveLtrCoordinates: true,
        data: { badgeAr: "تغيير الأساس اللوغاريتمي", badgeEn: "Change of Base Telescoping", lines: [`log₂(3) · log₃(4) · ... · log_${top - 1}(${top}) = ?`] },
      },
      options,
      correctOptionId,
      parameters: { k },
      summaryAr: `بتغيير الأساس تختصر جميع الحدود الوسطى ويبقى log₂(${top}) = log₂(2^${k}) = ${k}.`,
      summaryEn: `By change of base, all inner terms cancel, leaving log₂(${top}) = ${k}.`,
      stepsAr: [`نكتب logₐ(b) = ln(b) / ln(a) لكل عامل.`, `تختصر جميع المقامات مع البسوط المجاورة ويبقى ln(${top}) / ln(2) = log₂(${top}) = ${k}.`],
      stepsEn: [`All inner ln factors cancel → log₂(${top}) = ${k}.`],
      hintsAr: ["استخدم قانون تغيير الأساس: logₐ(b) = log(b) / log(a)!", "ستلاحظ أن كل بسط يختصر مع المقام التالي له مباشرةً.", `يبقى في النهاية log₂(${top}).`],
      hintsEn: ["Apply logₐ(b) = ln(b)/ln(a)!", "Adjacent terms cancel out.", `You are left with log₂(${top}).`],
    };
  },
  solve: (p) => String(p.k),
});

// L6-S3-02: 2×2 Matrix Determinant
const L6_S3_02 = makeKangarooTemplate({
  templateId: "L6-S3-02",
  axis: "NUM",
  points: 3,
  build(rng) {
    const a = rng.int(2, 7);
    const b = rng.int(1, 6);
    const c = rng.int(1, 5);
    const d = rng.int(3, 8);
    const det = a * d - b * c;
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: det,
      pedagogicalDistractors: [a * d + b * c, b * c - a * d, det - 2, det + 2, a * b - c * d],
      minAllowed: -40,
      maxAllowed: 80,
    });
    return {
      promptAr: `ما قيمة محدّدة المصفوفة المربعة A = [[${a}, ${b}], [${c}, ${d}]]؟`,
      promptEn: `What is the determinant det(A) of the 2×2 matrix A = [[${a}, ${b}], [${c}, ${d}]]?`,
      visual: {
        component: "FunctionTable",
        rendererVersion: "1.0.0",
        ariaLabelAr: `مصفوفة 2 في 2 صفها الأول ${a} و ${b} وصفها الثاني ${c} و ${d}`,
        preserveLtrCoordinates: true,
        data: { headers: ["Col 1", "Col 2"], rows: [[String(a), String(b)], [String(c), String(d)]], captionAr: "det(A) = a·d − b·c", captionEn: "det(A) = a·d − b·c" },
      },
      options,
      correctOptionId,
      parameters: { a, b, c, d },
      summaryAr: `det(A) = (${a} × ${d}) − (${b} × ${c}) = ${a * d} − ${b * c} = ${det}.`,
      summaryEn: `${a}·${d} − ${b}·${c} = ${det}.`,
      stepsAr: [`حاصل ضرب القطر الرئيسي = ${a} × ${d} = ${a * d}.`, `حاصل ضرب القطر الثانوي = ${b} × ${c} = ${b * c}.`, `المحدّدة = ${a * d} − ${b * c} = ${det}.`],
      stepsEn: [`${a * d} − ${b * c} = ${det}.`],
      hintsAr: ["المحدّدة = (حاصل ضرب القطر الرئيسي) − (حاصل ضرب القطر الثانوي).", `احسب (${a} × ${d}) − (${b} × ${c}).`, "انتبه لإشارة الطرح."],
      hintsEn: ["det = ad − bc.", `Compute ${a * d} − ${b * c}.`, "Don't add — subtract!"],
    };
  },
  solve: (p) => String((p.a as number) * (p.d as number) - (p.b as number) * (p.c as number)),
});

// L6-S3-03: Binomial Expansion Specific Coefficient
const L6_S3_03 = makeKangarooTemplate({
  templateId: "L6-S3-03",
  axis: "COM",
  points: 3,
  build(rng) {
    const n = rng.pick([4, 5]);
    const k = rng.pick([2, 3]);
    const a = rng.pick([2, 3]);
    const coeff = comb(n, k) * a ** (n - k);
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: coeff,
      pedagogicalDistractors: [comb(n, k), comb(n, k) * a, coeff * a, coeff - comb(n, k), coeff + 10],
      minAllowed: 10,
      maxAllowed: 300,
    });
    return {
      promptAr: `في مفكوك ذات الحدين (x + ${a})^${n}، ما معامل الحدّ الذي يحتوي على x^${k}؟`,
      promptEn: `In the binomial expansion of (x + ${a})^${n}, what is the coefficient of x^${k}?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `مفكوك ذات الحدين (x + ${a}) أس ${n}`,
        preserveLtrCoordinates: true,
        data: { badgeAr: "نظرية ذات الحدين", badgeEn: "Binomial Theorem", lines: [`(x + ${a})^${n}`, `Coefficient of x^${k} = ?`] },
      },
      options,
      correctOptionId,
      parameters: { n, k, a },
      summaryAr: `المعامل = C(${n}, ${k}) × ${a}^${n - k} = ${comb(n, k)} × ${a ** (n - k)} = ${coeff}.`,
      summaryEn: `C(${n}, ${k}) × ${a}^${n - k} = ${coeff}.`,
      stepsAr: [`الحدّ العام = C(${n}, ${k}) · x^${k} · ${a}^${n - k}.`, `المعامل = ${comb(n, k)} × ${a ** (n - k)} = ${coeff}.`],
      stepsEn: [`C(${n}, ${k}) = ${comb(n, k)}, ${a}^${n - k} = ${a ** (n - k)} → ${coeff}.`],
      hintsAr: [`الحدّ الذي يحوي x^${k} يرافقه ${a}^${n - k}.`, `اضرب التوافيق C(${n}, ${k}) في ${a}^${n - k}.`, `C(${n}, ${k}) = ${comb(n, k)}.`],
      hintsEn: [`Use C(${n}, ${k}) × ${a}^${n - k}.`, `C(${n}, ${k}) = ${comb(n, k)}.`, `Multiply by ${a ** (n - k)}.`],
    };
  },
  solve: (p) => String(comb(p.n as number, p.k as number) * (p.a as number) ** ((p.n as number) - (p.k as number))),
});

// L6-S3-04: Trigonometric Identity sin(2θ) from sinθ + cosθ
const L6_S3_04 = makeKangarooTemplate({
  templateId: "L6-S3-04",
  axis: "NUM",
  points: 3,
  build(rng) {
    // sinθ + cosθ = p/q => 1 + sin(2θ) = p²/q² => sin(2θ) = (p² - q²)/q²
    const presets = [
      { sumStr: "7/5", ans: "24/25" },
      { sumStr: "6/5", ans: "11/25" },
      { sumStr: "4/3", ans: "7/9" },
      { sumStr: "5/4", ans: "9/16" },
      { sumStr: "3/2", ans: "5/4" }, // skip >1! Use only valid <= √2 (<= 1.414): 7/5=1.4, 6/5=1.2, 4/3=1.333, 5/4=1.25!
    ].slice(0, 4);
    const pr = rng.pick(presets);
    const dists = ["24/25", "11/25", "7/9", "9/16", "12/25", "1/2"].filter((s) => s !== pr.ans);
    const { options, correctOptionId } = buildFiveChoiceOptions({
      rng,
      correct: { canonicalValue: pr.ans, labelAr: pr.ans, labelEn: pr.ans },
      distractors: dists.map((s) => ({ canonicalValue: s, labelAr: s, labelEn: s })),
    });
    return {
      promptAr: `إذا كان sin(θ) + cos(θ) = ${pr.sumStr}، فما قيمة sin(2θ)؟`,
      promptEn: `If sin(θ) + cos(θ) = ${pr.sumStr}, what is the exact value of sin(2θ)?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `متطابقة مثلثية لإيجاد جيب ضعف الزاوية`,
        preserveLtrCoordinates: true,
        data: { badgeAr: "المتطابقات المثلثية", badgeEn: "Trigonometric Identity", lines: [`sin(θ) + cos(θ) = ${pr.sumStr}`, `sin(2θ) = ?`] },
      },
      options,
      correctOptionId,
      parameters: pr,
      summaryAr: `بتربيع الطرفين: 1 + sin(2θ) = (${pr.sumStr})² ← إذن sin(2θ) = (${pr.sumStr})² − 1 = ${pr.ans}.`,
      summaryEn: `Square both sides: 1 + sin(2θ) = (${pr.sumStr})² → sin(2θ) = ${pr.ans}.`,
      stepsAr: [`نربّع الطرفين: sin²(θ) + cos²(θ) + 2sin(θ)cos(θ) = (${pr.sumStr})².`, `بما أن sin²+cos² = 1 و 2sin·cos = sin(2θ)، فإن sin(2θ) = (${pr.sumStr})² − 1 = ${pr.ans}.`],
      stepsEn: [`1 + sin(2θ) = (${pr.sumStr})² → sin(2θ) = ${pr.ans}.`],
      hintsAr: ["ربّع طرفي المعادلة!", "تذكّر أن sin²(θ) + cos²(θ) = 1 و 2sin(θ)cos(θ) = sin(2θ).", `احسب (${pr.sumStr})² − 1.`],
      hintsEn: ["Square both sides!", "Use sin²θ + cos²θ = 1 and 2sinθcosθ = sin(2θ).", `Compute (${pr.sumStr})² − 1.`],
    };
  },
  solve: (p) => String(p.ans),
});

// L6-S3-05: Complex Number Modulus |z|
const L6_S3_05 = makeKangarooTemplate({
  templateId: "L6-S3-05",
  axis: "NUM",
  points: 3,
  build(rng) {
    const triples: [number, number, number][] = [[3, 4, 5], [5, 12, 13], [6, 8, 10], [8, 15, 17], [9, 12, 15]];
    const [a, b, mod] = rng.pick(triples);
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: mod,
      pedagogicalDistractors: [a + b, mod - 1, mod + 1, mod + 2, Math.abs(b - a)],
      minAllowed: 3,
      maxAllowed: 30,
    });
    return {
      promptAr: `ما مقياس (القيمة المطلقة) العدد المركّب z = ${a} − ${b}i (أي |z|)؟`,
      promptEn: `What is the modulus |z| of the complex number z = ${a} − ${b}i?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `مقياس العدد المركب ${a} - ${b}i`,
        preserveLtrCoordinates: true,
        data: { badgeAr: "الأعداد المركّبة", badgeEn: "Complex Modulus", lines: [`z = ${a} − ${b}i`, `|z| = √(a² + b²) = ?`] },
      },
      options,
      correctOptionId,
      parameters: { a, b },
      summaryAr: `|z| = √(${a}² + (−${b})²) = √${a * a + b * b} = ${mod}.`,
      summaryEn: `|z| = √(${a}² + ${b}²) = ${mod}.`,
      stepsAr: [`|z| = √(${a * a} + ${b * b}) = √${mod * mod} = ${mod}.`],
      stepsEn: [`|z| = √${mod * mod} = ${mod}.`],
      hintsAr: ["مقياس العدد المركب a + bi يساوي √(a² + b²).", `احسب ${a}² + ${b}².`, "خذ الجذر التربيعي."],
      hintsEn: ["|a + bi| = √(a² + b²).", `Compute ${a * a} + ${b * b}.`, "Take the square root."],
    };
  },
  solve: (p) => String(Math.round(Math.hypot(p.a as number, p.b as number))),
});

// L6-S3-06: Orthogonal Vectors Dot Product = 0
const L6_S3_06 = makeKangarooTemplate({
  templateId: "L6-S3-06",
  axis: "SPA",
  points: 3,
  build(rng) {
    const u1 = rng.pick([2, 3, 4]);
    const v1 = rng.pick([3, 4, 6]);
    const u2 = rng.pick([2, 3, 6]);
    // u1*v1 + u2*(-k) = 0 => k = u1*v1 / u2 (ensure integer!)
    const safeU1 = u2 === 6 ? 6 : u1 * u2;
    const k = (safeU1 * v1) / u2;
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: k,
      pedagogicalDistractors: [k - 1, k + 1, k + 2, -k, safeU1 + v1],
      minAllowed: 1,
      maxAllowed: 30,
    });
    return {
      promptAr: `إذا كان المتجهان u = (${safeU1}, −${u2}) و v = (${v1}, k) متعامدين تماماً، فما قيمة k؟`,
      promptEn: `If the two vectors u = (${safeU1}, −${u2}) and v = (${v1}, k) are ORTHOGONAL (perpendicular), what is k?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: "متجهان متعامدان حاصل ضربهما القياسي صفر",
        preserveLtrCoordinates: true,
        data: { badgeAr: "الضرب القياسي للمتجهات", badgeEn: "Orthogonal Vectors", lines: [`u = (${safeU1}, −${u2})  ⊥  v = (${v1}, k)`, `u · v = 0  ⇒  k = ?`] },
      },
      options,
      correctOptionId,
      parameters: { safeU1, u2, v1 },
      summaryAr: `الضرب القياسي يساوي صفراً: (${safeU1} × ${v1}) − ${u2}k = 0 ← إذن k = ${safeU1 * v1} ÷ ${u2} = ${k}.`,
      summaryEn: `u·v = ${safeU1 * v1} − ${u2}k = 0 → k = ${k}.`,
      stepsAr: [`شرط التعامد: u · v = 0 ← (${safeU1})(${v1}) + (−${u2})(k) = 0.`, `${u2}k = ${safeU1 * v1} ← k = ${k}.`],
      stepsEn: [`${u2}k = ${safeU1 * v1} → k = ${k}.`],
      hintsAr: ["يتعامد متجهان إذا وفقط إذا كان حاصل ضربهما القياسي صفراً!", `اضرب ${safeU1} × ${v1} ثم ساوه بـ ${u2}k.`, `اقسم على ${u2}.`],
      hintsEn: ["Perpendicular vectors have dot product 0!", `Set ${safeU1 * v1} − ${u2}k = 0.`, `Divide by ${u2}.`],
    };
  },
  solve: (p) => String(((p.safeU1 as number) * (p.v1 as number)) / (p.u2 as number)),
});

// L6-S3-07: Derivative / Slope of Tangent Line f'(x₀)
const L6_S3_07 = makeKangarooTemplate({
  templateId: "L6-S3-07",
  axis: "NUM",
  points: 3,
  build(rng) {
    const a = rng.pick([1, 2]);
    const b = rng.int(1, 4);
    const c = rng.int(1, 5);
    const x0 = rng.pick([1, 2, 3]);
    const slope = 3 * a * x0 * x0 - 2 * b * x0 + c;
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: slope,
      pedagogicalDistractors: [a * x0 ** 3 - b * x0 ** 2 + c * x0, slope - 2, slope + 2, slope + 4, 3 * a * x0 * x0],
      minAllowed: 0,
      maxAllowed: 70,
    });
    return {
      promptAr: `ما ميل المماس لمنحنى الدالة f(x) = ${a === 1 ? "" : a}x³ − ${b}x² + ${c}x عند النقطة التي إحداثيها x = ${x0}؟`,
      promptEn: `What is the slope of the tangent line to f(x) = ${a === 1 ? "" : a}x³ − ${b}x² + ${c}x at x = ${x0}?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `ميل المماس لمشتقة كثيرة حدود عند x = ${x0}`,
        preserveLtrCoordinates: true,
        data: { badgeAr: "التفاضل وميل المماس", badgeEn: "Derivative & Tangent Slope", lines: [`f(x) = ${a === 1 ? "" : a}x³ − ${b}x² + ${c}x`, `f'(${x0}) = ?`] },
      },
      options,
      correctOptionId,
      parameters: { a, b, c, x0 },
      summaryAr: `المشتقة f'(x) = ${3 * a}x² − ${2 * b}x + ${c}، وبالتعويض x = ${x0} نجد الميل = ${slope}.`,
      summaryEn: `f'(x) = ${3 * a}x² − ${2 * b}x + ${c} → f'(${x0}) = ${slope}.`,
      stepsAr: [`نشتق الدالة: f'(x) = ${3 * a}x² − ${2 * b}x + ${c}.`, `نعوّض x = ${x0}: ${3 * a * x0 * x0} − ${2 * b * x0} + ${c} = ${slope}.`],
      stepsEn: [`f'(${x0}) = ${3 * a * x0 * x0} − ${2 * b * x0} + ${c} = ${slope}.`],
      hintsAr: ["ميل المماس يساوي قيمة المشتقة الأولى f'(x₀)!", `اشتقّ كل حدّ باستخدام (xⁿ)' = n·xⁿ⁻¹.`, `عوّض x = ${x0} في المشتقة.`],
      hintsEn: ["Tangent slope = f'(x₀).", "Differentiate term by term.", `Substitute x = ${x0}.`],
    };
  },
  solve: (p) => String(3 * (p.a as number) * (p.x0 as number) ** 2 - 2 * (p.b as number) * (p.x0 as number) + (p.c as number)),
});

// L6-S3-08: Cubic Vieta — Sum of Squares of 3 Roots (r₁² + r₂² + r₃² = a² - 2b)
const L6_S3_08 = makeKangarooTemplate({
  templateId: "L6-S3-08",
  axis: "NUM",
  points: 3,
  build(rng) {
    const r1 = rng.int(1, 3);
    const r2 = rng.int(2, 4);
    const r3 = rng.int(2, 5);
    const a = r1 + r2 + r3;
    const b = r1 * r2 + r2 * r3 + r3 * r1;
    const c = r1 * r2 * r3;
    const ans = r1 * r1 + r2 * r2 + r3 * r3;
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [a * a, a * a - b, ans - 2, ans + 2, b],
      minAllowed: 8,
      maxAllowed: 80,
    });
    return {
      promptAr: `إذا كانت r₁ و r₂ و r₃ هي جذور المعادلة التكعيبية x³ − ${a}x² + ${b}x − ${c} = 0، فما قيمة (r₁² + r₂² + r₃²)؟`,
      promptEn: `If r₁, r₂, r₃ are the roots of x³ − ${a}x² + ${b}x − ${c} = 0, what is r₁² + r₂² + r₃²?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: "مجموع مربعات جذور معادلة تكعيبية",
        preserveLtrCoordinates: true,
        data: { badgeAr: "علاقات فييتا للتكعيبية", badgeEn: "Cubic Vieta Identity", lines: [`x³ − ${a}x² + ${b}x − ${c} = 0`, `r₁² + r₂² + r₃² = ?`] },
      },
      options,
      correctOptionId,
      parameters: { a, b },
      summaryAr: `من فييتا: مجموع الجذور = ${a} ومجموع الضرب الثنائي = ${b}، إذن r₁² + r₂² + r₃² = ${a}² − 2(${b}) = ${ans}.`,
      summaryEn: `a² − 2b = ${a * a} − ${2 * b} = ${ans}.`,
      stepsAr: [`r₁ + r₂ + r₃ = ${a}، و (r₁r₂ + r₂r₃ + r₃r₁) = ${b}.`, `نستخدم المتطابقة: (r₁+r₂+r₃)² − 2(r₁r₂+r₂r₃+r₃r₁) = ${a * a} − ${2 * b} = ${ans}.`],
      stepsEn: [`${a}² − 2(${b}) = ${ans}.`],
      hintsAr: ["استخدم علاقات فييتا للمعادلة التكعيبية!", "r₁² + r₂² + r₃² = (r₁ + r₂ + r₃)² − 2(r₁r₂ + r₂r₃ + r₃r₁).", `احسب ${a * a} − ${2 * b}.`],
      hintsEn: ["Apply Vieta's formulas for a cubic!", "Use (Σr)² − 2(Σrᵢrⱼ).", `Compute ${a * a} − ${2 * b}.`],
    };
  },
  solve: (p) => String((p.a as number) ** 2 - 2 * (p.b as number)),
});

// L6-S3-09: Distinct Anagrams With Repeated Letters (n! / (k₁! k₂!))
const L6_S3_09 = makeKangarooTemplate({
  templateId: "L6-S3-09",
  axis: "COM",
  points: 3,
  build(rng) {
    const words = [
      { w: "LEVEL", n: 5, k1: 2, k2: 2 }, // 120 / 4 = 30
      { w: "BANANA", n: 6, k1: 3, k2: 2 }, // 720 / 12 = 60
      { w: "MAMA", n: 4, k1: 2, k2: 2 }, // 24 / 4 = 6
      { w: "RADAR", n: 5, k1: 2, k2: 2 }, // 30
      { w: "PEPPER", n: 6, k1: 3, k2: 2 }, // 60
      { w: "LETTER", n: 6, k1: 2, k2: 2 }, // 720 / 4 = 180
    ];
    const pr = rng.pick(words);
    const ans = fact(pr.n) / (fact(pr.k1) * fact(pr.k2));
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [fact(pr.n), ans * 2, Math.max(2, ans / 2), ans + 10, ans - 6],
      minAllowed: 4,
      maxAllowed: 360,
    });
    return {
      promptAr: `كم كلمةً مختلفةً (بمعنى أو دون معنى) يمكن تكوينها بإعادة ترتيب جميع حروف الكلمة «${pr.w}»؟`,
      promptEn: `How many distinct arrangements (anagrams) can be formed using ALL letters of the word "${pr.w}"?`,
      visual: {
        component: "NumberTiles",
        rendererVersion: "1.0.0",
        ariaLabelAr: `حروف كلمة ${pr.w} لإعادة ترتيبها`,
        preserveLtrCoordinates: true,
        data: { tiles: pr.w.split("").map((ch) => ({ text: ch, tone: "purple" as const })), captionAr: "التباديل مع التكرار: n! ÷ (k₁! × k₂!)", captionEn: "Permutations with repetition: n! / (k₁! k₂!)" },
      },
      options,
      correctOptionId,
      parameters: pr,
      summaryAr: `عدد التراتيب المميزة = ${pr.n}! ÷ (${pr.k1}! × ${pr.k2}!) = ${ans}.`,
      summaryEn: `${pr.n}! / (${pr.k1}! × ${pr.k2}!) = ${ans}.`,
      stepsAr: [`عدد الحروف الكلي = ${pr.n}، وتوجد حروف مكررة بتكرار ${pr.k1} و ${pr.k2}.`, `نقسم المضروب: ${fact(pr.n)} ÷ (${fact(pr.k1)} × ${fact(pr.k2)}) = ${ans}.`],
      stepsEn: [`${fact(pr.n)} ÷ (${fact(pr.k1)} × ${fact(pr.k2)}) = ${ans}.`],
      hintsAr: ["ابدأ بمضروب عدد الحروف كلها n!.", "اقسم على مضروب عدد مرات تكرار كل حرف متكرر!", `احسب ${pr.n}! ÷ (${pr.k1}! × ${pr.k2}!).`],
      hintsEn: ["Start with n!.", "Divide by k! for each repeated letter.", `Compute ${pr.n}! / (${pr.k1}! ${pr.k2}!).`],
    };
  },
  solve: (p) => String(fact(p.n as number) / (fact(p.k1 as number) * fact(p.k2 as number))),
});

// L6-S3-10: Law of Cosines Exact Integer 60° / 120° Triangles
const L6_S3_10 = makeKangarooTemplate({
  templateId: "L6-S3-10",
  axis: "SPA",
  points: 3,
  build(rng) {
    const presets = [
      { a: 3, b: 8, angle: 60, c: 7 }, // 9+64-24 = 49 -> 7
      { a: 5, b: 8, angle: 60, c: 7 }, // 25+64-40 = 49 -> 7
      { a: 3, b: 5, angle: 120, c: 7 }, // 9+25+15 = 49 -> 7
      { a: 7, b: 8, angle: 120, c: 13 }, // 49+64+56 = 169 -> 13
      { a: 5, b: 16, angle: 120, c: 19 }, // 25+256+80 = 361 -> 19
    ];
    const pr = rng.pick(presets);
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: pr.c,
      pedagogicalDistractors: [pr.c - 1, pr.c + 1, pr.c + 2, pr.a + pr.b - 1, Math.round(Math.hypot(pr.a, pr.b))],
      minAllowed: 4,
      maxAllowed: 25,
      formatAr: (n) => `${n} سم`,
      formatEn: (n) => `${n} cm`,
    });
    return {
      promptAr: `في مثلث طولا ضلعين فيه ${pr.a} سم و ${pr.b} سم، والزاوية المحصورة بينهما ${pr.angle}°. ما طول الضلع الثالث؟`,
      promptEn: `In a triangle with two sides ${pr.a} cm and ${pr.b} cm and included angle ${pr.angle}°, find the length of the third side.`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `قانون جيب التمام لضلعين ${pr.a} و ${pr.b} وزاوية ${pr.angle} درجة`,
        preserveLtrCoordinates: true,
        data: { badgeAr: "قانون جيب التمام", badgeEn: "Law of Cosines", lines: [`a = ${pr.a} , b = ${pr.b} , ∠C = ${pr.angle}°`, `c² = a² + b² − 2ab cos(C)`] },
      },
      options,
      correctOptionId,
      parameters: pr,
      summaryAr: `بقانون جيب التمام: c² = ${pr.a}² + ${pr.b}² ${pr.angle === 60 ? "−" : "+"} (${pr.a} × ${pr.b}) = ${pr.c * pr.c} ← c = ${pr.c} سم.`,
      summaryEn: `c² = ${pr.a}² + ${pr.b}² ${pr.angle === 60 ? "−" : "+"} ${pr.a * pr.b} = ${pr.c * pr.c} → c = ${pr.c} cm.`,
      stepsAr: [`cos(${pr.angle}°) = ${pr.angle === 60 ? "+1/2" : "−1/2"}.`, `c² = ${pr.a * pr.a} + ${pr.b * pr.b} ${pr.angle === 60 ? "−" : "+"} ${pr.a * pr.b} = ${pr.c * pr.c} ← c = ${pr.c} سم.`],
      stepsEn: [`c = √${pr.c * pr.c} = ${pr.c} cm.`],
      hintsAr: [`تذكّر أن cos(60°) = ½ و cos(120°) = −½.`, `عوّض في c² = a² + b² − 2ab·cos(C).`, "خذ الجذر التربيعي في النهاية."],
      hintsEn: [`cos(${pr.angle}°) = ${pr.angle === 60 ? "1/2" : "−1/2"}.`, "Plug into c² = a² + b² − 2ab cos(C).", "Take the square root."],
    };
  },
  solve: (p) => {
    const a = p.a as number;
    const b = p.b as number;
    const sign = (p.angle as number) === 60 ? -1 : 1;
    return String(Math.round(Math.sqrt(a * a + b * b + sign * a * b)));
  },
});

// L6-S3-11: Powers of i (Imaginary Unit Cycle mod 4)
const L6_S3_11 = makeKangarooTemplate({
  templateId: "L6-S3-11",
  axis: "NUM",
  points: 3,
  build(rng) {
    // Evaluate i^a + i^b + i^c where pairs cancel or combine cleanly to a real/imaginary scalar!
    const k = rng.pick([2020, 2024, 100, 400]);
    const presets = [
      { expr: `i^${k} + i^${k + 1} + i^${k + 2} + i^${k + 3}`, ans: "0" },
      { expr: `i^${k} + i^${k + 2}`, ans: "0" },
      { expr: `i^${k} + i^${k + 4}`, ans: "2" },
      { expr: `i^${k + 2} + i^${k + 6}`, ans: "-2" },
      { expr: `i^${k} − i^${k + 2}`, ans: "2" },
    ];
    const pr = rng.pick(presets);
    const allOpts = ["0", "2", "-2", "2i", "-2i"];
    const { options, correctOptionId } = buildFiveChoiceOptions({
      rng,
      correct: { canonicalValue: pr.ans, labelAr: pr.ans, labelEn: pr.ans },
      distractors: allOpts.filter((s) => s !== pr.ans).map((s) => ({ canonicalValue: s, labelAr: s, labelEn: s })),
    });
    return {
      promptAr: `حيث i = √(−1) هي الوحدة التخيلية، ما قيمة المقدار: ${pr.expr}؟`,
      promptEn: `Where i = √(−1) is the imaginary unit, evaluate ${pr.expr}.`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `قوى الوحدة التخيلية i`,
        preserveLtrCoordinates: true,
        data: { badgeAr: "قوى الوحدة التخيلية", badgeEn: "Powers of i", lines: [`i¹ = i , i² = −1 , i³ = −i , i⁴ = 1`, `${pr.expr} = ?`] },
      },
      options,
      correctOptionId,
      parameters: pr,
      summaryAr: `لأن ${k} يقبل القسمة على 4، فإن i^${k} = 1 و i^${k + 2} = −1، وبالتالي القيمة = ${pr.ans}.`,
      summaryEn: `Since ${k} is a multiple of 4, i^${k} = 1 and i^${k + 2} = −1 → value = ${pr.ans}.`,
      stepsAr: [`نختزل كل أسّ بباقي قسمته على 4 (لأن i⁴ = 1).`, `نجد أن ناتج المقدار يساوي ${pr.ans}.`],
      stepsEn: [`Reduce exponents mod 4 (i⁴ = 1) → ${pr.ans}.`],
      hintsAr: ["تتكرّر قوى i كل 4 أسس: (i، −1، −i، 1).", "مجموع أي 4 قوى متتالية للعدد i يساوي صفراً!", `لاحظ أن ${k} مضاعف للعدد 4، إذن i^${k} = 1.`],
      hintsEn: ["Powers of i repeat every 4: i, −1, −i, 1.", "Any 4 consecutive powers of i sum to 0!", `Since 4 divides ${k}, i^${k} = 1.`],
    };
  },
  solve: (p) => String(p.ans),
});

// L6-S3-12: Circle Radius from General Equation x² + y² - 2hx - 2ky + c = 0
const L6_S3_12 = makeKangarooTemplate({
  templateId: "L6-S3-12",
  axis: "SPA",
  points: 3,
  build(rng) {
    const h = rng.int(2, 5);
    const k = rng.int(1, 5);
    const r = rng.int(3, 7);
    const c = h * h + k * k - r * r;
    const cStr = c >= 0 ? `+ ${c}` : `− ${Math.abs(c)}`;
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: r,
      pedagogicalDistractors: [r * r, r - 1, r + 1, r + 2, h + k],
      minAllowed: 1,
      maxAllowed: 25,
    });
    return {
      promptAr: `ما طول نصف قطر الدائرة التي معادلتها العامة:\nx² + y² − ${2 * h}x − ${2 * k}y ${cStr} = 0؟`,
      promptEn: `What is the radius of the circle given by x² + y² − ${2 * h}x − ${2 * k}y ${cStr} = 0?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: "إيجاد نصف قطر الدائرة من معادلتها العامة",
        preserveLtrCoordinates: true,
        data: { badgeAr: "معادلة الدائرة بإكمال المربع", badgeEn: "Circle Equation", lines: [`x² + y² − ${2 * h}x − ${2 * k}y ${cStr} = 0`, `Radius r = ?`] },
      },
      options,
      correctOptionId,
      parameters: { h, k, c },
      summaryAr: `بإكمال المربع: (x − ${h})² + (y − ${k})² = ${r * r} ← إذن نصف القطر r = ${r}.`,
      summaryEn: `(x − ${h})² + (y − ${k})² = ${r * r} → r = ${r}.`,
      stepsAr: [`نكمل المربع لكلّ من x و y: (x − ${h})² + (y − ${k})² = ${h * h} + ${k * k} − (${c}) = ${r * r}.`, `إذن r = √${r * r} = ${r}.`],
      stepsEn: [`r² = ${h}² + ${k}² − (${c}) = ${r * r} → r = ${r}.`],
      hintsAr: ["أكمل المربع لحدود x ولحدود y!", `المركز هو (${h}, ${k})، و r² = h² + k² − c.`, "خذ الجذر التربيعي لـ r²."],
      hintsEn: ["Complete the square in both x and y!", `r² = ${h}² + ${k}² − (${c}).`, "Take the square root."],
    };
  },
  solve: (p) => String(Math.round(Math.sqrt((p.h as number) ** 2 + (p.k as number) ** 2 - (p.c as number)))),
});

export const L6_TIER3_GENERATORS: readonly TemplateGeneratorModule[] = [
  L6_S3_01,
  L6_S3_02,
  L6_S3_03,
  L6_S3_04,
  L6_S3_05,
  L6_S3_06,
  L6_S3_07,
  L6_S3_08,
  L6_S3_09,
  L6_S3_10,
  L6_S3_11,
  L6_S3_12,
];
