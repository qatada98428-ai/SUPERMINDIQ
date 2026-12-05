/**
 * SUPER MIND CHALLENGE — Level 3 (Benjamin — Grades 5 & 6)
 * 12 Distinct Medium (4-Point) Kangaroo Generators (L3-B4-01 .. L3-B4-12)
 */

import type { TemplateGeneratorModule } from "../../types";
import { buildFiveNumericOptions, makeKangarooTemplate } from "../upper-factory";
import { AR_NOUNS, arCount } from "../../arabic-grammar";

// L3-B4-01: Required Next Score to Raise Average
const L3_B4_01 = makeKangarooTemplate({
  templateId: "L3-B4-01",
  axis: "NUM",
  points: 4,
  build(rng) {
    const n = rng.pick([3, 4]);
    const oldAvg = rng.pick([76, 80, 82, 84]);
    const bump = rng.pick([2, 3, 4]);
    const newAvg = oldAvg + bump;
    const needed = newAvg * (n + 1) - oldAvg * n;
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: needed,
      pedagogicalDistractors: [newAvg, oldAvg + 2 * bump, needed - 2, needed + 2, 100],
      minAllowed: 70,
      maxAllowed: 100,
    });
    return {
      promptAr: `حصلت ليلى على معدل ${oldAvg} في أول ${n} اختبارات للرياضيات. ما الدرجة التي تحتاج إلى تحقيقها في الاختبار رقم ${n + 1} ليرتفع معدلها الكلي إلى ${newAvg}؟`,
      promptEn: `Layla's average across her first ${n} math tests is ${oldAvg}. What score must she get on test #${n + 1} to raise her overall average to ${newAvg}?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `معدل ${n} اختبارات يساوي ${oldAvg} والمطلوب رفعه إلى ${newAvg}`,
        preserveLtrCoordinates: true,
        data: {
          badgeAr: "المتوسط الحسابي",
          badgeEn: "Arithmetic Mean",
          lines: [`Avg(${n} tests) = ${oldAvg}`, `Target Avg(${n + 1} tests) = ${newAvg}`, `Next score = ?`],
        },
      },
      options,
      correctOptionId,
      parameters: { n, oldAvg, newAvg },
      summaryAr: `المجموع الجديد المطلوب = ${newAvg} × ${n + 1} = ${newAvg * (n + 1)}، والمجموع الحالي = ${oldAvg * n}، إذن الدرجة المطلوبة = ${needed}.`,
      summaryEn: `Target total = ${newAvg * (n + 1)}, current total = ${oldAvg * n}, needed = ${needed}.`,
      stepsAr: [
        `مجموع الدرجات في أول ${n} اختبارات = ${n} × ${oldAvg} = ${n * oldAvg}.`,
        `المجموع المطلوب في ${n + 1} اختبارات = ${n + 1} × ${newAvg} = ${(n + 1) * newAvg}.`,
        `الدرجة المطلوبة = ${(n + 1) * newAvg} − ${n * oldAvg} = ${needed}.`,
      ],
      stepsEn: [
        `Current sum = ${n} × ${oldAvg} = ${n * oldAvg}.`,
        `Target sum = ${n + 1} × ${newAvg} = ${(n + 1) * newAvg}.`,
        `Needed score = ${needed}.`,
      ],
      hintsAr: [
        "اضرب المعدل في عدد الاختبارات لتحصل على المجموع الكلي للدرجات.",
        `احسب المجموع الحالي (${n} × ${oldAvg}) والمجموع المطلوب (${n + 1} × ${newAvg}).`,
        "اطرح المجموع الحالي من المجموع المطلوب.",
      ],
      hintsEn: [
        "Total score = Average × Number of tests.",
        `Find current sum (${n * oldAvg}) and target sum (${(n + 1) * newAvg}).`,
        "Subtract current sum from target sum.",
      ],
    };
  },
  solve: (p) => String((p.newAvg as number) * ((p.n as number) + 1) - (p.oldAvg as number) * (p.n as number)),
});

// L3-B4-02: Parallel Lines Zig-Zag Interior Angle (x = α + β)
const L3_B4_02 = makeKangarooTemplate({
  templateId: "L3-B4-02",
  axis: "SPA",
  points: 4,
  build(rng) {
    const alpha = rng.pick([28, 32, 35, 38, 42, 46]);
    const beta = rng.pick([24, 30, 34, 40, 44, 48]);
    const x = alpha + beta;
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: x,
      pedagogicalDistractors: [180 - x, Math.abs(alpha - beta), x - 10, x + 10, 90],
      minAllowed: 30,
      maxAllowed: 140,
      formatAr: (n) => `${n}°`,
      formatEn: (n) => `${n}°`,
    });
    return {
      promptAr: `المستقيمان الأفقيان في الشكل متوازيان تماماً. إذا كان قياس الزاوية العلوية ${alpha}° والزاوية السفلية ${beta}°، فما قياس الزاوية x؟`,
      promptEn: `The two horizontal lines are parallel. If the upper angle is ${alpha}° and the lower angle is ${beta}°, what is the measure of angle x?`,
      visual: {
        component: "GeometryDiagram",
        rendererVersion: "1.0.0",
        ariaLabelAr: `مستقيمان متوازيان بينهما زاوية منكسرة قياسا طرفيها ${alpha} و ${beta} درجة`,
        preserveLtrCoordinates: true,
        data: {
          variant: "parallel-lines",
          labels: [`${alpha}°`, `${beta}°`, "x = ?"],
          captionAr: "ارسم مستقيماً موازياً ثالثاً يمرّ برأس الزاوية x!",
          captionEn: "Draw a third parallel line right through the vertex of angle x!",
        },
      },
      options,
      correctOptionId,
      parameters: { alpha, beta },
      summaryAr: `برسم مستقيم موازٍ يمر برأس x تنقسم الزاوية بالتبادل الداخلي إلى (${alpha}° + ${beta}°) = ${x}°.`,
      summaryEn: `By alternate interior angles through a middle parallel line, x = ${alpha}° + ${beta}° = ${x}°.`,
      stepsAr: [
        "نرسم خطّاً موازياً ثالثاً يمر برأس الزاوية x فيقسمها إلى جزأين.",
        `الجزء العلوي يساوي ${alpha}° بالتبادل الداخلي، والجزء السفلي يساوي ${beta}° بالتبادل الداخلي.`,
        `إذن x = ${alpha}° + ${beta}° = ${x}°.`,
      ],
      stepsEn: [
        `Draw a parallel line through the bend splitting x into two alternate interior angles: ${alpha}° and ${beta}°.`,
        `Therefore x = ${alpha}° + ${beta}° = ${x}°.`,
      ],
      hintsAr: [
        "ارسم خطّاً أفقياً وهمياً موازياً يمرّ برأس الزاوية x.",
        "استخدم قاعدة الزوايا المتبادلة داخلياً مع المستقيم العلوي والمستقيم السفلي.",
        `اجمع ${alpha}° + ${beta}°.`,
      ],
      hintsEn: [
        "Draw an imaginary horizontal line through the vertex of x.",
        "Use alternate interior angles above and below that line.",
        `Add ${alpha}° + ${beta}°.`,
      ],
    };
  },
  solve: (p) => String((p.alpha as number) + (p.beta as number)),
});

// L3-B4-03: Ratio Sharing Difference in Dinars
const L3_B4_03 = makeKangarooTemplate({
  templateId: "L3-B4-03",
  axis: "NUM",
  points: 4,
  build(rng) {
    const [r1, r2] = rng.pick([[2, 3], [2, 5], [3, 5], [3, 7], [4, 5]]);
    const unit = rng.int(5, 14);
    const total = (r1 + r2) * unit;
    const diff = (r2 - r1) * unit;
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: diff,
      pedagogicalDistractors: [r1 * unit, r2 * unit, unit, diff + unit, diff - unit],
      minAllowed: 4,
      maxAllowed: total - 2,
      formatAr: (n) => arCount(n, AR_NOUNS.dinar),
      formatEn: (n) => `${n} dinars`,
    });
    return {
      promptAr: `تقاسم أخوان مبلغ ${arCount(total, AR_NOUNS.dinar)} بنسبة (${r1} : ${r2}). بكم ديناراً يزيد نصيب الأخ الأكبر على نصيب الأخ الأصغر؟`,
      promptEn: `Two brothers split ${total} dinars in the ratio ${r1} : ${r2}. By how many dinars does the larger share exceed the smaller share?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `تقسيم مبلغ ${total} ديناراً بنسبة ${r1} إلى ${r2}`,
        preserveLtrCoordinates: true,
        data: {
          badgeAr: "التقسيم التناسبي",
          badgeEn: "Ratio Sharing",
          lines: [`Total = ${total}`, `Ratio = ${r1} : ${r2}`, `Difference = ?`],
        },
      },
      options,
      correctOptionId,
      parameters: { total, r1, r2 },
      summaryAr: `مجموع الأجزاء = ${r1 + r2}، وقيمة الجزء = ${unit}، والفرق بين النصيبين = (${r2} − ${r1}) × ${unit} = ${arCount(diff, AR_NOUNS.dinar)}.`,
      summaryEn: `Total parts = ${r1 + r2}, 1 part = ${unit}, difference = (${r2} − ${r1}) × ${unit} = ${diff} dinars.`,
      stepsAr: [
        `مجموع أجزاء النسبة = ${r1} + ${r2} = ${r1 + r2} أجزاء.`,
        `قيمة الجزء الواحد = ${total} ÷ ${r1 + r2} = ${unit}.`,
        `الفرق بالأجزاء = ${r2} − ${r1} = ${r2 - r1}، أي ${r2 - r1} × ${unit} = ${arCount(diff, AR_NOUNS.dinar)}.`,
      ],
      stepsEn: [
        `Total parts = ${r1 + r2}, so 1 part = ${total} ÷ ${r1 + r2} = ${unit}.`,
        `Difference = (${r2} − ${r1}) × ${unit} = ${diff} dinars.`,
      ],
      hintsAr: [
        `اجمع أجزاء النسبة (${r1} + ${r2}) ثم اقسم المبلغ الكلي عليها.`,
        "احسب نصيب كل أخ ثم اطرح الأصغر من الأكبر.",
        `قيمة الجزء الواحد = ${unit}.`,
      ],
      hintsEn: [
        `Divide ${total} by (${r1} + ${r2}) to find 1 part.`,
        `Multiply the part difference (${r2 - r1}) by 1 part.`,
        `1 part equals ${unit} dinars.`,
      ],
    };
  },
  solve: (p) => String(((p.total as number) / ((p.r1 as number) + (p.r2 as number))) * ((p.r2 as number) - (p.r1 as number))),
});

// L3-B4-04: Regular Polygon Interior Angle
const L3_B4_04 = makeKangarooTemplate({
  templateId: "L3-B4-04",
  axis: "SPA",
  points: 4,
  build(rng) {
    const presets = [
      { sides: 5, ar: "خماسي منتظم", en: "regular pentagon", ang: 108 },
      { sides: 6, ar: "سداسي منتظم", en: "regular hexagon", ang: 120 },
      { sides: 8, ar: "ثماني منتظم", en: "regular octagon", ang: 135 },
      { sides: 9, ar: "تساعي منتظم", en: "regular nonagon", ang: 140 },
      { sides: 10, ar: "عشاري منتظم", en: "regular decagon", ang: 144 },
    ];
    const pr = rng.pick(presets);
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: pr.ang,
      pedagogicalDistractors: [360 / pr.sides, pr.ang - 12, pr.ang + 12, 120, 135, 108],
      minAllowed: 60,
      maxAllowed: 165,
      formatAr: (n) => `${n}°`,
      formatEn: (n) => `${n}°`,
    });
    return {
      promptAr: `ما قياس الزاوية الداخلية الواحدة في مضلّعٍ ${pr.ar} (له ${pr.sides} أضلاع متساوية)؟`,
      promptEn: `What is the measure of ONE interior angle of a ${pr.en} (${pr.sides} equal sides)?`,
      visual: {
        component: "GeometryDiagram",
        rendererVersion: "1.0.0",
        ariaLabelAr: `مضلع ${pr.ar} له ${pr.sides} أضلاع`,
        preserveLtrCoordinates: true,
        data: {
          variant: "polygon-angles",
          labels: [`n = ${pr.sides}`],
          params: { sides: pr.sides },
          captionAr: "الزاوية الخارجية = 360° ÷ n، والداخلية = 180° − الخارجية",
          captionEn: "Exterior angle = 360° ÷ n, Interior angle = 180° − Exterior",
        },
      },
      options,
      correctOptionId,
      parameters: { sides: pr.sides },
      summaryAr: `الزاوية الخارجية = 360° ÷ ${pr.sides} = ${360 / pr.sides}°، إذن الزاوية الداخلية = 180° − ${360 / pr.sides}° = ${pr.ang}°.`,
      summaryEn: `Exterior = 360° ÷ ${pr.sides} = ${360 / pr.sides}°, so Interior = 180° − ${360 / pr.sides}° = ${pr.ang}°.`,
      stepsAr: [
        `مجموع الزوايا الداخلية = (${pr.sides} − 2) × 180° = ${(pr.sides - 2) * 180}°.`,
        `نقسم على ${pr.sides} زوايا متساوية: ${(pr.sides - 2) * 180}° ÷ ${pr.sides} = ${pr.ang}°.`,
      ],
      stepsEn: [
        `Exterior angle = 360° ÷ ${pr.sides} = ${360 / pr.sides}°.`,
        `Interior angle = 180° − ${360 / pr.sides}° = ${pr.ang}°.`,
      ],
      hintsAr: [
        `الطريقة الأسرع: اقسم 360° على عدد الأضلاع (${pr.sides}) لتجد الزاوية الخارجية.`,
        "اطرح الزاوية الخارجية من 180° لتحصل على الزاوية الداخلية!",
        `أو استخدم القانون: (${pr.sides} − 2) × 180° ÷ ${pr.sides}.`,
      ],
      hintsEn: [
        `Fast trick: exterior angle = 360° ÷ ${pr.sides}.`,
        "Subtract the exterior angle from 180°.",
        `Or use (${pr.sides} − 2) × 180° ÷ ${pr.sides}.`,
      ],
    };
  },
  solve: (p) => String(180 - 360 / (p.sides as number)),
});

// L3-B4-05: Uniform Border Walkway Area Around a Garden
const L3_B4_05 = makeKangarooTemplate({
  templateId: "L3-B4-05",
  axis: "MEA",
  points: 4,
  build(rng) {
    const l = rng.pick([8, 10, 12]);
    const w = rng.pick([5, 6, 8]);
    const b = rng.pick([1, 2]);
    const outerArea = (l + 2 * b) * (w + 2 * b);
    const innerArea = l * w;
    const pathArea = outerArea - innerArea;
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: pathArea,
      pedagogicalDistractors: [2 * (l + w) * b, (l + b) * (w + b) - innerArea, outerArea, pathArea + 4, pathArea - 4],
      minAllowed: 12,
      maxAllowed: 180,
      formatAr: (n) => `${n} م²`,
      formatEn: (n) => `${n} m²`,
    });
    return {
      promptAr: `حديقة مستطيلة طولها ${l} م وعرضها ${w} م، يحيط بها من الخارج ممرّ منتظم عرضه ${b} م من جميع الجهات. ما مساحة الممرّ فقط؟`,
      promptEn: `A ${l} m by ${w} m rectangular garden is surrounded on all four sides by a uniform ${b} m wide walkway. What is the area of the walkway alone?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `حديقة ${l} في ${w} م يحيط بها ممر عرضه ${b} م`,
        preserveLtrCoordinates: true,
        data: {
          badgeAr: "مساحة الممرّ المحيط",
          badgeEn: "Border Walkway Area",
          lines: [`Garden: ${l} m × ${w} m`, `Outer: ${l + 2 * b} m × ${w + 2 * b} m`, `Walkway Area = ?`],
        },
      },
      options,
      correctOptionId,
      parameters: { l, w, b },
      summaryAr: `المساحة الخارجية (${outerArea}) − مساحة الحديقة (${innerArea}) = ${pathArea} م².`,
      summaryEn: `Outer area (${outerArea}) − garden area (${innerArea}) = ${pathArea} m².`,
      stepsAr: [
        `يزداد كلّ من الطول والعرض بمقدار (${b} + ${b} = ${2 * b} م) ليصبح المستطيل الخارجي ${l + 2 * b} م × ${w + 2 * b} م.`,
        `مساحة المستطيل الخارجي = ${outerArea} م²، ومساحة الحديقة = ${innerArea} م².`,
        `مساحة الممرّ = ${outerArea} − ${innerArea} = ${pathArea} م².`,
      ],
      stepsEn: [
        `Outer dimensions = (${l} + ${2 * b}) × (${w} + ${2 * b}) = ${l + 2 * b} × ${w + 2 * b} → ${outerArea} m².`,
        `Walkway = ${outerArea} − ${innerArea} = ${pathArea} m².`,
      ],
      hintsAr: [
        `انتبه! الممرّ يزيد الطول من جهتين (${b} يميناً و${b} يساراً) وكذلك العرض!`,
        `احسب مساحة المستطيل الكبير (${l + 2 * b} × ${w + 2 * b}).`,
        `اطرح مساحة الحديقة الداخلية (${l} × ${w}).`,
      ],
      hintsEn: [
        `Remember to add ${b} m on BOTH sides of the length and width!`,
        `Compute outer area: ${l + 2 * b} × ${w + 2 * b}.`,
        `Subtract inner garden area (${l * w}).`,
      ],
    };
  },
  solve: (p) => {
    const l = p.l as number;
    const w = p.w as number;
    const b = p.b as number;
    return String((l + 2 * b) * (w + 2 * b) - l * w);
  },
});

// L3-B4-06: Two Cyclists Riding Toward Each Other
const L3_B4_06 = makeKangarooTemplate({
  templateId: "L3-B4-06",
  axis: "MEA",
  points: 4,
  build(rng) {
    const v1 = rng.pick([12, 14, 15, 18]);
    const v2 = rng.pick([10, 12, 16, 20]);
    const t = rng.pick([2, 3, 4]);
    const dist = (v1 + v2) * t;
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: t,
      pedagogicalDistractors: [t - 1, t + 1, t + 2, t + 3, 6],
      minAllowed: 1,
      maxAllowed: 9,
      formatAr: (n) => arCount(n, AR_NOUNS.hour),
      formatEn: (n) => (n === 1 ? "1 hour" : `${n} hours`),
    });
    return {
      promptAr: `انطلق درّاجان في الوقت نفسه من مدينتين تفصل بينهما مسافة ${dist} كم باتجاه بعضهما بعضاً. سرعة الأول ${v1} كم/س وسرعة الثاني ${v2} كم/س. بعد كم ساعةً سيلتقيان؟`,
      promptEn: `Two cyclists start at the same time from two towns ${dist} km apart and ride toward each other at ${v1} km/h and ${v2} km/h. After how many hours will they meet?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `دراجان بينهما ${dist} كم بسرعتي ${v1} و ${v2} كم في الساعة`,
        preserveLtrCoordinates: true,
        data: {
          badgeAr: "السرعة النسبية والالتقاء",
          badgeEn: "Meeting Speed",
          lines: [`${v1} km/h →   [ ${dist} km ]   ← ${v2} km/h`, `Meeting Time = ?`],
        },
      },
      options,
      correctOptionId,
      parameters: { dist, v1, v2 },
      summaryAr: `مجموع السرعتين = ${v1 + v2} كم/س، إذن زمن الالتقاء = ${dist} ÷ ${v1 + v2} = ${arCount(t, AR_NOUNS.hour)}.`,
      summaryEn: `Combined speed = ${v1 + v2} km/h, so time = ${dist} ÷ ${v1 + v2} = ${t} hours.`,
      stepsAr: [
        `في كل ساعة تقترب المسافة بينهما بمقدار: ${v1} + ${v2} = ${v1 + v2} كم.`,
        `الزمن اللازم لقطع ${dist} كم معاً = ${dist} ÷ ${v1 + v2} = ${arCount(t, AR_NOUNS.hour)}.`,
      ],
      stepsEn: [`They close the gap at ${v1} + ${v2} = ${v1 + v2} km/h.`, `Time = ${dist} ÷ ${v1 + v2} = ${t} hours.`],
      hintsAr: [
        "لأنهما يتحركان باتجاه بعضهما، نجمع سرعتيهما معاً!",
        `في ساعة واحدة يقطعان معاً ${v1 + v2} كم.`,
        `اقسم ${dist} على ${v1 + v2}.`,
      ],
      hintsEn: [
        "Since they move toward each other, add their speeds!",
        `Combined speed = ${v1 + v2} km/h.`,
        `Divide ${dist} by ${v1 + v2}.`,
      ],
    };
  },
  solve: (p) => String((p.dist as number) / ((p.v1 as number) + (p.v2 as number))),
});

// L3-B4-07: Coordinate Plane Triangle Area
const L3_B4_07 = makeKangarooTemplate({
  templateId: "L3-B4-07",
  axis: "SPA",
  points: 4,
  build(rng) {
    const x1 = rng.int(0, 1);
    const base = rng.pick([4, 6]);
    const x2 = x1 + base;
    const x3 = rng.int(1, 5);
    const h = rng.pick([3, 4, 5, 6]);
    const area = (base * h) / 2;
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: area,
      pedagogicalDistractors: [base * h, area - 2, area + 2, area + 4, base + h],
      minAllowed: 4,
      maxAllowed: 40,
      formatAr: (n) => `${n} وحدات مربعة`,
      formatEn: (n) => `${n} sq units`,
    });
    return {
      promptAr: `ما مساحة المثلث المرسوم في المستوى الإحداثي والذي رؤوسه A(${x1}, 0) و B(${x2}, 0) و C(${x3}, ${h})؟`,
      promptEn: `What is the area of the triangle on the coordinate grid with vertices A(${x1}, 0), B(${x2}, 0), and C(${x3}, ${h})?`,
      visual: {
        component: "CoordinateGraph",
        rendererVersion: "1.0.0",
        ariaLabelAr: `مثلث على الشبكة الإحداثية رؤوسه (${x1},0) و(${x2},0) و(${x3},${h})`,
        preserveLtrCoordinates: true,
        data: {
          points: [
            { x: x1, y: 0, label: `A(${x1},0)` },
            { x: x2, y: 0, label: `B(${x2},0)` },
            { x: x3, y: h, label: `C(${x3},${h})` },
          ],
          connectPolygon: true,
          maxCoord: 7,
          captionAr: "اقرأ طول القاعدة على محور السينات والارتفاع على محور الصادات",
          captionEn: "Read the base along the x-axis and height along the y-axis",
        },
      },
      options,
      correctOptionId,
      parameters: { base, h },
      summaryAr: `طول القاعدة = ${base} والارتفاع = ${h}، إذن المساحة = (${base} × ${h}) ÷ 2 = ${area} وحدات مربعة.`,
      summaryEn: `Base = ${base}, height = ${h}, area = ½ × ${base} × ${h} = ${area}.`,
      stepsAr: [
        `طول القاعدة AB = ${x2} − ${x1} = ${base} وحدات.`,
        `الارتفاع العمودي من النقطة C إلى محور السينات = ${h}.`,
        `المساحة = (${base} × ${h}) ÷ 2 = ${area}.`,
      ],
      stepsEn: [`Base AB = ${base}, height = ${h}.`, `Area = ½ × ${base} × ${h} = ${area}.`],
      hintsAr: [
        `احسب طول القاعدة AB بطرح ${x1} من ${x2}.`,
        `الارتفاع هو الإحداثي الصادي للرأس C (${h}).`,
        "مساحة المثلث = نصف × القاعدة × الارتفاع.",
      ],
      hintsEn: [`Base = ${x2} − ${x1} = ${base}.`, `Height = ${h}.`, "Area = ½ × base × height."],
    };
  },
  solve: (p) => String(((p.base as number) * (p.h as number)) / 2),
});

// L3-B4-08: Counting 3-Digit Numbers with Distinct Digits (Including 0 Trap!)
const L3_B4_08 = makeKangarooTemplate({
  templateId: "L3-B4-08",
  axis: "COM",
  points: 4,
  build(rng) {
    const hasZero = rng.bool();
    const nCards = rng.pick([4, 5]);
    // If hasZero: first digit has (nCards - 1) choices, then (nCards - 1), then (nCards - 2)!
    // If !hasZero: nCards * (nCards - 1) * (nCards - 2)
    const count = hasZero
      ? (nCards - 1) * (nCards - 1) * (nCards - 2)
      : nCards * (nCards - 1) * (nCards - 2);
    const digits = hasZero
      ? [0, ...rng.sample([1, 2, 3, 4, 5, 6, 7, 8, 9], nCards - 1).sort((a, b) => a - b)]
      : rng.sample([1, 2, 3, 4, 5, 6, 7, 8, 9], nCards).sort((a, b) => a - b);

    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: count,
      pedagogicalDistractors: [
        nCards * (nCards - 1) * (nCards - 2),
        count - 6,
        count + 6,
        nCards ** 3,
        count / 2,
      ],
      minAllowed: 6,
      maxAllowed: 120,
    });
    return {
      promptAr: `كم عدداً مختلفاً مكوّناً من 3 منازل (بأرقام غير متكرّرة) يمكن تكوينه باستخدام البطاقات: (${digits.join("، ")})؟`,
      promptEn: `How many different 3-digit numbers with NO repeated digits can be formed using the cards (${digits.join(", ")})?`,
      visual: {
        component: "NumberTiles",
        rendererVersion: "1.0.0",
        ariaLabelAr: `بطاقات أرقام ${digits.join(" و ")} لتكوين أعداد من 3 منازل`,
        preserveLtrCoordinates: true,
        data: {
          tiles: digits.map((d) => ({ text: String(d), tone: d === 0 ? ("rose" as const) : ("purple" as const) })),
          captionAr: hasZero ? "تذكّر: لا يمكن وضع الصفر (0) في منزلة المئات!" : "دون تكرار أي رقم في العدد نفسه",
          captionEn: hasZero ? "Remember: 0 CANNOT go in the hundreds place!" : "No repeated digits allowed",
        },
      },
      options,
      correctOptionId,
      parameters: { hasZero, nCards },
      summaryAr: hasZero
        ? `للمئات (${nCards - 1}) خيارات دون الصفر، وللعشرات (${nCards - 1})، وللآحاد (${nCards - 2}) ← المجموع = ${count}.`
        : `للمئات (${nCards}) خيارات، وللعشرات (${nCards - 1})، وللآحاد (${nCards - 2}) ← المجموع = ${count}.`,
      summaryEn: hasZero
        ? `Choices: ${nCards - 1} × ${nCards - 1} × ${nCards - 2} = ${count}.`
        : `Choices: ${nCards} × ${nCards - 1} × ${nCards - 2} = ${count}.`,
      stepsAr: hasZero
        ? [
            `منزلة المئات لا تقبل الصفر، فلها (${nCards - 1}) خيارات فقط.`,
            `منزلة العشرات تقبل الصفر الآن (بعد استبعاد رقم المئات)، فلها (${nCards - 1}) خيارات.`,
            `منزلة الآحاد لها (${nCards - 2}) خيارات ← ${nCards - 1} × ${nCards - 1} × ${nCards - 2} = ${count}.`,
          ]
        : [
            `نضرب عدد الخيارات المتاحة لكل منزلة: ${nCards} × ${nCards - 1} × ${nCards - 2} = ${count}.`,
          ],
      stepsEn: hasZero
        ? [
            `Hundreds: ${nCards - 1} choices (no 0). Tens: ${nCards - 1}. Ones: ${nCards - 2}.`,
            `Total = ${nCards - 1} × ${nCards - 1} × ${nCards - 2} = ${count}.`,
          ]
        : [`Total = ${nCards} × ${nCards - 1} × ${nCards - 2} = ${count}.`],
      hintsAr: [
        hasZero ? "احذر! الصفر لا يمكن وضعه في خانة المئات في عدد من 3 منازل." : "ابدأ بخانة المئات ثم العشرات ثم الآحاد.",
        "اضرب عدد الخيارات المتاحة لكل خانة.",
        "في كل خطوة يقل عدد البطاقات المتبقية بمقدار 1.",
      ],
      hintsEn: [
        hasZero ? "0 cannot be the leading hundreds digit!" : "Count choices for hundreds, then tens, then ones.",
        "Multiply the number of choices for each place.",
        "Each used card leaves 1 fewer card for the next place.",
      ],
    };
  },
  solve: (p) => {
    const n = p.nCards as number;
    return String(p.hasZero ? (n - 1) * (n - 1) * (n - 2) : n * (n - 1) * (n - 2));
  },
});

// L3-B4-09: Painted N×N×N Cube — Unpainted Interior or 1-Face Cubes
const L3_B4_09 = makeKangarooTemplate({
  templateId: "L3-B4-09",
  axis: "SPA",
  points: 4,
  build(rng) {
    const n = rng.pick([4, 5]);
    const askZero = rng.bool();
    const ans = askZero ? (n - 2) ** 3 : 6 * (n - 2) ** 2;
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [(n - 2) ** 3, 6 * (n - 2) ** 2, 12 * (n - 2), ans - 4, ans + 6],
      minAllowed: 4,
      maxAllowed: 80,
      formatAr: (k) => arCount(k, AR_NOUNS.cube),
      formatEn: (k) => `${k} cubes`,
    });
    return {
      promptAr: askZero
        ? `طُلِيَ السطح الخارجي بالكامل لمكعب كبير مكوّن من (${n}×${n}×${n}) مكعبات صغيرة ثم فُكّك. كم مكعباً صغيراً لم يصل إليه أيّ طلاءٍ على الإطلاق (0 أوجه ملوّنة)؟`
        : `طُلِيَ السطح الخارجي بالكامل لمكعب كبير مكوّن من (${n}×${n}×${n}) مكعبات صغيرة ثم فُكّك. كم مكعباً صغيراً له وجهٌ واحدٌ ملوّنٌ فقط؟`,
      promptEn: askZero
        ? `The entire exterior of an ${n}×${n}×${n} cube is painted and then cut into unit cubes. How many unit cubes have NO painted faces at all?`
        : `The entire exterior of an ${n}×${n}×${n} cube is painted and then cut into unit cubes. How many unit cubes have EXACTLY ONE painted face?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `مكعب ${n} في ${n} في ${n} مطلي بالكامل من الخارج`,
        preserveLtrCoordinates: true,
        data: {
          badgeAr: `مكعب (${n} × ${n} × ${n}) مطلي من الخارج`,
          badgeEn: `Painted ${n} × ${n} × ${n} Cube`,
          lines: [askZero ? `0 painted faces = ?` : `1 painted face = ?`],
        },
      },
      options,
      correctOptionId,
      parameters: { n, askZero },
      summaryAr: askZero
        ? `المكعبات الداخلية غير المطلية تشكّل مكعباً أبعاده (${n - 2}×${n - 2}×${n - 2}) = ${arCount(ans, AR_NOUNS.cube)}.`
        : `على كل وجه من الأوجه الستة يوجد (${n - 2}×${n - 2}) مكعبات وسطية، فالمجموع = 6 × ${(n - 2) ** 2} = ${arCount(ans, AR_NOUNS.cube)}.`,
      summaryEn: askZero
        ? `Unpainted interior core = (${n - 2})³ = ${ans} cubes.`
        : `Center of each of 6 faces = 6 × (${n - 2})² = ${ans} cubes.`,
      stepsAr: askZero
        ? [
            `عند إزالة الطبقة الخارجية المطلية من الجهات الست يتقلّص كل بُعد بمقدار 2 ليصبح (${n - 2}).`,
            `عدد المكعبات غير المطلية = ${n - 2} × ${n - 2} × ${n - 2} = ${arCount(ans, AR_NOUNS.cube)}.`,
          ]
        : [
            `في وسط كل وجه من أوجه المكعب الستة يوجد مربع داخلي أبعاده (${n - 2} × ${n - 2}) = ${(n - 2) ** 2} مكعبات.`,
            `بما أن للمكعب 6 أوجه: 6 × ${(n - 2) ** 2} = ${arCount(ans, AR_NOUNS.cube)}.`,
          ],
      stepsEn: askZero
        ? [`Remove 1 layer from all 6 sides → (${n - 2})³ = ${ans} cubes.`]
        : [`Each of the 6 faces has (${n - 2})² = ${(n - 2) ** 2} center cubes → 6 × ${(n - 2) ** 2} = ${ans}.`],
      hintsAr: [
        askZero ? "قشّر الطبقة الخارجية من كل جهة — ما أبعاد المكعب المتبقي في القلب؟" : "انظر إلى وجه واحد من المكعب واستبعد الحواف والزوايا!",
        askZero ? `الأبعاد الداخلية هي (${n - 2} × ${n - 2} × ${n - 2}).` : `في وسط الوجه الواحد يوجد (${n - 2} × ${n - 2}) مكعبات ذات وجه واحد.`,
        askZero ? "احسب حاصل ضرب الأبعاد الثلاثة." : "اضرب العدد في 6 أوجه.",
      ],
      hintsEn: [
        askZero ? "Peel off the outer layer on all 6 sides." : "Look at the interior squares of one face (excluding edges).",
        askZero ? `Core is (${n - 2}) × (${n - 2}) × (${n - 2}).` : `One face has (${n - 2})² such cubes.`,
        askZero ? "Cube that number." : "Multiply by 6 faces.",
      ],
    };
  },
  solve: (p) => {
    const n = p.n as number;
    return String(p.askZero ? (n - 2) ** 3 : 6 * (n - 2) ** 2);
  },
});

// L3-B4-10: Two-Step Fraction Remainder Chain
const L3_B4_10 = makeKangarooTemplate({
  templateId: "L3-B4-10",
  axis: "NUM",
  points: 4,
  build(rng) {
    // Spent 1/3 -> left 2/3; then spent 1/2 of remainder -> left 1/3 of original!
    // Or spent 1/4 -> left 3/4; then spent 1/3 of remainder -> left 1/2 of original!
    const presets = [
      { f1Ar: "ثلث (1/3)", f1En: "1/3", f2Ar: "نصف (1/2)", f2En: "1/2", mult: 3 },
      { f1Ar: "ربع (1/4)", f1En: "1/4", f2Ar: "ثلث (1/3)", f2En: "1/3", mult: 2 },
      { f1Ar: "خمس (1/5)", f1En: "1/5", f2Ar: "نصف (1/2)", f2En: "1/2", mult: 2.5 },
    ].filter((x) => Number.isInteger(x.mult));
    const pr = rng.pick(presets);
    const left = rng.int(12, 30);
    const original = left * pr.mult;
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: original,
      pedagogicalDistractors: [left * 4, left * 2, original - 6, original + 6, left + 12],
      minAllowed: 18,
      maxAllowed: 120,
      formatAr: (n) => arCount(n, AR_NOUNS.dinar),
      formatEn: (n) => `${n} dinars`,
    });
    return {
      promptAr: `كان مع سارة مبلغ من المال. أنفقت ${pr.f1Ar} المبلغ في المكتبة، ثم أنفقت ${pr.f2Ar} ما تبقّى معها في المخبز، فبقي معها في النهاية ${arCount(left, AR_NOUNS.dinar)}. كم ديناراً كان معها في البداية؟`,
      promptEn: `Sara spent ${pr.f1En} of her money at a bookstore, then spent ${pr.f2En} of what was LEFT at a bakery, ending up with ${left} dinars. How much money did she start with?`,
      visual: {
        component: "FlowSteps",
        rendererVersion: "1.0.0",
        ariaLabelAr: `سلسلة إنفاق كسري انتهت بمبلغ ${left} ديناراً`,
        preserveLtrCoordinates: true,
        data: {
          stepsAr: [`أنفقت ${pr.f1Ar}`, `أنفقت ${pr.f2Ar} الباقي`],
          stepsEn: [`Spent ${pr.f1En}`, `Spent ${pr.f2En} of rest`],
          endValue: left,
        },
      },
      options,
      correctOptionId,
      parameters: { left, mult: pr.mult },
      summaryAr: `المبلغ النهائي (${left}) يمثّل 1/${pr.mult} من المبلغ الأصلي، إذن بدأت بـ ${arCount(original, AR_NOUNS.dinar)}.`,
      summaryEn: `The remaining ${left} dinars is 1/${pr.mult} of the start → ${original} dinars.`,
      stepsAr: [
        "نعمل بالعكس أو نمثّل المبلغ الكلي بشريط مقسّم إلى أجزاء متساوية.",
        `نجد أن ما تبقّى في النهاية (${left}) يساوي بالضبط 1/${pr.mult} من المبلغ الأصلي.`,
        `إذن المبلغ الأصلي = ${left} × ${pr.mult} = ${arCount(original, AR_NOUNS.dinar)}.`,
      ],
      stepsEn: [`Remaining fraction = 1/${pr.mult} of original.`, `Original = ${left} × ${pr.mult} = ${original} dinars.`],
      hintsAr: [
        "ارسم شريطاً مقسّماً إلى أجزاء متساوية وشطّب ما أنفقته خطوةً بخطوة.",
        "اعمل بالعكس من المبلغ المتبقي في النهاية!",
        `اضرب ${left} في ${pr.mult}.`,
      ],
      hintsEn: ["Draw a bar model or work backwards from the end.", `Multiply ${left} by ${pr.mult}.`, "Verify step by step."],
    };
  },
  solve: (p) => String((p.left as number) * (p.mult as number)),
});

// L3-B4-11: Units Digit of a Power (a^k mod 10)
function modPow10(base: number, exp: number): number {
  let r = 1;
  for (let i = 0; i < exp; i++) r = (r * base) % 10;
  return r;
}

const L3_B4_11 = makeKangarooTemplate({
  templateId: "L3-B4-11",
  axis: "NUM",
  points: 4,
  build(rng) {
    const base = rng.pick([2, 3, 7, 8]);
    const exp = rng.pick([13, 14, 15, 17, 18, 19, 21, 22, 23, 25]);
    const ans = modPow10(base, exp);
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [modPow10(base, 1), modPow10(base, 2), modPow10(base, 3), modPow10(base, 4), (base * exp) % 10],
      minAllowed: 1,
      maxAllowed: 9,
    });
    return {
      promptAr: `ما رقم الآحاد في ناتج القوّة ${base}^${exp} (أي ضرب العدد ${base} في نفسه ${exp} مرةً)؟`,
      promptEn: `What is the UNITS (last) digit of ${base}^${exp}?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `إيجاد رقم الآحاد للعدد ${base} أس ${exp}`,
        preserveLtrCoordinates: true,
        data: {
          badgeAr: "دورية رقم الآحاد",
          badgeEn: "Units Digit Cycle",
          lines: [`${base}¹=${modPow10(base, 1)}, ${base}²=${modPow10(base, 2)}, ${base}³=${modPow10(base, 3)}, ${base}⁴=${modPow10(base, 4)}`, `Last digit of ${base}^${exp} = ?`],
        },
      },
      options,
      correctOptionId,
      parameters: { base, exp },
      summaryAr: `يتكرّر رقم آحاد قوى العدد ${base} كلّ 4 أسس، وباقي قسمة ${exp} على 4 هو ${exp % 4 || 4}، فيكون رقم الآحاد هو ${ans}.`,
      summaryEn: `The units digit of ${base}^k repeats every 4 powers; ${exp} mod 4 = ${exp % 4 || 4}, giving ${ans}.`,
      stepsAr: [
        `دورة آحاد قوى ${base} طولها 4: (${modPow10(base, 1)}، ${modPow10(base, 2)}، ${modPow10(base, 3)}، ${modPow10(base, 4)}).`,
        `نقسم الأس ${exp} على 4 فيكون الباقي ${exp % 4}.`,
        `الرقم المقابل في الدورة هو ${ans}.`,
      ],
      stepsEn: [
        `Cycle of length 4: ${modPow10(base, 1)}, ${modPow10(base, 2)}, ${modPow10(base, 3)}, ${modPow10(base, 4)}.`,
        `${exp} leaves remainder ${exp % 4} mod 4 → units digit is ${ans}.`,
      ],
      hintsAr: [
        "رقم الآحاد يتكرر في نمط دوري كل 4 قوى!",
        `اقسم الأس (${exp}) على 4 وانظر إلى الباقي.`,
        "طابق الباقي مع أول أربع قوى للعدد.",
      ],
      hintsEn: ["The last digit repeats every 4 powers!", `Divide ${exp} by 4 and check the remainder.`, "Match the remainder to the cycle."],
    };
  },
  solve: (p) => String(modPow10(p.base as number, p.exp as number)),
});

// L3-B4-12: Venn Diagram With Neither Outside
const L3_B4_12 = makeKangarooTemplate({
  templateId: "L3-B4-12",
  axis: "LOG",
  points: 4,
  build(rng) {
    const both = rng.int(4, 8);
    const onlyA = rng.int(6, 11);
    const onlyB = rng.int(5, 10);
    const neither = rng.int(3, 7);
    const total = onlyA + both + onlyB + neither;
    const totalA = onlyA + both;
    const totalB = onlyB + both;
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: neither,
      pedagogicalDistractors: [neither - 1, neither + 1, neither + 2, total - totalA - totalB + both + 3, both],
      minAllowed: 1,
      maxAllowed: 15,
    });
    return {
      promptAr: `في نادٍ رياضي يضم ${total} عضواً، يمارس ${totalA} عضواً السباحة، ويمارس ${totalB} عضواً كرة القدم، ويمارس ${both} أعضاء الرياضتين معاً. كم عضواً لا يمارس أياً من الرياضتين؟`,
      promptEn: `In a club of ${total} members, ${totalA} swim, ${totalB} play football, and ${both} do BOTH. How many members do NEITHER sport?`,
      visual: {
        component: "VennTwo",
        rendererVersion: "1.0.0",
        ariaLabelAr: `مخطط فن لنادي من ${total} عضواً`,
        preserveLtrCoordinates: true,
        data: {
          leftLabelAr: `السباحة (${totalA})`,
          leftLabelEn: `Swimming (${totalA})`,
          rightLabelAr: `كرة القدم (${totalB})`,
          rightLabelEn: `Football (${totalB})`,
          leftVal: `${onlyA}`,
          midVal: `${both}`,
          rightVal: `${onlyB}`,
          outsideVal: "خارج الدائرتين: ؟",
        },
      },
      options,
      correctOptionId,
      parameters: { total, totalA, totalB, both },
      summaryAr: `الممارسون لرياضة واحدة على الأقل = ${totalA} + ${totalB} − ${both} = ${total - neither}، فيتبقّى ${neither} خارج الدائرتين.`,
      summaryEn: `At least one sport = ${totalA} + ${totalB} − ${both} = ${total - neither}, leaving ${neither} neither.`,
      stepsAr: [
        `عدد من يمارس رياضة واحدة على الأقل = ${totalA} + ${totalB} − ${both} = ${total - neither}.`,
        `عدد من لا يمارس أياً منهما = ${total} − ${total - neither} = ${neither}.`,
      ],
      stepsEn: [`Union = ${totalA} + ${totalB} − ${both} = ${total - neither}.`, `Neither = ${total} − ${total - neither} = ${neither}.`],
      hintsAr: [
        `اطرح المشتركين (${both}) من مجموع الدائرتين (${totalA} + ${totalB}) حتى لا تعدّهم مرتين.`,
        `اطرح عدد من يمارس رياضة على الأقل من إجمالي الأعضاء (${total}).`,
        "تحقّق بجمع المناطق الأربع: السباحة فقط + المشترك + القدم فقط + الخارج.",
      ],
      hintsEn: [`Compute ${totalA} + ${totalB} − ${both}.`, `Subtract that union from ${total}.`, "Check that all 4 regions sum to the total."],
    };
  },
  solve: (p) => String((p.total as number) - ((p.totalA as number) + (p.totalB as number) - (p.both as number))),
});

export const L3_TIER4_GENERATORS: readonly TemplateGeneratorModule[] = [
  L3_B4_01,
  L3_B4_02,
  L3_B4_03,
  L3_B4_04,
  L3_B4_05,
  L3_B4_06,
  L3_B4_07,
  L3_B4_08,
  L3_B4_09,
  L3_B4_10,
  L3_B4_11,
  L3_B4_12,
];
