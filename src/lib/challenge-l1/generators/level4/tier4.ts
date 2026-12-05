/**
 * SUPER MIND CHALLENGE — Level 4 (Cadet — Grades 7 & 8 / الأول والثاني المتوسط)
 * 12 Distinct Medium (4-Point) Kangaroo Cadet Generators (L4-C4-01 .. L4-C4-12)
 */

import type { TemplateGeneratorModule } from "../../types";
import { buildFiveNumericOptions, makeKangarooTemplate } from "../upper-factory";

// L4-C4-01: System of Two Linear Equations
const L4_C4_01 = makeKangarooTemplate({
  templateId: "L4-C4-01",
  axis: "LOG",
  points: 4,
  build(rng) {
    const x = rng.int(4, 12);
    const y = rng.int(3, 11);
    const s = x + y;
    const t = 2 * x + 3 * y;
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: y,
      pedagogicalDistractors: [x, y - 1, y + 1, y + 2, s - 2],
      minAllowed: 1,
      maxAllowed: 22,
    });
    return {
      promptAr: `إذا كان x + y = ${s} و 2x + 3y = ${t}، فما قيمة y؟`,
      promptEn: `If x + y = ${s} and 2x + 3y = ${t}, what is the value of y?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `نظام معادلتين خطيتين x + y = ${s} و 2x + 3y = ${t}`,
        preserveLtrCoordinates: true,
        data: { badgeAr: "نظام معادلتين خطيتين", badgeEn: "Linear System", lines: [`x + y = ${s}`, `2x + 3y = ${t}`, "y = ?"] },
      },
      options,
      correctOptionId,
      parameters: { s, t },
      summaryAr: `بضرب المعادلة الأولى في 2 نحصل على 2x + 2y = ${2 * s}، وبالطرح من الثانية نجد y = ${t} − ${2 * s} = ${y}.`,
      summaryEn: `Double the first equation: 2x + 2y = ${2 * s}; subtract from the second → y = ${y}.`,
      stepsAr: [`نضرب المعادلة الأولى في 2: 2x + 2y = ${2 * s}.`, `نطرحها من المعادلة الثانية: (2x + 3y) − (2x + 2y) = ${t} − ${2 * s} = ${y}.`],
      stepsEn: [`2x + 2y = ${2 * s}.`, `Subtract from 2x + 3y = ${t} → y = ${y}.`],
      hintsAr: ["اضرب المعادلة الأولى في 2 لتوحيد معامل x.", "اطرح المعادلة الناتجة من المعادلة الثانية للتخلص من x!", `احسب ${t} − ${2 * s}.`],
      hintsEn: ["Multiply the first equation by 2.", "Subtract it from the second equation to eliminate x!", `Compute ${t} − ${2 * s}.`],
    };
  },
  solve: (p) => String((p.t as number) - 2 * (p.s as number)),
});

// L4-C4-02 (Kangaroo Classic): Inradius of a Right-Angled Triangle r = (a + b - c) / 2
const L4_C4_02 = makeKangarooTemplate({
  templateId: "L4-C4-02",
  axis: "SPA",
  points: 4,
  build(rng) {
    const triples: [number, number, number][] = [
      [5, 12, 13], // r=2
      [6, 8, 10], // r=2
      [8, 15, 17], // r=3
      [9, 12, 15], // r=3
      [12, 16, 20], // r=4
      [10, 24, 26], // r=4
    ];
    const [a, b, c] = rng.pick(triples);
    const r = (a + b - c) / 2;
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: r,
      pedagogicalDistractors: [r + 1, r - 1, r + 2, r + 3, 5],
      minAllowed: 1,
      maxAllowed: 9,
      formatAr: (n) => `${n} سم`,
      formatEn: (n) => `${n} cm`,
    });
    return {
      promptAr: `مثلث قائم الزاوية أطوال أضلاعه ${a} سم و ${b} سم و ${c} سم. ما طول نصف قطر الدائرة المرسومة داخله والتي تمسّ أضلاعه الثلاثة (r)؟`,
      promptEn: `A right triangle has side lengths ${a} cm, ${b} cm, and ${c} cm. What is the radius r of its inscribed circle?`,
      visual: {
        component: "GeometryDiagram",
        rendererVersion: "1.0.0",
        ariaLabelAr: `مثلث قائم أضلاعه ${a} و ${b} و ${c} وبداخله دائرة ماسة لأضلاعه`,
        preserveLtrCoordinates: true,
        data: {
          variant: "right-tri",
          labels: [`${a}`, `${b}`, `${c}`],
          params: { showIncircle: 1 },
          captionAr: "في المثلث القائم: r = (a + b − c) ÷ 2 = المساحة ÷ نصف المحيط",
          captionEn: "For a right triangle: r = (a + b − c) ÷ 2 = Area ÷ semi-perimeter",
        },
      },
      options,
      correctOptionId,
      parameters: { a, b, c },
      summaryAr: `المساحة = ${(a * b) / 2} ونصف المحيط = ${(a + b + c) / 2}، إذن r = (${a} + ${b} − ${c}) ÷ 2 = ${r} سم.`,
      summaryEn: `r = (${a} + ${b} − ${c}) ÷ 2 = ${r} cm.`,
      stepsAr: [
        `مساحة المثلث القائم = ½ × ${a} × ${b} = ${(a * b) / 2} سم².`,
        `نصف المحيط s = (${a} + ${b} + ${c}) ÷ 2 = ${(a + b + c) / 2} سم.`,
        `نصف القطر الداخلي r = المساحة ÷ s = ${(a * b) / 2} ÷ ${(a + b + c) / 2} = ${r} سم.`,
      ],
      stepsEn: [`Area = ${(a * b) / 2}, semi-perimeter s = ${(a + b + c) / 2}.`, `r = Area / s = ${r} cm.`],
      hintsAr: ["تذكّر القانون السريع للمثلث القائم: r = (a + b − c) ÷ 2.", `احسب (${a} + ${b} − ${c}) ثم اقسم على 2.`, "أو اقسم المساحة على نصف المحيط."],
      hintsEn: ["Shortcut for right triangles: r = (a + b − c) ÷ 2.", `Compute (${a} + ${b} − ${c}) ÷ 2.`, "Or use r = Area / semi-perimeter."],
    };
  },
  solve: (p) => String(((p.a as number) + (p.b as number) - (p.c as number)) / 2),
});

// L4-C4-03: Round-Trip Average Speed (Harmonic Mean Trap!)
const L4_C4_03 = makeKangarooTemplate({
  templateId: "L4-C4-03",
  axis: "MEA",
  points: 4,
  build(rng) {
    const pairs = [
      { v1: 60, v2: 40, avg: 48 },
      { v1: 60, v2: 30, avg: 40 },
      { v1: 80, v2: 48, avg: 60 },
      { v1: 90, v2: 60, avg: 72 },
      { v1: 30, v2: 20, avg: 24 },
      { v1: 45, v2: 30, avg: 36 },
    ];
    const pr = rng.pick(pairs);
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: pr.avg,
      pedagogicalDistractors: [(pr.v1 + pr.v2) / 2, pr.avg - 2, pr.avg + 2, pr.avg + 4, pr.v2],
      minAllowed: 15,
      maxAllowed: 95,
      formatAr: (n) => `${n} كم/س`,
      formatEn: (n) => `${n} km/h`,
    });
    return {
      promptAr: `قطعت سيارة طريقاً من المدينة A إلى المدينة B بسرعة ${pr.v1} كم/س، ثم عادت على الطريق نفسه تماماً بسرعة ${pr.v2} كم/س. ما السرعة المتوسطة للسيارة في رحلة الذهاب والإياب معاً؟`,
      promptEn: `A car drives from A to B at ${pr.v1} km/h and returns along the exact same road at ${pr.v2} km/h. What is its average speed for the entire round trip?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `ذهاب بسرعة ${pr.v1} وإياب بسرعة ${pr.v2}`,
        preserveLtrCoordinates: true,
        data: {
          badgeAr: "السرعة المتوسطة للذهاب والإياب",
          badgeEn: "Round-Trip Average Speed",
          lines: [`A → B : ${pr.v1} km/h`, `B → A : ${pr.v2} km/h`, `Avg Speed = ?`],
        },
      },
      options,
      correctOptionId,
      parameters: { v1: pr.v1, v2: pr.v2 },
      summaryAr: `السرعة المتوسطة = (2 × ${pr.v1} × ${pr.v2}) ÷ (${pr.v1} + ${pr.v2}) = ${pr.avg} كم/س (وليست المتوسط الحسابي!).`,
      summaryEn: `Harmonic mean = 2 × ${pr.v1} × ${pr.v2} ÷ (${pr.v1} + ${pr.v2}) = ${pr.avg} km/h.`,
      stepsAr: [
        `نفترض المسافة في اتجاه واحد = ${pr.v1 * pr.v2} كم؛ فيكون زمن الذهاب ${pr.v2} س وزمن الإياب ${pr.v1} س.`,
        `المسافة الكلية = 2 × ${pr.v1 * pr.v2}، والزمن الكلي = ${pr.v1 + pr.v2}.`,
        `السرعة المتوسطة = المسافة الكلية ÷ الزمن الكلي = ${pr.avg} كم/س.`,
      ],
      stepsEn: [`Average speed = 2 v₁ v₂ / (v₁ + v₂) = ${pr.avg} km/h.`],
      hintsAr: [
        `احذر الفخّ! السرعة المتوسطة ليست (${pr.v1} + ${pr.v2}) ÷ 2 لأن زمن العودة أطول من زمن الذهاب!`,
        "استخدم قاعدة المتوسط التوافقي: (2 × v₁ × v₂) ÷ (v₁ + v₂).",
        `جرّب افتراض مسافة مناسبة تقبل القسمة على ${pr.v1} و${pr.v2}.`,
      ],
      hintsEn: ["Trap alert: it is NOT the simple arithmetic average!", "Use 2·v₁·v₂ / (v₁ + v₂).", "Average speed = Total Distance ÷ Total Time."],
    };
  },
  solve: (p) => String((2 * (p.v1 as number) * (p.v2 as number)) / ((p.v1 as number) + (p.v2 as number))),
});

// L4-C4-04: Algebraic Identity (x + 1/x = k => x² + 1/x² = k² - 2)
const L4_C4_04 = makeKangarooTemplate({
  templateId: "L4-C4-04",
  axis: "NUM",
  points: 4,
  build(rng) {
    const k = rng.int(3, 8);
    const ans = k * k - 2;
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [k * k, k * k + 2, ans - 2, 2 * k, k * k - 1],
      minAllowed: 4,
      maxAllowed: 70,
    });
    return {
      promptAr: `إذا كان x + (1/x) = ${k}، فما قيمة x² + (1/x²)؟`,
      promptEn: `If x + 1/x = ${k}, what is the value of x² + 1/x²?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `معادلة جبرية x زائد مقلوبه يساوي ${k}`,
        preserveLtrCoordinates: true,
        data: { badgeAr: "المتطابقات التربيعية", badgeEn: "Quadratic Identity", lines: [`x + 1/x = ${k}`, `x² + 1/x² = ?`] },
      },
      options,
      correctOptionId,
      parameters: { k },
      summaryAr: `بتربيع الطرفين: x² + 2 + 1/x² = ${k * k}، إذن x² + 1/x² = ${k * k} − 2 = ${ans}.`,
      summaryEn: `(x + 1/x)² = x² + 2 + 1/x² = ${k * k} → x² + 1/x² = ${ans}.`,
      stepsAr: [`نربّع الطرفين: (x + 1/x)² = ${k}² = ${k * k}.`, `نفكّ القوس: x² + 2(x)(1/x) + 1/x² = x² + 2 + 1/x² = ${k * k}.`, `نطرح 2: x² + 1/x² = ${ans}.`],
      stepsEn: [`Square both sides: x² + 2 + 1/x² = ${k * k}.`, `Subtract 2 → ${ans}.`],
      hintsAr: ["ربّع طرفي المعادلة (x + 1/x)² = k²!", "تذكّر أن الحدّ الأوسط 2 × x × (1/x) يساوي 2 تماماً!", `اطرح 2 من ${k * k}.`],
      hintsEn: ["Square both sides!", "Notice the cross term 2·x·(1/x) simplifies to 2!", `Compute ${k * k} − 2.`],
    };
  },
  solve: (p) => String((p.k as number) ** 2 - 2),
});

// L4-C4-05: Concentration / Mixing Problem
const L4_C4_05 = makeKangarooTemplate({
  templateId: "L4-C4-05",
  axis: "NUM",
  points: 4,
  build(rng) {
    // Mix L1 liters of p1% juice with L2 liters of p2% juice -> combined %
    const presets = [
      { l1: 2, p1: 20, l2: 3, p2: 30, ans: 26 },
      { l1: 3, p1: 10, l2: 2, p2: 35, ans: 20 },
      { l1: 4, p1: 15, l2: 1, p2: 40, ans: 20 },
      { l1: 2, p1: 10, l2: 6, p2: 50, ans: 40 },
      { l1: 3, p1: 20, l2: 3, p2: 40, ans: 30 },
    ];
    const pr = rng.pick(presets);
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: pr.ans,
      pedagogicalDistractors: [(pr.p1 + pr.p2) / 2, pr.ans - 2, pr.ans + 2, pr.ans + 5, pr.ans - 5],
      minAllowed: 10,
      maxAllowed: 60,
      formatAr: (n) => `${n}%`,
      formatEn: (n) => `${n}%`,
    });
    return {
      promptAr: `مزجنا ${pr.l1} لترات من عصير تركيزه ${pr.p1}% مع ${pr.l2} لترات من عصير تركيزه ${pr.p2}%. ما النسبة المئوية لتركيز العصير في المزيج الناتج؟`,
      promptEn: `We mix ${pr.l1} L of ${pr.p1}% fruit juice with ${pr.l2} L of ${pr.p2}% fruit juice. What is the concentration of the final mixture?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `مزج ${pr.l1} لتر بتركيز ${pr.p1}% مع ${pr.l2} لتر بتركيز ${pr.p2}%`,
        preserveLtrCoordinates: true,
        data: { badgeAr: "مسائل المزج والنسب", badgeEn: "Mixture Concentration", lines: [`${pr.l1}L (${pr.p1}%) + ${pr.l2}L (${pr.p2}%)`, `Final % = ?`] },
      },
      options,
      correctOptionId,
      parameters: pr,
      summaryAr: `التركيز النهائي = (${pr.l1}×${pr.p1} + ${pr.l2}×${pr.p2}) ÷ (${pr.l1} + ${pr.l2}) = ${pr.ans}%.`,
      summaryEn: `(${pr.l1}×${pr.p1} + ${pr.l2}×${pr.p2}) ÷ ${pr.l1 + pr.l2} = ${pr.ans}%.`,
      stepsAr: [`كمية العصير النقي النسبية = (${pr.l1} × ${pr.p1}) + (${pr.l2} × ${pr.p2}) = ${pr.l1 * pr.p1 + pr.l2 * pr.p2}.`, `نقسم على الحجم الكلي (${pr.l1 + pr.l2} لترات) ← ${pr.ans}%.`],
      stepsEn: [`Weighted total = ${pr.l1 * pr.p1 + pr.l2 * pr.p2}.`, `Divide by ${pr.l1 + pr.l2} L → ${pr.ans}%.`],
      hintsAr: ["اضرب كل حجم في تركيزه ثم اجمع الناتجين.", `اقسم المجموع على إجمالي اللترات (${pr.l1 + pr.l2}).`, "تأكّد أن التركيز النهائي يقع بين التركيزين الأصليين."],
      hintsEn: ["Multiply each volume by its concentration and sum.", `Divide by total volume ${pr.l1 + pr.l2} L.`, "The result must lie between the two percentages."],
    };
  },
  solve: (p) => String(((p.l1 as number) * (p.p1 as number) + (p.l2 as number) * (p.p2 as number)) / ((p.l1 as number) + (p.l2 as number))),
});

// L4-C4-06: Find Number of Sides N from Interior Angle Sum
const L4_C4_06 = makeKangarooTemplate({
  templateId: "L4-C4-06",
  axis: "SPA",
  points: 4,
  build(rng) {
    const n = rng.pick([7, 8, 9, 10, 11, 12]);
    const totalDeg = (n - 2) * 180;
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: n,
      pedagogicalDistractors: [n - 2, n - 1, n + 1, n + 2, totalDeg / 180],
      minAllowed: 5,
      maxAllowed: 15,
      formatAr: (k) => (k <= 10 ? `${k} أضلاع` : `${k} ضلعاً`),
      formatEn: (k) => `${k} sides`,
    });
    return {
      promptAr: `مجموع قياسات الزوايا الداخلية لمضلّعٍ محدّبٍ يساوي ${totalDeg}°. كم عدد أضلاع هذا المضلّع؟`,
      promptEn: `The sum of the interior angles of a convex polygon is ${totalDeg}°. How many sides does the polygon have?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `مجموع الزوايا الداخلية لمضلع يساوي ${totalDeg} درجة`,
        preserveLtrCoordinates: true,
        data: { badgeAr: "مجموع زوايا المضلع", badgeEn: "Polygon Angle Sum", lines: [`(n − 2) × 180° = ${totalDeg}°`, "n = ?"] },
      },
      options,
      correctOptionId,
      parameters: { totalDeg },
      summaryAr: `نقسم ${totalDeg} ÷ 180 = ${n - 2}، ثم نضيف 2 ← n = ${n} أضلاع.`,
      summaryEn: `${totalDeg} ÷ 180 = ${n - 2}, so n = ${n - 2} + 2 = ${n} sides.`,
      stepsAr: [`نستخدم القانون: (n − 2) × 180 = ${totalDeg}.`, `نقسم على 180: n − 2 = ${n - 2} ← إذن n = ${n}.`],
      stepsEn: [`n − 2 = ${totalDeg} ÷ 180 = ${n - 2}.`, `n = ${n}.`],
      hintsAr: ["مجموع زوايا أي مضلع محدب = (n − 2) × 180°.", `اقسم ${totalDeg} على 180 أولاً.`, "لا تنسَ إضافة 2 إلى ناتج القسمة!"],
      hintsEn: ["Sum = (n − 2) × 180°.", `Divide ${totalDeg} by 180.`, "Don't forget to add 2!"],
    };
  },
  solve: (p) => String((p.totalDeg as number) / 180 + 2),
});

// L4-C4-07: Coordinate Distance Using Pythagorean Theorem
const L4_C4_07 = makeKangarooTemplate({
  templateId: "L4-C4-07",
  axis: "SPA",
  points: 4,
  build(rng) {
    const triples: [number, number, number][] = [
      [3, 4, 5],
      [4, 3, 5],
      [6, 8, 10],
    ];
    const [dx, dy, dist] = rng.pick(triples);
    const x1 = 1;
    const y1 = 1;
    const x2 = x1 + dx;
    const y2 = y1 + dy;
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: dist,
      pedagogicalDistractors: [dx + dy, dist - 1, dist + 1, dist + 2, Math.max(dx, dy)],
      minAllowed: 3,
      maxAllowed: 16,
    });
    return {
      promptAr: `ما المسافة المستقيمة بين النقطتين A(${x1}, ${y1}) و B(${x2}, ${y2}) في المستوى الإحداثي؟`,
      promptEn: `What is the straight-line distance between A(${x1}, ${y1}) and B(${x2}, ${y2}) on the coordinate plane?`,
      visual: {
        component: "CoordinateGraph",
        rendererVersion: "1.0.0",
        ariaLabelAr: `قطعة مستقيمة بين (${x1},${y1}) و (${x2},${y2})`,
        preserveLtrCoordinates: true,
        data: {
          points: [
            { x: x1, y: y1, label: `A(${x1},${y1})` },
            { x: x2, y: y2, label: `B(${x2},${y2})` },
          ],
          maxCoord: 10,
          captionAr: "قانون المسافة = √((x₂ − x₁)² + (y₂ − y₁)²)",
          captionEn: "Distance = √((x₂ − x₁)² + (y₂ − y₁)²)",
        },
      },
      options,
      correctOptionId,
      parameters: { dx, dy },
      summaryAr: `الفرق الأفقي ${dx} والرأسي ${dy}، إذن المسافة = √(${dx}² + ${dy}²) = ${dist}.`,
      summaryEn: `√(${dx}² + ${dy}²) = ${dist}.`,
      stepsAr: [`Δx = ${dx}، و Δy = ${dy}.`, `المسافة = √(${dx * dx} + ${dy * dy}) = √${dx * dx + dy * dy} = ${dist}.`],
      stepsEn: [`Δx = ${dx}, Δy = ${dy}.`, `Distance = √${dx * dx + dy * dy} = ${dist}.`],
      hintsAr: ["كوّن مثلثاً قائم الزاوية ضلعاه Δx و Δy!", `احسب ${dx}² + ${dy}².`, "خذ الجذر التربيعي للناتج."],
      hintsEn: ["Form a right triangle with legs Δx and Δy.", `Compute ${dx}² + ${dy}².`, "Take the square root."],
    };
  },
  solve: (p) => String(Math.round(Math.hypot(p.dx as number, p.dy as number))),
});

// L4-C4-08: Trailing Zeros in N! (Legendre's Formula)
function trailingZerosFact(n: number): number {
  let c = 0;
  for (let p = 5; p <= n; p *= 5) c += Math.floor(n / p);
  return c;
}

const L4_C4_08 = makeKangarooTemplate({
  templateId: "L4-C4-08",
  axis: "NUM",
  points: 4,
  build(rng) {
    const n = rng.pick([10, 15, 20, 25, 30, 35]);
    const ans = trailingZerosFact(n);
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [Math.floor(n / 5), ans - 1, ans + 1, ans + 2, Math.floor(n / 10)],
      minAllowed: 1,
      maxAllowed: 12,
    });
    return {
      promptAr: `بكم صفراً ينتهي ناتج ضرب الأعداد المتتالية (المضروب ${n}! = 1 × 2 × 3 × ... × ${n})؟`,
      promptEn: `How many trailing zeros are at the end of ${n}! = 1 × 2 × 3 × ... × ${n}?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `حساب الأصفار في نهاية مضروب العدد ${n}`,
        preserveLtrCoordinates: true,
        data: { badgeAr: "الأصفار في نهاية المضروب", badgeEn: "Trailing Zeros of N!", lines: [`${n}! = 1 × 2 × ... × ${n}`, "Trailing zeros = ?"] },
      },
      options,
      correctOptionId,
      parameters: { n },
      summaryAr: `كل صفر ينتج عن زوج (2 × 5)، وبحساب عوامل العدد 5 داخل ${n}! نجد ${ans} أصفار.`,
      summaryEn: `Counting factors of 5 in ${n}! gives ⌊${n}/5⌋ + ⌊${n}/25⌋ = ${ans} trailing zeros.`,
      stepsAr: [
        `كل عامل 5 يتزاوج مع عامل 2 ليصنع صفراً (10).`,
        `عدد مضاعفات 5 حتى ${n} هو ${Math.floor(n / 5)}${n >= 25 ? `، ونضيف ${Math.floor(n / 25)} لأن 25 = 5×5 يضيف عاملاً ثانياً للعدد 5!` : "."}`,
        `المجموع = ${ans} أصفار.`,
      ],
      stepsEn: [`⌊${n}/5⌋ + ⌊${n}/25⌋ = ${Math.floor(n / 5)} + ${Math.floor(n / 25)} = ${ans}.`],
      hintsAr: ["كل صفر في نهاية العدد يحتاج إلى (5 × 2)؛ ولأن عوامل 2 كثيرة جداً، يكفي عدّ عوامل 5!", `كم مضاعفاً للعدد 5 يوجد من 1 إلى ${n}؟`, n >= 25 ? "لا تنسَ أن العدد 25 يحتوي على عاملين من 5 (5 × 5)!" : "تأكّد من عدّ كل مضاعف للعدد 5."],
      hintsEn: ["Count the factors of 5 in 1..N!", `How many multiples of 5 are up to ${n}?`, n >= 25 ? "Remember 25 contributes TWO factors of 5!" : "Each multiple of 5 gives one zero."],
    };
  },
  solve: (p) => String(trailingZerosFact(p.n as number)),
});

// L4-C4-09: Linear Seating Permutations with Two Friends Adjacent
function fact(n: number): number {
  let r = 1;
  for (let i = 2; i <= n; i++) r *= i;
  return r;
}

const L4_C4_09 = makeKangarooTemplate({
  templateId: "L4-C4-09",
  axis: "COM",
  points: 4,
  build(rng) {
    const n = rng.pick([4, 5]);
    const ans = fact(n - 1) * 2;
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [fact(n), fact(n - 1), ans - 4, ans + 6, n * 2],
      minAllowed: 6,
      maxAllowed: 120,
    });
    return {
      promptAr: `كم طريقةً مختلفةً يمكن بها جلوس ${n} أصدقاء في صفٍّ واحدٍ على مقعد، بشرط أن يجلس الصديقان علي وسامي بجانب بعضهما بعضاً دائماً؟`,
      promptEn: `In how many ways can ${n} friends sit in a single row if Ali and Sami MUST sit right next to each other?`,
      visual: {
        component: "NumberTiles",
        rendererVersion: "1.0.0",
        ariaLabelAr: `ترتيب جلوس ${n} أصدقاء بحيث يجلس اثنان متجاورين`,
        preserveLtrCoordinates: true,
        data: {
          tiles: [
            { text: "علي + سامي", tone: "rose" },
            ...Array.from({ length: n - 2 }, (_, i) => ({ text: `#${i + 3}`, tone: "purple" as const })),
          ],
          captionAr: "نعتبر المتجاورَين كتلةً واحدةً (مع إمكانية تبديلهما!)",
          captionEn: "Treat the adjacent pair as 1 block (× 2 internal swaps!)",
        },
      },
      options,
      correctOptionId,
      parameters: { n },
      summaryAr: `نرتّب (${n - 1}) كتل بـ ${fact(n - 1)} طريقة، ونضرب في 2 لتبديل علي وسامي ← ${ans} طريقةً.`,
      summaryEn: `(${n - 1})! × 2 = ${fact(n - 1)} × 2 = ${ans} ways.`,
      stepsAr: [`نربط علي وسامي في كتلة واحدة فيصبح لدينا (${n - 1}) عناصر ← عدد ترتيباتها = (${n - 1})! = ${fact(n - 1)}.`, `داخل الكتلة يمكن تبديل علي وسامي بطريقتين (علي-سامي أو سامي-علي) ← ${fact(n - 1)} × 2 = ${ans}.`],
      stepsEn: [`Arrange ${n - 1} blocks in (${n - 1})! = ${fact(n - 1)} ways.`, `Multiply by 2 for swapping Ali & Sami → ${ans}.`],
      hintsAr: [`اعتبر علي وسامي شخصاً واحداً مؤقتاً؛ كم عنصراً يصبح لديك؟ (${n - 1}).`, `احسب مضروب (${n - 1})!`, "لا تنسَ الضرب في 2 لأن علي يمكن أن يكون يمين سامي أو يساره!"],
      hintsEn: [`Glue Ali & Sami into 1 block → ${n - 1} blocks.`, `Compute (${n - 1})!`, "Multiply by 2 because they can swap seats!"],
    };
  },
  solve: (p) => String(fact((p.n as number) - 1) * 2),
});

// L4-C4-10: Geometric Sequence N-th Term
const L4_C4_10 = makeKangarooTemplate({
  templateId: "L4-C4-10",
  axis: "NUM",
  points: 4,
  build(rng) {
    const a1 = rng.pick([2, 3, 5]);
    const r = rng.pick([2, 3]);
    const n = r === 2 ? rng.pick([5, 6, 7]) : rng.pick([4, 5]);
    const ans = a1 * r ** (n - 1);
    const seq = [a1, a1 * r, a1 * r * r];
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [ans * r, Math.round(ans / r), ans - a1, ans + a1, a1 * r * n],
      minAllowed: 12,
      maxAllowed: 500,
    });
    return {
      promptAr: `في متتالية هندسية تبدأ بالحدود (${seq.join("، ")}، ...)، ما قيمة الحدّ رقم ${n}؟`,
      promptEn: `In a geometric sequence starting ${seq.join(", ")}, ..., what is the ${n}th term?`,
      visual: {
        component: "NumberTiles",
        rendererVersion: "1.0.0",
        ariaLabelAr: `متتالية هندسية تبدأ بـ ${seq.join(" و ")}`,
        preserveLtrCoordinates: true,
        data: {
          tiles: [...seq.map((v) => ({ text: String(v), tone: "emerald" as const })), { text: "...", tone: "slate" }, { text: `#${n}: ?`, tone: "rose" }],
          captionAr: `النسبة الثابتة = ×${r}`,
          captionEn: `Common ratio = ×${r}`,
        },
      },
      options,
      correctOptionId,
      parameters: { a1, r, n },
      summaryAr: `الحدّ رقم ${n} = ${a1} × ${r}^${n - 1} = ${ans}.`,
      summaryEn: `Term #${n} = ${a1} × ${r}^${n - 1} = ${ans}.`,
      stepsAr: [`كل حدّ يساوي السابق مضروباً في ${r}.`, `الحدّ رقم ${n} = ${a1} × ${r}^${n - 1} = ${ans}.`],
      stepsEn: [`a_${n} = ${a1} × ${r}^${n - 1} = ${ans}.`],
      hintsAr: [`اقسم الحدّ الثاني على الأول لتجد النسبة الثابتة (${r}).`, `اضرب كل حدّ في ${r} حتى تصل إلى الحدّ رقم ${n}.`, `تذكّر أن الأسّ هو (${n - 1}) وليس ${n}.`],
      hintsEn: [`Common ratio r = ${r}.`, `Multiply repeatedly by ${r} up to term #${n}.`, `Formula: a₁ · r^(n−1).`],
    };
  },
  solve: (p) => String((p.a1 as number) * (p.r as number) ** ((p.n as number) - 1)),
});

// L4-C4-11: Absolute Value Equation Sum / Product of Solutions
const L4_C4_11 = makeKangarooTemplate({
  templateId: "L4-C4-11",
  axis: "NUM",
  points: 4,
  build(rng) {
    const a = rng.int(4, 11);
    const b = rng.int(2, a - 1);
    const x1 = a + b;
    const x2 = a - b;
    const prod = x1 * x2;
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: prod,
      pedagogicalDistractors: [x1 + x2, a * a, prod - 2, prod + 2, x1],
      minAllowed: 4,
      maxAllowed: 130,
    });
    return {
      promptAr: `ما حاصل ضرب جميع الحلول الحقيقية للمعادلة |x − ${a}| = ${b}؟`,
      promptEn: `What is the PRODUCT of all real solutions to |x − ${a}| = ${b}?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `معادلة القيمة المطلقة |x - ${a}| = ${b}`,
        preserveLtrCoordinates: true,
        data: { badgeAr: "معادلة القيمة المطلقة", badgeEn: "Absolute Value Equation", lines: [`|x − ${a}| = ${b}`, `x₁ × x₂ = ?`] },
      },
      options,
      correctOptionId,
      parameters: { a, b },
      summaryAr: `للمعادلة حلّان هما (${x1} و ${x2})، وحاصل ضربهما = ${x1} × ${x2} = ${prod}.`,
      summaryEn: `Solutions are ${x1} and ${x2}; their product is ${prod}.`,
      stepsAr: [`الحالة الأولى: x − ${a} = ${b} ← x = ${x1}.`, `الحالة الثانية: x − ${a} = −${b} ← x = ${x2}.`, `حاصل الضرب = ${x1} × ${x2} = ${prod}.`],
      stepsEn: [`x = ${a} + ${b} = ${x1} or x = ${a} − ${b} = ${x2}.`, `Product = ${x1} × ${x2} = ${prod}.`],
      hintsAr: [`للقيمة المطلقة حالتان: إمّا (x − ${a} = ${b}) أو (x − ${a} = −${b}).`, "أوجد الحلَّين أولاً.", "اضرب الحلَّين معاً."],
      hintsEn: [`Solve both x − ${a} = ${b} and x − ${a} = −${b}.`, "Find both solutions.", "Multiply them together."],
    };
  },
  solve: (p) => String(((p.a as number) + (p.b as number)) * ((p.a as number) - (p.b as number))),
});

// L4-C4-12: Supplementary Angles in Ratio p : q
const L4_C4_12 = makeKangarooTemplate({
  templateId: "L4-C4-12",
  axis: "SPA",
  points: 4,
  build(rng) {
    const ratios: [number, number][] = [[1, 2], [1, 3], [2, 3], [1, 4], [2, 7], [4, 5]];
    const [p1, p2] = rng.pick(ratios);
    const large = (180 * p2) / (p1 + p2);
    const small = 180 - large;
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: large,
      pedagogicalDistractors: [small, large - 10, large + 10, 90, 180 - p1 * 10],
      minAllowed: 60,
      maxAllowed: 170,
      formatAr: (n) => `${n}°`,
      formatEn: (n) => `${n}°`,
    });
    return {
      promptAr: `زاويتان متكاملتان (مجموعهما 180°) النسبة بين قياسيهما (${p1} : ${p2}). ما قياس الزاوية الكبرى؟`,
      promptEn: `Two supplementary angles (summing to 180°) are in the ratio ${p1} : ${p2}. What is the measure of the LARGER angle?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `زاويتان متكاملتان بنسبة ${p1} إلى ${p2}`,
        preserveLtrCoordinates: true,
        data: { badgeAr: "الزاويتان المتكاملتان", badgeEn: "Supplementary Angles", lines: [`α + β = 180°`, `α : β = ${p1} : ${p2}`, `Max angle = ?`] },
      },
      options,
      correctOptionId,
      parameters: { p1, p2 },
      summaryAr: `قيمة الجزء الواحد = 180° ÷ ${p1 + p2} = ${180 / (p1 + p2)}°، إذن الزاوية الكبرى = ${p2} × ${180 / (p1 + p2)}° = ${large}°.`,
      summaryEn: `1 part = ${180 / (p1 + p2)}°, so the larger angle = ${large}°.`,
      stepsAr: [`مجموع الأجزاء = ${p1} + ${p2} = ${p1 + p2}.`, `الزاوية الكبرى = (${p2} ÷ ${p1 + p2}) × 180° = ${large}°.`],
      stepsEn: [`Larger angle = (${p2}/${p1 + p2}) × 180° = ${large}°.`],
      hintsAr: [`اجمع جزأي النسبة (${p1} + ${p2}) واقسم 180° على المجموع.`, `اضرب قيمة الجزء الواحد في النسبة الأكبر (${p2}).`, "تأكّد أن الزاويتين مجموعهما 180°."],
      hintsEn: [`Divide 180° by (${p1} + ${p2}).`, `Multiply by ${p2}.`, "Check that both angles sum to 180°."],
    };
  },
  solve: (p) => String((180 * (p.p2 as number)) / ((p.p1 as number) + (p.p2 as number))),
});

export const L4_TIER4_GENERATORS: readonly TemplateGeneratorModule[] = [
  L4_C4_01,
  L4_C4_02,
  L4_C4_03,
  L4_C4_04,
  L4_C4_05,
  L4_C4_06,
  L4_C4_07,
  L4_C4_08,
  L4_C4_09,
  L4_C4_10,
  L4_C4_11,
  L4_C4_12,
];
