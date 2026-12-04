/**
 * SUPER MIND CHALLENGE — Level 1 (International Kangaroo Pre-Ecolier 2020–2024 — 5-Point Hard Tier)
 * 5 Brand-New Dynamic Generators with Spotless Modern Standard Arabic
 *
 * - L1-INT-11 (Kangaroo 5-pt Calendar): Multi-week calendar date → day of the week deduction
 * - L1-INT-12 (Kangaroo 5-pt Coin Purse): Exact coin collection & purchase → how many coins remain?
 * - L1-INT-13 (Kangaroo 5-pt Mirror Mosaic): 3×3 colored mosaic reflected across a vertical mirror (visual options)
 * - L1-INT-14 (Kangaroo 5-pt Balance Substitution): 2-step substitution (1A = mB, 1B = nC) → find C for kA + rB
 * - L1-INT-15 (Kangaroo 5-pt Backwards Chain): Reverse half-and-add/subtract puzzle → find starting count
 */

import {
  CHALLENGE_OPTION_IDS,
  type ChallengeOption,
  type ChallengeQuestionInternal,
  type IndependentSolverResult,
  type TemplateGeneratorModule,
} from "../../types";
import { computeQuestionFingerprints, createDeterministicRng } from "../../prng";
import { buildFiveNumericOptions, pointsToDifficulty } from "../num/shared";
import { AR_NOUNS, arCount } from "../../arabic-grammar";

const INTL_VERSION = "1.0.0";

/* ═══════════════════════════════════════════════════════════════════
   L1-INT-11 (Kangaroo 5-pt): Calendar Date Beyond 1 Week (Modulo 7)
   ═══════════════════════════════════════════════════════════════════ */
const AR_DAYS = [
  { id: "sat", ar: "السبت", en: "Saturday" },
  { id: "sun", ar: "الأحد", en: "Sunday" },
  { id: "mon", ar: "الاثنين", en: "Monday" },
  { id: "tue", ar: "الثلاثاء", en: "Tuesday" },
  { id: "wed", ar: "الأربعاء", en: "Wednesday" },
  { id: "thu", ar: "الخميس", en: "Thursday" },
  { id: "fri", ar: "الجمعة", en: "Friday" },
] as const;

export const L1_INT_11_CALENDAR_MOD7: TemplateGeneratorModule = {
  templateId: "L1-INT-11",
  axis: "TIM",
  version: INTL_VERSION,
  supportedPoints: [5],
  scenarios: ["default"],
  generate(req): ChallengeQuestionInternal {
    const rng = createDeterministicRng({
      seed: req.seed,
      version: req.version ?? INTL_VERSION,
      templateId: "L1-INT-11",
      scenarioId: req.scenarioId ?? "calendar-mod7",
    });

    const startDayIdx = rng.int(0, 6);
    const startDate = rng.int(2, 8);
    // Offset between 9 and 19 days (crossing 1 or 2 full weeks!)
    const offset = rng.pick([9, 10, 11, 12, 13, 15, 16, 17, 18, 19]);
    const targetDate = startDate + offset;
    const targetDayIdx = (startDayIdx + offset) % 7;

    const startDay = AR_DAYS[startDayIdx];
    const targetDay = AR_DAYS[targetDayIdx];
    const distractorDays = rng.sample(
      AR_DAYS.filter((_, i) => i !== targetDayIdx),
      4
    );
    const allDays = rng.shuffle([targetDay, ...distractorDays]);

    const options: ChallengeOption[] = CHALLENGE_OPTION_IDS.map((id, idx) => ({
      id,
      labelAr: allDays[idx].ar,
      labelEn: allDays[idx].en,
      canonicalValue: allDays[idx].id,
    }));
    const correctOpt = options.find((o) => o.canonicalValue === targetDay.id)!;

    const fullWeeks = Math.floor(offset / 7);
    const remDays = offset % 7;
    const promptAr = `إذا كان يوم ${startDay.ar} يوافق اليوم الـ ${startDate} من هذا الشهر، فما اسم اليوم الذي يوافق اليوم الـ ${targetDate} من الشهر نفسه؟`;
    const parameters = { startDayIdx, startDate, targetDate, targetDayId: targetDay.id };

    const fingerprints = computeQuestionFingerprints({
      templateId: "L1-INT-11",
      scenarioId: `off-${offset}`,
      points: req.points,
      mathParameters: { startDayIdx, startDate, targetDate },
      canonicalAnswer: targetDay.id,
      promptAr,
      optionCanonicalOrder: options.map((o) => o.canonicalValue),
    });

    return {
      id: `q_l1_int_11_${fingerprints.display.slice(0, 8)}`,
      templateId: "L1-INT-11",
      scenarioId: `off-${offset}`,
      axis: "TIM",
      level: 1,
      grades: [1, 2],
      points: req.points,
      difficulty: pointsToDifficulty(req.points),
      type: "single-choice",
      prompt: {
        ar: promptAr,
        en: `If the ${startDate}th of the month falls on ${startDay.en}, what day of the week will the ${targetDate}th of the same month be?`,
      },
      visual: {
        component: "EventCards",
        rendererVersion: "1.0.0",
        ariaLabelAr: `بطاقات تقويم من اليوم ${startDate} (${startDay.ar}) إلى اليوم ${targetDate}`,
        preserveLtrCoordinates: true,
        data: {
          cards: [
            { badge: `تاريخ ${startDate}`, titleAr: startDay.ar, titleEn: startDay.en, highlight: true },
            { badge: `+7`, titleAr: `تاريخ ${startDate + 7} (${startDay.ar})`, titleEn: `Date ${startDate + 7} (${startDay.en})` },
            { badge: `تاريخ ${targetDate}`, titleAr: "؟", titleEn: "?" },
          ],
        },
      },
      options,
      correctOptionId: correctOpt.id,
      parameters,
      explanation: {
        summaryAr: `الفرق بين التاريخين هو ${arCount(offset, AR_NOUNS.day)} (${fullWeeks === 1 ? "أسبوع واحد" : "أسبوعان"} و${arCount(remDays, AR_NOUNS.day)})، فيوافق يوم ${targetDay.ar}.`,
        summaryEn: `The difference is ${offset} days (${fullWeeks} week(s) + ${remDays} day(s)), landing on ${targetDay.en}.`,
        stepsAr: [
          `يتكرّر يوم ${startDay.ar} كل 7 أيام: في تاريخ ${startDate}، ثم ${startDate + 7}${fullWeeks >= 2 ? `، ثم ${startDate + 14}` : ""}.`,
          `يتبقى من تاريخ ${startDate + fullWeeks * 7} إلى تاريخ ${targetDate}: ${arCount(remDays, AR_NOUNS.day)}.`,
          `نعدّ ${arCount(remDays, AR_NOUNS.day, "acc")} بعد يوم ${startDay.ar} لنصل إلى يوم ${targetDay.ar}.`,
        ],
        stepsEn: [
          `${startDay.en} repeats every 7 days: on the ${startDate}th, ${startDate + 7}th${fullWeeks >= 2 ? `, and ${startDate + 14}th` : ""}.`,
          `From the ${startDate + fullWeeks * 7}th to the ${targetDate}th is ${remDays} extra day(s).`,
          `Count ${remDays} day(s) after ${startDay.en} to get ${targetDay.en}.`,
        ],
        hintsAr: [
          `بعد 7 أيام بالضبط يتكرّر اسم اليوم نفسه (${startDay.ar})!`,
          `اقفز سبعة أيام سبعة أيام من التاريخ ${startDate} لتقترب من ${targetDate}.`,
          `عدّ الأيام المتبقية القليلة فقط بعد أقرب يوم ${startDay.ar}.`,
        ],
        hintsEn: [
          `Adding 7 days always lands on the exact same weekday (${startDay.en})!`,
          `Jump forward by 7s from ${startDate} to get close to ${targetDate}.`,
          `Count only the remaining few days past ${startDay.en}.`,
        ],
      },
      seed: req.seed,
      version: INTL_VERSION,
      fingerprint: fingerprints,
      status: "approved",
    };
  },
  solveIndependently(q): IndependentSolverResult {
    const { startDayIdx, startDate, targetDate } = q.parameters as {
      startDayIdx: number;
      startDate: number;
      targetDate: number;
    };
    const expectedId = AR_DAYS[(startDayIdx + (targetDate - startDate)) % 7].id;
    const matching = q.options
      .filter((o) => o.canonicalValue === expectedId)
      .map((o) => o.id);
    return {
      matchingOptionIds: matching,
      expectedCanonicalAnswer: expectedId,
      notes: `Modulo-7 calendar check confirmed ${expectedId}.`,
    };
  },
};

/* ═══════════════════════════════════════════════════════════════════
   L1-INT-12 (Kangaroo 5-pt): Coin Purse — Maximum Coins Left After Buying
   ═══════════════════════════════════════════════════════════════════ */
function solveMinCoinsSubset(coins: number[], target: number): number {
  let best = Infinity;
  const n = coins.length;
  for (let mask = 1; mask < 1 << n; mask++) {
    let sum = 0;
    let cnt = 0;
    for (let i = 0; i < n; i++) {
      if ((mask >> i) & 1) {
        sum += coins[i];
        cnt++;
      }
    }
    if (sum === target && cnt < best) best = cnt;
  }
  return best;
}

const PURSE_PRESETS = [
  { id: "p1", coins: [5, 5, 2, 2, 1, 1], price: 8 }, // min to pay 8 = 5+2+1 (3 coins) -> max left = 3
  { id: "p2", coins: [5, 2, 2, 2, 1, 1, 1], price: 7 }, // min to pay 7 = 5+2 (2 coins) -> max left = 5
  { id: "p3", coins: [5, 5, 2, 2, 2, 1, 1], price: 12 }, // min to pay 12 = 5+5+2 (3 coins) -> max left = 4
  { id: "p4", coins: [10, 5, 2, 2, 1, 1], price: 13 }, // min to pay 13 = 10+2+1 (3 coins) -> max left = 3
  { id: "p5", coins: [10, 5, 5, 2, 1, 1, 1], price: 15 }, // min to pay 15 = 10+5 (2 coins) -> max left = 5
];

export const L1_INT_12_COIN_PURSE_LEFT: TemplateGeneratorModule = {
  templateId: "L1-INT-12",
  axis: "COM",
  version: INTL_VERSION,
  supportedPoints: [5],
  scenarios: ["default"],
  generate(req): ChallengeQuestionInternal {
    const rng = createDeterministicRng({
      seed: req.seed,
      version: req.version ?? INTL_VERSION,
      templateId: "L1-INT-12",
      scenarioId: req.scenarioId ?? "coin-purse-left",
    });

    const p = rng.pick(PURSE_PRESETS);
    const minPaid = solveMinCoinsSubset(p.coins, p.price);
    const maxRemaining = p.coins.length - minPaid;

    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: maxRemaining,
      pedagogicalDistractors: [minPaid, maxRemaining - 1, maxRemaining + 1, maxRemaining - 2, p.coins.length - 1],
      minAllowed: 1,
      maxAllowed: p.coins.length,
      formatAr: (n) => arCount(n, AR_NOUNS.piece),
      formatEn: (n) => (n === 1 ? "1 coin" : `${n} coins`),
    });

    const promptAr = `في محفظة سلمى القطع النقدية الموضّحة في الصورة. تريد شراء لعبة ثمنها ${arCount(p.price, AR_NOUNS.riyal)} بدفع المبلغ بالضبط دون باقٍ. ما أكبر عددٍ من القطع النقدية يمكن أن يبقى في محفظتها بعد الشراء؟`;
    const parameters = { coins: p.coins, price: p.price, minPaid, maxRemaining };
    const fingerprints = computeQuestionFingerprints({
      templateId: "L1-INT-12",
      scenarioId: p.id,
      points: req.points,
      mathParameters: { coins: p.coins, price: p.price },
      canonicalAnswer: String(maxRemaining),
      promptAr,
      optionCanonicalOrder: options.map((o) => o.canonicalValue),
    });

    return {
      id: `q_l1_int_12_${fingerprints.display.slice(0, 8)}`,
      templateId: "L1-INT-12",
      scenarioId: p.id,
      axis: "COM",
      level: 1,
      grades: [1, 2],
      points: req.points,
      difficulty: pointsToDifficulty(req.points),
      type: "numeric-choice",
      prompt: {
        ar: promptAr,
        en: `Salma has the coins shown in her purse. She wants to buy a toy costing ${p.price} coins by paying the exact amount. What is the LARGEST number of coins that can remain in her purse?`,
      },
      visual: {
        component: "ChoiceScene",
        rendererVersion: "1.0.0",
        ariaLabelAr: `محفظة تحتوي ${arCount(p.coins.length, AR_NOUNS.coin, "acc")} لشراء لعبة ثمنها ${p.price}`,
        preserveLtrCoordinates: true,
        data: {
          groups: [
            {
              titleAr: `ثمن اللعبة: ${arCount(p.price, AR_NOUNS.riyal)}`,
              titleEn: `Toy Price: ${p.price}`,
              items: [{ assetId: "gift-box", fill: "#EC4899", labelAr: `${p.price}`, labelEn: `${p.price}` }],
            },
            {
              titleAr: `القطع في المحفظة (${p.coins.length})`,
              titleEn: `Coins in Purse (${p.coins.length})`,
              items: p.coins.map((val) => ({
                assetId: "coin",
                fill: val >= 5 ? "#F59E0B" : "#EAB308",
                labelAr: `${val}`,
                labelEn: `${val}`,
              })),
            },
          ],
        },
      },
      options,
      correctOptionId,
      parameters,
      explanation: {
        summaryAr: `للاحتفاظ بأكبر عدد من القطع، ندفع الثمن (${p.price}) بأقلّ عددٍ من القطع الكبيرة (${arCount(minPaid, AR_NOUNS.piece, "acc")})، فيبقى ${arCount(maxRemaining, AR_NOUNS.piece)}.`,
        summaryEn: `To keep the most coins, pay ${p.price} with the fewest large coins (${minPaid}), leaving ${maxRemaining} coins.`,
        stepsAr: [
          `عدد القطع النقدية الكلي في المحفظة = ${arCount(p.coins.length, AR_NOUNS.piece)}.`,
          `لإبقاء أكبر عدد ممكن من القطع، نختار أكبر الفئات لدفع ${p.price} بأقلّ عددٍ ممكن وهو ${arCount(minPaid, AR_NOUNS.piece)}.`,
          `عدد القطع المتبقية = ${p.coins.length} − ${minPaid} = ${arCount(maxRemaining, AR_NOUNS.piece)}.`,
        ],
        stepsEn: [
          `Total coins in purse = ${p.coins.length}.`,
          `Use the largest coins first to pay ${p.price} in the fewest coins possible: ${minPaid} coins.`,
          `Remaining coins = ${p.coins.length} − ${minPaid} = ${maxRemaining}.`,
        ],
        hintsAr: [
          "لكي يبقى معك أكبر عدد من القطع، ادفع بأقلّ عددٍ ممكنٍ من القطع الكبيرة!",
          `ما أقلّ عددٍ من القطع في المحفظة يساوي مجموعه ${p.price}؟`,
          `اطرح عدد القطع المدفوعة من إجمالي القطع في المحفظة (${p.coins.length}).`,
        ],
        hintsEn: [
          "To keep as many coins as possible, pay with the FEWEST large coins!",
          `What is the smallest subset of coins that adds up to ${p.price}?`,
          `Subtract the paid coins from the total (${p.coins.length}).`,
        ],
      },
      seed: req.seed,
      version: INTL_VERSION,
      fingerprint: fingerprints,
      status: "approved",
    };
  },
  solveIndependently(q): IndependentSolverResult {
    const { coins, price } = q.parameters as { coins: number[]; price: number };
    const ans = coins.length - solveMinCoinsSubset(coins, price);
    const matching = q.options
      .filter((o) => o.canonicalValue === String(ans))
      .map((o) => o.id);
    return {
      matchingOptionIds: matching,
      expectedCanonicalAnswer: String(ans),
      notes: `Exact subset-sum solver confirmed max remaining coins = ${ans}.`,
    };
  },
};

/* ═══════════════════════════════════════════════════════════════════
   L1-INT-13 (Kangaroo 5-pt): Vertical Mirror Reflection of 3×3 Mosaic
   ═══════════════════════════════════════════════════════════════════ */
const MIRROR_SYMBOLS = [
  { id: "star", fill: "#F59E0B" },
  { id: "heart", fill: "#F43F5E" },
  { id: "diamond", fill: "#10B981" },
  { id: "flower", fill: "#7C5CFC" },
];

function reflectHoriz3x3(grid: number[]): number[] {
  const out = Array(9).fill(0);
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      out[r * 3 + (2 - c)] = grid[r * 3 + c];
    }
  }
  return out;
}

function reflectVert3x3(grid: number[]): number[] {
  const out = Array(9).fill(0);
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      out[(2 - r) * 3 + c] = grid[r * 3 + c];
    }
  }
  return out;
}

function rotate90CW3x3(grid: number[]): number[] {
  const out = Array(9).fill(0);
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      out[c * 3 + (2 - r)] = grid[r * 3 + c];
    }
  }
  return out;
}

function rotate1803x3(grid: number[]): number[] {
  return [...grid].reverse();
}

// Asymmetric 3×3 patterns where original, mirrorH, mirrorV, rot90, rot180 are ALL pairwise distinct!
const ASYMMETRIC_3X3_BASES: number[][] = [
  [0, 1, 2, 3, 0, 0, 1, 2, 3],
  [1, 0, 3, 2, 1, 0, 0, 3, 2],
  [2, 3, 0, 1, 2, 3, 0, 1, 1],
  [0, 2, 3, 1, 0, 2, 3, 3, 1],
];

export const L1_INT_13_MIRROR_MOSAIC: TemplateGeneratorModule = {
  templateId: "L1-INT-13",
  axis: "VIS",
  version: INTL_VERSION,
  supportedPoints: [5],
  scenarios: ["default"],
  generate(req): ChallengeQuestionInternal {
    const rng = createDeterministicRng({
      seed: req.seed,
      version: req.version ?? INTL_VERSION,
      templateId: "L1-INT-13",
      scenarioId: req.scenarioId ?? "mirror-mosaic",
    });

    const symOrder = rng.shuffle([...MIRROR_SYMBOLS]);
    const orig = rng.pick(ASYMMETRIC_3X3_BASES);
    const mirrorH = reflectHoriz3x3(orig);
    const correctKey = mirrorH.join("");

    // Pedagogical distractors: unchanged, vertical flip, 90° CW rotation, 180° rotation!
    const distMap = new Map<string, number[]>();
    for (const cand of [
      orig,
      reflectVert3x3(orig),
      rotate90CW3x3(orig),
      rotate1803x3(orig),
      rotate90CW3x3(rotate1803x3(orig)),
    ]) {
      const k = cand.join("");
      if (k !== correctKey && !distMap.has(k)) distMap.set(k, cand);
    }

    const dists = Array.from(distMap.values()).slice(0, 4);
    const allGrids = rng.shuffle([mirrorH, ...dists]);

    const toCells = (g: number[]) =>
      g.map((idx) => ({
        assetId: symOrder[idx].id,
        fill: symOrder[idx].fill,
      }));

    const options: ChallengeOption[] = CHALLENGE_OPTION_IDS.map((id, idx) => {
      const g = allGrids[idx];
      return {
        id,
        labelAr: `اللوحة ${id}`,
        labelEn: `Grid ${id}`,
        canonicalValue: g.join(""),
        visual: {
          component: "ShapeGrid",
          rendererVersion: "1.0.0",
          ariaLabelAr: `شبكة رموز مقترحة للخيار ${id}`,
          preserveLtrCoordinates: true,
          data: {
            variant: "matrix",
            rows: 3,
            cols: 3,
            cells: toCells(g),
          },
        },
      };
    });

    const correctOpt = options.find((o) => o.canonicalValue === correctKey)!;
    const promptAr =
      "إذا وضعنا مرآةً عموديةً بجانب هذه اللوحة المربعة تماماً، فكيف ستظهر صورتها المنعكسة داخل المرآة؟";
    const parameters = { orig, correctKey };
    const fingerprints = computeQuestionFingerprints({
      templateId: "L1-INT-13",
      scenarioId: "mirror-3x3",
      points: req.points,
      mathParameters: { orig, opts: options.map((o) => o.canonicalValue) },
      canonicalAnswer: correctKey,
      promptAr,
      optionCanonicalOrder: options.map((o) => o.canonicalValue),
    });

    return {
      id: `q_l1_int_13_${fingerprints.display.slice(0, 8)}`,
      templateId: "L1-INT-13",
      scenarioId: "mirror-3x3",
      axis: "VIS",
      level: 1,
      grades: [1, 2],
      points: req.points,
      difficulty: pointsToDifficulty(req.points),
      type: "visual-choice",
      prompt: {
        ar: promptAr,
        en: "If we place a vertical mirror right beside this 3×3 tile pattern, how will its mirror reflection look?",
      },
      visual: {
        component: "ShapeGrid",
        rendererVersion: "1.0.0",
        ariaLabelAr: "لوحة مربعة 3 في 3 تحتوي رموزاً ملونة بجانب خط مرآة عمودي",
        preserveLtrCoordinates: true,
        data: {
          variant: "matrix",
          rows: 3,
          cols: 3,
          cells: toCells(orig),
          captionAr: "المرآة العمودية تعكس اليمين واليسار مع بقاء الأعلى والأسفل كما هما",
          captionEn: "A vertical mirror swaps Left ↔ Right while keeping Top & Bottom fixed",
        },
      },
      options,
      correctOptionId: correctOpt.id,
      parameters,
      explanation: {
        summaryAr: `في الانعكاس العمودي يتبادل العمود الأيمن والأيسر مكانيهما بينما يبقى العمود الأوسط والصفوف كما هي — والإجابة هي (${correctOpt.id}).`,
        summaryEn: `Vertical mirror reflection swaps the left and right columns while keeping each row at the same height — matching (${correctOpt.id}).`,
        stepsAr: [
          "الانعكاس في المرآة العمودية يحافظ على الصف العلوي في الأعلى والصف السفلي في الأسفل.",
          "يتبدّل العمود الأيسر بالعمود الأيمن في كلّ صفٍّ من الصفوف الثلاثة.",
          `بمقارنة الصف العلوي والسفلي نجد أن اللوحة (${correctOpt.id}) هي الانعكاس الصحيح الوحيد.`,
        ],
        stepsEn: [
          "Top row stays on top and bottom row stays on the bottom.",
          "In every row, the left and right tiles trade places while the middle tile stays centered.",
          `Only grid (${correctOpt.id}) matches this exact reflection.`,
        ],
        hintsAr: [
          "الرمز الموجود في أعلى اليمين سيظهر في أعلى اليسار داخل المرآة!",
          "العمود الأوسط لا يتحرّك من مكانه، والصف العلوي يبقى في الأعلى.",
          "قارن زوايا الصف العلوي أولاً لاستبعاد الخيارات الخاطئة بسرعة.",
        ],
        hintsEn: [
          "The top-right symbol reflects to the top-left corner!",
          "The middle column stays put and the top row stays on top.",
          "Check the top-row corners first to eliminate wrong grids quickly.",
        ],
      },
      seed: req.seed,
      version: INTL_VERSION,
      fingerprint: fingerprints,
      status: "approved",
    };
  },
  solveIndependently(q): IndependentSolverResult {
    const orig = q.parameters.orig as number[];
    const expected = reflectHoriz3x3(orig).join("");
    const matching = q.options
      .filter((o) => o.canonicalValue === expected)
      .map((o) => o.id);
    return {
      matchingOptionIds: matching,
      expectedCanonicalAnswer: expected,
      notes: `Horizontal reflection check matched ${expected}.`,
    };
  },
};

/* ═══════════════════════════════════════════════════════════════════
   L1-INT-14 (Kangaroo 5-pt): Two-Step Balance Scale Substitution
   ═══════════════════════════════════════════════════════════════════ */
const SUB_THEMES = [
  {
    id: "bear-cat-duck",
    aAsset: "bear",
    aAr: "دب",
    aDualAr: "دبّين",
    aEn: "bear",
    bAsset: "cat",
    bAr: "قطة",
    bEn: "cat",
    cAsset: "duck",
    cAr: "بطة",
    cPluralAr: "بطّات",
    cEn: "duck",
  },
  {
    id: "chest-gift-star",
    aAsset: "treasure-chest",
    aAr: "صندوق كنز",
    aDualAr: "صندوقي كنز",
    aEn: "chest",
    bAsset: "gift-box",
    bAr: "صندوق هدية",
    bEn: "gift box",
    cAsset: "star",
    cAr: "نجمة",
    cPluralAr: "نجوم",
    cEn: "star",
  },
];

export const L1_INT_14_TWO_STEP_SUBSTITUTION: TemplateGeneratorModule = {
  templateId: "L1-INT-14",
  axis: "LOG",
  version: INTL_VERSION,
  supportedPoints: [5],
  scenarios: ["default"],
  generate(req): ChallengeQuestionInternal {
    const rng = createDeterministicRng({
      seed: req.seed,
      version: req.version ?? INTL_VERSION,
      templateId: "L1-INT-14",
      scenarioId: req.scenarioId ?? "two-step-sub",
    });

    const t = rng.pick(SUB_THEMES);
    const m = rng.pick([2, 3]); // 1A = mB
    const n = rng.pick([2, 3]); // 1B = nC
    const askA = rng.pick([1, 2]);
    const askB = askA === 1 ? 1 : 0; // Either "1A + 1B" OR "2A"!
    const totalC = askA * m * n + askB * n;

    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: totalC,
      pedagogicalDistractors: [
        m * n,
        m + n,
        totalC - n,
        totalC + n,
        totalC + 2,
      ],
      minAllowed: 3,
      maxAllowed: 25,
    });

    const targetPhraseAr =
      askB === 1 ? `${t.aAr} واحد و${t.bAr} واحدة معاً` : `${t.aDualAr} معاً`;
    const targetPhraseEn =
      askB === 1 ? `1 ${t.aEn} and 1 ${t.bEn} together` : `2 ${t.aEn}s together`;

    const promptAr = `حسب قواعد الميزان الموضّحة في الصورة، كم ${t.cAr}ً نحتاج ليتوازن وزنها تماماً مع ${targetPhraseAr}؟`;
    const parameters = { m, n, askA, askB, totalC };
    const fingerprints = computeQuestionFingerprints({
      templateId: "L1-INT-14",
      scenarioId: `${t.id}-${askA}-${askB}`,
      points: req.points,
      mathParameters: { m, n, askA, askB },
      canonicalAnswer: String(totalC),
      promptAr,
      optionCanonicalOrder: options.map((o) => o.canonicalValue),
    });

    return {
      id: `q_l1_int_14_${fingerprints.display.slice(0, 8)}`,
      templateId: "L1-INT-14",
      scenarioId: `${t.id}-${askA}-${askB}`,
      axis: "LOG",
      level: 1,
      grades: [1, 2],
      points: req.points,
      difficulty: pointsToDifficulty(req.points),
      type: "numeric-choice",
      prompt: {
        ar: promptAr,
        en: `Using the two balance rules shown, how many ${t.cEn}s balance ${targetPhraseEn}?`,
      },
      visual: {
        component: "EquationStrip",
        rendererVersion: "1.0.0",
        ariaLabelAr: `قاعدتا تعادل أوزان: الأول يساوي ${m} من الثاني، والثاني يساوي ${n} من الثالث`,
        preserveLtrCoordinates: true,
        data: {
          variant: "substitution",
          rules: [
            { leftAsset: t.aAsset, leftCount: 1, rightAsset: t.bAsset, rightCount: m },
            { leftAsset: t.bAsset, leftCount: 1, rightAsset: t.cAsset, rightCount: n },
          ],
        },
      },
      options,
      correctOptionId,
      parameters,
      explanation: {
        summaryAr: `كل ${t.aAr} يعادل ${m * n} من ال${t.cPluralAr}، إذن المطلوب يعادل ${totalC}.`,
        summaryEn: `Each ${t.aEn} equals ${m} × ${n} = ${m * n} ${t.cEn}s, giving a total of ${totalC}.`,
        stepsAr: [
          `من القاعدة الثانية: كل ${t.bAr} تساوي ${n}.`,
          `إذن كل ${t.aAr} يساوي ${m} × ${n} = ${m * n}.`,
          askB === 1
            ? `وبالتالي (${t.aAr} واحد + ${t.bAr} واحدة) = ${m * n} + ${n} = ${totalC}.`
            : `وبالتالي (${t.aDualAr}) = ${m * n} + ${m * n} = ${totalC}.`,
        ],
        stepsEn: [
          `From rule 2: 1 ${t.bEn} = ${n} ${t.cEn}s.`,
          `From rule 1: 1 ${t.aEn} = ${m} × ${n} = ${m * n} ${t.cEn}s.`,
          askB === 1
            ? `So 1 ${t.aEn} + 1 ${t.bEn} = ${m * n} + ${n} = ${totalC}.`
            : `So 2 ${t.aEn}s = ${m * n} + ${m * n} = ${totalC}.`,
        ],
        hintsAr: [
          `استبدل كل ${t.aAr} أولاً بـ ${m} من ${t.bAr}.`,
          `ثم استبدل كل ${t.bAr} بـ ${n} من ${t.cPluralAr}.`,
          "اجمع العدد الكلي في النهاية.",
        ],
        hintsEn: [
          `First replace each ${t.aEn} with ${m} ${t.bEn}s.`,
          `Then replace every ${t.bEn} with ${n} ${t.cEn}s.`,
          "Count the total at the end.",
        ],
      },
      seed: req.seed,
      version: INTL_VERSION,
      fingerprint: fingerprints,
      status: "approved",
    };
  },
  solveIndependently(q): IndependentSolverResult {
    const { m, n, askA, askB } = q.parameters as {
      m: number;
      n: number;
      askA: number;
      askB: number;
    };
    const ans = askA * m * n + askB * n;
    const matching = q.options
      .filter((o) => o.canonicalValue === String(ans))
      .map((o) => o.id);
    return {
      matchingOptionIds: matching,
      expectedCanonicalAnswer: String(ans),
      notes: `Verified substitution (${askA}*${m} + ${askB}) * ${n} = ${ans}.`,
    };
  },
};

/* ═══════════════════════════════════════════════════════════════════
   L1-INT-15 (Kangaroo 5-pt): Backwards Working (Half + Add/Subtract)
   ═══════════════════════════════════════════════════════════════════ */
export const L1_INT_15_BACKWARDS_CHAIN: TemplateGeneratorModule = {
  templateId: "L1-INT-15",
  axis: "LOG",
  version: INTL_VERSION,
  supportedPoints: [5],
  scenarios: ["default"],
  generate(req): ChallengeQuestionInternal {
    const rng = createDeterministicRng({
      seed: req.seed,
      version: req.version ?? INTL_VERSION,
      templateId: "L1-INT-15",
      scenarioId: req.scenarioId ?? "backwards-chain",
    });

    // Start = 2 * halfStart (even in 6..18).
    // Step 1: gave away half -> halfStart remains.
    // Step 2: either gained delta (+delta) OR gave away delta (-delta).
    const halfStart = rng.int(4, 9);
    const startVal = halfStart * 2;
    const isAdd = rng.bool();
    const delta = rng.int(2, Math.min(5, halfStart - 1));
    const endVal = isAdd ? halfStart + delta : halfStart - delta;

    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: startVal,
      pedagogicalDistractors: [
        halfStart,
        startVal - 2,
        startVal + 2,
        isAdd ? endVal * 2 : (endVal + delta) + 2,
        endVal + delta,
      ],
      minAllowed: 4,
      maxAllowed: 26,
      formatAr: (n) => arCount(n, AR_NOUNS.ball),
      formatEn: (n) => `${n} balls`,
    });

    const step2Ar = isAdd
      ? `ثمّ حصلت على ${arCount(delta, AR_NOUNS.ball, "acc")} جديدة`
      : `ثمّ أهدت لصديقتها ${arCount(delta, AR_NOUNS.ball, "acc")}`;
    const step2En = isAdd
      ? `then received ${delta} new balls`
      : `then gave ${delta} balls to her friend`;

    const promptAr = `كان لدى ليلى عددٌ من الكرات. أعطت نصفها لأخيها، ${step2Ar}، فأصبح لديها في النهاية ${arCount(endVal, AR_NOUNS.ball)}. كم كرةً كان معها في البداية؟`;
    const parameters = { startVal, isAdd, delta, endVal };

    const fingerprints = computeQuestionFingerprints({
      templateId: "L1-INT-15",
      scenarioId: isAdd ? "half-then-add" : "half-then-sub",
      points: req.points,
      mathParameters: { isAdd, delta, endVal },
      canonicalAnswer: String(startVal),
      promptAr,
      optionCanonicalOrder: options.map((o) => o.canonicalValue),
    });

    return {
      id: `q_l1_int_15_${fingerprints.display.slice(0, 8)}`,
      templateId: "L1-INT-15",
      scenarioId: isAdd ? "half-then-add" : "half-then-sub",
      axis: "LOG",
      level: 1,
      grades: [1, 2],
      points: req.points,
      difficulty: pointsToDifficulty(req.points),
      type: "numeric-choice",
      prompt: {
        ar: promptAr,
        en: `Layla had some balls. She gave HALF of them to her brother, ${step2En}, and ended up with ${endVal} balls. How many balls did she have at the start?`,
      },
      visual: {
        component: "FlowSteps",
        rendererVersion: "1.0.0",
        ariaLabelAr: `مخطط خطوات متتالية يبدأ بمجهول وينتهي بالعدد ${endVal}`,
        preserveLtrCoordinates: true,
        data: {
          stepsAr: ["أعطت النصف (÷ 2)", isAdd ? `أضافت (+ ${delta})` : `أهدت (− ${delta})`],
          stepsEn: ["Gave half (÷ 2)", isAdd ? `Added (+ ${delta})` : `Gave away (− ${delta})`],
          endValue: endVal,
        },
      },
      options,
      correctOptionId,
      parameters,
      explanation: {
        summaryAr: `نعمل بالعكس من النهاية (${endVal}): قبل الخطوة الثانية كان معها ${halfStart}، وبمضاعفة النصف نجد أنها بدأت بـ ${arCount(startVal, AR_NOUNS.ball, "acc")}.`,
        summaryEn: `Working backwards from ${endVal}: before step 2 she had ${halfStart}, and doubling gives ${startVal} balls at the start.`,
        stepsAr: [
          isAdd
            ? `نعكس الخطوة الأخيرة (بدل + ${delta} نطرح ${delta}): ${endVal} − ${delta} = ${halfStart}.`
            : `نعكس الخطوة الأخيرة (بدل − ${delta} نجمع ${delta}): ${endVal} + ${delta} = ${halfStart}.`,
          `بما أن ${halfStart} يساوي نصف العدد الأصلي، نضاعفه: ${halfStart} + ${halfStart} = ${arCount(startVal, AR_NOUNS.ball)}.`,
          `التحقق: نصف ${startVal} هو ${halfStart}، ثم ${isAdd ? `${halfStart} + ${delta}` : `${halfStart} − ${delta}`} = ${endVal} ✓`,
        ],
        stepsEn: [
          isAdd
            ? `Undo +${delta}: ${endVal} − ${delta} = ${halfStart}.`
            : `Undo −${delta}: ${endVal} + ${delta} = ${halfStart}.`,
          `Undo giving half by doubling: ${halfStart} × 2 = ${startVal} balls.`,
          `Check: half of ${startVal} is ${halfStart}, then ${isAdd ? `${halfStart} + ${delta}` : `${halfStart} − ${delta}`} = ${endVal} ✓`,
        ],
        hintsAr: [
          "ابدأ من النهاية وارجع خطوةً خطوةً بالعكس!",
          isAdd
            ? `قبل أن تحصل على ${arCount(delta, AR_NOUNS.ball, "acc")} جديدة، كم كان معها؟`
            : `قبل أن تُهدي ${arCount(delta, AR_NOUNS.ball, "acc")}، كم كان معها؟`,
          "بعد إيجاد النصف، اضربه في 2 لتعرف العدد الأصلي في البداية!",
        ],
        hintsEn: [
          "Start at the end and undo each step in reverse!",
          isAdd
            ? `Subtract ${delta} from ${endVal} first.`
            : `Add ${delta} back to ${endVal} first.`,
          "Then double that number to undo giving away half!",
        ],
      },
      seed: req.seed,
      version: INTL_VERSION,
      fingerprint: fingerprints,
      status: "approved",
    };
  },
  solveIndependently(q): IndependentSolverResult {
    const { isAdd, delta, endVal } = q.parameters as {
      isAdd: boolean;
      delta: number;
      endVal: number;
    };
    const beforeStep2 = isAdd ? endVal - delta : endVal + delta;
    const ans = beforeStep2 * 2;
    const matching = q.options
      .filter((o) => o.canonicalValue === String(ans))
      .map((o) => o.id);
    return {
      matchingOptionIds: matching,
      expectedCanonicalAnswer: String(ans),
      notes: `Backwards solver verified start = ${ans}.`,
    };
  },
};

export const L1_INT_TIER5: readonly TemplateGeneratorModule[] = [
  L1_INT_11_CALENDAR_MOD7,
  L1_INT_12_COIN_PURSE_LEFT,
  L1_INT_13_MIRROR_MOSAIC,
  L1_INT_14_TWO_STEP_SUBSTITUTION,
  L1_INT_15_BACKWARDS_CHAIN,
];
