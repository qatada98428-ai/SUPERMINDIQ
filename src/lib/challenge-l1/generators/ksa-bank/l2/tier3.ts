/**
 * SUPER MIND CHALLENGE — Official Kangaroo KSA Bank (2020–2025)
 * Level 2 (Ecolier — Grades 3 & 4 / الصف الثالث والرابع الابتدائي)
 * Tier 3 (Easy — 3 Points): 15 Templates (KSA-L2-T3-01 .. KSA-L2-T3-15)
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

function nCr(n: number, r: number): number {
  if (r < 0 || r > n) return 0;
  let num = 1;
  let den = 1;
  for (let i = 0; i < r; i++) {
    num *= n - i;
    den *= i + 1;
  }
  return Math.round(num / den);
}

function subsetCountExtremum(maxPiece: number, target: number, findMax: boolean): number {
  const NEG = -1e9;
  const POS = 1e9;
  const dp: number[] = Array.from({ length: target + 1 }, () => (findMax ? NEG : POS));
  dp[0] = 0;
  for (let len = 1; len <= maxPiece; len++) {
    for (let s = target; s >= len; s--) {
      if (findMax) {
        if (dp[s - len] !== NEG && dp[s - len] + 1 > dp[s]) {
          dp[s] = dp[s - len] + 1;
        }
      } else {
        if (dp[s - len] !== POS && dp[s - len] + 1 < dp[s]) {
          dp[s] = dp[s - len] + 1;
        }
      }
    }
  }
  return dp[target];
}

/* ═══════════════════════════════════════════════════════════════════
   KSA-L2-T3-01
   Source: Kangaroo KSA 2024 Ecolier Q3 (Israa paints rows & columns)
   ═══════════════════════════════════════════════════════════════════ */
const KSA_L2_T3_01 = makeKangarooTemplate({
  templateId: "KSA-L2-T3-01",
  axis: "SPA",
  points: 3,
  build(rng) {
    const mode = rng.bool() ? "authentic" : "parallel";
    const presets =
      mode === "authentic"
        ? [
            { rows: 4, cols: 7, pr: 2, pc: 1 }, // Official 2024 Q3 -> 12
            { rows: 5, cols: 6, pr: 2, pc: 2 }, // 12
            { rows: 4, cols: 8, pr: 1, pc: 2 }, // 18
            { rows: 5, cols: 7, pr: 2, pc: 1 }, // 18
            { rows: 6, cols: 8, pr: 2, pc: 3 }, // 20
          ]
        : [
            { rows: 4, cols: 7, pr: 2, pc: 1 }, // Painted = 16
            { rows: 5, cols: 6, pr: 1, pc: 2 }, // Painted = 14
            { rows: 4, cols: 6, pr: 2, pc: 2 }, // Painted = 16
            { rows: 5, cols: 8, pr: 2, pc: 1 }, // Painted = 21
            { rows: 6, cols: 7, pr: 1, pc: 2 }, // Painted = 17
          ];
    const p = rng.pick(presets);
    const total = p.rows * p.cols;
    const white = (p.rows - p.pr) * (p.cols - p.pc);
    const painted = total - white;
    const ans = mode === "authentic" ? white : painted;

    const rowWord = p.pr === 1 ? "صفاً واحداً" : p.pr === 2 ? "صفَّين" : `${p.pr} صفوف`;
    const colWord = p.pc === 1 ? "عموداً واحداً" : p.pc === 2 ? "عمودين" : `${p.pc} أعمدة`;

    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors:
        mode === "authentic"
          ? [
              total - p.pr * p.cols - p.pc * p.rows,
              white + p.pr * p.pc,
              white - 2,
              white + 2,
              painted,
            ]
          : [
              p.pr * p.cols + p.pc * p.rows,
              painted - 2,
              painted + 2,
              white,
              painted + p.pr,
            ],
      minAllowed: 1,
      maxAllowed: total + 12,
    });

    return {
      scenarioId: mode,
      promptAr:
        mode === "authentic"
          ? `يحتوي الجدول المجاور على ${total} خليةً بيضاء (${p.rows} صفوف × ${p.cols} أعمدة). لوّنت إسراء ${rowWord} و${colWord} باللون الأحمر. كم خليةً ستبقى بيضاء؟`
          : `في لوحة مربعات بيضاء مكوّنة من ${p.rows} صفوف و${p.cols} أعمدة (${total} خليةً)، لوّن كريم ${rowWord} و${colWord} باللون الأحمر. كم خليةً أصبحت ملوّنةً بالأحمر؟`,
      promptEn:
        mode === "authentic"
          ? `The table has ${total} white cells (${p.rows} rows × ${p.cols} columns). Israa paints ${p.pr} row(s) and ${p.pc} column(s) red. How many cells remain white?`
          : `A white grid has ${p.rows} rows and ${p.cols} columns (${total} cells). Kareem paints ${p.pr} row(s) and ${p.pc} column(s) red. How many cells are painted red?`,
      visual: {
        component: "PaintGrid",
        rendererVersion: "1.0.0",
        ariaLabelAr: `جدول أبيض مكوّن من ${p.rows} صفوف و${p.cols} أعمدة`,
        preserveLtrCoordinates: true,
        data: {
          rows: p.rows,
          cols: p.cols,
          captionAr: `${p.rows} صفوف × ${p.cols} أعمدة = ${total} خليةً`,
          captionEn: `${p.rows} rows × ${p.cols} columns = ${total} cells`,
        },
      },
      options,
      correctOptionId,
      parameters: { mode, rows: p.rows, cols: p.cols, pr: p.pr, pc: p.pc },
      summaryAr:
        mode === "authentic"
          ? `بعد تلوين ${rowWord} و${colWord} يتبقّى (${p.rows} − ${p.pr}) × (${p.cols} − ${p.pc}) = ${white} خليةً بيضاء.`
          : `الخلايا البيضاء المتبقية هي ${white}، لذا فإنّ الخلايا الملوّنة تساوي ${total} − ${white} = ${painted}.`,
      summaryEn:
        mode === "authentic"
          ? `Remaining white cells = (${p.rows} − ${p.pr}) × (${p.cols} − ${p.pc}) = ${white}.`
          : `Painted cells = ${total} − ${white} = ${painted}.`,
      stepsAr: [
        `عدد الصفوف غير الملوّنة = ${p.rows} − ${p.pr} = ${p.rows - p.pr}.`,
        `عدد الأعمدة غير الملوّنة = ${p.cols} − ${p.pc} = ${p.cols - p.pc}.`,
        mode === "authentic"
          ? `عدد الخلايا البيضاء المتبقية = ${p.rows - p.pr} × ${p.cols - p.pc} = ${white}.`
          : `عدد الخلايا الملوّنة = ${total} − (${p.rows - p.pr} × ${p.cols - p.pc}) = ${painted}.`,
      ],
      stepsEn: [
        `Unpainted rows = ${p.rows - p.pr}, unpainted columns = ${p.cols - p.pc}.`,
        `Unpainted cells = ${p.rows - p.pr} × ${p.cols - p.pc} = ${white}.`,
        mode === "authentic" ? `Answer = ${white}.` : `Painted cells = ${total} − ${white} = ${painted}.`,
      ],
      hintsAr: [
        "لا تنسَ أنّ الصفوف والأعمدة الملوّنة تتقاطع في بعض الخلايا.",
        "فكّر أولاً في عدد الصفوف والأعمدة التي بقيت دون تلوين.",
        "اضرب عدد الصفوف المتبقية في عدد الأعمدة المتبقية لإيجاد الخلايا البيضاء.",
      ],
      hintsEn: [
        "Remember painted rows and columns overlap.",
        "Count how many rows and columns remain unpainted.",
        "Multiply unpainted rows by unpainted columns.",
      ],
    };
  },
  solve(p) {
    const rows = Number(p.rows);
    const cols = Number(p.cols);
    const pr = Number(p.pr);
    const pc = Number(p.pc);
    const white = (rows - pr) * (cols - pc);
    return p.mode === "authentic" ? String(white) : String(rows * cols - white);
  },
});

/* ═══════════════════════════════════════════════════════════════════
   KSA-L2-T3-02
   Source: Kangaroo KSA 2024 Ecolier Q4 (Soccer players in a circle)
   ═══════════════════════════════════════════════════════════════════ */
const KSA_L2_T3_02 = makeKangarooTemplate({
  templateId: "KSA-L2-T3-02",
  axis: "PTH",
  points: 3,
  build(rng) {
    const mode = rng.bool() ? "authentic" : "parallel";
    const authPresets = [
      { n: 11, step: 3, start: 1, k: 0 }, // Official 2024 Q4 -> 9
      { n: 9, step: 2, start: 1, k: 0 },  // 8
      { n: 13, step: 3, start: 1, k: 0 }, // 11
      { n: 11, step: 4, start: 1, k: 0 }, // 8
      { n: 10, step: 3, start: 1, k: 0 }, // 8
    ];
    const parPresets = [
      { n: 11, step: 3, start: 1, k: 5 }, // 5
      { n: 9, step: 2, start: 1, k: 6 },  // 4
      { n: 12, step: 5, start: 1, k: 4 }, // 9
      { n: 10, step: 3, start: 2, k: 5 }, // 7
      { n: 13, step: 4, start: 1, k: 4 }, // 4
    ];
    const p = rng.pick(mode === "authentic" ? authPresets : parPresets);
    const ans =
      mode === "authentic"
        ? (((p.start - 1 - p.step) % p.n) + p.n) % p.n + 1
        : ((p.start - 1 + p.k * p.step) % p.n) + 1;

    const stepOrd =
      p.step === 2 ? "ثاني" : p.step === 3 ? "ثالث" : p.step === 4 ? "رابع" : "خامس";

    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [
        ((ans) % p.n) + 1,
        ((ans - 2 + p.n) % p.n) + 1,
        ((ans + 1) % p.n) + 1,
        ((ans - 3 + p.n) % p.n) + 1,
        p.n,
      ],
      minAllowed: 1,
      maxAllowed: p.n,
    });

    return {
      scenarioId: mode,
      promptAr:
        mode === "authentic"
          ? `يقف ${p.n} لاعب كرة قدم مرقّمين من 1 إلى ${p.n} في دائرة. يركل كلّ لاعب الكرة إلى ${stepOrd} لاعبٍ بعده بالترتيب نفسه، ويبدأ اللاعب رقم ${p.start}. يستمر نمط التمرير حتى يحصل أحد اللاعبين على الكرة للمرّة الثانية. ما رقم اللاعب الذي سيركل الكرة للمرّة الأخيرة؟`
          : `يقف ${p.n} لاعباً مرقّمين من 1 إلى ${p.n} في دائرة. يبدأ اللاعب رقم ${p.start} ويمرّر كلّ لاعب الكرة إلى ${stepOrd} لاعبٍ يليه في الدائرة. ما رقم اللاعب الذي ستصله الكرة بعد التمريرة رقم ${p.k}؟`,
      promptEn:
        mode === "authentic"
          ? `${p.n} soccer players numbered 1 to ${p.n} stand in a circle. Starting with player ${p.start}, each player kicks the ball to the ${p.step}th player after them until someone gets the ball a second time. Who kicked the ball last?`
          : `${p.n} players numbered 1 to ${p.n} stand in a circle. Player ${p.start} starts and each passes to the ${p.step}th next player. Which player holds the ball after pass #${p.k}?`,
      visual: {
        component: "CirclePass",
        rendererVersion: "1.0.0",
        ariaLabelAr: `دائرة فيها ${p.n} لاعباً مع التمريرة الأولى من اللاعب ${p.start}`,
        preserveLtrCoordinates: true,
        data: {
          count: p.n,
          step: p.step,
          startPlayer: p.start,
          captionAr: `${p.n} لاعباً • كلّ تمريرة تتقدّم ${p.step}`,
          captionEn: `${p.n} players • +${p.step} per pass`,
        },
      },
      options,
      correctOptionId,
      parameters: { mode, n: p.n, step: p.step, start: p.start, k: p.k },
      summaryAr:
        mode === "authentic"
          ? `أوّل لاعب يستلم الكرة مرّة ثانية هو اللاعب رقم ${p.start}، واللاعب الذي مرّرها إليه هو اللاعب رقم ${ans}.`
          : `بعد ${p.k} تمريرات نتحرّك ${p.k} × ${p.step} = ${p.k * p.step} خطوةً حول الدائرة لنصل إلى اللاعب رقم ${ans}.`,
      summaryEn:
        mode === "authentic"
          ? `Player ${p.start} is the first to receive the ball twice, passed from player ${ans}.`
          : `After ${p.k} passes of +${p.step}, the ball reaches player ${ans}.`,
      stepsAr:
        mode === "authentic"
          ? [
              `لأنّ ${p.step} و${p.n} أوليّان نسبيّاً، ستمرّ الكرة على جميع اللاعبين قبل عودتها إلى اللاعب ${p.start}.`,
              `آخر لاعب يركل الكرة إلى اللاعب ${p.start} يسبقه بمقدار ${p.step} في الدائرة.`,
              `إذن رقم هذا اللاعب هو ${ans}.`,
            ]
          : [
              `نبدأ من اللاعب ${p.start} ونضيف ${p.step} في كلّ تمريرة.`,
              `مجموع الخطوات = ${p.k} × ${p.step} = ${p.k * p.step}.`,
              `باقي القسمة على ${p.n} يقودنا إلى اللاعب رقم ${ans}.`,
            ],
      stepsEn: [
        `Each pass advances by +${p.step} around the circle of ${p.n}.`,
        `Following the cyclic pattern gives player ${ans}.`,
      ],
      hintsAr: [
        `تتبّع أوّل ثلاث تمريرات بزيادة ${p.step} في كلّ مرّة (وعند تجاوز ${p.n} اطرح ${p.n}).`,
        mode === "authentic"
          ? `مَن هو اللاعب الذي إذا زدت ${p.step} على رقمه وصلت إلى اللاعب ${p.start}؟`
          : `أضف ${p.step} بمقدار ${p.k} مرّات مع الالتفاف حول ${p.n}.`,
        `تحقّق من الإجابة بالعدّ خطوةً خطوة على الدائرة.`,
      ],
      hintsEn: [
        `Add ${p.step} each pass, wrapping around ${p.n}.`,
        mode === "authentic"
          ? `Which player passes directly back to player ${p.start}?`
          : `Advance ${p.k * p.step} positions from ${p.start}.`,
        `Double-check around the circle.`,
      ],
    };
  },
  solve(p) {
    const n = Number(p.n);
    const step = Number(p.step);
    const start = Number(p.start);
    const k = Number(p.k);
    if (p.mode === "authentic") {
      return String((((start - 1 - step) % n) + n) % n + 1);
    }
    return String(((start - 1 + k * step) % n) + 1);
  },
});

/* ═══════════════════════════════════════════════════════════════════
   KSA-L2-T3-03
   Source: Kangaroo KSA 2024 Ecolier Q5 (3 consecutive 4-digit numbers)
   ═══════════════════════════════════════════════════════════════════ */
const KSA_L2_T3_03 = makeKangarooTemplate({
  templateId: "KSA-L2-T3-03",
  axis: "NUM",
  points: 3,
  build(rng) {
    const mode = rng.bool() ? "authentic" : "parallel";
    const mids =
      mode === "authentic"
        ? [4898, 3675, 5247, 7184, 6358] // 4898 is Official 2024 Q5
        : [2500, 4700, 6200, 8400, 3900]; // Carry-over twist
    const mid = rng.pick(mids);
    const s1 = String(mid - 1);
    const s2 = String(mid);
    const s3 = String(mid + 1);

    const p1 = s1.slice(0, 3);
    const p2 = s2.slice(0, 1);
    const p3 = s3.slice(2, 4);
    const correctStr = `${p1}, ${p2}, ${p3}`;

    const d1 = `${Number(p1) - 100}, ${Number(p2) - 1}, ${p3}`;
    const d2 = `${p1}, ${Number(p2) - 1}, ${String(Math.max(10, Number(p3) - 3)).padStart(2, "0")}`;
    const d3 = `${p1}, ${p2}, ${String(Math.max(0, Number(p3) - 1)).padStart(2, "0")}`;
    const d4 = `${Number(p1) - 1}, ${p2}, ${p3}`;
    const d5 = `${Number(p1) + 1}, ${p2}, ${String((Number(p3) + 1) % 100).padStart(2, "0")}`;

    const { options, correctOptionId } = buildFiveChoiceOptions({
      rng,
      correct: { canonicalValue: correctStr, labelAr: correctStr, labelEn: correctStr },
      distractors: [d1, d2, d3, d4, d5].map((s) => ({
        canonicalValue: s,
        labelAr: s,
        labelEn: s,
      })),
    });

    const cards = [`???${s1[3]}`, `?${s2.slice(1)}`, `${s3.slice(0, 2)}??`];

    return {
      scenarioId: mode,
      promptAr:
        mode === "authentic"
          ? `كتب محمّد 3 أعدادٍ متتاليةٍ كلّ منها مكوّن من 4 خانات، فمسحت أخته بعض الخانات كما في البطاقات أدناه. ما الأرقام المفقودة بالترتيب (من اليسار إلى اليمين)؟`
          : `على السبّورة 3 أعدادٍ متتاليةٍ من 4 خاناتٍ تصاعديّاً من اليسار إلى اليمين، وقد اختفت بعض خاناتها كما في البطاقات. ما الأرقام المفقودة (من اليسار إلى اليمين)؟`,
      promptEn:
        mode === "authentic"
          ? `Mohammad wrote 3 consecutive 4-digit numbers in a row and his sister erased some digits. What are the missing digits (from left to right)?`
          : `Three consecutive 4-digit numbers are written left to right with some digits erased. Find the missing digits (from left to right).`,
      visual: {
        component: "EatenCards",
        rendererVersion: "1.0.0",
        ariaLabelAr: `ثلاث بطاقات لأعداد متتالية بخانات مفقودة: ${cards.join(" ، ")}`,
        preserveLtrCoordinates: true,
        data: {
          cards,
          captionAr: "3 أعداد متتالية (مثال: 213 ، 214 ، 215)",
          captionEn: "3 consecutive numbers (e.g. 213, 214, 215)",
        },
      },
      options,
      correctOptionId,
      parameters: { mode, mid },
      summaryAr: `الأعداد الثلاثة المتتالية هي ${s1}، ${s2}، ${s3}، لذا فالأرقام المفقودة هي ${correctStr}.`,
      summaryEn: `The 3 consecutive numbers are ${s1}, ${s2}, ${s3}, so the missing digits are ${correctStr}.`,
      stepsAr: [
        `من البطاقة الثالثة نعرف أنّ خانة الآلاف هي ${s3[0]} وخانة المئات هي ${s3[1]}.`,
        `إذن العدد الأوسط هو ${s2}، فالعدد الذي يسبقه هو ${s1} والعدد الذي يليه هو ${s3}.`,
        `وبذلك تكون الأرقام المفقودة من اليسار إلى اليمين: ${correctStr}.`,
      ],
      stepsEn: [
        `The third card reveals the leading digits, fixing the middle number as ${s2}.`,
        `Thus the three numbers are ${s1}, ${s2}, ${s3}, giving ${correctStr}.`,
      ],
      hintsAr: [
        "انظر إلى أوّل رقمين في البطاقة الثالثة لتعرف خانة الآلاف والمئات.",
        "أكمل العدد الأوْسط أولاً ثم اطرح 1 للعدد الأيسر وأضف 1 للعدد الأيمن.",
        "انتبه إذا تغيّرت خانة المئات أو العشرات عند طرح 1 أو جمعه.",
      ],
      hintsEn: [
        "Use the third card to determine the thousands and hundreds digits.",
        "Find the middle number first, then subtract 1 and add 1.",
        "Watch out for carries/borrows across 00 or 99.",
      ],
    };
  },
  solve(p) {
    const mid = Number(p.mid);
    const s1 = String(mid - 1);
    const s2 = String(mid);
    const s3 = String(mid + 1);
    return `${s1.slice(0, 3)}, ${s2.slice(0, 1)}, ${s3.slice(2, 4)}`;
  },
});

/* ═══════════════════════════════════════════════════════════════════
   KSA-L2-T3-04
   Source: Kangaroo KSA 2024 Ecolier Q6 (Reem buys 3 items of distinct whole prices)
   Currency strictly DINAR (arCount + AR_NOUNS.dinar)
   ═══════════════════════════════════════════════════════════════════ */
const KSA_L2_T3_04 = makeKangarooTemplate({
  templateId: "KSA-L2-T3-04",
  axis: "NUM",
  points: 3,
  build(rng) {
    const mode = rng.bool() ? "authentic" : "parallel";
    const presets =
      mode === "authentic"
        ? [
            { items: 3, total: 7 },  // Official 2024 Q6 (converted to Dinar) -> 4
            { items: 3, total: 9 },  // 6
            { items: 3, total: 10 }, // 7
            { items: 3, total: 11 }, // 8
            { items: 3, total: 12 }, // 9
          ]
        : [
            { items: 4, total: 12 }, // 6
            { items: 4, total: 13 }, // 7
            { items: 4, total: 14 }, // 8
            { items: 4, total: 15 }, // 9
            { items: 4, total: 16 }, // 10
          ];
    const p = rng.pick(presets);
    const minOthers = ((p.items - 1) * p.items) / 2; // 1+2 = 3 for 3 items; 1+2+3 = 6 for 4 items
    const ans = p.total - minOthers;

    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [ans - 2, ans - 1, ans + 1, ans + 2, p.total - p.items],
      minAllowed: 1,
      maxAllowed: p.total,
      formatAr: (n) => arCount(n, AR_NOUNS.dinar),
      formatEn: (n) => (n === 1 ? "1 dinar" : `${n} dinars`),
    });

    return {
      scenarioId: mode,
      promptAr:
        mode === "authentic"
          ? `تدفع ريم ${arCount(p.total, AR_NOUNS.dinar, "acc")} مقابل 3 سلعٍ. إذا كان سعر كلّ سلعةٍ عدداً كليّاً موجباً ومختلفاً عن غيرها، فما أكبر سعرٍ ممكنٍ للسلعة الأغلى؟`
          : `اشترى طارق 4 سلعٍ بمبلغٍ إجماليٍّ قدره ${arCount(p.total, AR_NOUNS.dinar)}، بحيث كان سعر كلّ سلعةٍ عدداً صحيحاً موجباً ومختلفاً عن الأخرى. ما أكبر سعرٍ ممكنٍ لأغلى سلعةٍ اشتراها؟`,
      promptEn:
        mode === "authentic"
          ? `Reem pays ${p.total} dinars for 3 items. The cost of each item is a different positive whole number. What is the largest possible cost of the most expensive item?`
          : `Tarik buys 4 items for a total of ${p.total} dinars, each costing a different positive whole number of dinars. What is the maximum possible cost of the most expensive item?`,
      visual: {
        component: "NumberTiles",
        rendererVersion: "1.0.0",
        ariaLabelAr: `${p.items} سلعٍ بأسعار مختلفة مجموعها ${p.total} ديناراً`,
        preserveLtrCoordinates: true,
        data: {
          tiles: [
            ...Array.from({ length: p.items }, (_, i) => ({
              text: i === p.items - 1 ? "؟" : `سلعة ${i + 1}`,
              tone: i === p.items - 1 ? ("rose" as const) : ("purple" as const),
            })),
            { text: `= ${p.total}`, tone: "emerald" as const },
          ],
          captionAr: `المجموع = ${arCount(p.total, AR_NOUNS.dinar)} (أسعار مختلفة)`,
          captionEn: `Total = ${p.total} dinars (all distinct)`,
        },
      },
      options,
      correctOptionId,
      parameters: { mode, items: p.items, total: p.total },
      summaryAr: `لتكون السلعة الأغلى بأكبر سعرٍ ممكن نجعل أسعار السلع الأخرى أصغر ما يمكن (${
        p.items === 3 ? "1 و2" : "1 و2 و3"
      })، فيكون أكبر سعر = ${p.total} − ${minOthers} = ${arCount(ans, AR_NOUNS.dinar)}.`,
      summaryEn: `Make the other ${p.items - 1} items as cheap as possible (sum ${minOthers}), leaving ${p.total} − ${minOthers} = ${ans} dinars.`,
      stepsAr: [
        `أصغر ${p.items - 1} أعدادٍ صحيحةٍ موجبةٍ مختلفة هي ${p.items === 3 ? "1، 2" : "1، 2، 3"}.`,
        `مجموع أسعار السلع الأرخص = ${minOthers}.`,
        `إذن أكبر سعرٍ ممكنٍ للسلعة الأغلى = ${p.total} − ${minOthers} = ${arCount(ans, AR_NOUNS.dinar)}.`,
      ],
      stepsEn: [
        `Smallest ${p.items - 1} distinct positive integers sum to ${minOthers}.`,
        `Maximum price of the remaining item = ${p.total} − ${minOthers} = ${ans} dinars.`,
      ],
      hintsAr: [
        "لكي يكون أحد الأسعار أكبر ما يمكن، يجب أن تكون بقية الأسعار أصغر ما يمكن.",
        "ما أصغر أعدادٍ صحيحةٍ موجبةٍ ومختلفة يمكن اختيارها لبقية السلع؟",
        "اطرح مجموع تلك الأسعار الصغرى من المبلغ الإجمالي.",
      ],
      hintsEn: [
        "To maximize one price, minimize all the other prices.",
        "Pick the smallest distinct positive integers for the other items.",
        "Subtract their sum from the total cost.",
      ],
    };
  },
  solve(p) {
    const items = Number(p.items);
    const total = Number(p.total);
    const minOthers = ((items - 1) * items) / 2;
    return String(total - minOthers);
  },
});

/* ═══════════════════════════════════════════════════════════════════
   KSA-L2-T3-05
   Source: Kangaroo KSA 2024 Ecolier Q8 (Ali's Kangaroo poster on tiled wall)
   ═══════════════════════════════════════════════════════════════════ */
function countPosterTiles(
  r0: number,
  c0: number,
  pr: number,
  pc: number,
  topLeftGrey: boolean,
  wantGrey: boolean
): number {
  let cnt = 0;
  for (let r = r0; r < r0 + pr; r++) {
    for (let c = c0; c < c0 + pc; c++) {
      const isGrey = ((r + c) % 2 === 0) === topLeftGrey;
      if (isGrey === wantGrey) cnt++;
    }
  }
  return cnt;
}

const KSA_L2_T3_05 = makeKangarooTemplate({
  templateId: "KSA-L2-T3-05",
  axis: "VIS",
  points: 3,
  build(rng) {
    const mode = rng.bool() ? "authentic" : "parallel";
    const presets =
      mode === "authentic"
        ? [
            { tr: 8, tc: 11, r0: 1, c0: 2, pr: 6, pc: 7, tlg: true },  // Official 2024 Q8 -> 21
            { tr: 7, tc: 9, r0: 1, c0: 1, pr: 5, pc: 7, tlg: true },   // 18
            { tr: 8, tc: 10, r0: 1, c0: 2, pr: 6, pc: 6, tlg: true },  // 18
            { tr: 7, tc: 10, r0: 1, c0: 1, pr: 5, pc: 5, tlg: true },  // 13
            { tr: 8, tc: 11, r0: 2, c0: 2, pr: 4, pc: 7, tlg: false }, // 14
          ]
        : [
            { tr: 8, tc: 11, r0: 1, c0: 2, pr: 6, pc: 7, tlg: true },  // White = 21
            { tr: 7, tc: 9, r0: 1, c0: 1, pr: 5, pc: 7, tlg: true },   // White = 17
            { tr: 7, tc: 9, r0: 1, c0: 2, pr: 5, pc: 5, tlg: true },   // White = 13
            { tr: 8, tc: 10, r0: 1, c0: 1, pr: 6, pc: 5, tlg: false }, // White = 15
            { tr: 7, tc: 11, r0: 1, c0: 2, pr: 5, pc: 7, tlg: false }, // White = 18
          ];
    const p = rng.pick(presets);
    const wantGrey = mode === "authentic";
    const ans = countPosterTiles(p.r0, p.c0, p.pr, p.pc, p.tlg, wantGrey);
    const area = p.pr * p.pc;

    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [ans - 3, ans - 1, ans + 1, ans + 4, area],
      minAllowed: 4,
      maxAllowed: area + 10,
    });

    return {
      scenarioId: mode,
      promptAr:
        mode === "authentic"
          ? `لدى عليّ ملصق كنغر على حائط المطبخ المبلّط بنمطٍ متناوبٍ (رمادي وأبيض) كما في الشكل. كم بلاطةً رماديةً توجد خلف الملصق؟`
          : `علّقت مريم ملصق كنغر على حائطٍ مبلّطٍ بنمط رقعة الشطرنج (رمادي وأبيض) كما في الشكل. كم بلاطةً بيضاء توجد خلف الملصق؟`,
      promptEn:
        mode === "authentic"
          ? `Ali has a Kangaroo poster on his checkerboard kitchen wall as shown. How many grey tiles are hidden behind the poster?`
          : `Mariam hangs a Kangaroo poster on a checkerboard wall as shown. How many white tiles are hidden behind the poster?`,
      visual: {
        component: "PosterWall",
        rendererVersion: "1.0.0",
        ariaLabelAr: `حائط مبلّط بنمط متناوب رمادي وأبيض عليه ملصق كنغر يغطي ${p.pr} صفوف و${p.pc} أعمدة`,
        preserveLtrCoordinates: true,
        data: {
          totalRows: p.tr,
          totalCols: p.tc,
          posterRowStart: p.r0,
          posterColStart: p.c0,
          posterRows: p.pr,
          posterCols: p.pc,
          topLeftGrey: p.tlg,
          posterTitle: "KANGAROO",
          captionAr: wantGrey ? "كم بلاطةً رماديةً خلف الملصق؟" : "كم بلاطةً بيضاء خلف الملصق؟",
          captionEn: wantGrey ? "Grey tiles behind poster?" : "White tiles behind poster?",
        },
      },
      options,
      correctOptionId,
      parameters: {
        mode,
        r0: p.r0,
        c0: p.c0,
        pr: p.pr,
        pc: p.pc,
        tlg: p.tlg,
      },
      summaryAr: `يغطّي الملصق مستطيلاً أبعاده ${p.pr} × ${p.pc} = ${area} بلاطةً، ومنها ${ans} بلاطةً ${
        wantGrey ? "رماديةً" : "بيضاء"
      }.`,
      summaryEn: `The poster covers a ${p.pr} × ${p.pc} = ${area} tile rectangle containing ${ans} ${
        wantGrey ? "grey" : "white"
      } tiles.`,
      stepsAr: [
        `نعدّ الصفوف والأعمدة التي يغطيها الملصق: ${p.pr} صفوف و${p.pc} أعمدة (المجموع ${area} بلاطةً).`,
        `لأنّ الألوان تتناوب في كلّ صفّ وعمود، نتحقق من لون الزاوية العلوية اليسرى خلف الملصق.`,
        `بعد جمع عدد البلاطات ${wantGrey ? "الرمادية" : "البيضاء"} في الصفوف الـ ${p.pr} نحصل على ${ans}.`,
      ],
      stepsEn: [
        `The poster spans ${p.pr} rows by ${p.pc} columns (${area} tiles total).`,
        `Counting alternating ${wantGrey ? "grey" : "white"} tiles row by row yields ${ans}.`,
      ],
      hintsAr: [
        "احسب أوّلاً عدد الصفوف وعدد الأعمدة التي يغطّيها الملصق.",
        "راقب تناوب البلاطات الرمادية والبيضاء على أطراف الملصق لتعرف بداية كلّ صفّ.",
        "إذا كان أحد البُعدين زوجياً فإنّ نصف البلاطات رمادي ونصفها أبيض، وإلا فاللون الموجود في الأركان يزيد بواحدة.",
      ],
      hintsEn: [
        "First find the height and width of the poster in tiles.",
        "Use the visible border tiles to determine the top-left hidden tile color.",
        "If area is even, half are grey; if odd, the corner color has 1 more.",
      ],
    };
  },
  solve(p) {
    return String(
      countPosterTiles(
        Number(p.r0),
        Number(p.c0),
        Number(p.pr),
        Number(p.pc),
        Boolean(p.tlg),
        p.mode === "authentic"
      )
    );
  },
});

/* ═══════════════════════════════════════════════════════════════════
   KSA-L2-T3-06
   Source: Kangaroo KSA 2023 Ecolier Q2 (Equal unknown coins summing to total)
   Currency strictly DINAR
   ═══════════════════════════════════════════════════════════════════ */
const KSA_L2_T3_06 = makeKangarooTemplate({
  templateId: "KSA-L2-T3-06",
  axis: "NUM",
  points: 3,
  build(rng) {
    const mode = rng.bool() ? "authentic" : "parallel";
    const presets =
      mode === "authentic"
        ? [
            { known: [20, 10, 10, 1], qCount: 2, total: 51 }, // Official 2023 Q2 -> 5
            { known: [20, 10, 5, 2], qCount: 2, total: 57 },  // 10
            { known: [10, 10, 5, 1], qCount: 2, total: 30 },  // 2
            { known: [20, 20, 5, 2], qCount: 2, total: 55 },  // 4
            { known: [10, 5, 5, 1], qCount: 2, total: 37 },   // 8
          ]
        : [
            { known: [20, 10, 2], qCount: 3, total: 47 },     // 5
            { known: [20, 5, 1], qCount: 3, total: 56 },      // 10
            { known: [10, 10, 1], qCount: 3, total: 33 },     // 4
            { known: [20, 10, 5], qCount: 3, total: 53 },     // 6
            { known: [10, 5, 2], qCount: 3, total: 38 },      // 7
          ];
    const p = rng.pick(presets);
    const knownSum = p.known.reduce((a, b) => a + b, 0);
    const ans = (p.total - knownSum) / p.qCount;

    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [1, 2, 5, 10, 20, ans * p.qCount, ans + 1, ans - 1],
      minAllowed: 1,
      maxAllowed: 30,
      formatAr: (n) => arCount(n, AR_NOUNS.dinar),
      formatEn: (n) => (n === 1 ? "1 dinar" : `${n} dinars`),
    });

    const tiles: { text: string; tone?: "purple" | "amber" | "emerald" | "rose" | "slate" }[] = [];
    for (let i = 0; i < p.known.length; i++) {
      tiles.push({ text: String(p.known[i]), tone: "amber" });
    }
    for (let i = 0; i < p.qCount; i++) {
      tiles.push({ text: "؟", tone: "rose" });
    }
    tiles.push({ text: `= ${p.total}`, tone: "emerald" });

    return {
      scenarioId: mode,
      promptAr:
        mode === "authentic"
          ? `في المعادلة الموضّحة بالقطع النقدية، توجد عملتان عليهما علامة استفهام (؟) ولهما القيمة نفسها بالدينار. ما قيمة العملة الواحدة؟`
          : `في المعادلة الموضّحة، توجد ثلاث عملاتٍ متطابقةٍ عليها علامة استفهام (؟) لها القيمة نفسها بالدينار. ما قيمة كلّ عملةٍ منها؟`,
      promptEn:
        mode === "authentic"
          ? `The 2 coins marked with ? have the same value in dinars. What is the value of one ? coin?`
          : `The 3 coins marked with ? have the same value in dinars. What is the value of each ? coin?`,
      visual: {
        component: "NumberTiles",
        rendererVersion: "1.0.0",
        ariaLabelAr: `عملات قيمها ${p.known.join(" و")} مع ${p.qCount} عملات مجهولة مجموعها ${p.total} ديناراً`,
        preserveLtrCoordinates: true,
        data: {
          tiles,
          captionAr: `مجموع جميع العملات = ${arCount(p.total, AR_NOUNS.dinar)}`,
          captionEn: `Sum of all coins = ${p.total} dinars`,
        },
      },
      options,
      correctOptionId,
      parameters: { mode, known: p.known, qCount: p.qCount, total: p.total },
      summaryAr: `مجموع العملات المعلومة = ${knownSum}، فيكون مجموع العملات المجهولة = ${p.total} − ${knownSum} = ${
        p.total - knownSum
      }، إذن قيمة الواحدة = ${arCount(ans, AR_NOUNS.dinar)}.`,
      summaryEn: `Known sum = ${knownSum}, so the ${p.qCount} unknown coins sum to ${p.total - knownSum}; each is ${ans} dinars.`,
      stepsAr: [
        `نجمع قيم العملات المعلومة: ${p.known.join(" + ")} = ${knownSum}.`,
        `نطرح من المجموع الكلي: ${p.total} − ${knownSum} = ${p.total - knownSum}.`,
        `نقسم بالتساوي على ${p.qCount}: ${p.total - knownSum} ÷ ${p.qCount} = ${arCount(ans, AR_NOUNS.dinar)}.`,
      ],
      stepsEn: [
        `Sum of known coins = ${knownSum}.`,
        `Remaining sum = ${p.total} − ${knownSum} = ${p.total - knownSum}.`,
        `Divide by ${p.qCount}: ${ans} dinars.`,
      ],
      hintsAr: [
        "احسب أوّلاً مجموع العملات التي تعرف قيمتها.",
        "اطرح هذا المجموع من الناتج الكلي على اليمين.",
        `اقسم الباقي بالتساوي على ${p.qCount} لأنّ العملات المجهولة متساوية القيمة.`,
      ],
      hintsEn: [
        "Add up all the known coin values first.",
        "Subtract that sum from the total.",
        `Divide equally by ${p.qCount}.`,
      ],
    };
  },
  solve(p) {
    const known = p.known as number[];
    const knownSum = known.reduce((a, b) => a + b, 0);
    return String((Number(p.total) - knownSum) / Number(p.qCount));
  },
});

/* ═══════════════════════════════════════════════════════════════════
   KSA-L2-T3-07
   Source: Kangaroo KSA 2023 Ecolier Q3 (Gray circle with 2 holes on clock)
   ═══════════════════════════════════════════════════════════════════ */
function clockChordDist(a: number, b: number): number {
  const d = Math.abs(a - b) % 12;
  return Math.min(d, 12 - d);
}

const KSA_L2_T3_07 = makeKangarooTemplate({
  templateId: "KSA-L2-T3-07",
  axis: "TIM",
  points: 3,
  build(rng) {
    const mode = rng.bool() ? "authentic" : "parallel";
    if (mode === "authentic") {
      const presets = [
        {
          h1: 1,
          h2: 5, // Official 2023 Q3 (gap 4)
          good: [5, 9] as [number, number],
          bad: [
            [4, 9],
            [5, 10],
            [6, 9],
            [7, 12],
          ] as [number, number][],
        },
        {
          h1: 2,
          h2: 5, // gap 3
          good: [8, 11] as [number, number],
          bad: [
            [4, 8],
            [5, 9],
            [6, 11],
            [1, 6],
          ] as [number, number][],
        },
        {
          h1: 1,
          h2: 6, // gap 5
          good: [4, 9] as [number, number],
          bad: [
            [3, 7],
            [2, 8],
            [5, 9],
            [6, 10],
          ] as [number, number][],
        },
        {
          h1: 3,
          h2: 5, // gap 2
          good: [11, 1] as [number, number],
          bad: [
            [2, 5],
            [4, 8],
            [6, 9],
            [7, 10],
          ] as [number, number][],
        },
        {
          h1: 12,
          h2: 4, // gap 4
          good: [10, 2] as [number, number],
          bad: [
            [1, 6],
            [3, 6],
            [5, 10],
            [7, 12],
          ] as [number, number][],
        },
      ];
      const p = rng.pick(presets);
      const gap = clockChordDist(p.h1, p.h2);
      const fmt = (pair: [number, number]) => `${pair[0]}, ${pair[1]}`;
      const candidates = [p.good, ...p.bad];
      const { options, correctOptionId } = buildFiveChoiceOptions({
        rng,
        correct: {
          canonicalValue: fmt(p.good),
          labelAr: `${p.good[0]} و ${p.good[1]}`,
          labelEn: `${p.good[0]}, ${p.good[1]}`,
        },
        distractors: p.bad.map((b) => ({
          canonicalValue: fmt(b),
          labelAr: `${b[0]} و ${b[1]}`,
          labelEn: `${b[0]}, ${b[1]}`,
        })),
      });

      return {
        scenarioId: "authentic",
        promptAr: `وُضِعَ قرصٌ رماديّ به ثقبان فوق ساعة حائطٍ بحيث أظهرا العددين ${p.h1} و${p.h2} كما في الشكل. عند تدوير القرص حول مركزه، أيّ عددين من الخيارات الآتية يمكن رؤيتهما في الوقت نفسه؟`,
        promptEn: `A gray circle with 2 holes is placed on a clock face showing ${p.h1} and ${p.h2}. When rotated around its center, which two numbers can be seen at the same time?`,
        visual: {
          component: "CirclePass",
          rendererVersion: "1.0.0",
          ariaLabelAr: `ساعة مرقمة من 1 إلى 12 مع ثقبين عند العددين ${p.h1} و${p.h2}`,
          preserveLtrCoordinates: true,
          data: {
            count: 12,
            step: (p.h2 - p.h1 + 12) % 12,
            startPlayer: p.h1,
            captionAr: `الثقبان يظهران ${p.h1} و ${p.h2} (الفرق ${gap} ساعات)`,
            captionEn: `Holes show ${p.h1} and ${p.h2} (gap ${gap} h)`,
          },
        },
        options,
        correctOptionId,
        parameters: { mode: "authentic", h1: p.h1, h2: p.h2, candidates },
        summaryAr: `البعد بين الثقبين على الساعة ثابت ويساوي ${gap} ساعات، والزوج الوحيد الذي يحقق ذلك هو ${p.good[0]} و${p.good[1]}.`,
        summaryEn: `The holes always stay ${gap} hours apart on the clock, which only holds for ${p.good[0]} and ${p.good[1]}.`,
        stepsAr: [
          `المسافة الدائرية بين ${p.h1} و${p.h2} على الساعة تساوي ${gap} ساعات.`,
          `تدوير القرص لا يغيّر المسافة بين الثقبين.`,
          `بفحص الخيارات، نجد أنّ ${p.good[0]} و${p.good[1]} هما الوحيدان اللذان يفصل بينهما ${gap} ساعات.`,
        ],
        stepsEn: [
          `Distance between ${p.h1} and ${p.h2} is ${gap} hours.`,
          `Only ${p.good[0]} and ${p.good[1]} are ${gap} hours apart.`,
        ],
        hintsAr: [
          "عندما يدور القرص حول مركزه، هل تتغيّر المسافة بين الثقبين؟",
          `احسب عدد الساعات الفاصلة بين ${p.h1} و${p.h2} على الساعة.`,
          "ابحث في الخيارات عن العددين اللذين يفصل بينهما العدد نفسه من الساعات.",
        ],
        hintsEn: [
          "Rotating the disk preserves the distance between the two holes.",
          `Find the hour gap between ${p.h1} and ${p.h2}.`,
          "Match that exact gap among the options.",
        ],
      };
    }

    // Parallel mode: given rotated first hole, find the second hole clockwise
    const parPresets = [
      { h1: 1, h2: 5, target1: 7 },  // +4 -> 11
      { h1: 2, h2: 5, target1: 10 }, // +3 -> 1
      { h1: 1, h2: 6, target1: 9 },  // +5 -> 2
      { h1: 3, h2: 7, target1: 11 }, // +4 -> 3
      { h1: 2, h2: 4, target1: 11 }, // +2 -> 1
    ];
    const p = rng.pick(parPresets);
    const cwGap = (p.h2 - p.h1 + 12) % 12;
    const ans = ((p.target1 - 1 + cwGap) % 12) + 1;

    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [
        ((ans) % 12) + 1,
        ((ans - 2 + 12) % 12) + 1,
        ((p.target1 - 1 - cwGap + 12) % 12) + 1,
        ((ans + 2) % 12) + 1,
      ],
      minAllowed: 1,
      maxAllowed: 12,
    });

    return {
      scenarioId: "parallel",
      promptAr: `على ساعة حائطٍ، يوجد قرصٌ به ثقبان يظهران العدد ${p.h1} والعدد ${p.h2} باتجاه عقارب الساعة بعده. إذا أدرنا القرص بحيث أصبح الثقب الأوّل يظهر العدد ${p.target1}، فما العدد الذي سيظهره الثقب الثاني؟`,
      promptEn: `A disk on a clock has two holes showing ${p.h1} and ${p.h2} clockwise after it. If we rotate the disk so the first hole shows ${p.target1}, what number does the second hole show?`,
      visual: {
        component: "CirclePass",
        rendererVersion: "1.0.0",
        ariaLabelAr: `ساعة عليها ثقبان يظهران ${p.h1} و${p.h2}`,
        preserveLtrCoordinates: true,
        data: {
          count: 12,
          step: cwGap,
          startPlayer: p.h1,
          captionAr: `الثقب الثاني بعد الأوّل بـ ${cwGap} ساعات باتجاه عقارب الساعة`,
          captionEn: `Second hole is +${cwGap} h clockwise`,
        },
      },
      options,
      correctOptionId,
      parameters: { mode: "parallel", h1: p.h1, h2: p.h2, target1: p.target1 },
      summaryAr: `التقدّم باتجاه عقارب الساعة بمقدار ${cwGap} ساعات من العدد ${p.target1} يوصلنا إلى العدد ${ans}.`,
      summaryEn: `Moving ${cwGap} hours clockwise from ${p.target1} reaches ${ans}.`,
      stepsAr: [
        `الثقب الثاني يتقدّم على الأوّل بمقدار ${cwGap} ساعات باتجاه عقارب الساعة.`,
        `نضيف ${cwGap} إلى ${p.target1} على ساعة من 12 رقماً.`,
        `نصل إلى العدد ${ans}.`,
      ],
      stepsEn: [
        `Clockwise gap = ${cwGap} hours.`,
        `${p.target1} + ${cwGap} on a 12-hour clock = ${ans}.`,
      ],
      hintsAr: [
        `احسب كم ساعةً تفصل بين ${p.h1} و${p.h2} باتجاه عقارب الساعة.`,
        `ابدأ من العدد ${p.target1} وعدّ ذلك العدد من الساعات باتجاه عقارب الساعة.`,
        "بعد العدد 12 نعود إلى العدد 1.",
      ],
      hintsEn: [
        `Find the clockwise gap from ${p.h1} to ${p.h2}.`,
        `Count that many hours clockwise from ${p.target1}.`,
        "Wrap around after 12 to 1.",
      ],
    };
  },
  solve(p) {
    const h1 = Number(p.h1);
    const h2 = Number(p.h2);
    if (p.mode === "authentic") {
      const gap = clockChordDist(h1, h2);
      const candidates = p.candidates as [number, number][];
      const match = candidates.find((pair) => clockChordDist(pair[0], pair[1]) === gap)!;
      return `${match[0]}, ${match[1]}`;
    }
    const cwGap = (h2 - h1 + 12) % 12;
    return String(((Number(p.target1) - 1 + cwGap) % 12) + 1);
  },
});

/* ═══════════════════════════════════════════════════════════════════
   KSA-L2-T3-08
   Source: Kangaroo KSA 2023 Ecolier Q5 (Theatre lights on/off schedule)
   ═══════════════════════════════════════════════════════════════════ */
function countLightMinutes(g: number[], o: number[], b: number[], targetCount: number): number {
  let ans = 0;
  for (let i = 0; i < g.length; i++) {
    if (g[i] + o[i] + b[i] === targetCount) ans++;
  }
  return ans;
}

const KSA_L2_T3_08 = makeKangarooTemplate({
  templateId: "KSA-L2-T3-08",
  axis: "TIM",
  points: 3,
  build(rng) {
    const mode = rng.bool() ? "authentic" : "parallel";
    const schedules = [
      // Official 2023 Q5 schedule (exact 8 minutes with 2 lights, 2 minutes with 3 lights, 2 with 1 light)
      {
        g: [0, 1, 1, 1, 1, 0, 1, 1, 1, 0, 0, 0],
        o: [0, 0, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1],
        b: [1, 1, 1, 0, 0, 1, 1, 1, 0, 0, 1, 1],
      },
      {
        g: [1, 1, 1, 0, 0, 1, 1, 1, 0, 1, 1, 0],
        o: [0, 1, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1],
        b: [1, 0, 1, 1, 0, 1, 1, 0, 1, 1, 0, 1],
      },
      {
        g: [1, 1, 0, 1, 1, 1, 0, 0, 1, 1, 1, 0],
        o: [1, 0, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1],
        b: [0, 1, 1, 0, 1, 1, 1, 0, 1, 0, 1, 1],
      },
      {
        g: [0, 1, 1, 1, 0, 1, 1, 0, 1, 1, 0, 1],
        o: [1, 1, 0, 1, 1, 1, 0, 1, 1, 0, 1, 1],
        b: [1, 0, 1, 1, 1, 0, 1, 1, 0, 1, 1, 0],
      },
      {
        g: [1, 1, 1, 1, 0, 0, 1, 1, 1, 0, 1, 0],
        o: [0, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 1],
        b: [1, 0, 1, 1, 1, 0, 0, 1, 1, 1, 0, 1],
      },
    ];
    const sch = rng.pick(schedules);
    const targetCount = mode === "authentic" ? 2 : 3;
    const ans = countLightMinutes(sch.g, sch.o, sch.b, targetCount);

    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [ans - 2, ans - 1, ans + 1, ans + 2, ans + 3],
      minAllowed: 0,
      maxAllowed: 12,
      formatAr: (n) => (n === 1 ? "دقيقة واحدة" : n === 2 ? "دقيقتان" : n <= 10 ? `${n} دقائق` : `${n} دقيقةً`),
      formatEn: (n) => (n === 1 ? "1 minute" : `${n} minutes`),
    });

    const headers = ["الضوء", "1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12"];
    const toRow = (name: string, arr: number[]) => [name, ...arr.map((v) => (v === 1 ? "●" : "—"))];

    return {
      scenarioId: mode,
      promptAr:
        mode === "authentic"
          ? `يقوم مهندس الإضاءة في المسرح بتشغيل ثلاثة أضواء (أخضر، برتقالي، أزرق) وإطفائها حسب الجدول الموضّح لمدة 12 دقيقةً (الرمز ● يعني مضاء). كم دقيقةً يكون فيها ضوءان بالضبط قيد التشغيل في الوقت نفسه؟`
          : `وفق جدول تشغيل أضواء المسرح الثلاثة الموضّح لمدة 12 دقيقةً (الرمز ● يعني مضاء)، كم دقيقةً تكون فيها الأضواء الثلاثة جميعها مضاءةً في الوقت نفسه؟`,
      promptEn:
        mode === "authentic"
          ? `A theatre light engineer turns 3 lights on (●) and off (—) over 12 minutes as shown. How many minutes in total are EXACTLY 2 lights on at the same time?`
          : `According to the 12-minute theatre lighting plan (● = ON), how many minutes in total are ALL 3 lights on at the same time?`,
      visual: {
        component: "FunctionTable",
        rendererVersion: "1.0.0",
        ariaLabelAr: "جدول تشغيل الأضواء الثلاثة خلال 12 دقيقةً",
        preserveLtrCoordinates: true,
        data: {
          headers,
          rows: [
            toRow("أخضر", sch.g),
            toRow("برتقالي", sch.o),
            toRow("أزرق", sch.b),
          ],
          captionAr: "● = مضاء ، — = مطفأ (كلّ عمود يمثّل دقيقةً واحدةً)",
          captionEn: "● = ON, — = OFF (each column = 1 minute)",
        },
      },
      options,
      correctOptionId,
      parameters: { mode, g: sch.g, o: sch.o, b: sch.b, targetCount },
      summaryAr: `بفحص كلّ عمود (دقيقة) في الجدول نجد أنّ عدد الدقائق التي يظهر فيها الرمز ● بمقدار ${targetCount} مرّات هو ${ans}.`,
      summaryEn: `Checking each minute column, exactly ${ans} columns have ${targetCount} lights ON.`,
      stepsAr: [
        "نقرأ الجدول عموداً عموداً من الدقيقة 1 حتى الدقيقة 12.",
        `في كلّ عمود نعدّ كم ضوءاً يحمل الرمز (●).`,
        `عدد الأعمدة التي تحتوي على ${targetCount} رموز (●) بالضبط هو ${ans}.`,
      ],
      stepsEn: [
        "Inspect each column from minute 1 to minute 12.",
        `Count columns with exactly ${targetCount} active (●) lights: ${ans}.`,
      ],
      hintsAr: [
        "اقرأ الجدول عمودياً؛ كلّ عمود يمثّل دقيقةً واحدةً.",
        `ضع علامةً عند كلّ عمودٍ فيه ${targetCount} نقاط سوداء (●) بالضبط.`,
        "عدّ الأعمدة التي وضعت عليها علامةً لتجد الإجمالي.",
      ],
      hintsEn: [
        "Read column by column; each column is 1 minute.",
        `Mark every column with exactly ${targetCount} ● symbols.`,
        "Count the marked columns.",
      ],
    };
  },
  solve(p) {
    return String(
      countLightMinutes(
        p.g as number[],
        p.o as number[],
        p.b as number[],
        Number(p.targetCount)
      )
    );
  },
});

/* ═══════════════════════════════════════════════════════════════════
   KSA-L2-T3-09
   Source: Kangaroo KSA 2023 Ecolier Q7 (Amani builds towers of decreasing discs)
   ═══════════════════════════════════════════════════════════════════ */
const KSA_L2_T3_09 = makeKangarooTemplate({
  templateId: "KSA-L2-T3-09",
  axis: "COM",
  points: 3,
  build(rng) {
    const mode = rng.bool() ? "authentic" : "parallel";
    const presets =
      mode === "authentic"
        ? [
            { n: 4, k: 3 }, // Official 2023 Q7 -> 4
            { n: 5, k: 4 }, // 5
            { n: 6, k: 5 }, // 6
            { n: 7, k: 6 }, // 7
            { n: 8, k: 7 }, // 8
          ]
        : [
            { n: 4, k: 2 }, // 6
            { n: 5, k: 2 }, // 10
            { n: 6, k: 2 }, // 15
            { n: 5, k: 3 }, // 10
            { n: 6, k: 4 }, // 15
          ];
    const p = rng.pick(presets);
    const ans = nCr(p.n, p.k);

    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [ans - 2, ans - 1, ans + 1, ans + 2, p.n * p.k, p.n + p.k],
      minAllowed: 1,
      maxAllowed: 30,
    });

    const tiles = Array.from({ length: p.n }, (_, i) => ({
      text: `قرص ${i + 1}`,
      tone: (["amber", "purple", "emerald", "rose", "slate"] as const)[i % 5],
    }));

    return {
      scenarioId: mode,
      promptAr:
        mode === "authentic"
          ? `لدى أماني ${p.n} أقراصٍ بأحجامٍ مختلفةٍ، وتريد أن تبني برجاً من ${p.k} أقراصٍ بحيث يكون كلّ قرصٍ أصغر حجماً من القرص الذي يقع أسفله. كم برجاً مختلفاً يمكن أن تبنيه أماني؟`
          : `لدى بدر ${p.n} أقراصٍ خشبيةٍ مختلفة الأحجام، ويريد اختيار ${p.k} أقراصٍ ليبني بها برجاً بحيث يوضع الأصغر دائماً فوق الأكبر. كم برجاً مختلفاً يمكنه بناؤه؟`,
      promptEn:
        mode === "authentic"
          ? `Amani has ${p.n} discs of different sizes and wants to build a tower of ${p.k} discs so every disc is smaller than the one below it. How many different towers can she make?`
          : `Bader has ${p.n} differently sized discs and chooses ${p.k} of them to build a tower with each disc smaller than the one beneath it. How many distinct towers can he build?`,
      visual: {
        component: "NumberTiles",
        rendererVersion: "1.0.0",
        ariaLabelAr: `${p.n} أقراصٍ بأحجامٍ مختلفةٍ لاختيار ${p.k} منها`,
        preserveLtrCoordinates: true,
        data: {
          tiles,
          captionAr: `${p.n} أقراصٍ مختلفة الأحجام ← بناء برج من ${p.k}`,
          captionEn: `${p.n} distinct sizes → tower of ${p.k}`,
        },
      },
      options,
      correctOptionId,
      parameters: { mode, n: p.n, k: p.k },
      summaryAr: `كلّ مجموعةٍ مختارةٍ من ${p.k} أقراصٍ لها ترتيبٌ وحيدٌ من الأكبر إلى الأصغر، وعدد المجموعات الممكنة هو ${ans}.`,
      summaryEn: `Any chosen subset of ${p.k} discs has exactly one valid decreasing order, giving C(${p.n}, ${p.k}) = ${ans}.`,
      stepsAr:
        mode === "authentic"
          ? [
              `الشرط يجعل ترتيب أيّ ${p.k} أقراصٍ نختارها وحيداً (الأكبر في الأسفل والأصغر في الأعلى).`,
              `لصنع برجٍ من ${p.k} أقراصٍ من أصل ${p.n}، يكفي أن نستبعد قرصاً واحداً في كلّ مرّة.`,
              `بما أنّ لدينا ${p.n} أقراصٍ، يمكن استبعاد أيّ واحدٍ منها فينتج ${ans} أبراجٍ مختلفةٍ.`,
            ]
          : [
              `أيّ مجموعةٍ من ${p.k} أقراصٍ مختارةٍ من ${p.n} تشكّل برجاً واحداً فقط (من الأكبر للأسفل إلى الأصغر للأعلى).`,
              `عدد طرق اختيار ${p.k} أقراصٍ من أصل ${p.n} يساوي ${ans}.`,
            ],
      stepsEn: [
        `Each subset of ${p.k} discs stacks in a unique decreasing order.`,
        `Number of subsets = C(${p.n}, ${p.k}) = ${ans}.`,
      ],
      hintsAr: [
        "هل يمكن ترتيب الأقراص المختارة بأكثر من طريقةٍ واحدةٍ مع الحفاظ على شرط الحجم؟",
        mode === "authentic"
          ? "فكّر في القرص الذي ستتركه خارج البرج في كلّ مرّة."
          : "عدّ كم مجموعةٍ مختلفةٍ من الأقراص يمكنك اختيارها (دون اهتمام بالترتيب).",
        "كلّ اختيارٍ مختلفٍ للأقراص يعطي برجاً مختلفاً واحداً فقط.",
      ],
      hintsEn: [
        "Once you choose which discs to use, their order is forced.",
        mode === "authentic"
          ? "Think about which single disc you leave out."
          : `Count how many ways to pick ${p.k} discs out of ${p.n}.`,
        "Every distinct subset gives exactly one tower.",
      ],
    };
  },
  solve(p) {
    return String(nCr(Number(p.n), Number(p.k)));
  },
});

/* ═══════════════════════════════════════════════════════════════════
   KSA-L2-T3-10
   Source: Kangaroo KSA 2022 Ecolier Q5 (Kengu large + small jumps on number line)
   ═══════════════════════════════════════════════════════════════════ */
const KSA_L2_T3_10 = makeKangarooTemplate({
  templateId: "KSA-L2-T3-10",
  axis: "PTH",
  points: 3,
  build(rng) {
    const mode = rng.bool() ? "authentic" : "parallel";
    const authPresets = [
      { big: 2, smallCount: 2, target: 16, extraBig: 0 }, // Official 2022 Q5 -> 12
      { big: 2, smallCount: 2, target: 20, extraBig: 0 }, // 15
      { big: 3, smallCount: 2, target: 25, extraBig: 0 }, // 15
      { big: 2, smallCount: 3, target: 25, extraBig: 0 }, // 20
      { big: 3, smallCount: 1, target: 24, extraBig: 0 }, // 12
    ];
    const parPresets = [
      { big: 2, smallCount: 2, target: 0, cycles: 3, extraBig: 1 }, // 3*4+2 = 14 (10 jumps)
      { big: 3, smallCount: 2, target: 0, cycles: 4, extraBig: 1 }, // 4*5+3 = 23 (13 jumps)
      { big: 2, smallCount: 3, target: 0, cycles: 3, extraBig: 1 }, // 3*5+2 = 17 (13 jumps)
      { big: 4, smallCount: 2, target: 0, cycles: 3, extraBig: 0 }, // 3*6 = 18 (9 jumps)
      { big: 3, smallCount: 1, target: 0, cycles: 5, extraBig: 1 }, // 5*4+3 = 23 (11 jumps)
    ];

    if (mode === "authentic") {
      const p = rng.pick(authPresets);
      const cycleDist = p.big + p.smallCount;
      const cycleJumps = 1 + p.smallCount;
      const ans = (p.target / cycleDist) * cycleJumps;

      const { options, correctOptionId } = buildFiveNumericOptions({
        rng,
        correct: ans,
        pedagogicalDistractors: [
          p.target / cycleDist,
          ans - 3,
          ans - 2,
          ans + 2,
          p.target,
        ],
        minAllowed: 2,
        maxAllowed: 32,
      });

      const smallWord =
        p.smallCount === 1
          ? "قفزةٍ صغيرةٍ (طولها 1)"
          : p.smallCount === 2
          ? "قفزتين صغيرتين (طول كلٍّ منهما 1)"
          : `${p.smallCount} قفزاتٍ صغيرةٍ (طول كلٍّ منها 1)`;

      return {
        scenarioId: "authentic",
        promptAr: `يقفز الكنغر دائماً قفزةً كبيرةً (طولها ${p.big}) ثمّ ${smallWord} على خطّ الأعداد بنمطٍ متكرّرٍ. إذا بدأ عند العدد 0 وانتهى عند العدد ${p.target}، فكم عدد قفزات الكنغر؟`,
        promptEn: `Kengu always makes 1 large jump of length ${p.big} followed by ${p.smallCount} small jump(s) of length 1 on the number line. Starting at 0 and ending at ${p.target}, how many jumps does Kengu make?`,
        visual: {
          component: "CoinTrack",
          rendererVersion: "1.0.0",
          ariaLabelAr: `خطّ أعدادٍ يوضّح دورة قفز الكنغر من 0 إلى ${cycleDist}`,
          preserveLtrCoordinates: true,
          data: {
            maxNum: Math.min(12, Math.max(8, cycleDist * 2)),
            markers: [
              { pos: p.big, label: `+${p.big}` },
              { pos: cycleDist, label: "دورة 1" },
            ],
            ruleLineAr: `النمط: +${p.big} ثم ${Array.from({ length: p.smallCount }, () => "+1").join(" ، ")} ← المسافة ${cycleDist}`,
            ruleLineEn: `Pattern: +${p.big} then ${p.smallCount}×(+1) → distance ${cycleDist}`,
          },
        },
        options,
        correctOptionId,
        parameters: { mode: "authentic", big: p.big, smallCount: p.smallCount, target: p.target },
        summaryAr: `كلّ جولةٍ فيها ${cycleJumps} قفزاتٍ وتقطع مسافة ${cycleDist}، وللوصول إلى ${p.target} يلزم ${
          p.target / cycleDist
        } جولاتٍ = ${ans} قفزةً.`,
        summaryEn: `Each cycle uses ${cycleJumps} jumps to cover ${cycleDist}; ${p.target} ÷ ${cycleDist} = ${
          p.target / cycleDist
        } cycles → ${ans} jumps.`,
        stepsAr: [
          `في الجولة الواحدة يقفز الكنغر 1 + ${p.smallCount} = ${cycleJumps} قفزاتٍ.`,
          `المسافة المقطوعة في الجولة الواحدة = ${p.big} + ${p.smallCount} = ${cycleDist}.`,
          `عدد الجولات = ${p.target} ÷ ${cycleDist} = ${p.target / cycleDist}، إذن عدد القفزات = ${
            p.target / cycleDist
          } × ${cycleJumps} = ${ans}.`,
        ],
        stepsEn: [
          `One cycle = ${cycleJumps} jumps covering distance ${cycleDist}.`,
          `Cycles = ${p.target} ÷ ${cycleDist} = ${p.target / cycleDist}; total jumps = ${ans}.`,
        ],
        hintsAr: [
          "احسب أوّلاً المسافة التي يقطعها الكنغر في جولةٍ واحدةٍ كاملةٍ.",
          "اقسم المسافة الكليّة على مسافة الجولة الواحدة لتعرف عدد الجولات.",
          "اضرب عدد الجولات في عدد القفزات في كلّ جولةٍ.",
        ],
        hintsEn: [
          "Find the distance covered in 1 full cycle.",
          "Divide the target by the cycle distance.",
          "Multiply the number of cycles by the jumps per cycle.",
        ],
      };
    }

    const p = rng.pick(parPresets);
    const cycleDist = p.big + p.smallCount;
    const cycleJumps = 1 + p.smallCount;
    const totalJumps = p.cycles * cycleJumps + p.extraBig;
    const ans = p.cycles * cycleDist + p.extraBig * p.big;

    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [ans - 2, ans - 1, ans + 1, ans + 2, totalJumps],
      minAllowed: 4,
      maxAllowed: 40,
    });

    return {
      scenarioId: "parallel",
      promptAr: `بدأ الكنغر من العدد 0 على خطّ الأعداد، وهو يقفز دائماً قفزةً كبيرةً طولها ${p.big} ثمّ ${p.smallCount} قفزاتٍ صغيرةٍ طول كلٍّ منها 1. إلى أيّ عددٍ سيصل بعد أن يقفز ${totalJumps} قفزةً؟`,
      promptEn: `Starting at 0, Kengu repeats 1 big jump of ${p.big} followed by ${p.smallCount} small jumps of 1. What number does Kengu reach after ${totalJumps} jumps?`,
      visual: {
        component: "CoinTrack",
        rendererVersion: "1.0.0",
        ariaLabelAr: `خطّ أعدادٍ يوضّح قفزات الكنغر: +${p.big} ثم ${p.smallCount} قفزات +1`,
        preserveLtrCoordinates: true,
        data: {
          maxNum: Math.min(12, Math.max(8, cycleDist * 2)),
          markers: [
            { pos: p.big, label: `+${p.big}` },
            { pos: cycleDist, label: `بعد ${cycleJumps}` },
          ],
          ruleLineAr: `إجمالي القفزات = ${totalJumps} قفزةً`,
          ruleLineEn: `Total jumps = ${totalJumps}`,
        },
      },
      options,
      correctOptionId,
      parameters: { mode: "parallel", big: p.big, smallCount: p.smallCount, totalJumps },
      summaryAr: `${totalJumps} قفزةً تساوي ${p.cycles} جولاتٍ كاملةً${
        p.extraBig ? ` وقفزةً كبيرةً إضافيةً (+${p.big})` : ""
      }، فيصل الكنغر إلى العدد ${ans}.`,
      summaryEn: `${totalJumps} jumps = ${p.cycles} cycles${
        p.extraBig ? ` + 1 big jump (+${p.big})` : ""
      } = ${ans}.`,
      stepsAr: [
        `كلّ جولةٍ تتكوّن من ${cycleJumps} قفزاتٍ وتزيد الموقع بمقدار ${cycleDist}.`,
        `في ${totalJumps} قفزةً توجد ${p.cycles} جولاتٍ كاملةً وباقي ${p.extraBig} قفزةٍ كبيرةٍ.`,
        `الموقع النهائي = ${p.cycles} × ${cycleDist}${p.extraBig ? ` + ${p.big}` : ""} = ${ans}.`,
      ],
      stepsEn: [
        `Each cycle of ${cycleJumps} jumps advances ${cycleDist}.`,
        `Final position = ${ans}.`,
      ],
      hintsAr: [
        `اجمع عدد القفزات في جولةٍ واحدةٍ (${cycleJumps}).`,
        `اقسم ${totalJumps} على ${cycleJumps} لتعرف عدد الجولات الكاملة والباقي.`,
        "احسب المسافة من الجولات الكاملة ثم أضف مسافة القفزة المتبقية إن وُجدت.",
      ],
      hintsEn: [
        `One cycle takes ${cycleJumps} jumps.`,
        `Divide ${totalJumps} by ${cycleJumps} with remainder.`,
        "Add the distances of full cycles and any leftover jump.",
      ],
    };
  },
  solve(p) {
    const big = Number(p.big);
    const smallCount = Number(p.smallCount);
    const cycleDist = big + smallCount;
    const cycleJumps = 1 + smallCount;
    if (p.mode === "authentic") {
      return String((Number(p.target) / cycleDist) * cycleJumps);
    }
    let pos = 0;
    const totalJumps = Number(p.totalJumps);
    for (let i = 0; i < totalJumps; i++) {
      pos += i % cycleJumps === 0 ? big : 1;
    }
    return String(pos);
  },
});

/* ═══════════════════════════════════════════════════════════════════
   KSA-L2-T3-11
   Source: Kangaroo KSA 2022 Ecolier Q7 (2022 + □ = 2020 + □)
   ═══════════════════════════════════════════════════════════════════ */
const KSA_L2_T3_11 = makeKangarooTemplate({
  templateId: "KSA-L2-T3-11",
  axis: "NUM",
  points: 3,
  build(rng) {
    const mode = rng.bool() ? "authentic" : "parallel";
    const presets =
      mode === "authentic"
        ? [
            {
              a: 2022,
              b: 2020, // Official 2022 Q7 (diff 2)
              good: [3, 5] as [number, number],
              bad: [
                [1, 4],
                [3, 4],
                [2, 7],
                [8, 9],
              ] as [number, number][],
            },
            {
              a: 2025,
              b: 2022, // diff 3
              good: [4, 7] as [number, number],
              bad: [
                [2, 4],
                [5, 9],
                [3, 4],
                [1, 6],
              ] as [number, number][],
            },
            {
              a: 2024,
              b: 2020, // diff 4
              good: [2, 6] as [number, number],
              bad: [
                [3, 5],
                [4, 7],
                [1, 6],
                [5, 8],
              ] as [number, number][],
            },
            {
              a: 2026,
              b: 2021, // diff 5
              good: [3, 8] as [number, number],
              bad: [
                [2, 6],
                [4, 7],
                [1, 5],
                [6, 9],
              ] as [number, number][],
            },
            {
              a: 2023,
              b: 2021, // diff 2
              good: [6, 8] as [number, number],
              bad: [
                [2, 5],
                [4, 8],
                [3, 4],
                [1, 7],
              ] as [number, number][],
            },
          ]
        : [
            {
              a: 2025,
              b: 2023, // Subtraction diff 2
              good: [5, 7] as [number, number],
              bad: [
                [2, 5],
                [3, 4],
                [1, 6],
                [4, 8],
              ] as [number, number][],
            },
            {
              a: 2024,
              b: 2021, // diff 3
              good: [6, 9] as [number, number],
              bad: [
                [2, 4],
                [3, 7],
                [5, 6],
                [1, 8],
              ] as [number, number][],
            },
            {
              a: 2026,
              b: 2022, // diff 4
              good: [5, 9] as [number, number],
              bad: [
                [2, 5],
                [4, 6],
                [1, 8],
                [3, 6],
              ] as [number, number][],
            },
            {
              a: 2027,
              b: 2022, // diff 5
              good: [4, 9] as [number, number],
              bad: [
                [2, 6],
                [3, 7],
                [5, 8],
                [1, 4],
              ] as [number, number][],
            },
            {
              a: 2025,
              b: 2019, // diff 6
              good: [2, 8] as [number, number],
              bad: [
                [3, 7],
                [4, 9],
                [1, 5],
                [5, 9],
              ] as [number, number][],
            },
          ];
    const p = rng.pick(presets);
    const diff = Math.abs(p.a - p.b);
    const op = mode === "authentic" ? "+" : "−";
    const candidates = [p.good, ...p.bad];
    const canon = (pair: [number, number]) => `${pair[0]}, ${pair[1]}`;

    const { options, correctOptionId } = buildFiveChoiceOptions({
      rng,
      correct: {
        canonicalValue: canon(p.good),
        labelAr: `${p.good[0]} و ${p.good[1]}`,
        labelEn: `${p.good[0]} and ${p.good[1]}`,
      },
      distractors: p.bad.map((b) => ({
        canonicalValue: canon(b),
        labelAr: `${b[0]} و ${b[1]}`,
        labelEn: `${b[0]} and ${b[1]}`,
      })),
    });

    return {
      scenarioId: mode,
      promptAr: `أيّ زوجٍ من الأعداد التالية يمكن كتابته في المربعين الخاليين لجعل العبارة الآتية صحيحةً؟`,
      promptEn: `Which pair of numbers can be written in the two empty boxes to make the statement correct?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `معادلة ${p.a} ${op} مربع يساوي ${p.b} ${op} مربع`,
        preserveLtrCoordinates: true,
        data: {
          badgeAr: "موازنة المعادلة",
          badgeEn: "Balance the Equation",
          lines: [`${p.a} ${op} □  =  ${p.b} ${op} □`],
        },
      },
      options,
      correctOptionId,
      parameters: { mode, a: p.a, b: p.b, candidates },
      summaryAr: `الفرق بين ${p.a} و${p.b} هو ${diff}، والزوج الوحيد الذي يساوي الفرق بين عدديه ${diff} هو ${p.good[0]} و${p.good[1]}.`,
      summaryEn: `${p.a} − ${p.b} = ${diff}, and only ${p.good[0]} and ${p.good[1]} differ by ${diff}.`,
      stepsAr: [
        `نحسب الفرق بين العددين المعلومين: ${p.a} − ${p.b} = ${diff}.`,
        `لكي يتساوى الطرفان يجب أن يكون الفرق بين العددين في المربعين مساوياً لـ ${diff}.`,
        mode === "authentic"
          ? `بالتحقق: ${p.a} + ${p.good[0]} = ${p.b} + ${p.good[1]} = ${p.a + p.good[0]}.`
          : `بالتحقق: ${p.a} − ${p.good[1]} = ${p.b} − ${p.good[0]} = ${p.a - p.good[1]}.`,
      ],
      stepsEn: [
        `Difference between ${p.a} and ${p.b} is ${diff}.`,
        `Only (${p.good[0]}, ${p.good[1]}) has difference ${diff}.`,
      ],
      hintsAr: [
        `احسب الفرق بين ${p.a} و${p.b}.`,
        "يجب أن يكون الفرق بين العددين اللذين نضعهما في المربعين مساوياً للفرق نفسه.",
        "تحقق من الفرق بين كلّ زوجٍ من الخيارات.",
      ],
      hintsEn: [
        `Find ${p.a} − ${p.b}.`,
        "The two box numbers must have that exact same difference.",
        "Check the difference of each candidate pair.",
      ],
    };
  },
  solve(p) {
    const diff = Math.abs(Number(p.a) - Number(p.b));
    const candidates = p.candidates as [number, number][];
    const match = candidates.find((pair) => Math.abs(pair[0] - pair[1]) === diff)!;
    return `${match[0]}, ${match[1]}`;
  },
});

/* ═══════════════════════════════════════════════════════════════════
   KSA-L2-T3-12
   Source: Kangaroo KSA 2021 Ecolier Q6 (Measuring tape wrapped around cylinder)
   ═══════════════════════════════════════════════════════════════════ */
const KSA_L2_T3_12 = makeKangarooTemplate({
  templateId: "KSA-L2-T3-12",
  axis: "NUM",
  points: 3,
  build(rng) {
    const mode = rng.bool() ? "authentic" : "parallel";
    const presets =
      mode === "authentic"
        ? [
            { a: 6, b: 27, jumpRows: 1 },  // Official 2021 Q6 -> 48
            { a: 5, b: 23, jumpRows: 1 },  // 41
            { a: 8, b: 25, jumpRows: 1 },  // 42
            { a: 4, b: 20, jumpRows: 1 },  // 36
            { a: 7, b: 31, jumpRows: 1 },  // 55
          ]
        : [
            { a: 6, b: 24, jumpRows: 2 },  // 24 + 2*18 = 60
            { a: 5, b: 20, jumpRows: 2 },  // 20 + 2*15 = 50
            { a: 4, b: 19, jumpRows: 2 },  // 19 + 2*15 = 49
            { a: 7, b: 23, jumpRows: 2 },  // 23 + 2*16 = 55
            { a: 3, b: 15, jumpRows: 2 },  // 15 + 2*12 = 39
          ];
    const p = rng.pick(presets);
    const diff = p.b - p.a;
    const ans = p.b + p.jumpRows * diff;

    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [
        p.b + p.a,
        ans - 6,
        ans + 5,
        ans + diff,
        ans - 3,
      ],
      minAllowed: p.b + 2,
      maxAllowed: ans + diff + 15,
    });

    const rows: string[][] = [];
    if (p.jumpRows === 2) {
      rows.push(["اللفة 4", "—", "—", "?", "—", "—"]);
      rows.push(["اللفة 3", "—", "—", "—", "—", "—"]);
    } else {
      rows.push(["اللفة 3", "—", "—", "?", "—", "—"]);
    }
    rows.push([
      "اللفة 2",
      String(p.b - 2),
      String(p.b - 1),
      String(p.b),
      String(p.b + 1),
      String(p.b + 2),
    ]);
    rows.push([
      "اللفة 1",
      String(p.a - 2),
      String(p.a - 1),
      String(p.a),
      String(p.a + 1),
      String(p.a + 2),
    ]);

    return {
      scenarioId: mode,
      promptAr:
        mode === "authentic"
          ? `تمّ لفّ شريط قياسٍ مرقّمٍ بشكلٍ منتظمٍ حول أسطوانةٍ كما يوضّح الجدول، بحيث يقع العدد ${p.b} فوق العدد ${p.a} مباشرةً. ما العدد الذي يجب أن يكون مكان علامة الاستفهام (؟) في اللفة الثالثة فوق ${p.b} مباشرةً؟`
          : `لُفَّ شريط قياسٍ حول أسطوانةٍ بانتظام، فوقع العدد ${p.b} في اللفة الثانية فوق العدد ${p.a} في اللفة الأولى مباشرةً. ما العدد الذي سيقع فوق ${p.b} مباشرةً في اللفة الرابعة؟`,
      promptEn:
        mode === "authentic"
          ? `A measuring tape is wrapped regularly around a cylinder so ${p.b} is directly above ${p.a}. What number should be at ? directly above ${p.b} on the 3rd wrap?`
          : `A measuring tape is wrapped around a cylinder so ${p.b} (wrap 2) is directly above ${p.a} (wrap 1). What number is directly above ${p.b} on wrap 4?`,
      visual: {
        component: "FunctionTable",
        rendererVersion: "1.0.0",
        ariaLabelAr: `لفّات شريط القياس حول الأسطوانة مع ${p.a} أسفل ${p.b} وعلامة استفهام أعلاهما`,
        preserveLtrCoordinates: true,
        data: {
          headers: ["اللفة", "يسار 2", "يسار 1", "الوسط", "يمين 1", "يمين 2"],
          rows,
          captionAr: "شريط القياس ملفوف بانتظام حول أسطوانة",
          captionEn: "Measuring tape wrapped around cylinder",
        },
      },
      options,
      correctOptionId,
      parameters: { mode, a: p.a, b: p.b, jumpRows: p.jumpRows },
      summaryAr: `الفرق بين كلّ لفتين متتاليتين هو ${p.b} − ${p.a} = ${diff}، إذن العدد المطلوب = ${p.b} + ${
        p.jumpRows === 1 ? diff : `2 × ${diff}`
      } = ${ans}.`,
      summaryEn: `Each full wrap adds ${p.b} − ${p.a} = ${diff}, so ? = ${p.b} + ${p.jumpRows}×${diff} = ${ans}.`,
      stepsAr: [
        `الفرق بين العدد في اللفة الثانية والعدد أسفله في اللفة الأولى = ${p.b} − ${p.a} = ${diff}.`,
        `لأنّ الأسطوانة منتظمة، يزيد العدد في كلّ لفةٍ جديدةٍ بمقدار ${diff}.`,
        `إذن العدد مكان (؟) = ${p.b} + ${p.jumpRows} × ${diff} = ${ans}.`,
      ],
      stepsEn: [
        `One wrap circumference = ${p.b} − ${p.a} = ${diff}.`,
        `Going up ${p.jumpRows} wrap(s): ${p.b} + ${p.jumpRows * diff} = ${ans}.`,
      ],
      hintsAr: [
        `كم يزيد العدد ${p.b} عن العدد ${p.a} الذي تحته مباشرةً؟`,
        "يمثّل هذا الفرق طول دورةٍ كاملةٍ حول الأسطوانة.",
        `أضف هذا الفرق ${p.jumpRows === 1 ? "مرّةً واحدةً" : "مرّتين"} إلى العدد ${p.b}.`,
      ],
      hintsEn: [
        `Compute ${p.b} − ${p.a}.`,
        "That difference is one full wrap around the cylinder.",
        `Add it ${p.jumpRows} time(s) to ${p.b}.`,
      ],
    };
  },
  solve(p) {
    const a = Number(p.a);
    const b = Number(p.b);
    const jumpRows = Number(p.jumpRows);
    return String(b + jumpRows * (b - a));
  },
});

/* ═══════════════════════════════════════════════════════════════════
   KSA-L2-T3-13
   Source: Kangaroo KSA 2021 Ecolier Q7 (Gold & silver rockets stars)
   ═══════════════════════════════════════════════════════════════════ */
const KSA_L2_T3_13 = makeKangarooTemplate({
  templateId: "KSA-L2-T3-13",
  axis: "NUM",
  points: 3,
  build(rng) {
    const mode = rng.bool() ? "authentic" : "parallel";
    const presets =
      mode === "authentic"
        ? [
            { total: 20, diff: 6 },  // Official 2021 Q7 -> Gold = 13
            { total: 24, diff: 8 },  // 16
            { total: 30, diff: 4 },  // 17
            { total: 26, diff: 10 }, // 18
            { total: 34, diff: 6 },  // 20
          ]
        : [
            { total: 20, diff: 6 },  // Silver = 7
            { total: 28, diff: 6 },  // 11
            { total: 32, diff: 8 },  // 12
            { total: 22, diff: 4 },  // 9
            { total: 36, diff: 10 }, // 13
          ];
    const p = rng.pick(presets);
    const silver = (p.total - p.diff) / 2;
    const gold = (p.total + p.diff) / 2;
    const ans = mode === "authentic" ? gold : silver;

    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [
        mode === "authentic" ? silver : gold,
        p.total / 2,
        ans - 2,
        ans + 2,
        ans - 1,
      ],
      minAllowed: 2,
      maxAllowed: p.total,
    });

    return {
      scenarioId: mode,
      promptAr:
        mode === "authentic"
          ? `أطلق حامد لعبتين ناريتين في الوقت نفسه؛ إحداهما ذهبية والأخرى فضية، فأطلقتا معاً ${p.total} شرارةً. إذا أطلقت الذهبية ${p.diff} شراراتٍ أكثر من الفضية، فكم شرارةً أطلقتها اللعبة النارية الذهبية؟`
          : `أطلقت لعبتان ناريتان (ذهبية وفضية) ${p.total} نجمةً ضوئيةً في المجموع، وكانت شرارات الذهبية تزيد على الفضية بمقدار ${p.diff}. كم نجمةً أطلقتها اللعبة الفضية؟`,
      promptEn:
        mode === "authentic"
          ? `Hamed fired a gold and a silver rocket together. They exploded into ${p.total} stars in total, and the gold rocket produced ${p.diff} more stars than the silver one. How many stars did the gold rocket produce?`
          : `A gold and a silver rocket exploded into ${p.total} stars altogether. The gold rocket produced ${p.diff} more than the silver one. How many stars did the silver rocket produce?`,
      visual: {
        component: "ShapeEquation",
        rendererVersion: "1.0.0",
        ariaLabelAr: `معادلتا مجموع وفرق الشرارات: المجموع ${p.total} والفرق ${p.diff}`,
        preserveLtrCoordinates: true,
        data: {
          equations: [`★ + ◆ = ${p.total}`, `★ − ◆ = ${p.diff}`],
          captionAr:
            mode === "authentic"
              ? "★ الذهبية ، ◆ الفضية — أوجد ★"
              : "★ الذهبية ، ◆ الفضية — أوجد ◆",
          captionEn:
            mode === "authentic" ? "★ Gold, ◆ Silver — Find ★" : "★ Gold, ◆ Silver — Find ◆",
        },
      },
      options,
      correctOptionId,
      parameters: { mode, total: p.total, diff: p.diff },
      summaryAr: `الفضية = (${p.total} − ${p.diff}) ÷ 2 = ${silver}، والذهبية = ${silver} + ${p.diff} = ${gold}.`,
      summaryEn: `Silver = (${p.total} − ${p.diff}) ÷ 2 = ${silver}, Gold = ${silver} + ${p.diff} = ${gold}.`,
      stepsAr: [
        `نطرح الزيادة (${p.diff}) من المجموع الكلي: ${p.total} − ${p.diff} = ${p.total - p.diff}.`,
        `نقسم الناتج على 2 لإيجاد الفضية: ${p.total - p.diff} ÷ 2 = ${silver}.`,
        mode === "authentic"
          ? `نضيف الزيادة لإيجاد الذهبية: ${silver} + ${p.diff} = ${gold}.`
          : `إذن عدد شرارات اللعبة الفضية يساوي ${silver}.`,
      ],
      stepsEn: [
        `Subtract the difference: ${p.total} − ${p.diff} = ${p.total - p.diff}.`,
        `Divide by 2: Silver = ${silver}, Gold = ${gold}.`,
      ],
      hintsAr: [
        `ماذا يتبقّى لو طرحنا الشرارات الزائدة (${p.diff}) من المجموع الكلي (${p.total})؟`,
        "بعد طرح الزيادة، يصبح نصيب اللعبتين متساوياً، فاقسم على 2.",
        mode === "authentic"
          ? "لا تنسَ إعادة الزيادة لإيجاد شرارات اللعبة الذهبية."
          : "العدد الناتج بعد القسمة على 2 هو عدد شرارات اللعبة الفضية.",
      ],
      hintsEn: [
        `Remove the extra ${p.diff} stars from ${p.total}.`,
        "Divide the remainder by 2 to get the smaller amount.",
        mode === "authentic" ? `Add ${p.diff} back for the gold rocket.` : "That gives the silver rocket directly.",
      ],
    };
  },
  solve(p) {
    const total = Number(p.total);
    const diff = Number(p.diff);
    return p.mode === "authentic"
      ? String((total + diff) / 2)
      : String((total - diff) / 2);
  },
});

/* ═══════════════════════════════════════════════════════════════════
   KSA-L2-T3-14
   Source: Kangaroo KSA 2020 Ecolier Q8 (Khaled covers 1×L strip with max distinct pieces)
   ═══════════════════════════════════════════════════════════════════ */
const KSA_L2_T3_14 = makeKangarooTemplate({
  templateId: "KSA-L2-T3-14",
  axis: "COM",
  points: 3,
  build(rng) {
    const mode = rng.bool() ? "authentic" : "parallel";
    const presets =
      mode === "authentic"
        ? [
            { maxPiece: 7, target: 17 }, // Official 2020 Q8 -> 5 (1+2+3+4+7)
            { maxPiece: 7, target: 13 }, // 4 (1+2+3+7)
            { maxPiece: 7, target: 22 }, // 6 (1+2+3+4+5+7)
            { maxPiece: 6, target: 12 }, // 4 (1+2+3+6)
            { maxPiece: 8, target: 20 }, // 5 (1+2+3+6+8)
          ]
        : [
            { maxPiece: 7, target: 17 }, // Min pieces = 3 (7+6+4)
            { maxPiece: 7, target: 20 }, // Min pieces = 4 (7+6+5+2)
            { maxPiece: 6, target: 14 }, // Min pieces = 3 (6+5+3)
            { maxPiece: 8, target: 15 }, // Min pieces = 2 (8+7)
            { maxPiece: 8, target: 25 }, // Min pieces = 4 (8+7+6+4)
          ];
    const p = rng.pick(presets);
    const findMax = mode === "authentic";
    const ans = subsetCountExtremum(p.maxPiece, p.target, findMax);

    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [ans - 2, ans - 1, ans + 1, ans + 2, p.maxPiece],
      minAllowed: 1,
      maxAllowed: p.maxPiece + 2,
    });

    const tiles = Array.from({ length: p.maxPiece }, (_, i) => ({
      text: `${i + 1}`,
      tone: (["slate", "purple", "amber", "emerald"] as const)[i % 4],
    }));

    return {
      scenarioId: mode,
      promptAr:
        mode === "authentic"
          ? `لدى خالد ${p.maxPiece} شرائحَ مختلفةً أطوالها 1، 2، ...، ${p.maxPiece} مربّعات. يريد تغطية شريطٍ طوله ${p.target} مربّعاً بالكامل دون تداخلٍ، مستخدماً أكبر عددٍ ممكنٍ من الشرائح المختلفة. كم شريحةً سيستخدم؟`
          : `لدى سلمى ${p.maxPiece} شرائحَ أطوالها من 1 إلى ${p.maxPiece} مربّعات. تريد تغطية شريطٍ طوله ${p.target} مربّعاً دون تداخلٍ، مستخدماً أقلّ عددٍ ممكنٍ من الشرائح المختلفة. كم شريحةً ستستخدم؟`,
      promptEn:
        mode === "authentic"
          ? `Khaled has ${p.maxPiece} strips of lengths 1 through ${p.maxPiece}. He covers a 1×${p.target} grid without overlap using as MANY different strips as possible. How many strips does he use?`
          : `Salma has ${p.maxPiece} strips of lengths 1 through ${p.maxPiece}. She covers a 1×${p.target} grid without overlap using as FEW different strips as possible. How many strips does she use?`,
      visual: {
        component: "NumberTiles",
        rendererVersion: "1.0.0",
        ariaLabelAr: `شرائح أطوالها من 1 إلى ${p.maxPiece} لتغطية طول ${p.target}`,
        preserveLtrCoordinates: true,
        data: {
          tiles,
          captionAr: `الطول المطلوب تغطيته = ${p.target} مربّعاً`,
          captionEn: `Target strip length = ${p.target}`,
        },
      },
      options,
      correctOptionId,
      parameters: { mode, maxPiece: p.maxPiece, target: p.target },
      summaryAr:
        mode === "authentic"
          ? `للحصول على أكبر عددٍ من الشرائح نبدأ بأصغر الأطوال (1 + 2 + ...) دون تجاوز ${p.target}، فنجد أنّ أكبر عددٍ ممكنٍ هو ${ans} شرائح.`
          : `للحصول على أقلّ عددٍ من الشرائح نبدأ بأكبر الأطوال (${p.maxPiece} + ${p.maxPiece - 1} + ...) حتى نبلغ ${p.target}، فنجد أنّ أقلّ عددٍ ممكنٍ هو ${ans}.`,
      summaryEn:
        mode === "authentic"
          ? `Using the smallest strips first shows at most ${ans} distinct strips can sum to ${p.target}.`
          : `Using the largest strips first shows at least ${ans} distinct strips are needed for ${p.target}.`,
      stepsAr:
        mode === "authentic"
          ? [
              `مجموع أصغر ${ans} شرائح لا يتجاوز ${p.target}، ويمكن تعديل أكبرها ليصبح المجموع ${p.target} بالضبط.`,
              `أمّا مجموع أصغر ${ans + 1} شرائح فهو ${((ans + 1) * (ans + 2)) / 2} وهو أكبر من ${p.target}.`,
              `إذن أكبر عددٍ ممكنٍ من الشرائح هو ${ans}.`,
            ]
          : [
              `نجمع أكبر الشرائح تنازلياً من ${p.maxPiece}.`,
              `مجموع أكبر ${ans - 1} شرائح أقلّ من ${p.target}، بينما يمكن تغطية ${p.target} باستخدام ${ans} شرائحَ مختلفةٍ.`,
            ],
      stepsEn: [
        `Compare greedy prefix sums against target ${p.target}.`,
        `Optimal count of distinct strips = ${ans}.`,
      ],
      hintsAr: [
        mode === "authentic"
          ? "لكي تستخدم أكبر عددٍ من الشرائح، اختر الشرائح الأصغر أوّلاً."
          : "لكي تستخدم أقلّ عددٍ من الشرائح، اختر الشرائح الأطول أوّلاً.",
        mode === "authentic"
          ? "اجمع 1 + 2 + 3 + ... وتوقّف قبل أن يتجاوز المجموع العدد المطلوب."
          : `اجمع ${p.maxPiece} + ${p.maxPiece - 1} + ... حتى تصل إلى ${p.target} أو تتجاوزه.`,
        "تحقق من إمكانية تعديل إحدى الشرائح لتحصل على المجموع بالضبط.",
      ],
      hintsEn: [
        mode === "authentic"
          ? "Pick the shortest strips first to maximize the count."
          : "Pick the longest strips first to minimize the count.",
        "Check cumulative sums against the target length.",
        "Adjust the last strip to hit the target exactly.",
      ],
    };
  },
  solve(p) {
    return String(
      subsetCountExtremum(Number(p.maxPiece), Number(p.target), p.mode === "authentic")
    );
  },
});

/* ═══════════════════════════════════════════════════════════════════
   KSA-L2-T3-15
   Source: Kangaroo KSA 2025 Ecolier Q2 (Sama places 4 digits in □ + □ - □ + □)
   ═══════════════════════════════════════════════════════════════════ */
const KSA_L2_T3_15 = makeKangarooTemplate({
  templateId: "KSA-L2-T3-15",
  axis: "NUM",
  points: 3,
  build(rng) {
    const mode = rng.bool() ? "authentic" : "parallel";
    if (mode === "authentic") {
      const presets = [
        {
          digits: [2, 0, 2, 5], // Official 2025 Q2 -> 5, 2, 0, 2 (answer E)
          good: [5, 2, 0, 2],
          bad: [
            [0, 2, 2, 5],
            [0, 5, 2, 2],
            [2, 5, 2, 0],
            [5, 0, 2, 2],
          ],
        },
        {
          digits: [3, 1, 4, 6],
          good: [6, 4, 1, 3],
          bad: [
            [1, 6, 3, 4],
            [6, 1, 4, 3],
            [4, 3, 6, 1],
            [3, 1, 4, 6],
          ],
        },
        {
          digits: [2, 0, 3, 7],
          good: [7, 3, 0, 2],
          bad: [
            [0, 7, 2, 3],
            [7, 0, 3, 2],
            [3, 7, 2, 0],
            [2, 0, 7, 3],
          ],
        },
        {
          digits: [5, 1, 5, 8],
          good: [8, 5, 1, 5],
          bad: [
            [1, 8, 5, 5],
            [8, 1, 5, 5],
            [5, 8, 5, 1],
            [5, 5, 8, 1],
          ],
        },
        {
          digits: [4, 2, 6, 9],
          good: [9, 6, 2, 4],
          bad: [
            [2, 9, 4, 6],
            [9, 2, 6, 4],
            [6, 4, 9, 2],
            [4, 9, 6, 2],
          ],
        },
      ];
      const p = rng.pick(presets);
      const fmt = (arr: number[]) => arr.join(" , ");
      const candidates = [p.good, ...p.bad];
      const maxVal = p.good[0] + p.good[1] - p.good[2] + p.good[3];

      const { options, correctOptionId } = buildFiveChoiceOptions({
        rng,
        correct: { canonicalValue: fmt(p.good), labelAr: fmt(p.good), labelEn: fmt(p.good) },
        distractors: p.bad.map((b) => ({
          canonicalValue: fmt(b),
          labelAr: fmt(b),
          labelEn: fmt(b),
        })),
      });

      return {
        scenarioId: "authentic",
        promptAr: `تكتب سما الأرقام الأربعة (${p.digits.join(" ، ")}) في المربّعات الأربعة للعبارة الموضّحة (من اليسار إلى اليمين). أيّ ترتيبٍ للأرقام يعطي أكبر ناتجٍ ممكنٍ؟`,
        promptEn: `Sama writes the four digits (${p.digits.join(", ")}) in the four boxes below (left to right). Which ordering gives the largest result?`,
        visual: {
          component: "MathCard",
          rendererVersion: "1.0.0",
          ariaLabelAr: `العبارة مربع + مربع − مربع + مربع باستخدام الأرقام ${p.digits.join(" ، ")}`,
          preserveLtrCoordinates: true,
          data: {
            badgeAr: `الأرقام: ${p.digits.join(" ، ")}`,
            badgeEn: `Digits: ${p.digits.join(", ")}`,
            lines: ["□  +  □  −  □  +  □  =  أكبر ناتج"],
          },
        },
        options,
        correctOptionId,
        parameters: { mode: "authentic", candidates },
        summaryAr: `للحصول على أكبر ناتجٍ يجب وضع أصغر رقمٍ (${p.good[2]}) بعد إشارة الطرح، وهو متحقق فقط في الترتيب ${fmt(p.good)} ويعطي ${maxVal}.`,
        summaryEn: `To maximize a + b − c + d, place the smallest digit (${p.good[2]}) in the subtracted box c, giving ${fmt(p.good)} = ${maxVal}.`,
        stepsAr: [
          `في العبارة (أ + ب − ج + د)، يتمّ جمع ثلاثة أرقامٍ وطرح الرقم الثالث فقط (ج).`,
          `لكي يكون الناتج أكبر ما يمكن، نضع أصغر رقمٍ (${p.good[2]}) في المربّع الثالث.`,
          `الترتيب الوحيد الذي يضع ${p.good[2]} في الموضع الثالث هو (${fmt(p.good)}) وناتجه ${maxVal}.`,
        ],
        stepsEn: [
          `Only the 3rd box is subtracted.`,
          `Putting the smallest digit ${p.good[2]} in the 3rd box maximizes the result (${maxVal}).`,
        ],
        hintsAr: [
          "انظر إلى الإشارات: كم رقماً نجمع وكم رقماً نطرح؟",
          "لكي يكبر الناتج، يجب أن يكون الرقم المطروح أصغر ما يمكن.",
          "ابحث عن الخيار الذي يضع أصغر رقمٍ في الموضع الثالث (بعد إشارة الطرح).",
        ],
        hintsEn: [
          "Notice three boxes are added and only the 3rd box is subtracted.",
          "Make the subtracted number as small as possible.",
          "Find the option with the smallest digit in position 3.",
        ],
      };
    }

    // Parallel mode: compute the largest possible value directly
    const parPresets = [
      [2, 0, 2, 5], // 9
      [3, 1, 5, 7], // 14
      [4, 2, 6, 8], // 16
      [1, 3, 6, 9], // 17
      [2, 4, 7, 8], // 17
    ];
    const digits = rng.pick(parPresets);
    const minD = Math.min(...digits);
    const sumD = digits.reduce((a, b) => a + b, 0);
    const ans = sumD - 2 * minD;

    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [sumD, ans - 2, ans - 4, ans + 2, ans - 1],
      minAllowed: 1,
      maxAllowed: sumD + 5,
    });

    return {
      scenarioId: "parallel",
      promptAr: `رتّبت ليلى الأرقام الأربعة (${digits.join(" ، ")}) داخل المربّعات في العبارة (□ + □ − □ + □) لتحصل على أكبر ناتجٍ ممكنٍ. ما قيمة هذا الناتج الأكبر؟`,
      promptEn: `Layla arranges the four digits (${digits.join(", ")}) into □ + □ − □ + □ to get the largest possible result. What is this largest result?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `العبارة مربع + مربع − مربع + مربع بالأرقام ${digits.join(" ، ")}`,
        preserveLtrCoordinates: true,
        data: {
          badgeAr: `الأرقام: ${digits.join(" ، ")}`,
          badgeEn: `Digits: ${digits.join(", ")}`,
          lines: ["□  +  □  −  □  +  □  =  ?"],
        },
      },
      options,
      correctOptionId,
      parameters: { mode: "parallel", digits },
      summaryAr: `نضع أصغر رقمٍ (${minD}) بعد إشارة الطرح ونجمع البقية، فيكون أكبر ناتج = ${sumD} − 2 × ${minD} = ${ans}.`,
      summaryEn: `Subtract the smallest digit (${minD}) and add the other three: ${ans}.`,
      stepsAr: [
        `أصغر رقمٍ بين الأرقام الأربعة هو ${minD}، فنضعه بعد إشارة الطرح.`,
        `نجمع الأرقام الثلاثة الأخرى (${sumD - minD}) ثم نطرح ${minD}.`,
        `أكبر ناتجٍ ممكنٍ = ${sumD - minD} − ${minD} = ${ans}.`,
      ],
      stepsEn: [
        `Smallest digit = ${minD}; sum of the other three = ${sumD - minD}.`,
        `Maximum result = ${sumD - minD} − ${minD} = ${ans}.`,
      ],
      hintsAr: [
        "نطرح رقماً واحداً فقط ونجمع الأرقام الثلاثة الأخرى.",
        `اختر أصغر رقمٍ (${minD}) ليكون هو المطروح.`,
        "اجمع الأرقام الثلاثة الباقية ثم اطرح منها أصغر رقمٍ.",
      ],
      hintsEn: [
        "Subtract only the smallest digit.",
        "Add the other three digits.",
        "Compute (sum of 3 largest) − (smallest).",
      ],
    };
  },
  solve(p) {
    if (p.mode === "authentic") {
      const candidates = p.candidates as number[][];
      let best = candidates[0];
      let bestVal = best[0] + best[1] - best[2] + best[3];
      for (const c of candidates) {
        const v = c[0] + c[1] - c[2] + c[3];
        if (v > bestVal) {
          bestVal = v;
          best = c;
        }
      }
      return best.join(" , ");
    }
    const digits = p.digits as number[];
    const minD = Math.min(...digits);
    const sumD = digits.reduce((a, b) => a + b, 0);
    return String(sumD - 2 * minD);
  },
});

export const KSA_L2_TIER3: readonly TemplateGeneratorModule[] = [
  KSA_L2_T3_01,
  KSA_L2_T3_02,
  KSA_L2_T3_03,
  KSA_L2_T3_04,
  KSA_L2_T3_05,
  KSA_L2_T3_06,
  KSA_L2_T3_07,
  KSA_L2_T3_08,
  KSA_L2_T3_09,
  KSA_L2_T3_10,
  KSA_L2_T3_11,
  KSA_L2_T3_12,
  KSA_L2_T3_13,
  KSA_L2_T3_14,
  KSA_L2_T3_15,
];
