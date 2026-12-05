/**
 * SUPER MIND CHALLENGE — Official Kangaroo KSA Bank (2020–2025)
 * Level 2 (Ecolier — Grades 3 & 4 / الصف الثالث والرابع الابتدائي)
 * Tier 4 (Medium — 4 Points): 15 Templates (KSA-L2-T4-01 .. KSA-L2-T4-15)
 *
 * Every template includes:
 * - mode: "authentic" (>= 5 numeric variants preserving official Kangaroo KSA wording)
 * - mode: "parallel"  (>= 5 shifted-ask / parallel-idea variants)
 * - Genuine independent solver recomputing the exact canonical answer from parameters
 * - Spotless Modern Standard Arabic & DINAR-only currency
 */

import type { TemplateGeneratorModule } from "../../../types";
import {
  buildFiveChoiceOptions,
  buildFiveNumericOptions,
  makeKangarooTemplate,
} from "../../upper-factory";
import { AR_NOUNS, arCount } from "../../../arabic-grammar";

function solveOverlapRingsMiddle(
  cardsPool: number[],
  c0: number,
  cLast: number,
  ringSum: number
): number {
  const n = cardsPool.length; // 7 (4 rings) or 5 (3 rings)
  const rest = cardsPool.filter((v) => v !== c0 && v !== cLast);
  const midIdx = (n - 1) / 2;

  function permute(arr: number[], l: number, out: number[]): void {
    if (l === arr.length) {
      const seq = [c0, ...arr, cLast];
      if (n === 7) {
        if (
          seq[0] + seq[1] === ringSum &&
          seq[1] + seq[2] + seq[3] === ringSum &&
          seq[3] + seq[4] + seq[5] === ringSum &&
          seq[5] + seq[6] === ringSum
        ) {
          out.push(seq[midIdx]);
        }
      } else {
        if (
          seq[0] + seq[1] === ringSum &&
          seq[1] + seq[2] + seq[3] === ringSum &&
          seq[3] + seq[4] === ringSum
        ) {
          out.push(seq[midIdx]);
        }
      }
      return;
    }
    for (let i = l; i < arr.length; i++) {
      const copy = [...arr];
      const tmp = copy[l];
      copy[l] = copy[i];
      copy[i] = tmp;
      permute(copy, l + 1, out);
    }
  }

  const hits: number[] = [];
  permute(rest, 0, hits);
  return hits[0];
}

function solveSixWeightsScale(weights: number[], leftFixed: number, rightFixed: number): {
  aside: number;
  panSum: number;
} {
  const rem = weights.filter((w) => w !== leftFixed && w !== rightFixed);
  for (let i = 0; i < rem.length; i++) {
    for (let j = i + 1; j < rem.length; j++) {
      for (let k = 0; k < rem.length; k++) {
        if (k === i || k === j) continue;
        const leftSum = leftFixed + rem[i] + rem[j];
        const rightSum = rightFixed + rem[k];
        if (leftSum === rightSum) {
          const asideIdx = [0, 1, 2, 3].find((idx) => idx !== i && idx !== j && idx !== k)!;
          return { aside: rem[asideIdx], panSum: leftSum };
        }
      }
    }
  }
  return { aside: -1, panSum: -1 };
}

function rulerMeasurableCount(length: number, marks: number[]): number {
  const pts = [0, ...marks, length];
  const diffs = new Set<number>();
  for (let i = 0; i < pts.length; i++) {
    for (let j = i + 1; j < pts.length; j++) {
      const d = Math.abs(pts[j] - pts[i]);
      if (d > 0) diffs.add(d);
    }
  }
  return diffs.size;
}

/* ═══════════════════════════════════════════════════════════════════
   KSA-L2-T4-01
   Source: Kangaroo KSA 2024 Ecolier Q9 (Ahmed & Lara coin-tossing track)
   ═══════════════════════════════════════════════════════════════════ */
const KSA_L2_T4_01 = makeKangarooTemplate({
  templateId: "KSA-L2-T4-01",
  axis: "LOG",
  points: 4,
  build(rng) {
    const mode = rng.bool() ? "authentic" : "parallel";
    const presets = [
      { tosses: 4, fwd: 3, back: 1, p1: 4, p2: 8, maxNum: 12 },   // Official 2024 Q9 (g=2+1=3, purp=5)
      { tosses: 4, fwd: 3, back: 1, p1: 8, p2: 12, maxNum: 12 },  // g=1+0=1, purp=7
      { tosses: 4, fwd: 3, back: 1, p1: 4, p2: 12, maxNum: 12 },  // g=2+0=2, purp=6
      { tosses: 5, fwd: 3, back: 1, p1: 7, p2: 11, maxNum: 15 },  // g=2+1=3, purp=7
      { tosses: 4, fwd: 4, back: 1, p1: 6, p2: 11, maxNum: 16 },  // g=2+1=3, purp=5
    ];
    const p = rng.pick(presets);
    const g1 = (p.tosses * p.fwd - p.p1) / (p.fwd + p.back);
    const g2 = (p.tosses * p.fwd - p.p2) / (p.fwd + p.back);
    const totalGreen = g1 + g2;
    const totalPurple = 2 * p.tosses - totalGreen;
    const ans = mode === "authentic" ? totalGreen : totalPurple;

    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [
        ans - 2,
        ans - 1,
        ans + 1,
        ans + 2,
        mode === "authentic" ? totalPurple : totalGreen,
      ],
      minAllowed: 0,
      maxAllowed: 2 * p.tosses,
      formatAr: (n) => arCount(n, AR_NOUNS.time),
      formatEn: (n) => (n === 1 ? "1 time" : `${n} times`),
    });

    return {
      scenarioId: mode,
      promptAr:
        mode === "authentic"
          ? `يرمي أحمد ولارا قطعةً نقديةً لها وجهان (بنفسجي وأخضر). إذا ظهر الوجه البنفسجي يتقدّم الطفل ${p.fwd} خطواتٍ، وإذا ظهر الوجه الأخضر يعود خطوةً واحدةً للوراء (أو يبقى في البداية). يبدأ كلّ منهما بجوار العدد 1 ويرمي القطعة ${p.tosses} مرّاتٍ. وصلت لارا إلى العدد ${p.p1} ووصل أحمد إلى العدد ${p.p2}. كم مرّةً رأيا الوجه الأخضر معاً؟`
          : `في لعبة رمي القطعة النقدية نفسها (+${p.fwd} للوجه البنفسجي، و−${p.back} للوجه الأخضر)، رمى كلّ من أحمد ولارا القطعة ${p.tosses} مرّاتٍ بدءاً من خانة البداية، فوصلت لارا إلى ${p.p1} وأحمد إلى ${p.p2}. كم مرّةً ظهر الوجه البنفسجي لهما معاً؟`,
      promptEn:
        mode === "authentic"
          ? `Ahmed and Lara toss a coin ${p.tosses} times each from Start. Purple = +${p.fwd} steps, Green = −${p.back} step (or stay at Start). Lara reaches ${p.p1} and Ahmed reaches ${p.p2}. How many times in total did they see the Green side?`
          : `With Purple = +${p.fwd} and Green = −${p.back}, Ahmed and Lara each toss ${p.tosses} times. Lara ends at ${p.p1} and Ahmed at ${p.p2}. How many times in total did they see the Purple side?`,
      visual: {
        component: "CoinTrack",
        rendererVersion: "1.0.0",
        ariaLabelAr: `مسار مرقّم من 1 إلى ${p.maxNum} مع علامتي لارا عند ${p.p1} وأحمد عند ${p.p2}`,
        preserveLtrCoordinates: true,
        data: {
          maxNum: p.maxNum,
          markers: [
            { pos: p.p1, label: "لارا" },
            { pos: p.p2, label: "أحمد" },
          ],
          ruleLineAr: `بنفسجي = +${p.fwd} ، أخضر = −${p.back} • لكلّ طفل ${p.tosses} رميات`,
          ruleLineEn: `Purple = +${p.fwd}, Green = −${p.back} • ${p.tosses} tosses each`,
        },
      },
      options,
      correctOptionId,
      parameters: { mode, tosses: p.tosses, fwd: p.fwd, back: p.back, p1: p.p1, p2: p.p2 },
      summaryAr: `رأت لارا الوجه الأخضر ${g1} مرّةً والبنفسجي ${p.tosses - g1}، ورأى أحمد الأخضر ${g2} والبنفسجي ${
        p.tosses - g2
      }، فيكون الإجمالي المطلوب ${arCount(ans, AR_NOUNS.time)}.`,
      summaryEn: `Lara: ${p.tosses - g1} Purple & ${g1} Green; Ahmed: ${p.tosses - g2} Purple & ${g2} Green → total = ${ans}.`,
      stepsAr: [
        `لو كانت كلّ رميات الطفل بنفسجيةً لوصل إلى ${p.tosses} × ${p.fwd} = ${p.tosses * p.fwd}.`,
        `كلّ رميةٍ خضراء تُنقص الموقع بمقدار ${p.fwd} + ${p.back} = ${p.fwd + p.back} مقارنةً بالرمية البنفسجية.`,
        `إذن لارا رأت الأخضر (${p.tosses * p.fwd} − ${p.p1}) ÷ ${p.fwd + p.back} = ${g1}، وأحمد رآه ${g2}.`,
        mode === "authentic"
          ? `مجموع مرّات الوجه الأخضر = ${g1} + ${g2} = ${totalGreen}.`
          : `مجموع مرّات الوجه البنفسجي = ${2 * p.tosses} − ${totalGreen} = ${totalPurple}.`,
      ],
      stepsEn: [
        `All Purple would reach ${p.tosses * p.fwd}; each Green reduces final position by ${p.fwd + p.back}.`,
        `Green counts: ${g1} and ${g2}; answer = ${ans}.`,
      ],
      hintsAr: [
        `جرّب حالات عدد مرّات الوجه البنفسجي والأخضر من أصل ${p.tosses} رمياتٍ لكلّ طفلٍ.`,
        `لارا وصلت إلى ${p.p1}: كم مرّةً تقدّمت (+${p.fwd}) وكم مرّةً تراجعت (−${p.back})؟`,
        `كرّر الأمر نفسه لأحمد (${p.p2}) ثمّ اجمع النتيجتين.`,
      ],
      hintsEn: [
        `Find the split of ${p.tosses} tosses into +${p.fwd} and −${p.back} for Lara (${p.p1}).`,
        `Do the same for Ahmed (${p.p2}).`,
        `Add both children's counts together.`,
      ],
    };
  },
  solve(p) {
    const tosses = Number(p.tosses);
    const fwd = Number(p.fwd);
    const back = Number(p.back);
    const p1 = Number(p.p1);
    const p2 = Number(p.p2);
    const g1 = (tosses * fwd - p1) / (fwd + back);
    const g2 = (tosses * fwd - p2) / (fwd + back);
    return p.mode === "authentic" ? String(g1 + g2) : String(2 * tosses - (g1 + g2));
  },
});

/* ═══════════════════════════════════════════════════════════════════
   KSA-L2-T4-02
   Source: Kangaroo KSA 2024 Ecolier Q12 (Peter the Penguin shares fish)
   ═══════════════════════════════════════════════════════════════════ */
const KSA_L2_T4_02 = makeKangarooTemplate({
  templateId: "KSA-L2-T4-02",
  axis: "NUM",
  points: 4,
  build(rng) {
    const mode = rng.bool() ? "authentic" : "parallel";
    const authPresets = [
      { big: 5, small: 4, eaten1: 26, days: 6 }, // Official 2024 Q12 -> 28
      { big: 5, small: 4, eaten1: 23, days: 5 }, // 22
      { big: 5, small: 3, eaten1: 22, days: 6 }, // 26
      { big: 7, small: 4, eaten1: 26, days: 5 }, // 29
      { big: 6, small: 5, eaten1: 27, days: 5 }, // 28
    ];
    const parPresets = [
      { big: 5, small: 4, eaten1: 31, days: 7 }, // 7*9 - 31 = 32
      { big: 6, small: 4, eaten1: 36, days: 7 }, // 7*10 - 36 = 34
      { big: 5, small: 3, eaten1: 28, days: 7 }, // 7*8 - 28 = 28
      { big: 7, small: 3, eaten1: 38, days: 7 }, // 7*10 - 38 = 32
      { big: 6, small: 5, eaten1: 42, days: 8 }, // 8*11 - 42 = 46
    ];
    const p = rng.pick(mode === "authentic" ? authPresets : parPresets);
    const daily = p.big + p.small;
    const ans = p.days * daily - p.eaten1;

    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [ans - 6, ans - 3, ans + 3, ans + 6, p.eaten1],
      minAllowed: 10,
      maxAllowed: ans + 20,
    });

    return {
      scenarioId: mode,
      promptAr:
        mode === "authentic"
          ? `يذهب البطريق بيتر للصيد كلّ يومٍ ويُحضِر ${daily} أسماكٍ لفرخيه؛ فيعطي كلّ يومٍ ${p.big} سمكاتٍ للفرخ الذي يراه أوّلاً و${p.small} سمكاتٍ للفرخ الثاني. خلال الأيّام الماضية أكل أحد الفرخين ${p.eaten1} سمكةً. كم سمكةً أكل الفرخ الآخر؟`
          : `يُحضِر البطريق بيتر ${daily} أسماكٍ يوميّاً لفرخيه (${p.big} لأحدهما و${p.small} للآخر). خلال ${p.days} أيّامٍ متتاليةٍ أكل أحد الفرخين ${p.eaten1} سمكةً. كم سمكةً أكل الفرخ الآخر خلال الأيّام نفسها؟`,
      promptEn:
        mode === "authentic"
          ? `Peter the penguin brings ${daily} fish daily for his 2 chicks: ${p.big} to the first chick he sees and ${p.small} to the second. Over the last few days, one chick ate ${p.eaten1} fish. How many fish did the other chick eat?`
          : `Peter brings ${daily} fish daily for his 2 chicks (${p.big} and ${p.small}). Over ${p.days} days, one chick ate ${p.eaten1} fish. How many fish did the other chick eat?`,
      visual: {
        component: "FunctionTable",
        rendererVersion: "1.0.0",
        ariaLabelAr: `جدول توزيع ${daily} أسماك يومياً بين فرخي البطريق`,
        preserveLtrCoordinates: true,
        data: {
          headers: ["اليومي للفرخ الأوّل", "اليومي للفرخ الثاني", "إجمالي اليوم", "ما أكله أحد الفرخين"],
          rows: [[`${p.big} سمكات`, `${p.small} سمكات`, `${daily} سمكات`, `${p.eaten1} سمكة`]],
          captionAr:
            mode === "authentic"
              ? "أوجد عدد الأسماك التي أكلها الفرخ الآخر"
              : `عدد الأيّام = ${p.days} أيّام`,
          captionEn:
            mode === "authentic" ? "Find fish eaten by the other chick" : `Total days = ${p.days}`,
        },
      },
      options,
      correctOptionId,
      parameters: {
        mode,
        big: p.big,
        small: p.small,
        eaten1: p.eaten1,
        days: mode === "parallel" ? p.days : 0,
      },
      summaryAr: `عدد الأيّام هو ${p.days}، فيكون مجموع الأسماك التي اصطادها بيتر = ${p.days} × ${daily} = ${
        p.days * daily
      }، إذن أكل الفرخ الآخر ${p.days * daily} − ${p.eaten1} = ${ans} سمكةً.`,
      summaryEn: `Total days = ${p.days}, total fish = ${p.days * daily}, so the other chick ate ${p.days * daily} − ${p.eaten1} = ${ans}.`,
      stepsAr:
        mode === "authentic"
          ? [
              `نبحث عن الطريقة الوحيدة لتكوين ${p.eaten1} من جمع أعداد ${p.big} و${p.small}.`,
              `نجد أنّ مجموع الأيّام يجب أن يساوي ${p.days} أيّامٍ.`,
              `إجمالي الأسماك في ${p.days} أيّام = ${p.days} × ${daily} = ${p.days * daily}.`,
              `ما أكله الفرخ الآخر = ${p.days * daily} − ${p.eaten1} = ${ans} سمكةً.`,
            ]
          : [
              `إجمالي الأسماك التي أحضرها بيتر في ${p.days} أيّام = ${p.days} × ${daily} = ${p.days * daily}.`,
              `ما أكله الفرخ الآخر = ${p.days * daily} − ${p.eaten1} = ${ans} سمكةً.`,
            ],
      stepsEn: [
        `Total fish over ${p.days} days = ${p.days} × ${daily} = ${p.days * daily}.`,
        `Other chick ate ${p.days * daily} − ${p.eaten1} = ${ans}.`,
      ],
      hintsAr: [
        mode === "authentic"
          ? `فكّر: كيف يمكن كتابة العدد ${p.eaten1} كمجموع مضاعفٍ لـ ${p.big} ومضاعفٍ لـ ${p.small}؟`
          : `اضرب إجمالي أسماك اليوم الواحد (${daily}) في عدد الأيّام (${p.days}).`,
        "بعد معرفة عدد الأيّام الكلي، احسب مجموع كلّ الأسماك التي اصطادها بيتر.",
        `اطرح ${p.eaten1} من المجموع الكلي للأسماك.`,
      ],
      hintsEn: [
        mode === "authentic"
          ? `Write ${p.eaten1} as a sum of ${p.big}s and ${p.small}s to find the number of days.`
          : `Multiply ${daily} fish/day by ${p.days} days.`,
        `Subtract ${p.eaten1} from the total fish.`,
        "Double-check by summing both chicks' fish.",
      ],
    };
  },
  solve(p) {
    const big = Number(p.big);
    const small = Number(p.small);
    const eaten1 = Number(p.eaten1);
    const daily = big + small;
    if (p.mode === "parallel") {
      return String(Number(p.days) * daily - eaten1);
    }
    for (let x = 0; x * big <= eaten1; x++) {
      const rem = eaten1 - x * big;
      if (rem % small === 0) {
        const y = rem / small;
        return String(x * small + y * big);
      }
    }
    return "0";
  },
});

/* ═══════════════════════════════════════════════════════════════════
   KSA-L2-T4-03
   Source: Kangaroo KSA 2024 Ecolier Q13 (7 cards in 4 overlapping rings)
   ═══════════════════════════════════════════════════════════════════ */
const KSA_L2_T4_03 = makeKangarooTemplate({
  templateId: "KSA-L2-T4-03",
  axis: "LOG",
  points: 4,
  build(rng) {
    const mode = rng.bool() ? "authentic" : "parallel";
    const authPresets = [
      { pool: [1, 2, 3, 4, 5, 6, 7], c0: 6, cLast: 3, ringSum: 10 }, // Official 2024 Q13 -> 1
      { pool: [1, 2, 3, 4, 5, 6, 7], c0: 4, cLast: 5, ringSum: 11 }, // 3
      { pool: [1, 2, 3, 4, 5, 6, 7], c0: 7, cLast: 4, ringSum: 9 },  // 1
      { pool: [2, 3, 4, 5, 6, 7, 8], c0: 5, cLast: 6, ringSum: 13 }, // 2
      { pool: [2, 3, 4, 5, 6, 7, 8], c0: 8, cLast: 5, ringSum: 12 }, // 2
    ];
    const parPresets = [
      { pool: [1, 2, 3, 4, 5], c0: 5, cLast: 3, ringSum: 7 },         // 1
      { pool: [1, 2, 3, 4, 5], c0: 5, cLast: 4, ringSum: 6 },         // 3
      { pool: [2, 4, 6, 8, 10], c0: 10, cLast: 6, ringSum: 14 },      // 2
      { pool: [2, 4, 6, 8, 10], c0: 10, cLast: 8, ringSum: 12 },      // 6
      { pool: [3, 6, 9, 12, 15], c0: 15, cLast: 9, ringSum: 21 },     // 3
    ];
    const p = rng.pick(mode === "authentic" ? authPresets : parPresets);
    const ans = solveOverlapRingsMiddle(p.pool, p.c0, p.cLast, p.ringSum);
    const ringCount = p.pool.length === 7 ? 4 : 3;

    const cards =
      p.pool.length === 7
        ? [String(p.c0), "", "", "?", "", "", String(p.cLast)]
        : [String(p.c0), "", "?", "", String(p.cLast)];

    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: p.pool.filter((v) => v !== ans && v !== p.c0 && v !== p.cLast),
      minAllowed: 1,
      maxAllowed: Math.max(...p.pool) + 2,
    });

    const poolDesc = p.pool.join("، ");

    return {
      scenarioId: mode,
      promptAr: `وُضِعت البطاقات (${poolDesc}) في ${ringCount} حلقاتٍ متداخلةٍ كما في الشكل بحيث يكون مجموع الأعداد داخل كلّ حلقةٍ مساوياً للعدد ${p.ringSum}. ما العدد الموجود تحت علامة الاستفهام (؟)؟`,
      promptEn: `Cards (${p.pool.join(", ")}) are placed in ${ringCount} overlapping rings so the sum inside every ring is ${p.ringSum}. What number is under the question mark (?)?`,
      visual: {
        component: "OverlapRings",
        rendererVersion: "1.0.0",
        ariaLabelAr: `${ringCount} حلقاتٍ متداخلةٍ تحتوي البطاقات والعدد ${p.c0} يساراً و${p.cLast} يميناً وعلامة استفهام في الوسط`,
        preserveLtrCoordinates: true,
        data: {
          cards,
          ringSumLabel: `مجموع كل حلقة = ${p.ringSum}`,
          captionAr: `البطاقات: ${poolDesc}`,
          captionEn: `Cards: ${p.pool.join(", ")}`,
        },
      },
      options,
      correctOptionId,
      parameters: { mode, pool: p.pool, c0: p.c0, cLast: p.cLast, ringSum: p.ringSum },
      summaryAr: `من الحلقتين الطرفيتين نجد البطاقتين المجاورتين للأطراف (${p.ringSum - p.c0} و${
        p.ringSum - p.cLast
      })، ومن تداخل الحلقات الداخلية يتحتّم أن تكون البطاقة الوسطى (؟) = ${ans}.`,
      summaryEn: `The outer rings fix the adjacent cards as ${p.ringSum - p.c0} and ${p.ringSum - p.cLast}, forcing the middle card ? = ${ans}.`,
      stepsAr: [
        `في الحلقة اليسرى: البطاقة الثانية = ${p.ringSum} − ${p.c0} = ${p.ringSum - p.c0}.`,
        `في الحلقة اليمنى: البطاقة قبل الأخيرة = ${p.ringSum} − ${p.cLast} = ${p.ringSum - p.cLast}.`,
        p.pool.length === 5
          ? `في الحلقة الوسطى: ? = ${p.ringSum} − (${p.ringSum - p.c0} + ${p.ringSum - p.cLast}) = ${ans}.`
          : `البطاقات الثلاث المتبقية توزّع على الحلقتين الداخليتين، والتقاطع الوحيد المشترك بينهما يعطي ? = ${ans}.`,
      ],
      stepsEn: [
        `Outer rings fix the two neighbor cards: ${p.ringSum - p.c0} and ${p.ringSum - p.cLast}.`,
        `Solving the inner ring sum(s) uniquely yields ? = ${ans}.`,
      ],
      hintsAr: [
        "ابدأ دائماً بالحلقتين في أقصى اليسار وأقصى اليمين لأنّ كلّ منهما تحتوي بطاقتين فقط.",
        `أوجد قيمة البطاقة بجانب ${p.c0} وقيمة البطاقة بجانب ${p.cLast}.`,
        "تذكّر أنّ كلّ بطاقةٍ تُستخدم مرّةً واحدةً فقط.",
      ],
      hintsEn: [
        "Start with the two outer rings (only 2 cards each).",
        `Subtract ${p.c0} and ${p.cLast} from ${p.ringSum}.`,
        "Use the remaining unused cards to fill the middle.",
      ],
    };
  },
  solve(p) {
    return String(
      solveOverlapRingsMiddle(
        p.pool as number[],
        Number(p.c0),
        Number(p.cLast),
        Number(p.ringSum)
      )
    );
  },
});

/* ═══════════════════════════════════════════════════════════════════
   KSA-L2-T4-04
   Source: Kangaroo KSA 2024 Ecolier Q15 (Ahmed flips numbered sheet & cuts 4 cards)
   ═══════════════════════════════════════════════════════════════════ */
const KSA_L2_T4_04 = makeKangarooTemplate({
  templateId: "KSA-L2-T4-04",
  axis: "SPA",
  points: 4,
  build(rng) {
    const mode = rng.bool() ? "authentic" : "parallel";
    // Horizontal flip of 2x2: front [f0, f1, f2, f3] <-> back [b0, b1, b2, b3]
    // Pairs: (f0, b1), (f1, b0), (f2, b3), (f3, b2)
    const authPresets = [
      { front: [1, 2, 4, 3], back: [6, 7, 8, 5], shownBack: [5, 6] }, // Official 2024 Q15 -> hidden front are opp 7(1) & 8(3) -> sum 4
      { front: [1, 2, 4, 3], back: [5, 8, 6, 7], shownBack: [5, 7] }, // opp 8(1) & 6(3) -> 4
      { front: [2, 3, 1, 4], back: [7, 5, 6, 8], shownBack: [7, 8] }, // opp 5(2) & 6(4) -> 6
      { front: [3, 1, 2, 4], back: [8, 6, 5, 7], shownBack: [6, 5] }, // opp 8(1) & 7(2) -> 3
      { front: [4, 2, 3, 1], back: [5, 7, 8, 6], shownBack: [5, 6] }, // opp 7(4) & 8(1) -> 5
    ];
    const parPresets = [
      { front: [1, 2, 4, 3], back: [6, 7, 8, 5], shownFront: [1, 2] }, // hidden back are opp 4(5) & 3(8) -> 13
      { front: [1, 2, 4, 3], back: [5, 8, 6, 7], shownFront: [2, 3] }, // opp 1(8) & 4(7) -> 15
      { front: [2, 3, 1, 4], back: [7, 5, 6, 8], shownFront: [2, 4] }, // opp 3(7) & 1(8) -> 15
      { front: [3, 1, 2, 4], back: [8, 6, 5, 7], shownFront: [1, 4] }, // opp 3(6) & 2(7) -> 13
      { front: [4, 2, 3, 1], back: [5, 7, 8, 6], shownFront: [4, 3] }, // opp 2(5) & 1(8) -> 13
    ];

    if (mode === "authentic") {
      const p = rng.pick(authPresets);
      const pairs: [number, number][] = [
        [p.front[0], p.back[1]],
        [p.front[1], p.back[0]],
        [p.front[2], p.back[3]],
        [p.front[3], p.back[2]],
      ];
      const hiddenPairs = pairs.filter((pr) => !p.shownBack.includes(pr[1]));
      const ans = hiddenPairs[0][0] + hiddenPairs[1][0];

      const { options, correctOptionId } = buildFiveNumericOptions({
        rng,
        correct: ans,
        pedagogicalDistractors: [ans - 1, ans + 1, ans + 2, ans + 3, 10 - ans],
        minAllowed: 2,
        maxAllowed: 10,
      });

      return {
        scenarioId: "authentic",
        promptAr: `كتب أحمد الأعداد 1 إلى 4 على الوجه الداكن لورقةٍ، ثمّ قلبها أفقياً إلى اليمين وكتب الأعداد 5 إلى 8 على الوجه الأبيض كما في الشكل. بعد ذلك قصّ الورقة إلى 4 بطاقاتٍ ووضعها في صفٍّ واحدٍ فظهر الوجهان البيضاوان (${p.shownBack[0]} و${p.shownBack[1]}) والوجهان الداكنان (؟ و؟). ما مجموع العددين اللذين تمثّلهما علامتا الاستفهام؟`,
        promptEn: `Ahmed writes 1–4 on the dark side of a sheet, flips it horizontally, and writes 5–8 on the white side as shown. He cuts it into 4 cards in a row showing white faces ${p.shownBack[0]}, ${p.shownBack[1]} and two dark ? faces. What is the sum of the two ? numbers?`,
        visual: {
          component: "FlipCardSheet",
          rendererVersion: "1.0.0",
          ariaLabelAr: "ورقة 2×2 على وجهها الداكن 1 إلى 4 وعلى خلفها 5 إلى 8 مع صف البطاقات الأربع",
          preserveLtrCoordinates: true,
          data: {
            front: p.front.map(String) as [string, string, string, string],
            back: p.back.map(String) as [string, string, string, string],
            rowCards: [
              { text: "?", dark: true },
              { text: String(p.shownBack[0]), dark: false },
              { text: "?", dark: true },
              { text: String(p.shownBack[1]), dark: false },
            ],
            captionAr: "قلب أفقي ↷ ثم قصّ إلى 4 بطاقات",
            captionEn: "Horizontal flip ↷ then cut into 4 cards",
          },
        },
        options,
        correctOptionId,
        parameters: { mode: "authentic", front: p.front, back: p.back, shown: p.shownBack },
        summaryAr: `البطاقتان اللتان ظهرتا بالوجه الداكن (؟) هما البطاقتان المقابلتان للعددين ${hiddenPairs[0][1]} و${hiddenPairs[1][1]}، أي العددين ${hiddenPairs[0][0]} و${hiddenPairs[1][0]} ومجموعهما ${ans}.`,
        summaryEn: `The two dark ? cards are opposite ${hiddenPairs[0][1]} and ${hiddenPairs[1][1]}, namely ${hiddenPairs[0][0]} and ${hiddenPairs[1][0]}, summing to ${ans}.`,
        stepsAr: [
          `عند قلب الورقة أفقياً يتبادل العمود الأيمن والأيسر: ${p.front[0]} خلفه ${p.back[1]}، و${p.front[1]} خلفه ${p.back[0]}، و${p.front[2]} خلفه ${p.back[3]}، و${p.front[3]} خلفه ${p.back[2]}.`,
          `البطاقتان الظاهرتان هما ${p.shownBack[0]} و${p.shownBack[1]}، لذا فالمتبقيتان تحملان على الوجه الداكن ${hiddenPairs[0][0]} و${hiddenPairs[1][0]}.`,
          `المجموع = ${hiddenPairs[0][0]} + ${hiddenPairs[1][0]} = ${ans}.`,
        ],
        stepsEn: [
          `Horizontal flip pairs: (${p.front[0]},${p.back[1]}), (${p.front[1]},${p.back[0]}), (${p.front[2]},${p.back[3]}), (${p.front[3]},${p.back[2]}).`,
          `Remaining dark faces are ${hiddenPairs[0][0]} and ${hiddenPairs[1][0]}, sum = ${ans}.`,
        ],
        hintsAr: [
          "عند قلب الورقة أفقياً من اليسار إلى اليمين، يصبح العمود الأيمن في اليسار والعمود الأيسر في اليمين.",
          "اكتب أزواج الوجهين المتقابلين لكلّ بطاقةٍ من البطاقات الأربع.",
          `استبعد البطاقتين اللتين عليهما ${p.shownBack[0]} و${p.shownBack[1]} ثم اجمع الوجهين الداكنين للبطاقتين الباقيتين.`,
        ],
        hintsEn: [
          "Flipping horizontally swaps left and right columns while keeping top/bottom rows.",
          "List the 4 (dark, white) pairs.",
          `Exclude cards ${p.shownBack[0]} and ${p.shownBack[1]}, then sum the other two dark numbers.`,
        ],
      };
    }

    const p = rng.pick(parPresets);
    const pairs: [number, number][] = [
      [p.front[0], p.back[1]],
      [p.front[1], p.back[0]],
      [p.front[2], p.back[3]],
      [p.front[3], p.back[2]],
    ];
    const hiddenPairs = pairs.filter((pr) => !p.shownFront.includes(pr[0]));
    const ans = hiddenPairs[0][1] + hiddenPairs[1][1];

    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [ans - 2, ans - 1, ans + 1, ans + 2, 26 - ans],
      minAllowed: 9,
      maxAllowed: 17,
    });

    return {
      scenarioId: "parallel",
      promptAr: `بعد قلب الورقة أفقياً وكتابة الأعداد 5 إلى 8 على الوجه الأبيض ثم قصّها إلى 4 بطاقاتٍ، ظهرت بطاقتان بالوجه الداكن (${p.shownFront[0]} و${p.shownFront[1]}) وبطاقتان بالوجه الأبيض (؟ و؟). ما مجموع العددين المخفيين تحت علامتي الاستفهام على الوجه الأبيض؟`,
      promptEn: `After flipping horizontally and cutting the 4 cards, two dark faces (${p.shownFront[0]}, ${p.shownFront[1]}) and two white ? faces are shown. What is the sum of the two white ? numbers?`,
      visual: {
        component: "FlipCardSheet",
        rendererVersion: "1.0.0",
        ariaLabelAr: "ورقة 2×2 مقلوبة أفقياً ثم مقصوصة إلى 4 بطاقات مع وجهين داكنين ظاهرين ووجهين أبيضين مجهولين",
        preserveLtrCoordinates: true,
        data: {
          front: p.front.map(String) as [string, string, string, string],
          back: p.back.map(String) as [string, string, string, string],
          rowCards: [
            { text: String(p.shownFront[0]), dark: true },
            { text: "?", dark: false },
            { text: String(p.shownFront[1]), dark: true },
            { text: "?", dark: false },
          ],
          captionAr: "أوجد مجموع العددين على الوجه الأبيض (؟)",
          captionEn: "Find sum of the two white ? faces",
        },
      },
      options,
      correctOptionId,
      parameters: { mode: "parallel", front: p.front, back: p.back, shown: p.shownFront },
      summaryAr: `البطاقتان المتبقيتان هما المقابلتان للوجهين الداكنين ${hiddenPairs[0][0]} و${hiddenPairs[1][0]}، وعلى وجهيهما الأبيضين العددان ${hiddenPairs[0][1]} و${hiddenPairs[1][1]} ومجموعهما ${ans}.`,
      summaryEn: `The two remaining cards have white faces ${hiddenPairs[0][1]} and ${hiddenPairs[1][1]}, summing to ${ans}.`,
      stepsAr: [
        `نحدّد أزواج الوجهين المتقابلين بعد القلب الأفقي.`,
        `البطاقتان غير الظاهرتين من الوجه الداكن هما ${hiddenPairs[0][0]} و${hiddenPairs[1][0]}، ويقابلهما على الوجه الأبيض ${hiddenPairs[0][1]} و${hiddenPairs[1][1]}.`,
        `المجموع = ${hiddenPairs[0][1]} + ${hiddenPairs[1][1]} = ${ans}.`,
      ],
      stepsEn: [
        `Find the 4 opposite pairs after horizontal flip.`,
        `Sum the white faces of the two cards not showing ${p.shownFront[0]} or ${p.shownFront[1]}: ${ans}.`,
      ],
      hintsAr: [
        "القلب الأفقي يبدّل اليسار باليمين فقط، ويبقي الصفّ العلوي في الأعلى والسفلي في الأسفل.",
        "حدّد أيّ عددين من 5 إلى 8 يقعان خلف البطاقتين الظاهرتين.",
        "اجمع العددين الباقيين من (5، 6، 7، 8).",
      ],
      hintsEn: [
        "Horizontal flip swaps left/right columns.",
        "Identify which white numbers sit behind the two shown dark cards.",
        "Sum the other two white numbers.",
      ],
    };
  },
  solve(p) {
    const front = p.front as number[];
    const back = p.back as number[];
    const shown = p.shown as number[];
    const pairs: [number, number][] = [
      [front[0], back[1]],
      [front[1], back[0]],
      [front[2], back[3]],
      [front[3], back[2]],
    ];
    if (p.mode === "authentic") {
      return String(
        pairs.filter((pr) => !shown.includes(pr[1])).reduce((s, pr) => s + pr[0], 0)
      );
    }
    return String(
      pairs.filter((pr) => !shown.includes(pr[0])).reduce((s, pr) => s + pr[1], 0)
    );
  },
});

/* ═══════════════════════════════════════════════════════════════════
   KSA-L2-T4-05
   Source: Kangaroo KSA 2024 Ecolier Q16 (Interlocking floor rectangles & squares)
   ═══════════════════════════════════════════════════════════════════ */
const KSA_L2_T4_05 = makeKangarooTemplate({
  templateId: "KSA-L2-T4-05",
  axis: "MEA",
  points: 4,
  build(rng) {
    const mode = rng.bool() ? "authentic" : "parallel";
    const authPresets = [
      { L: 23, W: 11 }, // Official 2024 Q16 -> s = 6
      { L: 25, W: 9 },  // 8
      { L: 19, W: 7 },  // 6
      { L: 27, W: 13 }, // 7
      { L: 31, W: 15 }, // 8
    ];
    const parPresets = [
      { s: 6, W: 11 }, // L = 23
      { s: 5, W: 12 }, // L = 22
      { s: 7, W: 10 }, // L = 24
      { s: 8, W: 13 }, // L = 29
      { s: 4, W: 15 }, // L = 23
    ];

    if (mode === "authentic") {
      const p = rng.pick(authPresets);
      const ans = (p.L - p.W) / 2;

      const { options, correctOptionId } = buildFiveNumericOptions({
        rng,
        correct: ans,
        pedagogicalDistractors: [ans - 2, ans - 1, ans + 1, ans + 2, p.L - p.W],
        minAllowed: 2,
        maxAllowed: 20,
        formatAr: (n) => `${n} سم`,
        formatEn: (n) => `${n} cm`,
      });

      return {
        scenarioId: "authentic",
        promptAr: `أرضيّةٌ مغطّاةٌ بنوعين من البلاط كما في الشكل: بلاطاتٌ مستطيلةٌ مقاس كلّ منها ${p.L} سم × ${p.W} سم، وبلاطاتٌ مربّعةٌ صغيرةٌ. ما طول ضلع البلاطة المربّعة بالسنتيمتر؟`,
        promptEn: `A floor is tiled with ${p.L} cm × ${p.W} cm rectangles and small square tiles as shown. What is the side length of each square tile?`,
        visual: {
          component: "FloorTilePattern",
          rendererVersion: "1.0.0",
          ariaLabelAr: `نمط تبليط أرضية بمستطيلات ${p.L}×${p.W} سم ومربعات صغيرة متداخلة`,
          preserveLtrCoordinates: true,
          data: {
            rectLabel: `${p.L} × ${p.W} cm`,
            squareLabel: "? × ?",
            captionAr: "الضلع الطويل = الضلع القصير + ضلعان من المربّع",
            captionEn: "Interlocking floor pattern",
          },
        },
        options,
        correctOptionId,
        parameters: { mode: "authentic", L: p.L, W: p.W },
        summaryAr: `من الرسم: الضلع الطويل للمستطيل = الضلع القصير + ضلعي مربّعين، لذا ضلع المربّع = (${p.L} − ${p.W}) ÷ 2 = ${ans} سم.`,
        summaryEn: `Long side = short side + 2 × square side → (${p.L} − ${p.W}) ÷ 2 = ${ans} cm.`,
        stepsAr: [
          `نلاحظ من النمط أنّ الضلع الطويل للمستطيل (${p.L} سم) يقابل ضلعاً قصيراً (${p.W} سم) وضلعين من المربّع.`,
          `طول ضلعي المربّع معاً = ${p.L} − ${p.W} = ${p.L - p.W} سم.`,
          `طول ضلع المربّع الواحد = ${p.L - p.W} ÷ 2 = ${ans} سم.`,
        ],
        stepsEn: [
          `2 × square side = ${p.L} − ${p.W} = ${p.L - p.W} cm.`,
          `Square side = ${ans} cm.`,
        ],
        hintsAr: [
          "قارن بين الضلع الطويل للبلاطة المستطيلة والقطع المحاذية له مباشرةً.",
          "ستجد أنّ الضلع الطويل يساوي عرض مستطيلٍ واحدٍ مضافاً إليه ضلعان من المربّع.",
          "اطرح العرض من الطول ثمّ اقسم الناتج على 2.",
        ],
        hintsEn: [
          "Look along one long edge of a rectangular tile.",
          "It matches one short edge plus two square sides.",
          "Compute (L − W) ÷ 2.",
        ],
      };
    }

    const p = rng.pick(parPresets);
    const ans = p.W + 2 * p.s;

    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [p.W + p.s, ans - 2, ans + 2, ans + 4, 2 * p.W],
      minAllowed: 10,
      maxAllowed: 45,
      formatAr: (n) => `${n} سم`,
      formatEn: (n) => `${n} cm`,
    });

    return {
      scenarioId: "parallel",
      promptAr: `في نمط التبليط نفسه، يبلغ عرض كلّ بلاطةٍ مستطيلةٍ ${p.W} سم، وطول ضلع كلّ بلاطةٍ مربّعةٍ صغيرةٍ ${p.s} سم. ما طول البلاطة المستطيلة بالسنتيمتر؟`,
      promptEn: `In the same interlocking tiling pattern, each rectangular tile has width ${p.W} cm and each small square tile has side ${p.s} cm. What is the length of each rectangular tile?`,
      visual: {
        component: "FloorTilePattern",
        rendererVersion: "1.0.0",
        ariaLabelAr: `نمط تبليط بعرض مستطيل ${p.W} سم وضلع مربع ${p.s} سم`,
        preserveLtrCoordinates: true,
        data: {
          rectLabel: `? × ${p.W} cm`,
          squareLabel: `${p.s} × ${p.s} cm`,
          captionAr: "أوجد طول البلاطة المستطيلة",
          captionEn: "Find the length of the rectangle",
        },
      },
      options,
      correctOptionId,
      parameters: { mode: "parallel", W: p.W, s: p.s },
      summaryAr: `طول البلاطة المستطيلة = العرض + 2 × ضلع المربّع = ${p.W} + 2 × ${p.s} = ${ans} سم.`,
      summaryEn: `Length = W + 2s = ${p.W} + 2 × ${p.s} = ${ans} cm.`,
      stepsAr: [
        `من الشكل: الضلع الطويل للمستطيل يساوي عرضه (${p.W} سم) مضافاً إليه ضلعان من المربّع.`,
        `طول البلاطة المستطيلة = ${p.W} + ${p.s} + ${p.s} = ${ans} سم.`,
      ],
      stepsEn: [`Length = ${p.W} + 2 × ${p.s} = ${ans} cm.`],
      hintsAr: [
        "انظر تحت البلاطة المستطيلة الأفقية؛ ما القطع الثلاث التي تلامس ضلعها السفلي؟",
        "هي مربّعان صغيران وبينهما عرض بلاطةٍ مستطيلةٍ عموديةٍ.",
        `اجمع ${p.W} + ${p.s} + ${p.s}.`,
      ],
      hintsEn: [
        "Inspect the bottom edge of a horizontal rectangle.",
        "It equals two square sides plus one rectangle width.",
        `Add ${p.W} + 2 × ${p.s}.`,
      ],
    };
  },
  solve(p) {
    if (p.mode === "authentic") {
      return String((Number(p.L) - Number(p.W)) / 2);
    }
    return String(Number(p.W) + 2 * Number(p.s));
  },
});

/* ═══════════════════════════════════════════════════════════════════
   KSA-L2-T4-06
   Source: Kangaroo KSA 2023 Ecolier Q10 (6 weights, 5 on balanced scale, 1 aside)
   ═══════════════════════════════════════════════════════════════════ */
const KSA_L2_T4_06 = makeKangarooTemplate({
  templateId: "KSA-L2-T4-06",
  axis: "LOG",
  points: 4,
  build(rng) {
    const mode = rng.bool() ? "authentic" : "parallel";
    const scales = [1, 2, 3, 4, 5]; // k=1 is Official 2023 Q10
    const k = rng.pick(scales);
    const weights = [1, 2, 3, 4, 5, 6].map((v) => v * k);
    const leftFixed = 5 * k;
    const rightFixed = 6 * k;
    const sol = solveSixWeightsScale(weights, leftFixed, rightFixed);
    const ans = mode === "authentic" ? sol.aside : sol.panSum;

    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors:
        mode === "authentic"
          ? [2 * k, 3 * k, 4 * k, 5 * k, 6 * k]
          : [sol.panSum - 2 * k, sol.panSum - k, sol.panSum + k, sol.panSum + 2 * k, 12 * k],
      minAllowed: 1,
      maxAllowed: 70,
      formatAr: (n) => `${n} كجم`,
      formatEn: (n) => `${n} kg`,
    });

    return {
      scenarioId: mode,
      promptAr:
        mode === "authentic"
          ? `هناك ستة أوزانٍ هي (${weights.join("، ")}) كجم. وضعت مريم خمسةً منها على ميزانٍ ذي كفّتين (ثلاثةً في الكفّة اليسرى أحدها ${leftFixed} كجم، واثنين في الكفّة اليمنى أحدهما ${rightFixed} كجم) وتركت وزناً واحداً جانباً، فاتّزنت الكفّتان. ما الوزن الذي تركته مريم جانباً؟`
          : `من الأوزان الستة (${weights.join("، ")}) كجم، وُضِعت ثلاثةُ أوزانٍ في الكفّة اليسرى (منها ${leftFixed} كجم) ووزنان في الكفّة اليمنى (منهما ${rightFixed} كجم) وتُرِك وزنٌ واحدٌ جانباً، فاتّزنت كفّتا الميزان. كم يبلغ مجموع الأوزان في كلّ كفّةٍ؟`,
      promptEn:
        mode === "authentic"
          ? `There are six weights: ${weights.join(", ")} kg. Mariam puts 3 on the left pan (including ${leftFixed} kg) and 2 on the right pan (including ${rightFixed} kg), leaving 1 aside so the scale balances. Which weight did she put aside?`
          : `From weights ${weights.join(", ")} kg, 3 are on the left pan (including ${leftFixed} kg) and 2 on the right pan (including ${rightFixed} kg), with 1 left aside so the scales balance. What is the total weight on EACH pan?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `ميزان متوازن: كفة يسرى فيها ${leftFixed} ووزنان مجهولان، وكفة يمنى فيها ${rightFixed} ووزن مجهول`,
        preserveLtrCoordinates: true,
        data: {
          badgeAr: `الأوزان المتاحة: ${weights.join(" ، ")} كجم`,
          badgeEn: `Weights: ${weights.join(", ")} kg`,
          lines: [
            `[${leftFixed}] + [ ? ] + [ ? ]  =  [${rightFixed}] + [ ? ]`,
            mode === "authentic" ? "الوزن المتروك جانباً = ؟" : "مجموع كلّ كفّة = ؟",
          ],
        },
      },
      options,
      correctOptionId,
      parameters: { mode, weights, leftFixed, rightFixed },
      summaryAr: `الميزان يتّزن فقط عند وضع (${leftFixed} + ${2 * k} + ${3 * k} = ${sol.panSum}) يساراً و(${rightFixed} + ${
        4 * k
      } = ${sol.panSum}) يميناً، فيُترك الوزن ${sol.aside} كجم جانباً.`,
      summaryEn: `The only balanced placement is ${leftFixed}+${2 * k}+${3 * k} = ${rightFixed}+${4 * k} = ${sol.panSum} kg, leaving ${sol.aside} kg aside.`,
      stepsAr: [
        `لا يمكن وضع أصغر وزن (${k} كجم) في الكفّة اليسرى لأنّ ذلك يتطلّب تساوي الوزنين المتبقيين (وهو مستحيل).`,
        `ولا يمكن وضعه في الكفّة اليمنى لأنّ مجموعها سيصبح ${7 * k}، ولا يوجد وزنان مجموعهما ${2 * k} في اليسار.`,
        `إذن الوزن المتروك جانباً هو ${sol.aside} كجم، وتُوزّع الأوزان الباقية بحيث يكون مجموع كلّ كفّة ${sol.panSum} كجم.`,
      ],
      stepsEn: [
        `${k} kg cannot balance on either pan, so it must be left aside.`,
        `Remaining weights balance uniquely at ${sol.panSum} kg per pan.`,
      ],
      hintsAr: [
        `جرّب أوّلاً: هل يمكن وضع أصغر وزن (${k} كجم) في الكفّة اليمنى أو اليسرى؟`,
        `لاحظ أنّ مجموع الكفّة اليمنى يجب أن يساوي مجموع الكفّة اليسرى، إذن مجموع الأوزان الخمسة على الميزان عددٌ زوجيّ في حالة (1..6).`,
        `تحقق من التوزيع: ${leftFixed} + ${2 * k} + ${3 * k} مقابل ${rightFixed} + ${4 * k}.`,
      ],
      hintsEn: [
        `Test whether the smallest weight (${k} kg) can sit on either pan.`,
        `Match the remaining 3 weights into 2 on the left and 1 on the right.`,
        `Verify both pans equal ${sol.panSum} kg.`,
      ],
    };
  },
  solve(p) {
    const sol = solveSixWeightsScale(
      p.weights as number[],
      Number(p.leftFixed),
      Number(p.rightFixed)
    );
    return p.mode === "authentic" ? String(sol.aside) : String(sol.panSum);
  },
});

/* ═══════════════════════════════════════════════════════════════════
   KSA-L2-T4-07
   Source: Kangaroo KSA 2023 Ecolier Q11 (60 cm faded ruler with 2 marks)
   ═══════════════════════════════════════════════════════════════════ */
const KSA_L2_T4_07 = makeKangarooTemplate({
  templateId: "KSA-L2-T4-07",
  axis: "MEA",
  points: 4,
  build(rng) {
    const mode = rng.bool() ? "authentic" : "parallel";
    if (mode === "authentic") {
      const units = [10, 5, 15, 20, 1]; // u=10 (L=60) is Official 2023 Q11
      const u = rng.pick(units);
      const L = 6 * u;
      const good: [number, number] = [u, 4 * u];
      const bad: [number, number][] = [
        [u, 3 * u],
        [2 * u, 4 * u],
        [3 * u, 5 * u],
        [u, 2 * u],
      ];
      const candidates = [good, ...bad];
      const fmt = (pair: [number, number]) => `${pair[0]}, ${pair[1]}`;

      const { options, correctOptionId } = buildFiveChoiceOptions({
        rng,
        correct: {
          canonicalValue: fmt(good),
          labelAr: `العلامتان ${good[0]} و ${good[1]}`,
          labelEn: `Marks at ${good[0]} & ${good[1]}`,
        },
        distractors: bad.map((b) => ({
          canonicalValue: fmt(b),
          labelAr: `العلامتان ${b[0]} و ${b[1]}`,
          labelEn: `Marks at ${b[0]} & ${b[1]}`,
        })),
      });

      const targets = [1, 2, 3, 4, 5, 6].map((m) => m * u).join("، ");

      return {
        scenarioId: "authentic",
        promptAr: `لدى خالد مسطرةٌ طولها ${L} سم اختفت معظم علاماتها وبقيت علامتان فقط. إذا استطاع خالد قياس أيٍّ من الأطوال (${targets}) سم باستخدام مسطرته مرّةً واحدةً فقط، فأيّ زوجٍ من العلامات التالية يوجد على مسطرة خالد؟`,
        promptEn: `Khalid has a ${L} cm ruler with only 2 markings left. He can measure any of ${targets} cm in a single placement. Which markings are on his ruler?`,
        visual: {
          component: "MathCard",
          rendererVersion: "1.0.0",
          ariaLabelAr: `مسطرة طولها ${L} سم عليها علامتان مجهولتان`,
          preserveLtrCoordinates: true,
          data: {
            badgeAr: `طول المسطرة = ${L} سم`,
            badgeEn: `Ruler length = ${L} cm`,
            lines: [`0  ───  [ ? ]  ───  [ ? ]  ───  ${L} cm`],
            footerAr: `الأطوال المطلوب قياسها: ${targets}`,
            footerEn: `Target lengths: ${targets}`,
          },
        },
        options,
        correctOptionId,
        parameters: { mode: "authentic", L, candidates },
        summaryAr: `مع العلامتين ${good[0]} و${good[1]} نحصل على كلّ الأطوال الستة: ${u}، ${L}−${4 * u}=${2 * u}، ${4 * u}−${u}=${3 * u}، ${4 * u}، ${L}−${u}=${5 * u}، و${L}.`,
        summaryEn: `Marks (${good[0]}, ${good[1]}) give all 6 pairwise differences: ${targets} cm.`,
        stepsAr: [
          `عند وجود علامتين (أ، ب) يمكن قياس كلّ المسافات بين النقاط الأربع {0، أ، ب، ${L}}.`,
          `بفحص (${good[0]}، ${good[1]}): نجد الفروق ${u}، ${2 * u}، ${3 * u}، ${4 * u}، ${5 * u}، ${6 * u} جميعها موجودة.`,
          `أمّا الخيارات الأخرى فتتكرّر فيها بعض الفروق ولا تغطي كلّ الأطوال الستة.`,
        ],
        stepsEn: [
          `Check all 6 pairwise distances among {0, m1, m2, ${L}}.`,
          `Only (${good[0]}, ${good[1]}) yields all 6 distinct multiples of ${u}.`,
        ],
        hintsAr: [
          `يمكن القياس من 0 إلى علامة، أو بين العلامتين، أو من علامةٍ إلى نهاية المسطرة (${L}).`,
          "توجد 6 أزواج من النقاط على المسطرة، فإذا تكرّر طولٌ واحدٌ فلن نستطيع قياس الأطوال الستة جميعها.",
          `تحقق من الفروق بين {0، ${good[0]}، ${good[1]}، ${L}}.`,
        ],
        hintsEn: [
          `You can measure distances between any two of {0, m1, m2, ${L}}.`,
          "All 6 pairwise differences must be distinct!",
          "Eliminate any pair with duplicate gaps.",
        ],
      };
    }

    // Parallel mode: how many distinct positive lengths can be measured with given 2 marks on ruler L?
    const parPresets = [
      { L: 60, marks: [10, 40] }, // 6 distinct (10,20,30,40,50,60)
      { L: 60, marks: [20, 40] }, // 3 distinct (20,40,60)
      { L: 60, marks: [10, 20] }, // 5 distinct (10,20,40,50,60)
      { L: 60, marks: [15, 30] }, // 4 distinct (15,30,45,60)
      { L: 50, marks: [10, 30] }, // 5 distinct (10,20,30,40,50)
    ];
    const p = rng.pick(parPresets);
    const ans = rulerMeasurableCount(p.L, p.marks);

    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [2, 3, 4, 5, 6, 7],
      minAllowed: 2,
      maxAllowed: 8,
    });

    return {
      scenarioId: "parallel",
      promptAr: `لدى سارة مسطرةٌ طولها ${p.L} سم ولم يبقَ عليها سوى علامتين عند ${p.marks[0]} سم و${p.marks[1]} سم. كم طولاً مختلفاً (أكبر من صفر) يمكن لسارة قياسه بوضع المسطرة مرّةً واحدةً فقط؟`,
      promptEn: `Sara has a ${p.L} cm ruler with only two markings at ${p.marks[0]} cm and ${p.marks[1]} cm. How many different positive lengths can she measure in one placement?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `مسطرة طولها ${p.L} سم عليها علامتان عند ${p.marks[0]} و${p.marks[1]}`,
        preserveLtrCoordinates: true,
        data: {
          badgeAr: "الأطوال الممكنة بالمسطرة",
          badgeEn: "Measurable Ruler Lengths",
          lines: [`0  ───  ${p.marks[0]}  ───  ${p.marks[1]}  ───  ${p.L} cm`],
        },
      },
      options,
      correctOptionId,
      parameters: { mode: "parallel", L: p.L, marks: p.marks },
      summaryAr: `بحساب جميع الفروق الموجبة بين النقاط {0، ${p.marks[0]}، ${p.marks[1]}، ${p.L}} دون تكرار نجد ${ans} أطوالٍ مختلفةٍ.`,
      summaryEn: `Distinct pairwise positive differences among {0, ${p.marks[0]}, ${p.marks[1]}, ${p.L}} = ${ans}.`,
      stepsAr: [
        `النقاط الأربع على المسطرة هي: 0، ${p.marks[0]}، ${p.marks[1]}، ${p.L}.`,
        `نحسب المسافة بين كلّ نقطتين ونحذف المكرّرات.`,
        `عدد الأطوال المختلفة التي يمكن قياسها = ${ans}.`,
      ],
      stepsEn: [
        `List all 6 pairwise differences from {0, ${p.marks[0]}, ${p.marks[1]}, ${p.L}}.`,
        `Count unique lengths: ${ans}.`,
      ],
      hintsAr: [
        `اكتب النقاط الأربع المتاحة: 0 و${p.marks[0]} و${p.marks[1]} و${p.L}.`,
        "احسب الفرق بين كلّ زوجٍ من هذه النقاط (6 فروق).",
        "احذف الفروق المتكرّرة ثم عدّ النواتج المختلفة.",
      ],
      hintsEn: [
        `Use the 4 reference points 0, ${p.marks[0]}, ${p.marks[1]}, ${p.L}.`,
        "Compute all 6 differences.",
        "Count how many are distinct.",
      ],
    };
  },
  solve(p) {
    const L = Number(p.L);
    if (p.mode === "authentic") {
      const candidates = p.candidates as [number, number][];
      const match = candidates.find((pair) => rulerMeasurableCount(L, pair) === 6)!;
      return `${match[0]}, ${match[1]}`;
    }
    return String(rulerMeasurableCount(L, p.marks as number[]));
  },
});

/* ═══════════════════════════════════════════════════════════════════
   KSA-L2-T4-08
   Source: Kangaroo KSA 2023 Ecolier Q12 (Houses North/South of Road A & East/West of Road B)
   ═══════════════════════════════════════════════════════════════════ */
const KSA_L2_T4_08 = makeKangarooTemplate({
  templateId: "KSA-L2-T4-08",
  axis: "LOG",
  points: 4,
  build(rng) {
    const mode = rng.bool() ? "authentic" : "parallel";
    const presets =
      mode === "authentic"
        ? [
            { north: 7, south: 5, east: 8, west: 0 },   // Official 2023 Q12 -> 4
            { north: 9, south: 6, east: 10, west: 0 },  // 5
            { north: 8, south: 7, east: 9, west: 0 },   // 6
            { north: 11, south: 5, east: 9, west: 0 },  // 7
            { north: 10, south: 8, east: 13, west: 0 }, // 5
          ]
        : [
            { north: 6, south: 0, east: 9, west: 5 },   // south = 8
            { north: 8, south: 0, east: 7, west: 6 },   // south = 5
            { north: 10, south: 0, east: 11, west: 6 }, // south = 7
            { north: 7, south: 0, east: 8, west: 8 },   // south = 9
            { north: 9, south: 0, east: 12, west: 4 },  // south = 7
          ];
    const p = rng.pick(presets);
    const ans =
      mode === "authentic" ? p.north + p.south - p.east : p.east + p.west - p.north;

    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [ans - 2, ans - 1, ans + 1, ans + 2, p.east],
      minAllowed: 1,
      maxAllowed: 25,
    });

    return {
      scenarioId: mode,
      promptAr:
        mode === "authentic"
          ? `يتقاطع الطريق A (يمتدّ شرقاً وغرباً) والطريق B (يمتدّ شمالاً وجنوباً) في قريةٍ صغيرةٍ. يوجد ${p.north} بيوتٍ شمال الطريق A، و${p.east} بيوتٍ شرق الطريق B، و${p.south} بيوتٍ جنوب الطريق A. كم بيتاً يقع غرب الطريق B؟`
          : `في القرية نفسها عند تقاطع الطريقين A وB، يوجد ${p.north} بيوتٍ شمال الطريق A، و${p.east} بيوتٍ شرق الطريق B، و${p.west} بيوتٍ غرب الطريق B. كم بيتاً يقع جنوب الطريق A؟`,
      promptEn:
        mode === "authentic"
          ? `There are ${p.north} houses north of Road A, ${p.east} houses east of Road B, and ${p.south} houses south of Road A. How many houses are west of Road B?`
          : `There are ${p.north} houses north of Road A, ${p.east} east of Road B, and ${p.west} west of Road B. How many houses are south of Road A?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: "بيانات عدد البيوت حول تقاطع الطريقين A و B",
        preserveLtrCoordinates: true,
        data: {
          badgeAr: "تقاطع الطريقين A و B",
          badgeEn: "Intersection of Road A & Road B",
          lines:
            mode === "authentic"
              ? [`Road A: شمال = ${p.north}  |  جنوب = ${p.south}`, `Road B: شرق = ${p.east}  |  غرب = ?`]
              : [`Road B: شرق = ${p.east}  |  غرب = ${p.west}`, `Road A: شمال = ${p.north}  |  جنوب = ?`],
        },
      },
      options,
      correctOptionId,
      parameters: { mode, north: p.north, south: p.south, east: p.east, west: p.west },
      summaryAr:
        mode === "authentic"
          ? `إجمالي البيوت = ${p.north} + ${p.south} = ${p.north + p.south}، وبما أنّ ${p.east} منها شرق الطريق B فإنّ غرب الطريق B = ${
              p.north + p.south
            } − ${p.east} = ${ans}.`
          : `إجمالي البيوت = ${p.east} + ${p.west} = ${p.east + p.west}، إذن جنوب الطريق A = ${
              p.east + p.west
            } − ${p.north} = ${ans}.`,
      summaryEn:
        mode === "authentic"
          ? `Total houses = ${p.north} + ${p.south} = ${p.north + p.south}; west of Road B = ${ans}.`
          : `Total houses = ${p.east} + ${p.west} = ${p.east + p.west}; south of Road A = ${ans}.`,
      stepsAr:
        mode === "authentic"
          ? [
              `جميع بيوت القرية تقع إمّا شمال الطريق A أو جنوبه: المجموع = ${p.north} + ${p.south} = ${p.north + p.south}.`,
              `البيوت نفسها تقع إمّا شرق الطريق B أو غربه.`,
              `إذن عدد البيوت غرب الطريق B = ${p.north + p.south} − ${p.east} = ${ans}.`,
            ]
          : [
              `إجمالي البيوت (شرق وغرب الطريق B) = ${p.east} + ${p.west} = ${p.east + p.west}.`,
              `إذن عدد البيوت جنوب الطريق A = ${p.east + p.west} − ${p.north} = ${ans}.`,
            ],
      stepsEn: [
        `Compute total houses from the complete pair of opposite sides.`,
        `Subtract the given count on the perpendicular road to get ${ans}.`,
      ],
      hintsAr: [
        "كلّ بيتٍ في القرية إمّا شمال الطريق A أو جنوبه، وإمّا شرق الطريق B أو غربه.",
        "احسب أوّلاً العدد الكليّ لجميع بيوت القرية.",
        "اطرح العدد المعلوم على أحد جانبي الطريق الآخر من العدد الكليّ.",
      ],
      hintsEn: [
        "Every house is either North or South of Road A (and East or West of Road B).",
        "Find the total number of houses first.",
        "Subtract the known side count.",
      ],
    };
  },
  solve(p) {
    if (p.mode === "authentic") {
      return String(Number(p.north) + Number(p.south) - Number(p.east));
    }
    return String(Number(p.east) + Number(p.west) - Number(p.north));
  },
});

/* ═══════════════════════════════════════════════════════════════════
   KSA-L2-T4-09
   Source: Kangaroo KSA 2023 Ecolier Q13 (Cars waiting for ferry with 2 or 3 people)
   ═══════════════════════════════════════════════════════════════════ */
const KSA_L2_T4_09 = makeKangarooTemplate({
  templateId: "KSA-L2-T4-09",
  axis: "NUM",
  points: 4,
  build(rng) {
    const mode = rng.bool() ? "authentic" : "parallel";
    const presets =
      mode === "authentic"
        ? [
            { count: 8, lo: 2, hi: 3, people: 19 },  // Official 2023 Q13 -> 5 cars with 2 people
            { count: 9, lo: 2, hi: 3, people: 23 },  // 4
            { count: 10, lo: 2, hi: 3, people: 24 }, // 6
            { count: 7, lo: 2, hi: 3, people: 17 },  // 4
            { count: 11, lo: 2, hi: 3, people: 26 }, // 7
          ]
        : [
            { count: 8, lo: 4, hi: 5, people: 35 },  // 3 tables with 5 students
            { count: 9, lo: 4, hi: 5, people: 41 },  // 5
            { count: 10, lo: 4, hi: 5, people: 44 }, // 4
            { count: 7, lo: 4, hi: 5, people: 32 },  // 4
            { count: 12, lo: 4, hi: 5, people: 55 }, // 7
          ];
    const p = rng.pick(presets);
    const hiCount = p.people - p.count * p.lo;
    const loCount = p.count - hiCount;
    const ans = mode === "authentic" ? loCount : hiCount;

    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [
        mode === "authentic" ? hiCount : loCount,
        ans - 2,
        ans - 1,
        ans + 1,
        ans + 2,
      ],
      minAllowed: 1,
      maxAllowed: p.count,
    });

    return {
      scenarioId: mode,
      promptAr:
        mode === "authentic"
          ? `تنتظر ${p.count} سيّاراتٍ في طابورٍ لركوب العبّارة، وتحتوي كلّ سيّارةٍ على شخصين أو ثلاثة أشخاصٍ. إذا كان مجموع الأشخاص المنتظرين ${p.people} شخصاً، فكم سيّارةً تحتوي على شخصين بالضبط؟`
          : `في قاعة القراءة ${p.count} طاولاتٍ، تجلس حول كلّ طاولةٍ إمّا 4 طالباتٍ أو 5 طالباتٍ. إذا كان إجمالي الطالبات في القاعة ${p.people} طالبةً، فكم طاولةً تجلس حولها 5 طالباتٍ؟`,
      promptEn:
        mode === "authentic"
          ? `There are ${p.count} cars waiting for a ferry, each carrying 2 or 3 people, with ${p.people} people in total. How many cars carry exactly 2 people?`
          : `A hall has ${p.count} tables seating either 4 or 5 students each, with ${p.people} students in total. How many tables seat 5 students?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `معطيات المسألة: العدد الكلي ${p.count} والمجموع ${p.people}`,
        preserveLtrCoordinates: true,
        data: {
          badgeAr: mode === "authentic" ? "سيّارات العبّارة" : "طاولات القاعة",
          badgeEn: mode === "authentic" ? "Ferry Queue" : "Reading Hall Tables",
          lines: [
            mode === "authentic"
              ? `عدد السيّارات = ${p.count}  |  الأشخاص = ${p.people}`
              : `عدد الطاولات = ${p.count}  |  الطالبات = ${p.people}`,
            `كلّ وحدة: ${p.lo} أو ${p.hi}`,
          ],
        },
      },
      options,
      correctOptionId,
      parameters: { mode, count: p.count, lo: p.lo, hi: p.hi, people: p.people },
      summaryAr: `لو كان في كلّ وحدةٍ ${p.lo} فقط لأصبح المجموع ${p.count * p.lo}؛ والزيادة (${hiCount}) تعطي عدد الوحدات ذات ${p.hi}، وعدد الوحدات ذات ${p.lo} هو ${loCount}.`,
      summaryEn: `Base ${p.count}×${p.lo} = ${p.count * p.lo} leaves ${hiCount} extra → ${hiCount} with ${p.hi} and ${loCount} with ${p.lo}.`,
      stepsAr: [
        `نفترض أنّ كلّ واحدةٍ من الـ ${p.count} فيها ${p.lo} فقط: ${p.count} × ${p.lo} = ${p.count * p.lo}.`,
        `الفرق عن العدد الحقيقي = ${p.people} − ${p.count * p.lo} = ${hiCount}.`,
        `إذن توجد ${hiCount} وحداتٍ فيها ${p.hi}، و${p.count} − ${hiCount} = ${loCount} وحداتٍ فيها ${p.lo}.`,
      ],
      stepsEn: [
        `If all had ${p.lo}, total = ${p.count * p.lo}.`,
        `Excess = ${p.people} − ${p.count * p.lo} = ${hiCount} of size ${p.hi}, leaving ${loCount} of size ${p.lo}.`,
      ],
      hintsAr: [
        `تخيّل أوّلاً أنّ في كلّ واحدةٍ ${p.lo} فقط؛ كم سيبلغ المجموع؟`,
        "كلّ استبدالٍ بواحدةٍ فيها العدد الأكبر يزيد المجموع بمقدار 1.",
        "اطرح المجموع الافتراضي من المجموع الحقيقي لتعرف عدد المجموعات الأكبر.",
      ],
      hintsEn: [
        `Suppose every unit held only ${p.lo}.`,
        "Each upgrade to the larger size adds 1.",
        "Subtract the baseline from the total.",
      ],
    };
  },
  solve(p) {
    const count = Number(p.count);
    const lo = Number(p.lo);
    const people = Number(p.people);
    const hiCount = people - count * lo;
    return p.mode === "authentic" ? String(count - hiCount) : String(hiCount);
  },
});

/* ═══════════════════════════════════════════════════════════════════
   KSA-L2-T4-10
   Source: Kangaroo KSA 2023 Ecolier Q14 (Metro 6 stations A..F, 96th stop)
   ═══════════════════════════════════════════════════════════════════ */
function simulateBounceTrain(
  stations: string[],
  startIdx: number,
  initDir: 1 | -1,
  stopNum: number
): string {
  let idx = startIdx;
  let dir: 1 | -1 = initDir;
  for (let s = 0; s < stopNum; s++) {
    if (idx === stations.length - 1 && dir === 1) dir = -1;
    else if (idx === 0 && dir === -1) dir = 1;
    idx += dir;
  }
  return stations[idx];
}

const KSA_L2_T4_10 = makeKangarooTemplate({
  templateId: "KSA-L2-T4-10",
  axis: "PTH",
  points: 4,
  build(rng) {
    const mode = rng.bool() ? "authentic" : "parallel";
    const authPresets = [
      { stations: ["A", "B", "C", "D", "E", "F"], startIdx: 1, dir: 1 as const, stopNum: 96 },  // Official 2023 Q14 -> D
      { stations: ["A", "B", "C", "D", "E", "F"], startIdx: 1, dir: 1 as const, stopNum: 83 },  // E
      { stations: ["A", "B", "C", "D", "E", "F"], startIdx: 2, dir: 1 as const, stopNum: 75 },  // D
      { stations: ["A", "B", "C", "D", "E", "F"], startIdx: 0, dir: 1 as const, stopNum: 64 },  // E
      { stations: ["A", "B", "C", "D", "E", "F"], startIdx: 3, dir: -1 as const, stopNum: 58 }, // F -> wait let's check options A..E or B..F!
    ];
    const parPresets = [
      { stations: ["A", "B", "C", "D", "E"], startIdx: 0, dir: 1 as const, stopNum: 50 }, // C
      { stations: ["A", "B", "C", "D", "E"], startIdx: 1, dir: 1 as const, stopNum: 45 }, // D
      { stations: ["A", "B", "C", "D", "E"], startIdx: 2, dir: 1 as const, stopNum: 61 }, // D
      { stations: ["A", "B", "C", "D", "E"], startIdx: 1, dir: 1 as const, stopNum: 78 }, // D
      { stations: ["A", "B", "C", "D", "E"], startIdx: 3, dir: -1 as const, stopNum: 39 }, // C
    ];
    const p = rng.pick(mode === "authentic" ? authPresets : parPresets);
    const ans = simulateBounceTrain(p.stations, p.startIdx, p.dir, p.stopNum);
    const firstStop = simulateBounceTrain(p.stations, p.startIdx, p.dir, 1);
    const period = 2 * (p.stations.length - 1);

    const others = p.stations.filter((s) => s !== ans).slice(0, 4);
    const { options, correctOptionId } = buildFiveChoiceOptions({
      rng,
      correct: { canonicalValue: ans, labelAr: `المحطة ${ans}`, labelEn: `Station ${ans}` },
      distractors: others.map((s) => ({
        canonicalValue: s,
        labelAr: `المحطة ${s}`,
        labelEn: `Station ${s}`,
      })),
    });

    return {
      scenarioId: mode,
      promptAr: `لخطّ القطار ${p.stations.length} محطاتٍ بالترتيب (${p.stations.join("، ")}). يتوقّف القطار عند كلّ محطةٍ، وعندما يصل إلى إحدى المحطتين الطرفيتين يعكس اتجاهه. بدأ القطار من المحطة ${p.stations[p.startIdx]} وكانت أوّل محطةٍ توقّف فيها هي المحطة ${firstStop}. في أيّ محطةٍ سيتوقّف القطار للمرّة رقم ${p.stopNum}؟`,
      promptEn: `A Metro line has ${p.stations.length} stations (${p.stations.join(", ")}) in order. The train stops at every station and reverses at each end. Starting at ${p.stations[p.startIdx]} with first stop ${firstStop}, which station is stop #${p.stopNum}?`,
      visual: {
        component: "NumberTiles",
        rendererVersion: "1.0.0",
        ariaLabelAr: `خطّ محطات القطار بالترتيب: ${p.stations.join(" ثم ")}`,
        preserveLtrCoordinates: true,
        data: {
          tiles: p.stations.map((s, idx) => ({
            text: s,
            tone: idx === p.startIdx ? ("purple" as const) : ("slate" as const),
          })),
          captionAr: `البداية: ${p.stations[p.startIdx]} ← أوّل توقّف: ${firstStop} • التوقّف المطلوب #${p.stopNum}`,
          captionEn: `Start: ${p.stations[p.startIdx]} → 1st stop: ${firstStop} • Find #${p.stopNum}`,
        },
      },
      options,
      correctOptionId,
      parameters: {
        mode,
        stations: p.stations,
        startIdx: p.startIdx,
        dir: p.dir,
        stopNum: p.stopNum,
      },
      summaryAr: `يعود القطار إلى نقطة البداية والاتجاه نفسه كلّ ${period} توقّفاتٍ؛ وباقي قسمة ${p.stopNum} على ${period} هو ${
        p.stopNum % period
      }، مما يوصله إلى المحطة ${ans}.`,
      summaryEn: `The cycle repeats every ${period} stops. Remainder ${p.stopNum % period} lands on station ${ans}.`,
      stepsAr: [
        `دورة الذهاب والإياب الكاملة تستغرق 2 × (${p.stations.length} − 1) = ${period} توقّفاتٍ.`,
        `نقسم ${p.stopNum} على ${period} فيكون الباقي ${p.stopNum % period}.`,
        `نتتبّع ${p.stopNum % period} توقّفاتٍ من المحطة ${p.stations[p.startIdx]} باتجاه ${firstStop} فنصل إلى المحطة ${ans}.`,
      ],
      stepsEn: [
        `Full round-trip period = ${period} stops.`,
        `${p.stopNum} mod ${period} = ${p.stopNum % period} stops from ${p.stations[p.startIdx]} → station ${ans}.`,
      ],
      hintsAr: [
        `احسب كم توقّفاً يحتاج القطار ليذهب ويرجع إلى المحطة ${p.stations[p.startIdx]} بالاتجاه نفسه.`,
        `تتكرّر الحركة كلّ ${period} توقّفاتٍ.`,
        `استخدم باقي قسمة ${p.stopNum} على ${period} وعدّ التوقّفات الباقية.`,
      ],
      hintsEn: [
        `Find the round-trip cycle length (${period} stops).`,
        `Compute ${p.stopNum} mod ${period}.`,
        `Step forward by that remainder from ${p.stations[p.startIdx]}.`,
      ],
    };
  },
  solve(p) {
    return simulateBounceTrain(
      p.stations as string[],
      Number(p.startIdx),
      Number(p.dir) as 1 | -1,
      Number(p.stopNum)
    );
  },
});

/* ═══════════════════════════════════════════════════════════════════
   KSA-L2-T4-11
   Source: Kangaroo KSA 2022 Ecolier Q10 (6 kangaroo ages, sum of 4 given)
   ═══════════════════════════════════════════════════════════════════ */
function findUniquePairBySum(arr: number[], target: number): [number, number] {
  for (let i = 0; i < arr.length; i++) {
    for (let j = i + 1; j < arr.length; j++) {
      if (arr[i] + arr[j] === target) return [arr[i], arr[j]];
    }
  }
  return [-1, -1];
}

const KSA_L2_T4_11 = makeKangarooTemplate({
  templateId: "KSA-L2-T4-11",
  axis: "NUM",
  points: 4,
  build(rng) {
    const mode = rng.bool() ? "authentic" : "parallel";
    const presets = [
      { ages: [2, 4, 5, 6, 8, 10], sum4: 22 },  // Official 2022 Q10 -> rem 13 -> (5, 8)
      { ages: [2, 4, 5, 6, 8, 10], sum4: 20 },  // rem 15 -> (5, 10)
      { ages: [1, 3, 4, 6, 8, 10], sum4: 19 },  // rem 13 -> (3, 10)
      { ages: [2, 3, 5, 7, 9, 12], sum4: 21 },  // rem 17 -> (5, 12)
      { ages: [3, 4, 6, 8, 10, 13], sum4: 27 }, // rem 17 -> (4, 13)
    ];
    const p = rng.pick(presets);
    const total = p.ages.reduce((a, b) => a + b, 0);
    const rem = total - p.sum4;
    const pair = findUniquePairBySum(p.ages, rem);

    if (mode === "authentic") {
      const canon = (pr: [number, number]) => `${pr[0]}, ${pr[1]}`;
      const badPairs: [number, number][] = [];
      for (let i = 0; i < p.ages.length; i++) {
        for (let j = i + 1; j < p.ages.length; j++) {
          if (p.ages[i] + p.ages[j] !== rem) {
            badPairs.push([p.ages[i], p.ages[j]]);
          }
        }
      }
      const chosenBad = rng.sample(badPairs, 4);
      const { options, correctOptionId } = buildFiveChoiceOptions({
        rng,
        correct: {
          canonicalValue: canon(pair),
          labelAr: `${pair[0]} و ${pair[1]}`,
          labelEn: `${pair[0]} and ${pair[1]}`,
        },
        distractors: chosenBad.map((b) => ({
          canonicalValue: canon(b),
          labelAr: `${b[0]} و ${b[1]}`,
          labelEn: `${b[0]} and ${b[1]}`,
        })),
      });

      return {
        scenarioId: "authentic",
        promptAr: `أعمار عائلةٍ من ستة كناغر بالسنوات هي (${p.ages.join("، ")}). إذا كان مجموع أعمار أربعةٍ منهم يساوي ${p.sum4} سنةً، فما عمرا الكنغرين الآخرين؟`,
        promptEn: `The ages of a family of 6 kangaroos are ${p.ages.join(", ")} years. The sum of four of their ages is ${p.sum4}. What are the ages of the other two kangaroos?`,
        visual: {
          component: "NumberTiles",
          rendererVersion: "1.0.0",
          ariaLabelAr: `أعمار الكناغر الستة: ${p.ages.join(" ، ")}`,
          preserveLtrCoordinates: true,
          data: {
            tiles: p.ages.map((a) => ({ text: String(a), tone: "amber" as const })),
            captionAr: `مجموع أعمار 4 منها = ${p.sum4} سنةً`,
            captionEn: `Sum of 4 ages = ${p.sum4}`,
          },
        },
        options,
        correctOptionId,
        parameters: { mode: "authentic", ages: p.ages, sum4: p.sum4 },
        summaryAr: `مجموع الأعمار الستة = ${total}، إذن مجموع عمري الكنغرين الآخرين = ${total} − ${p.sum4} = ${rem}، ولا يتحقق ذلك إلا للعددين ${pair[0]} و${pair[1]}.`,
        summaryEn: `Total = ${total}, so the remaining two sum to ${total} − ${p.sum4} = ${rem}, uniquely ${pair[0]} and ${pair[1]}.`,
        stepsAr: [
          `نجمع الأعمار الستة جميعها: ${p.ages.join(" + ")} = ${total}.`,
          `نطرح مجموع الأربعة: ${total} − ${p.sum4} = ${rem}.`,
          `نبحث في القائمة عن العددين الوحيدين اللذين مجموعهما ${rem}، فنجدهما ${pair[0]} و${pair[1]}.`,
        ],
        stepsEn: [
          `Total sum = ${total}.`,
          `Remaining two ages sum to ${total} − ${p.sum4} = ${rem} → ${pair[0]} and ${pair[1]}.`,
        ],
        hintsAr: [
          "لا تحاول تخمين الأربعة؛ بل احسب مجموع الأعمار الستة كلّها أوّلاً.",
          `اطرح ${p.sum4} من المجموع الكليّ لتحصل على مجموع الكنغرين الآخرين.`,
          "ابحث بين الأعمار الستة عن عددين مجموعهما يساوي الباقي.",
        ],
        hintsEn: [
          "Sum all 6 ages first.",
          `Subtract ${p.sum4} to get the sum of the other 2 ages.`,
          "Find the unique pair with that sum.",
        ],
      };
    }

    // Parallel mode: ask for the PRODUCT of the two remaining ages
    const ans = pair[0] * pair[1];
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [ans - 6, ans - 4, ans + 4, ans + 8, rem],
      minAllowed: 6,
      maxAllowed: 120,
    });

    return {
      scenarioId: "parallel",
      promptAr: `لدى ستّ بطاقاتٍ الأعداد (${p.ages.join("، ")}). اختارت ريم أربع بطاقاتٍ منها فكان مجموعها ${p.sum4}. ما ناتج ضرب العددين المكتوبين على البطاقتين المتبقيتين؟`,
      promptEn: `Six cards show (${p.ages.join(", ")}). Reem picks 4 cards whose sum is ${p.sum4}. What is the PRODUCT of the 2 remaining cards?`,
      visual: {
        component: "NumberTiles",
        rendererVersion: "1.0.0",
        ariaLabelAr: `البطاقات الست: ${p.ages.join(" ، ")}`,
        preserveLtrCoordinates: true,
        data: {
          tiles: p.ages.map((a) => ({ text: String(a), tone: "purple" as const })),
          captionAr: `مجموع 4 بطاقات = ${p.sum4} • أوجد حاصل ضرب البطاقتين الباقيتين`,
          captionEn: `Sum of 4 cards = ${p.sum4} • Find product of remaining 2`,
        },
      },
      options,
      correctOptionId,
      parameters: { mode: "parallel", ages: p.ages, sum4: p.sum4 },
      summaryAr: `مجموع البطاقتين المتبقيتين = ${total} − ${p.sum4} = ${rem}، وهما ${pair[0]} و${pair[1]}، إذن ناتج ضربهما = ${pair[0]} × ${pair[1]} = ${ans}.`,
      summaryEn: `Remaining two cards sum to ${rem}, so they are ${pair[0]} and ${pair[1]}, with product ${ans}.`,
      stepsAr: [
        `مجموع البطاقات الست = ${total}.`,
        `مجموع البطاقتين المتبقيتين = ${total} − ${p.sum4} = ${rem} ← البطاقتان هما ${pair[0]} و${pair[1]}.`,
        `حاصل الضرب = ${pair[0]} × ${pair[1]} = ${ans}.`,
      ],
      stepsEn: [
        `Remaining sum = ${total} − ${p.sum4} = ${rem} → (${pair[0]}, ${pair[1]}).`,
        `Product = ${pair[0]} × ${pair[1]} = ${ans}.`,
      ],
      hintsAr: [
        "احسب المجموع الكلي للبطاقات الست أوّلاً.",
        `اطرح ${p.sum4} لمعرفة مجموع البطاقتين المتبقيتين، ثمّ حدّدهما.`,
        "اضرب هذين العددين ببعضهما.",
      ],
      hintsEn: [
        "Sum all 6 cards.",
        `Subtract ${p.sum4} to identify the two remaining cards.`,
        "Multiply those two numbers.",
      ],
    };
  },
  solve(p) {
    const ages = p.ages as number[];
    const total = ages.reduce((a, b) => a + b, 0);
    const pair = findUniquePairBySum(ages, total - Number(p.sum4));
    return p.mode === "authentic" ? `${pair[0]}, ${pair[1]}` : String(pair[0] * pair[1]);
  },
});

/* ═══════════════════════════════════════════════════════════════════
   KSA-L2-T4-12
   Source: Kangaroo KSA 2022 Ecolier Q15 (Raed's classroom rows & columns)
   ═══════════════════════════════════════════════════════════════════ */
const KSA_L2_T4_12 = makeKangarooTemplate({
  templateId: "KSA-L2-T4-12",
  axis: "SPA",
  points: 4,
  build(rng) {
    const mode = rng.bool() ? "authentic" : "parallel";
    const presets =
      mode === "authentic"
        ? [
            { front: 2, back: 1, left: 3, right: 5 }, // Official 2022 Q15 -> 4*9 = 36
            { front: 3, back: 1, left: 2, right: 4 }, // 5*7 = 35
            { front: 2, back: 2, left: 4, right: 3 }, // 5*8 = 40
            { front: 1, back: 2, left: 3, right: 4 }, // 4*8 = 32
            { front: 3, back: 2, left: 2, right: 5 }, // 6*8 = 48
          ]
        : [
            { front: 2, back: 1, left: 3, right: 5 }, // total 36 -> find right = 5
            { front: 3, back: 1, left: 2, right: 4 }, // total 35 -> find right = 4
            { front: 2, back: 2, left: 1, right: 6 }, // total 40 -> find right = 6
            { front: 1, back: 3, left: 4, right: 3 }, // total 40 -> find right = 3
            { front: 2, back: 3, left: 2, right: 4 }, // total 42 -> find right = 4
          ];
    const p = rng.pick(presets);
    const rows = p.front + 1 + p.back;
    const cols = p.left + 1 + p.right;
    const total = rows * cols;
    const ans = mode === "authentic" ? total : p.right;

    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors:
        mode === "authentic"
          ? [
              (p.front + p.back) * (p.left + p.right),
              rows * (p.left + p.right),
              (p.front + p.back) * cols,
              rows + cols,
              total - rows,
            ]
          : [p.right - 2, p.right - 1, p.right + 1, p.right + 2, cols],
      minAllowed: 1,
      maxAllowed: mode === "authentic" ? total + 20 : cols + 4,
    });

    return {
      scenarioId: mode,
      promptAr:
        mode === "authentic"
          ? `يجلس الطلاب في الفصل في صفوفٍ متساويةٍ. يوجد ${p.front} صفوفٍ أمام رائد و${p.back} صفوفٍ خلفه، وفي صفّه يوجد ${p.left} طلابٍ إلى يساره و${p.right} طلابٍ إلى يمينه. كم عدد جميع الطلاب في الفصل؟`
          : `يجلس ${total} طالباً في صفوفٍ متساويةٍ. يوجد ${p.front} صفوفٍ أمام رائد و${p.back} صفوفٍ خلفه، وفي صفّه يجلس ${p.left} طلابٍ إلى يساره. كم طالباً يجلس إلى يمين رائد في صفّه؟`,
      promptEn:
        mode === "authentic"
          ? `Pupils sit in equal rows. There are ${p.front} rows in front of Raed and ${p.back} behind him; in his row there are ${p.left} pupils on his left and ${p.right} on his right. How many pupils are in the class?`
          : `${total} pupils sit in equal rows. There are ${p.front} rows in front of Raed and ${p.back} behind him, with ${p.left} pupils on his left. How many pupils sit on his right?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: "موقع رائد داخل صفوف الفصل المستطيلة",
        preserveLtrCoordinates: true,
        data: {
          badgeAr: "توزيع المقاعد حول رائد",
          badgeEn: "Seating around Raed",
          lines:
            mode === "authentic"
              ? [`أمامه: ${p.front} صفوف  |  خلفه: ${p.back}`, `يساره: ${p.left}  |  يمينه: ${p.right}`]
              : [`الإجمالي = ${total} طالباً`, `أمامه: ${p.front} ، خلفه: ${p.back} ، يساره: ${p.left} ، يمينه: ?`],
        },
      },
      options,
      correctOptionId,
      parameters: {
        mode,
        front: p.front,
        back: p.back,
        left: p.left,
        right: mode === "authentic" ? p.right : 0,
        total: mode === "parallel" ? total : 0,
      },
      summaryAr:
        mode === "authentic"
          ? `عدد الصفوف = ${p.front} + 1 + ${p.back} = ${rows}، وعدد الطلاب في الصف = ${p.left} + 1 + ${p.right} = ${cols}، إذن الإجمالي = ${rows} × ${cols} = ${total}.`
          : `عدد الصفوف = ${rows} ← في كلّ صفّ ${total} ÷ ${rows} = ${cols} طلابٍ، فيجلس على يمين رائد ${cols} − ${p.left} − 1 = ${p.right}.`,
      summaryEn:
        mode === "authentic"
          ? `${rows} rows × ${cols} per row = ${total} pupils.`
          : `${rows} rows → ${cols} per row → ${cols} − ${p.left} − 1 = ${p.right} on his right.`,
      stepsAr:
        mode === "authentic"
          ? [
              `لا ننسى صفّ رائد نفسه: عدد الصفوف = ${p.front} + 1 + ${p.back} = ${rows}.`,
              `ولا ننسى رائداً نفسه في صفّه: عدد الطلاب في كلّ صفّ = ${p.left} + 1 + ${p.right} = ${cols}.`,
              `العدد الإجمالي للطلاب = ${rows} × ${cols} = ${total}.`,
            ]
          : [
              `عدد الصفوف = ${p.front} + 1 + ${p.back} = ${rows}.`,
              `عدد الطلاب في كلّ صفّ = ${total} ÷ ${rows} = ${cols}.`,
              `عدد الطلاب إلى يمين رائد = ${cols} − ${p.left} − 1 = ${p.right}.`,
            ],
      stepsEn: [
        `Rows = ${p.front} + 1 + ${p.back} = ${rows}.`,
        mode === "authentic"
          ? `Columns = ${p.left} + 1 + ${p.right} = ${cols} → ${rows} × ${cols} = ${total}.`
          : `Columns = ${total} ÷ ${rows} = ${cols} → right = ${p.right}.`,
      ],
      hintsAr: [
        "انتبه لعدم نسيان رائد نفسه وصفّه عند الحساب!",
        `عدد الصفوف = الأمام + الخلف + 1 (صفّ رائد).`,
        mode === "authentic"
          ? "اضرب عدد الصفوف في عدد الطلاب في الصفّ الواحد."
          : "اقسم العدد الكلي على عدد الصفوف ثم اطرح من على يساره ورائداً نفسه.",
      ],
      hintsEn: [
        "Don't forget to include Raed and his own row (+1).",
        `Total rows = ${p.front} + 1 + ${p.back}.`,
        mode === "authentic" ? "Multiply rows by columns." : "Divide total by rows, then subtract left + 1.",
      ],
    };
  },
  solve(p) {
    const rows = Number(p.front) + 1 + Number(p.back);
    if (p.mode === "authentic") {
      const cols = Number(p.left) + 1 + Number(p.right);
      return String(rows * cols);
    }
    const cols = Number(p.total) / rows;
    return String(cols - Number(p.left) - 1);
  },
});

/* ═══════════════════════════════════════════════════════════════════
   KSA-L2-T4-13
   Source: Kangaroo KSA 2021 Ecolier Q13 (Ice cream shop drawer money)
   Currency strictly DINAR
   ═══════════════════════════════════════════════════════════════════ */
const KSA_L2_T4_13 = makeKangarooTemplate({
  templateId: "KSA-L2-T4-13",
  axis: "NUM",
  points: 4,
  build(rng) {
    const mode = rng.bool() ? "authentic" : "parallel";
    const presets =
      mode === "authentic"
        ? [
            { n1: 6, m1: 70, n2: 16, m2: 120, n3: 0 },  // Official 2021 Q13 (Dinar) -> price 5, start 40
            { n1: 5, m1: 65, n2: 15, m2: 125, n3: 0 },  // price 6, start 35
            { n1: 4, m1: 52, n2: 12, m2: 100, n3: 0 },  // price 6, start 28
            { n1: 8, m1: 82, n2: 18, m2: 122, n3: 0 },  // price 4, start 50
            { n1: 7, m1: 95, n2: 17, m2: 145, n3: 0 },  // price 5, start 60
          ]
        : [
            { n1: 6, m1: 70, n2: 16, m2: 120, n3: 20 }, // start 40 + 20*5 = 140
            { n1: 5, m1: 60, n2: 15, m2: 120, n3: 25 }, // start 30 + 25*6 = 180
            { n1: 4, m1: 50, n2: 14, m2: 100, n3: 22 }, // start 30 + 22*5 = 140
            { n1: 8, m1: 72, n2: 18, m2: 112, n3: 24 }, // start 40 + 24*4 = 136
            { n1: 6, m1: 84, n2: 14, m2: 140, n3: 20 }, // price 7, start 42 + 140 = 182
          ];
    const p = rng.pick(presets);
    const price = (p.m2 - p.m1) / (p.n2 - p.n1);
    const start = p.m1 - p.n1 * price;
    const ans = mode === "authentic" ? start : start + p.n3 * price;

    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [ans - 20, ans - 10, ans + 10, ans + 20, p.m2 - p.m1],
      minAllowed: 5,
      maxAllowed: ans + 60,
      formatAr: (n) => arCount(n, AR_NOUNS.dinar),
      formatEn: (n) => `${n} dinars`,
    });

    return {
      scenarioId: mode,
      promptAr:
        mode === "authentic"
          ? `كان هناك مبلغٌ من المال في صندوق محلّ مثلّجاتٍ. بعد بيع ${p.n1} مثلّجاتٍ أصبح في الصندوق ${arCount(p.m1, AR_NOUNS.dinar)}، وبعد أن بلغ إجمالي المبيعات ${p.n2} مثلّجاً أصبح في الصندوق ${arCount(p.m2, AR_NOUNS.dinar)}. كم ديناراً كان في الصندوق قبل بيع أيٍّ من المثلّجات؟`
          : `في صندوق محلّ مثلّجاتٍ مبلغٌ ابتدائيٌّ. بعد بيع ${p.n1} مثلّجاتٍ أصبح في الصندوق ${arCount(p.m1, AR_NOUNS.dinar)}، وبعد بيع ${p.n2} مثلّجاً أصبح فيه ${arCount(p.m2, AR_NOUNS.dinar)}. كم ديناراً سيصبح في الصندوق عندما يبلغ إجمالي المبيعات ${p.n3} مثلّجاً؟`,
      promptEn:
        mode === "authentic"
          ? `In an ice cream shop drawer, after selling ${p.n1} ice creams there are ${p.m1} dinars, and after selling ${p.n2} in total there are ${p.m2} dinars. How many dinars were in the drawer at the start?`
          : `After selling ${p.n1} ice creams a drawer holds ${p.m1} dinars, and after ${p.n2} total it holds ${p.m2} dinars. How many dinars will be in the drawer after selling ${p.n3} ice creams in total?`,
      visual: {
        component: "FunctionTable",
        rendererVersion: "1.0.0",
        ariaLabelAr: "جدول مبيعات المثلّجات والمبلغ الموجود في الصندوق بالدينار",
        preserveLtrCoordinates: true,
        data: {
          headers: ["المبيعات الإجمالية", "المبلغ في الصندوق"],
          rows:
            mode === "authentic"
              ? [
                  ["0 (قبل البيع)", "?"],
                  [`${p.n1} مثلّجات`, `${p.m1} ديناراً`],
                  [`${p.n2} مثلّجاً`, `${p.m2} ديناراً`],
                ]
              : [
                  [`${p.n1} مثلّجات`, `${p.m1} ديناراً`],
                  [`${p.n2} مثلّجاً`, `${p.m2} ديناراً`],
                  [`${p.n3} مثلّجاً`, "?"],
                ],
          captionAr: "سعر كلّ مثلّج ثابت",
          captionEn: "Constant price per ice cream",
        },
      },
      options,
      correctOptionId,
      parameters: { mode, n1: p.n1, m1: p.m1, n2: p.n2, m2: p.m2, n3: p.n3 },
      summaryAr: `سعر المثلّج الواحد = (${p.m2} − ${p.m1}) ÷ (${p.n2} − ${p.n1}) = ${arCount(price, AR_NOUNS.dinar)}، ومنه المبلغ المطلوب = ${arCount(ans, AR_NOUNS.dinar)}.`,
      summaryEn: `Price per ice cream = (${p.m2} − ${p.m1}) ÷ (${p.n2} − ${p.n1}) = ${price} dinars → answer = ${ans} dinars.`,
      stepsAr: [
        `ثمن ${p.n2 - p.n1} مثلّجاتٍ إضافيةٍ = ${p.m2} − ${p.m1} = ${p.m2 - p.m1} ديناراً.`,
        `إذن سعر المثلّج الواحد = ${p.m2 - p.m1} ÷ ${p.n2 - p.n1} = ${arCount(price, AR_NOUNS.dinar)}.`,
        mode === "authentic"
          ? `ما كان في الصندوق قبل البيع = ${p.m1} − (${p.n1} × ${price}) = ${arCount(start, AR_NOUNS.dinar)}.`
          : `بعد بيع ${p.n3} مثلّجاً يصبح في الصندوق = ${p.m2} + (${p.n3 - p.n2} × ${price}) = ${arCount(ans, AR_NOUNS.dinar)}.`,
      ],
      stepsEn: [
        `Unit price = (${p.m2} − ${p.m1}) ÷ (${p.n2} − ${p.n1}) = ${price} dinars.`,
        mode === "authentic"
          ? `Start amount = ${p.m1} − ${p.n1} × ${price} = ${start} dinars.`
          : `After ${p.n3} sales = ${p.m2} + ${p.n3 - p.n2} × ${price} = ${ans} dinars.`,
      ],
      hintsAr: [
        `اطرح المبلغين لتعرف ثمن الـ ${p.n2 - p.n1} مثلّجاتٍ الإضافية.`,
        "اقسم فرق المبلغ على فرق عدد المثلّجات لإيجاد سعر المثلّج الواحد.",
        mode === "authentic"
          ? `اطرح ثمن ${p.n1} مثلّجاتٍ من ${p.m1} ديناراً.`
          : `أضف ثمن ${p.n3 - p.n2} مثلّجاتٍ إضافيةٍ إلى ${p.m2} ديناراً.`,
      ],
      hintsEn: [
        `Find the revenue from the extra ${p.n2 - p.n1} ice creams.`,
        "Divide to get the price of 1 ice cream.",
        mode === "authentic" ? `Subtract ${p.n1} ice creams from ${p.m1}.` : `Add ${p.n3 - p.n2} ice creams to ${p.m2}.`,
      ],
    };
  },
  solve(p) {
    const n1 = Number(p.n1);
    const m1 = Number(p.m1);
    const n2 = Number(p.n2);
    const m2 = Number(p.m2);
    const price = (m2 - m1) / (n2 - n1);
    const start = m1 - n1 * price;
    return p.mode === "authentic" ? String(start) : String(start + Number(p.n3) * price);
  },
});

/* ═══════════════════════════════════════════════════════════════════
   KSA-L2-T4-14
   Source: Kangaroo KSA 2020 Ecolier Q13 (Kangaroo & Rabbit meeting on 100-step stairs)
   ═══════════════════════════════════════════════════════════════════ */
const KSA_L2_T4_14 = makeKangarooTemplate({
  templateId: "KSA-L2-T4-14",
  axis: "PTH",
  points: 4,
  build(rng) {
    const mode = rng.bool() ? "authentic" : "parallel";
    const presets = [
      { N: 100, up: 7, down: 3 }, // Official 2020 Q13 -> meet at 70 (rabbit down 30)
      { N: 80, up: 5, down: 3 },  // meet at 50 (rabbit down 30)
      { N: 90, up: 7, down: 2 },  // meet at 70 (rabbit down 20)
      { N: 60, up: 7, down: 5 },  // meet at 35 (rabbit down 25)
      { N: 120, up: 7, down: 5 }, // meet at 70 (rabbit down 50)
    ];
    const p = rng.pick(presets);
    const rounds = p.N / (p.up + p.down);
    const meetStep = rounds * p.up;
    const rabbitDescend = rounds * p.down;
    const ans = mode === "authentic" ? meetStep : rabbitDescend;

    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [
        mode === "authentic" ? rabbitDescend : meetStep,
        ans - 10,
        ans - 7,
        ans + 3,
        ans + 10,
      ],
      minAllowed: 10,
      maxAllowed: p.N - 5,
    });

    return {
      scenarioId: mode,
      promptAr:
        mode === "authentic"
          ? `على سُلّمٍ مكوّنٍ من ${p.N} درجةً، يبدأ الكنغر من الأسفل (الدرجة 0) ويبدأ الأرنب من القمّة (الدرجة ${p.N}). في كلّ قفزةٍ يصعد الكنغر ${p.up} درجاتٍ بينما ينزل الأرنب ${p.down} درجاتٍ. عند أيّ درجةٍ سوف يلتقي الكنغر والأرنب؟`
          : `على سُلّمٍ من ${p.N} درجةً، يصعد الكنغر من الأسفل ${p.up} درجاتٍ في كلّ مرّةٍ ينزل فيها الأرنب من الأعلى ${p.down} درجاتٍ حتى يلتقيا. كم درجةً يكون الأرنب قد نزلها لحظة التقائهما؟`,
      promptEn:
        mode === "authentic"
          ? `On a ${p.N}-step staircase, the kangaroo starts at step 0 going up ${p.up} steps every time the rabbit starts at step ${p.N} going down ${p.down} steps. On which step do they meet?`
          : `On a ${p.N}-step staircase, the kangaroo goes up ${p.up} steps each time the rabbit goes down ${p.down} steps until they meet. How many steps did the rabbit descend?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `سُلّم من ${p.N} درجة، الكنغر يصعد ${p.up} والأرنب ينزل ${p.down}`,
        preserveLtrCoordinates: true,
        data: {
          badgeAr: `درجات السُّلّم = ${p.N}`,
          badgeEn: `Total steps = ${p.N}`,
          lines: [
            `الكنغر ↑ : +${p.up} درجات`,
            `الأرنب ↓ : −${p.down} درجات`,
          ],
        },
      },
      options,
      correctOptionId,
      parameters: { mode, N: p.N, up: p.up, down: p.down },
      summaryAr: `في كلّ مرّةٍ يقتربان بمقدار ${p.up} + ${p.down} = ${p.up + p.down} درجاتٍ، فيلتقيان بعد ${rounds} قفزاتٍ عند الدرجة ${meetStep} (بعد أن نزل الأرنب ${rabbitDescend} درجةً).`,
      summaryEn: `Together they cover ${p.up + p.down} steps per turn → ${rounds} turns → meet at step ${meetStep} (rabbit descended ${rabbitDescend}).`,
      stepsAr: [
        `في كلّ قفزةٍ متزامنةٍ يقطعان معاً ${p.up} + ${p.down} = ${p.up + p.down} درجاتٍ.`,
        `عدد القفزات حتى يلتقيا = ${p.N} ÷ ${p.up + p.down} = ${rounds}.`,
        mode === "authentic"
          ? `الدرجة التي يلتقيان عليها = ${rounds} × ${p.up} = ${meetStep}.`
          : `عدد الدرجات التي نزلها الأرنب = ${rounds} × ${p.down} = ${rabbitDescend}.`,
      ],
      stepsEn: [
        `Combined speed = ${p.up} + ${p.down} = ${p.up + p.down} steps/turn.`,
        `Turns = ${p.N} ÷ ${p.up + p.down} = ${rounds}; answer = ${ans}.`,
      ],
      hintsAr: [
        `كم درجةً يقطع الكنغر والأرنب معاً في القفزة الواحدة؟`,
        `اقسم إجمالي الدرجات (${p.N}) على مجموع (${p.up} + ${p.down}) لتجد عدد القفزات.`,
        mode === "authentic"
          ? `اضرب عدد القفزات في ${p.up} لتعرف أين وصل الكنغر.`
          : `اضرب عدد القفزات في ${p.down} لتعرف كم درجةً نزل الأرنب.`,
      ],
      hintsEn: [
        `Add ${p.up} + ${p.down} to get steps covered per turn.`,
        `Divide ${p.N} by ${p.up + p.down} to find the number of turns.`,
        mode === "authentic" ? `Multiply turns by ${p.up}.` : `Multiply turns by ${p.down}.`,
      ],
    };
  },
  solve(p) {
    const N = Number(p.N);
    const up = Number(p.up);
    const down = Number(p.down);
    const rounds = N / (up + down);
    return p.mode === "authentic" ? String(rounds * up) : String(rounds * down);
  },
});

/* ═══════════════════════════════════════════════════════════════════
   KSA-L2-T4-15
   Source: Kangaroo KSA 2025 Ecolier Q13 (Amal feeds 6 sheep, smallest gets twice)
   ═══════════════════════════════════════════════════════════════════ */
const KSA_L2_T4_15 = makeKangarooTemplate({
  templateId: "KSA-L2-T4-15",
  axis: "NUM",
  points: 4,
  build(rng) {
    const mode = rng.bool() ? "authentic" : "parallel";
    const presets =
      mode === "authentic"
        ? [
            { sheep: 6, total: 210, mult: 2 }, // Official 2025 Q13 -> 210/7=30 -> smallest = 60
            { sheep: 5, total: 180, mult: 2 }, // 180/6=30 -> 60
            { sheep: 7, total: 240, mult: 2 }, // 240/8=30 -> 60
            { sheep: 6, total: 280, mult: 2 }, // 280/7=40 -> 80
            { sheep: 8, total: 270, mult: 2 }, // 270/9=30 -> 60 -> vary to 315 -> 70
          ]
        : [
            { sheep: 6, total: 240, mult: 3 }, // parts=5+3=8 -> each other = 30
            { sheep: 5, total: 210, mult: 3 }, // parts=4+3=7 -> each other = 30
            { sheep: 7, total: 270, mult: 3 }, // parts=6+3=9 -> each other = 30
            { sheep: 6, total: 320, mult: 3 }, // parts=8 -> each other = 40
            { sheep: 8, total: 250, mult: 3 }, // parts=10 -> each other = 25
          ];
    // Ensure distinct values in authentic preset 4
    const p =
      mode === "authentic"
        ? rng.pick([
            { sheep: 6, total: 210, mult: 2 }, // 60 (Official 2025 Q13!)
            { sheep: 5, total: 210, mult: 2 }, // 70
            { sheep: 7, total: 200, mult: 2 }, // 50
            { sheep: 6, total: 280, mult: 2 }, // 80
            { sheep: 8, total: 315, mult: 2 }, // 70
          ])
        : rng.pick(presets);

    const totalParts = p.sheep - 1 + p.mult;
    const otherShare = p.total / totalParts;
    const smallestShare = otherShare * p.mult;
    const ans = mode === "authentic" ? smallestShare : otherShare;

    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [
        mode === "authentic" ? otherShare : smallestShare,
        ans - 10,
        ans - 5,
        ans + 10,
        ans + 15,
      ],
      minAllowed: 10,
      maxAllowed: 150,
      formatAr: (n) => `${n} غراماً`,
      formatEn: (n) => `${n} g`,
    });

    return {
      scenarioId: mode,
      promptAr:
        mode === "authentic"
          ? `في حديقة الحيوانات تُطعِم أمل ${p.sheep} خرافٍ، وتعطيهم ما مجموعه ${p.total} غراماً من الطعام الجافّ للغداء. إذا أعطت الخروف الأصغر ضِعف كميّة الطعام التي تعطيها لكلّ خروفٍ آخرَ (وتتساوى كميّة الخراف الأخرى)، فكم غراماً نصيب الخروف الأصغر؟`
          : `تُطعِم أمل ${p.sheep} خرافٍ بمجموع ${p.total} غراماً من الطعام، وتعطي الخروف الأصغر ثلاثةَ أمثال نصيب كلّ خروفٍ من الخراف الأخرى المتساوية. كم غراماً يحصل عليه كلّ خروفٍ من الخراف الأخرى؟`,
      promptEn:
        mode === "authentic"
          ? `Amal feeds ${p.sheep} sheep a total of ${p.total} g of dry food. She gives the smallest sheep twice as much as each of the other equal-share sheep. How many grams does the smallest sheep get?`
          : `Amal feeds ${p.sheep} sheep ${p.total} g in total, giving the smallest sheep 3 times as much as each of the other sheep. How many grams does each other sheep get?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `توزيع ${p.total} غراماً من الطعام على ${p.sheep} خراف`,
        preserveLtrCoordinates: true,
        data: {
          badgeAr: `إجمالي الطعام = ${p.total} غراماً`,
          badgeEn: `Total food = ${p.total} g`,
          lines: [
            `عدد الخراف = ${p.sheep}`,
            `نصيب الأصغر = ${p.mult} × نصيب كلّ خروفٍ آخر`,
          ],
        },
      },
      options,
      correctOptionId,
      parameters: { mode, sheep: p.sheep, total: p.total, mult: p.mult },
      summaryAr: `مجموع الحصص المتساوية = (${p.sheep} − 1) + ${p.mult} = ${totalParts} حصصٍ ← الحصّة الواحدة = ${otherShare} غراماً، ونصيب الأصغر = ${smallestShare} غراماً.`,
      summaryEn: `Total equal parts = ${totalParts} → 1 part = ${otherShare} g, smallest = ${smallestShare} g.`,
      stepsAr: [
        `نعتبر نصيب كلّ خروفٍ عاديٍّ حصّةً واحدةً، فيكون للخراف الـ ${p.sheep - 1} الأخرى ${p.sheep - 1} حصصٍ.`,
        `وللخروف الأصغر ${p.mult} حصصٍ، فيصبح إجمالي الحصص = ${totalParts}.`,
        `قيمة الحصّة الواحدة = ${p.total} ÷ ${totalParts} = ${otherShare} غراماً.`,
        mode === "authentic"
          ? `نصيب الخروف الأصغر = ${p.mult} × ${otherShare} = ${smallestShare} غراماً.`
          : `إذن نصيب كلّ خروفٍ من الخراف الأخرى = ${otherShare} غراماً.`,
      ],
      stepsEn: [
        `Total equal shares = (${p.sheep} − 1) + ${p.mult} = ${totalParts}.`,
        `One share = ${p.total} ÷ ${totalParts} = ${otherShare} g; answer = ${ans} g.`,
      ],
      hintsAr: [
        `اعتبر نصيب الخروف العاديّ "حصّةً واحدةً"، كم حصّةً للخروف الأصغر؟`,
        `اجمع عدد الحصص لجميع الخراف الـ ${p.sheep}.`,
        `اقسم ${p.total} على مجموع الحصص لتعرف قيمة الحصّة الواحدة.`,
      ],
      hintsEn: [
        `Treat one regular sheep's share as 1 unit.`,
        `Add all shares across the ${p.sheep} sheep (${totalParts} units).`,
        `Divide ${p.total} by ${totalParts}.`,
      ],
    };
  },
  solve(p) {
    const sheep = Number(p.sheep);
    const total = Number(p.total);
    const mult = Number(p.mult);
    const oneShare = total / (sheep - 1 + mult);
    return p.mode === "authentic" ? String(oneShare * mult) : String(oneShare);
  },
});

export const KSA_L2_TIER4: readonly TemplateGeneratorModule[] = [
  KSA_L2_T4_01,
  KSA_L2_T4_02,
  KSA_L2_T4_03,
  KSA_L2_T4_04,
  KSA_L2_T4_05,
  KSA_L2_T4_06,
  KSA_L2_T4_07,
  KSA_L2_T4_08,
  KSA_L2_T4_09,
  KSA_L2_T4_10,
  KSA_L2_T4_11,
  KSA_L2_T4_12,
  KSA_L2_T4_13,
  KSA_L2_T4_14,
  KSA_L2_T4_15,
];
