/**
 * SUPER MIND CHALLENGE — Level 2 Enriched Bank (Kangaroo Ecolier Grades 3–4, 2020–2024)
 * 18 Brand-New Dynamic Generators (6 Easy 3pt + 6 Medium 4pt + 6 Hard 5pt)
 * Expanding Level 2 from 24 → 42 distinct templates!
 */

import type { TemplateGeneratorModule } from "../../types";
import {
  buildFiveChoiceOptions,
  buildFiveNumericOptions,
  makeKangarooTemplate,
} from "../upper-factory";
import { AR_NOUNS, arCount } from "../../arabic-grammar";

/* ═══════════════════════════════════════════════════════════════════
   EASY (3 POINTS): 6 New Ecolier Templates (L2-EX-01 .. L2-EX-06)
   ═══════════════════════════════════════════════════════════════════ */

// L2-EX-01 (Kangaroo 2021 Ecolier): Gold & Silver Rockets Sum + Difference
const L2_EX_01 = makeKangarooTemplate({
  templateId: "L2-EX-01",
  axis: "NUM",
  points: 3,
  build(rng) {
    const silver = rng.int(6, 15);
    const diff = rng.pick([4, 6, 8, 10]);
    const gold = silver + diff;
    const total = silver + gold;
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: gold,
      pedagogicalDistractors: [silver, total / 2, gold - 2, gold + 2, total - diff],
      minAllowed: 4,
      maxAllowed: 45,
      formatAr: (n) => arCount(n, AR_NOUNS.star),
      formatEn: (n) => `${n} stars`,
    });
    return {
      promptAr: `أطلقت دانة صاروخين للألعاب النارية: ذهبياً وفضياً، فانفجرا معاً إلى ${arCount(total, AR_NOUNS.star, "acc")}. إذا أطلق الصاروخ الذهبي ${arCount(diff, AR_NOUNS.star, "acc")} أكثر من الصاروخ الفضي، فكم نجمةً أطلق الصاروخ الذهبي؟`,
      promptEn: `Dana launched a gold and a silver firework rocket that burst into ${total} stars in total. The gold rocket burst into ${diff} more stars than the silver one. How many stars did the gold rocket burst into?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `معادلتان لمجموع النجوم ${total} والفرق ${diff}`,
        preserveLtrCoordinates: true,
        data: {
          badgeAr: "المجموع والفرق",
          badgeEn: "Sum & Difference",
          lines: [`Gold + Silver = ${total}`, `Gold − Silver = ${diff}`, `Gold = ?`],
        },
      },
      options,
      correctOptionId,
      parameters: { total, diff },
      summaryAr: `نضيف الفرق إلى المجموع ثم نقسم على 2: (${total} + ${diff}) ÷ 2 = ${arCount(gold, AR_NOUNS.star)}.`,
      summaryEn: `Add the difference to the sum and divide by 2: (${total} + ${diff}) ÷ 2 = ${gold} stars.`,
      stepsAr: [
        `إذا تساوى الصاروخان بعد طرح الزيادة (${diff})، يصبح المجموع ${total} − ${diff} = ${total - diff}.`,
        `نصيب الصاروخ الفضي = ${total - diff} ÷ 2 = ${silver}.`,
        `نصيب الصاروخ الذهبي = ${silver} + ${diff} = ${arCount(gold, AR_NOUNS.star)}.`,
      ],
      stepsEn: [
        `Subtract the extra ${diff} from ${total}: ${total - diff}.`,
        `Silver = ${total - diff} ÷ 2 = ${silver}.`,
        `Gold = ${silver} + ${diff} = ${gold}.`,
      ],
      hintsAr: [
        `اطرح الزيادة (${diff}) من المجموع الكلي (${total}) أولاً.`,
        `اقسم الباقي بالتساوي لتحصل على عدد نجوم الفضي.`,
        `أضف ${diff} إلى نصيب الفضي لتجد نصيب الذهبي.`,
      ],
      hintsEn: [
        `Subtract ${diff} from ${total} first.`,
        `Split the rest equally to find Silver.`,
        `Add ${diff} back to get Gold.`,
      ],
    };
  },
  solve: (p) => String(((p.total as number) + (p.diff as number)) / 2),
});

// L2-EX-02 (Kangaroo 2023 Ecolier): Cut-Corner Square Perimeter Invariance
const L2_EX_02 = makeKangarooTemplate({
  templateId: "L2-EX-02",
  axis: "MEA",
  points: 3,
  build(rng) {
    const side = rng.pick([8, 10, 12, 14, 16]);
    const cut = rng.pick([2, 3]);
    const perim = 4 * side;
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: perim,
      pedagogicalDistractors: [perim - 8 * cut, perim - 4 * cut, perim + 4 * cut, side * side],
      minAllowed: 12,
      maxAllowed: 90,
      formatAr: (n) => `${n} سم`,
      formatEn: (n) => `${n} cm`,
    });
    return {
      promptAr: `قَصَّ سالم 4 مربعات صغيرة متطابقة طول ضلع كلٍّ منها ${cut} سم من زوايا مربع كبير طول ضلعه ${side} سم كما في الشكل. ما محيط الشكل المتبقي؟`,
      promptEn: `Salem cut 4 identical ${cut} cm × ${cut} cm corner squares from a large ${side} cm × ${side} cm square as shown. What is the perimeter of the remaining shape?`,
      visual: {
        component: "GeometryDiagram",
        rendererVersion: "1.0.0",
        ariaLabelAr: `مربع طول ضلعه ${side} سم قُصت من زواياه الأربع مربعات طول ضلع كل منها ${cut} سم`,
        preserveLtrCoordinates: true,
        data: {
          variant: "cut-square",
          labels: [`${side} سم`, `${cut} سم`],
          captionAr: "قارن الأضلاع الداخلية المقصوصة بأضلاع الزاوية الأصلية!",
          captionEn: "Compare the inward cut steps with the original corner edges!",
        },
      },
      options,
      correctOptionId,
      parameters: { side, cut },
      summaryAr: `المحيط لا يتغيّر عند قصّ زوايا مربعة! يبقى المحيط = 4 × ${side} = ${perim} سم.`,
      summaryEn: `Cutting square corners leaves the perimeter unchanged: 4 × ${side} = ${perim} cm.`,
      stepsAr: [
        `في كلّ زاوية تُقصّ قطعتان خارجيتان بطول ${cut} سم، وتظهر بدلهما قطعتان داخليتان بالطول نفسه تماماً.`,
        `لذلك يساوي محيط الشكل المتبقي محيط المربع الأصلي تماماً: 4 × ${side} = ${perim} سم.`,
      ],
      stepsEn: [
        `At each corner, two outer segments of length ${cut} cm are replaced by two inner segments of length ${cut} cm.`,
        `Thus the perimeter equals the original square's perimeter: 4 × ${side} = ${perim} cm.`,
      ],
      hintsAr: [
        "ادفع كل ضلع داخلي مقصوص في الزاوية نحو الخارج ذهنياً!",
        "هل ينقص المحيط أم يبقى مساوياً لمحيط المربع الكبير؟",
        `احسب محيط المربع الكبير: 4 × ${side}.`,
      ],
      hintsEn: [
        "Mentally push the inner corner edges back out to the dashed corners!",
        "The total boundary length does not shrink at all.",
        `Calculate 4 × ${side}.`,
      ],
    };
  },
  solve: (p) => String(4 * (p.side as number)),
});

// L2-EX-03: Digital Clock Minutes Addition Across the Hour
const L2_EX_03 = makeKangarooTemplate({
  templateId: "L2-EX-03",
  axis: "TIM",
  points: 3,
  build(rng) {
    const startH = rng.int(8, 11);
    const startM = rng.pick([25, 35, 40, 45, 50]);
    const addM = rng.pick([35, 45, 50, 55, 75, 85]);
    const totalM = startH * 60 + startM + addM;
    const endH = Math.floor(totalM / 60);
    const endM = totalM % 60;
    const fmt = (h: number, m: number) => `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
    const ans = fmt(endH, endM);
    const { options, correctOptionId } = buildFiveChoiceOptions({
      rng,
      correct: { canonicalValue: ans, labelAr: ans, labelEn: ans },
      distractors: [
        { canonicalValue: fmt(endH, (endM + 10) % 60), labelAr: fmt(endH, (endM + 10) % 60), labelEn: fmt(endH, (endM + 10) % 60) },
        { canonicalValue: fmt(endH - 1, endM), labelAr: fmt(endH - 1, endM), labelEn: fmt(endH - 1, endM) },
        { canonicalValue: fmt(endH + 1, endM), labelAr: fmt(endH + 1, endM), labelEn: fmt(endH + 1, endM) },
        { canonicalValue: fmt(endH, (endM + 55) % 60), labelAr: fmt(endH, (endM + 55) % 60), labelEn: fmt(endH, (endM + 55) % 60) },
      ],
    });
    return {
      promptAr: `بدأ عرض مسرحي الساعة ${fmt(startH, startM)} واستمرّ مدة ${addM} دقيقةً بالضبط. في أيّ ساعةٍ انتهى العرض؟`,
      promptEn: `A show started at ${fmt(startH, startM)} and lasted exactly ${addM} minutes. At what time did the show end?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `بداية الوقت ${fmt(startH, startM)} مضافاً إليها ${addM} دقيقة`,
        preserveLtrCoordinates: true,
        data: {
          badgeAr: "حساب الزمن",
          badgeEn: "Elapsed Time",
          lines: [`${fmt(startH, startM)}  +  ${addM} min  =  ?`],
        },
      },
      options,
      correctOptionId,
      parameters: { startH, startM, addM },
      summaryAr: `بإضافة ${addM} دقيقةً إلى ${fmt(startH, startM)} نصل إلى الساعة ${ans}.`,
      summaryEn: `Adding ${addM} minutes to ${fmt(startH, startM)} reaches ${ans}.`,
      stepsAr: [
        `نكمل الساعة الحالية: نحتاج ${60 - startM} دقيقةً لنصل إلى ${fmt(startH + 1, 0)}.`,
        `يتبقّى لدينا ${addM} − ${60 - startM} = ${addM - (60 - startM)} دقيقةً نضيفها بعد ${fmt(startH + 1, 0)}.`,
        `إذن وقت الانتهاء هو ${ans}.`,
      ],
      stepsEn: [
        `Add ${60 - startM} min to reach ${fmt(startH + 1, 0)}.`,
        `Add the remaining ${addM - (60 - startM)} min to get ${ans}.`,
      ],
      hintsAr: [
        "تذكّر أن الساعة الواحدة تساوي 60 دقيقةً.",
        `احسب أولاً كم دقيقةً تحتاج لإكمال الساعة إلى ${fmt(startH + 1, 0)}.`,
        "أضف الدقائق المتبقية إلى الساعة الجديدة.",
      ],
      hintsEn: [
        "Remember 1 hour = 60 minutes.",
        `Bridge to the next full hour ${fmt(startH + 1, 0)} first.`,
        "Add the leftover minutes.",
      ],
    };
  },
  solve: (p) => {
    const t = (p.startH as number) * 60 + (p.startM as number) + (p.addM as number);
    return `${String(Math.floor(t / 60)).padStart(2, "0")}:${String(t % 60).padStart(2, "0")}`;
  },
});

// L2-EX-04: Largest Minus Smallest 3-Digit Number from Digit Cards
const L2_EX_04 = makeKangarooTemplate({
  templateId: "L2-EX-04",
  axis: "NUM",
  points: 3,
  build(rng) {
    const digits = rng.sample([1, 2, 3, 4, 5, 6, 7, 8, 9], 3).sort((a, b) => a - b);
    const smallest = digits[0] * 100 + digits[1] * 10 + digits[2];
    const largest = digits[2] * 100 + digits[1] * 10 + digits[0];
    const diff = largest - smallest;
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: diff,
      pedagogicalDistractors: [diff - 99, diff + 99, diff - 9, diff + 9, largest - 100],
      minAllowed: 99,
      maxAllowed: 891,
    });
    return {
      promptAr: `لدى كريم 3 بطاقات أرقام هي (${digits.join("، ")}). كوّن منها أكبر عددٍ ممكنٍ من 3 منازل، وأصغر عددٍ ممكنٍ من 3 منازل. ما الفرق بين العددين؟`,
      promptEn: `Karim has three digit cards (${digits.join(", ")}). He forms the LARGEST and SMALLEST possible 3-digit numbers. What is their difference?`,
      visual: {
        component: "NumberTiles",
        rendererVersion: "1.0.0",
        ariaLabelAr: `ثلاث بطاقات أرقام: ${digits.join(" و ")}`,
        preserveLtrCoordinates: true,
        data: {
          tiles: rng.shuffle(digits).map((d) => ({ text: String(d), tone: "purple" as const })),
          captionAr: "أكبر عدد − أصغر عدد = ؟",
          captionEn: "Largest − Smallest = ?",
        },
      },
      options,
      correctOptionId,
      parameters: { digits },
      summaryAr: `أكبر عدد هو ${largest} وأصغر عدد هو ${smallest}، والفرق بينهما = ${largest} − ${smallest} = ${diff}.`,
      summaryEn: `Largest = ${largest}, smallest = ${smallest}, difference = ${largest} − ${smallest} = ${diff}.`,
      stepsAr: [
        `نرتّب الأرقام تنازلياً لأكبر عدد: ${largest}.`,
        `نرتّب الأرقام تصاعدياً لأصغر عدد: ${smallest}.`,
        `نطرح: ${largest} − ${smallest} = ${diff}.`,
      ],
      stepsEn: [
        `Arrange descending for largest: ${largest}.`,
        `Arrange ascending for smallest: ${smallest}.`,
        `Subtract: ${largest} − ${smallest} = ${diff}.`,
      ],
      hintsAr: [
        "ضع أكبر رقم في منزلة المئات لتكوين أكبر عدد.",
        "ضع أصغر رقم في منزلة المئات لتكوين أصغر عدد.",
        "اطرح العدد الأصغر من العدد الأكبر بدقة.",
      ],
      hintsEn: [
        "Put the biggest digit in the hundreds place for the largest number.",
        "Put the smallest digit in the hundreds place for the smallest number.",
        "Subtract carefully!",
      ],
    };
  },
  solve: (p) => {
    const d = [...(p.digits as number[])].sort((a, b) => a - b);
    return String(d[2] * 100 + d[1] * 10 + d[0] - (d[0] * 100 + d[1] * 10 + d[2]));
  },
});

// L2-EX-05: Cube Net Opposite Face Deduction
const L2_EX_05 = makeKangarooTemplate({
  templateId: "L2-EX-05",
  axis: "SPA",
  points: 3,
  build(rng) {
    const labels = rng.shuffle(["1", "2", "3", "4", "5", "6"]);
    // Standard cross net:
    //        (1,0)=L0
    // (0,1)=L1 (1,1)=L2 (2,1)=L3
    //        (1,2)=L4
    //        (1,3)=L5
    // Exact opposite pairs: (L0, L4), (L1, L3), (L2, L5)!
    const pairs: [number, number][] = [[0, 4], [1, 3], [2, 5]];
    const [askIdx, oppIdx] = rng.pick(pairs);
    const askLabel = labels[askIdx];
    const oppLabel = labels[oppIdx];
    const others = labels.filter((l) => l !== oppLabel && l !== askLabel);
    const { options, correctOptionId } = buildFiveChoiceOptions({
      rng,
      correct: { canonicalValue: oppLabel, labelAr: `الوجه ${oppLabel}`, labelEn: `Face ${oppLabel}` },
      distractors: [askLabel, ...others].map((l) => ({
        canonicalValue: l,
        labelAr: `الوجه ${l}`,
        labelEn: `Face ${l}`,
      })),
    });
    const fills = ["#EDE9FE", "#FEF3C7", "#DCFCE7", "#DBEAFE", "#FCE7F3", "#FFE4E6"];
    return {
      promptAr: `إذا طوينا هذه الشبكة المربعة لتشكيل مكعبٍ كامل، فما الرقم الذي سيقع على الوجه المقابل تماماً للوجه (${askLabel})؟`,
      promptEn: `If this net is folded into a cube, which number will be directly OPPOSITE face (${askLabel})?`,
      visual: {
        component: "CubeNetView",
        rendererVersion: "1.0.0",
        ariaLabelAr: "شبكة مكعب مفتوحة عليها الأرقام من 1 إلى 6",
        preserveLtrCoordinates: true,
        data: {
          faces: [
            { c: 1, r: 0, label: labels[0], fill: fills[0] },
            { c: 0, r: 1, label: labels[1], fill: fills[1] },
            { c: 1, r: 1, label: labels[2], fill: fills[2] },
            { c: 2, r: 1, label: labels[3], fill: fills[3] },
            { c: 1, r: 2, label: labels[4], fill: fills[4] },
            { c: 1, r: 3, label: labels[5], fill: fills[5] },
          ],
          captionAr: "قاعدة الشبكة: الوجهان المفصولان بمربع واحد على استقامة واحدة متقابلان!",
          captionEn: "Net rule: two faces separated by one square in a straight line are opposite!",
        },
      },
      options,
      correctOptionId,
      parameters: { labels, askIdx },
      summaryAr: `عند طيّ الشبكة، الوجه المقابل للوجه (${askLabel}) هو الوجه (${oppLabel}).`,
      summaryEn: `When folded, face (${oppLabel}) sits directly opposite face (${askLabel}).`,
      stepsAr: [
        `الأوجه المتقابلة في هذه الشبكة الصليبية هي: (${labels[0]} مقابل ${labels[4]})، و(${labels[1]} مقابل ${labels[3]})، و(${labels[2]} مقابل ${labels[5]}).`,
        `إذن مقابل الوجه (${askLabel}) هو الوجه (${oppLabel}).`,
      ],
      stepsEn: [
        `Opposite pairs in this cross net are (${labels[0]}, ${labels[4]}), (${labels[1]}, ${labels[3]}), and (${labels[2]}, ${labels[5]}).`,
        `So (${oppLabel}) is opposite (${askLabel}).`,
      ],
      hintsAr: [
        "اجعل المربع الأوسط قاعدة المكعب ثم اطوِ الجوانب الأربعة لأعلى.",
        "الوجهان اللذان يفصل بينهما مربع واحد على خطّ مستقيم يصبحان متقابلين!",
        "المربع البعيد في الأسفل يطوي ليغطي السقف المقابل للقاعدة.",
      ],
      hintsEn: [
        "Keep the center square as the bottom base and fold the 4 neighbors up.",
        "Squares separated by one square in a row or column become opposite faces!",
        "The bottom-most square folds over to become the top lid.",
      ],
    };
  },
  solve: (p) => {
    const labels = p.labels as string[];
    const idx = p.askIdx as number;
    const oppMap: Record<number, number> = { 0: 4, 4: 0, 1: 3, 3: 1, 2: 5, 5: 2 };
    return labels[oppMap[idx]];
  },
});

// L2-EX-06: Shaded Triangle Inside a Rectangle (Exact Half Area!)
const L2_EX_06 = makeKangarooTemplate({
  templateId: "L2-EX-06",
  axis: "MEA",
  points: 3,
  build(rng) {
    const w = rng.pick([6, 8, 10, 12]);
    const h = rng.pick([4, 6, 8]);
    const triArea = (w * h) / 2;
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: triArea,
      pedagogicalDistractors: [w * h, triArea - 4, triArea + 4, w + h, triArea / 2],
      minAllowed: 6,
      maxAllowed: 100,
      formatAr: (n) => `${n} سم²`,
      formatEn: (n) => `${n} cm²`,
    });
    return {
      promptAr: `رُسم مثلث أخضر داخل مستطيل طوله ${w} سم وعرضه ${h} سم بحيث تنطبق قاعدته على الضلع السفلي ويقع رأسه على الضلع العلوي. ما مساحة المثلث الأخضر؟`,
      promptEn: `A green triangle is drawn inside a ${w} cm by ${h} cm rectangle with its base along the bottom edge and its top vertex on the top edge. What is the area of the green triangle?`,
      visual: {
        component: "GeometryDiagram",
        rendererVersion: "1.0.0",
        ariaLabelAr: `مثلث أخضر داخل مستطيل أبعاده ${w} في ${h}`,
        preserveLtrCoordinates: true,
        data: {
          variant: "shaded-grid",
          labels: [`${w} سم`, `${h} سم`],
          captionAr: "تذكّر: مساحة المثلث = نصف مساحة المستطيل المشترك معه في القاعدة والارتفاع!",
          captionEn: "Triangle area = half of the enclosing rectangle!",
        },
      },
      options,
      correctOptionId,
      parameters: { w, h },
      summaryAr: `مساحة المستطيل = ${w} × ${h} = ${w * h} سم²، ومساحة المثلث تساوي نصفها = ${triArea} سم².`,
      summaryEn: `Rectangle area = ${w} × ${h} = ${w * h} cm², so the triangle's area is half = ${triArea} cm².`,
      stepsAr: [
        `نحسب مساحة المستطيل الكامل: ${w} × ${h} = ${w * h} سم².`,
        `مساحة المثلث = (القاعدة × الارتفاع) ÷ 2 = ${w * h} ÷ 2 = ${triArea} سم².`,
      ],
      stepsEn: [
        `Rectangle area = ${w} × ${h} = ${w * h} cm².`,
        `Triangle area = ½ × ${w} × ${h} = ${triArea} cm².`,
      ],
      hintsAr: [
        `احسب مساحة المستطيل أولاً: ${w} × ${h}.`,
        "المثلث يشغل بالضبط نصف مساحة المستطيل مهما تحرّك رأسه العلوي!",
        "اقسم مساحة المستطيل على 2.",
      ],
      hintsEn: [
        `Find the rectangle's area first: ${w} × ${h}.`,
        "The shaded triangle always covers exactly half the rectangle!",
        "Divide the rectangle's area by 2.",
      ],
    };
  },
  solve: (p) => String(((p.w as number) * (p.h as number)) / 2),
});

/* ═══════════════════════════════════════════════════════════════════
   MEDIUM (4 POINTS): 6 New Ecolier Templates (L2-EX-07 .. L2-EX-12)
   ═══════════════════════════════════════════════════════════════════ */

// L2-EX-07 (Kangaroo 2024 Ecolier): Circle Ball Passing — Who Kicked Last Before Repeat?
function solveCircleLastKicker(count: number, step: number, start: number): number {
  const seen = new Set<number>([start]);
  let cur = start;
  while (true) {
    const next = ((cur - 1 + step) % count) + 1;
    if (seen.has(next)) return cur;
    seen.add(next);
    cur = next;
  }
}

const L2_EX_07 = makeKangarooTemplate({
  templateId: "L2-EX-07",
  axis: "PTH",
  points: 4,
  build(rng) {
    const presets = [
      { count: 11, step: 3 }, // last kicker = 9
      { count: 10, step: 3 }, // last kicker = 8
      { count: 9, step: 2 }, // last kicker = 8
      { count: 11, step: 4 }, // last kicker = 8
      { count: 8, step: 3 }, // last kicker = 6
      { count: 7, step: 2 }, // last kicker = 6
    ];
    const pr = rng.pick(presets);
    const ans = solveCircleLastKicker(pr.count, pr.step, 1);
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [ans - 1, ans + 1, pr.count, pr.step + 1, 1],
      minAllowed: 1,
      maxAllowed: pr.count,
      formatAr: (n) => `اللاعب ${n}`,
      formatEn: (n) => `Player ${n}`,
    });
    return {
      promptAr: `يقف ${pr.count} لاعباً مرقّمين من 1 إلى ${pr.count} في دائرة. يبدأ اللاعب 1 ويمرّر الكرة إلى اللاعب رقم (+${pr.step}) مع عقارب الساعة، وتستمر التمريرات حتى تصل الكرة للاعبٍ للمرة الثانية. ما رقم آخر لاعبٍ مرّر الكرة قبل التكرار؟`,
      promptEn: `${pr.count} players numbered 1 to ${pr.count} stand in a circle. Starting at Player 1, each player passes the ball +${pr.step} spots clockwise until someone gets the ball a SECOND time. Which player made the very last pass?`,
      visual: {
        component: "CirclePass",
        rendererVersion: "1.0.0",
        ariaLabelAr: `دائرة من ${pr.count} لاعباً يمررون الكرة بخطوة ${pr.step}`,
        preserveLtrCoordinates: true,
        data: {
          count: pr.count,
          step: pr.step,
          startPlayer: 1,
          captionAr: `كل تمريرة تقفز +${pr.step} مع عقارب الساعة`,
          captionEn: `Each pass jumps +${pr.step} clockwise`,
        },
      },
      options,
      correctOptionId,
      parameters: { count: pr.count, step: pr.step },
      summaryAr: `تعود الكرة إلى اللاعب 1 قادمةً من اللاعب رقم ${ans} (لأن ${ans} + ${pr.step} يعود إلى 1 على الدائرة).`,
      summaryEn: `The ball returns to Player 1 directly from Player ${ans}.`,
      stepsAr: [
        `نتتبع التمريرات من اللاعب 1 بإضافة ${pr.step} كل مرة (ونطرح ${pr.count} إذا تجاوزنا ${pr.count}).`,
        `بما أن ${pr.count} و${pr.step} لا يشتركان في قاسم أكبر من 1، تصل الكرة لجميع اللاعبين ثم تعود إلى 1.`,
        `اللاعب الذي يسبق 1 بمقدار ${pr.step} خطوات هو: ${pr.count} + 1 − ${pr.step} = ${ans}.`,
      ],
      stepsEn: [
        `Since gcd(${pr.count}, ${pr.step}) = 1, every player gets the ball once before it returns to Player 1.`,
        `The player ${pr.step} spots before Player 1 is ${pr.count} + 1 − ${pr.step} = ${ans}.`,
      ],
      hintsAr: [
        "بما أن الكرة ستعود في النهاية إلى اللاعب 1، من اللاعب الذي يمرّر مباشرةً إلى اللاعب 1؟",
        `ارجع ${pr.step} خطوات عكس عقارب الساعة من اللاعب 1!`,
        `احسب: ${pr.count} + 1 − ${pr.step}.`,
      ],
      hintsEn: [
        "Since Player 1 is the first to receive the ball twice, who passes directly to Player 1?",
        `Step backwards ${pr.step} places from Player 1!`,
        `Compute ${pr.count} + 1 − ${pr.step}.`,
      ],
    };
  },
  solve: (p) => String(solveCircleLastKicker(p.count as number, p.step as number, 1)),
});

// L2-EX-08 (Kangaroo 2021 Ecolier): Two-Circle Venn Inclusion-Exclusion
const L2_EX_08 = makeKangarooTemplate({
  templateId: "L2-EX-08",
  axis: "LOG",
  points: 4,
  build(rng) {
    const both = rng.int(4, 9);
    const onlyA = rng.int(5, 11);
    const onlyB = rng.int(6, 12);
    const totalA = onlyA + both;
    const totalB = onlyB + both;
    const total = onlyA + both + onlyB;
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: both,
      pedagogicalDistractors: [both - 1, both + 1, both + 2, totalA + totalB - total + 3, onlyA],
      minAllowed: 1,
      maxAllowed: Math.min(totalA, totalB) - 1,
    });
    return {
      promptAr: `في صفٍّ يضم ${total} طالباً، يشارك كلّ طالبٍ في نادي الشطرنج أو نادي البرمجة أو كليهما. إذا كان في نادي الشطرنج ${totalA} طالباً وفي نادي البرمجة ${totalB} طالباً، فكم طالباً يشارك في الناديين معاً؟`,
      promptEn: `In a class of ${total} students, every student joins Chess Club, Coding Club, or both. ${totalA} are in Chess and ${totalB} are in Coding. How many students are in BOTH clubs?`,
      visual: {
        component: "VennTwo",
        rendererVersion: "1.0.0",
        ariaLabelAr: `مخطط فن لناديين مجموع طلابهما ${total}`,
        preserveLtrCoordinates: true,
        data: {
          leftLabelAr: `الشطرنج (${totalA})`,
          leftLabelEn: `Chess (${totalA})`,
          rightLabelAr: `البرمجة (${totalB})`,
          rightLabelEn: `Coding (${totalB})`,
          leftVal: `${totalA} − ؟`,
          midVal: "؟",
          rightVal: `${totalB} − ؟`,
        },
      },
      options,
      correctOptionId,
      parameters: { total, totalA, totalB },
      summaryAr: `المشتركون في الناديين معاً = (${totalA} + ${totalB}) − ${total} = ${both} طلاب.`,
      summaryEn: `Students in both clubs = (${totalA} + ${totalB}) − ${total} = ${both}.`,
      stepsAr: [
        `نجمع عدد المسجّلين في الناديين: ${totalA} + ${totalB} = ${totalA + totalB}.`,
        `الزيادة على عدد طلاب الصف (${total}) هي الطلاب الذين عُدّوا مرتين لأنهم في الناديين معاً.`,
        `إذن عدد المشتركين في كليهما = ${totalA + totalB} − ${total} = ${both}.`,
      ],
      stepsEn: [
        `Add both club counts: ${totalA} + ${totalB} = ${totalA + totalB}.`,
        `The excess over ${total} students equals those counted twice: ${totalA + totalB} − ${total} = ${both}.`,
      ],
      hintsAr: [
        `اجمع ${totalA} + ${totalB}، وقارن الناتج بعدد طلاب الصف (${total}).`,
        "الطلاب المشتركون في الناديين معاً تمّ عدّهم مرتين!",
        `اطرح ${total} من (${totalA} + ${totalB}).`,
      ],
      hintsEn: [
        `Add ${totalA} + ${totalB} and compare to ${total}.`,
        "Students in both clubs were counted twice!",
        `Subtract ${total} from ${totalA + totalB}.`,
      ],
    };
  },
  solve: (p) => String((p.totalA as number) + (p.totalB as number) - (p.total as number)),
});

// L2-EX-09: Perimeter of N Identical Squares Glued in a Row
const L2_EX_09 = makeKangarooTemplate({
  templateId: "L2-EX-09",
  axis: "MEA",
  points: 4,
  build(rng) {
    const count = rng.int(4, 7);
    const side = rng.pick([2, 3, 4, 5]);
    const perim = (2 * count + 2) * side;
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: perim,
      pedagogicalDistractors: [4 * count * side, perim - 2 * side, perim + 2 * side, count * side * side],
      minAllowed: 10,
      maxAllowed: 160,
      formatAr: (n) => `${n} سم`,
      formatEn: (n) => `${n} cm`,
    });
    return {
      promptAr: `ألصقت سارة ${count} مربعات متطابقة جنباً إلى جنب في صفٍّ مستقيم واحد لتكوين مستطيل طويل. إذا كان طول ضلع كل مربع ${side} سم، فما محيط المستطيل الناتج؟`,
      promptEn: `Sara glued ${count} identical squares side by side in one straight row to make a long rectangle. Each square has side length ${side} cm. What is the perimeter of the resulting rectangle?`,
      visual: {
        component: "NumberTiles",
        rendererVersion: "1.0.0",
        ariaLabelAr: `${count} مربعات متلاصقة في صف واحد طول ضلع كل منها ${side} سم`,
        preserveLtrCoordinates: true,
        data: {
          tiles: Array.from({ length: count }, () => ({ text: `${side}`, tone: "emerald" as const })),
          captionAr: `${count} مربعات متلاصقة طول ضلع كل منها ${side} سم`,
          captionEn: `${count} glued squares, each ${side} cm × ${side} cm`,
        },
      },
      options,
      correctOptionId,
      parameters: { count, side },
      summaryAr: `طول المستطيل = ${count * side} سم وعرضه = ${side} سم، إذن محيطه = 2 × (${count * side} + ${side}) = ${perim} سم.`,
      summaryEn: `Length = ${count * side} cm, width = ${side} cm, so perimeter = 2 × (${count * side} + ${side}) = ${perim} cm.`,
      stepsAr: [
        `طول المستطيل الناتج = ${count} × ${side} = ${count * side} سم.`,
        `عرض المستطيل = ${side} سم.`,
        `المحيط = ${count * side} + ${count * side} + ${side} + ${side} = ${perim} سم.`,
      ],
      stepsEn: [
        `Total length = ${count} × ${side} = ${count * side} cm.`,
        `Width = ${side} cm.`,
        `Perimeter = 2 × (${count * side} + ${side}) = ${perim} cm.`,
      ],
      hintsAr: [
        "الأضلاع الملتصقة في الداخل لا تُحسب ضمن المحيط الخارجي!",
        `احسب طول المستطيل الكلي (${count} × ${side}) وعرضه (${side}).`,
        "اجمع الأضلاع الأربعة للمستطيل.",
      ],
      hintsEn: [
        "Inner glued edges do NOT count toward the outside perimeter!",
        `Find the rectangle's length (${count * side}) and width (${side}).`,
        "Add all 4 sides of the long rectangle.",
      ],
    };
  },
  solve: (p) => String((2 * (p.count as number) + 2) * (p.side as number)),
});

// L2-EX-10: Constant Age Difference Over Time
const L2_EX_10 = makeKangarooTemplate({
  templateId: "L2-EX-10",
  axis: "LOG",
  points: 4,
  build(rng) {
    const childAge = rng.int(7, 11);
    const parentAge = rng.int(31, 41);
    const yearsAhead = rng.int(5, 10);
    const futureSum = childAge + parentAge + 2 * yearsAhead;
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: futureSum,
      pedagogicalDistractors: [
        childAge + parentAge + yearsAhead,
        futureSum - 2,
        futureSum + 2,
        parentAge - childAge,
      ],
      minAllowed: 25,
      maxAllowed: 95,
      formatAr: (n) => arCount(n, AR_NOUNS.year),
      formatEn: (n) => `${n} years`,
    });
    return {
      promptAr: `عمر عمر الآن ${arCount(childAge, AR_NOUNS.year)}، وعمر والده ${arCount(parentAge, AR_NOUNS.year)}. كم سيكون مجموع عمريهما معاً بعد ${arCount(yearsAhead, AR_NOUNS.year, "acc")} من الآن؟`,
      promptEn: `Omar is ${childAge} years old and his father is ${parentAge} years old today. What will the SUM of their ages be in ${yearsAhead} years?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `عمر الابن ${childAge} والأب ${parentAge} وبعد ${yearsAhead} سنوات`,
        preserveLtrCoordinates: true,
        data: {
          badgeAr: "مجموع الأعمار في المستقبل",
          badgeEn: "Future Sum of Ages",
          lines: [`${childAge} + ${parentAge} → (+${yearsAhead} each) → ?`],
        },
      },
      options,
      correctOptionId,
      parameters: { childAge, parentAge, yearsAhead },
      summaryAr: `يزداد عمر كلٍّ منهما بمقدار ${yearsAhead}، فيزداد المجموع بمقدار ${2 * yearsAhead} ليصبح ${arCount(futureSum, AR_NOUNS.year)}.`,
      summaryEn: `Each person ages by ${yearsAhead} years, so the sum grows by ${2 * yearsAhead} to ${futureSum}.`,
      stepsAr: [
        `عمر عمر بعد ${arCount(yearsAhead, AR_NOUNS.year, "acc")} = ${childAge} + ${yearsAhead} = ${childAge + yearsAhead}.`,
        `عمر والده بعد ${arCount(yearsAhead, AR_NOUNS.year, "acc")} = ${parentAge} + ${yearsAhead} = ${parentAge + yearsAhead}.`,
        `مجموع عمريهما = ${childAge + yearsAhead} + ${parentAge + yearsAhead} = ${arCount(futureSum, AR_NOUNS.year)}.`,
      ],
      stepsEn: [
        `Omar in ${yearsAhead} years = ${childAge + yearsAhead}.`,
        `Father in ${yearsAhead} years = ${parentAge + yearsAhead}.`,
        `Total = ${futureSum} years.`,
      ],
      hintsAr: [
        `انتبه! كلاهما سيكبر بمقدار ${arCount(yearsAhead, AR_NOUNS.year, "acc")} وليس شخصاً واحداً فقط.`,
        `احسب عمر الابن وعمر الأب كلًّا على حدة بعد ${arCount(yearsAhead, AR_NOUNS.year, "acc")}.`,
        "اجمع العمرين الجديدين معاً.",
      ],
      hintsEn: [
        `Watch out! BOTH people grow older by ${yearsAhead} years!`,
        `Add ${yearsAhead} to each age separately, then sum.`,
        `Or add 2 × ${yearsAhead} to their current sum.`,
      ],
    };
  },
  solve: (p) => String((p.childAge as number) + (p.parentAge as number) + 2 * (p.yearsAhead as number)),
});

// L2-EX-11: Magic 3×3 Square Missing Value
const L2_EX_11 = makeKangarooTemplate({
  templateId: "L2-EX-11",
  axis: "NUM",
  points: 4,
  build(rng) {
    // Shifted Lo-Shu magic square: center = m, magic sum = 3*m!
    const shift = rng.int(0, 6);
    const base = [8, 1, 6, 3, 5, 7, 4, 9, 2].map((v) => v + shift);
    const magicSum = 3 * (5 + shift);
    const hideIdx = rng.pick([0, 2, 4, 6, 8]);
    const ans = base[hideIdx];
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [ans - 1, ans + 1, ans - 2, ans + 2, magicSum - ans],
      minAllowed: 1,
      maxAllowed: 25,
    });
    return {
      promptAr: "في هذا المربع السحري (3×3)، مجموع الأعداد في كلّ صفٍّ وكلّ عمودٍ وكلّ قطرٍ متساوٍ تماماً. ما العدد المفقود مكان علامة الاستفهام (؟)؟",
      promptEn: "In this 3×3 magic square, every row, column, and diagonal has the exact same sum. What number belongs in place of the question mark (?)?",
      visual: {
        component: "NumberGrid",
        rendererVersion: "1.0.0",
        ariaLabelAr: "مربع سحري 3 في 3 فيه عدد واحد مفقود",
        preserveLtrCoordinates: true,
        data: {
          rows: 3,
          cols: 3,
          cells: base.map((v, i) => ({
            text: i === hideIdx ? "?" : String(v),
            bg: i === hideIdx ? "#FFE4E6" : "#FFFFFF",
            textColor: i === hideIdx ? "#E11D48" : "#1E1B3A",
            highlight: i === hideIdx,
          })),
          captionAr: "مجموع كلّ صفٍّ = مجموع كلّ عمودٍ = مجموع كلّ قطرٍ",
          captionEn: "Every row, column, and diagonal shares the same sum",
        },
      },
      options,
      correctOptionId,
      parameters: { base, hideIdx },
      summaryAr: `المجموع السحري لكل صف وعمود هو ${magicSum}، فيكون العدد المفقود = ${ans}.`,
      summaryEn: `The magic sum is ${magicSum}, so the missing cell must be ${ans}.`,
      stepsAr: [
        `نجمع أي صف أو عمود مكتمل فنجد أن المجموع السحري = ${magicSum}.`,
        `في الصف الذي يحتوي (؟)، مجموع العددين الآخرين = ${magicSum - ans}.`,
        `إذن العدد المفقود = ${magicSum} − ${magicSum - ans} = ${ans}.`,
      ],
      stepsEn: [
        `Sum any complete row or column to get the magic sum = ${magicSum}.`,
        `Subtract the two known numbers in the (?) row from ${magicSum}: ${ans}.`,
      ],
      hintsAr: [
        "اختر صفّاً أو عموداً مكتملاً لا يحتوي (؟) واجمع أعداده الثلاثة.",
        `المجموع الثابت لكل صف هو ${magicSum}.`,
        "اطرح العددين المعلومين في صف علامة الاستفهام من المجموع السحري.",
      ],
      hintsEn: [
        "Pick any complete row or column and add its 3 numbers.",
        `Every row adds up to ${magicSum}.`,
        "Subtract the other two numbers in the (?) row from the magic sum.",
      ],
    };
  },
  solve: (p) => String((p.base as number[])[p.hideIdx as number]),
});

// L2-EX-12 (Kangaroo Ecolier/Cadet Classic): Empty Basket Weight from Full vs Half-Full
const L2_EX_12 = makeKangarooTemplate({
  templateId: "L2-EX-12",
  axis: "MEA",
  points: 4,
  build(rng) {
    const emptyG = rng.pick([200, 300, 400, 500, 600]);
    const halfFruitG = rng.pick([800, 1000, 1200, 1500, 2000]);
    const fullG = emptyG + 2 * halfFruitG;
    const halfFullG = emptyG + halfFruitG;
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: emptyG,
      pedagogicalDistractors: [emptyG + 200, emptyG - 100, halfFruitG, fullG - halfFullG, emptyG + 400],
      minAllowed: 100,
      maxAllowed: 2500,
      formatAr: (n) => `${n} غ`,
      formatEn: (n) => `${n} g`,
    });
    return {
      promptAr: `سلة مملوءة بالتفاح وزنها معاً ${fullG} غراماً. بعد أكل نصف التفاح تماماً أصبح وزن السلة وما فيها ${halfFullG} غراماً. كم وزن السلة وهي فارغة؟`,
      promptEn: `A basket full of apples weighs ${fullG} g. After half the apples are eaten, the basket with the remaining apples weighs ${halfFullG} g. What is the weight of the empty basket?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `السلة ممتلئة تزن ${fullG} غراماً، ونصفها ممتلئ يزن ${halfFullG} غراماً`,
        preserveLtrCoordinates: true,
        data: {
          badgeAr: "وزن السلة الفارغة",
          badgeEn: "Empty Basket Weight",
          lines: [`Basket + Full = ${fullG} g`, `Basket + Half = ${halfFullG} g`, `Basket = ?`],
        },
      },
      options,
      correctOptionId,
      parameters: { fullG, halfFullG },
      summaryAr: `وزن نصف التفاح = ${fullG} − ${halfFullG} = ${halfFruitG} غ، إذن وزن السلة الفارغة = ${halfFullG} − ${halfFruitG} = ${emptyG} غ.`,
      summaryEn: `Half the apples weigh ${fullG} − ${halfFullG} = ${halfFruitG} g, so the empty basket weighs ${halfFullG} − ${halfFruitG} = ${emptyG} g.`,
      stepsAr: [
        `النقص في الوزن يساوي وزن نصف التفاح: ${fullG} − ${halfFullG} = ${halfFruitG} غ.`,
        `إذن وزن التفاح كله = ${halfFruitG} × 2 = ${2 * halfFruitG} غ.`,
        `وزن السلة الفارغة = ${fullG} − ${2 * halfFruitG} = ${emptyG} غ.`,
      ],
      stepsEn: [
        `Half the apples = ${fullG} − ${halfFullG} = ${halfFruitG} g.`,
        `Empty basket = ${halfFullG} − ${halfFruitG} = ${emptyG} g.`,
      ],
      hintsAr: [
        `الفرق بين ${fullG} و${halfFullG} يساوي وزن نصف التفاح فقط (دون السلة!).`,
        `اطرح وزن نصف التفاح مرةً أخرى من ${halfFullG} لتبقى السلة وحدها.`,
        "تحقّق بجمع وزن السلة + ضعف وزن نصف التفاح.",
      ],
      hintsEn: [
        `${fullG} − ${halfFullG} gives the weight of HALF the apples (no basket).`,
        `Subtract that same half-apple weight from ${halfFullG} to leave only the empty basket!`,
        "Verify by adding basket + full apples.",
      ],
    };
  },
  solve: (p) => String(2 * (p.halfFullG as number) - (p.fullG as number)),
});

/* ═══════════════════════════════════════════════════════════════════
   HARD (5 POINTS): 6 New Ecolier Templates (L2-EX-13 .. L2-EX-18)
   ═══════════════════════════════════════════════════════════════════ */

// L2-EX-13 (Kangaroo 2023 Ecolier): Metro Train Back-and-Forth Periodic Stop #N
function solveMetroStop(numStations: number, stopNum: number): number {
  // Stops: 1 -> 2 -> ... -> S -> S-1 -> ... -> 2 -> 1 -> 2 ...
  // Period = 2*(S - 1), stopNum is 1-based (stop 1 = station 1)
  const period = 2 * (numStations - 1);
  const idx = (stopNum - 1) % period;
  return idx < numStations ? idx + 1 : 2 * numStations - 1 - idx;
}

const L2_EX_13 = makeKangarooTemplate({
  templateId: "L2-EX-13",
  axis: "TIM",
  points: 5,
  build(rng) {
    const stations = ["A", "B", "C", "D", "E", "F"];
    const stopNum = rng.pick([26, 33, 44, 57, 68, 96]);
    const stIdx = solveMetroStop(6, stopNum) - 1;
    const ans = stations[stIdx];
    const distractors = rng.sample(
      stations.filter((s) => s !== ans),
      4
    );
    const { options, correctOptionId } = buildFiveChoiceOptions({
      rng,
      correct: { canonicalValue: ans, labelAr: `المحطة ${ans}`, labelEn: `Station ${ans}` },
      distractors: distractors.map((s) => ({
        canonicalValue: s,
        labelAr: `المحطة ${s}`,
        labelEn: `Station ${s}`,
      })),
    });
    return {
      promptAr: `يتحرّك قطار ذهاباً وإياباً بين 6 محطات (A، B، C، D، E، F) بالترتيب: يبدأ توقّفه رقم 1 في المحطة A، ثم B، ثم C، حتى F، ثم يعود E، D، C، B، A وهكذا. في أيّ محطةٍ سيكون التوقّف رقم ${stopNum}؟`,
      promptEn: `A metro train travels back and forth across 6 stations (A, B, C, D, E, F): stop #1 is A, #2 is B, ..., #6 is F, #7 is E, ..., #11 is A, repeating forever. At which station is stop #${stopNum}?`,
      visual: {
        component: "NumberTiles",
        rendererVersion: "1.0.0",
        ariaLabelAr: "ست محطات قطار من A إلى F ذهاباً وإياباً",
        preserveLtrCoordinates: true,
        data: {
          tiles: stations.map((s, i) => ({
            text: s,
            tone: i === 0 || i === 5 ? ("rose" as const) : ("purple" as const),
          })),
          captionAr: "الدورة الكاملة ذهاباً وإياباً تتكرر كل 10 توقفات (A..F..B)",
          captionEn: "Full back-and-forth cycle repeats every 10 stops",
        },
      },
      options,
      correctOptionId,
      parameters: { numStations: 6, stopNum },
      summaryAr: `تتكرر الدورة كل 10 توقّفات (1، 11، 21... كلها في A)، وبحساب الباقي نجد أن التوقّف رقم ${stopNum} في المحطة ${ans}.`,
      summaryEn: `The cycle repeats every 10 stops (1, 11, 21... are all at A), placing stop #${stopNum} at Station ${ans}.`,
      stepsAr: [
        "نكتب الدورة الكاملة: 1:A، 2:B، 3:C، 4:D، 5:E، 6:F، 7:E، 8:D، 9:C، 10:B، ثم 11:A من جديد!",
        `إذن طول الدورة = 10 توقّفات؛ أي إن رقم الآحاد في (${stopNum}) يحدّد المحطة مباشرةً!`,
        `التوقّف رقم ${stopNum} يوافق الموقع رقم ${((stopNum - 1) % 10) + 1} في الدورة، وهو المحطة ${ans}.`,
      ],
      stepsEn: [
        "The 10-stop cycle is: 1:A, 2:B, 3:C, 4:D, 5:E, 6:F, 7:E, 8:D, 9:C, 10:B.",
        `Stop #${stopNum} matches position ${((stopNum - 1) % 10) + 1} in the cycle → Station ${ans}.`,
      ],
      hintsAr: [
        "اكتب أول 11 توقّفاً لتكتشف متى يعود القطار إلى المحطة A من جديد!",
        "تتكرّر الدورة كل 10 توقّفات بالضبط.",
        `اقسم ${stopNum - 1} على 10 وانظر إلى الباقي!`,
      ],
      hintsEn: [
        "List stops 1 through 11 to see when the train returns to A!",
        "The cycle repeats every 10 stops.",
        `Look at the remainder of (${stopNum} − 1) divided by 10.`,
      ],
    };
  },
  solve: (p) => ["A", "B", "C", "D", "E", "F"][solveMetroStop(p.numStations as number, p.stopNum as number) - 1],
});

// L2-EX-14: Consecutive Integers Sum Deduction
const L2_EX_14 = makeKangarooTemplate({
  templateId: "L2-EX-14",
  axis: "NUM",
  points: 5,
  build(rng) {
    const mid = rng.int(8, 22);
    const total = 5 * mid;
    const largest = mid + 2;
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: largest,
      pedagogicalDistractors: [mid, mid + 1, mid - 2, largest + 1, largest + 2],
      minAllowed: 5,
      maxAllowed: 35,
    });
    return {
      promptAr: `مجموع 5 أعدادٍ صحيحةٍ متتاليةٍ يساوي ${total}. ما أكبر عددٍ من بين هذه الأعداد الخمسة؟`,
      promptEn: `The sum of 5 consecutive whole numbers is ${total}. What is the LARGEST of these five numbers?`,
      visual: {
        component: "NumberTiles",
        rendererVersion: "1.0.0",
        ariaLabelAr: `خمسة أعداد متتالية مجموعها ${total}`,
        preserveLtrCoordinates: true,
        data: {
          tiles: ["?", "?", "?", "?", "?"].map((t, i) => ({
            text: t,
            tone: i === 4 ? ("rose" as const) : ("slate" as const),
          })),
          captionAr: `مجموع الأعداد الخمسة المتتالية = ${total}`,
          captionEn: `Sum of 5 consecutive numbers = ${total}`,
        },
      },
      options,
      correctOptionId,
      parameters: { total },
      summaryAr: `العدد الأوسط يساوي ${total} ÷ 5 = ${mid}، فتكون الأعداد (${mid - 2}، ${mid - 1}، ${mid}، ${mid + 1}، ${mid + 2})، وأكبرها ${largest}.`,
      summaryEn: `The middle number is ${total} ÷ 5 = ${mid}, so the five numbers end at ${largest}.`,
      stepsAr: [
        `لأن الأعداد الخمسة متتالية، فالعدد الأوسط هو المتوسط الحسابي: ${total} ÷ 5 = ${mid}.`,
        `الأعداد الخمسة هي: ${mid - 2}، ${mid - 1}، ${mid}، ${mid + 1}، ${mid + 2}.`,
        `إذن أكبر عددٍ هو ${largest}.`,
      ],
      stepsEn: [
        `Middle number = ${total} ÷ 5 = ${mid}.`,
        `The 5 numbers are ${mid - 2}, ${mid - 1}, ${mid}, ${mid + 1}, ${mid + 2}.`,
        `Largest = ${largest}.`,
      ],
      hintsAr: [
        `اقسم المجموع (${total}) على 5 لتحصل على العدد الأوسط فوراً!`,
        "بعد معرفة العدد الأوسط، أضف 1 ثم 1 للوصول إلى العدد الأكبر.",
        "تحقّق بجمع الأعداد الخمسة معاً.",
      ],
      hintsEn: [
        `Divide ${total} by 5 to find the middle number immediately!`,
        "Add 2 to the middle number to reach the largest one.",
        "Check that all five add up to the total.",
      ],
    };
  },
  solve: (p) => String((p.total as number) / 5 + 2),
});

// L2-EX-15: Cryptarithm Missing Digit in Vertical Addition (AA + B = C0)
const L2_EX_15 = makeKangarooTemplate({
  templateId: "L2-EX-15",
  axis: "LOG",
  points: 5,
  build(rng) {
    // AB + BA = 11*(A+B). Pick A+B = s in {7, 8, 9, 11, 12, 13}, distinct A != B, given A, ask B or given sum ask A+B!
    const sumAB = rng.pick([7, 8, 9, 11, 12, 13, 14]);
    const total = 11 * sumAB;
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: sumAB,
      pedagogicalDistractors: [sumAB - 1, sumAB + 1, sumAB + 2, sumAB - 2, 10],
      minAllowed: 4,
      maxAllowed: 18,
    });
    return {
      promptAr: `يمثّل الحرفان A و B رقمين مختلفين بحيث يتحقّق الجمع: AB + BA = ${total}. ما قيمة (A + B)؟`,
      promptEn: `The letters A and B stand for two different digits such that the two-digit sum AB + BA = ${total}. What is the value of A + B?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `لغز جمع رقمي: AB + BA = ${total}`,
        preserveLtrCoordinates: true,
        data: {
          badgeAr: "لغز الأرقام المخفية",
          badgeEn: "Digit Cryptarithm",
          lines: [`AB + BA = ${total}`, `A + B = ?`],
        },
      },
      options,
      correctOptionId,
      parameters: { total },
      summaryAr: `بما أن AB + BA = 11 × (A + B)، نقسم ${total} ÷ 11 = ${sumAB}.`,
      summaryEn: `Since AB + BA = 11 × (A + B), dividing ${total} ÷ 11 gives A + B = ${sumAB}.`,
      stepsAr: [
        "نكتب العددين بالقيمة المنزلية: AB = 10A + B، و BA = 10B + A.",
        "نجمع: AB + BA = 11A + 11B = 11 × (A + B).",
        `إذن A + B = ${total} ÷ 11 = ${sumAB}.`,
      ],
      stepsEn: [
        "Expand place values: AB + BA = (10A + B) + (10B + A) = 11(A + B).",
        `Divide: A + B = ${total} ÷ 11 = ${sumAB}.`,
      ],
      hintsAr: [
        "جرّب أي رقمين مثل 23 + 32 = 55 = 11 × 5!",
        "مجموع AB + BA يساوي دائماً 11 × (A + B).",
        `اقسم ${total} على 11.`,
      ],
      hintsEn: [
        "Test an example like 23 + 32 = 55 = 11 × 5!",
        "AB + BA always equals 11 × (A + B).",
        `Divide ${total} by 11.`,
      ],
    };
  },
  solve: (p) => String((p.total as number) / 11),
});

// L2-EX-16: Round-Robin Matches / Handshakes Among N Teams
const L2_EX_16 = makeKangarooTemplate({
  templateId: "L2-EX-16",
  axis: "COM",
  points: 5,
  build(rng) {
    const n = rng.int(5, 8);
    const matches = (n * (n - 1)) / 2;
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: matches,
      pedagogicalDistractors: [n * (n - 1), matches - 2, matches + 2, n * 2, matches + n],
      minAllowed: 6,
      maxAllowed: 60,
    });
    return {
      promptAr: `في بطولة شطرنج شارك ${n} لاعبين. لعب كلّ لاعبٍ مباراةً واحدةً فقط مع كلّ لاعبٍ آخر. كم إجمالي عدد المباريات التي أُقيمت في البطولة؟`,
      promptEn: `In a chess tournament with ${n} players, every player plays exactly one match against every other player. How many matches are played in total?`,
      visual: {
        component: "NumberTiles",
        rendererVersion: "1.0.0",
        ariaLabelAr: `${n} لاعبين يلعب كل منهم مباراة مع كل لاعب آخر`,
        preserveLtrCoordinates: true,
        data: {
          tiles: Array.from({ length: n }, (_, i) => ({
            text: `P${i + 1}`,
            tone: "amber" as const,
          })),
          captionAr: "كلّ لاعبين يتواجهان مرةً واحدةً فقط",
          captionEn: "Every pair of players meets exactly once",
        },
      },
      options,
      correctOptionId,
      parameters: { n },
      summaryAr: `عدد المباريات = (${n} × ${n - 1}) ÷ 2 = ${matches} مباراةً.`,
      summaryEn: `Total matches = ${n} × ${n - 1} ÷ 2 = ${matches}.`,
      stepsAr: [
        `اللاعب الأول يلعب ${n - 1} مباريات، والثاني يلعب ${n - 2} مباريات جديدة، وهكذا حتى 1.`,
        `نجمع: ${Array.from({ length: n - 1 }, (_, i) => n - 1 - i).join(" + ")} = ${matches}.`,
      ],
      stepsEn: [
        `Add new matches player by player: ${Array.from({ length: n - 1 }, (_, i) => n - 1 - i).join(" + ")} = ${matches}.`,
      ],
      hintsAr: [
        `انتبه! إذا ضربت ${n} × ${n - 1} تكون قد حسبت كل مباراة مرتين!`,
        `اقسم (${n} × ${n - 1}) على 2.`,
        `أو اجمع: ${n - 1} + ${n - 2} + ... + 1.`,
      ],
      hintsEn: [
        `Multiplying ${n} × ${n - 1} counts every match twice!`,
        `Divide ${n} × ${n - 1} by 2.`,
        `Or sum ${n - 1} + ${n - 2} + ... + 1.`,
      ],
    };
  },
  solve: (p) => {
    const n = p.n as number;
    return String((n * (n - 1)) / 2);
  },
});

// L2-EX-17: Remainder Sharing Puzzle (Smallest N > 1 leaving remainder 1 mod a and b)
const L2_EX_17 = makeKangarooTemplate({
  templateId: "L2-EX-17",
  axis: "NUM",
  points: 5,
  build(rng) {
    const presets = [
      { a: 3, b: 4, lcm: 12 },
      { a: 3, b: 5, lcm: 15 },
      { a: 4, b: 5, lcm: 20 },
      { a: 4, b: 6, lcm: 12 },
      { a: 6, b: 8, lcm: 24 },
    ];
    const pr = rng.pick(presets);
    const rem = rng.pick([1, 2]);
    const ans = pr.lcm + rem;
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [pr.lcm, pr.a * pr.b + rem, ans - 1, ans + 1, pr.a + pr.b + rem],
      minAllowed: 6,
      maxAllowed: 40,
    });
    return {
      promptAr: `لدى أحمد عددٌ من قطع الحلوى أكبر من 5. إذا وزّعها في مجموعات من ${pr.a} بقي معه ${rem}، وإذا وزّعها في مجموعات من ${pr.b} بقي معه ${rem} أيضاً. ما أصغر عددٍ ممكنٍ من قطع الحلوى لدى أحمد؟`,
      promptEn: `Ahmad has more than 5 candies. Putting them into groups of ${pr.a} leaves ${rem} left over, and putting them into groups of ${pr.b} ALSO leaves ${rem} left over. What is the SMALLEST possible number of candies Ahmad has?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `عدد عند قسمته على ${pr.a} أو ${pr.b} يكون الباقي ${rem}`,
        preserveLtrCoordinates: true,
        data: {
          badgeAr: "الباقي المشترك",
          badgeEn: "Common Remainder",
          lines: [`N ÷ ${pr.a}  →  rem ${rem}`, `N ÷ ${pr.b}  →  rem ${rem}`, `Min N (> 5) = ?`],
        },
      },
      options,
      correctOptionId,
      parameters: { a: pr.a, b: pr.b, rem },
      summaryAr: `المضاعف المشترك الأصغر للعددين ${pr.a} و${pr.b} هو ${pr.lcm}، وبإضافة الباقي (${rem}) يصبح الجواب ${ans}.`,
      summaryEn: `LCM(${pr.a}, ${pr.b}) = ${pr.lcm}; adding the remainder ${rem} gives ${ans}.`,
      stepsAr: [
        `إذا طرحنا الباقي (${rem}) من العدد، يقبل الناتج القسمة على ${pr.a} وعلى ${pr.b} معاً دون باقٍ.`,
        `أصغر مضاعف مشترك للعددين ${pr.a} و${pr.b} هو ${pr.lcm}.`,
        `نضيف الباقي: ${pr.lcm} + ${rem} = ${ans}.`,
      ],
      stepsEn: [
        `Subtracting ${rem} gives a multiple of both ${pr.a} and ${pr.b}.`,
        `Smallest common multiple = ${pr.lcm}, so N = ${pr.lcm} + ${rem} = ${ans}.`,
      ],
      hintsAr: [
        `ما أصغر عدد يقبل القسمة على ${pr.a} وعلى ${pr.b} معاً؟`,
        `بعد إيجاد المضاعف المشترك الأصغر (${pr.lcm})، أضف إليه الباقي (${rem})!`,
        "تحقّق بقسمة إجابتك على كلا العددين.",
      ],
      hintsEn: [
        `Find the least common multiple of ${pr.a} and ${pr.b} first.`,
        `Add ${rem} to that common multiple!`,
        "Check the remainder when dividing by both numbers.",
      ],
    };
  },
  solve: (p) => {
    const a = p.a as number;
    const b = p.b as number;
    const rem = p.rem as number;
    let n = Math.max(a, b) + 1;
    while (n % a !== rem || n % b !== rem) n++;
    return String(n);
  },
});

// L2-EX-18 (Kangaroo Classic): Painted N×N×N Cube — Cubes with Exactly 2 Painted Faces
const L2_EX_18 = makeKangarooTemplate({
  templateId: "L2-EX-18",
  axis: "SPA",
  points: 5,
  build(rng) {
    const n = rng.pick([3, 4]);
    const twoFaces = 12 * (n - 2);
    const voxels = [];
    for (let x = 0; x < n; x++) {
      for (let y = 0; y < n; y++) {
        for (let z = 0; z < n; z++) {
          voxels.push({ x, y, z, color: n === 3 ? ("purple" as const) : ("sky" as const) });
        }
      }
    }
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: twoFaces,
      pedagogicalDistractors: [8, 6 * (n - 2) * (n - 2), twoFaces - 4, twoFaces + 4, 12],
      minAllowed: 4,
      maxAllowed: 40,
      formatAr: (k) => arCount(k, AR_NOUNS.cube),
      formatEn: (k) => `${k} cubes`,
    });
    return {
      promptAr: `طُلِيَ السطح الخارجي بالكامل لمكعب كبير مكوّن من (${n}×${n}×${n}) مكعبات صغيرة باللون الأزرق، ثم فُكّك إلى مكعباته الصغيرة. كم مكعباً صغيراً له وجهان اثنان ملوّنان فقط؟`,
      promptEn: `The entire outside of a large ${n}×${n}×${n} cube is painted, then separated into unit cubes. How many small cubes have EXACTLY 2 painted faces?`,
      visual: {
        component: "VoxelScene",
        rendererVersion: "1.0.0",
        ariaLabelAr: `مكعب كبير ${n} في ${n} في ${n} مطلي من الخارج`,
        preserveLtrCoordinates: true,
        data: {
          voxels,
          captionAr: `مكعب (${n}×${n}×${n}) — المكعبات ذات الوجهين تقع على الحواف الـ 12 (دون الزوايا)`,
          captionEn: `${n}×${n}×${n} painted cube — 2-face cubes sit along the 12 edges (excluding corners)`,
        },
      },
      options,
      correctOptionId,
      parameters: { n },
      summaryAr: `للمكعب 12 حافة، وعلى كلّ حافةٍ (${n - 2}) مكعبات ذات وجهين ملوّنين، إذن المجموع = 12 × ${n - 2} = ${arCount(twoFaces, AR_NOUNS.cube)}.`,
      summaryEn: `A cube has 12 edges, each holding ${n - 2} non-corner edge cubes → 12 × ${n - 2} = ${twoFaces} cubes.`,
      stepsAr: [
        "المكعبات التي لها 3 أوجه ملوّنة تقع في الزوايا الثماني.",
        `المكعبات التي لها وجهان ملوّنان فقط تقع على الحواف الـ 12 بين الزوايا: عددها (${n - 2}) على كل حافة.`,
        `إذن العدد الكلي = 12 × ${n - 2} = ${arCount(twoFaces, AR_NOUNS.cube)}.`,
      ],
      stepsEn: [
        "Corner cubes have 3 painted faces.",
        `Edge cubes between corners have 2 painted faces: ${n - 2} per edge × 12 edges = ${twoFaces}.`,
      ],
      hintsAr: [
        "المكعبات في الزوايا لها 3 أوجه ملوّنة، والمكعبات في وسط الأوجه لها وجه واحد فقط.",
        "أين تقع المكعبات ذات الوجهين؟ على الحواف الـ 12 للمكعب!",
        `اضرب عدد الحواف (12) في عدد المكعبات الوسطية على كل حافة (${n - 2}).`,
      ],
      hintsEn: [
        "Corners have 3 painted faces; face centers have 1 painted face.",
        "2-face cubes sit along the 12 edges between corners!",
        `Multiply 12 edges × (${n - 2} per edge).`,
      ],
    };
  },
  solve: (p) => String(12 * ((p.n as number) - 2)),
});

export const L2_ENRICHED_TIER3: readonly TemplateGeneratorModule[] = [
  L2_EX_01,
  L2_EX_02,
  L2_EX_03,
  L2_EX_04,
  L2_EX_05,
  L2_EX_06,
];

export const L2_ENRICHED_TIER4: readonly TemplateGeneratorModule[] = [
  L2_EX_07,
  L2_EX_08,
  L2_EX_09,
  L2_EX_10,
  L2_EX_11,
  L2_EX_12,
];

export const L2_ENRICHED_TIER5: readonly TemplateGeneratorModule[] = [
  L2_EX_13,
  L2_EX_14,
  L2_EX_15,
  L2_EX_16,
  L2_EX_17,
  L2_EX_18,
];
