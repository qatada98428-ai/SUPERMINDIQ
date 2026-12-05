/**
 * SUPER MIND CHALLENGE — Level 5 (Junior — Grades 9 & 10 / الثالث المتوسط والأول الثانوي)
 * 12 Distinct Hard (5-Point) Kangaroo Junior Generators (L5-J5-01 .. L5-J5-12)
 */

import type { TemplateGeneratorModule } from "../../types";
import { buildFiveNumericOptions, makeKangarooTemplate } from "../upper-factory";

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

function eulerPhi(n: number): number {
  let c = 0;
  for (let i = 1; i <= n; i++) if (gcd(i, n) === 1) c++;
  return c;
}

function comb(n: number, k: number): number {
  let r = 1;
  for (let i = 1; i <= k; i++) r = (r * (n - k + i)) / i;
  return Math.round(r);
}

// L5-J5-01: Functional Equation f(x) + 2f(1 - x) = 3x + c => solve f(k)
const L5_J5_01 = makeKangarooTemplate({
  templateId: "L5-J5-01",
  axis: "LOG",
  points: 5,
  build(rng) {
    // f(x) + 2f(1 - x) = 3x + c
    // Substitute 1 - x: f(1 - x) + 2f(x) = 3(1 - x) + c = 3 - 3x + c
    // Multiply 2nd by 2 and subtract 1st: 3f(x) = 6 - 6x + 2c - 3x - c = 6 + c - 9x => f(x) = (6 + c)/3 - 3x!
    // Pick c divisible by 3 -> c in {3, 6, 9, 12}!
    const c = rng.pick([3, 6, 9, 12]);
    const k = rng.pick([0, 1, 2, -1]);
    const ans = (6 + c) / 3 - 3 * k;
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [ans - 2, ans + 2, ans + 3, 3 * k + c, -ans],
      minAllowed: -12,
      maxAllowed: 20,
    });
    return {
      promptAr: `إذا حقّقت الدالة f الشرط f(x) + 2f(1 − x) = 3x + ${c} لكل عدد حقيقي x، فما قيمة f(${k})؟`,
      promptEn: `A function f satisfies f(x) + 2f(1 − x) = 3x + ${c} for all real x. Find f(${k}).`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `معادلة دالية f(x) + 2f(1-x) = 3x + ${c}`,
        preserveLtrCoordinates: true,
        data: { badgeAr: "المعادلات الدالية", badgeEn: "Functional Equation", lines: [`f(x) + 2f(1 − x) = 3x + ${c}`, `f(${k}) = ?`] },
      },
      options,
      correctOptionId,
      parameters: { c, k },
      summaryAr: `بالتعويض بـ x = ${k} و x = ${1 - k} نحصل على نظام معادلتين في f(${k}) و f(${1 - k})، وحلّه يعطي f(${k}) = ${ans}.`,
      summaryEn: `Plugging x = ${k} and x = ${1 - k} forms a 2×2 linear system giving f(${k}) = ${ans}.`,
      stepsAr: [
        `نعوّض x = ${k}: f(${k}) + 2f(${1 - k}) = ${3 * k + c}.`,
        `نعوّض x = ${1 - k}: f(${1 - k}) + 2f(${k}) = ${3 * (1 - k) + c}.`,
        `نضرب الثانية في 2 ونطرح الأولى: 3f(${k}) = ${3 * ans} ← f(${k}) = ${ans}.`,
      ],
      stepsEn: [`Plug x = ${k} and x = ${1 - k}, eliminate f(${1 - k}) → f(${k}) = ${ans}.`],
      hintsAr: [`عوّض مرةً بـ x = ${k} ومرةً أخرى بـ x = ${1 - k}!`, "ستحصل على معادلتين خطيتين في مجهولين فقط هما f(k) و f(1−k).", "احذف f(1−k) لتجد f(k)."],
      hintsEn: [`Substitute x = ${k} and x = ${1 - k}.`, "Solve the resulting 2×2 system for f(k) and f(1−k).", "Eliminate f(1−k)!"],
    };
  },
  solve: (p) => String((6 + (p.c as number)) / 3 - 3 * (p.k as number)),
});

// L5-J5-02: Count Integer Solutions to Quadratic Inequality (x - r1)(x - r2) < 0
const L5_J5_02 = makeKangarooTemplate({
  templateId: "L5-J5-02",
  axis: "NUM",
  points: 5,
  build(rng) {
    const r1 = rng.int(-3, 2);
    const span = rng.int(5, 11);
    const r2 = r1 + span;
    const s = r1 + r2;
    const pr = r1 * r2;
    const ans = span - 1; // strictly between r1 and r2!
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [span, span + 1, ans - 1, ans + 2, r2],
      minAllowed: 2,
      maxAllowed: 18,
    });
    const bTerm = s === 0 ? "" : s > 0 ? ` − ${s}x` : ` + ${Math.abs(s)}x`;
    const cTerm = pr === 0 ? "" : pr > 0 ? ` + ${pr}` : ` − ${Math.abs(pr)}`;
    const expr = `x²${bTerm}${cTerm} < 0`;
    return {
      promptAr: `كم عدداً صحيحاً x يحقّق المتباينة التربيعية: ${expr}؟`,
      promptEn: `How many integers x satisfy the quadratic inequality ${expr}?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `متباينة تربيعية ${expr}`,
        preserveLtrCoordinates: true,
        data: { badgeAr: "المتباينات التربيعية", badgeEn: "Quadratic Inequality", lines: [expr, "Count integer solutions x"] },
      },
      options,
      correctOptionId,
      parameters: { r1, r2 },
      summaryAr: `بتحليل المتباينة (x − (${r1}))(x − (${r2})) < 0 نجد ${r1} < x < ${r2}، وعدد الأعداد الصحيحة بينهما = ${ans}.`,
      summaryEn: `Roots are ${r1} and ${r2}; integers strictly between them: ${r2} − ${r1} − 1 = ${ans}.`,
      stepsAr: [`نحلّل العبارة التربيعية لإيجاد الجذرين: r₁ = ${r1} و r₂ = ${r2}.`, `تكون القيمة سالبة تماماً بين الجذرين: ${r1} < x < ${r2}.`, `عدد الأعداد الصحيحة المحصورة = ${r2} − ${r1} − 1 = ${ans}.`],
      stepsEn: [`Factor to get roots ${r1} and ${r2}.`, `Integers strictly in (${r1}, ${r2}): ${ans}.`],
      hintsAr: ["حلّل العبارة التربيعية إلى عاملين لإيجاد الجذرين!", "المتباينة (< 0) تتحقق strictly بين الجذرين (دون تضمين الطرفين).", `عدد الأعداد الصحيحة المحصورة بين a و b هو (b − a − 1).`],
      hintsEn: ["Factor the quadratic to find its two roots.", "Strict '< 0' excludes both roots.", "Count integers strictly between them: r₂ − r₁ − 1."],
    };
  },
  solve: (p) => String((p.r2 as number) - (p.r1 as number) - 1),
});

// L5-J5-03: Angle Bisector Theorem (BD / DC = AB / AC)
const L5_J5_03 = makeKangarooTemplate({
  templateId: "L5-J5-03",
  axis: "SPA",
  points: 5,
  build(rng) {
    const presets = [
      { ab: 6, ac: 9, bc: 10, bd: 4 },
      { ab: 8, ac: 12, bc: 15, bd: 6 },
      { ab: 9, ac: 15, bc: 16, bd: 6 },
      { ab: 10, ac: 15, bc: 20, bd: 8 },
      { ab: 6, ac: 12, bc: 15, bd: 5 },
    ];
    const pr = rng.pick(presets);
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: pr.bd,
      pedagogicalDistractors: [pr.bc - pr.bd, pr.bc / 2, pr.bd - 1, pr.bd + 1, pr.bd + 2],
      minAllowed: 2,
      maxAllowed: 18,
      formatAr: (n) => `${n} سم`,
      formatEn: (n) => `${n} cm`,
    });
    return {
      promptAr: `في المثلث ABC، أطوال الأضلاع AB = ${pr.ab} سم و AC = ${pr.ac} سم و BC = ${pr.bc} سم. رُسم منصف الزاوية A فقطع الضلع BC في النقطة D. ما طول القطعة BD؟`,
      promptEn: `In triangle ABC, AB = ${pr.ab} cm, AC = ${pr.ac} cm, and BC = ${pr.bc} cm. The angle bisector of ∠A meets BC at D. Find the length of BD.`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `نظرية منصف الزاوية في مثلث أضلاعه ${pr.ab} و ${pr.ac} و ${pr.bc}`,
        preserveLtrCoordinates: true,
        data: { badgeAr: "نظرية منصف الزاوية", badgeEn: "Angle Bisector Theorem", lines: [`AB = ${pr.ab} , AC = ${pr.ac} , BC = ${pr.bc}`, `BD / DC = AB / AC  ⇒  BD = ?`] },
      },
      options,
      correctOptionId,
      parameters: pr,
      summaryAr: `بحسب نظرية منصف الزاوية: BD = BC × AB / (AB + AC) = ${pr.bc} × ${pr.ab} / ${pr.ab + pr.ac} = ${pr.bd} سم.`,
      summaryEn: `BD = ${pr.bc} × ${pr.ab} / (${pr.ab} + ${pr.ac}) = ${pr.bd} cm.`,
      stepsAr: [`منصف الزاوية يقسم الضلع المقابل بنسبة الضلعين المجاورين: BD : DC = ${pr.ab} : ${pr.ac}.`, `مجموع الأجزاء = ${pr.ab + pr.ac} ← BD = (${pr.ab} ÷ ${pr.ab + pr.ac}) × ${pr.bc} = ${pr.bd} سم.`],
      stepsEn: [`BD : DC = ${pr.ab} : ${pr.ac} → BD = ${pr.bd} cm.`],
      hintsAr: ["منصف الزاوية يقسم الضلع BC بنفس نسبة AB : AC!", `احسب BD = ${pr.bc} × ${pr.ab} ÷ (${pr.ab} + ${pr.ac}).`, "تأكّد أن BD أصغر من DC لأن AB أصغر من AC."],
      hintsEn: ["BD / DC = AB / AC!", `Compute ${pr.bc} × ${pr.ab} / (${pr.ab} + ${pr.ac}).`, "Verify BD + DC = BC."],
    };
  },
  solve: (p) => String(((p.bc as number) * (p.ab as number)) / ((p.ab as number) + (p.ac as number))),
});

// L5-J5-04: Euler's Totient Function φ(n) — Coprime Count
const L5_J5_04 = makeKangarooTemplate({
  templateId: "L5-J5-04",
  axis: "NUM",
  points: 5,
  build(rng) {
    const n = rng.pick([24, 30, 36, 40, 42, 48, 60]);
    const ans = eulerPhi(n);
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [ans - 2, ans + 2, ans + 4, n / 2, ans / 2],
      minAllowed: 4,
      maxAllowed: 36,
    });
    return {
      promptAr: `كم عدداً صحيحاً موجباً أصغر من ${n} يكون أوّلياً نسبياً مع ${n} (أي القاسم المشترك الأكبر بينه وبين ${n} يساوي 1)؟`,
      promptEn: `How many positive integers less than ${n} are relatively prime to ${n} (i.e., gcd(k, ${n}) = 1)?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `حساب دالة أويلر φ(${n})`,
        preserveLtrCoordinates: true,
        data: { badgeAr: "الأعداد الأولية نسبياً (دالة أويلر)", badgeEn: "Euler's Totient φ(n)", lines: [`1 ≤ k < ${n}  ,  gcd(k, ${n}) = 1`, `φ(${n}) = ?`] },
      },
      options,
      correctOptionId,
      parameters: { n },
      summaryAr: `بحساب دالة أويلر φ(${n}) باستبعاد مضاعفات العوامل الأولية للعدد ${n} نجد بالضبط ${ans} عدداً.`,
      summaryEn: `By Euler's Totient formula, φ(${n}) = ${ans}.`,
      stepsAr: [`نحلّل ${n} إلى عوامله الأولية المختلفة p₁, p₂, ...`, `نطبّق φ(n) = n × ∏(1 − 1/pᵢ) فنحصل على φ(${n}) = ${ans}.`],
      stepsEn: [`Using φ(n) = n ∏(1 − 1/p) over distinct prime factors of ${n} gives ${ans}.`],
      hintsAr: [`أوجد العوامل الأولية المختلفة للعدد ${n} أولاً.`, "استخدم صيغة أويلر: n × (1 − 1/p₁) × (1 − 1/p₂) ...", "لا تنسَ أن العدد 1 يُعدّ أولياً نسبياً مع أي عدد!"],
      hintsEn: [`Find the distinct prime factors of ${n}.`, "Apply φ(n) = n ∏(1 − 1/p).", "Remember gcd(1, n) = 1 counts!"],
    };
  },
  solve: (p) => String(eulerPhi(p.n as number)),
});

// L5-J5-05: AM-GM Inequality Minimum of ax + b/x for x > 0
const L5_J5_05 = makeKangarooTemplate({
  templateId: "L5-J5-05",
  axis: "NUM",
  points: 5,
  build(rng) {
    const presets = [
      { a: 1, b: 9, min: 6 },
      { a: 1, b: 16, min: 8 },
      { a: 4, b: 9, min: 12 },
      { a: 2, b: 8, min: 8 },
      { a: 3, b: 12, min: 12 },
      { a: 4, b: 25, min: 20 },
    ];
    const pr = rng.pick(presets);
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: pr.min,
      pedagogicalDistractors: [pr.min / 2, pr.a + pr.b, pr.min - 2, pr.min + 2, pr.min + 4],
      minAllowed: 3,
      maxAllowed: 35,
    });
    return {
      promptAr: `لجميع الأعداد الحقيقية الموجبة x > 0، ما أصغر قيمة ممكنة للمقدار (${pr.a === 1 ? "" : pr.a}x + ${pr.b}/x)؟`,
      promptEn: `Over all positive real numbers x > 0, what is the MINIMUM value of ${pr.a === 1 ? "" : pr.a}x + ${pr.b}/x?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `القيمة الصغرى بمتباينة الوسط الحسابي والهندسي`,
        preserveLtrCoordinates: true,
        data: { badgeAr: "متباينة الوسط الحسابي والهندسي (AM–GM)", badgeEn: "AM–GM Inequality", lines: [`x > 0`, `min (${pr.a === 1 ? "" : pr.a}x + ${pr.b}/x) = ?`] },
      },
      options,
      correctOptionId,
      parameters: pr,
      summaryAr: `بمتباينة AM–GM: (${pr.a}x + ${pr.b}/x) ≥ 2√(${pr.a} × ${pr.b}) = ${pr.min}.`,
      summaryEn: `By AM–GM: ${pr.a}x + ${pr.b}/x ≥ 2√(${pr.a}·${pr.b}) = ${pr.min}.`,
      stepsAr: [`بمتباينة AM–GM للحدين الموجبين: (${pr.a}x + ${pr.b}/x) / 2 ≥ √(${pr.a}x · ${pr.b}/x) = √${pr.a * pr.b} = ${pr.min / 2}.`, `إذن القيمة الصغرى = 2 × ${pr.min / 2} = ${pr.min}.`],
      stepsEn: [`AM–GM gives ≥ 2√(${pr.a * pr.b}) = ${pr.min}.`],
      hintsAr: ["طبّق متباينة الوسط الحسابي والهندسي: u + v ≥ 2√(uv)!", `لاحظ أن x يختصر تماماً في حاصل الضرب (${pr.a}x)(${pr.b}/x) = ${pr.a * pr.b}!`, `احسب 2 × √${pr.a * pr.b}.`],
      hintsEn: ["Apply AM–GM: u + v ≥ 2√(uv)!", `x cancels in the product: ${pr.a * pr.b}.`, `Compute 2√${pr.a * pr.b}.`],
    };
  },
  solve: (p) => String(Math.round(2 * Math.sqrt((p.a as number) * (p.b as number)))),
});

// L5-J5-06: Non-Adjacent Selection on a Line (C(n - k + 1, k))
const L5_J5_06 = makeKangarooTemplate({
  templateId: "L5-J5-06",
  axis: "COM",
  points: 5,
  build(rng) {
    const n = rng.pick([7, 8, 9]);
    const k = 3;
    const ans = comb(n - k + 1, k);
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [comb(n, k), comb(n - 1, k), ans - 4, ans + 5, ans + 10],
      minAllowed: 6,
      maxAllowed: 84,
    });
    return {
      promptAr: `في صفٍّ من ${n} مقاعد متجاورة، بكم طريقةً يمكن اختيار 3 مقاعد بحيث لا يكون أي مقعدين مختارين متجاورين أبداً؟`,
      promptEn: `From a row of ${n} chairs, in how many ways can we choose 3 chairs so that NO TWO chosen chairs are adjacent?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `اختيار 3 مقاعد غير متجاورة من ${n} مقاعد`,
        preserveLtrCoordinates: true,
        data: { badgeAr: "الاختيار غير المتجاور", badgeEn: "Non-Adjacent Selection", lines: [`Choose 3 of ${n} chairs (no neighbors)`, `= C(${n} − 3 + 1, 3) = ?`] },
      },
      options,
      correctOptionId,
      parameters: { n, k },
      summaryAr: `نضع المقاعد المختارة الـ 3 في فجوات المقاعد الـ (${n - k}) غير المختارة: C(${n - k + 1}, ${k}) = ${ans}.`,
      summaryEn: `C(${n - k + 1}, ${k}) = ${ans} ways.`,
      stepsAr: [`يبقى (${n - k}) مقاعد غير مختارة، وتصنع حولها (${n - k + 1}) فجوة صالحة.`, `نختار منها ${k} فجوات للمقاعد المختارة: C(${n - k + 1}, ${k}) = ${ans}.`],
      stepsEn: [`Place ${k} chosen chairs into the ${n - k + 1} gaps of the ${n - k} unchosen chairs: C(${n - k + 1}, ${k}) = ${ans}.`],
      hintsAr: [`ضع المقاعد غير المختارة (${n - k}) أولاً، وعدّ الفجوات الممكنة بينها وعلى طرفيها (${n - k + 1}).`, `اختر ${k} فجوات من أصل ${n - k + 1} بالتوافيق!`, `احسب C(${n - k + 1}, ${k}).`],
      hintsEn: [`Line up the ${n - k} empty chairs → ${n - k + 1} gaps.`, `Choose ${k} gaps using combinations!`, `Compute C(${n - k + 1}, ${k}).`],
    };
  },
  solve: (p) => String(comb((p.n as number) - (p.k as number) + 1, p.k as number)),
});

// L5-J5-07: Inscribed Square Area Inside a Circle of Radius R (Area = 2R²)
const L5_J5_07 = makeKangarooTemplate({
  templateId: "L5-J5-07",
  axis: "SPA",
  points: 5,
  build(rng) {
    const r = rng.pick([4, 5, 6, 7, 8, 10]);
    const area = 2 * r * r;
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: area,
      pedagogicalDistractors: [r * r, 4 * r * r, area - 4, area + 4, 8 * r],
      minAllowed: 16,
      maxAllowed: 250,
      formatAr: (n) => `${n} سم²`,
      formatEn: (n) => `${n} cm²`,
    });
    return {
      promptAr: `رُسم مربع تقع رؤوسه الأربعة تماماً على محيط دائرة نصف قطرها ${r} سم. ما مساحة هذا المربع؟`,
      promptEn: `A square is inscribed inside a circle of radius ${r} cm (all 4 corners lie on the circle). What is the area of the square?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `مربع محاط بدائرة نصف قطرها ${r} سم`,
        preserveLtrCoordinates: true,
        data: { badgeAr: "المربع المحاط بدائرة", badgeEn: "Inscribed Square in Circle", lines: [`Circle radius R = ${r} cm`, `Square diagonal = 2R = ${2 * r} cm`, `Square Area = ?`] },
      },
      options,
      correctOptionId,
      parameters: { r },
      summaryAr: `قطر المربع = قطر الدائرة = ${2 * r} سم، ومساحة المربع = ½ × (القطر)² = 2R² = ${area} سم².`,
      summaryEn: `Diagonal d = ${2 * r}, so area = d²/2 = 2R² = ${area} cm².`,
      stepsAr: [`قطر المربع يساوي قطر الدائرة = 2 × ${r} = ${2 * r} سم.`, `مساحة المربع = نصف مربع قطره = (${2 * r})² ÷ 2 = ${area} سم².`],
      stepsEn: [`Area = (2R)² / 2 = 2R² = ${area} cm².`],
      hintsAr: ["قطر المربع المرسوم داخل دائرة يساوي قطر الدائرة (2R)!", "مساحة المربع = ½ × (القطر)².", `احسب 2 × ${r}².`],
      hintsEn: ["The square's diagonal equals the circle's diameter 2R!", "Area of a square = ½ d².", `Compute 2 × ${r}².`],
    };
  },
  solve: (p) => String(2 * (p.r as number) ** 2),
});

// L5-J5-08: Sum of Coefficients of Polynomial (ax - b)^n (Set x = 1)
const L5_J5_08 = makeKangarooTemplate({
  templateId: "L5-J5-08",
  axis: "NUM",
  points: 5,
  build(rng) {
    const presets = [
      { a: 5, b: 3, n: 4, ans: 16 },
      { a: 5, b: 3, n: 5, ans: 32 },
      { a: 4, b: 1, n: 4, ans: 81 },
      { a: 7, b: 5, n: 6, ans: 64 },
      { a: 6, b: 3, n: 3, ans: 27 },
    ];
    const pr = rng.pick(presets);
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: pr.ans,
      pedagogicalDistractors: [pr.a ** pr.n - pr.b ** pr.n, pr.ans * 2, pr.ans / 2, pr.ans - 1, (pr.a - pr.b) * pr.n],
      minAllowed: 4,
      maxAllowed: 200,
    });
    return {
      promptAr: `ما مجموع جميع المعاملات في مفكوك كثيرة الحدود P(x) = (${pr.a}x − ${pr.b})^${pr.n}؟`,
      promptEn: `What is the SUM of all coefficients in the expansion of P(x) = (${pr.a}x − ${pr.b})^${pr.n}?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `مجموع معاملات كثيرة الحدود (${pr.a}x - ${pr.b}) أس ${pr.n}`,
        preserveLtrCoordinates: true,
        data: { badgeAr: "مجموع معاملات كثيرة الحدود", badgeEn: "Sum of Coefficients", lines: [`P(x) = (${pr.a}x − ${pr.b})^${pr.n}`, `Sum of coefficients = P(1) = ?`] },
      },
      options,
      correctOptionId,
      parameters: pr,
      summaryAr: `مجموع معاملات أي كثيرة حدود يساوي P(1) = (${pr.a} − ${pr.b})^${pr.n} = ${pr.a - pr.b}^${pr.n} = ${pr.ans}.`,
      summaryEn: `Plug x = 1: (${pr.a} − ${pr.b})^${pr.n} = ${pr.ans}.`,
      stepsAr: [`نعوّض x = 1 في كثيرة الحدود للحصول على مجموع جميع المعاملات دون فكّ القوس!`, `P(1) = (${pr.a}(1) − ${pr.b})^${pr.n} = ${pr.a - pr.b}^${pr.n} = ${pr.ans}.`],
      stepsEn: [`P(1) = (${pr.a} − ${pr.b})^${pr.n} = ${pr.ans}.`],
      hintsAr: ["لا تفكّ القوس أبداً! كيف تحصل على مجموع معاملات aₙxⁿ + ... + a₁x + a₀؟", "عوّض x = 1 في P(x)!", `احسب (${pr.a} − ${pr.b})^${pr.n}.`],
      hintsEn: ["Never expand! Set x = 1 in P(x)!", `Compute (${pr.a} − ${pr.b})^${pr.n}.`, "That directly equals the sum of all coefficients!"],
    };
  },
  solve: (p) => String(((p.a as number) - (p.b as number)) ** (p.n as number)),
});

// L5-J5-09 (Kangaroo Student 2021): Sum of Last Two Digits of Symmetric Product
const L5_J5_09 = makeKangarooTemplate({
  templateId: "L5-J5-09",
  axis: "NUM",
  points: 5,
  build(rng) {
    // 1·2·...·k·...·2·1 for k=4 (144 -> 4+4=8), k=5 (2880 -> 8+0=8), k=6 (86400 -> 0), or k! * m!
    const presets = [
      { expr: "1 × 2 × 3 × 4 × 5 × 4 × 3 × 2 × 1", val: 2880, ans: 8 },
      { expr: "1 × 2 × 3 × 4 × 3 × 2 × 1", val: 144, ans: 8 },
      { expr: "1 × 2 × 3 × 4 × 5 × 3 × 2 × 1", val: 720, ans: 2 },
      { expr: "1 × 2 × 3 × 4 × 5 × 2 × 1", val: 240, ans: 4 },
      { expr: "2 × 3 × 4 × 5 × 3 × 2", val: 720, ans: 2 },
    ];
    const pr = rng.pick(presets);
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: pr.ans,
      pedagogicalDistractors: [pr.ans + 2, pr.ans + 4, Math.max(1, pr.ans - 2), 6, 10],
      minAllowed: 1,
      maxAllowed: 18,
    });
    return {
      promptAr: `ما مجموع آخر رقمين (العشرات والآحاد) في ناتج الضرب:\n${pr.expr}؟`,
      promptEn: `What is the sum of the LAST TWO digits of the product ${pr.expr}?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `إيجاد مجموع آخر رقمين لحاصل ضرب`,
        preserveLtrCoordinates: true,
        data: { badgeAr: "مجموع آخر رقمين", badgeEn: "Last Two Digits Sum", lines: [pr.expr, "Tens + Ones = ?"] },
      },
      options,
      correctOptionId,
      parameters: { val: pr.val },
      summaryAr: `ناتج الضرب = ${pr.val}، وآخر رقمين فيه هما (${Math.floor((pr.val % 100) / 10)} و ${pr.val % 10}) ومجموعهما = ${pr.ans}.`,
      summaryEn: `Product = ${pr.val}; last two digits sum to ${pr.ans}.`,
      stepsAr: [`نحسب حاصل الضرب بتجميع الأزواج السهلة: الناتج = ${pr.val}.`, `آخر رقمين هما ${Math.floor((pr.val % 100) / 10)} و ${pr.val % 10} ← المجموع = ${pr.ans}.`],
      stepsEn: [`Product = ${pr.val} → last two digits sum to ${pr.ans}.`],
      hintsAr: ["اجمع العوامل 2 × 5 = 10 أولاً لتسهيل الضرب!", "اضرب بقية الأعداد ثم انظر لرقمي الآحاد والعشرات.", "اجمع رقمي الآحاد والعشرات معاً."],
      hintsEn: ["Group 2 × 5 = 10 first!", "Multiply the remaining factors carefully.", "Add the tens and ones digits."],
    };
  },
  solve: (p) => {
    const v = (p.val as number) % 100;
    return String(Math.floor(v / 10) + (v % 10));
  },
});

// L5-J5-10: Chinese Remainder Theorem Small System
function solveCrt357(r3: number, r5: number, r7: number): number {
  for (let x = 1; x <= 105; x++) {
    if (x % 3 === r3 && x % 5 === r5 && x % 7 === r7) return x;
  }
  return -1;
}

const L5_J5_10 = makeKangarooTemplate({
  templateId: "L5-J5-10",
  axis: "NUM",
  points: 5,
  build(rng) {
    const target = rng.pick([23, 38, 47, 52, 58, 67, 74, 83]);
    const r3 = target % 3;
    const r5 = target % 5;
    const r7 = target % 7;
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: target,
      pedagogicalDistractors: [target - 5, target + 5, target - 7, target + 7, target + 15],
      minAllowed: 10,
      maxAllowed: 104,
    });
    return {
      promptAr: `ما أصغر عددٍ صحيحٍ موجبٍ يترك الباقي ${r3} عند قسمته على 3، والباقي ${r5} عند قسمته على 5، والباقي ${r7} عند قسمته على 7؟`,
      promptEn: `What is the SMALLEST positive integer leaving remainder ${r3} when divided by 3, ${r5} when divided by 5, and ${r7} when divided by 7?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `نظرية الباقي الصينية للأعداد 3 و 5 و 7`,
        preserveLtrCoordinates: true,
        data: { badgeAr: "نظرية الباقي الصينية", badgeEn: "Chinese Remainder Theorem", lines: [`x ≡ ${r3} (mod 3)`, `x ≡ ${r5} (mod 5)`, `x ≡ ${r7} (mod 7)`] },
      },
      options,
      correctOptionId,
      parameters: { r3, r5, r7 },
      summaryAr: `العدد الوحيد الأصغر من 105 الذي يحقق البواقي الثلاثة معاً هو ${target}.`,
      summaryEn: `The smallest positive integer satisfying all three congruences is ${target}.`,
      stepsAr: [
        `نتحقّق من مضاعفات 7 زائد ${r7} حتى يوافق الباقي ${r5} عند القسمة على 5 والباقي ${r3} عند القسمة على 3.`,
        `العدد ${target} يحقق: ${target} = 3×${Math.floor(target / 3)}+${r3}، و 5×${Math.floor(target / 5)}+${r5}، و 7×${Math.floor(target / 7)}+${r7}.`,
      ],
      stepsEn: [`Check ${target}: mod 3 = ${r3}, mod 5 = ${r5}, mod 7 = ${r7}.`],
      hintsAr: [`ابدأ بالشرط الأسرع: الباقي ${r5} عند القسمة على 5 يعني رقم الآحاد هو ${r5} أو ${r5 + 5}!`, `تحقّق من باقي القسمة على 7 للخيارات المتبقية.`, `تحقّق أخيراً من باقي القسمة على 3.`],
      hintsEn: [`Mod 5 = ${r5} fixes the last digit to ${r5} or ${r5 + 5}!`, `Filter by mod 7 = ${r7}.`, `Confirm mod 3 = ${r3}.`],
    };
  },
  solve: (p) => String(solveCrt357(p.r3 as number, p.r5 as number, p.r7 as number)),
});

// L5-J5-11: Infinite Geometric Series Sum a / (1 - r)
const L5_J5_11 = makeKangarooTemplate({
  templateId: "L5-J5-11",
  axis: "NUM",
  points: 5,
  build(rng) {
    const presets = [
      { a: 12, rStr: "1/2", num: 1, den: 2, sum: 24 },
      { a: 18, rStr: "1/3", num: 1, den: 3, sum: 27 },
      { a: 12, rStr: "1/4", num: 1, den: 4, sum: 16 },
      { a: 10, rStr: "2/3", num: 2, den: 3, sum: 30 },
      { a: 15, rStr: "1/4", num: 1, den: 4, sum: 20 },
    ];
    const pr = rng.pick(presets);
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: pr.sum,
      pedagogicalDistractors: [pr.a * 2, pr.sum - 3, pr.sum + 3, pr.sum + 6, pr.a + 10],
      minAllowed: 12,
      maxAllowed: 50,
    });
    return {
      promptAr: `ما مجموع المتسلسلة الهندسية اللانهائية التي حدّها الأول a = ${pr.a} وأساسها r = ${pr.rStr}؟`,
      promptEn: `What is the sum of the infinite geometric series with first term a = ${pr.a} and common ratio r = ${pr.rStr}?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `متسلسلة هندسية لانهائية حدها الأول ${pr.a} وأساسها ${pr.rStr}`,
        preserveLtrCoordinates: true,
        data: { badgeAr: "المتسلسلة الهندسية اللانهائية", badgeEn: "Infinite Geometric Series", lines: [`a = ${pr.a}  ,  r = ${pr.rStr}`, `S∞ = a / (1 − r) = ?`] },
      },
      options,
      correctOptionId,
      parameters: pr,
      summaryAr: `S∞ = ${pr.a} ÷ (1 − ${pr.rStr}) = ${pr.a} ÷ (${pr.den - pr.num}/${pr.den}) = ${pr.sum}.`,
      summaryEn: `S∞ = ${pr.a} / (1 − ${pr.rStr}) = ${pr.sum}.`,
      stepsAr: [`نحسب 1 − r = 1 − ${pr.rStr} = ${pr.den - pr.num}/${pr.den}.`, `نقسم الحدّ الأول عليه: ${pr.a} × (${pr.den}/${pr.den - pr.num}) = ${pr.sum}.`],
      stepsEn: [`1 − r = ${pr.den - pr.num}/${pr.den} → S∞ = ${pr.sum}.`],
      hintsAr: ["للمتسلسلة الهندسية اللانهائية (|r| < 1): المجموع = a ÷ (1 − r).", `احسب 1 − ${pr.rStr}.`, `اقسم ${pr.a} على الكسر الناتج.`],
      hintsEn: ["Use S∞ = a / (1 − r).", `Compute 1 − ${pr.rStr}.`, `Divide ${pr.a} by that fraction.`],
    };
  },
  solve: (p) => String(((p.a as number) * (p.den as number)) / ((p.den as number) - (p.num as number))),
});

// L5-J5-12: 3D Space Diagonal of a Rectangular Box (Pythagorean Quadruples)
const L5_J5_12 = makeKangarooTemplate({
  templateId: "L5-J5-12",
  axis: "SPA",
  points: 5,
  build(rng) {
    const quads: [number, number, number, number][] = [
      [2, 3, 6, 7],
      [2, 6, 9, 11],
      [3, 4, 12, 13],
      [4, 4, 7, 9],
      [6, 6, 7, 11],
      [4, 6, 12, 14],
    ];
    const [a, b, c, d] = rng.pick(quads);
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: d,
      pedagogicalDistractors: [a + b + c, d - 1, d + 1, d + 2, c + 2],
      minAllowed: 5,
      maxAllowed: 25,
      formatAr: (n) => `${n} سم`,
      formatEn: (n) => `${n} cm`,
    });
    return {
      promptAr: `متوازي مستطيلات أبعاده ${a} سم و ${b} سم و ${c} سم. ما طول القطر الفراغي الواصل بين أبعد رأسين متقابلين فيه؟`,
      promptEn: `A rectangular box has dimensions ${a} cm, ${b} cm, and ${c} cm. What is the length of its 3D space diagonal?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `القطر الفراغي لمتوازي مستطيلات أبعاده ${a} و ${b} و ${c}`,
        preserveLtrCoordinates: true,
        data: { badgeAr: "فيثاغورس في الفراغ ثلاثي الأبعاد", badgeEn: "3D Space Diagonal", lines: [`Box: ${a} × ${b} × ${c}`, `d = √(a² + b² + c²) = ?`] },
      },
      options,
      correctOptionId,
      parameters: { a, b, c },
      summaryAr: `d = √(${a}² + ${b}² + ${c}²) = √${a * a + b * b + c * c} = ${d} سم.`,
      summaryEn: `d = √(${a}² + ${b}² + ${c}²) = ${d} cm.`,
      stepsAr: [`نجمع مربعات الأبعاد الثلاثة: ${a * a} + ${b * b} + ${c * c} = ${d * d}.`, `نأخذ الجذر التربيعي: √${d * d} = ${d} سم.`],
      stepsEn: [`${a * a} + ${b * b} + ${c * c} = ${d * d} → d = ${d} cm.`],
      hintsAr: ["القطر الفراغي لمتوازي المستطيلات = √(a² + b² + c²).", `احسب ${a * a} + ${b * b} + ${c * c}.`, "خذ الجذر التربيعي للناتج."],
      hintsEn: ["Space diagonal d = √(a² + b² + c²).", `Sum the three squares = ${d * d}.`, "Take the square root."],
    };
  },
  solve: (p) => String(Math.round(Math.sqrt((p.a as number) ** 2 + (p.b as number) ** 2 + (p.c as number) ** 2))),
});

export const L5_TIER5_GENERATORS: readonly TemplateGeneratorModule[] = [
  L5_J5_01,
  L5_J5_02,
  L5_J5_03,
  L5_J5_04,
  L5_J5_05,
  L5_J5_06,
  L5_J5_07,
  L5_J5_08,
  L5_J5_09,
  L5_J5_10,
  L5_J5_11,
  L5_J5_12,
];
