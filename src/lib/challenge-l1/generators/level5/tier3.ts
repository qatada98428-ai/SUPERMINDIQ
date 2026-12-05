/**
 * SUPER MIND CHALLENGE — Level 5 (Junior — Grades 9 & 10 / الثالث المتوسط والأول الثانوي)
 * 12 Distinct Easy (3-Point) Kangaroo Junior Generators (L5-J3-01 .. L5-J3-12)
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

// L5-J3-01 (Kangaroo Junior 2022): x + 1/x = k => x³ + 1/x³ = k³ - 3k
const L5_J3_01 = makeKangarooTemplate({
  templateId: "L5-J3-01",
  axis: "NUM",
  points: 3,
  build(rng) {
    const k = rng.pick([3, 4, 5, 6]);
    const ans = k ** 3 - 3 * k;
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [k ** 3, k ** 3 + 3 * k, k ** 3 - k, ans - 3, ans + 6],
      minAllowed: 10,
      maxAllowed: 250,
    });
    return {
      promptAr: `إذا كان x + (1/x) = ${k}، فما قيمة x³ + (1/x³)؟`,
      promptEn: `If x + 1/x = ${k}, what is the value of x³ + 1/x³?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `متطابقة تكعيبية x + 1/x = ${k}`,
        preserveLtrCoordinates: true,
        data: { badgeAr: "المتطابقة التكعيبية", badgeEn: "Cubic Identity", lines: [`x + 1/x = ${k}`, `x³ + 1/x³ = ?`] },
      },
      options,
      correctOptionId,
      parameters: { k },
      summaryAr: `بتكعيب الطرفين: x³ + 1/x³ = ${k}³ − 3(${k}) = ${ans}.`,
      summaryEn: `(x + 1/x)³ = x³ + 1/x³ + 3(x + 1/x) → ${k ** 3} − ${3 * k} = ${ans}.`,
      stepsAr: [`نكعّب الطرفين: x³ + 3(x + 1/x) + 1/x³ = ${k ** 3}.`, `نعوّض x + 1/x = ${k} ← x³ + 1/x³ = ${ans}.`],
      stepsEn: [`x³ + 1/x³ = k³ − 3k = ${ans}.`],
      hintsAr: ["كعّب طرفي المعادلة (x + 1/x)³ = k³.", "استخدم (a + b)³ = a³ + b³ + 3ab(a + b) مع ab = 1.", `احسب ${k ** 3} − ${3 * k}.`],
      hintsEn: ["Cube both sides!", "Use (a + b)³ = a³ + b³ + 3ab(a + b) with ab = 1.", `Compute ${k ** 3} − ${3 * k}.`],
    };
  },
  solve: (p) => {
    const k = p.k as number;
    return String(k ** 3 - 3 * k);
  },
});

// L5-J3-02: Equal Roots Quadratic Discriminant (Δ = 0)
const L5_J3_02 = makeKangarooTemplate({
  templateId: "L5-J3-02",
  axis: "NUM",
  points: 3,
  build(rng) {
    const halfK = rng.int(3, 9);
    const c = halfK * halfK;
    const k = 2 * halfK;
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: k,
      pedagogicalDistractors: [halfK, c, k - 2, k + 2, k + 4],
      minAllowed: 2,
      maxAllowed: 30,
    });
    return {
      promptAr: `ما القيمة الموجبة للثابت k التي تجعل للمعادلة التربيعية x² − kx + ${c} = 0 جذراً حقيقياً واحداً مكرّراً فقط؟`,
      promptEn: `For what positive value of k does x² − kx + ${c} = 0 have exactly ONE repeated real root?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `معادلة تربيعية بمميز يساوي صفراً`,
        preserveLtrCoordinates: true,
        data: { badgeAr: "مميز المعادلة التربيعية", badgeEn: "Quadratic Discriminant", lines: [`x² − kx + ${c} = 0`, `Δ = b² − 4ac = 0`, `k > 0 ⇒ k = ?`] },
      },
      options,
      correctOptionId,
      parameters: { c },
      summaryAr: `المميّز k² − 4(${c}) = 0 ← k² = ${4 * c} ← إذن k = ${k}.`,
      summaryEn: `Δ = k² − 4(${c}) = 0 → k = ${k}.`,
      stepsAr: [`نضع المميّز صفراً: k² − 4(${c}) = 0.`, `إذن k = √${4 * c} = ${k}.`],
      stepsEn: [`k² = ${4 * c} → k = ${k}.`],
      hintsAr: ["يكون للمعادلة جذر واحد مكرر عندما Δ = b² − 4ac = 0.", `حلّ k² = ${4 * c}.`, `أو لاحظ المربع الكامل (x − ${halfK})².`],
      hintsEn: ["Set discriminant b² − 4ac = 0.", `Solve k² = ${4 * c}.`, `Recognize (x − ${halfK})².`],
    };
  },
  solve: (p) => String(Math.round(2 * Math.sqrt(p.c as number))),
});

// L5-J3-03 (Kangaroo Junior 2023): Exponent Chaining a^x = b, b^y = c => a^(xy) = c
const L5_J3_03 = makeKangarooTemplate({
  templateId: "L5-J3-03",
  axis: "NUM",
  points: 3,
  build(rng) {
    const a = rng.pick([2, 3, 5]);
    const b = rng.pick([3, 5, 7].filter((v) => v !== a));
    const c = rng.pick([5, 7, 11, 13, 17].filter((v) => v !== a && v !== b));
    const extra = rng.pick([1, 2]);
    const ans = c ** extra;
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [b * c, a * c, c + b, ans + 2, ans - 2],
      minAllowed: 3,
      maxAllowed: 300,
    });
    return {
      promptAr: extra === 1 ? `إذا كان ${a}^x = ${b} و ${b}^y = ${c}، فما قيمة ${a}^(xy)؟` : `إذا كان ${a}^x = ${b} و ${b}^y = ${c}، فما قيمة ${a}^(2xy)؟`,
      promptEn: extra === 1 ? `If ${a}^x = ${b} and ${b}^y = ${c}, what is ${a}^(xy)?` : `If ${a}^x = ${b} and ${b}^y = ${c}, what is ${a}^(2xy)?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: "معادلتان أسيتان متسلسلتان",
        preserveLtrCoordinates: true,
        data: { badgeAr: "سلسلة القوى الأسية", badgeEn: "Chained Exponents", lines: [`${a}^x = ${b}  ,  ${b}^y = ${c}`, extra === 1 ? `${a}^(xy) = ?` : `${a}^(2xy) = ?`] },
      },
      options,
      correctOptionId,
      parameters: { c, extra },
      summaryAr: `(${a}^x)^y = ${b}^y = ${c}${extra === 2 ? `، وبتربيع الطرفين = ${ans}` : ""}.`,
      summaryEn: `(${a}^x)^y = ${b}^y = ${c}${extra === 2 ? ` → squared = ${ans}` : ""}.`,
      stepsAr: [`نعوّض ${b} = ${a}^x في الثانية: ${a}^(xy) = ${c}.`, ...(extra === 2 ? [`نربّع الطرفين: ${a}^(2xy) = ${c}² = ${ans}.`] : [])],
      stepsEn: [`(${a}^x)^y = ${c}${extra === 2 ? ` → ${ans}` : ""}.`],
      hintsAr: ["لا تحلّ لإيجاد x أو y!", `اكتب ${a}^(xy) = (${a}^x)^y = ${b}^y.`, extra === 2 ? "ربّع الناتج!" : "التعويض يعطي الحل مباشرةً."],
      hintsEn: ["Rewrite as (a^x)^y!", `Substitute ${a}^x = ${b}.`, extra === 2 ? "Square it!" : "Direct substitution solves it!"],
    };
  },
  solve: (p) => String((p.c as number) ** (p.extra as number)),
});

// L5-J3-04: Function Composition f(g(x))
const L5_J3_04 = makeKangarooTemplate({
  templateId: "L5-J3-04",
  axis: "LOG",
  points: 3,
  build(rng) {
    const a = rng.int(2, 4);
    const b = rng.int(1, 5);
    const x = rng.int(2, 5);
    const gx = x * x - 1;
    const fgx = a * gx + b;
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: fgx,
      pedagogicalDistractors: [(a * x + b) ** 2 - 1, fgx - a, fgx + a, fgx + 2, a * x * x + b],
      minAllowed: 5,
      maxAllowed: 140,
    });
    return {
      promptAr: `إذا كانت الدالتان f(x) = ${a}x + ${b} و g(x) = x² − 1، فما قيمة التركيب f(g(${x}))؟`,
      promptEn: `Given f(x) = ${a}x + ${b} and g(x) = x² − 1, find f(g(${x})).`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `تركيب دالتين f(g(${x}))`,
        preserveLtrCoordinates: true,
        data: { badgeAr: "تركيب الدوال", badgeEn: "Function Composition", lines: [`f(x) = ${a}x + ${b}`, `g(x) = x² − 1`, `f(g(${x})) = ?`] },
      },
      options,
      correctOptionId,
      parameters: { a, b, x },
      summaryAr: `g(${x}) = ${gx}، ثم f(${gx}) = ${a}(${gx}) + ${b} = ${fgx}.`,
      summaryEn: `g(${x}) = ${gx}, then f(${gx}) = ${fgx}.`,
      stepsAr: [`g(${x}) = ${x * x} − 1 = ${gx}.`, `f(${gx}) = ${a}(${gx}) + ${b} = ${fgx}.`],
      stepsEn: [`g(${x}) = ${gx} → f(${gx}) = ${fgx}.`],
      hintsAr: [`احسب الدالة الداخلية g(${x}) أولاً.`, `عوّض الناتج في f(x).`, "انتبه للترتيب من الداخل للخارج."],
      hintsEn: [`Evaluate g(${x}) first.`, `Plug into f(x).`, "Always work inside-out."],
    };
  },
  solve: (p) => String((p.a as number) * ((p.x as number) ** 2 - 1) + (p.b as number)),
});

// L5-J3-05: Minimum Value of Parabola y = x² - 2hx + c
const L5_J3_05 = makeKangarooTemplate({
  templateId: "L5-J3-05",
  axis: "NUM",
  points: 3,
  build(rng) {
    const h = rng.int(2, 6);
    const minVal = rng.int(1, 9);
    const c = h * h + minVal;
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: minVal,
      pedagogicalDistractors: [h, c, minVal - 2, minVal + 2, -minVal],
      minAllowed: -10,
      maxAllowed: 30,
    });
    return {
      promptAr: `ما أصغر قيمة ممكنة للمقدار التربيعي (x² − ${2 * h}x + ${c}) لجميع الأعداد الحقيقية x؟`,
      promptEn: `What is the MINIMUM value of x² − ${2 * h}x + ${c} over all real numbers x?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `القيمة الصغرى للمقدار التربيعي`,
        preserveLtrCoordinates: true,
        data: { badgeAr: "رأس القطع المكافئ", badgeEn: "Parabola Minimum", lines: [`f(x) = x² − ${2 * h}x + ${c}`, `min f(x) = ?`] },
      },
      options,
      correctOptionId,
      parameters: { h, c },
      summaryAr: `بإكمال المربع: (x − ${h})² + ${minVal} ≥ ${minVal} ← القيمة الصغرى هي ${minVal}.`,
      summaryEn: `(x − ${h})² + ${minVal} has minimum ${minVal}.`,
      stepsAr: [`نكتبها (x − ${h})² + ${minVal}.`, `تتحقق القيمة الصغرى عند x = ${h} وتساوي ${minVal}.`],
      stepsEn: [`Complete the square: (x − ${h})² + ${minVal} → min = ${minVal}.`],
      hintsAr: [`أكمل المربع باستخدام نصف معامل x (${h}).`, "أي مربع حقيقي ≥ 0.", `عوّض x = ${h}.`],
      hintsEn: [`Vertex is at x = ${h}.`, `Plug x = ${h} in.`, "Or complete the square."],
    };
  },
  solve: (p) => String((p.c as number) - (p.h as number) ** 2),
});

// L5-J3-06: Right-Triangle Trigonometry Exact Ratio
const L5_J3_06 = makeKangarooTemplate({
  templateId: "L5-J3-06",
  axis: "SPA",
  points: 3,
  build(rng) {
    const triples: [number, number, number][] = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25]];
    const [opp, adj, hyp] = rng.pick(triples);
    const ans = `${opp}/${adj}`;
    const dists = [`${adj}/${hyp}`, `${adj}/${opp}`, `${opp}/${hyp}`, `${hyp}/${adj}`, `${opp + 1}/${adj}`].filter((s) => s !== ans);
    const { options, correctOptionId } = buildFiveChoiceOptions({
      rng,
      correct: { canonicalValue: ans, labelAr: ans, labelEn: ans },
      distractors: dists.map((s) => ({ canonicalValue: s, labelAr: s, labelEn: s })),
    });
    return {
      promptAr: `في مثلث قائم الزاوية، إذا كان sin(θ) = ${opp}/${hyp}، فما قيمة tan(θ)؟`,
      promptEn: `In a right triangle with acute angle θ, if sin(θ) = ${opp}/${hyp}, what is tan(θ)?`,
      visual: {
        component: "GeometryDiagram",
        rendererVersion: "1.0.0",
        ariaLabelAr: `مثلث قائم الزاوية المقابل ${opp} والوتر ${hyp}`,
        preserveLtrCoordinates: true,
        data: { variant: "right-tri", labels: [`${opp}`, "?", `${hyp}`], captionAr: `sin(θ) = ${opp}/${hyp} ← tan(θ) = ؟`, captionEn: `sin(θ) = ${opp}/${hyp} → tan(θ) = ?` },
      },
      options,
      correctOptionId,
      parameters: { opp, hyp },
      summaryAr: `المجاور بفيثاغورس = ${adj}، إذن tan(θ) = ${ans}.`,
      summaryEn: `Adjacent = ${adj}, so tan(θ) = ${ans}.`,
      stepsAr: [`المجاور = √(${hyp}² − ${opp}²) = ${adj}.`, `tan(θ) = المقابل ÷ المجاور = ${ans}.`],
      stepsEn: [`Adjacent = ${adj} → tan(θ) = ${ans}.`],
      hintsAr: ["أوجد الضلع المجاور بنظرية فيثاغورس.", "tan(θ) = المقابل ÷ المجاور.", `اقسم ${opp} على المجاور.`],
      hintsEn: ["Find the adjacent leg via Pythagoras.", "tan(θ) = opposite / adjacent.", `Divide ${opp} by adjacent.`],
    };
  },
  solve: (p) => `${p.opp}/${Math.round(Math.sqrt((p.hyp as number) ** 2 - (p.opp as number) ** 2))}`,
});

// L5-J3-07: Intersecting Chords Theorem
const L5_J3_07 = makeKangarooTemplate({
  templateId: "L5-J3-07",
  axis: "SPA",
  points: 3,
  build(rng) {
    const presets = [
      { pa: 4, pb: 9, pc: 6, pd: 6 },
      { pa: 3, pb: 8, pc: 4, pd: 6 },
      { pa: 4, pb: 6, pc: 3, pd: 8 },
      { pa: 5, pb: 8, pc: 4, pd: 10 },
      { pa: 6, pb: 6, pc: 4, pd: 9 },
    ];
    const pr = rng.pick(presets);
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: pr.pd,
      pedagogicalDistractors: [pr.pa + pr.pb - pr.pc, pr.pd - 1, pr.pd + 1, pr.pd + 2, pr.pb],
      minAllowed: 2,
      maxAllowed: 18,
      formatAr: (n) => `${n} سم`,
      formatEn: (n) => `${n} cm`,
    });
    return {
      promptAr: `يتقاطع وتران AB و CD داخل دائرة في النقطة P. إذا كان PA = ${pr.pa} سم و PB = ${pr.pb} سم و PC = ${pr.pc} سم، فما طول PD؟`,
      promptEn: `Two chords AB and CD intersect inside a circle at P. If PA = ${pr.pa} cm, PB = ${pr.pb} cm, and PC = ${pr.pc} cm, what is PD?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: "تقاطع وترين داخل دائرة",
        preserveLtrCoordinates: true,
        data: { badgeAr: "قوة النقطة (تقاطع الوترين)", badgeEn: "Intersecting Chords", lines: [`PA × PB = PC × PD`, `${pr.pa} × ${pr.pb} = ${pr.pc} × PD`] },
      },
      options,
      correctOptionId,
      parameters: pr,
      summaryAr: `PD = (${pr.pa} × ${pr.pb}) ÷ ${pr.pc} = ${pr.pd} سم.`,
      summaryEn: `PD = (${pr.pa} × ${pr.pb}) ÷ ${pr.pc} = ${pr.pd} cm.`,
      stepsAr: [`PA · PB = PC · PD ← PD = ${pr.pa * pr.pb} ÷ ${pr.pc} = ${pr.pd} سم.`],
      stepsEn: [`PD = ${pr.pa * pr.pb} ÷ ${pr.pc} = ${pr.pd} cm.`],
      hintsAr: ["حاصل ضرب جزأي الوتر الأول = حاصل ضرب جزأي الوتر الثاني.", `احسب ${pr.pa} × ${pr.pb}.`, `اقسم على ${pr.pc}.`],
      hintsEn: ["PA × PB = PC × PD.", `Compute ${pr.pa * pr.pb}.`, `Divide by ${pr.pc}.`],
    };
  },
  solve: (p) => String(((p.pa as number) * (p.pb as number)) / (p.pc as number)),
});

// L5-J3-08: Sum of Reciprocals of Quadratic Roots
const L5_J3_08 = makeKangarooTemplate({
  templateId: "L5-J3-08",
  axis: "NUM",
  points: 3,
  build(rng) {
    const s = rng.pick([5, 7, 8, 9, 10, 11]);
    const pVal = rng.pick([4, 6, 8, 12].filter((v) => v !== s));
    const g = gcd(s, pVal);
    const ans = `${s / g}/${pVal / g}`;
    const dists = [`${pVal / g}/${s / g}`, `1/${s}`, `${s}/${pVal + 1}`, `1/${pVal}`, `${s + 1}/${pVal + 2}`].filter((x) => x !== ans);
    const { options, correctOptionId } = buildFiveChoiceOptions({
      rng,
      correct: { canonicalValue: ans, labelAr: ans, labelEn: ans },
      distractors: dists.map((x) => ({ canonicalValue: x, labelAr: x, labelEn: x })),
    });
    return {
      promptAr: `إذا كان r₁ و r₂ هما جذرا المعادلة x² − ${s}x + ${pVal} = 0، فما قيمة (1/r₁ + 1/r₂) في أبسط صورة؟`,
      promptEn: `If r₁ and r₂ are the roots of x² − ${s}x + ${pVal} = 0, find 1/r₁ + 1/r₂ in lowest terms.`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: "مجموع مقلوبي جذري المعادلة التربيعية",
        preserveLtrCoordinates: true,
        data: { badgeAr: "مجموع مقلوبي الجذرين", badgeEn: "Reciprocal Roots Sum", lines: [`x² − ${s}x + ${pVal} = 0`, `1/r₁ + 1/r₂ = ?`] },
      },
      options,
      correctOptionId,
      parameters: { s, pVal },
      summaryAr: `1/r₁ + 1/r₂ = (r₁ + r₂)/(r₁r₂) = ${s}/${pVal} = ${ans}.`,
      summaryEn: `(r₁ + r₂)/(r₁r₂) = ${s}/${pVal} = ${ans}.`,
      stepsAr: [`من فييتا: r₁ + r₂ = ${s} و r₁r₂ = ${pVal}.`, `نبسّط ${s}/${pVal} ← ${ans}.`],
      stepsEn: [`${s}/${pVal} = ${ans}.`],
      hintsAr: ["وحّد المقامات: (r₁ + r₂)/(r₁r₂).", "استخرج المجموع والضرب من المعادلة.", "بسّط الكسر!"],
      hintsEn: ["Combine fractions: (r₁ + r₂)/(r₁r₂).", "Use Vieta's formulas.", "Reduce to lowest terms."],
    };
  },
  solve: (p) => {
    const s = p.s as number;
    const pr = p.pVal as number;
    const g = gcd(s, pr);
    return `${s / g}/${pr / g}`;
  },
});

// L5-J3-09: Polynomial Remainder Theorem
const L5_J3_09 = makeKangarooTemplate({
  templateId: "L5-J3-09",
  axis: "NUM",
  points: 3,
  build(rng) {
    const a = rng.pick([2, 3]);
    const c2 = rng.int(1, 3);
    const c1 = rng.int(1, 5);
    const c0 = rng.int(1, 7);
    const rem = a ** 3 - c2 * a ** 2 + c1 * a + c0;
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: rem,
      pedagogicalDistractors: [rem - 2, rem + 2, rem + 4, c0, a ** 3 + c2 * a ** 2],
      minAllowed: 0,
      maxAllowed: 80,
    });
    return {
      promptAr: `ما باقي قسمة كثيرة الحدود P(x) = x³ − ${c2}x² + ${c1}x + ${c0} على (x − ${a})؟`,
      promptEn: `What is the remainder when P(x) = x³ − ${c2}x² + ${c1}x + ${c0} is divided by (x − ${a})?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `نظرية الباقي عند x = ${a}`,
        preserveLtrCoordinates: true,
        data: { badgeAr: "نظرية الباقي", badgeEn: "Remainder Theorem", lines: [`P(x) = x³ − ${c2}x² + ${c1}x + ${c0}`, `P(${a}) = ?`] },
      },
      options,
      correctOptionId,
      parameters: { a, c2, c1, c0 },
      summaryAr: `الباقي = P(${a}) = ${rem}.`,
      summaryEn: `Remainder = P(${a}) = ${rem}.`,
      stepsAr: [`نعوّض x = ${a}: ${a ** 3} − ${c2 * a ** 2} + ${c1 * a} + ${c0} = ${rem}.`],
      stepsEn: [`P(${a}) = ${rem}.`],
      hintsAr: [`استخدم نظرية الباقي: الباقي = P(${a}).`, `عوّض x = ${a} مباشرةً.`, "انتبه للإشارات."],
      hintsEn: [`Evaluate P(${a}).`, "Substitute directly.", "Watch signs carefully."],
    };
  },
  solve: (p) => {
    const a = p.a as number;
    return String(a ** 3 - (p.c2 as number) * a ** 2 + (p.c1 as number) * a + (p.c0 as number));
  },
});

// L5-J3-10: Counting Non-Empty Subsets
const L5_J3_10 = makeKangarooTemplate({
  templateId: "L5-J3-10",
  axis: "COM",
  points: 3,
  build(rng) {
    const n = rng.pick([4, 5, 6, 7]);
    const ans = (1 << n) - 1;
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [1 << n, n * n, ans - 1, ans + 2, n * (n - 1)],
      minAllowed: 10,
      maxAllowed: 140,
    });
    return {
      promptAr: `كم مجموعةً جزئيةً غير فارغةٍ يمكن تكوينها من مجموعةٍ تحتوي على ${n} عناصر مختلفة؟`,
      promptEn: `How many NON-EMPTY subsets does a set of ${n} distinct elements have?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `حساب المجموعات الجزئية غير الفارغة`,
        preserveLtrCoordinates: true,
        data: { badgeAr: "المجموعات الجزئية", badgeEn: "Counting Subsets", lines: [`|S| = ${n}`, `2^${n} − 1 = ?`] },
      },
      options,
      correctOptionId,
      parameters: { n },
      summaryAr: `2^${n} − 1 = ${1 << n} − 1 = ${ans}.`,
      summaryEn: `2^${n} − 1 = ${ans}.`,
      stepsAr: [`إجمالي المجموعات الجزئية = 2^${n} = ${1 << n}، ونطرح المجموعة الفارغة ← ${ans}.`],
      stepsEn: [`Total = 2^${n} = ${1 << n}; exclude ∅ → ${ans}.`],
      hintsAr: ["كل عنصر إما داخل المجموعة أو خارجها ← 2^n.", `احسب 2^${n}.`, "اطرح 1 لاستبعاد المجموعة الفارغة."],
      hintsEn: ["2^n total subsets.", `Compute 2^${n}.`, "Subtract 1 for the empty set."],
    };
  },
  solve: (p) => String((1 << (p.n as number)) - 1),
});

// L5-J3-11: Finite Geometric Series Sum (Powers of 2)
const L5_J3_11 = makeKangarooTemplate({
  templateId: "L5-J3-11",
  axis: "NUM",
  points: 3,
  build(rng) {
    const k = rng.pick([5, 6, 7, 8]);
    const ans = (1 << (k + 1)) - 1;
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [1 << (k + 1), (1 << k) - 1, ans - 2, ans + 2, (1 << k) + 1],
      minAllowed: 30,
      maxAllowed: 600,
    });
    return {
      promptAr: `ما ناتج مجموع قوى العدد 2 التالية: 1 + 2 + 4 + 8 + ... + ${1 << k}؟`,
      promptEn: `What is 1 + 2 + 4 + 8 + ... + ${1 << k}?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `مجموع قوى العدد 2 حتى ${1 << k}`,
        preserveLtrCoordinates: true,
        data: { badgeAr: "مجموع المتسلسلة الهندسية", badgeEn: "Geometric Sum", lines: [`1 + 2 + 4 + ... + ${1 << k} = ?`] },
      },
      options,
      correctOptionId,
      parameters: { k },
      summaryAr: `المجموع = 2^${k + 1} − 1 = ${ans}.`,
      summaryEn: `2^${k + 1} − 1 = ${ans}.`,
      stepsAr: [`المجموع = (2 × ${1 << k}) − 1 = ${ans}.`],
      stepsEn: [`2 × ${1 << k} − 1 = ${ans}.`],
      hintsAr: ["1+2+4 = 7 = 8−1!", "المجموع = ضعف الحد الأخير − 1.", `احسب ${2 * (1 << k)} − 1.`],
      hintsEn: ["Notice 1+2+4 = 8−1!", "Sum = 2 × last − 1.", `Compute ${2 * (1 << k)} − 1.`],
    };
  },
  solve: (p) => String((1 << ((p.k as number) + 1)) - 1),
});

// L5-J3-12: Circle Sector Area
const L5_J3_12 = makeKangarooTemplate({
  templateId: "L5-J3-12",
  axis: "MEA",
  points: 3,
  build(rng) {
    const theta = rng.pick([45, 60, 72, 90, 120]);
    const safeArea = theta === 45 ? 72 : theta === 72 ? 60 : rng.pick([36, 72, 120, 180]);
    const ans = (safeArea * theta) / 360;
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [ans * 2, Math.max(1, Math.round(ans / 2)), ans + 3, ans - 3, safeArea - ans],
      minAllowed: 3,
      maxAllowed: 150,
      formatAr: (n) => `${n} سم²`,
      formatEn: (n) => `${n} cm²`,
    });
    return {
      promptAr: `دائرة مساحتها الكلية ${safeArea} سم². ما مساحة قطاع دائري فيها زاويته المركزية ${theta}°؟`,
      promptEn: `A circle has area ${safeArea} cm². What is the area of a sector with central angle ${theta}°?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `قطاع دائري زاويته ${theta} درجة`,
        preserveLtrCoordinates: true,
        data: { badgeAr: "القطاع الدائري", badgeEn: "Circle Sector", lines: [`Circle Area = ${safeArea} cm²`, `Angle = ${theta}° ⇒ Sector = ?`] },
      },
      options,
      correctOptionId,
      parameters: { safeArea, theta },
      summaryAr: `(${theta}/360) × ${safeArea} = ${ans} سم².`,
      summaryEn: `(${theta}/360) × ${safeArea} = ${ans} cm².`,
      stepsAr: [`نسبة القطاع = ${theta}/360 = 1/${360 / theta}.`, `المساحة = ${safeArea} ÷ ${360 / theta} = ${ans} سم².`],
      stepsEn: [`(${theta}/360) × ${safeArea} = ${ans} cm².`],
      hintsAr: [`360° ÷ ${theta}° = ${360 / theta}.`, `اقسم ${safeArea} على ${360 / theta}.`, "مساحة القطاع = (θ/360) × المساحة الكلية."],
      hintsEn: [`360° ÷ ${theta}° = ${360 / theta}.`, `Divide ${safeArea} by ${360 / theta}.`, "Use (θ/360) × Area."],
    };
  },
  solve: (p) => String(((p.safeArea as number) * (p.theta as number)) / 360),
});

export const L5_TIER3_GENERATORS: readonly TemplateGeneratorModule[] = [
  L5_J3_01,
  L5_J3_02,
  L5_J3_03,
  L5_J3_04,
  L5_J3_05,
  L5_J3_06,
  L5_J3_07,
  L5_J3_08,
  L5_J3_09,
  L5_J3_10,
  L5_J3_11,
  L5_J3_12,
];
