/**
 * SUPER MIND CHALLENGE — Level 3 (Benjamin — Grades 5 & 6 / الخامس والسادس الابتدائي)
 * Official Kangaroo KSA (2020–2025) Bank — Tier 3 (Easy / 3 Points)
 * 15 Distinct Templates: KSA-L3-T3-01 .. KSA-L3-T3-15
 * Each template preserves authentic Kangaroo KSA Arabic wording with >= 5 numeric variants
 * PLUS >= 5 parallel-idea variants (>= 10 genuinely distinct verified questions per template).
 */

import type { TemplateGeneratorModule } from "../../../types";
import {
  buildFiveChoiceOptions,
  buildFiveNumericOptions,
  makeKangarooTemplate,
} from "../../upper-factory";
import { AR_NOUNS, arCount } from "../../../arabic-grammar";

function comb(n: number, k: number): number {
  if (k < 0 || k > n) return 0;
  const r = Math.min(k, n - k);
  let res = 1;
  for (let i = 1; i <= r; i++) {
    res = (res * (n - r + i)) / i;
  }
  return Math.round(res);
}

function countDigitUpTo(limit: number, digit: number): number {
  let total = 0;
  for (let n = 1; n <= limit; n++) {
    const s = String(n);
    for (let i = 0; i < s.length; i++) {
      if (Number(s[i]) === digit) total++;
    }
  }
  return total;
}

const MATCHSTICK_COST: readonly number[] = [6, 2, 5, 5, 4, 5, 6, 3, 7, 6];

function largestMatchstickNumber(sticks: number): number {
  if (sticks % 2 === 0) {
    return Number("1".repeat(sticks / 2));
  }
  return Number("7" + "1".repeat((sticks - 3) / 2));
}

function minPackagesCount(total: number, sizes: readonly [number, number, number]): number {
  const [s1, s2, s3] = sizes;
  let best = Number.MAX_SAFE_INTEGER;
  for (let c3 = Math.floor(total / s3); c3 >= 0; c3--) {
    const rem3 = total - c3 * s3;
    for (let c2 = Math.floor(rem3 / s2); c2 >= 0; c2--) {
      const rem2 = rem3 - c2 * s2;
      if (rem2 % s1 === 0) {
        const cnt = c3 + c2 + rem2 / s1;
        if (cnt < best) best = cnt;
      }
    }
  }
  return best;
}

// Source: Kangaroo KSA 2024 Benjamin Q2
const KSA_L3_T3_01 = makeKangarooTemplate({
  templateId: "KSA-L3-T3-01",
  axis: "PTH",
  points: 3,
  build(rng) {
    const mode = rng.pick(["official", "parallel"] as const);
    if (mode === "official") {
      const cfg = rng.pick([
        { period: 4, pos: 4, target: 20, dists: [10, 15, 22, 23] },
        { period: 4, pos: 4, target: 24, dists: [14, 18, 25, 27] },
        { period: 5, pos: 5, target: 25, dists: [12, 18, 24, 28] },
        { period: 4, pos: 3, target: 19, dists: [12, 16, 21, 24] },
        { period: 5, pos: 3, target: 23, dists: [15, 20, 22, 26] },
        { period: 6, pos: 4, target: 28, dists: [18, 24, 26, 31] },
      ]);
      const rem = cfg.pos % cfg.period;
      const { options, correctOptionId } = buildFiveNumericOptions({
        rng,
        correct: cfg.target,
        pedagogicalDistractors: cfg.dists,
        minAllowed: 8,
        maxAllowed: 45,
        formatAr: (n) => `المربع رقم ${n}`,
        formatEn: (n) => `Square ${n}`,
      });
      return {
        scenarioId: "official_hop",
        promptAr: `تظهر في لعبة القفز خطوات متتالية مرقّمة بدءاً من 1، ويتكرر النمط نفسه كل ${arCount(cfg.period, AR_NOUNS.step, "acc")}. إذا كانت مريم تقف بقدمها اليمنى فقط على المربع رقم ${cfg.pos}، فأيّ المربعات التالية ستقف عليه بقدمها اليمنى فقط؟`,
        promptEn: `In a hopping game numbered from 1, the pattern repeats every ${cfg.period} steps. Maryam lands only on her right foot on square ${cfg.pos}. On which of the following squares will she land only on her right foot?`,
        visual: {
          component: "CoinTrack",
          rendererVersion: "1.0.0",
          ariaLabelAr: `مسار مرقم للعبة القفز بنمط يتكرر كل ${cfg.period} مربعات`,
          preserveLtrCoordinates: true,
          data: {
            maxNum: Math.min(12, cfg.period * 2),
            markers: [
              { pos: cfg.pos, label: "R" },
              { pos: cfg.pos + cfg.period, label: "R" },
            ],
            ruleLineAr: `يتكرر النمط كل ${cfg.period} مربعات (القدم اليمنى عند المربع ${cfg.pos})`,
            ruleLineEn: `Pattern repeats every ${cfg.period} squares (Right foot at #${cfg.pos})`,
          },
        },
        options,
        correctOptionId,
        parameters: { mode, period: cfg.period, rem, candidates: options.map((o) => Number(o.canonicalValue)) },
        summaryAr: `المربعات التي تقف عليها مريم بقدمها اليمنى فقط تترك الباقي ${rem} عند القسمة على ${cfg.period}، والخيار الوحيد الذي يحقق ذلك هو ${cfg.target}.`,
        summaryEn: `Valid squares leave remainder ${rem} when divided by ${cfg.period}. Only ${cfg.target} matches.`,
        stepsAr: [
          `النمط يتكرر كل ${cfg.period} مربعات، ويظهر عند المربع ${cfg.pos} ثم ${cfg.pos + cfg.period} ثم ${cfg.pos + 2 * cfg.period}...`,
          `بفحص الخيارات نجد أن العدد الوحيد الذي باقي قسمته على ${cfg.period} يساوي ${rem} هو ${cfg.target}.`,
        ],
        stepsEn: [
          `The positions form an arithmetic sequence starting at ${cfg.pos} with step ${cfg.period}.`,
          `Checking the choices modulo ${cfg.period}, only ${cfg.target} gives remainder ${rem}.`,
        ],
        hintsAr: [
          `النمط يتكرر كل ${cfg.period} خطوات.`,
          `أضف ${cfg.period} مراراً إلى العدد ${cfg.pos}.`,
          `تحقق أي خيار ينتج عند تكرار إضافة ${cfg.period}.`,
        ],
        hintsEn: [
          `The pattern repeats every ${cfg.period} squares.`,
          `Keep adding ${cfg.period} starting from ${cfg.pos}.`,
          `Find which choice lies in that sequence.`,
        ],
      };
    }

    const cfg = rng.pick([
      { period: 4, pos: 2, limit: 35 },
      { period: 5, pos: 4, limit: 42 },
      { period: 6, pos: 5, limit: 50 },
      { period: 7, pos: 3, limit: 48 },
      { period: 4, pos: 3, limit: 38 },
      { period: 5, pos: 2, limit: 46 },
    ]);
    const k = Math.floor((cfg.limit - cfg.pos) / cfg.period);
    const ans = cfg.pos + k * cfg.period;
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [ans - 1, ans + 1, ans - cfg.period, ans + cfg.period, cfg.limit],
      minAllowed: 10,
      maxAllowed: 60,
    });
    return {
      scenarioId: "parallel_max_tile",
      promptAr: `رُقّمت بلاطات ممرٍّ من 1 إلى ${cfg.limit} بالترتيب، وتُلوَّن بلاطة واحدة باللون الذهبي كل ${arCount(cfg.period, AR_NOUNS.tile, "acc")} بدءاً من البلاطة رقم ${cfg.pos}. ما رقم آخر بلاطة ذهبية في هذا الممر؟`,
      promptEn: `Tiles in a corridor are numbered 1 to ${cfg.limit}. One tile is painted gold every ${cfg.period} tiles starting at tile ${cfg.pos}. What is the number of the last gold tile?`,
      visual: {
        component: "CoinTrack",
        rendererVersion: "1.0.0",
        ariaLabelAr: `بلاطات مرقمة مع علامة ذهبية تتكرر كل ${cfg.period} بلاطات`,
        preserveLtrCoordinates: true,
        data: {
          maxNum: Math.min(14, cfg.period * 2 + 1),
          markers: [
            { pos: cfg.pos, label: "★" },
            { pos: cfg.pos + cfg.period, label: "★" },
          ],
          ruleLineAr: `البلاطات الذهبية: ${cfg.pos}، ${cfg.pos + cfg.period}، ${cfg.pos + 2 * cfg.period}... حتى ${cfg.limit}`,
          ruleLineEn: `Gold tiles: ${cfg.pos}, ${cfg.pos + cfg.period}, ${cfg.pos + 2 * cfg.period}... up to ${cfg.limit}`,
        },
      },
      options,
      correctOptionId,
      parameters: { mode, period: cfg.period, pos: cfg.pos, limit: cfg.limit },
      summaryAr: `أكبر عدد لا يتجاوز ${cfg.limit} على الصورة ${cfg.pos} + ${cfg.period} × ك هو ${ans}.`,
      summaryEn: `The largest number ≤ ${cfg.limit} of the form ${cfg.pos} + ${cfg.period}k is ${ans}.`,
      stepsAr: [
        `نطرح البداية: ${cfg.limit} − ${cfg.pos} = ${cfg.limit - cfg.pos}.`,
        `عدد القفزات الكاملة: ⌊${cfg.limit - cfg.pos} ÷ ${cfg.period}⌋ = ${k}.`,
        `رقم آخر بلاطة ذهبية = ${cfg.pos} + ${k} × ${cfg.period} = ${ans}.`,
      ],
      stepsEn: [
        `Subtract the starting tile: ${cfg.limit} - ${cfg.pos} = ${cfg.limit - cfg.pos}.`,
        `Full steps of ${cfg.period}: floor(${cfg.limit - cfg.pos} / ${cfg.period}) = ${k}.`,
        `Last gold tile = ${cfg.pos} + ${k} × ${cfg.period} = ${ans}.`,
      ],
      hintsAr: [
        `أرقام البلاطات الذهبية تزيد بمقدار ${cfg.period} في كل مرة.`,
        `اقسم (${cfg.limit} − ${cfg.pos}) على ${cfg.period} وخذ الجزء الصحيح.`,
        `اضرب الناتج في ${cfg.period} ثم أضف ${cfg.pos}.`,
      ],
      hintsEn: [
        `Gold tile numbers increase by ${cfg.period} each time.`,
        `Divide (${cfg.limit} - ${cfg.pos}) by ${cfg.period} and round down.`,
        `Multiply by ${cfg.period} and add ${cfg.pos}.`,
      ],
    };
  },
  solve(p) {
    if (p.mode === "official") {
      const period = Number(p.period);
      const rem = Number(p.rem);
      const cands = p.candidates as number[];
      const match = cands.find((c) => c % period === rem);
      return String(match ?? -1);
    }
    const period = Number(p.period);
    const pos = Number(p.pos);
    const limit = Number(p.limit);
    return String(pos + Math.floor((limit - pos) / period) * period);
  },
});

// Source: Kangaroo KSA 2024 Benjamin Q6
const KSA_L3_T3_02 = makeKangarooTemplate({
  templateId: "KSA-L3-T3-02",
  axis: "MEA",
  points: 3,
  build(rng) {
    const mode = rng.pick(["official", "parallel"] as const);
    if (mode === "official") {
      const cfg = rng.pick([
        { a: 3, b: 2, c: 1 },
        { a: 5, b: 3, c: 2 },
        { a: 6, b: 4, c: 2 },
        { a: 7, b: 4, c: 3 },
        { a: 8, b: 5, c: 2 },
        { a: 9, b: 6, c: 4 },
      ]);
      const sum = cfg.a + cfg.b + cfg.c;
      const minSide = Math.min(cfg.a, cfg.b, cfg.c);
      const ans = sum + minSide;
      const { options, correctOptionId } = buildFiveNumericOptions({
        rng,
        correct: ans,
        pedagogicalDistractors: [sum, sum + cfg.b, sum + cfg.a, ans + 1, ans - 1],
        minAllowed: 4,
        maxAllowed: 40,
        formatAr: (n) => `${n} سم`,
        formatEn: (n) => `${n} cm`,
      });
      return {
        scenarioId: "official_y_draw",
        promptAr: `تريد منى أن ترسم شكلاً على هيئة الحرف Y مكوّناً من ثلاث قطع مستقيمة تلتقي في نقطة واحدة، أطوالها ${cfg.a} سم، و${cfg.b} سم، و${cfg.c} سم، دون أن ترفع قلمها عن الورقة. ما أقصر طول كلي للخطوط التي سترسمها؟`,
        promptEn: `Mona wants to draw a Y-shaped figure made of three segments meeting at one point with lengths ${cfg.a} cm, ${cfg.b} cm, and ${cfg.c} cm without lifting her pencil. What is the shortest total length she could draw?`,
        visual: {
          component: "MathCard",
          rendererVersion: "1.0.0",
          ariaLabelAr: `ثلاث قطع مستقيمة تلتقي في نقطة واحدة بأطوال ${cfg.a} و${cfg.b} و${cfg.c} سم`,
          preserveLtrCoordinates: true,
          data: {
            badgeAr: "الرسم دون رفع القلم",
            badgeEn: "Continuous Pencil Path",
            lines: [`3 Branches from Center`, `Lengths: ${cfg.a} cm, ${cfg.b} cm, ${cfg.c} cm`, `Min total path = ?`],
          },
        },
        options,
        correctOptionId,
        parameters: { mode, a: cfg.a, b: cfg.b, c: cfg.c },
        summaryAr: `للرسم دون رفع القلم يجب إعادة المرور على قطعة واحدة، ونختار أقصرها (${minSide} سم)، فيكون الطول ${cfg.a} + ${cfg.b} + ${cfg.c} + ${minSide} = ${ans} سم.`,
        summaryEn: `To avoid lifting the pencil, one branch must be retraced. Choosing the shortest (${minSide} cm) gives ${ans} cm.`,
        stepsAr: [
          `مجموع أطوال القطع الثلاث = ${cfg.a} + ${cfg.b} + ${cfg.c} = ${sum} سم.`,
          `للانتقال بين ثلاث نهايات دون رفع القلم، يجب المرور مرتين على إحدى القطع.`,
          `نختار أقصر قطعة (${minSide} سم) ليصبح أقصر طول = ${sum} + ${minSide} = ${ans} سم.`,
        ],
        stepsEn: [
          `Sum of all three branches = ${cfg.a} + ${cfg.b} + ${cfg.c} = ${sum} cm.`,
          `A continuous path visiting 3 endpoints must retrace at least one branch.`,
          `Retracing the shortest branch (${minSide} cm) gives ${sum} + ${minSide} = ${ans} cm.`,
        ],
        hintsAr: [
          `للشكل ثلاث نهايات طرفية، وقلمك له بداية واحدة ونهاية واحدة.`,
          `لذلك لا بدّ من تكرار المرور على فرع واحد ذهاباً وإياباً.`,
          `كرّر الفرع الأقصر فقط واجمعه مع مجموع الفروع الثلاثة.`,
        ],
        hintsEn: [
          `There are 3 endpoints, but a single stroke only has 1 start and 1 end.`,
          `You must retrace one branch back to the junction.`,
          `Retrace the shortest branch and add it to the total.`,
        ],
      };
    }

    const cfg = rng.pick([
      { a: 6, b: 5, c: 3, d: 2 },
      { a: 7, b: 4, c: 3, d: 1 },
      { a: 8, b: 5, c: 4, d: 2 },
      { a: 9, b: 6, c: 3, d: 2 },
      { a: 10, b: 7, c: 4, d: 1 },
      { a: 8, b: 6, c: 5, d: 3 },
    ]);
    const sorted = [cfg.a, cfg.b, cfg.c, cfg.d].sort((x, y) => x - y);
    const sum = cfg.a + cfg.b + cfg.c + cfg.d;
    const ans = sum + sorted[0] + sorted[1];
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [sum, sum + sorted[0], sum + sorted[0] + sorted[2], ans + 2, ans - 1],
      minAllowed: 10,
      maxAllowed: 50,
      formatAr: (n) => `${n} سم`,
      formatEn: (n) => `${n} cm`,
    });
    return {
      scenarioId: "parallel_four_branch",
      promptAr: `يريد طارق رسم علامة (+) مكوّنة من أربع قطع تلتقي في المركز، أطوالها ${cfg.a} سم و${cfg.b} سم و${cfg.c} سم و${cfg.d} سم، دون أن يرفع قلمه عن الورقة. ما أقصر مسافة كلية يرسمها قلمه؟`,
      promptEn: `Tarek wants to draw a 4-branch star meeting at one center with branch lengths ${cfg.a}, ${cfg.b}, ${cfg.c}, and ${cfg.d} cm without lifting his pencil. What is the shortest total length he can draw?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `أربع قطع تلتقي في نقطة مركزية بأطوال ${cfg.a} و${cfg.b} و${cfg.c} و${cfg.d} سم`,
        preserveLtrCoordinates: true,
        data: {
          badgeAr: "مسار مستمر لأربعة فروع",
          badgeEn: "4-Branch Continuous Path",
          lines: [`4 Branches from Center`, `${cfg.a} cm, ${cfg.b} cm, ${cfg.c} cm, ${cfg.d} cm`, `Shortest stroke = ?`],
        },
      },
      options,
      correctOptionId,
      parameters: { mode, a: cfg.a, b: cfg.b, c: cfg.c, d: cfg.d },
      summaryAr: `لزيارة 4 أطراف في مسار واحد، يجب تكرار أقصر فرعين (${sorted[0]} سم و${sorted[1]} سم)، فيكون المجموع ${sum} + ${sorted[0]} + ${sorted[1]} = ${ans} سم.`,
      summaryEn: `With 4 endpoints, two branches must be retraced. Choosing the two shortest (${sorted[0]} and ${sorted[1]}) gives ${ans} cm.`,
      stepsAr: [
        `مجموع أطوال الفروع الأربعة = ${sum} سم.`,
        `لأن المسار يبدأ من طرف وينتهي عند طرف آخر، يتبقى طرفان يجب الذهاب إليهما والعودة منهما.`,
        `نختار أقصر فرعين (${sorted[0]} و${sorted[1]}) ليصبح أقصر طول = ${sum} + ${sorted[0]} + ${sorted[1]} = ${ans} سم.`,
      ],
      stepsEn: [
        `Total length of 4 branches = ${sum} cm.`,
        `Start at one tip and finish at another, so 2 branches must be retraced.`,
        `Add the two shortest branches: ${sum} + ${sorted[0]} + ${sorted[1]} = ${ans} cm.`,
      ],
      hintsAr: [
        `ابدأ من طرف فرع طويل وانهِ الرسم عند طرف فرع طويل آخر.`,
        `الفرعان الآخران ستمرّ عليهما مرتين.`,
        `أضف مجموع أقصر فرعين إلى مجموع الفروع الأربعة.`,
      ],
      hintsEn: [
        `Start and end at the two longest tips.`,
        `The other two branches must be drawn twice.`,
        `Add the two shortest lengths to the total sum.`,
      ],
    };
  },
  solve(p) {
    if (p.mode === "official") {
      const a = Number(p.a);
      const b = Number(p.b);
      const c = Number(p.c);
      return String(a + b + c + Math.min(a, b, c));
    }
    const arr = [Number(p.a), Number(p.b), Number(p.c), Number(p.d)].sort((x, y) => x - y);
    return String(arr[0] + arr[1] + arr[2] + arr[3] + arr[0] + arr[1]);
  },
});

// Source: Kangaroo KSA 2024 Benjamin Q7
const KSA_L3_T3_03 = makeKangarooTemplate({
  templateId: "KSA-L3-T3-03",
  axis: "TIM",
  points: 3,
  build(rng) {
    const mode = rng.pick(["official", "parallel"] as const);
    const letters = ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J"];
    if (mode === "official") {
      const cfg = rng.pick([
        { n: 7, givenIdx: 2, givenNum: 2, askIdx: 5 }, // C at 2, ask F => 5 (official 2024 Q7!)
        { n: 7, givenIdx: 1, givenNum: 4, askIdx: 6 }, // B at 4, ask G => 2
        { n: 8, givenIdx: 2, givenNum: 5, askIdx: 6 }, // C at 5, ask G => 1
        { n: 8, givenIdx: 0, givenNum: 6, askIdx: 4 }, // A at 6, ask E => 2
        { n: 9, givenIdx: 3, givenNum: 2, askIdx: 7 }, // D at 2, ask H => 6
        { n: 10, givenIdx: 2, givenNum: 7, askIdx: 8 }, // C at 7, ask I => 3
      ]);
      const diff = (cfg.askIdx - cfg.givenIdx + cfg.n) % cfg.n;
      const ans = ((cfg.givenNum - 1 + diff) % cfg.n) + 1;
      const gLetter = letters[cfg.givenIdx];
      const aLetter = letters[cfg.askIdx];
      const { options, correctOptionId } = buildFiveNumericOptions({
        rng,
        correct: ans,
        pedagogicalDistractors: [
          ((ans) % cfg.n) + 1,
          ((ans - 2 + cfg.n) % cfg.n) + 1,
          cfg.givenNum,
          ((cfg.givenNum - 1 - diff + cfg.n) % cfg.n) + 1,
        ],
        minAllowed: 1,
        maxAllowed: cfg.n,
      });
      return {
        scenarioId: "official_wheels",
        promptAr: `على عجلة كبيرة الأرقام من 1 إلى ${cfg.n} بالترتيب مع عقارب الساعة، وعلى عجلة صغيرة الأحرف من A إلى ${letters[cfg.n - 1]} بالترتيب نفسه. تدور العجلتان في اتجاهين متعاكسين حتى أصبح الحرف ${gLetter} أمام الرقم ${cfg.givenNum}. ما الرقم الذي سيكون أمام الحرف ${aLetter} عند تلك اللحظة؟`,
        promptEn: `A large wheel has numbers 1 to ${cfg.n} clockwise and a small wheel has letters A to ${letters[cfg.n - 1]} clockwise. They spin in opposite directions until letter ${gLetter} faces number ${cfg.givenNum}. Which number faces letter ${aLetter} at that moment?`,
        visual: {
          component: "CirclePass",
          rendererVersion: "1.0.0",
          ariaLabelAr: `عجلة دائرية مقسمة إلى ${cfg.n} مواضع مرقمة`,
          preserveLtrCoordinates: true,
          data: {
            count: cfg.n,
            step: diff,
            startPlayer: cfg.givenNum,
            captionAr: `الحرف ${gLetter} أمام الرقم ${cfg.givenNum} — المطلوب أمام ${aLetter}`,
            captionEn: `Letter ${gLetter} faces ${cfg.givenNum} — find number facing ${aLetter}`,
          },
        },
        options,
        correctOptionId,
        parameters: { mode, n: cfg.n, givenIdx: cfg.givenIdx, givenNum: cfg.givenNum, askIdx: cfg.askIdx },
        summaryAr: `ترتيب الحروف والأرقام مع عقارب الساعة لا يتغير؛ الحرف ${aLetter} يلي ${gLetter} بـ ${diff} خطوات، فيكون أمام الرقم ${ans}.`,
        summaryEn: `The clockwise order never changes. ${aLetter} is ${diff} steps after ${gLetter}, so it aligns with ${ans}.`,
        stepsAr: [
          `المسافة الدائرية من ${gLetter} إلى ${aLetter} مع عقارب الساعة هي ${diff} خطوات.`,
          `نتحرك ${diff} خطوات مع عقارب الساعة من الرقم ${cfg.givenNum} على دائرة من ${cfg.n} أرقام.`,
          `نصل إلى الرقم ${ans}.`,
        ],
        stepsEn: [
          `Clockwise distance from ${gLetter} to ${aLetter} is ${diff} steps.`,
          `Moving ${diff} steps clockwise from ${cfg.givenNum} on a ${cfg.n}-number wheel gives ${ans}.`,
        ],
        hintsAr: [
          `لا يتغير ترتيب الحروف أو الأرقام أثناء الدوران.`,
          `عدّ كم خطوة تفصل الحرف ${gLetter} عن الحرف ${aLetter}.`,
          `تقدّم العدد نفسه من الخطوات بدءاً من الرقم ${cfg.givenNum}.`,
        ],
        hintsEn: [
          `The order around each wheel stays fixed.`,
          `Count the steps from ${gLetter} to ${aLetter}.`,
          `Advance the same number of steps from ${cfg.givenNum}.`,
        ],
      };
    }

    const cfg = rng.pick([
      { n: 7, minutes: 2 },
      { n: 7, minutes: 3 },
      { n: 8, minutes: 3 },
      { n: 9, minutes: 4 },
      { n: 10, minutes: 3 },
      { n: 12, minutes: 5 },
    ]);
    // Initially A faces 1. Each minute, outer numbers move +1 clockwise, inner letters move -1 (counterclockwise).
    // Relative shift of A w.r.t numbers: A moves -2 steps per minute relative to the numbers wheel!
    // Wait: if outer wheel (1..n clockwise) turns +1 step clockwise, number n moves to top (where 1 was).
    // Inner wheel (A.. clockwise) turns 1 step counterclockwise, so B moves to top!
    // Thus after 1 min, B faces n => A faces n - 1! After m min, A faces (1 - 2m) mod n (1-indexed).
    const ans = ((((1 - 1 - 2 * cfg.minutes) % cfg.n) + cfg.n) % cfg.n) + 1;
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [
        ((((1 - 1 - cfg.minutes) % cfg.n) + cfg.n) % cfg.n) + 1,
        ((2 * cfg.minutes) % cfg.n) + 1,
        ((ans) % cfg.n) + 1,
        ((ans - 2 + cfg.n) % cfg.n) + 1,
      ],
      minAllowed: 1,
      maxAllowed: cfg.n,
    });
    return {
      scenarioId: "parallel_spin_time",
      promptAr: `على عجلة كبيرة الأرقام من 1 إلى ${cfg.n} مع عقارب الساعة، وعلى عجلة صغيرة الأحرف بدءاً من A مع عقارب الساعة، وفي البداية يقع الحرف A أمام الرقم 1. في كل دقيقة تدور العجلة الكبيرة خطوة واحدة مع عقارب الساعة وتدور العجلة الصغيرة خطوة واحدة عكس عقارب الساعة. أمام أيّ رقم سيقع الحرف A بعد ${arCount(cfg.minutes, { oneNom: "دقيقة واحدة", twoNom: "دقيقتان", twoAcc: "دقيقتين", few: "دقائق", manyAcc: "دقيقةً" }, "acc")}؟`,
      promptEn: `Numbers 1 to ${cfg.n} sit clockwise on an outer wheel and letters starting at A sit clockwise on an inner wheel, with A initially facing 1. Each minute, the outer wheel rotates 1 step clockwise and the inner wheel rotates 1 step counterclockwise. Which number faces A after ${cfg.minutes} minutes?`,
      visual: {
        component: "CirclePass",
        rendererVersion: "1.0.0",
        ariaLabelAr: `عجلتان متعاكستا الدوران ذات ${cfg.n} مواضع`,
        preserveLtrCoordinates: true,
        data: {
          count: cfg.n,
          step: 2,
          startPlayer: 1,
          captionAr: `بعد ${cfg.minutes} دقائق من الدوران المتعاكس (A بدأ أمام 1)`,
          captionEn: `After ${cfg.minutes} min of opposite turns (A started at 1)`,
        },
      },
      options,
      correctOptionId,
      parameters: { mode, n: cfg.n, minutes: cfg.minutes },
      summaryAr: `في كل دقيقة يتحرك الحرف A بمقدار خطوتين عكس ترتيب الأرقام؛ وبعد ${cfg.minutes} دقائق يتحرك ${2 * cfg.minutes} خطوات للخلف من 1 ليصل إلى الرقم ${ans}.`,
      summaryEn: `Each minute A shifts 2 steps backward relative to the numbers. After ${cfg.minutes} min, A shifts ${2 * cfg.minutes} back from 1 to ${ans}.`,
      stepsAr: [
        `دوران العجلتين في اتجاهين متعاكسين يغيّر موضع A أمام الأرقام بمقدار خطوتين للخلف كل دقيقة (1 ← ${cfg.n - 1}).`,
        `بعد ${cfg.minutes} دقائق يكون التراجع ${2 * cfg.minutes} خطوات على دائرة من ${cfg.n} أرقام.`,
        `الرقم المقابل للحرف A هو ${ans}.`,
      ],
      stepsEn: [
        `Opposite rotations shift A backward by 2 numbers each minute (1 → ${cfg.n - 1}).`,
        `After ${cfg.minutes} minutes, the shift is ${2 * cfg.minutes} steps backward mod ${cfg.n}.`,
        `A faces number ${ans}.`,
      ],
      hintsAr: [
        `تحقّق أولاً أين يصبح الحرف A بعد دقيقة واحدة (أمام ${cfg.n - 1}).`,
        `في كل دقيقة ينقص الرقم المقابل للحرف A بمقدار 2 دائرياً.`,
        `كرّر التراجع بمقدار 2 عدد ${cfg.minutes} مرات.`,
      ],
      hintsEn: [
        `First find which number A faces after 1 minute (${cfg.n - 1}).`,
        `Each minute the number facing A decreases by 2 cyclically.`,
        `Repeat decreasing by 2 for ${cfg.minutes} minutes.`,
      ],
    };
  },
  solve(p) {
    const n = Number(p.n);
    if (p.mode === "official") {
      const diff = (Number(p.askIdx) - Number(p.givenIdx) + n) % n;
      return String(((Number(p.givenNum) - 1 + diff) % n) + 1);
    }
    const minutes = Number(p.minutes);
    return String(((((0 - 2 * minutes) % n) + n) % n) + 1);
  },
});

// Source: Kangaroo KSA 2024 Benjamin Q9
const KSA_L3_T3_04 = makeKangarooTemplate({
  templateId: "KSA-L3-T3-04",
  axis: "LOG",
  points: 3,
  build(rng) {
    const mode = rng.pick(["official", "parallel"] as const);
    if (mode === "official") {
      // Weights: [500, 200, 200, 100, 50, 20, 20, 5]
      const cfg = rng.pick([
        { pkg: 445, ans: 3, detailAr: "500 في كفة، و(50 + 5) مع الصندوق في الكفة الأخرى" },
        { pkg: 480, ans: 2, detailAr: "500 في كفة، و20 مع الصندوق في الكفة الأخرى" },
        { pkg: 475, ans: 3, detailAr: "500 في كفة، و(20 + 5) مع الصندوق في الكفة الأخرى" },
        { pkg: 395, ans: 3, detailAr: "(200 + 200) في كفة، و5 مع الصندوق في الكفة الأخرى" },
        { pkg: 295, ans: 3, detailAr: "(200 + 100) في كفة، و5 مع الصندوق في الكفة الأخرى" },
        { pkg: 430, ans: 3, detailAr: "500 في كفة، و(50 + 20) مع الصندوق في الكفة الأخرى" },
      ]);
      const { options, correctOptionId } = buildFiveNumericOptions({
        rng,
        correct: cfg.ans,
        pedagogicalDistractors: [cfg.ans - 1, cfg.ans + 1, cfg.ans + 2, cfg.ans + 3],
        minAllowed: 1,
        maxAllowed: 7,
      });
      return {
        scenarioId: "official_scale_weights",
        promptAr: `لدى بدر صندوق كتلته ${cfg.pkg} جراماً، ولديه الأوزان الثمانية التالية بالجرام: (500، 200، 200، 100، 50، 20، 20، 5). وضع الصندوق على إحدى كفّتَي الميزان. ما أقل عدد من الأوزان يمكن استخدامه لجعل الكفّتين متوازنتين؟`,
        promptEn: `Badr has a ${cfg.pkg} g package and eight weights (in g): 500, 200, 200, 100, 50, 20, 20, 5. He puts the package on one pan of a balance scale. What is the minimum number of weights needed to balance the scale?`,
        visual: {
          component: "BalancePairs",
          rendererVersion: "1.0.0",
          ariaLabelAr: `ميزان ذو كفتين عليه صندوق كتلته ${cfg.pkg} جراماً وأوزان متاحة`,
          preserveLtrCoordinates: true,
          data: {
            scales: [
              { items: ["rect"], weightLabel: `${cfg.pkg} g` },
              { items: ["circ", "tri"], weightLabel: "? weights" },
            ],
            captionAr: "الأوزان المتاحة: 500، 200، 200، 100، 50، 20، 20، 5",
            captionEn: "Available weights: 500, 200, 200, 100, 50, 20, 20, 5",
          },
        },
        options,
        correctOptionId,
        parameters: { mode, pkg: cfg.pkg, weights: [500, 200, 200, 100, 50, 20, 20, 5] },
        summaryAr: `بوضع بعض الأوزان في كفّة الصندوق نفسها يمكن الموازنة بأقل عدد وهو ${cfg.ans} أوزان: ${cfg.detailAr}.`,
        summaryEn: `By placing weights on both pans, the minimum number needed is ${cfg.ans}.`,
        stepsAr: [
          `تذكّر أنه يجوز وضع أوزان في الكفّة المقابلة وكذلك مع الصندوق لعملية الطرح.`,
          `أقرب تركيب بأقل عدد أوزان هو: ${cfg.detailAr}.`,
          `إذن أقل عدد ممكن من الأوزان هو ${cfg.ans}.`,
        ],
        stepsEn: [
          `Weights may be placed on either pan (subtraction is allowed).`,
          `Minimal balanced arrangement uses ${cfg.ans} weights.`,
        ],
        hintsAr: [
          `ليس شرطاً وضع جميع الأوزان في الكفّة المقابلة للصندوق.`,
          `جرّب وضع وزن كبير مثل 500 في كفّة، والفرق مع الصندوق.`,
          `عدّ إجمالي الأوزان الموضوعة على الكفّتين معاً.`,
        ],
        hintsEn: [
          `You can place weights on the same pan as the package too!`,
          `Try using 500 g on the other pan and adding the difference to the package pan.`,
          `Count the total number of weights used across both pans.`,
        ],
      };
    }

    const cfg = rng.pick([
      { price: 45, bills: [50, 20, 10, 5, 1] },  // 50 - 5 => 2
      { price: 39, bills: [50, 20, 10, 5, 1] },  // 20+20? Wait each bill once -> 50 - 10 - 1 => 3
      { price: 44, bills: [50, 20, 10, 5, 1] },  // 50 - 5 - 1 => 3
      { price: 29, bills: [50, 20, 10, 5, 1] },  // 20 + 10 - 1 => 3
      { price: 40, bills: [50, 20, 10, 5, 1] },  // 50 - 10 => 2
      { price: 19, bills: [50, 20, 10, 5, 1] },  // 20 - 1 => 2
    ]);
    // Compute exact min number of distinct bills from cfg.bills with sign in {-1, 0, +1} summing to price
    const solveMinBills = (target: number, bills: number[]): number => {
      let best = bills.length + 1;
      const totalMasks = Math.pow(3, bills.length);
      for (let m = 0; m < totalMasks; m++) {
        let tmp = m;
        let sum = 0;
        let used = 0;
        for (let i = 0; i < bills.length; i++) {
          const d = tmp % 3;
          tmp = Math.floor(tmp / 3);
          if (d === 1) {
            sum += bills[i];
            used++;
          } else if (d === 2) {
            sum -= bills[i];
            used++;
          }
        }
        if (sum === target && used < best) best = used;
      }
      return best;
    };
    const ans = solveMinBills(cfg.price, cfg.bills);
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [1, 2, 3, 4, 5],
      minAllowed: 1,
      maxAllowed: 6,
    });
    return {
      scenarioId: "parallel_dinar_exchange",
      promptAr: `اشترت ليلى كتاباً ثمنه ${arCount(cfg.price, AR_NOUNS.dinar, "nom")}. إذا كانت الفئات النقدية المتاحة (قطعة واحدة من كل فئة لدى ليلى أو البائع) هي: 50، 20، 10، 5، 1 دينار، فما أقل عدد من القطع والأوراق النقدية التي تُتبادل بينهما لإتمام الدفع (شاملاً الباقي)؟`,
      promptEn: `Laila buys a book costing ${cfg.price} Dinars. Using at most one of each denomination (50, 20, 10, 5, 1 Dinar) between payment and change, what is the minimum total number of notes/coins exchanged?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `فئات الدنانير المتاحة لدفع ${cfg.price} ديناراً`,
        preserveLtrCoordinates: true,
        data: {
          badgeAr: "أقل عدد أوراق نقدية مع الباقي",
          badgeEn: "Minimum Notes Exchanged",
          lines: [`Price = ${cfg.price} Dinars`, `Notes: 50, 20, 10, 5, 1`, `Payment − Change = ${cfg.price}`],
        },
      },
      options,
      correctOptionId,
      parameters: { mode, pkg: cfg.price, weights: cfg.bills },
      summaryAr: `أقل عدد من الأوراق النقدية المتبادلة لتحقيق الفرق ${cfg.price} هو ${ans}.`,
      summaryEn: `The minimum number of notes exchanged to achieve a net transfer of ${cfg.price} Dinars is ${ans}.`,
      stepsAr: [
        `نبحث عن أقل مجموعة من الأعداد {50، 20، 10، 5، 1} بإشارات (+) أو (−) مجموعها ${cfg.price}.`,
        `بالتحقق نجد أن أقل عدد ممكن هو ${ans}.`,
      ],
      stepsEn: [
        `Find the smallest subset of {50, 20, 10, 5, 1} with ± signs summing to ${cfg.price}.`,
        `The minimum count is ${ans}.`,
      ],
      hintsAr: [
        `يمكن لليلى دفع ورقة أكبر واستلام الباقي من البائع.`,
        `قارن بين الدفع المباشر بالجمع وبين الدفع بالفرق (الطرح).`,
        `عدّ أوراق الدفع وأوراق الباقي معاً.`,
      ],
      hintsEn: [
        `Laila can overpay with a larger note and receive change.`,
        `Compare direct addition vs paying more and getting change.`,
        `Count both paid notes and change notes together.`,
      ],
    };
  },
  solve(p) {
    const target = Number(p.pkg);
    const weights = p.weights as number[];
    let best = weights.length + 1;
    const totalMasks = Math.pow(3, weights.length);
    for (let m = 0; m < totalMasks; m++) {
      let tmp = m;
      let sum = 0;
      let used = 0;
      for (let i = 0; i < weights.length; i++) {
        const d = tmp % 3;
        tmp = Math.floor(tmp / 3);
        if (d === 1) {
          sum += weights[i];
          used++;
        } else if (d === 2) {
          sum -= weights[i];
          used++;
        }
      }
      if (sum === target && used < best) best = used;
    }
    return String(best);
  },
});

// Source: Kangaroo KSA 2024 Benjamin Q10
const KSA_L3_T3_05 = makeKangarooTemplate({
  templateId: "KSA-L3-T3-05",
  axis: "NUM",
  points: 3,
  build(rng) {
    const mode = rng.pick(["official", "parallel"] as const);
    if (mode === "official") {
      const cfg = rng.pick([
        { d1: 2, c1: 14, d2: 5, c2: 3 }, // official 2024 Q10 => 34
        { d1: 2, c1: 14, d2: 6, c2: 3 }, // max 35
        { d1: 3, c1: 14, d2: 7, c2: 4 }, // max 46
        { d1: 1, c1: 14, d2: 4, c2: 3 }, // max 33
        { d1: 2, c1: 15, d2: 8, c2: 4 }, // max 47
        { d1: 3, c1: 13, d2: 6, c2: 3 }, // max 35
      ]);
      let maxRooms = 0;
      for (let n = 1; n <= 99; n++) {
        if (countDigitUpTo(n, cfg.d1) === cfg.c1 && countDigitUpTo(n, cfg.d2) === cfg.c2) {
          maxRooms = n;
        }
      }
      const { options, correctOptionId } = buildFiveNumericOptions({
        rng,
        correct: maxRooms,
        pedagogicalDistractors: [maxRooms + 1, maxRooms - 2, maxRooms - 5, maxRooms + 5, maxRooms - 1],
        minAllowed: 15,
        maxAllowed: 70,
      });
      return {
        scenarioId: "official_hotel_digits",
        promptAr: `رُقّمت جميع غرف فندق ترتيباً تصاعدياً بدءاً من الرقم 1 دون حذف أيّ رقم. عدّ بسام الأرقام المكتوبة على أبواب الغرف فوجد أن الرقم ${cfg.d1} تكرر ${cfg.c1} مرة، والرقم ${cfg.d2} تكرر ${cfg.c2} مرات. ما أكبر عدد ممكن من الغرف في هذا الفندق؟`,
        promptEn: `Hotel rooms are numbered in ascending order starting from 1 with no number omitted. Bassam counted the digits and found digit ${cfg.d1} appears ${cfg.c1} times and digit ${cfg.d2} appears ${cfg.c2} times. What is the largest possible number of rooms in the hotel?`,
        visual: {
          component: "NumberTiles",
          rendererVersion: "1.0.0",
          ariaLabelAr: `تكرار الرقمين ${cfg.d1} و${cfg.d2} على أبواب غرف الفندق`,
          preserveLtrCoordinates: true,
          data: {
            tiles: [
              { text: `الرقم ${cfg.d1} ← ${cfg.c1}×`, tone: "purple" },
              { text: `الرقم ${cfg.d2} ← ${cfg.c2}×`, tone: "amber" },
              { text: `1 .. ?`, tone: "emerald" },
            ],
            captionAr: "أكبر عدد ممكن من الغرف المرقمة من 1",
            captionEn: "Largest possible number of rooms from 1",
          },
        },
        options,
        correctOptionId,
        parameters: { mode, d1: cfg.d1, c1: cfg.c1, d2: cfg.d2, c2: cfg.c2 },
        summaryAr: `نتوقف مباشرةً قبل أول غرفة تضيف تكراراً جديداً للرقم ${cfg.d1} أو ${cfg.d2}، فيكون أكبر عدد ممكن للغرف هو ${maxRooms}.`,
        summaryEn: `Stopping right before the next room containing digit ${cfg.d1} or ${cfg.d2} gives at most ${maxRooms} rooms.`,
        stepsAr: [
          `نحصي الأعداد التي تحتوي على الرقم ${cfg.d1} حتى يبلغ تكراره ${cfg.c1} مرة.`,
          `نحصي الأعداد التي تحتوي على الرقم ${cfg.d2} حتى يبلغ تكراره ${cfg.c2} مرات.`,
          `لبلوغ أكبر عدد من الغرف، نتوقف مباشرة قبل الغرفة ${maxRooms + 1}، فيكون الجواب ${maxRooms}.`,
        ],
        stepsEn: [
          `Find the range of room counts where digit ${cfg.d1} occurs ${cfg.c1} times.`,
          `Intersect with the range where digit ${cfg.d2} occurs ${cfg.c2} times.`,
          `The maximum value in both ranges is ${maxRooms}.`,
        ],
        hintsAr: [
          `تذكّر أن العدد المكرّر مثل ${cfg.d1}${cfg.d1} يحتوي على الرقم ${cfg.d1} مرتين!`,
          `ابحث عن أول رقم غرفة بعد التكرار المطلوب للرقم ${cfg.d2}.`,
          `أكبر عدد للغرف هو الرقم الذي يسبق تلك الغرفة بواحد.`,
        ],
        hintsEn: [
          `Remember numbers like ${cfg.d1}${cfg.d1} contain digit ${cfg.d1} twice!`,
          `Find the first room that would exceed ${cfg.c2} occurrences of ${cfg.d2}.`,
          `Subtract 1 from the first forbidden room number.`,
        ],
      };
    }

    const cfg = rng.pick([
      { d: 4, c: 5 },  // 4,14,24,34,40 -> smallest 40, largest 40? wait 40 has 4, 41 has 4! Let's pick c where range > 1:
      { d: 3, c: 4 },  // 3,13,23,30 -> min 30
      { d: 5, c: 4 },  // 5,15,25,35 -> min 35, max 44
      { d: 6, c: 5 },  // 6,16,26,36,46 -> min 46, max 55
      { d: 7, c: 4 },  // 7,17,27,37 -> min 37, max 46
      { d: 8, c: 5 },  // 8,18,28,38,48 -> min 48, max 57
      { d: 9, c: 6 },  // 9,19,29,39,49,59 -> min 59, max 68
    ]);
    let minPages = 0;
    for (let n = 1; n <= 99; n++) {
      if (countDigitUpTo(n, cfg.d) === cfg.c) {
        minPages = n;
        break;
      }
    }
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: minPages,
      pedagogicalDistractors: [minPages + 9, minPages - 1, minPages + 1, minPages + 10, minPages - 10],
      minAllowed: 10,
      maxAllowed: 85,
    });
    return {
      scenarioId: "parallel_min_pages",
      promptAr: `رُقّمت صفحات دفتر من 1 تصاعدياً دون حذف أيّ صفحة. إذا ظهر الرقم ${cfg.d} بالضبط ${cfg.c} مرات على أرقام الصفحات، فما أقل عدد ممكن من الصفحات في هذا الدفتر؟`,
      promptEn: `Pages of a notebook are numbered from 1 upwards with no page skipped. If the digit ${cfg.d} appears exactly ${cfg.c} times, what is the smallest possible number of pages?`,
      visual: {
        component: "NumberTiles",
        rendererVersion: "1.0.0",
        ariaLabelAr: `تكرار الرقم ${cfg.d} على صفحات دفتر`,
        preserveLtrCoordinates: true,
        data: {
          tiles: [
            { text: `الرقم ${cfg.d}`, tone: "rose" },
            { text: `تكرر ${cfg.c} مرات`, tone: "purple" },
            { text: `أقل عدد صفحات = ?`, tone: "emerald" },
          ],
        },
      },
      options,
      correctOptionId,
      parameters: { mode, d: cfg.d, c: cfg.c },
      summaryAr: `أول صفحة يتحقق عندها ظهور الرقم ${cfg.d} عدد ${cfg.c} مرات هي الصفحة رقم ${minPages}.`,
      summaryEn: `The first page that reaches ${cfg.c} occurrences of digit ${cfg.d} is page ${minPages}.`,
      stepsAr: [
        `نسرد الصفحات التي تحوي الرقم ${cfg.d} بالترتيب حتى نصل إلى التكرار رقم ${cfg.c}.`,
        `أول صفحة تحقق ${cfg.c} مرات هي الصفحة رقم ${minPages}.`,
      ],
      stepsEn: [
        `List pages containing digit ${cfg.d} in order until count reaches ${cfg.c}.`,
        `The smallest possible page count is ${minPages}.`,
      ],
      hintsAr: [
        `أول ظهور للرقم ${cfg.d} هو في الصفحة ${cfg.d} ثم ${10 + cfg.d} وهكذا.`,
        `توقف فور وصول عدد مرات ظهور الرقم ${cfg.d} إلى ${cfg.c}.`,
        `ذلك الرقم نفسه هو أقل عدد ممكن من الصفحات.`,
      ],
      hintsEn: [
        `Digit ${cfg.d} appears at ${cfg.d}, ${10 + cfg.d}, ...`,
        `Stop as soon as the count hits ${cfg.c}.`,
        `That exact page number is the minimum.`,
      ],
    };
  },
  solve(p) {
    if (p.mode === "official") {
      const d1 = Number(p.d1);
      const c1 = Number(p.c1);
      const d2 = Number(p.d2);
      const c2 = Number(p.c2);
      let ans = 0;
      for (let n = 1; n <= 99; n++) {
        if (countDigitUpTo(n, d1) === c1 && countDigitUpTo(n, d2) === c2) ans = n;
      }
      return String(ans);
    }
    const d = Number(p.d);
    const c = Number(p.c);
    for (let n = 1; n <= 99; n++) {
      if (countDigitUpTo(n, d) === c) return String(n);
    }
    return "-1";
  },
});

// Source: Kangaroo KSA 2023 Benjamin Q1
const KSA_L3_T3_06 = makeKangarooTemplate({
  templateId: "KSA-L3-T3-06",
  axis: "PTH",
  points: 3,
  build(rng) {
    const mode = rng.pick(["official", "parallel"] as const);
    if (mode === "official") {
      const cfg = rng.pick([
        { cols: 8, top: 12 }, // official 2023 Q1: 12 -> 20,21 -> 29
        { cols: 7, top: 10 },
        { cols: 9, top: 14 },
        { cols: 6, top: 9 },
        { cols: 8, top: 11 },
        { cols: 10, top: 13 },
      ]);
      const midL = cfg.top + cfg.cols;
      const midR = midL + 1;
      const bot = midR + cfg.cols;
      const correctStr = `${cfg.top} ← (${midL}، ${midR}) ← ${bot}`;
      const correctEn = `${cfg.top} → (${midL}, ${midR}) → ${bot}`;
      const distTuples: [number, number, number][] = [
        [midL, midR, bot - 1],
        [midL + 1, midR + 1, bot + 1],
        [midL + 2, midR + 2, bot + 2],
        [midL + 1, midR + 1, bot + 2],
      ];
      const { options, correctOptionId } = buildFiveChoiceOptions({
        rng,
        correct: {
          canonicalValue: `${cfg.top}-${midL}-${midR}-${bot}`,
          labelAr: correctStr,
          labelEn: correctEn,
        },
        distractors: distTuples.map(([a, b, c]) => ({
          canonicalValue: `${cfg.top}-${a}-${b}-${c}`,
          labelAr: `${cfg.top} ← (${a}، ${b}) ← ${c}`,
          labelEn: `${cfg.top} → (${a}, ${b}) → ${c}`,
        })),
      });
      return {
        scenarioId: "official_table_cutout",
        promptAr: `يملأ بندر جدولاً من ${cfg.cols} أعمدة بالأعداد بدءاً من 1 في الصف الأول من اليسار إلى اليمين (1 إلى ${cfg.cols}، ثم ${cfg.cols + 1} إلى ${2 * cfg.cols}، وهكذا). قصّ قطعة من الجدول تضم عدداً (${cfg.top}) وتحته مباشرة عدد، وعلى يمينه عدد، وتحت هذا الأخير عدد رابع. أيّ مجموعة من الأعداد التالية تمثل قطعة صحيحة من الجدول؟`,
        promptEn: `Bandar fills a ${cfg.cols}-column table row by row starting from 1. He cuts out a Z-shaped piece starting at ${cfg.top}, going 1 down, 1 right, then 1 down. Which of the following sequences could be this piece?`,
        visual: {
          component: "FunctionTable",
          rendererVersion: "1.0.0",
          ariaLabelAr: `جدول من ${cfg.cols} أعمدة مرقمة تسلسلياً`,
          preserveLtrCoordinates: true,
          data: {
            headers: Array.from({ length: Math.min(cfg.cols, 6) }, (_, i) => `ع${i + 1}`),
            rows: [
              Array.from({ length: Math.min(cfg.cols, 6) }, (_, i) => String(i + 1)),
              Array.from({ length: Math.min(cfg.cols, 6) }, (_, i) => String(cfg.cols + i + 1)),
            ],
            captionAr: `جدول من ${cfg.cols} أعمدة — كل صف يزيد بمقدار ${cfg.cols}`,
            captionEn: `${cfg.cols}-column table — each row adds ${cfg.cols}`,
          },
        },
        options,
        correctOptionId,
        parameters: { mode, cols: cfg.cols, top: cfg.top },
        summaryAr: `كل خلية أسفل خلية أخرى تزيد عنها بمقدار ${cfg.cols}، فتكون الأعداد: ${cfg.top}، ثم ${midL}، وعلى يمينه ${midR}، وأسفله ${bot}.`,
        summaryEn: `Moving down adds ${cfg.cols} and moving right adds 1: ${cfg.top} → ${midL} → ${midR} → ${bot}.`,
        stepsAr: [
          `النزول صفاً واحداً من ${cfg.top} يعطي ${cfg.top} + ${cfg.cols} = ${midL}.`,
          `الاتجاه يميناً يعطي ${midL} + 1 = ${midR}.`,
          `النزول صفاً آخر يعطي ${midR} + ${cfg.cols} = ${bot}.`,
        ],
        stepsEn: [
          `One row down from ${cfg.top}: ${cfg.top} + ${cfg.cols} = ${midL}.`,
          `One cell right: ${midL} + 1 = ${midR}.`,
          `One row down: ${midR} + ${cfg.cols} = ${bot}.`,
        ],
        hintsAr: [
          `في جدول به ${cfg.cols} أعمدة، العدد أسفل أي عدد يزيد عليه بمقدار ${cfg.cols}.`,
          `العدد على يمين أي عدد يزيد عليه بمقدار 1.`,
          `ابدأ من ${cfg.top} وأضف ${cfg.cols}، ثم 1، ثم ${cfg.cols}.`,
        ],
        hintsEn: [
          `Moving 1 row down adds ${cfg.cols}.`,
          `Moving 1 column right adds 1.`,
          `Start at ${cfg.top}, add ${cfg.cols}, add 1, then add ${cfg.cols}.`,
        ],
      };
    }

    const cfg = rng.pick([
      { cols: 7, top: 9 },
      { cols: 8, top: 11 },
      { cols: 9, top: 12 },
      { cols: 6, top: 8 },
      { cols: 10, top: 14 },
      { cols: 8, top: 13 },
    ]);
    // Sum of 2x2 square starting at top: top + (top+1) + (top+cols) + (top+cols+1) = 4*top + 2*cols + 2
    const ans = 4 * cfg.top + 2 * cfg.cols + 2;
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [ans - 2, ans + 2, ans - cfg.cols, ans + cfg.cols, ans + 4],
      minAllowed: 20,
      maxAllowed: 140,
    });
    return {
      scenarioId: "parallel_2x2_sum",
      promptAr: `في جدول أعداد مكون من ${cfg.cols} أعمدة يبدأ من 1 في الصف الأول بالترتيب، قصّت سارة مربعاً صغيراً مقاسه 2×2 كان العدد في زاويته العليا اليسرى هو ${cfg.top}. ما مجموع الأعداد الأربعة في هذا المربع؟`,
      promptEn: `In a ${cfg.cols}-column table numbered 1, 2, 3, ..., Sarah cuts out a 2×2 block whose top-left number is ${cfg.top}. What is the sum of the four numbers in this block?`,
      visual: {
        component: "FunctionTable",
        rendererVersion: "1.0.0",
        ariaLabelAr: `مربع 2 في 2 مقصوص من جدول ذي ${cfg.cols} أعمدة`,
        preserveLtrCoordinates: true,
        data: {
          headers: ["يسار", "يمين"],
          rows: [
            [String(cfg.top), "?"],
            ["?", "?"],
          ],
          captionAr: `عدد أعمدة الجدول الأصلي = ${cfg.cols}`,
          captionEn: `Original table width = ${cfg.cols} columns`,
        },
      },
      options,
      correctOptionId,
      parameters: { mode, cols: cfg.cols, top: cfg.top },
      summaryAr: `الأعداد الأربعة هي ${cfg.top}، ${cfg.top + 1}، ${cfg.top + cfg.cols}، ${cfg.top + cfg.cols + 1}، ومجموعها ${ans}.`,
      summaryEn: `The four cells are ${cfg.top}, ${cfg.top + 1}, ${cfg.top + cfg.cols}, ${cfg.top + cfg.cols + 1}, summing to ${ans}.`,
      stepsAr: [
        `الصف العلوي من المربع: ${cfg.top} و${cfg.top + 1}.`,
        `الصف السفلي يزيد بمقدار ${cfg.cols}: ${cfg.top + cfg.cols} و${cfg.top + cfg.cols + 1}.`,
        `المجموع الكلي = ${cfg.top} + ${cfg.top + 1} + ${cfg.top + cfg.cols} + ${cfg.top + cfg.cols + 1} = ${ans}.`,
      ],
      stepsEn: [
        `Top row: ${cfg.top} and ${cfg.top + 1}.`,
        `Bottom row adds ${cfg.cols}: ${cfg.top + cfg.cols} and ${cfg.top + cfg.cols + 1}.`,
        `Sum = ${ans}.`,
      ],
      hintsAr: [
        `العدد على يمين ${cfg.top} هو ${cfg.top + 1}.`,
        `العددان في الصف السفلي أكبر بمقدار ${cfg.cols} من الصف العلوي.`,
        `اجمع الأعداد الأربعة معاً.`,
      ],
      hintsEn: [
        `The cell to the right of ${cfg.top} is ${cfg.top + 1}.`,
        `The bottom row is ${cfg.cols} larger than the top row.`,
        `Add all four numbers together.`,
      ],
    };
  },
  solve(p) {
    const cols = Number(p.cols);
    const top = Number(p.top);
    if (p.mode === "official") {
      const midL = top + cols;
      const midR = midL + 1;
      const bot = midR + cols;
      return `${top}-${midL}-${midR}-${bot}`;
    }
    return String(4 * top + 2 * cols + 2);
  },
});

// Source: Kangaroo KSA 2023 Benjamin Q2
const KSA_L3_T3_07 = makeKangarooTemplate({
  templateId: "KSA-L3-T3-07",
  axis: "NUM",
  points: 3,
  build(rng) {
    const mode = rng.pick(["official", "parallel"] as const);
    if (mode === "official") {
      const sticks = rng.pick([6, 7, 8, 9, 10, 11]);
      const ans = largestMatchstickNumber(sticks);
      const dists =
        sticks % 2 === 1
          ? [Number("7" + "1".repeat((sticks - 3) / 2 - 1) + "4"), Number("1".repeat((sticks - 1) / 2) + "7"), ans - 600, ans + 89]
          : [Number("7" + "1".repeat(sticks / 2 - 2)), Number("4" + "1".repeat(sticks / 2 - 2)), ans + 600, ans - 10];
      const { options, correctOptionId } = buildFiveNumericOptions({
        rng,
        correct: ans,
        pedagogicalDistractors: dists.filter((x) => x > 10),
        minAllowed: 11,
        maxAllowed: 999999,
      });
      return {
        scenarioId: "official_matchsticks_max",
        promptAr: `تُبنى الأرقام الرقمية بأعواد الثقاب بحيث يحتاج الرقم 1 إلى عودين، والرقم 7 إلى 3 أعواد، والرقم 4 إلى 4 أعواد، والأرقام (2، 3، 5) إلى 5 أعواد، والأرقام (0، 6، 9) إلى 6 أعواد، والرقم 8 إلى 7 أعواد. ما أكبر عدد موجب يمكن بناؤه باستخدام ${sticks} أعواد ثقاب بالضبط؟`,
        promptEn: `Digital digits are built from matchsticks: 1 uses 2 sticks, 7 uses 3, 4 uses 4, (2,3,5) use 5, (0,6,9) use 6, and 8 uses 7. What is the largest positive integer that can be built using exactly ${sticks} matchsticks?`,
        visual: {
          component: "NumberTiles",
          rendererVersion: "1.0.0",
          ariaLabelAr: `جدول عدد أعواد الثقاب لكل رقم، والمطلوب أكبر عدد من ${sticks} أعواد`,
          preserveLtrCoordinates: true,
          data: {
            tiles: [
              { text: "1 → 2", tone: "emerald" },
              { text: "7 → 3", tone: "amber" },
              { text: "4 → 4", tone: "purple" },
              { text: "8 → 7", tone: "rose" },
            ],
            captionAr: `المتوفر: ${sticks} أعواد ثقاب بالضبط`,
            captionEn: `Available: exactly ${sticks} matchsticks`,
          },
        },
        options,
        correctOptionId,
        parameters: { mode, sticks },
        summaryAr: `للحصول على أكبر عدد نزيد عدد المنازل قدر الإمكان باستعمال الرقم 1 (عودان)، وإذا كان العدد فردياً نضع 7 (3 أعواد) في أعلى منزلة؛ فالجواب ${ans}.`,
        summaryEn: `Maximize digit count using 1s (2 sticks each). If odd, lead with a 7 (3 sticks). Answer: ${ans}.`,
        stepsAr: [
          `الرقم الذي يستهلك أقل عدد من الأعواد هو 1 (عودان فقط)، وكلما زادت المنازل كبر العدد.`,
          sticks % 2 === 0
            ? `${sticks} زوجي، فنكوّن ${sticks / 2} منازل كلها 1: العدد ${ans}.`
            : `${sticks} فردي، فنضع الرقم 7 (3 أعواد) في اليسار ويتبقى ${sticks - 3} أعواد لتكوين ${(sticks - 3) / 2} من الرقم 1: العدد ${ans}.`,
        ],
        stepsEn: [
          `To maximize the number, maximize the number of digits using digit 1 (2 sticks).`,
          sticks % 2 === 0
            ? `${sticks} is even → ${sticks / 2} ones → ${ans}.`
            : `${sticks} is odd → one 7 (3 sticks) followed by ${(sticks - 3) / 2} ones → ${ans}.`,
        ],
        hintsAr: [
          `العدد المكوّن من منازل أكثر دائماً أكبر من عدد بمنازل أقل.`,
          `ما الرقم الذي يحتاج أقل عدد ممكن من الأعواد؟ (الرقم 1 يحتاج عودين).`,
          `إذا بقي عود واحد زائد، استبدل عودين + عود بـ 3 أعواد لتكتب 7 في اليسار.`,
        ],
        hintsEn: [
          `More digits always beats fewer digits.`,
          `Digit 1 uses the fewest sticks (2).`,
          `If 1 stick is left over, combine 2+1=3 sticks to make a leading 7.`,
        ],
      };
    }

    const num = rng.pick([2025, 2024, 1748, 3519, 6420, 8173]);
    const digits = String(num).split("").map(Number);
    const ans = digits.reduce((s, d) => s + MATCHSTICK_COST[d], 0);
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [ans - 2, ans - 1, ans + 1, ans + 2, ans + 3],
      minAllowed: 8,
      maxAllowed: 30,
    });
    return {
      scenarioId: "parallel_matchstick_cost",
      promptAr: `تُكتب الأرقام الرقمية بأعواد الثقاب وفق الجدول: (0→6، 1→2، 2→5، 3→5، 4→4، 5→5، 6→6، 7→3، 8→7، 9→6). كم عود ثقاب نحتاج بالضبط لبناء العدد ${num}؟`,
      promptEn: `Digital digits use matchsticks as follows: 0→6, 1→2, 2→5, 3→5, 4→4, 5→5, 6→6, 7→3, 8→7, 9→6. How many matchsticks are needed in total to build the number ${num}?`,
      visual: {
        component: "NumberTiles",
        rendererVersion: "1.0.0",
        ariaLabelAr: `أرقام العدد ${num} المطلوب حساب أعواد الثقاب اللازمة له`,
        preserveLtrCoordinates: true,
        data: {
          tiles: digits.map((d) => ({ text: String(d), tone: "purple" as const })),
          captionAr: "احسب مجموع أعواد الثقاب لجميع الأرقام",
          captionEn: "Sum the matchsticks for all digits",
        },
      },
      options,
      correctOptionId,
      parameters: { mode, num },
      summaryAr: `مجموع أعواد أرقام العدد ${num} هو ${digits.map((d) => MATCHSTICK_COST[d]).join(" + ")} = ${ans} عوداً.`,
      summaryEn: `Total sticks for ${num} = ${digits.map((d) => MATCHSTICK_COST[d]).join(" + ")} = ${ans}.`,
      stepsAr: [
        `نحدد عدد الأعواد لكل رقم في ${num}: ${digits.map((d) => `${d}(${MATCHSTICK_COST[d]})`).join("، ")}.`,
        `المجموع الكلي = ${ans} عود ثقاب.`,
      ],
      stepsEn: [
        `Matchstick cost per digit: ${digits.map((d) => `${d}→${MATCHSTICK_COST[d]}`).join(", ")}.`,
        `Total = ${ans}.`,
      ],
      hintsAr: [
        `استخرج عدد الأعواد لكل رقم من أرقام العدد ${num} الأربعة.`,
        `انتبه للفرق بين 0 (6 أعواد) و1 (عودان) و7 (3 أعواد).`,
        `اجمع القيم الأربع معاً.`,
      ],
      hintsEn: [
        `Look up the stick count for each of the four digits of ${num}.`,
        `Be careful with 0 (6), 1 (2), and 7 (3).`,
        `Add all four counts together.`,
      ],
    };
  },
  solve(p) {
    if (p.mode === "official") {
      return String(largestMatchstickNumber(Number(p.sticks)));
    }
    const digits = String(p.num).split("").map(Number);
    return String(digits.reduce((s, d) => s + MATCHSTICK_COST[d], 0));
  },
});

// Source: Kangaroo KSA 2023 Benjamin Q6
const KSA_L3_T3_08 = makeKangarooTemplate({
  templateId: "KSA-L3-T3-08",
  axis: "COM",
  points: 3,
  build(rng) {
    const mode = rng.pick(["official", "parallel"] as const);
    if (mode === "official") {
      const cfg = rng.pick([
        { total: 5, take: 4 }, // official 2023 Q6 => 5
        { total: 6, take: 5 }, // 6
        { total: 7, take: 6 }, // 7
        { total: 5, take: 3 }, // 10
        { total: 6, take: 4 }, // 15
        { total: 7, take: 5 }, // 21
      ]);
      const ans = comb(cfg.total, cfg.take);
      const { options, correctOptionId } = buildFiveNumericOptions({
        rng,
        correct: ans,
        pedagogicalDistractors: [cfg.take, cfg.total * cfg.take, ans + 2, ans - 1, ans + 4],
        minAllowed: 3,
        maxAllowed: 40,
      });
      return {
        scenarioId: "official_disc_tower",
        promptAr: `لدى لانا ${cfg.total} أقراص دائرية بمقاسات مختلفة، وتريد بناء برج مكوّن من ${cfg.take} أقراص فقط بحيث يكون كل قرص في برجها أصغر من القرص الذي يقع أسفله مباشرة. كم برجاً مختلفاً يمكن أن تبنيه لانا؟`,
        promptEn: `Lana has ${cfg.total} circular discs of different sizes. She wants to build a tower of ${cfg.take} discs so that each disc is smaller than the disc immediately below it. How many different towers can Lana build?`,
        visual: {
          component: "NumberTiles",
          rendererVersion: "1.0.0",
          ariaLabelAr: `${cfg.total} أقراص مختلفة المقاس لاختيار ${cfg.take} منها`,
          preserveLtrCoordinates: true,
          data: {
            tiles: Array.from({ length: cfg.total }, (_, i) => ({
              text: `D${i + 1}`,
              tone: i % 2 === 0 ? ("purple" as const) : ("amber" as const),
            })),
            captionAr: `اختيار ${cfg.take} أقراص من أصل ${cfg.total} بترتيب تنازلي واحد`,
            captionEn: `Choose ${cfg.take} of ${cfg.total} discs (strictly decreasing order)`,
          },
        },
        options,
        correctOptionId,
        parameters: { mode, total: cfg.total, take: cfg.take },
        summaryAr: `بمجرد اختيار ${cfg.take} أقراص يوجد ترتيب واحد فقط لها من الأكبر للأسفل إلى الأصغر للأعلى، لذا عدد الأبراج = C(${cfg.total}، ${cfg.take}) = ${ans}.`,
        summaryEn: `Once ${cfg.take} discs are chosen, only one valid order exists. Count = C(${cfg.total}, ${cfg.take}) = ${ans}.`,
        stepsAr: [
          `اختيار ${cfg.take} أقراص من ${cfg.total} يحدد البرج تماماً لأن الترتيب من الأكبر إلى الأصغر إجباري.`,
          `عدد طرق الاختيار = C(${cfg.total}، ${cfg.take}) = ${ans} أبراج مختلفة.`,
        ],
        stepsEn: [
          `Any subset of ${cfg.take} discs forms exactly 1 valid tower (sorted largest to smallest).`,
          `Number of subsets = C(${cfg.total}, ${cfg.take}) = ${ans}.`,
        ],
        hintsAr: [
          `بعد اختيار الأقراص، هل يمكنك ترتيبها بأكثر من طريقة؟ لا، طريقة واحدة فقط!`,
          `إذن المسألة هي: بكم طريقة يمكن استبعاد ${cfg.total - cfg.take} قرص/أقراص؟`,
          `احسب عدد التوافيق C(${cfg.total}، ${cfg.total - cfg.take}).`,
        ],
        hintsEn: [
          `Once you pick the discs, there is only 1 way to stack them!`,
          `Equivalently, count how many ways to leave out ${cfg.total - cfg.take} disc(s).`,
          `Compute C(${cfg.total}, ${cfg.total - cfg.take}).`,
        ],
      };
    }

    const cfg = rng.pick([
      { total: 6, take: 3 },
      { total: 5, take: 2 },
      { total: 7, take: 2 },
      { total: 8, take: 2 },
      { total: 6, take: 2 },
      { total: 7, take: 3 },
    ]);
    const ans = comb(cfg.total, cfg.take);
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [cfg.total * cfg.take, ans + 3, ans - 2, ans * 2, cfg.total + cfg.take],
      minAllowed: 4,
      maxAllowed: 60,
    });
    return {
      scenarioId: "parallel_books_order",
      promptAr: `على طاولة ${cfg.total} كتب بأطوال مختلفة تماماً. يريد أمين المكتبة اختيار ${cfg.take} كتب منها ووضعها على الرف مرتّبةً من الأطول في اليمين إلى الأقصر في اليسار. بكم طريقة مختلفة يمكنه تكوين هذا الصف؟`,
      promptEn: `There are ${cfg.total} books of all different heights. A librarian picks ${cfg.take} of them and places them on a shelf strictly from tallest to shortest. How many different arrangements can be made?`,
      visual: {
        component: "NumberTiles",
        rendererVersion: "1.0.0",
        ariaLabelAr: `${cfg.total} كتب مختلفة الأطوال لاختيار ${cfg.take} منها`,
        preserveLtrCoordinates: true,
        data: {
          tiles: Array.from({ length: cfg.total }, (_, i) => ({
            text: `B${i + 1}`,
            tone: i % 2 === 0 ? ("emerald" as const) : ("slate" as const),
          })),
          captionAr: `اختر ${cfg.take} من ${cfg.total} (الترتيب ثابت من الأطول للأقصر)`,
          captionEn: `Pick ${cfg.take} of ${cfg.total} (fixed tallest-to-shortest order)`,
        },
      },
      options,
      correctOptionId,
      parameters: { mode, total: cfg.total, take: cfg.take },
      summaryAr: `لكل مجموعة مختارة من ${cfg.take} كتب ترتيب واحد فقط، فيكون عدد الطرق C(${cfg.total}، ${cfg.take}) = ${ans}.`,
      summaryEn: `Each chosen set of ${cfg.take} books has a unique descending order: C(${cfg.total}, ${cfg.take}) = ${ans}.`,
      stepsAr: [
        `الترتيب من الأطول للأقصر يجعل كل مجموعة مختلفة تنتج صفاً واحداً فقط.`,
        `عدد المجموعات الممكنة = C(${cfg.total}، ${cfg.take}) = ${ans}.`,
      ],
      stepsEn: [
        `Strict ordering means we only count unordered subsets of size ${cfg.take}.`,
        `C(${cfg.total}, ${cfg.take}) = ${ans}.`,
      ],
      hintsAr: [
        `الترتيب محدد مسبقاً، فلا نضرب في التباديل.`,
        `احسب عدد طرق اختيار ${cfg.take} كتب من ${cfg.total}.`,
        `استعمل قانون التوافيق C(${cfg.total}، ${cfg.take}).`,
      ],
      hintsEn: [
        `Since order is forced, we just count combinations.`,
        `Count ways to choose ${cfg.take} books out of ${cfg.total}.`,
        `Evaluate C(${cfg.total}, ${cfg.take}).`,
      ],
    };
  },
  solve(p) {
    return String(comb(Number(p.total), Number(p.take)));
  },
});

// Source: Kangaroo KSA 2023 Benjamin Q9
const KSA_L3_T3_09 = makeKangarooTemplate({
  templateId: "KSA-L3-T3-09",
  axis: "TIM",
  points: 3,
  build(rng) {
    const mode = rng.pick(["official", "parallel"] as const);
    const mod12 = (x: number) => (((x - 1) % 12) + 12) % 12 + 1;
    if (mode === "official") {
      const cfg = rng.pick([
        { init: [1, 5, 7], shift: 11 }, // official 2023 Q9: gaps 4,2,6 -> shift 11 gives 12,4,6
        { init: [1, 5, 7], shift: 3 },  // 4, 8, 10
        { init: [2, 5, 10], shift: 4 }, // gaps 3,5,4 -> 6, 9, 2 -> sorted 2, 6, 9
        { init: [1, 4, 9], shift: 5 },  // gaps 3,5,4 -> 6, 9, 2
        { init: [2, 6, 8], shift: 5 },  // gaps 4,2,6 -> 7, 11, 1 -> 1, 7, 11
        { init: [3, 6, 10], shift: 6 }, // gaps 3,4,5 -> 9, 12, 4 -> 4, 9, 12
      ]);
      const rotated = cfg.init.map((x) => mod12(x + cfg.shift)).sort((a, b) => a - b);
      const correctStr = rotated.join("، ");
      const correctEn = rotated.join(", ");
      const distList = [
        [mod12(rotated[0]), mod12(rotated[1] + 1), mod12(rotated[2])].sort((a, b) => a - b),
        [mod12(rotated[0] + 1), mod12(rotated[1]), mod12(rotated[2])].sort((a, b) => a - b),
        [mod12(rotated[0]), mod12(rotated[1]), mod12(rotated[2] + 1)].sort((a, b) => a - b),
        [mod12(rotated[0] + 2), mod12(rotated[1] + 1), mod12(rotated[2])].sort((a, b) => a - b),
        [3, 6, 9],
        [2, 5, 11],
      ];
      // Verify distractor doesn't preserve exact cyclic gaps of cfg.init
      const targetGaps = (arr: number[]): string => {
        const s = [...arr].sort((a, b) => a - b);
        const g = [s[1] - s[0], s[2] - s[1], 12 - s[2] + s[0]];
        return [
          `${g[0]}-${g[1]}-${g[2]}`,
          `${g[1]}-${g[2]}-${g[0]}`,
          `${g[2]}-${g[0]}-${g[1]}`,
        ].sort()[0];
      };
      const initSig = targetGaps(cfg.init);
      const validDists = distList
        .filter((d) => new Set(d).size === 3 && targetGaps(d) !== initSig)
        .map((d) => ({
          canonicalValue: d.join(","),
          labelAr: d.join("، "),
          labelEn: d.join(", "),
        }));
      const { options, correctOptionId } = buildFiveChoiceOptions({
        rng,
        correct: {
          canonicalValue: rotated.join(","),
          labelAr: correctStr,
          labelEn: correctEn,
        },
        distractors: validDists,
      });
      return {
        scenarioId: "official_clock_holes",
        promptAr: `وُضع قرص رمادي به ثلاثة ثقوب على وجه ساعة (من 1 إلى 12)، فظهرت في البداية الأعداد (${cfg.init.join("، ")}). إذا دار القرص حول مركزه، فأيّ ثلاثية أعداد التالية يمكن أن تظهر من الثقوب الثلاثة في الوقت نفسه؟`,
        promptEn: `A grey disc with three holes is placed on a 12-hour clock face, initially showing (${cfg.init.join(", ")}). When the disc is turned around its center, which triple of numbers can appear at the same time?`,
        visual: {
          component: "CirclePass",
          rendererVersion: "1.0.0",
          ariaLabelAr: `ساعة 12 رقماً مع ثقوب تظهر الأعداد ${cfg.init.join(" و")}`,
          preserveLtrCoordinates: true,
          data: {
            count: 12,
            step: cfg.init[1] - cfg.init[0],
            startPlayer: cfg.init[0],
            captionAr: `الأعداد الظاهرة بدايةً: ${cfg.init.join("، ")}`,
            captionEn: `Initially visible: ${cfg.init.join(", ")}`,
          },
        },
        options,
        correctOptionId,
        parameters: { mode, init: cfg.init, candidates: options.map((o) => o.canonicalValue) },
        summaryAr: `الدوران يحافظ على الفواصل الساعية الدائرية بين الثقوب الثلاثة (${cfg.init[1] - cfg.init[0]}، ${cfg.init[2] - cfg.init[1]}، ${12 - cfg.init[2] + cfg.init[0]})، والخيار الوحيد الذي يحقق ذلك هو (${correctStr}).`,
        summaryEn: `Rotation preserves cyclic clockwise gaps between holes. Only (${correctEn}) matches.`,
        stepsAr: [
          `الفواصل مع عقارب الساعة بين (${cfg.init.join("، ")}) هي: ${cfg.init[1] - cfg.init[0]} ساعات، ثم ${cfg.init[2] - cfg.init[1]} ساعات، ثم ${12 - cfg.init[2] + cfg.init[0]} ساعات.`,
          `بفحص الخيارات نجد أن الثلاثية (${correctStr}) فقط لها الفواصل الدائرية نفسها.`,
        ],
        stepsEn: [
          `Clockwise gaps of (${cfg.init.join(", ")}) are ${cfg.init[1] - cfg.init[0]}, ${cfg.init[2] - cfg.init[1]}, ${12 - cfg.init[2] + cfg.init[0]}.`,
          `Only (${correctEn}) has the same cyclic gaps.`,
        ],
        hintsAr: [
          `الدوران لا يغيّر المسافة بين الثقوب، بل يضيف عدداً ثابتاً لكل رقم (بمقياس 12).`,
          `احسب الفروق مع عقارب الساعة بين الأعداد الثلاثة المعطاة.`,
          `ابحث عن الخيار الذي يعطي الفروق الدائرية نفسها بالترتيب.`,
        ],
        hintsEn: [
          `Rotation shifts every visible hour by the same amount mod 12.`,
          `Find the clockwise gaps between the 3 given hours.`,
          `Pick the option with the exact same cyclic gaps.`,
        ],
      };
    }

    const cfg = rng.pick([
      { init: [1, 5, 7], shift: 4 },
      { init: [2, 6, 9], shift: 5 },
      { init: [1, 4, 8], shift: 7 },
      { init: [3, 7, 11], shift: 4 },
      { init: [2, 5, 10], shift: 6 },
      { init: [1, 6, 10], shift: 5 },
    ]);
    const rotated = cfg.init.map((x) => mod12(x + cfg.shift));
    const ans = rotated[0] + rotated[1] + rotated[2];
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [ans + 12, ans - 12, ans + 3, ans - 3, cfg.init[0] + cfg.init[1] + cfg.init[2] + 3 * cfg.shift],
      minAllowed: 6,
      maxAllowed: 36,
    });
    return {
      scenarioId: "parallel_clock_sum",
      promptAr: `قرص بثلاثة ثقوب موضوع على وجه ساعة (من 1 إلى 12) بحيث تظهر الأعداد (${cfg.init.join("، ")}). إذا أدرنا القرص بمقدار ${cfg.shift} ساعات مع عقارب الساعة، فما مجموع الأعداد الثلاثة الجديدة التي ستظهر من الثقوب؟`,
      promptEn: `A 3-hole disc on a 12-hour clock shows (${cfg.init.join(", ")}). If the disc is rotated ${cfg.shift} hours clockwise, what is the sum of the three new visible numbers?`,
      visual: {
        component: "CirclePass",
        rendererVersion: "1.0.0",
        ariaLabelAr: `ساعة يدور عليها قرص بمقدار ${cfg.shift} ساعات مع عقارب الساعة`,
        preserveLtrCoordinates: true,
        data: {
          count: 12,
          step: cfg.shift,
          startPlayer: cfg.init[0],
          captionAr: `دوران ${cfg.shift} ساعات مع عقارب الساعة من (${cfg.init.join("، ")})`,
          captionEn: `Rotate +${cfg.shift} hours clockwise from (${cfg.init.join(", ")})`,
        },
      },
      options,
      correctOptionId,
      parameters: { mode, init: cfg.init, shift: cfg.shift },
      summaryAr: `الأعداد بعد التدوير بـ ${cfg.shift} ساعات هي (${rotated.join("، ")})، ومجموعها ${ans}.`,
      summaryEn: `After rotating by ${cfg.shift} hours, the holes show (${rotated.join(", ")}), whose sum is ${ans}.`,
      stepsAr: [
        `نضيف ${cfg.shift} لكل عدد (مع طرح 12 إذا تجاوز 12): ${rotated.join("، ")}.`,
        `المجموع = ${rotated.join(" + ")} = ${ans}.`,
      ],
      stepsEn: [
        `Add ${cfg.shift} to each hour (mod 12): ${rotated.join(", ")}.`,
        `Sum = ${ans}.`,
      ],
      hintsAr: [
        `انتبه عندما يتجاوز العدد 12 فإنه يعود للبدء من 1.`,
        `احسب كل عدد جديد على حدة بعد إضافة ${cfg.shift}.`,
        `اجمع الأعداد الثلاثة الجديدة.`,
      ],
      hintsEn: [
        `Wrap around past 12 back to 1.`,
        `Compute each of the three new hours individually.`,
        `Add the three resulting numbers.`,
      ],
    };
  },
  solve(p) {
    const mod12 = (x: number) => (((x - 1) % 12) + 12) % 12 + 1;
    const init = p.init as number[];
    if (p.mode === "official") {
      const sig = (arr: number[]): string => {
        const s = [...arr].sort((a, b) => a - b);
        const g = [s[1] - s[0], s[2] - s[1], 12 - s[2] + s[0]];
        return [
          `${g[0]}-${g[1]}-${g[2]}`,
          `${g[1]}-${g[2]}-${g[0]}`,
          `${g[2]}-${g[0]}-${g[1]}`,
        ].sort()[0];
      };
      const want = sig(init);
      const cands = p.candidates as string[];
      const match = cands.find((c) => sig(c.split(",").map(Number)) === want);
      return match ?? "";
    }
    const shift = Number(p.shift);
    return String(init.reduce((s, x) => s + mod12(x + shift), 0));
  },
});

// Source: Kangaroo KSA 2022 Benjamin Q5
const KSA_L3_T3_10 = makeKangarooTemplate({
  templateId: "KSA-L3-T3-10",
  axis: "NUM",
  points: 3,
  build(rng) {
    const mode = rng.pick(["official", "parallel"] as const);
    if (mode === "official") {
      const cfg = rng.pick([
        { sizes: [5, 10, 25] as [number, number, number], total: 95 },  // official 2022 Q5 => 5
        { sizes: [5, 10, 25] as [number, number, number], total: 115 }, // 4*25+10+5 => 6
        { sizes: [5, 10, 25] as [number, number, number], total: 85 },  // 3*25+10 => 4
        { sizes: [4, 8, 20] as [number, number, number], total: 76 },   // 3*20+8+8 => 5
        { sizes: [5, 10, 20] as [number, number, number], total: 95 },  // 4*20+10+5 => 6
        { sizes: [5, 15, 25] as [number, number, number], total: 110 }, // 4*25+5+5? no 3*25+15+15+5=6 or 2*25+4*15=6? 4*25+5+5=6; 110=3*25+2*15+5=6, 4*25+2*5=6
      ]);
      const ans = minPackagesCount(cfg.total, cfg.sizes);
      const { options, correctOptionId } = buildFiveNumericOptions({
        rng,
        correct: ans,
        pedagogicalDistractors: [ans - 1, ans + 1, ans + 2, ans + 3, ans + 5],
        minAllowed: 2,
        maxAllowed: 15,
      });
      return {
        scenarioId: "official_marbles_packs",
        promptAr: `تُباع الكرات الزجاجية في علب تحوي ${cfg.sizes[0]} أو ${cfg.sizes[1]} أو ${cfg.sizes[2]} كرة. اشترى تميم بالضبط ${cfg.total} كرة زجاجية. ما أقل عدد من العلب يمكن أن يكون تميم قد اشتراها؟`,
        promptEn: `Marbles are sold in packages of ${cfg.sizes[0]}, ${cfg.sizes[1]}, or ${cfg.sizes[2]}. Tamim buys exactly ${cfg.total} marbles. What is the minimum number of packages he could buy?`,
        visual: {
          component: "NumberTiles",
          rendererVersion: "1.0.0",
          ariaLabelAr: `علب كرات بسعات ${cfg.sizes.join(" و")} والمطلوب ${cfg.total}`,
          preserveLtrCoordinates: true,
          data: {
            tiles: [
              { text: `${cfg.sizes[0]}`, tone: "slate" },
              { text: `${cfg.sizes[1]}`, tone: "amber" },
              { text: `${cfg.sizes[2]}`, tone: "purple" },
              { text: `المجموع = ${cfg.total}`, tone: "emerald" },
            ],
            captionAr: "أقل عدد من العلب لتكوين العدد المطلوب",
            captionEn: "Fewest packages to reach the exact total",
          },
        },
        options,
        correctOptionId,
        parameters: { mode, sizes: cfg.sizes, total: cfg.total },
        summaryAr: `باستخدام أكبر علبة (${cfg.sizes[2]}) قدر الإمكان ثم إكمال الباقي بأكبر العلب المتاحة، نحصل على أقل عدد وهو ${ans} علب.`,
        summaryEn: `Using the largest packages first gives a minimum of ${ans} packages.`,
        stepsAr: [
          `لتقليل عدد العلب، نأخذ أكبر عدد ممكن من علب الـ ${cfg.sizes[2]}.`,
          `نكمل الباقي بعلب الـ ${cfg.sizes[1]} والـ ${cfg.sizes[0]} بأقل عدد ممكن.`,
          `يكون أقل عدد من العلب يساوي ${ans}.`,
        ],
        stepsEn: [
          `Take as many ${cfg.sizes[2]}-packs as possible without exceeding ${cfg.total}.`,
          `Fill the remainder with ${cfg.sizes[1]}-packs and ${cfg.sizes[0]}-packs.`,
          `Minimum packages = ${ans}.`,
        ],
        hintsAr: [
          `ابدأ بالعلب ذات السعة الكبرى (${cfg.sizes[2]}).`,
          `احسب كم يتبقى بعد أخذ أكبر عدد منها.`,
          `كوّن الباقي بأقل عدد من علبتَي ${cfg.sizes[1]} و${cfg.sizes[0]}.`,
        ],
        hintsEn: [
          `Start with the largest pack size (${cfg.sizes[2]}).`,
          `Find the remainder.`,
          `Build the remainder using ${cfg.sizes[1]} and ${cfg.sizes[0]}.`,
        ],
      };
    }

    const cfg = rng.pick([
      { sizes: [5, 10, 50] as [number, number, number], total: 135 },
      { sizes: [5, 10, 50] as [number, number, number], total: 175 },
      { sizes: [5, 20, 50] as [number, number, number], total: 145 },
      { sizes: [5, 20, 50] as [number, number, number], total: 185 },
      { sizes: [5, 10, 25] as [number, number, number], total: 140 },
      { sizes: [5, 20, 50] as [number, number, number], total: 165 },
    ]);
    const ans = minPackagesCount(cfg.total, cfg.sizes);
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [ans - 1, ans + 1, ans + 2, ans + 3, ans + 4],
      minAllowed: 2,
      maxAllowed: 15,
    });
    return {
      scenarioId: "parallel_dinar_notes",
      promptAr: `اشترت ريم دراجةً ثمنها ${arCount(cfg.total, AR_NOUNS.dinar, "nom")}، وأرادت دفع المبلغ بالضبط باستخدام أوراق نقدية من فئات ${cfg.sizes[0]} و${cfg.sizes[1]} و${cfg.sizes[2]} ديناراً. ما أقل عدد من الأوراق النقدية تحتاج إليه ريم؟`,
      promptEn: `Reem buys a bicycle for ${cfg.total} Dinars and wants to pay the exact amount using ${cfg.sizes[0]}, ${cfg.sizes[1]}, and ${cfg.sizes[2]} Dinar notes. What is the minimum number of notes she needs?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `فئات الدنانير ${cfg.sizes.join(" و")} لدفع ${cfg.total} ديناراً`,
        preserveLtrCoordinates: true,
        data: {
          badgeAr: "دفع المبلغ بأقل عدد أوراق",
          badgeEn: "Exact Payment — Fewest Notes",
          lines: [`Total = ${cfg.total} Dinars`, `Notes: ${cfg.sizes.join(" , ")}`, `Min notes = ?`],
        },
      },
      options,
      correctOptionId,
      parameters: { mode, sizes: cfg.sizes, total: cfg.total },
      summaryAr: `بتجزئة ${arCount(cfg.total, AR_NOUNS.dinar)} بدءاً من الفئة الكبرى ${cfg.sizes[2]} نحتاج على الأقل إلى ${ans} أوراق نقدية.`,
      summaryEn: `Paying ${cfg.total} Dinars using the largest notes first requires at least ${ans} notes.`,
      stepsAr: [
        `نستخدم أكبر عدد ممكن من أوراق فئة ${cfg.sizes[2]} ديناراً.`,
        `نكمل المبلغ المتبقي من فئتي ${cfg.sizes[1]} و${cfg.sizes[0]}.`,
        `العدد الأدنى للأوراق هو ${ans}.`,
      ],
      stepsEn: [
        `Use as many ${cfg.sizes[2]}-Dinar notes as possible.`,
        `Cover the rest with ${cfg.sizes[1]} and ${cfg.sizes[0]} notes.`,
        `Minimum notes = ${ans}.`,
      ],
      hintsAr: [
        `ابدأ بأكبر فئة (${cfg.sizes[2]} ديناراً).`,
        `احسب المبلغ المتبقي بعد ذلك.`,
        `استخدم أقل عدد ممكن من الفئتين الأصغر لإكمال الباقي.`,
      ],
      hintsEn: [
        `Start with the ${cfg.sizes[2]}-Dinar note.`,
        `Compute the remaining amount.`,
        `Finish with as few smaller notes as possible.`,
      ],
    };
  },
  solve(p) {
    const sizes = p.sizes as [number, number, number];
    return String(minPackagesCount(Number(p.total), sizes));
  },
});

// Source: Kangaroo KSA 2022 Benjamin Q6
const KSA_L3_T3_11 = makeKangarooTemplate({
  templateId: "KSA-L3-T3-11",
  axis: "MEA",
  points: 3,
  build(rng) {
    const mode = rng.pick(["official", "parallel"] as const);
    if (mode === "official") {
      const side = rng.pick([6, 8, 10, 12, 14, 16]);
      const ans = (side * side) / 2;
      const { options, correctOptionId } = buildFiveNumericOptions({
        rng,
        correct: ans,
        pedagogicalDistractors: [ans - 10, ans - 5, ans + 5, ans + 10, side * side],
        minAllowed: 8,
        maxAllowed: 260,
        formatAr: (n) => `${n} سم²`,
        formatEn: (n) => `${n} cm²`,
      });
      return {
        scenarioId: "official_sym_square",
        promptAr: `طول ضلع المربع ABCD يساوي ${side} سم. قُسّم المربع بقطريه وبأقواس متماثلة بحيث يقابل كل جزء مظلّل جزءٌ أبيض مطابق له تماماً في المساحة. ما مساحة المنطقة المظلّلة؟`,
        promptEn: `ABCD is a square with side length ${side} cm. Inside it, each shaded region matches an identical white region by symmetry. What is the area of the shaded part?`,
        visual: {
          component: "GeometryDiagram",
          rendererVersion: "1.0.0",
          ariaLabelAr: `مربع طول ضلعه ${side} سم بنصف مساحته مظللاً بالتماثل`,
          preserveLtrCoordinates: true,
          data: {
            variant: "nested-squares",
            labels: [`${side} cm`],
            params: { layers: 2 },
            captionAr: `طول ضلع المربع الكبير = ${side} سم`,
            captionEn: `Large square side = ${side} cm`,
          },
        },
        options,
        correctOptionId,
        parameters: { mode, side },
        summaryAr: `مساحة المربع الكلي = ${side} × ${side} = ${side * side} سم²، وبالتماثل تساوي المساحة المظلّلة نصفها أي ${ans} سم².`,
        summaryEn: `Total square area = ${side}² = ${side * side} cm². By symmetry, shaded area = half = ${ans} cm².`,
        stepsAr: [
          `نحسب مساحة المربع الكبير: ${side} × ${side} = ${side * side} سم².`,
          `كل جزء مظلّل يقابله جزء أبيض مطابق له، إذن المساحة المظلّلة = نصف مساحة المربع.`,
          `المساحة المظلّلة = ${side * side} ÷ 2 = ${ans} سم².`,
        ],
        stepsEn: [
          `Area of large square = ${side} × ${side} = ${side * side} cm².`,
          `Shaded area equals white area by symmetry.`,
          `Shaded area = ${side * side} / 2 = ${ans} cm².`,
        ],
        hintsAr: [
          `احسب أولاً مساحة المربع الكبير بالكامل.`,
          `هل المساحة المظلّلة تساوي المساحة البيضاء؟`,
          `اقسم مساحة المربع على 2.`,
        ],
        hintsEn: [
          `First find the area of the whole square.`,
          `Compare the shaded parts with the white parts.`,
          `Divide the total area by 2.`,
        ],
      };
    }

    const side = rng.pick([8, 12, 16, 20, 24]);
    // 3 nested midpoint squares: outer s^2, mid s^2/2, inner s^2/4! Ask inner square area.
    const ans = (side * side) / 4;
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [(side * side) / 2, (side * side) / 8, ans + 8, ans - 4, side * 4],
      minAllowed: 4,
      maxAllowed: 300,
      formatAr: (n) => `${n} سم²`,
      formatEn: (n) => `${n} cm²`,
    });
    return {
      scenarioId: "parallel_nested_3_squares",
      promptAr: `مربع كبير طول ضلعه ${side} سم. وصلنا منتصفات أضلاعه لنحصل على مربع أوسط، ثم وصلنا منتصفات أضلاع المربع الأوسط لنحصل على مربع داخلي صغير. ما مساحة المربع الداخلي الصغير؟`,
      promptEn: `A large square has side length ${side} cm. Joining the midpoints of its sides forms a middle square, and joining the midpoints of that square forms an inner square. What is the area of the inner square?`,
      visual: {
        component: "GeometryDiagram",
        rendererVersion: "1.0.0",
        ariaLabelAr: `ثلاثة مربعات متداخلة طول ضلع الخارجي ${side} سم`,
        preserveLtrCoordinates: true,
        data: {
          variant: "nested-squares",
          labels: [`${side} cm`],
          params: { layers: 3 },
          captionAr: "كل مربع داخلي مساحته نصف المربع الذي يحيط به",
          captionEn: "Each midpoint square has half the area of the one around it",
        },
      },
      options,
      correctOptionId,
      parameters: { mode, side },
      summaryAr: `المربع الأوسط مساحته نصف الكبير، والداخلي نصف الأوسط أي ربع الكبير: (${side} × ${side}) ÷ 4 = ${ans} سم².`,
      summaryEn: `Each midpoint square halves the area, so the inner square is 1/4 of ${side}² = ${ans} cm².`,
      stepsAr: [
        `مساحة المربع الكبير = ${side} × ${side} = ${side * side} سم².`,
        `مساحة المربع الأوسط = ${side * side} ÷ 2 = ${(side * side) / 2} سم².`,
        `مساحة المربع الداخلي = ${(side * side) / 2} ÷ 2 = ${ans} سم².`,
      ],
      stepsEn: [
        `Outer area = ${side}² = ${side * side} cm².`,
        `Middle area = ${(side * side) / 2} cm².`,
        `Inner area = ${ans} cm².`,
      ],
      hintsAr: [
        `المربع المرسوم بمنتصفات أضلاع مربع مساحته نصف المربع الأصلي.`,
        `نقسم المساحة على 2 مرتين متتاليتين.`,
        `اقسم ${side * side} على 4.`,
      ],
      hintsEn: [
        `Joining midpoints cuts the area in half.`,
        `Halve the area twice.`,
        `Compute ${side * side} ÷ 4.`,
      ],
    };
  },
  solve(p) {
    const side = Number(p.side);
    return p.mode === "official" ? String((side * side) / 2) : String((side * side) / 4);
  },
});

// Source: Kangaroo KSA 2022 Benjamin Q8 & Kangaroo KSA 2020 Benjamin Q7
const KSA_L3_T3_12 = makeKangarooTemplate({
  templateId: "KSA-L3-T3-12",
  axis: "PTH",
  points: 3,
  build(rng) {
    const mode = rng.pick(["official", "parallel"] as const);
    if (mode === "official") {
      // 2022 Q8: 1 piece split into k pieces each time => total = 1 mod (k-1). Find impossible option!
      const cfg = rng.pick([
        { k: 3, impossible: 20, valids: [13, 17, 23, 25] }, // official 2022 Q8!
        { k: 3, impossible: 18, valids: [11, 15, 21, 27] },
        { k: 4, impossible: 21, valids: [13, 16, 19, 25] }, // 1 mod 3
        { k: 4, impossible: 23, valids: [10, 16, 22, 28] },
        { k: 5, impossible: 23, valids: [13, 17, 21, 29] }, // 1 mod 4
        { k: 6, impossible: 24, valids: [11, 16, 21, 31] }, // 1 mod 5
      ]);
      const step = cfg.k - 1;
      const { options, correctOptionId } = buildFiveNumericOptions({
        rng,
        correct: cfg.impossible,
        pedagogicalDistractors: cfg.valids,
        minAllowed: 5,
        maxAllowed: 40,
      });
      return {
        scenarioId: "official_spaghetti_break",
        promptAr: `لدى جليلة عود مكرونة واحد وتريد تقسيمه إلى قطع أصغر. في كل مرة تقسم قطعة واحدة إلى ${cfg.k} قطع، ثم تختار قطعة منها وتقسمها إلى ${cfg.k} قطع وهكذا. أيّ عدد من القطع التالية لا يمكن أن تحصل عليه جليلة أبداً؟`,
        promptEn: `Jalila has 1 long string of spaghetti. Each time she breaks 1 piece, it becomes ${cfg.k} pieces. Which of the following numbers of pieces could she NOT get?`,
        visual: {
          component: "MathCard",
          rendererVersion: "1.0.0",
          ariaLabelAr: `كسر كل قطعة إلى ${cfg.k} قطع يزيد المجموع بمقدار ${step}`,
          preserveLtrCoordinates: true,
          data: {
            badgeAr: "قاعدة الزيادة الثابتة",
            badgeEn: "Invariant Remainder",
            lines: [`Start = 1 piece`, `Each break: 1 → ${cfg.k} (+${step} pieces)`, `Which total is IMPOSSIBLE?`],
          },
        },
        options,
        correctOptionId,
        parameters: { mode, k: cfg.k, candidates: options.map((o) => Number(o.canonicalValue)) },
        summaryAr: `كل كسر يزيد عدد القطع بمقدار ${step}، فيبقى باقي قسمة العدد على ${step} مساوياً 1 دائماً؛ والعدد الوحيد الذي يخالف ذلك هو ${cfg.impossible}.`,
        summaryEn: `Every break adds ${step} pieces, so the total is always 1 mod ${step}. Only ${cfg.impossible} fails this.`,
        stepsAr: [
          `نبدأ بقطعة واحدة، وعند تقسيم قطعة إلى ${cfg.k} قطع يزداد العدد الكلي بمقدار ${cfg.k} − 1 = ${step}.`,
          `إذن أي عدد ممكن يجب أن يكون باقي قسمته على ${step} يساوي 1.`,
          `العدد ${cfg.impossible} باقي قسمته على ${step} هو ${cfg.impossible % step} ≠ 1، فهو المستحيل.`,
        ],
        stepsEn: [
          `Each break replaces 1 piece with ${cfg.k}, adding ${step} pieces.`,
          `Every achievable total leaves remainder 1 when divided by ${step}.`,
          `${cfg.impossible} mod ${step} = ${cfg.impossible % step} ≠ 1, so it is impossible.`,
        ],
        hintsAr: [
          `كم قطعة إضافية تزيد عند كسر قطعة واحدة إلى ${cfg.k} قطع؟ (${step} قطع).`,
          `اكتب أول بضعة أعداد ممكنة: 1، ${1 + step}، ${1 + 2 * step}...`,
          `ابحث عن الخيار الذي لا يترك الباقي 1 عند القسمة على ${step}.`,
        ],
        hintsEn: [
          `How many net pieces are added per break? (${step}).`,
          `List the first achievable totals: 1, ${1 + step}, ${1 + 2 * step}, ...`,
          `Find the option whose remainder mod ${step} is NOT 1.`,
        ],
      };
    }

    // Parallel: Kangaroo KSA 2020 Benjamin Q7 (Maryam has s sheets, cuts some into k parts, ends with total)
    const cfg = rng.pick([
      { sheets: 10, k: 5, cuts: 3 }, // official 2020 Q7 => 22 pieces, 3 cuts!
      { sheets: 8, k: 5, cuts: 4 },  // 24 pieces
      { sheets: 12, k: 4, cuts: 5 }, // 27 pieces
      { sheets: 9, k: 6, cuts: 4 },  // 29 pieces
      { sheets: 11, k: 5, cuts: 6 }, // 35 pieces
      { sheets: 7, k: 4, cuts: 6 },  // 25 pieces
    ]);
    const totalPieces = cfg.sheets + cfg.cuts * (cfg.k - 1);
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: cfg.cuts,
      pedagogicalDistractors: [cfg.cuts + 1, cfg.cuts + 2, cfg.cuts - 1, cfg.cuts + 3, cfg.sheets - cfg.cuts],
      minAllowed: 1,
      maxAllowed: cfg.sheets,
    });
    return {
      scenarioId: "parallel_paper_cuts_2020q7",
      promptAr: `لدى مريم ${cfg.sheets} صفحات من الورق. قامت بقص بعض الصفحات إلى ${cfg.k} قطع لكل صفحة، فأصبح لديها إجمالاً ${totalPieces} قطعة من الورق. كم عدد الصفحات التي قصّتها مريم؟`,
      promptEn: `Maryam has ${cfg.sheets} sheets of paper. She cuts some of the sheets into ${cfg.k} parts each, ending up with ${totalPieces} pieces in total. How many sheets did she cut?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `${cfg.sheets} صفحات قص بعضها إلى ${cfg.k} قطع فأصبح المجموع ${totalPieces}`,
        preserveLtrCoordinates: true,
        data: {
          badgeAr: "قصّ الأوراق وحساب الزيادة",
          badgeEn: "Cutting Sheets",
          lines: [`Start: ${cfg.sheets} sheets`, `Each cut sheet: 1 → ${cfg.k} (+${cfg.k - 1})`, `Final total: ${totalPieces} pieces`],
        },
      },
      options,
      correctOptionId,
      parameters: { mode, sheets: cfg.sheets, k: cfg.k, totalPieces },
      summaryAr: `كل صفحة مقصوصة تزيد العدد بـ ${cfg.k - 1}، والزيادة الكلية ${totalPieces - cfg.sheets}، إذن عدد الصفحات المقصوصة = ${totalPieces - cfg.sheets} ÷ ${cfg.k - 1} = ${cfg.cuts}.`,
      summaryEn: `Each cut adds ${cfg.k - 1} pieces. Total gain = ${totalPieces - cfg.sheets}, so cuts = ${cfg.cuts}.`,
      stepsAr: [
        `الزيادة في عدد القطع = ${totalPieces} − ${cfg.sheets} = ${totalPieces - cfg.sheets} قطعة.`,
        `قص صفحة واحدة إلى ${cfg.k} قطع يزيد المجموع بمقدار ${cfg.k} − 1 = ${cfg.k - 1}.`,
        `عدد الصفحات المقصوصة = ${totalPieces - cfg.sheets} ÷ ${cfg.k - 1} = ${cfg.cuts}.`,
      ],
      stepsEn: [
        `Net increase = ${totalPieces} - ${cfg.sheets} = ${totalPieces - cfg.sheets}.`,
        `Each cut sheet adds ${cfg.k - 1} to the count.`,
        `Number of cut sheets = ${totalPieces - cfg.sheets} ÷ ${cfg.k - 1} = ${cfg.cuts}.`,
      ],
      hintsAr: [
        `كم قطعةً تزيد عن العدد الأصلي عندما تقص صفحة واحدة إلى ${cfg.k} قطع؟`,
        `اطرح ${cfg.sheets} من ${totalPieces} لمعرفة الزيادة الكلية.`,
        `اقسم الزيادة الكلية على ${cfg.k - 1}.`,
      ],
      hintsEn: [
        `Cutting 1 sheet into ${cfg.k} pieces increases the total by ${cfg.k - 1}.`,
        `Subtract ${cfg.sheets} from ${totalPieces}.`,
        `Divide the difference by ${cfg.k - 1}.`,
      ],
    };
  },
  solve(p) {
    const k = Number(p.k);
    if (p.mode === "official") {
      const step = k - 1;
      const cands = p.candidates as number[];
      const imp = cands.find((c) => c % step !== 1);
      return String(imp ?? -1);
    }
    return String((Number(p.totalPieces) - Number(p.sheets)) / (k - 1));
  },
});

// Source: Kangaroo KSA 2021 Benjamin Q6
const KSA_L3_T3_13 = makeKangarooTemplate({
  templateId: "KSA-L3-T3-13",
  axis: "PTH",
  points: 3,
  build(rng) {
    const mode = rng.pick(["official", "parallel"] as const);
    if (mode === "official") {
      const cfg = rng.pick([
        { base: 6, step: 21, rowsUp: 3 },  // official 2021 Q6: 6, 27, 48, 69 => 69!
        { base: 5, step: 18, rowsUp: 3 },  // 5, 23, 41, 59
        { base: 7, step: 24, rowsUp: 3 },  // 7, 31, 55, 79
        { base: 4, step: 19, rowsUp: 4 },  // 4, 23, 42, 61, 80
        { base: 8, step: 22, rowsUp: 3 },  // 8, 30, 52, 74
        { base: 6, step: 25, rowsUp: 3 },  // 6, 31, 56, 81
      ]);
      const row2 = cfg.base + cfg.step;
      const ans = cfg.base + cfg.rowsUp * cfg.step;
      const { options, correctOptionId } = buildFiveNumericOptions({
        rng,
        correct: ans,
        pedagogicalDistractors: [ans - cfg.step, ans + cfg.step, ans - 8, ans + 8, ans - 9],
        minAllowed: 20,
        maxAllowed: 140,
      });
      return {
        scenarioId: "official_cylinder_tape",
        promptAr: `لُفَّ شريط قياس مرقّم (1، 2، 3، ...) بشكل منتظم حول أسطوانة، فوقع العدد ${row2} فوق العدد ${cfg.base} مباشرةً في اللفة الثانية. ما العدد الذي سيقع فوق العدد ${cfg.base} مباشرةً في اللفة رقم ${cfg.rowsUp + 1}؟`,
        promptEn: `A numbered measuring tape (1, 2, 3, ...) is wrapped evenly around a cylinder so that ${row2} sits directly above ${cfg.base} on the 2nd turn. Which number sits directly above ${cfg.base} on turn ${cfg.rowsUp + 1}?`,
        visual: {
          component: "FunctionTable",
          rendererVersion: "1.0.0",
          ariaLabelAr: `جدول لفات شريط القياس حول الأسطوانة بدءاً من ${cfg.base} ثم ${row2}`,
          preserveLtrCoordinates: true,
          data: {
            headers: ["اللفة", "العدد المقابل"],
            rows: [
              [`اللفة ${cfg.rowsUp + 1}`, "?"],
              ["اللفة 2", String(row2)],
              ["اللفة 1", String(cfg.base)],
            ],
            captionAr: "شريط قياس ملفوف بانتظام حول أسطوانة",
            captionEn: "Tape wrapped evenly around a cylinder",
          },
        },
        options,
        correctOptionId,
        parameters: { mode, base: cfg.base, row2, rowsUp: cfg.rowsUp },
        summaryAr: `كل لفة حول الأسطوانة تزيد العدد بمقدار ${row2} − ${cfg.base} = ${cfg.step}، لذا العدد في اللفة ${cfg.rowsUp + 1} هو ${cfg.base} + ${cfg.rowsUp} × ${cfg.step} = ${ans}.`,
        summaryEn: `Each full wrap adds ${row2} - ${cfg.base} = ${cfg.step}, giving ${cfg.base} + ${cfg.rowsUp} × ${cfg.step} = ${ans}.`,
        stepsAr: [
          `الفرق بين كل لفتين متتاليتين = ${row2} − ${cfg.base} = ${cfg.step}.`,
          `ننتقل ${cfg.rowsUp} لفات للأعلى بدءاً من اللفة الأولى.`,
          `العدد المطلوب = ${cfg.base} + ${cfg.rowsUp} × ${cfg.step} = ${ans}.`,
        ],
        stepsEn: [
          `Step per wrap = ${row2} - ${cfg.base} = ${cfg.step}.`,
          `Advance ${cfg.rowsUp} wraps from ${cfg.base}.`,
          `Result = ${cfg.base} + ${cfg.rowsUp} × ${cfg.step} = ${ans}.`,
        ],
        hintsAr: [
          `اطرح العدد في اللفة الأولى (${cfg.base}) من العدد فوقه (${row2}).`,
          `هذا الفرق ثابت بين كل لفة والتي تليها.`,
          `أضف هذا الفرق ${cfg.rowsUp} مرات إلى العدد ${cfg.base}.`,
        ],
        hintsEn: [
          `Subtract ${cfg.base} from ${row2} to find the circumference step.`,
          `Every wrap adds that same step.`,
          `Add the step ${cfg.rowsUp} times to ${cfg.base}.`,
        ],
      };
    }

    const cfg = rng.pick([
      { base: 5, step: 16, rowsUp: 4 },
      { base: 8, step: 19, rowsUp: 3 },
      { base: 4, step: 23, rowsUp: 3 },
      { base: 9, step: 17, rowsUp: 4 },
      { base: 6, step: 22, rowsUp: 4 },
      { base: 7, step: 15, rowsUp: 5 },
    ]);
    const topVal = cfg.base + cfg.rowsUp * cfg.step;
    const ans = cfg.step;
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [ans - 2, ans - 1, ans + 1, ans + 2, Math.floor(topVal / cfg.rowsUp)],
      minAllowed: 8,
      maxAllowed: 35,
    });
    return {
      scenarioId: "parallel_cylinder_find_step",
      promptAr: `لُفَّ شريط قياس مرقّم بانتظام حول أسطوانة. كان العدد ${cfg.base} في اللفة الأولى، ووقع العدد ${topVal} فوقه مباشرةً في اللفة رقم ${cfg.rowsUp + 1}. كم وحدةً يساوي محيط اللفة الواحدة من الشريط؟`,
      promptEn: `A numbered measuring tape is wrapped evenly around a cylinder. Number ${cfg.base} is on turn 1, and ${topVal} lies directly above it on turn ${cfg.rowsUp + 1}. How many units is one full wrap around the cylinder?`,
      visual: {
        component: "FunctionTable",
        rendererVersion: "1.0.0",
        ariaLabelAr: `معرفة محيط اللفة الواحدة من اللفة الأولى ${cfg.base} واللفة ${cfg.rowsUp + 1} (${topVal})`,
        preserveLtrCoordinates: true,
        data: {
          headers: ["اللفة", "العدد"],
          rows: [
            [`اللفة ${cfg.rowsUp + 1}`, String(topVal)],
            ["اللفة 1", String(cfg.base)],
          ],
          captionAr: "الزيادة في كل لفة متساوية",
          captionEn: "Equal increase per wrap",
        },
      },
      options,
      correctOptionId,
      parameters: { mode, base: cfg.base, topVal, rowsUp: cfg.rowsUp },
      summaryAr: `الزيادة خلال ${cfg.rowsUp} لفات هي ${topVal} − ${cfg.base} = ${topVal - cfg.base}، إذن اللفة الواحدة = ${topVal - cfg.base} ÷ ${cfg.rowsUp} = ${ans}.`,
      summaryEn: `Total increase across ${cfg.rowsUp} wraps is ${topVal - cfg.base}, so 1 wrap = ${ans}.`,
      stepsAr: [
        `الفرق بين العدد العلوي والسفلي = ${topVal} − ${cfg.base} = ${topVal - cfg.base}.`,
        `عدد اللفات بينهما = ${cfg.rowsUp}.`,
        `محيط اللفة الواحدة = ${topVal - cfg.base} ÷ ${cfg.rowsUp} = ${ans}.`,
      ],
      stepsEn: [
        `Difference = ${topVal} - ${cfg.base} = ${topVal - cfg.base}.`,
        `Number of wraps between them = ${cfg.rowsUp}.`,
        `Units per wrap = ${topVal - cfg.base} ÷ ${cfg.rowsUp} = ${ans}.`,
      ],
      hintsAr: [
        `احسب الفرق بين ${topVal} و${cfg.base}.`,
        `كم لفة كاملة تفصل اللفة الأولى عن اللفة ${cfg.rowsUp + 1}؟ (${cfg.rowsUp}).`,
        `اقسم الفرق على ${cfg.rowsUp}.`,
      ],
      hintsEn: [
        `Compute ${topVal} - ${cfg.base}.`,
        `Count the gaps between turn 1 and turn ${cfg.rowsUp + 1} (${cfg.rowsUp}).`,
        `Divide the difference by ${cfg.rowsUp}.`,
      ],
    };
  },
  solve(p) {
    if (p.mode === "official") {
      const base = Number(p.base);
      const step = Number(p.row2) - base;
      return String(base + Number(p.rowsUp) * step);
    }
    return String((Number(p.topVal) - Number(p.base)) / Number(p.rowsUp));
  },
});

// Source: Kangaroo KSA 2020 Benjamin Q2 & Kangaroo KSA 2020 Benjamin Q9
const KSA_L3_T3_14 = makeKangarooTemplate({
  templateId: "KSA-L3-T3-14",
  axis: "NUM",
  points: 3,
  build(rng) {
    const mode = rng.pick(["official", "parallel"] as const);
    if (mode === "official") {
      // 2020 Q2: Walking from Atown to Betown, 5 signposts, 4 have sum D, 1 is wrong!
      const cfg = rng.pick([
        { D: 11, goods: [[2, 9], [3, 8], [5, 6], [8, 3]], bad: [9, 4] },   // official 2020 Q2!
        { D: 15, goods: [[3, 12], [5, 10], [7, 8], [11, 4]], bad: [12, 5] },
        { D: 18, goods: [[4, 14], [6, 12], [9, 9], [13, 5]], bad: [14, 6] },
        { D: 20, goods: [[3, 17], [8, 12], [11, 9], [16, 4]], bad: [15, 7] },
        { D: 14, goods: [[2, 12], [5, 9], [6, 8], [10, 4]], bad: [11, 5] },
        { D: 24, goods: [[5, 19], [9, 15], [13, 11], [18, 6]], bad: [17, 9] },
      ]);
      const fmtAr = (p: number[]) => `أ: ${p[0]} كم ، ب: ${p[1]} كم`;
      const fmtEn = (p: number[]) => `A: ${p[0]} km, B: ${p[1]} km`;
      const { options, correctOptionId } = buildFiveChoiceOptions({
        rng,
        correct: {
          canonicalValue: `${cfg.bad[0]},${cfg.bad[1]}`,
          labelAr: fmtAr(cfg.bad),
          labelEn: fmtEn(cfg.bad),
        },
        distractors: cfg.goods.map((g) => ({
          canonicalValue: `${g[0]},${g[1]}`,
          labelAr: fmtAr(g),
          labelEn: fmtEn(g),
        })),
      });
      return {
        scenarioId: "official_signposts_2020q2",
        promptAr: `أثناء مشي أميرة على طريق مستقيم من البلدة (أ) إلى البلدة (ب)، مرّت على خمس لوحات إرشادية تبيّن المسافة المتبقية إلى كلتا البلدتين. إحدى اللوحات الخمس خاطئة؛ فما هي؟`,
        promptEn: `As Amira walks along a straight road from Town A to Town B, she passes five signposts showing distances to both towns. Exactly one signpost is incorrect. Which one is it?`,
        visual: {
          component: "MathCard",
          rendererVersion: "1.0.0",
          ariaLabelAr: "خمس لوحات مسافات بين البلدة أ والبلدة ب",
          preserveLtrCoordinates: true,
          data: {
            badgeAr: "المسافة الكلية ثابتة بين البلدتين",
            badgeEn: "Constant Total Distance",
            lines: ["Town A  ◀───────●───────▶  Town B", "dist(A) + dist(B) = Constant"],
          },
        },
        options,
        correctOptionId,
        parameters: { mode, candidates: options.map((o) => o.canonicalValue) },
        summaryAr: `مجموع المسافتين في اللوحات الصحيحة الأربع ثابت ويساوي ${cfg.D} كم، بينما اللوحة الخاطئة (${fmtAr(cfg.bad)}) مجموعها ${cfg.bad[0] + cfg.bad[1]} كم.`,
        summaryEn: `Four signposts sum to ${cfg.D} km, while the wrong signpost (${fmtEn(cfg.bad)}) sums to ${cfg.bad[0] + cfg.bad[1]} km.`,
        stepsAr: [
          `في أي نقطة على الطريق بين (أ) و(ب)، يجب أن يساوي مجموع المسافتين المسافة الكلية بين البلدتين.`,
          `أربع لوحات تعطي المجموع نفسه ${cfg.D} كم.`,
          `اللوحة (${fmtAr(cfg.bad)}) تعطي ${cfg.bad[0]} + ${cfg.bad[1]} = ${cfg.bad[0] + cfg.bad[1]} ≠ ${cfg.D}، فهي الخاطئة.`,
        ],
        stepsEn: [
          `At any point between A and B, dist(A) + dist(B) equals the total road length.`,
          `Four signposts sum to ${cfg.D} km.`,
          `${cfg.bad[0]} + ${cfg.bad[1]} = ${cfg.bad[0] + cfg.bad[1]} ≠ ${cfg.D}, so it is wrong.`,
        ],
        hintsAr: [
          `اجمع الرقمين المكتوبين على كل لوحة إرشادية.`,
          `المسافة الكلية بين البلدتين لا تتغير وأنت تسير بينهما.`,
          `اختر اللوحة الوحيدة التي يعطي مجموعها عدداً مختلفاً.`,
        ],
        hintsEn: [
          `Add the two distances on each signpost.`,
          `The total distance between A and B must stay constant.`,
          `Pick the only signpost with a different sum.`,
        ],
      };
    }

    // Parallel: Kangaroo KSA 2020 Benjamin Q9 (4 baskets equalize apples)
    const cfg = rng.pick([
      { baskets: [1, 4, 6, 9] },   // official 2020 Q9 => avg 5, move 1+4 = 5!
      { baskets: [2, 5, 7, 10] },  // avg 6, move 1+4 = 5
      { baskets: [1, 3, 8, 12] },  // avg 6, move 2+6 = 8
      { baskets: [3, 5, 10, 14] }, // avg 8, move 2+6 = 8
      { baskets: [2, 6, 9, 15] },  // avg 8, move 1+7 = 8
      { baskets: [4, 7, 11, 14] }, // avg 9, move 2+5 = 7
    ]);
    const avg = cfg.baskets.reduce((s, x) => s + x, 0) / 4;
    const ans = cfg.baskets.reduce((s, x) => s + Math.max(0, x - avg), 0);
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [ans - 2, ans - 1, ans + 1, ans + 2, avg],
      minAllowed: 2,
      maxAllowed: 20,
    });
    return {
      scenarioId: "parallel_baskets_2020q9",
      promptAr: `أربع سلال تحتوي على ${cfg.baskets.join("، ")} تفاحات على التوالي. ما أقل عدد من التفاحات يجب نقله من سلة إلى أخرى لنحصل على العدد نفسه من التفاح في كل سلة؟`,
      promptEn: `Four baskets contain ${cfg.baskets.join(", ")} apples respectively. What is the minimum number of apples that must be moved between baskets so that every basket has the same number of apples?`,
      visual: {
        component: "NumberTiles",
        rendererVersion: "1.0.0",
        ariaLabelAr: `أربع سلال بها ${cfg.baskets.join(" و")} تفاحة`,
        preserveLtrCoordinates: true,
        data: {
          tiles: cfg.baskets.map((v) => ({ text: `${v} 🍎`, tone: "amber" as const })),
          captionAr: "موازنة السلال الأربع بالتساوي",
          captionEn: "Equalize all four baskets",
        },
      },
      options,
      correctOptionId,
      parameters: { mode, baskets: cfg.baskets },
      summaryAr: `متوسط كل سلة = ${avg} تفاحات، والزيادة الكلية فوق المتوسط في السلال الأكبر تساوي ${ans} تفاحات تُنقل إلى السلال الأصغر.`,
      summaryEn: `Each basket needs ${avg} apples. The total excess above ${avg} is ${ans} apples.`,
      stepsAr: [
        `المجموع الكلي = ${cfg.baskets.join(" + ")} = ${avg * 4} تفاحة.`,
        `يجب أن تحتوي كل سلة على ${avg * 4} ÷ 4 = ${avg} تفاحات.`,
        `ننقل الزيادة من السلال التي تزيد على ${avg}: المجموع المنقول = ${ans}.`,
      ],
      stepsEn: [
        `Total apples = ${avg * 4}, so each basket must have ${avg}.`,
        `Sum the excess in baskets above ${avg}: ${ans} apples moved.`,
      ],
      hintsAr: [
        `اجمع عدد التفاحات في السلال الأربع ثم اقسم على 4 لإيجاد نصيب كل سلة.`,
        `احسب كم تفاحة زائدة في السلال التي تفوق المتوسط.`,
        `مجموع تلك الزيادات هو أقل عدد يجب نقله.`,
      ],
      hintsEn: [
        `Find the average number of apples per basket.`,
        `Look at baskets with more than the average.`,
        `Add up their excesses above the average.`,
      ],
    };
  },
  solve(p) {
    if (p.mode === "official") {
      const cands = p.candidates as string[];
      const sums = cands.map((c) => {
        const [a, b] = c.split(",").map(Number);
        return a + b;
      });
      const counts = new Map<number, number>();
      for (let i = 0; i < sums.length; i++) {
        counts.set(sums[i], (counts.get(sums[i]) ?? 0) + 1);
      }
      const idx = sums.findIndex((s) => counts.get(s) === 1);
      return cands[idx] ?? "";
    }
    const baskets = p.baskets as number[];
    const avg = baskets.reduce((s, x) => s + x, 0) / baskets.length;
    return String(baskets.reduce((s, x) => s + Math.max(0, x - avg), 0));
  },
});

// Source: Kangaroo KSA 2025 Benjamin Q10
const KSA_L3_T3_15 = makeKangarooTemplate({
  templateId: "KSA-L3-T3-15",
  axis: "NUM",
  points: 3,
  build(rng) {
    const mode = rng.pick(["official", "parallel"] as const);
    if (mode === "official") {
      const cfg = rng.pick([
        { top: 17, mid: 15, bot: 7 },  // official 2025 Q10 => avg 13, move 2 from mid to bot!
        { top: 20, mid: 17, bot: 8 },  // avg 15, move 2
        { top: 22, mid: 18, bot: 8 },  // avg 16, move 2? wait 48/3=16, mid-avg=2 -> let's vary answers!
        { top: 23, mid: 19, bot: 6 },  // avg 16, move 3
        { top: 25, mid: 20, bot: 3 },  // avg 16, move 4
        { top: 26, mid: 22, bot: 3 },  // avg 17, move 5
        { top: 19, mid: 16, bot: 10 }, // avg 15, move 1
      ]);
      const avg = (cfg.top + cfg.mid + cfg.bot) / 3;
      const ans = cfg.mid - avg;
      const { options, correctOptionId } = buildFiveNumericOptions({
        rng,
        correct: ans,
        pedagogicalDistractors: [ans + 1, ans + 2, ans - 1, cfg.top - avg, avg - cfg.bot],
        minAllowed: 1,
        maxAllowed: 12,
      });
      return {
        scenarioId: "official_bookshelf_2025q10",
        promptAr: `لدى مريم مكتبة بثلاثة رفوف: يحتوي الرف العلوي على ${cfg.top} كتاباً، والرف الأوسط على ${cfg.mid} كتاباً، والرف السفلي على ${cfg.bot} كتب. ترغب مريم أن يكون عدد الكتب متساوياً في جميع الرفوف مع نقل أقل عدد ممكن من الكتب. كم كتاباً يجب أن تنقل من الرف الأوسط إلى الرف السفلي؟`,
        promptEn: `A bookshelf with three shelves has ${cfg.top} books on the top shelf, ${cfg.mid} on the middle shelf, and ${cfg.bot} on the bottom shelf. Maryam wants all shelves to have the same number of books while moving as few books as possible. How many books should she move from the middle shelf to the bottom shelf?`,
        visual: {
          component: "FunctionTable",
          rendererVersion: "1.0.0",
          ariaLabelAr: `ثلاثة رفوف بها ${cfg.top} و${cfg.mid} و${cfg.bot} كتاباً`,
          preserveLtrCoordinates: true,
          data: {
            headers: ["الرف", "عدد الكتب"],
            rows: [
              ["الرف العلوي", String(cfg.top)],
              ["الرف الأوسط", String(cfg.mid)],
              ["الرف السفلي", String(cfg.bot)],
            ],
            captionAr: "توزيع الكتب بالتساوي بأقل عدد نقلات",
            captionEn: "Equalize shelves with fewest moves",
          },
        },
        options,
        correctOptionId,
        parameters: { mode, top: cfg.top, mid: cfg.mid, bot: cfg.bot },
        summaryAr: `المتوسط لكل رف = (${cfg.top} + ${cfg.mid} + ${cfg.bot}) ÷ 3 = ${avg} كتاباً، لذا يُنقل من الرف الأوسط ${cfg.mid} − ${avg} = ${ans} إلى الرف السفلي.`,
        summaryEn: `Target per shelf = ${avg} books. Move ${cfg.mid} - ${avg} = ${ans} from middle to bottom.`,
        stepsAr: [
          `مجموع الكتب = ${cfg.top} + ${cfg.mid} + ${cfg.bot} = ${avg * 3} كتاباً.`,
          `نصيب كل رف = ${avg * 3} ÷ 3 = ${avg} كتاباً.`,
          `الزيادة في الرف الأوسط = ${cfg.mid} − ${avg} = ${ans} تُنقل مباشرةً إلى الرف السفلي.`,
        ],
        stepsEn: [
          `Total books = ${avg * 3}, so each shelf needs ${avg}.`,
          `Middle shelf excess = ${cfg.mid} - ${avg} = ${ans} moved to bottom shelf.`,
        ],
        hintsAr: [
          `احسب أولاً مجموع الكتب الكلي ثم اقسمه على 3.`,
          `قارن عدد كتب الرف الأوسط بالناتج الذي حصلت عليه.`,
          `الزيادة في الرف الأوسط تُنقل إلى الرف السفلي الناقص.`,
        ],
        hintsEn: [
          `Find the average number of books per shelf.`,
          `Compare the middle shelf with that average.`,
          `Move only the excess from the middle shelf to the bottom.`,
        ],
      };
    }

    const cfg = rng.pick([
      { a: 28, b: 19, c: 13 }, // avg 20, total moved = 8
      { a: 34, b: 22, c: 10 }, // avg 22, total moved = 12
      { a: 31, b: 20, c: 9 },  // avg 20, total moved = 11
      { a: 40, b: 26, c: 12 }, // avg 26, total moved = 14
      { a: 37, b: 23, c: 12 }, // avg 24, total moved = 13
      { a: 25, b: 17, c: 9 },  // avg 17, total moved = 8
    ]);
    const avg = (cfg.a + cfg.b + cfg.c) / 3;
    const ans = Math.max(0, cfg.a - avg) + Math.max(0, cfg.b - avg) + Math.max(0, cfg.c - avg);
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [ans - 2, ans - 1, ans + 1, ans + 2, avg],
      minAllowed: 4,
      maxAllowed: 30,
      formatAr: (n) => arCount(n, AR_NOUNS.dinar),
      formatEn: (n) => `${n} Dinars`,
    });
    return {
      scenarioId: "parallel_dinar_jars",
      promptAr: `لدى ثلاثة إخوة حصّالات فيها ${arCount(cfg.a, AR_NOUNS.dinar)} و${arCount(cfg.b, AR_NOUNS.dinar)} و${arCount(cfg.c, AR_NOUNS.dinar)} على التوالي. ما أقل مبلغ يجب نقله بين الحصّالات ليصبح في كل حصّالة المبلغ نفسه؟`,
      promptEn: `Three siblings have jars containing ${cfg.a}, ${cfg.b}, and ${cfg.c} Dinars. What is the minimum total amount of Dinars that must be moved between jars so all three contain the same amount?`,
      visual: {
        component: "FunctionTable",
        rendererVersion: "1.0.0",
        ariaLabelAr: `ثلاث حصالات بها ${cfg.a} و${cfg.b} و${cfg.c} ديناراً`,
        preserveLtrCoordinates: true,
        data: {
          headers: ["الحصالة", "المبلغ (دينار)"],
          rows: [
            ["الأولى", String(cfg.a)],
            ["الثانية", String(cfg.b)],
            ["الثالثة", String(cfg.c)],
          ],
          captionAr: "أقل مبلغ يُنقل لتتساوى الحصالات الثلاث",
          captionEn: "Minimum Dinars moved to equalize",
        },
      },
      options,
      correctOptionId,
      parameters: { mode, a: cfg.a, b: cfg.b, c: cfg.c },
      summaryAr: `المتوسط لكل حصّالة هو ${arCount(avg, AR_NOUNS.dinar)}، ومجموع الزيادات فوق المتوسط يساوي ${arCount(ans, AR_NOUNS.dinar)}.`,
      summaryEn: `Average per jar is ${avg} Dinars. Total excess moved is ${ans} Dinars.`,
      stepsAr: [
        `المجموع الكلي = ${cfg.a} + ${cfg.b} + ${cfg.c} = ${avg * 3} ديناراً، فيكون نصيب كل حصّالة ${avg} ديناراً.`,
        `نجمع الفائض فوق ${avg} في الحصّالات الأكبر فنجد ${ans} ديناراً.`,
      ],
      stepsEn: [
        `Total = ${avg * 3} Dinars → ${avg} per jar.`,
        `Sum of excesses above ${avg} = ${ans} Dinars.`,
      ],
      hintsAr: [
        `احسب متوسط المبلغ في الحصّالة الواحدة.`,
        `احسب الفائض في كل حصّالة تزيد على المتوسط.`,
        `مجموع الفوائض يساوي أقل مبلغ يُنقل.`,
      ],
      hintsEn: [
        `Compute the average per jar.`,
        `Find the excess in jars above the average.`,
        `Sum the excesses.`,
      ],
    };
  },
  solve(p) {
    if (p.mode === "official") {
      const avg = (Number(p.top) + Number(p.mid) + Number(p.bot)) / 3;
      return String(Number(p.mid) - avg);
    }
    const vals = [Number(p.a), Number(p.b), Number(p.c)];
    const avg = (vals[0] + vals[1] + vals[2]) / 3;
    return String(vals.reduce((s, v) => s + Math.max(0, v - avg), 0));
  },
});

export const KSA_L3_TIER3: readonly TemplateGeneratorModule[] = [
  KSA_L3_T3_01,
  KSA_L3_T3_02,
  KSA_L3_T3_03,
  KSA_L3_T3_04,
  KSA_L3_T3_05,
  KSA_L3_T3_06,
  KSA_L3_T3_07,
  KSA_L3_T3_08,
  KSA_L3_T3_09,
  KSA_L3_T3_10,
  KSA_L3_T3_11,
  KSA_L3_T3_12,
  KSA_L3_T3_13,
  KSA_L3_T3_14,
  KSA_L3_T3_15,
] as const;
