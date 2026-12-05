/**
 * SUPER MIND CHALLENGE — Level 4 (Cadet — Grades 7 & 8 / الأول والثاني المتوسط)
 * 12 Distinct Easy (3-Point) Kangaroo Cadet Generators (L4-C3-01 .. L4-C3-12)
 */

import type { TemplateGeneratorModule } from "../../types";
import {
  buildFiveChoiceOptions,
  buildFiveNumericOptions,
  makeKangarooTemplate,
} from "../upper-factory";
import { AR_NOUNS, arCount } from "../../arabic-grammar";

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

// L4-C3-01: Linear Equation a(x + b) = c
const L4_C3_01 = makeKangarooTemplate({
  templateId: "L4-C3-01",
  axis: "NUM",
  points: 3,
  build(rng) {
    const a = rng.pick([3, 4, 5, 6]);
    const x = rng.int(4, 14);
    const b = rng.int(2, 9);
    const c = a * (x + b);
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: x,
      pedagogicalDistractors: [x + b, x - 1, x + 1, x + 2, c / a],
      minAllowed: 1,
      maxAllowed: 30,
    });
    return {
      promptAr: `إذا كان ${a}(x + ${b}) = ${c}، فما قيمة x؟`,
      promptEn: `If ${a}(x + ${b}) = ${c}, what is the value of x?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `معادلة خطية ${a} ضرب (x + ${b}) يساوي ${c}`,
        preserveLtrCoordinates: true,
        data: { badgeAr: "حلّ المعادلة الخطية", badgeEn: "Linear Equation", lines: [`${a}(x + ${b}) = ${c}`, "x = ?"] },
      },
      options,
      correctOptionId,
      parameters: { a, b, c },
      summaryAr: `بقسمة الطرفين على ${a} نجد x + ${b} = ${c / a}، ثم بطرح ${b} نصل إلى x = ${x}.`,
      summaryEn: `Divide by ${a}: x + ${b} = ${c / a}, then subtract ${b} → x = ${x}.`,
      stepsAr: [`نقسم الطرفين على ${a}: x + ${b} = ${c / a}.`, `نطرح ${b}: x = ${c / a} − ${b} = ${x}.`],
      stepsEn: [`Divide both sides by ${a}: x + ${b} = ${c / a}.`, `Subtract ${b}: x = ${x}.`],
      hintsAr: [`اقسم الطرفين على ${a} أولاً.`, `يصبح لدينا x + ${b} = ${c / a}.`, `اطرح ${b} من الطرفين.`],
      hintsEn: [`Divide both sides by ${a}.`, `Then x + ${b} = ${c / a}.`, `Subtract ${b}.`],
    };
  },
  solve: (p) => String((p.c as number) / (p.a as number) - (p.b as number)),
});

// L4-C3-02: Pythagorean Triple Missing Side
const L4_C3_02 = makeKangarooTemplate({
  templateId: "L4-C3-02",
  axis: "SPA",
  points: 3,
  build(rng) {
    const triples: [number, number, number][] = [
      [3, 4, 5],
      [6, 8, 10],
      [5, 12, 13],
      [8, 15, 17],
      [9, 12, 15],
      [7, 24, 25],
    ];
    const [a, b, c] = rng.pick(triples);
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: c,
      pedagogicalDistractors: [a + b, c - 1, c + 1, c + 2, b + 2],
      minAllowed: 4,
      maxAllowed: 35,
      formatAr: (n) => `${n} سم`,
      formatEn: (n) => `${n} cm`,
    });
    return {
      promptAr: `مثلث قائم الزاوية طولا ضلعي القائمة فيه ${a} سم و ${b} سم. ما طول وتره؟`,
      promptEn: `A right-angled triangle has legs of length ${a} cm and ${b} cm. What is the length of its hypotenuse?`,
      visual: {
        component: "GeometryDiagram",
        rendererVersion: "1.0.0",
        ariaLabelAr: `مثلث قائم الزاوية ضلعاه ${a} و ${b} سم`,
        preserveLtrCoordinates: true,
        data: {
          variant: "right-tri",
          labels: [`${a}`, `${b}`, "?"],
          captionAr: "نظرية فيثاغورس: a² + b² = c²",
          captionEn: "Pythagorean Theorem: a² + b² = c²",
        },
      },
      options,
      correctOptionId,
      parameters: { a, b },
      summaryAr: `بتطبيق فيثاغورس: c² = ${a}² + ${b}² = ${a * a + b * b}، إذن طول الوتر = ${c} سم.`,
      summaryEn: `c = √(${a}² + ${b}²) = √${a * a + b * b} = ${c} cm.`,
      stepsAr: [`نحسب مربعَي الضلعين: ${a * a} + ${b * b} = ${a * a + b * b}.`, `نأخذ الجذر التربيعي: √${a * a + b * b} = ${c} سم.`],
      stepsEn: [`${a}² + ${b}² = ${a * a + b * b}.`, `√${a * a + b * b} = ${c} cm.`],
      hintsAr: ["استخدم نظرية فيثاغورس: الوتر² = الضلع الأول² + الضلع الثاني².", `احسب ${a * a} + ${b * b}.`, "أوجد العدد الذي مربعه يساوي الناتج."],
      hintsEn: ["Use a² + b² = c².", `Compute ${a * a} + ${b * b}.`, "Take the square root."],
    };
  },
  solve: (p) => String(Math.round(Math.hypot(p.a as number, p.b as number))),
});

// L4-C3-03: Successive Percentage Increase Then Decrease
const L4_C3_03 = makeKangarooTemplate({
  templateId: "L4-C3-03",
  axis: "NUM",
  points: 3,
  build(rng) {
    const base = rng.pick([100, 200, 250, 500]);
    const pct = rng.pick([10, 20]);
    const afterUp = base * (1 + pct / 100);
    const finalPrice = afterUp * (1 - pct / 100);
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: finalPrice,
      pedagogicalDistractors: [base, base - pct, base + pct, finalPrice - 2, finalPrice + 2],
      minAllowed: 50,
      maxAllowed: 600,
      formatAr: (n) => arCount(n, AR_NOUNS.dinar),
      formatEn: (n) => `${n} dinars`,
    });
    return {
      promptAr: `سعر جهاز إلكتروني ${arCount(base, AR_NOUNS.dinar)}. ارتفع سعره بنسبة ${pct}%، ثم انخفض السعر الجديد بنسبة ${pct}%. ما سعره النهائي الآن؟`,
      promptEn: `An electronic device costs ${base} dinars. Its price increases by ${pct}%, and then the new price decreases by ${pct}%. What is its final price?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `سعر ${base} يرتفع بنسبة ${pct}% ثم ينخفض بنسبة ${pct}%`,
        preserveLtrCoordinates: true,
        data: {
          badgeAr: "النسب المئوية المتعاقبة",
          badgeEn: "Successive Percentages",
          lines: [
            `Start: ${base} dinars`,
            `+${pct}%  →  −${pct}%`,
            `Final Price = ?`,
          ],
        },
      },
      options,
      correctOptionId,
      parameters: { base, pct },
      summaryAr: `يرتفع السعر إلى ${afterUp}، ثم ينخفض بنسبة ${pct}% منه ليصبح ${arCount(finalPrice, AR_NOUNS.dinar)} (أقل من السعر الأصلي!).`,
      summaryEn: `Price rises to ${afterUp}, then drops ${pct}% to ${finalPrice} dinars.`,
      stepsAr: [
        `بعد الارتفاع بنسبة ${pct}%: ${base} + ${(base * pct) / 100} = ${afterUp}.`,
        `بعد الانخفاض بنسبة ${pct}% من السعر الجديد (${afterUp}): ${afterUp} − ${(afterUp * pct) / 100} = ${arCount(finalPrice, AR_NOUNS.dinar)}.`,
      ],
      stepsEn: [`After +${pct}%: ${afterUp}.`, `After −${pct}% of ${afterUp}: ${finalPrice} dinars.`],
      hintsAr: [
        `انتبه! الانخفاض الثاني يُحسب من السعر الجديد (${afterUp}) وليس من (${base})!`,
        `احسب السعر بعد الزيادة أولاً: ${afterUp}.`,
        `اطرح ${pct}% من ${afterUp}.`,
      ],
      hintsEn: [`Careful: the decrease applies to the NEW price (${afterUp}), not ${base}!`, `Compute ${afterUp} × ${1 - pct / 100}.`, "Notice the final price is slightly less than the start!"],
    };
  },
  solve: (p) => String((p.base as number) * (1 + (p.pct as number) / 100) * (1 - (p.pct as number) / 100)),
});

// L4-C3-04: Inscribed Angle vs Central Angle in a Circle
const L4_C3_04 = makeKangarooTemplate({
  templateId: "L4-C3-04",
  axis: "SPA",
  points: 3,
  build(rng) {
    const inscribed = rng.pick([32, 36, 42, 48, 54, 62]);
    const central = inscribed * 2;
    const askInscribed = rng.bool();
    const ans = askInscribed ? inscribed : central;
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [askInscribed ? central : inscribed, 180 - ans, ans - 8, ans + 8, 90],
      minAllowed: 20,
      maxAllowed: 160,
      formatAr: (n) => `${n}°`,
      formatEn: (n) => `${n}°`,
    });
    return {
      promptAr: askInscribed
        ? `في الدائرة التي مركزها O، قياس الزاوية المركزية ∠AOB يساوي ${central}°. ما قياس الزاوية المحيطية ∠ACB المشتركة معها في القوس نفسه؟`
        : `في الدائرة التي مركزها O، قياس الزاوية المحيطية ∠ACB يساوي ${inscribed}°. ما قياس الزاوية المركزية ∠AOB المشتركة معها في القوس نفسه؟`,
      promptEn: askInscribed
        ? `In a circle with center O, central angle ∠AOB = ${central}°. What is the inscribed angle ∠ACB subtending the same arc?`
        : `In a circle with center O, inscribed angle ∠ACB = ${inscribed}°. What is the central angle ∠AOB subtending the same arc?`,
      visual: {
        component: "GeometryDiagram",
        rendererVersion: "1.0.0",
        ariaLabelAr: "دائرة توضح العلاقة بين الزاوية المركزية والزاوية المحيطية",
        preserveLtrCoordinates: true,
        data: {
          variant: "circle-angles",
          labels: [askInscribed ? `${central}°` : "?", askInscribed ? "?" : `${inscribed}°`],
          captionAr: "الزاوية المحيطية = نصف الزاوية المركزية المشتركة معها في القوس نفسه",
          captionEn: "Inscribed angle = ½ × Central angle on the same arc",
        },
      },
      options,
      correctOptionId,
      parameters: { central, inscribed, askInscribed },
      summaryAr: askInscribed
        ? `الزاوية المحيطية = نصف المركزية = ${central}° ÷ 2 = ${inscribed}°.`
        : `الزاوية المركزية = ضعف المحيطية = ${inscribed}° × 2 = ${central}°.`,
      summaryEn: askInscribed ? `${central}° ÷ 2 = ${inscribed}°.` : `${inscribed}° × 2 = ${central}°.`,
      stepsAr: [askInscribed ? `∠ACB = ½ ∠AOB = ${central}° ÷ 2 = ${inscribed}°.` : `∠AOB = 2 × ∠ACB = 2 × ${inscribed}° = ${central}°.`],
      stepsEn: [askInscribed ? `∠ACB = ${central}° ÷ 2 = ${inscribed}°.` : `∠AOB = 2 × ${inscribed}° = ${central}°.`],
      hintsAr: ["الزاوية المركزية تساوي دائماً ضعف الزاوية المحيطية المقابلة للقوس نفسه.", askInscribed ? "اقسم على 2." : "اضرب في 2.", "تحقّق أن المركزية أكبر من المحيطية."],
      hintsEn: ["Central angle = 2 × Inscribed angle.", askInscribed ? "Divide by 2." : "Multiply by 2.", "Check which angle is larger."],
    };
  },
  solve: (p) => String(p.askInscribed ? p.inscribed : p.central),
});

// L4-C3-05: Laws of Exponents (Powers of 2)
const L4_C3_05 = makeKangarooTemplate({
  templateId: "L4-C3-05",
  axis: "NUM",
  points: 3,
  build(rng) {
    const a = rng.int(3, 7);
    const b = rng.int(2, 5);
    const c = rng.int(1, 3);
    const exp = a + 2 * b - 3 * c;
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: exp,
      pedagogicalDistractors: [a + b - c, a + 2 * b + 3 * c, exp - 1, exp + 1, exp + 2],
      minAllowed: 1,
      maxAllowed: 20,
    });
    return {
      promptAr: `إذا كان (2^${a} × 4^${b}) ÷ 8^${c} = 2^n، فما قيمة الأسّ n؟`,
      promptEn: `If (2^${a} × 4^${b}) ÷ 8^${c} = 2^n, what is the value of n?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `تبسيط القوى للأساس 2`,
        preserveLtrCoordinates: true,
        data: {
          badgeAr: "قوانين الأسس",
          badgeEn: "Exponent Laws",
          lines: [`(2^${a} × 4^${b}) ÷ 8^${c} = 2^n`, "n = ?"],
        },
      },
      options,
      correctOptionId,
      parameters: { a, b, c },
      summaryAr: `بتحويل 4 = 2² و 8 = 2³ يصبح الأسّ n = ${a} + 2(${b}) − 3(${c}) = ${exp}.`,
      summaryEn: `Rewrite 4 = 2² and 8 = 2³ → n = ${a} + ${2 * b} − ${3 * c} = ${exp}.`,
      stepsAr: [
        `نوحّد الأساس إلى 2: 4^${b} = 2^${2 * b}، و 8^${c} = 2^${3 * c}.`,
        `عند الضرب نجمع الأسس وعند القسمة نطرحها: n = ${a} + ${2 * b} − ${3 * c} = ${exp}.`,
      ],
      stepsEn: [`4^${b} = 2^${2 * b} and 8^${c} = 2^${3 * c}.`, `n = ${a} + ${2 * b} − ${3 * c} = ${exp}.`],
      hintsAr: ["اكتب كلّاً من 4 و 8 كقوّة للعدد 2 (4 = 2²، 8 = 2³).", "عند ضرب قوتين بنفس الأساس نجمع الأسّين، وعند القسمة نطرحهما.", `احسب ${a} + ${2 * b} − ${3 * c}.`],
      hintsEn: ["Rewrite 4 as 2² and 8 as 2³.", "Add exponents when multiplying, subtract when dividing.", `Compute ${a} + ${2 * b} − ${3 * c}.`],
    };
  },
  solve: (p) => String((p.a as number) + 2 * (p.b as number) - 3 * (p.c as number)),
});

// L4-C3-06: Probability Reduced Fraction
const L4_C3_06 = makeKangarooTemplate({
  templateId: "L4-C3-06",
  axis: "COM",
  points: 3,
  build(rng) {
    const red = rng.pick([3, 4, 5, 6]);
    const blue = rng.pick([4, 5, 6, 8]);
    const green = rng.pick([2, 3, 4]);
    const total = red + blue + green;
    const g = gcd(red, total);
    const num = red / g;
    const den = total / g;
    const ans = `${num}/${den}`;
    const dists = [
      `${red}/${blue + green}`,
      `${blue}/${total}`,
      `${num + 1}/${den + 1}`,
      `${Math.max(1, num - 1)}/${den}`,
      `${green}/${total}`,
      `${num}/${den + 2}`,
    ].filter((s) => s !== ans);
    const { options, correctOptionId } = buildFiveChoiceOptions({
      rng,
      correct: { canonicalValue: ans, labelAr: ans, labelEn: ans },
      distractors: dists.map((s) => ({ canonicalValue: s, labelAr: s, labelEn: s })),
    });
    return {
      promptAr: `يحتوي كيس على ${red} كرات حمراء و${blue} كرات زرقاء و${green} كرات خضراء. إذا سُحبت كرة واحدة عشوائياً، فما احتمال أن تكون حمراء (في أبسط صورة)؟`,
      promptEn: `A bag contains ${red} red, ${blue} blue, and ${green} green balls. If one ball is drawn at random, what is the probability it is RED (in lowest terms)?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `كيس فيه ${red} حمراء و${blue} زرقاء و${green} خضراء`,
        preserveLtrCoordinates: true,
        data: {
          badgeAr: "الاحتمال النظري",
          badgeEn: "Probability",
          lines: [`Red: ${red} | Blue: ${blue} | Green: ${green}`, `P(Red) = ?`],
        },
      },
      options,
      correctOptionId,
      parameters: { red, total },
      summaryAr: `إجمالي الكرات = ${total}، فيكون الاحتمال = ${red}/${total} = ${ans} بعد التبسيط.`,
      summaryEn: `Total = ${total}, so P(Red) = ${red}/${total} = ${ans}.`,
      stepsAr: [`نجمع جميع الكرات: ${red} + ${blue} + ${green} = ${total}.`, `نبسّط الكسر ${red}/${total} بقسمة البسط والمقام على ${g} ← ${ans}.`],
      stepsEn: [`Total balls = ${total}.`, `Reduce ${red}/${total} by ${g} → ${ans}.`],
      hintsAr: [`اجمع جميع الكرات في الكيس أولاً (${total}).`, `الاحتمال = عدد الكرات الحمراء ÷ العدد الكلي.`, "بسّط الكسر لأبسط صورة!"],
      hintsEn: [`Total = ${total}.`, `P(Red) = ${red}/${total}.`, "Simplify the fraction!"],
    };
  },
  solve: (p) => {
    const r = p.red as number;
    const t = p.total as number;
    const g = gcd(r, t);
    return `${r / g}/${t / g}`;
  },
});

// L4-C3-07: Difference of Squares Identity (a² - b²)
const L4_C3_07 = makeKangarooTemplate({
  templateId: "L4-C3-07",
  axis: "NUM",
  points: 3,
  build(rng) {
    const b = rng.pick([47, 48, 49, 98, 99]);
    const d = rng.pick([2, 3, 4]);
    const a = b + d;
    const ans = (a + b) * d;
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [d * d, a + b, ans - 2, ans + 2, ans + 10],
      minAllowed: 50,
      maxAllowed: 900,
    });
    return {
      promptAr: `احسب قيمة المقدار التالي ذهنياً دون آلة حاسبة: ${a}² − ${b}² = ؟`,
      promptEn: `Evaluate mentally using algebraic identities: ${a}² − ${b}² = ?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `الفرق بين مربعين ${a} تربيع ناقص ${b} تربيع`,
        preserveLtrCoordinates: true,
        data: {
          badgeAr: "الفرق بين مربعين",
          badgeEn: "Difference of Squares",
          lines: [`${a}² − ${b}² = ?`, `a² − b² = (a − b)(a + b)`],
        },
      },
      options,
      correctOptionId,
      parameters: { a, b },
      summaryAr: `باستخدام متطابقة الفرق بين مربعين: (${a} − ${b}) × (${a} + ${b}) = ${d} × ${a + b} = ${ans}.`,
      summaryEn: `(${a} − ${b})(${a} + ${b}) = ${d} × ${a + b} = ${ans}.`,
      stepsAr: [`الفرق = ${a} − ${b} = ${d}.`, `المجموع = ${a} + ${b} = ${a + b}.`, `الناتج = ${d} × ${a + b} = ${ans}.`],
      stepsEn: [`(${a} − ${b}) = ${d}, (${a} + ${b}) = ${a + b}.`, `Product = ${ans}.`],
      hintsAr: ["لا تضرب العددين تربيعياً! استخدم المتطابقة: a² − b² = (a − b)(a + b).", `الفرق صغير جداً وهو ${d}!`, `اضرب ${d} × ${a + b}.`],
      hintsEn: ["Use a² − b² = (a − b)(a + b)!", `Difference = ${d}, sum = ${a + b}.`, `Multiply ${d} × ${a + b}.`],
    };
  },
  solve: (p) => String((p.a as number) ** 2 - (p.b as number) ** 2),
});

// L4-C3-08: Slope of a Line Through Two Plotted Points
const L4_C3_08 = makeKangarooTemplate({
  templateId: "L4-C3-08",
  axis: "SPA",
  points: 3,
  build(rng) {
    const x1 = rng.int(1, 2);
    const y1 = rng.int(1, 2);
    const slope = rng.pick([1, 2, 3]);
    const dx = rng.pick([1, 2]);
    const x2 = x1 + dx;
    const y2 = y1 + slope * dx;
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: slope,
      pedagogicalDistractors: [slope + 1, slope - 1, slope + 2, dx, y2 - y1],
      minAllowed: 0,
      maxAllowed: 8,
    });
    return {
      promptAr: `ما ميل المستقيم المارّ بالنقطتين A(${x1}, ${y1}) و B(${x2}, ${y2}) في المستوى الإحداثي؟`,
      promptEn: `What is the SLOPE of the straight line passing through A(${x1}, ${y1}) and B(${x2}, ${y2})?`,
      visual: {
        component: "CoordinateGraph",
        rendererVersion: "1.0.0",
        ariaLabelAr: `مستقيم يمر بالنقطتين (${x1},${y1}) و (${x2},${y2})`,
        preserveLtrCoordinates: true,
        data: {
          points: [
            { x: x1, y: y1, label: `A(${x1},${y1})` },
            { x: x2, y: y2, label: `B(${x2},${y2})` },
          ],
          maxCoord: 8,
          captionAr: "الميل = (y₂ − y₁) ÷ (x₂ − x₁)",
          captionEn: "Slope = (y₂ − y₁) ÷ (x₂ − x₁)",
        },
      },
      options,
      correctOptionId,
      parameters: { x1, y1, x2, y2 },
      summaryAr: `الميل = (${y2} − ${y1}) ÷ (${x2} − ${x1}) = ${y2 - y1} ÷ ${dx} = ${slope}.`,
      summaryEn: `Slope = (${y2} − ${y1}) ÷ (${x2} − ${x1}) = ${slope}.`,
      stepsAr: [`فرق الصادات = ${y2} − ${y1} = ${y2 - y1}.`, `فرق السينات = ${x2} − ${x1} = ${dx}.`, `الميل = ${y2 - y1} ÷ ${dx} = ${slope}.`],
      stepsEn: [`Rise = ${y2 - y1}, Run = ${dx}.`, `Slope = ${slope}.`],
      hintsAr: ["الميل يساوي فرق الصادات مقسوماً على فرق السينات.", `احسب ${y2} − ${y1} ثم اقسم على ${x2} − ${x1}.`, "تأكّد من وضع فرق y في البسط!"],
      hintsEn: ["Slope = Rise / Run = (y₂ − y₁) / (x₂ − x₁).", `Divide ${y2 - y1} by ${dx}.`, "Put change in y on top!"],
    };
  },
  solve: (p) => String(((p.y2 as number) - (p.y1 as number)) / ((p.x2 as number) - (p.x1 as number))),
});

// L4-C3-09: Map Scale Real Distance
const L4_C3_09 = makeKangarooTemplate({
  templateId: "L4-C3-09",
  axis: "MEA",
  points: 3,
  build(rng) {
    const scaleKmPerCm = rng.pick([2, 3, 5, 10]); // e.g., 1 : 200,000 => 1 cm = 2 km
    const mapCm = rng.int(4, 9);
    const realKm = scaleKmPerCm * mapCm;
    const scaleNum = scaleKmPerCm * 100000;
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: realKm,
      pedagogicalDistractors: [realKm * 10, realKm / 2, realKm + scaleKmPerCm, realKm - scaleKmPerCm, mapCm + scaleKmPerCm],
      minAllowed: 4,
      maxAllowed: 200,
      formatAr: (n) => `${n} كم`,
      formatEn: (n) => `${n} km`,
    });
    return {
      promptAr: `مقياس رسم خريطة هو (1 : ${scaleNum.toLocaleString("en-US")}). إذا كانت المسافة بين مدينتين على الخريطة ${mapCm} سم، فكم المسافة الحقيقية بينهما بالكيلومترات؟`,
      promptEn: `A map has scale 1 : ${scaleNum.toLocaleString("en-US")}. Two cities are ${mapCm} cm apart on the map. What is the real distance between them in kilometers?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `مقياس رسم الخريطة والمسافة عليها ${mapCm} سم`,
        preserveLtrCoordinates: true,
        data: {
          badgeAr: "مقياس الرسم",
          badgeEn: "Map Scale",
          lines: [`Scale: 1 : ${scaleNum.toLocaleString("en-US")}`, `Map = ${mapCm} cm  →  Real = ? km`],
        },
      },
      options,
      correctOptionId,
      parameters: { scaleKmPerCm, mapCm },
      summaryAr: `كل 1 سم على الخريطة يمثّل ${scaleKmPerCm} كم في الواقع، إذن ${mapCm} سم = ${realKm} كم.`,
      summaryEn: `1 cm = ${scaleKmPerCm} km, so ${mapCm} cm = ${realKm} km.`,
      stepsAr: [
        `تذكّر أن 1 كم = 100,000 سم، إذن 1 سم على الخريطة = ${scaleKmPerCm} كم.`,
        `المسافة الحقيقية = ${mapCm} × ${scaleKmPerCm} = ${realKm} كم.`,
      ],
      stepsEn: [`1 km = 100,000 cm → 1 cm on map = ${scaleKmPerCm} km.`, `${mapCm} × ${scaleKmPerCm} = ${realKm} km.`],
      hintsAr: ["اقسم مقياس الرسم على 100,000 لتحويل السنتيمترات إلى كيلومترات!", `كل 1 سم = ${scaleKmPerCm} كم.`, `اضرب في ${mapCm}.`],
      hintsEn: ["Divide the scale by 100,000 to convert cm to km!", `1 cm = ${scaleKmPerCm} km.`, `Multiply by ${mapCm}.`],
    };
  },
  solve: (p) => String((p.scaleKmPerCm as number) * (p.mapCm as number)),
});

// L4-C3-10: Triangle Exterior Angle Theorem
const L4_C3_10 = makeKangarooTemplate({
  templateId: "L4-C3-10",
  axis: "SPA",
  points: 3,
  build(rng) {
    const ext = rng.pick([112, 118, 124, 130, 136]);
    const a = rng.pick([42, 48, 54, 62]);
    const b = ext - a;
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: b,
      pedagogicalDistractors: [180 - ext, ext + a - 180, b - 6, b + 6, 90 - a],
      minAllowed: 20,
      maxAllowed: 120,
      formatAr: (n) => `${n}°`,
      formatEn: (n) => `${n}°`,
    });
    return {
      promptAr: `في مثلث، قياس الزاوية الخارجية عند الرأس C يساوي ${ext}°، وقياس إحدى الزاويتين الداخليتين البعيدتين يساوي ${a}°. ما قياس الزاوية الداخلية البعيدة الأخرى؟`,
      promptEn: `An exterior angle of a triangle measures ${ext}°, and one of the two remote interior angles is ${a}°. What is the other remote interior angle?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `زاوية خارجية لمثلث قياسها ${ext} درجة وزاوية داخلية بعيدة ${a} درجة`,
        preserveLtrCoordinates: true,
        data: {
          badgeAr: "نظرية الزاوية الخارجية",
          badgeEn: "Exterior Angle Theorem",
          lines: [`Exterior = ${ext}°`, `∠A = ${a}°   |   ∠B = ?`],
        },
      },
      options,
      correctOptionId,
      parameters: { ext, a },
      summaryAr: `الزاوية الخارجية تساوي مجموع الزاويتين الداخليتين البعيدتين: ∠B = ${ext}° − ${a}° = ${b}°.`,
      summaryEn: `Exterior = ∠A + ∠B → ∠B = ${ext}° − ${a}° = ${b}°.`,
      stepsAr: [`حسب نظرية الزاوية الخارجية: ${ext}° = ${a}° + ∠B.`, `إذن ∠B = ${ext}° − ${a}° = ${b}°.`],
      stepsEn: [`∠B = ${ext}° − ${a}° = ${b}°.`],
      hintsAr: ["الزاوية الخارجية للمثلث تساوي مجموع الزاويتين الداخليتين غير المجاورتين لها!", `اطرح ${a}° من ${ext}°.`, "يمكنك أيضاً إيجاد المجاورة = 180 − الخارجية ثم طرحها مع ∠A من 180."],
      hintsEn: ["Exterior angle = sum of the two remote interior angles!", `Subtract ${a}° from ${ext}°.`, "Check that all three interior angles sum to 180°."],
    };
  },
  solve: (p) => String((p.ext as number) - (p.a as number)),
});

// L4-C3-11: Highest Power of 2 Dividing N
const L4_C3_11 = makeKangarooTemplate({
  templateId: "L4-C3-11",
  axis: "NUM",
  points: 3,
  build(rng) {
    const k = rng.int(3, 6);
    const odd = rng.pick([3, 5, 7, 9, 11]);
    const n = (1 << k) * odd;
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: k,
      pedagogicalDistractors: [k - 1, k + 1, k + 2, 1 << k, 2],
      minAllowed: 1,
      maxAllowed: 12,
    });
    return {
      promptAr: `ما أكبر أسٍّ صحيحٍ k بحيث يقبل العدد ${n} القسمة على 2^k دون باقٍ؟`,
      promptEn: `What is the LARGEST integer exponent k such that 2^k divides ${n} evenly?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `إيجاد أكبر قوة للعدد 2 تقسم ${n}`,
        preserveLtrCoordinates: true,
        data: { badgeAr: "التحليل إلى العوامل الأولية", badgeEn: "Prime Power of 2", lines: [`${n} = 2^k × (odd)`, "k = ?"] },
      },
      options,
      correctOptionId,
      parameters: { n },
      summaryAr: `بتكرار قسمة ${n} على 2 نجد ${n} = 2^${k} × ${odd}، إذن أكبر أسّ هو k = ${k}.`,
      summaryEn: `${n} = 2^${k} × ${odd}, so k = ${k}.`,
      stepsAr: [`نقسم ${n} على 2 مراراً حتى نصل إلى عدد فردي (${odd}).`, `عدد مرّات القسمة على 2 هو ${k} ← 2^${k} = ${1 << k}.`],
      stepsEn: [`Divide ${n} repeatedly by 2 until reaching odd ${odd}: ${k} times.`],
      hintsAr: [`اقسم ${n} على 2 ثم اقسم الناتج على 2 حتى تحصل على عدد فردي!`, "عدّ كم مرة تمكّنت من القسمة على 2.", `انتبه: المطلوب هو الأسّ k وليس القيمة 2^k.`],
      hintsEn: [`Keep halving ${n} until you hit an odd number!`, "Count how many halvings you did.", "Answer is the exponent k, not 2^k."],
    };
  },
  solve: (p) => {
    let x = p.n as number;
    let c = 0;
    while (x % 2 === 0) {
      x /= 2;
      c++;
    }
    return String(c);
  },
});

// L4-C3-12: Mean vs Median of 5 Numbers
const L4_C3_12 = makeKangarooTemplate({
  templateId: "L4-C3-12",
  axis: "NUM",
  points: 3,
  build(rng) {
    const a = rng.int(4, 8);
    const b = a + rng.int(2, 4);
    const med = b + rng.int(2, 4);
    const d = med + rng.int(2, 5);
    // Choose e so mean is an exact integer strictly > med!
    let e = d + rng.int(4, 12);
    while ((a + b + med + d + e) % 5 !== 0) e++;
    const mean = (a + b + med + d + e) / 5;
    const diff = mean - med;
    const arr = rng.shuffle([a, b, med, d, e]);
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: diff,
      pedagogicalDistractors: [mean, med, diff + 1, diff - 1, diff + 2],
      minAllowed: 0,
      maxAllowed: 25,
    });
    return {
      promptAr: `بكم يزيد المتوسط الحسابي على الوسيط لمجموعة الأعداد: (${arr.join("، ")})؟`,
      promptEn: `By how much does the MEAN exceed the MEDIAN of the numbers (${arr.join(", ")})?`,
      visual: {
        component: "NumberTiles",
        rendererVersion: "1.0.0",
        ariaLabelAr: `خمسة أعداد لحساب الفرق بين المتوسط والوسيط`,
        preserveLtrCoordinates: true,
        data: {
          tiles: arr.map((v) => ({ text: String(v), tone: "purple" as const })),
          captionAr: "المتوسط الحسابي − الوسيط = ؟",
          captionEn: "Mean − Median = ?",
        },
      },
      options,
      correctOptionId,
      parameters: { arr },
      summaryAr: `المتوسط = ${mean}، والوسيط (بعد الترتيب) = ${med}، والفرق = ${mean} − ${med} = ${diff}.`,
      summaryEn: `Mean = ${mean}, Median = ${med}, difference = ${diff}.`,
      stepsAr: [
        `نرتّب الأعداد تصاعدياً: ${[a, b, med, d, e].join("، ")} ← فالوسيط هو العدد الأوسط (${med}).`,
        `المتوسط الحسابي = (${a + b + med + d + e}) ÷ 5 = ${mean}.`,
        `الفرق = ${mean} − ${med} = ${diff}.`,
      ],
      stepsEn: [`Sorted: ${[a, b, med, d, e].join(", ")} → Median = ${med}.`, `Mean = ${mean} → Difference = ${diff}.`],
      hintsAr: ["رتّب الأعداد الخمسة من الأصغر للأكبر أولاً لإيجاد الوسيط (العدد الثالث).", "اجمع الأعداد الخمسة واقسم على 5 لإيجاد المتوسط.", "اطرح الوسيط من المتوسط."],
      hintsEn: ["Sort the 5 numbers to find the middle one (median).", "Divide the sum by 5 for the mean.", "Compute Mean − Median."],
    };
  },
  solve: (p) => {
    const sorted = [...(p.arr as number[])].sort((x, y) => x - y);
    const mean = sorted.reduce((s, v) => s + v, 0) / sorted.length;
    return String(mean - sorted[2]);
  },
});

export const L4_TIER3_GENERATORS: readonly TemplateGeneratorModule[] = [
  L4_C3_01,
  L4_C3_02,
  L4_C3_03,
  L4_C3_04,
  L4_C3_05,
  L4_C3_06,
  L4_C3_07,
  L4_C3_08,
  L4_C3_09,
  L4_C3_10,
  L4_C3_11,
  L4_C3_12,
];
