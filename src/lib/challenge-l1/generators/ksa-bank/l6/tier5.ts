/**
 * SUPER MIND CHALLENGE — Level 6 (Student — Grades 11 & 12 / الخامس والسادس الإعدادي)
 * Official Kangaroo KSA (2020–2025) Bank — 15 Distinct Hard (5-Point) Templates
 * IDs: KSA-L6-T5-01 .. KSA-L6-T5-15
 */

import type { TemplateGeneratorModule } from "../../../types";
import { arCount, AR_NOUNS } from "../../../arabic-grammar";
import {
  buildFiveChoiceOptions,
  buildFiveNumericOptions,
  makeKangarooTemplate,
} from "../../upper-factory";

function gcd(a: number, b: number): number {
  let x = Math.abs(Math.trunc(a));
  let y = Math.abs(Math.trunc(b));
  while (y !== 0) {
    const t = x % y;
    x = y;
    y = t;
  }
  return x || 1;
}

function comb(n: number, k: number): number {
  if (k < 0 || k > n) return 0;
  let r = 1;
  for (let i = 1; i <= k; i++) {
    r = (r * (n - k + i)) / i;
  }
  return Math.round(r);
}

function sup(n: number): string {
  const map: Record<string, string> = {
    "0": "⁰",
    "1": "¹",
    "2": "²",
    "3": "³",
    "4": "⁴",
    "5": "⁵",
    "6": "⁶",
    "7": "⁷",
    "8": "⁸",
    "9": "⁹",
    "-": "⁻",
  };
  return String(n)
    .split("")
    .map((c) => map[c] ?? c)
    .join("");
}

/**
 * Brute-force optimizer over all C(6,3)=20 splits of 6 double-sided cards into 3 '+' slots and 3 '-' slots.
 */
function optimizeSixCards(pairs: [number, number][], maximize: boolean): number {
  let best = maximize ? Number.NEGATIVE_INFINITY : Number.POSITIVE_INFINITY;
  for (let i = 0; i < 6; i++) {
    for (let j = i + 1; j < 6; j++) {
      for (let k = j + 1; k < 6; k++) {
        let total = 0;
        for (let idx = 0; idx < 6; idx++) {
          const lo = Math.min(pairs[idx][0], pairs[idx][1]);
          const hi = Math.max(pairs[idx][0], pairs[idx][1]);
          const isPlus = idx === i || idx === j || idx === k;
          if (maximize) {
            total += isPlus ? hi : -lo;
          } else {
            total += isPlus ? lo : -hi;
          }
        }
        if (maximize ? total > best : total < best) {
          best = total;
        }
      }
    }
  }
  return best;
}

/**
 * Exact Vieta solver for monic degree-d integer-root polynomial x^d - S x^(d-1) + ... + constTerm = 0
 * where |constTerm| = p is prime. Returns multiplicity of targetRoot (+1 or -1).
 */
function solvePrimeConstantPoly(
  d: number,
  sumRoots: number,
  constTerm: number,
  targetRoot: 1 | -1
): number {
  const p = Math.abs(constTerm);
  for (const pSign of [1, -1]) {
    const bigRoot = pSign * p;
    for (let plusOnes = 0; plusOnes <= d - 1; plusOnes++) {
      const minusOnes = d - 1 - plusOnes;
      const sum = bigRoot + plusOnes - minusOnes;
      const prod = bigRoot * (minusOnes % 2 === 0 ? 1 : -1);
      const expectedConst = (d % 2 === 0 ? 1 : -1) * prod;
      if (sum === sumRoots && expectedConst === constTerm) {
        return targetRoot === 1 ? plusOnes : minusOnes;
      }
    }
  }
  throw new Error(`No integer-root solution for d=${d}, S=${sumRoots}, C=${constTerm}`);
}

/**
 * Exact divisor-search solver for stadium equation xy = a*x + b*y + e => (x - b)(y - a) = ab + e.
 */
function solveStadiumSeats(
  a: number,
  b: number,
  e: number,
  ask: "minSeats" | "configCount"
): number {
  const K = a * b + e;
  let minSeats = Number.POSITIVE_INFINITY;
  let count = 0;
  for (let d = 1; d * d <= K; d++) {
    if (K % d === 0) {
      const d2 = K / d;
      const pairs: [number, number][] = d === d2 ? [[d, d2]] : [[d, d2], [d2, d]];
      for (const [dx, dy] of pairs) {
        const x = b + dx;
        const y = a + dy;
        const seats = x * y;
        if (seats < minSeats) minSeats = seats;
        count++;
      }
    }
  }
  return ask === "minSeats" ? minSeats : count;
}

// Source: Kangaroo KSA 2025 Student Q21
const KSA_L6_T5_01 = makeKangarooTemplate({
  templateId: "KSA-L6-T5-01",
  axis: "NUM",
  points: 5,
  build(rng) {
    const mode = rng.bool() ? "authentic" : "parallel";
    const pair = rng.pick([
      { a: 3, b: 5 },
      { a: 2, b: 7 },
      { a: 3, b: 8 },
      { a: 4, b: 9 },
      { a: 5, b: 7 },
    ]);
    if (mode === "authentic") {
      const k = rng.pick([20, 25, 30, 40, 50]);
      const steps = 2 * k;
      const ansCanon = `${pair.a}*2^${k},${pair.b}*2^${k}`;
      const ansDisp = `${pair.a}·2${sup(k)} , ${pair.b}·2${sup(k)}`;
      const { options, correctOptionId } = buildFiveChoiceOptions({
        rng,
        correct: { canonicalValue: ansCanon, labelAr: ansDisp, labelEn: ansDisp },
        distractors: [
          { canonicalValue: `${pair.a}^${k},${pair.b}^${k}`, labelAr: `${pair.a}${sup(k)} , ${pair.b}${sup(k)}`, labelEn: `${pair.a}${sup(k)} , ${pair.b}${sup(k)}` },
          { canonicalValue: `${pair.a}^${steps},${pair.b}^${steps}`, labelAr: `${pair.a}${sup(steps)} , ${pair.b}${sup(steps)}`, labelEn: `${pair.a}${sup(steps)} , ${pair.b}${sup(steps)}` },
          { canonicalValue: `2*${pair.a}^${k},2*${pair.b}^${k}`, labelAr: `2·${pair.a}${sup(k)} , 2·${pair.b}${sup(k)}`, labelEn: `2·${pair.a}${sup(k)} , 2·${pair.b}${sup(k)}` },
          { canonicalValue: `${pair.a}*2^${steps},${pair.b}*2^${steps}`, labelAr: `${pair.a}·2${sup(steps)} , ${pair.b}·2${sup(steps)}`, labelEn: `${pair.a}·2${sup(steps)} , ${pair.b}·2${sup(steps)}` },
        ],
      });
      return {
        scenarioId: "authentic-sum-diff-even-steps",
        promptAr: `يبدأ طالب بالعددين ${pair.a} و ${pair.b} مكتوبين على اللوح، ثم يحذفهما ويكتب مكانهما مجموع العددين والفرق الموجب بينهما، ويستمر في تكرار هذه العملية بالطريقة نفسها. إذا كرّر العملية ${steps} مرةً، فما العددان اللذان سيظهران على اللوح في النهاية؟`,
        promptEn: `A student starts with ${pair.a} and ${pair.b} on a board, repeatedly replacing the pair (x, y) with (x + y, |x − y|). After ${steps} steps, what two numbers will be on the board?`,
        visual: {
          component: "MathCard",
          rendererVersion: "1.0.0",
          ariaLabelAr: `عملية استبدال العددين بمجموعهما والفرق الموجب بينهما ${steps} مرة`,
          preserveLtrCoordinates: true,
          data: {
            badgeAr: "التحويل الخطي المتكرر",
            badgeEn: "Repeated Sum-Difference Transform",
            lines: [`(a, b) → (a + b, |a − b|)`, `(${pair.a}, ${pair.b})  × ${steps} خطوة`],
          },
        },
        options,
        correctOptionId,
        parameters: { mode, a: pair.a, b: pair.b, steps },
        summaryAr: `كل خطوتين تضربان العددين في 2: (${pair.a}, ${pair.b}) → (${pair.a + pair.b}, ${pair.b - pair.a}) → (2·${pair.b}, 2·${pair.a})، لذا بعد ${steps} = 2×${k} خطوة نحصل على ${ansDisp}.`,
        summaryEn: `Every 2 steps doubles both numbers, so after ${steps} = 2×${k} steps we get ${ansDisp}.`,
        stepsAr: [
          `الخطوة 1: نحصل على (${pair.b + pair.a}, ${pair.b - pair.a}).`,
          `الخطوة 2: مجموعهما 2·${pair.b} والفرق الموجب بينهما 2·${pair.a}.`,
          `إذن كل خطوتين تضاعفان العددين معاً؛ وبعد ${k} أزواج من الخطوات يصبحان ${ansDisp}.`,
        ],
        stepsEn: [`2 steps scale (a,b) by 2 → after ${steps} steps: ${ansDisp}.`],
        hintsAr: [
          `طبّق العملية مرتين متتاليتين على (${pair.a}, ${pair.b}) ولاحظ النتيجة!`,
          `بعد خطوتين يصبح العددان (2×${pair.a}, 2×${pair.b}).`,
          `كم زوجاً من الخطوات يوجد في ${steps} خطوة؟`,
        ],
        hintsEn: [
          `Apply the step twice to (${pair.a}, ${pair.b}).`,
          `Every 2 steps multiplies both numbers by 2.`,
          `Divide ${steps} by 2 to get the power of 2.`,
        ],
      };
    }

    // Parallel: ODD number of steps 2k + 1 -> ((b-a)*2^k, (b+a)*2^k)
    const k = rng.pick([15, 20, 25, 30, 35]);
    const steps = 2 * k + 1;
    const lo = pair.b - pair.a;
    const hi = pair.b + pair.a;
    const ansCanon = `${lo}*2^${k},${hi}*2^${k}`;
    const ansDisp = `${lo}·2${sup(k)} , ${hi}·2${sup(k)}`;
    const { options, correctOptionId } = buildFiveChoiceOptions({
      rng,
      correct: { canonicalValue: ansCanon, labelAr: ansDisp, labelEn: ansDisp },
      distractors: [
        { canonicalValue: `${pair.a}*2^${k},${pair.b}*2^${k}`, labelAr: `${pair.a}·2${sup(k)} , ${pair.b}·2${sup(k)}`, labelEn: `${pair.a}·2${sup(k)} , ${pair.b}·2${sup(k)}` },
        { canonicalValue: `${lo}*2^${k + 1},${hi}*2^${k + 1}`, labelAr: `${lo}·2${sup(k + 1)} , ${hi}·2${sup(k + 1)}`, labelEn: `${lo}·2${sup(k + 1)} , ${hi}·2${sup(k + 1)}` },
        { canonicalValue: `${lo}*2^${steps},${hi}*2^${steps}`, labelAr: `${lo}·2${sup(steps)} , ${hi}·2${sup(steps)}`, labelEn: `${lo}·2${sup(steps)} , ${hi}·2${sup(steps)}` },
        { canonicalValue: `${pair.a}*2^${k + 1},${pair.b}*2^${k + 1}`, labelAr: `${pair.a}·2${sup(k + 1)} , ${pair.b}·2${sup(k + 1)}`, labelEn: `${pair.a}·2${sup(k + 1)} , ${pair.b}·2${sup(k + 1)}` },
      ],
    });
    return {
      scenarioId: "parallel-sum-diff-odd-steps",
      promptAr: `يبدأ طالب بالعددين ${pair.a} و ${pair.b} على اللوح، وفي كل خطوة يستبدل العددين بمجموعهما والفرق الموجب بينهما. إذا كرّر العملية ${steps} مرةً، فما العددان اللذان سيظهران في النهاية؟`,
      promptEn: `Starting with ${pair.a} and ${pair.b}, a student replaces the two numbers with their sum and positive difference ${steps} times. What two numbers remain at the end?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `تكرار عملية المجموع والفرق عدداً فردياً (${steps}) من المرات`,
        preserveLtrCoordinates: true,
        data: {
          badgeAr: "التكرار بعدد فردي من الخطوات",
          badgeEn: "Odd Number of Iterations",
          lines: [`(${pair.a}, ${pair.b}) → (${lo}, ${hi}) → ...`, `${steps} = 2×${k} + 1 خطوة`],
        },
      },
      options,
      correctOptionId,
      parameters: { mode, a: pair.a, b: pair.b, steps },
      summaryAr: `بعد ${2 * k} خطوة يصبح العددان (${pair.a}·2${sup(k)}, ${pair.b}·2${sup(k)})، وبالخطوة الأخيرة (${steps}) يصبحان ${ansDisp}.`,
      summaryEn: `After ${2 * k} steps we have (${pair.a}·2${sup(k)}, ${pair.b}·2${sup(k)}); one more step yields ${ansDisp}.`,
      stepsAr: [
        `بعد ${2 * k} خطوة (زوجية) يصبح العددان ${pair.a}·2${sup(k)} و ${pair.b}·2${sup(k)}.`,
        `في الخطوة رقم ${steps} نأخذ الفرق الموجب (${pair.b}−${pair.a})·2${sup(k)} = ${lo}·2${sup(k)} والمجموع (${pair.b}+${pair.a})·2${sup(k)} = ${hi}·2${sup(k)}.`,
      ],
      stepsEn: [`One extra step on (${pair.a}·2^${k}, ${pair.b}·2^${k}) gives ${ansDisp}.`],
      hintsAr: [
        `احسب الناتج بعد ${steps - 1} خطوة أولاً.`,
        `تذكّر أن كل خطوتين تضاعفان العددين.`,
        `طبّق العملية مرة واحدة إضافية على (${pair.a}·2${sup(k)}, ${pair.b}·2${sup(k)}).`,
      ],
      hintsEn: [
        `First find the pair after ${steps - 1} steps.`,
        `Every 2 steps multiplies both by 2.`,
        `Apply one final sum/difference step.`,
      ],
    };
  },
  solve(p) {
    const a = p.a as number;
    const b = p.b as number;
    const steps = p.steps as number;
    const k = Math.floor(steps / 2);
    if (steps % 2 === 0) {
      return `${a}*2^${k},${b}*2^${k}`;
    }
    return `${b - a}*2^${k},${b + a}*2^${k}`;
  },
});

// Source: Kangaroo KSA 2025 Student Q24
const KSA_L6_T5_02 = makeKangarooTemplate({
  templateId: "KSA-L6-T5-02",
  axis: "TIM",
  points: 5,
  build(rng) {
    const mode = rng.bool() ? "authentic" : "parallel";
    const cfg = rng.pick([
      { v1: 18, v2: 12, T: 20 }, // 2025 Q24 exact! diff = 8, totalFadwa = 48
      { v1: 20, v2: 10, T: 15 }, // diff = 10, totalFadwa = 40
      { v1: 24, v2: 16, T: 25 }, // diff = 10, totalFadwa = 60
      { v1: 15, v2: 10, T: 25 }, // diff = 10, totalFadwa = 60
      { v1: 21, v2: 15, T: 30 }, // diff = 10, totalFadwa = 70
      { v1: 18, v2: 9, T: 18 },  // diff = 12, totalFadwa = 48
    ]);
    const diffMin = Math.round((2 * cfg.T * (cfg.v1 - cfg.v2)) / (cfg.v1 + cfg.v2));
    const totalSlower = 2 * cfg.T + diffMin;

    if (mode === "authentic") {
      const { options, correctOptionId } = buildFiveNumericOptions({
        rng,
        correct: diffMin,
        pedagogicalDistractors: [
          Math.round(diffMin / 2),
          diffMin + 2,
          diffMin - 2,
          diffMin + 4,
          cfg.T,
        ],
        minAllowed: 2,
        maxAllowed: 40,
        formatAr: (n) => `${n} دقائق`,
        formatEn: (n) => `${n} min`,
      });
      return {
        scenarioId: "authentic-bike-turnaround-delay",
        promptAr: `تخرج فاطمة وأختها الصغرى فدوى معاً في جولة لركوب الدراجات على المسار نفسه بسرعة ثابتة: فاطمة بسرعة ${cfg.v1} km/h وفدوى بسرعة ${cfg.v2} km/h. بعد ${cfg.T} دقيقةً تشعر فاطمة بالتعب وتعود أدراجها. وعندما تلتقي فدوى، تستدير فدوى أيضاً وتعود كل منهما إلى المنزل بسرعتها الخاصة. بكم دقيقةً تصل فدوى إلى المنزل بعد فاطمة؟`,
        promptEn: `Fatema (${cfg.v1} km/h) and Fadwa (${cfg.v2} km/h) bike together along the same path. After ${cfg.T} minutes, Fatema turns back; when she meets Fadwa, Fadwa also turns back and each returns home at her own speed. How many minutes later than Fatema does Fadwa arrive home?`,
        visual: {
          component: "FunctionTable",
          rendererVersion: "1.0.0",
          ariaLabelAr: `جدول سرعتي فاطمة وفدوى وزمن الاستدارة`,
          preserveLtrCoordinates: true,
          data: {
            headers: ["المتسابقة", "السرعة", "زمن الاستدارة"],
            rows: [
              ["فاطمة", `${cfg.v1} km/h`, `${cfg.T} min`],
              ["فدوى", `${cfg.v2} km/h`, "عند اللقاء"],
            ],
            captionAr: "الفرق في زمن الوصول إلى المنزل",
            captionEn: "Arrival time difference",
          },
        },
        options,
        correctOptionId,
        parameters: { mode, v1: cfg.v1, v2: cfg.v2, T: cfg.T },
        summaryAr: `تستغرق فاطمة 2×${cfg.T} = ${2 * cfg.T} دقيقةً كاملة، وتلتقي فدوى بعد ${diffMin / 2} دقائق من استدارتها، فتستغرق فدوى 2×(${cfg.T}+${diffMin / 2}) = ${totalSlower} دقيقةً بفارق ${diffMin} دقائق.`,
        summaryEn: `Meeting occurs ${diffMin / 2} min after turnaround, so Fadwa's round trip is ${diffMin} min longer.`,
        stepsAr: [
          `رحلة فاطمة ذهاباً وإياباً تستغرق 2 × ${cfg.T} = ${2 * cfg.T} دقيقةً.`,
          `عند لحظة الاستدارة يكون الفارق بينهما متناسباً مع (${cfg.v1} − ${cfg.v2})×${cfg.T}، وتقتربان بسرعة (${cfg.v1} + ${cfg.v2})، فيقع اللقاء بعد t = ${cfg.T}×(${cfg.v1}−${cfg.v2})/(${cfg.v1}+${cfg.v2}) = ${diffMin / 2} دقائق.`,
          `فدوى تنطلق ذهاباً مدة (${cfg.T} + ${diffMin / 2}) دقيقة وتعود المدة نفسها، فالفارق الكلي = 2t = ${diffMin} دقائق.`,
        ],
        stepsEn: [`Delay = 2·${cfg.T}·(${cfg.v1}−${cfg.v2})/(${cfg.v1}+${cfg.v2}) = ${diffMin} min.`],
        hintsAr: [
          `كم دقيقةً تستغرق فاطمة في رحلتها الكاملة ذهاباً وإياباً؟`,
          `احسب الزمن الإضافي الذي تقطعه فدوى قبل أن تلتقي بفاطمة العائدة.`,
          `تذكّر أن زمن ذهاب فدوى يساوي زمن عودتها لأن سرعتها ثابتة!`,
        ],
        hintsEn: [
          `Fatema's total trip is simply 2×${cfg.T} minutes.`,
          `Find how long after Fatema turns around they meet.`,
          `Fadwa's total trip is twice her outbound time.`,
        ],
      };
    }

    // Parallel: ask for total round-trip time of Fadwa = 4*T*v1 / (v1 + v2)
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: totalSlower,
      pedagogicalDistractors: [2 * cfg.T, totalSlower - 4, totalSlower + 4, totalSlower + 6, cfg.T + diffMin],
      minAllowed: 20,
      maxAllowed: 120,
      formatAr: (n) => `${n} دقيقةً`,
      formatEn: (n) => `${n} min`,
    });
    return {
      scenarioId: "parallel-bike-turnaround-total-time",
      promptAr: `انطلقت فاطمة بسرعة ${cfg.v1} km/h وأختها فدوى بسرعة ${cfg.v2} km/h معاً من المنزل على الطريق نفسه. بعد ${cfg.T} دقيقةً استدارت فاطمة عائدةً، وحين قابلت فدوى استدارت فدوى وعادت إلى المنزل بسرعتها نفسها. كم دقيقةً استغرقت رحلة فدوى كاملةً ذهاباً وإياباً؟`,
      promptEn: `Fatema (${cfg.v1} km/h) and Fadwa (${cfg.v2} km/h) ride out from home. After ${cfg.T} minutes Fatema turns back, meets Fadwa, and Fadwa turns back home. How many minutes does Fadwa's entire round trip take?`,
      visual: {
        component: "FunctionTable",
        rendererVersion: "1.0.0",
        ariaLabelAr: `معطيات سرعتي فاطمة وفدوى لحساب زمن رحلة فدوى الكاملة`,
        preserveLtrCoordinates: true,
        data: {
          headers: ["البيان", "القيمة"],
          rows: [
            ["سرعة فاطمة", `${cfg.v1} km/h`],
            ["سرعة فدوى", `${cfg.v2} km/h`],
            ["زمن استدارة فاطمة", `${cfg.T} min`],
            ["زمن رحلة فدوى الكلي", "?"],
          ],
          captionAr: "الحركة المنتظمة ذهاباً وإياباً",
          captionEn: "Uniform round-trip motion",
        },
      },
      options,
      correctOptionId,
      parameters: { mode, v1: cfg.v1, v2: cfg.v2, T: cfg.T },
      summaryAr: `تلتقيان بعد ${cfg.T} + ${diffMin / 2} = ${cfg.T + diffMin / 2} دقيقةً من الانطلاق، فتكون رحلة فدوى الكاملة ضعف ذلك = ${totalSlower} دقيقةً.`,
      summaryEn: `They meet at ${cfg.T + diffMin / 2} min, so Fadwa's round trip is ${totalSlower} min.`,
      stepsAr: [
        `تستدير فاطمة عند الدقيقة ${cfg.T} وتلتقي فدوى بعد ${diffMin / 2} دقائق إضافية (أي عند الدقيقة ${cfg.T + diffMin / 2}).`,
        `لأن فدوى تعود المسافة نفسها بالسرعة نفسها، فرحلتها الكاملة = 2 × ${cfg.T + diffMin / 2} = ${totalSlower} دقيقةً.`,
      ],
      stepsEn: [`4·${cfg.T}·${cfg.v1}/(${cfg.v1}+${cfg.v2}) = ${totalSlower} min.`],
      hintsAr: [
        `احسب لحظة التقاء الأختين بعد استدارة فاطمة.`,
        `زمن رحلة فدوى الكلي يساوي ضعف زمن وصولها إلى نقطة اللقاء.`,
        `استخدم الصيغة 4·T·v₁ / (v₁ + v₂).`,
      ],
      hintsEn: [
        `Find the time t_meet when they meet.`,
        `Fadwa's total trip is 2 × t_meet.`,
        `Compute 4·T·v₁ / (v₁ + v₂).`,
      ],
    };
  },
  solve(p) {
    const v1 = p.v1 as number;
    const v2 = p.v2 as number;
    const T = p.T as number;
    const diff = Math.round((2 * T * (v1 - v2)) / (v1 + v2));
    return p.mode === "authentic" ? String(diff) : String(2 * T + diff);
  },
});

// Source: Kangaroo KSA 2025 Student Q25
const KSA_L6_T5_03 = makeKangarooTemplate({
  templateId: "KSA-L6-T5-03",
  axis: "COM",
  points: 5,
  build(rng) {
    const mode = rng.bool() ? "authentic" : "parallel";
    const cfg = rng.pick([
      { m: 4, k: 4 }, // 2025 Q25 exact: C(8,3)-C(4,3) = 52
      { m: 4, k: 5 }, // C(9,3)-C(4,3) = 80
      { m: 5, k: 4 }, // C(9,3)-C(5,3) = 74
      { m: 5, k: 5 }, // C(10,3)-C(5,3) = 110
      { m: 3, k: 5 }, // C(8,3)-C(3,3) = 55
      { m: 4, k: 6 }, // C(10,3)-C(4,3) = 116
    ]);
    const totalPts = cfg.m + cfg.k;
    if (mode === "authentic") {
      const ans = comb(totalPts, 3) - comb(cfg.m, 3);
      const { options, correctOptionId } = buildFiveNumericOptions({
        rng,
        correct: ans,
        pedagogicalDistractors: [
          comb(totalPts, 3),
          ans - 1,
          ans - 2,
          ans + 2,
          comb(cfg.m, 2) * cfg.k,
        ],
        minAllowed: 15,
        maxAllowed: 250,
      });
      return {
        scenarioId: "authentic-semicircle-triangles",
        promptAr: `على نصف دائرة قطرها AD تقع ${cfg.m} نقاط على القطر (بما فيها الطرفان A و D)، وتقع ${cfg.k} نقاط أخرى على قوس نصف الدائرة. كم عدد المثلثات التي يمكن تكوينها بحيث تكون رؤوسها ثلاث نقاط من هذه النقاط الـ ${totalPts}؟`,
        promptEn: `On a semicircle with diameter AD, ${cfg.m} points lie on the diameter (including A and D) and ${cfg.k} points lie on the curved arc. How many triangles can be formed using three of these ${totalPts} points as vertices?`,
        visual: {
          component: "MathCard",
          rendererVersion: "1.0.0",
          ariaLabelAr: `${cfg.m} نقاط على القطر و ${cfg.k} نقاط على القوس لتكوين مثلثات`,
          preserveLtrCoordinates: true,
          data: {
            badgeAr: "التوافيق واستبعاد النقاط المستقيمة",
            badgeEn: "Triangles with Collinear Points",
            lines: [`القطر: ${cfg.m} نقاط | القوس: ${cfg.k} نقاط`, `C(${totalPts}, 3) − C(${cfg.m}, 3) = ?`],
          },
        },
        options,
        correctOptionId,
        parameters: { mode, m: cfg.m, k: cfg.k },
        summaryAr: `نختار 3 نقاط من أصل ${totalPts} بطرق C(${totalPts},3) = ${comb(totalPts, 3)}، ونستبعد الثلاثيات التي تقع جميعها على القطر C(${cfg.m},3) = ${comb(cfg.m, 3)}، فيبقى ${ans}.`,
        summaryEn: `C(${totalPts},3) − C(${cfg.m},3) = ${comb(totalPts, 3)} − ${comb(cfg.m, 3)} = ${ans}.`,
        stepsAr: [
          `عدد جميع الثلاثيات الممكنة = C(${totalPts}, 3) = ${comb(totalPts, 3)}.`,
          `الثلاثيات الممنوعة هي التي تقع نقاطها الثلاث على القطر معاً، وعددها C(${cfg.m}, 3) = ${comb(cfg.m, 3)}.`,
          `عدد المثلثات = ${comb(totalPts, 3)} − ${comb(cfg.m, 3)} = ${ans}.`,
        ],
        stepsEn: [`${comb(totalPts, 3)} − ${comb(cfg.m, 3)} = ${ans}.`],
        hintsAr: [
          `لا تكوّن 3 نقاط مثلثاً إلا إذا لم تكن على استقامة واحدة.`,
          `أين تقع النقاط الوحيدة التي على استقامة واحدة في هذا الشكل؟`,
          `اطرح C(${cfg.m}, 3) من C(${totalPts}, 3).`,
        ],
        hintsEn: [
          `Three points fail to form a triangle only if they are collinear.`,
          `Only points on the diameter can be collinear.`,
          `Subtract C(${cfg.m}, 3) from C(${totalPts}, 3).`,
        ],
      };
    }

    // Parallel: convex quadrilaterals from the same semicircle points = C(n,4) - C(m,4) - C(m,3)*k
    const ans = comb(totalPts, 4) - comb(cfg.m, 4) - comb(cfg.m, 3) * cfg.k;
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [
        comb(totalPts, 4),
        comb(totalPts, 4) - comb(cfg.m, 4),
        ans - cfg.k,
        ans + cfg.m,
        comb(cfg.m, 2) * comb(cfg.k, 2),
      ],
      minAllowed: 15,
      maxAllowed: 300,
    });
    return {
      scenarioId: "parallel-semicircle-quadrilaterals",
      promptAr: `على نصف دائرة قطرها AD تقع ${cfg.m} نقاط على القطر (بما فيها A و D)، وتقع ${cfg.k} نقاط أخرى على القوس. كم عدد الأشكال الرباعية المحدّبة التي يمكن تكوينها باختيار أربع نقاط من هذه النقاط الـ ${totalPts}؟`,
      promptEn: `On a semicircle with diameter AD, ${cfg.m} points lie on the diameter (including A and D) and ${cfg.k} lie on the arc. How many convex quadrilaterals can be formed using four of these ${totalPts} points?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `تكوين أشكال رباعية من ${cfg.m} نقاط على القطر و ${cfg.k} على القوس`,
        preserveLtrCoordinates: true,
        data: {
          badgeAr: "الأشكال الرباعية من نقاط نصف الدائرة",
          badgeEn: "Quadrilaterals on a Semicircle",
          lines: [`القطر: ${cfg.m} | القوس: ${cfg.k}`, `لا يُسمح بـ 3 أو 4 نقاط على القطر`],
        },
      },
      options,
      correctOptionId,
      parameters: { mode, m: cfg.m, k: cfg.k },
      summaryAr: `نطرح من C(${totalPts},4) = ${comb(totalPts, 4)} الرباعيات التي تحوي 4 نقاط على القطر (${comb(cfg.m, 4)}) أو 3 نقاط على القطر ونقطة على القوس (${comb(cfg.m, 3) * cfg.k})، فيبقى ${ans}.`,
      summaryEn: `C(${totalPts},4) − C(${cfg.m},4) − C(${cfg.m},3)·${cfg.k} = ${ans}.`,
      stepsAr: [
        `إجمالي طرق اختيار 4 نقاط = C(${totalPts}, 4) = ${comb(totalPts, 4)}.`,
        `نستبعد اختيار 4 نقاط من القطر: C(${cfg.m}, 4) = ${comb(cfg.m, 4)}.`,
        `ونستبعد اختيار 3 نقاط من القطر مع نقطة من القوس: C(${cfg.m}, 3)×${cfg.k} = ${comb(cfg.m, 3) * cfg.k}، فيتبقى ${ans}.`,
      ],
      stepsEn: [`Valid quadrilaterals = ${ans}.`],
      hintsAr: [
        `لكي تشكّل 4 نقاط رباعياً محدباً يجب ألّا تقع 3 منها أو 4 منها على القطر نفسه.`,
        `عدّ الحالات الممنوعة: (4 من القطر) و (3 من القطر + 1 من القوس).`,
        `اطرحهما من C(${totalPts}, 4).`,
      ],
      hintsEn: [
        `No 3 of the 4 chosen vertices may lie on the diameter.`,
        `Subtract (4 on diameter) and (3 on diameter, 1 on arc).`,
        `Compute C(${totalPts}, 4) − C(${cfg.m}, 4) − C(${cfg.m}, 3)·${cfg.k}.`,
      ],
    };
  },
  solve(p) {
    const m = p.m as number;
    const k = p.k as number;
    const n = m + k;
    return p.mode === "authentic"
      ? String(comb(n, 3) - comb(m, 3))
      : String(comb(n, 4) - comb(m, 4) - comb(m, 3) * k);
  },
});

// Source: Kangaroo KSA 2025 Student Q26
const KSA_L6_T5_04 = makeKangarooTemplate({
  templateId: "KSA-L6-T5-04",
  axis: "SPA",
  points: 5,
  build(rng) {
    const mode = rng.bool() ? "authentic" : "parallel";
    if (mode === "authentic") {
      // Regular hexagon ABCDEF, P on BC: Area(PDE) + Area(APF) = (3/2) Area(PEF)
      const cfg = rng.pick([
        { pef: 64, pde: 42 }, // 2025 Q26 exact: 96 - 42 = 54
        { pef: 48, pde: 30 }, // 72 - 30 = 42
        { pef: 60, pde: 38 }, // 90 - 38 = 52
        { pef: 80, pde: 52 }, // 120 - 52 = 68
        { pef: 40, pde: 26 }, // 60 - 26 = 34
        { pef: 72, pde: 46 }, // 108 - 46 = 62
      ]);
      const ans = (3 * cfg.pef) / 2 - cfg.pde;
      const { options, correctOptionId } = buildFiveNumericOptions({
        rng,
        correct: ans,
        pedagogicalDistractors: [cfg.pef, ans - 1, ans + 2, ans + 6, cfg.pef - cfg.pde + 20],
        minAllowed: 10,
        maxAllowed: 150,
      });
      return {
        scenarioId: "authentic-hexagon-triangle-areas",
        promptAr: `ABCDEF مضلع سداسي منتظم، وتقع النقطة P على الضلع BC بحيث تكون مساحة المثلث PEF تساوي ${cfg.pef} ومساحة المثلث PDE تساوي ${cfg.pde}. ما مساحة المثلث APF؟`,
        promptEn: `ABCDEF is a regular hexagon and point P lies on side BC such that the area of ΔPEF is ${cfg.pef} and the area of ΔPDE is ${cfg.pde}. What is the area of ΔAPF?`,
        visual: {
          component: "GeometryDiagram",
          rendererVersion: "1.0.0",
          ariaLabelAr: `مضلع سداسي منتظم ABCDEF وبداخله المثلثات PEF و PDE و APF`,
          preserveLtrCoordinates: true,
          data: {
            variant: "polygon-angles",
            params: { sides: 6 },
            labels: [`PEF=${cfg.pef}, PDE=${cfg.pde}`],
            captionAr: "ثابت المساحات في السداسي المنتظم",
            captionEn: "Regular Hexagon Area Invariant",
          },
        },
        options,
        correctOptionId,
        parameters: { mode, pef: cfg.pef, pde: cfg.pde },
        summaryAr: `لأن P تتحرك خطياً على الضلع BC الموازي لـ EF، يكون مجموع مساحتي PDE و APF ثابتاً ويساوي (3/2) × مساحة PEF = ${(3 * cfg.pef) / 2}، إذن مساحة APF = ${(3 * cfg.pef) / 2} − ${cfg.pde} = ${ans}.`,
        summaryEn: `Area(PDE) + Area(APF) = (3/2)·Area(PEF) = ${(3 * cfg.pef) / 2}, so Area(APF) = ${ans}.`,
        stepsAr: [
          `مساحة ΔPEF ثابتة لكل P على BC وتساوي ثلث مساحة السداسي.`,
          `عندما تنطبق P على B تكون مساحة PDE مساويةً لـ PEF ومساحة APF نصف PEF؛ وعندما تنطبق على C ينعكس الوضع.`,
          `بالتناسب الخطي يكون Area(PDE) + Area(APF) = (3/2)·Area(PEF) = ${(3 * cfg.pef) / 2}، ومنه Area(APF) = ${ans}.`,
        ],
        stepsEn: [`(3/2)·${cfg.pef} − ${cfg.pde} = ${ans}.`],
        hintsAr: [
          `جرّب وضع النقطة P عند الطرف B ثم عند الطرف C لحساب مجموع المساحتين PDE + APF.`,
          `بما أن P على الضلع BC، فإن التغير في كل مساحة خطي مع موقع P.`,
          `استنتج أن Area(PDE) + Area(APF) = 1.5 × Area(PEF).`,
        ],
        hintsEn: [
          `Check the endpoints P = B and P = C to discover a constant sum.`,
          `Both areas vary linearly as P moves along BC.`,
          `Use Area(PDE) + Area(APF) = (3/2)·Area(PEF).`,
        ],
      };
    }

    // Parallel: given Area(PDE) = B and Area(APF) = C (with B+C multiple of 3), find TOTAL area of regular hexagon = 2*(B+C)
    const cfg = rng.pick([
      { pde: 42, apf: 54 }, // total = 192
      { pde: 30, apf: 42 }, // total = 144
      { pde: 36, apf: 54 }, // total = 180
      { pde: 25, apf: 35 }, // total = 120
      { pde: 44, apf: 64 }, // total = 216
    ]);
    const totalHex = 2 * (cfg.pde + cfg.apf);
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: totalHex,
      pedagogicalDistractors: [
        cfg.pde + cfg.apf,
        Math.round((2 * (cfg.pde + cfg.apf)) / 3),
        totalHex + 12,
        totalHex - 12,
        3 * (cfg.pde + cfg.apf),
      ],
      minAllowed: 60,
      maxAllowed: 360,
    });
    return {
      scenarioId: "parallel-hexagon-total-area",
      promptAr: `ABCDEF مضلع سداسي منتظم، وتقع النقطة P على الضلع BC بحيث تكون مساحة المثلث PDE تساوي ${cfg.pde} ومساحة المثلث APF تساوي ${cfg.apf}. ما المساحة الكلية للمضلع السداسي المنتظم ABCDEF؟`,
      promptEn: `ABCDEF is a regular hexagon with P on BC such that Area(ΔPDE) = ${cfg.pde} and Area(ΔAPF) = ${cfg.apf}. What is the total area of the regular hexagon ABCDEF?`,
      visual: {
        component: "GeometryDiagram",
        rendererVersion: "1.0.0",
        ariaLabelAr: `حساب مساحة السداسي المنتظم بمعلومية مساحتي PDE و APF`,
        preserveLtrCoordinates: true,
        data: {
          variant: "polygon-angles",
          params: { sides: 6 },
          labels: [`PDE=${cfg.pde}, APF=${cfg.apf}`],
          captionAr: "ما المساحة الكلية للسداسي؟",
          captionEn: "Total hexagon area = ?",
        },
      },
      options,
      correctOptionId,
      parameters: { mode, pde: cfg.pde, apf: cfg.apf },
      summaryAr: `مجموع مساحتي PDE و APF يساوي دائماً نصف مساحة السداسي المنتظم، إذن المساحة الكلية = 2 × (${cfg.pde} + ${cfg.apf}) = ${totalHex}.`,
      summaryEn: `Area(PDE) + Area(APF) = (1/2) Area(ABCDEF), so total area = 2(${cfg.pde} + ${cfg.apf}) = ${totalHex}.`,
      stepsAr: [
        `لأن Area(PEF) = (1/3)·Area(hex) و Area(PDE) + Area(APF) = (3/2)·Area(PEF)،`,
        `نجد أن Area(PDE) + Area(APF) = (1/2)·Area(hex).`,
        `إذن مساحة السداسي الكلية = 2 × (${cfg.pde} + ${cfg.apf}) = ${totalHex}.`,
      ],
      stepsEn: [`Area(hex) = 2(${cfg.pde} + ${cfg.apf}) = ${totalHex}.`],
      hintsAr: [
        `احسب نسبة (Area(PDE) + Area(APF)) إلى مساحة السداسي عندما P = B.`,
        `ستجد أنها تساوي نصف مساحة السداسي دائماً!`,
        `اضرب (${cfg.pde} + ${cfg.apf}) في 2.`,
      ],
      hintsEn: [
        `Test the endpoint P = B to see what fraction of the hexagon PDE + APF covers.`,
        `It is always exactly half of the hexagon.`,
        `Multiply ${cfg.pde} + ${cfg.apf} by 2.`,
      ],
    };
  },
  solve(p) {
    if (p.mode === "authentic") {
      return String((3 * (p.pef as number)) / 2 - (p.pde as number));
    }
    return String(2 * ((p.pde as number) + (p.apf as number)));
  },
});

// Source: Kangaroo KSA 2025 Student Q29
const KSA_L6_T5_05 = makeKangarooTemplate({
  templateId: "KSA-L6-T5-05",
  axis: "LOG",
  points: 5,
  build(rng) {
    const mode = rng.bool() ? "authentic" : "parallel";
    const pair = rng.pick([
      { u: 20, v: 25 }, // 2025 Q29 exact: -45
      { u: 14, v: 19 }, // -33
      { u: 18, v: 24 }, // -42
      { u: 11, v: 17 }, // -28
      { u: 23, v: 29 }, // -52
      { u: 16, v: 15 }, // -31
    ]);

    if (mode === "authentic") {
      const ans = -(pair.u + pair.v);
      const { options, correctOptionId } = buildFiveNumericOptions({
        rng,
        correct: ans,
        pedagogicalDistractors: [-(pair.v - pair.u), -pair.u, -pair.v, pair.u + pair.v, ans - 5],
        minAllowed: -120,
        maxAllowed: 100,
      });
      return {
        scenarioId: "authentic-7x10-zero-rectangles",
        promptAr: `كتب عبد الله عدداً في كل خلية من جدول أبعاده 7×10، بحيث يساوي مجموع جميع الأعداد في أيّ مستطيل مقاسه 3×4 أو 4×3 صفراً. إذا كُتب في خليتَي الصف الرابع والعمودين الخامس والسادس العددان ${pair.u} و ${pair.v}، فما مجموع جميع الأعداد في الجدول؟`,
        promptEn: `Abdullah wrote a number in every cell of a 7×10 table so that the sum in any 3×4 or 4×3 rectangle is 0. The cells (row 4, col 5) and (row 4, col 6) contain ${pair.u} and ${pair.v}. What is the sum of all numbers in the table?`,
        visual: {
          component: "PaintGrid",
          rendererVersion: "1.0.0",
          ariaLabelAr: `جدول 7 صفوف و 10 أعمدة مع تظليل الخليتين في الصف الرابع`,
          preserveLtrCoordinates: true,
          data: {
            rows: 7,
            cols: 10,
            shadedCells: [
              [3, 4],
              [3, 5],
            ],
            captionAr: `الخليتان المظللتان: ${pair.u} و ${pair.v} | كل 3×4 أو 4×3 مجموعه 0`,
            captionEn: `Shaded cells: ${pair.u}, ${pair.v} | Every 3×4 or 4×3 sums to 0`,
          },
        },
        options,
        correctOptionId,
        parameters: { mode, u: pair.u, v: pair.v, rectSum: 0 },
        summaryAr: `يمكن تغطية الجدول 7×10 بستة مستطيلات (أربعة 4×3 واثنان 3×4) بحيث تغطي كل خلية مرةً واحدةً عدا الخليتين (${pair.u}, ${pair.v}) فتُغطيان مرتين، إذن المجموع + (${pair.u}+${pair.v}) = 0 ومنه المجموع = ${ans}.`,
        summaryEn: `Six 3×4 / 4×3 rectangles tile the 7×10 grid covering only (${pair.u}, ${pair.v}) twice → Sum = −(${pair.u}+${pair.v}) = ${ans}.`,
        stepsAr: [
          `نختار 6 مستطيلات: أربعة 4×3 تغطي الصفوف 1..4 (أعمدة 1..3 و 4..6) والصفوف 4..7 (أعمدة 5..7 و 8..10)، ومستطيلين 3×4 في الزاويتين المتبقيتين (1..3 × 7..10 و 5..7 × 1..4).`,
          `مجموع المساحات = 6 × 12 = 72، والتقاطع الوحيد هو خليتا الصف 4 والعمودين 5 و 6.`,
          `إذن مجموع الجدول + ${pair.u} + ${pair.v} = 6 × 0 = 0، ومنه مجموع الجدول = ${ans}.`,
        ],
        stepsEn: [`Total + ${pair.u} + ${pair.v} = 0 ⇒ Total = ${ans}.`],
        hintsAr: [
          `مساحة الجدول 70، وستة مستطيلات 3×4 أو 4×3 مجموع مساحاتها 72 (بزيادة خليتين فقط!).`,
          `حاول تغطية الجدول بستة مستطيلات بحيث تتراكب فقط عند الخليتين المعطاتين.`,
          `مجموع الجدول + (${pair.u} + ${pair.v}) يساوي مجموع المستطيلات الستة.`,
        ],
        hintsEn: [
          `6 rectangles of area 12 have total area 72 = 70 + 2.`,
          `Tile the 7×10 grid so the only overlap is the two given cells.`,
          `Table sum + (${pair.u} + ${pair.v}) = 0.`,
        ],
      };
    }

    // Parallel: every 3×4 or 4×3 rectangle sums to constant C != 0 -> Total = 6C - (u + v)
    const rectSum = rng.pick([10, 12, 15, 20, 25]);
    const ans = 6 * rectSum - (pair.u + pair.v);
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [6 * rectSum, 6 * rectSum + pair.u + pair.v, 5 * rectSum - pair.u - pair.v, ans + 10, ans - 10],
      minAllowed: -50,
      maxAllowed: 250,
    });
    return {
      scenarioId: "parallel-7x10-constant-rectangles",
      promptAr: `كتب عبد الله عدداً في كل خلية من جدول أبعاده 7×10، بحيث يساوي مجموع الأعداد في أيّ مستطيل مقاسه 3×4 أو 4×3 دائماً ${rectSum}. إذا كُتب في خليتَي الصف الرابع والعمودين الخامس والسادس العددان ${pair.u} و ${pair.v}، فما مجموع جميع الأعداد في الجدول؟`,
      promptEn: `In a 7×10 table, every 3×4 or 4×3 rectangle has sum ${rectSum}. Cells (row 4, col 5) and (row 4, col 6) hold ${pair.u} and ${pair.v}. What is the sum of all numbers in the table?`,
      visual: {
        component: "PaintGrid",
        rendererVersion: "1.0.0",
        ariaLabelAr: `جدول 7×10 كل مستطيل 3×4 أو 4×3 فيه مجموعه ${rectSum}`,
        preserveLtrCoordinates: true,
        data: {
          rows: 7,
          cols: 10,
          shadedCells: [
            [3, 4],
            [3, 5],
          ],
          captionAr: `الخليتان: ${pair.u} و ${pair.v} | مجموع كل 3×4 أو 4×3 = ${rectSum}`,
          captionEn: `Cells: ${pair.u}, ${pair.v} | Every 3×4 or 4×3 sums to ${rectSum}`,
        },
      },
      options,
      correctOptionId,
      parameters: { mode, u: pair.u, v: pair.v, rectSum },
      summaryAr: `المستطيلات الستة تغطي الجدول مع تكرار الخليتين (${pair.u}, ${pair.v}) مرة واحدة، لذا المجموع = 6×${rectSum} − (${pair.u} + ${pair.v}) = ${ans}.`,
      summaryEn: `Sum + ${pair.u} + ${pair.v} = 6×${rectSum} ⇒ Sum = ${ans}.`,
      stepsAr: [
        `بالتغطية نفسها باستخدام 6 مستطيلات (مجموع مساحاتها 72 = 70 + 2)،`,
        `نجد أن مجموع الجدول + ${pair.u} + ${pair.v} = 6 × ${rectSum} = ${6 * rectSum}.`,
        `ومنه مجموع الجدول = ${6 * rectSum} − ${pair.u + pair.v} = ${ans}.`,
      ],
      stepsEn: [`6·${rectSum} − (${pair.u} + ${pair.v}) = ${ans}.`],
      hintsAr: [
        `غطِّ الجدول بستة مستطيلات 3×4 و 4×3 تتقاطع في الخليتين المعطاتين فقط.`,
        `مجموع أعداد المستطيلات الستة يساوي 6 × ${rectSum}.`,
        `اطرح (${pair.u} + ${pair.v}) لإزالة التكرار المزدوج.`,
      ],
      hintsEn: [
        `Cover the grid with 6 rectangles overlapping only on the two given cells.`,
        `Their total sum is 6 × ${rectSum}.`,
        `Subtract ${pair.u} + ${pair.v}.`,
      ],
    };
  },
  solve(p) {
    return String(6 * (p.rectSum as number) - ((p.u as number) + (p.v as number)));
  },
});

// Source: Kangaroo KSA 2024 Student Q21
const KSA_L6_T5_06 = makeKangarooTemplate({
  templateId: "KSA-L6-T5-06",
  axis: "LOG",
  points: 5,
  build(rng) {
    const mode = rng.bool() ? "authentic" : "parallel";
    const cardSets: [number, number][][] = [
      [[5, 12], [3, 11], [0, 16], [7, 8], [4, 14], [9, 10]], // 2024 Q21 exact: min = -26
      [[2, 11], [4, 10], [1, 15], [6, 9], [5, 13], [8, 12]],
      [[1, 10], [3, 9], [0, 14], [5, 8], [4, 12], [7, 11]],
      [[2, 13], [5, 9], [1, 16], [6, 10], [3, 15], [8, 11]],
      [[4, 11], [2, 12], [0, 15], [6, 8], [5, 14], [9, 11]],
    ];
    const pairs = rng.pick(cardSets);
    const maximize = mode === "parallel";
    const ans = optimizeSixCards(pairs, maximize);
    const pairLabels = pairs.map(([a, b]) => `(${a},${b})`);
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [ans - 1, ans + 1, ans - 2, ans + 2, ans - 3],
      minAllowed: -60,
      maxAllowed: 60,
    });

    return {
      scenarioId: maximize ? "parallel-six-cards-max" : "authentic-six-cards-min",
      promptAr: maximize
        ? `لدى طارق ست بطاقات مكتوب عدد واحد على كل وجه منها، وأزواج الأعداد على البطاقات هي: ${pairLabels.join(" ، ")}. يمكن وضع البطاقات بأيّ ترتيب وبأيّ وجه في الفراغات: □ + □ + □ − □ − □ − □. ما أكبر نتيجة يمكنه الحصول عليها؟`
        : `لدى طارق ست بطاقات مكتوب عدد واحد على كل وجه منها، وأزواج الأعداد على البطاقات هي: ${pairLabels.join(" ، ")}. يمكن وضع البطاقات بأيّ ترتيب وبأيّ وجه في الفراغات: □ + □ + □ − □ − □ − □. ما أصغر نتيجة يمكنه الحصول عليها؟`,
      promptEn: maximize
        ? `Tarek has six double-sided cards with number pairs ${pairLabels.join(", ")}. Placing them in any order and orientation into □ + □ + □ − □ − □ − □, what is the largest result he can get?`
        : `Tarek has six double-sided cards with number pairs ${pairLabels.join(", ")}. Placing them in any order and orientation into □ + □ + □ − □ − □ − □, what is the smallest result he can get?`,
      visual: {
        component: "NumberTiles",
        rendererVersion: "1.0.0",
        ariaLabelAr: `البطاقات الست ذات الوجهين للمقدار الجمعي والطرحي`,
        preserveLtrCoordinates: true,
        data: {
          tiles: pairLabels.map((t) => ({ text: t, tone: maximize ? ("emerald" as const) : ("purple" as const) })),
          captionAr: "□ + □ + □ − □ − □ − □ = ?",
          captionEn: "□ + □ + □ − □ − □ − □ = ?",
        },
      },
      options,
      correctOptionId,
      parameters: { mode, pairs },
      summaryAr: maximize
        ? `نرتب البطاقات حسب مجموع وجهيها (a+b)؛ نضع البطاقات الثلاث الأكبر مجموعاً في خانات (+) بوجوهها الكبرى، والثلاث الأصغر في خانات (−) بوجوهها الصغرى، فنحصل على ${ans}.`
        : `نرتب البطاقات حسب مجموع وجهيها (a+b)؛ نضع البطاقات الثلاث الأصغر مجموعاً في خانات (+) بوجوهها الصغرى، والثلاث الأكبر في خانات (−) بوجوهها الكبرى، فنحصل على ${ans}.`,
      summaryEn: `Sorting cards by face-sum (a+b) and assigning the optimal 3 to '+' and 3 to '−' yields ${ans}.`,
      stepsAr: [
        `لكل بطاقة وجهان (a, A) مع a < A. التبديل بين بطاقة في (+) وأخرى في (−) يعتمد على مقارنة a + A مع b + B.`,
        maximize
          ? `للتعظيم نضع البطاقات الثلاث ذات أكبر مجموع (a + A) في (+) بوجوهها الكبرى، والأخرى في (−) بوجوهها الصغرى.`
          : `للتصغير نضع البطاقات الثلاث ذات أصغر مجموع (a + A) في (+) بوجوهها الصغرى، والأخرى في (−) بوجوهها الكبرى.`,
        `بحساب الناتج نحصل على ${ans}.`,
      ],
      stepsEn: [`Optimal value = ${ans}.`],
      hintsAr: [
        `قارن بطاقتين (a, A) و (b, B): متى يكون a − B أصغر من b − A؟`,
        `المتباينة a − B < b − A تكافئ a + A < b + B!`,
        `رتّب البطاقات الست حسب مجموع وجهي كل بطاقة.`,
      ],
      hintsEn: [
        `Compare placing (a,A) at '+' and (b,B) at '−' vs swapping them.`,
        `Notice a − B < b − A iff a + A < b + B.`,
        `Sort the 6 cards by their sum of both faces.`,
      ],
    };
  },
  solve(p) {
    return String(optimizeSixCards(p.pairs as [number, number][], p.mode === "parallel"));
  },
});

// Source: Kangaroo KSA 2024 Student Q24
const KSA_L6_T5_07 = makeKangarooTemplate({
  templateId: "KSA-L6-T5-07",
  axis: "COM",
  points: 5,
  build(rng) {
    const mode = rng.bool() ? "authentic" : "parallel";
    const s = rng.pick([6, 8, 10, 12, 15, 20]);
    const ans = mode === "authentic" ? s - 1 : 2 * s - 1;
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [s, s - 2, s + 1, 2 * s, ans - 2],
      minAllowed: 3,
      maxAllowed: 50,
    });

    return {
      scenarioId: mode === "authentic" ? "authentic-binomial-p0-eq-p1" : "parallel-binomial-p1-eq-p2",
      promptAr:
        mode === "authentic"
          ? `لدى فاطمة عدد من أحجار النرد المتزنة، لكلٍّ منها ${s} وجهاً مرقّماً من 1 إلى ${s}. عند رميها جميعاً معاً، يتساوى احتمال ظهور العدد ${s} مرةً واحدةً بالضبط مع احتمال عدم ظهور العدد ${s} أبداً. كم عدد أحجار النرد لدى فاطمة؟`
          : `لدى فاطمة عدد من أحجار النرد المتزنة، لكلٍّ منها ${s} وجهاً مرقّماً من 1 إلى ${s}. عند رميها جميعاً معاً، يتساوى احتمال ظهور العدد ${s} مرتين بالضبط مع احتمال ظهوره مرةً واحدةً بالضبط. كم عدد أحجار النرد لدى فاطمة؟`,
      promptEn:
        mode === "authentic"
          ? `Fatimah has several unbiased ${s}-sided dice numbered 1 to ${s}. Rolling all of them at once, P(exactly one ${s}) = P(no ${s}). How many dice does Fatimah have?`
          : `Fatimah has several unbiased ${s}-sided dice numbered 1 to ${s}. Rolling all of them at once, P(exactly two ${s}s) = P(exactly one ${s}). How many dice does Fatimah have?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `معادلة توزيع ثنائي الحد لأحجار نرد ذات ${s} وجهاً`,
        preserveLtrCoordinates: true,
        data: {
          badgeAr: "التوزيع الثنائي الحد (Binomial)",
          badgeEn: "Binomial Probability Equality",
          lines:
            mode === "authentic"
              ? [`P(X = 1) = P(X = 0)`, `p = 1/${s} ,  n = ?`]
              : [`P(X = 2) = P(X = 1)`, `p = 1/${s} ,  n = ?`],
        },
      },
      options,
      correctOptionId,
      parameters: { mode, s },
      summaryAr:
        mode === "authentic"
          ? `بمساواة n(1/${s})((${s}−1)/${s})^(n−1) = ((${s}−1)/${s})^n واختصار القوى نجد n = ${s} − 1 = ${ans}.`
          : `بمساواة C(n,2)(1/${s})²((${s}−1)/${s})^(n−2) = n(1/${s})((${s}−1)/${s})^(n−1) نجد (n−1)/2 = ${s}−1 ومنه n = ${ans}.`,
      summaryEn:
        mode === "authentic"
          ? `Cancelling common factors gives n = ${s} − 1 = ${ans}.`
          : `Cancelling common factors gives (n − 1)/2 = ${s} − 1 ⇒ n = ${ans}.`,
      stepsAr:
        mode === "authentic"
          ? [
              `احتمال عدم ظهور ${s} هو ((${s - 1})/${s})ⁿ، واحتمال ظهوره مرة واحدة هو n · (1/${s}) · ((${s - 1})/${s})^(n−1).`,
              `بقسمة الطرفين على ((${s - 1})/${s})^(n−1) نحصل على (${s - 1})/${s} = n/${s}.`,
              `إذن n = ${ans}.`,
            ]
          : [
              `نكتب C(n,2) · (1/${s})² · ((${s - 1})/${s})^(n−2) = n · (1/${s}) · ((${s - 1})/${s})^(n−1).`,
              `بالاختصار نجد (n − 1)/(2·${s}) = (${s - 1})/${s}، أي n − 1 = 2(${s - 1}).`,
              `ومنه n = 2×${s} − 1 = ${ans}.`,
            ],
      stepsEn: [`Exact solution: n = ${ans}.`],
      hintsAr: [
        `افرض عدد أحجار النرد n واكتب احتمال كل حدث باستخدام التوزيع الثنائي الحد.`,
        `اختصر القوى المشتركة للعدد ((${s - 1})/${s}) من طرفَي المعادلة.`,
        `ستتحول المعادلة إلى معادلة خطية بسيطة في n.`,
      ],
      hintsEn: [
        `Write both probabilities using the binomial formula with p = 1/${s}.`,
        `Cancel the common power of (${s - 1})/${s}.`,
        `Solve the resulting linear equation for n.`,
      ],
    };
  },
  solve(p) {
    const s = p.s as number;
    return p.mode === "authentic" ? String(s - 1) : String(2 * s - 1);
  },
});

// Source: Kangaroo KSA 2024 Student Q25 & Q28
const KSA_L6_T5_08 = makeKangarooTemplate({
  templateId: "KSA-L6-T5-08",
  axis: "NUM",
  points: 5,
  build(rng) {
    const mode = rng.bool() ? "authentic" : "parallel";
    if (mode === "authentic") {
      // 2024 Q25: P(x + 1) = x^2 - b*x + m*P(k) -> find sum of coefficients P(1)
      const cfg = rng.pick([
        { b: 1, m: 2, k: 6 },  // 2024 Q25 exact: P(6) = (25-5)/(-1) = -20 -> P(1) = -40
        { b: 2, m: 2, k: 5 },  // P(5) = (16-8)/(-1) = -8 -> P(1) = -16
        { b: 1, m: 3, k: 5 },  // P(5) = (16-4)/(-2) = -6 -> P(1) = -18
        { b: 3, m: 2, k: 7 },  // P(7) = (36-18)/(-1) = -18 -> P(1) = -36
        { b: 2, m: 3, k: 7 },  // P(7) = (36-12)/(-2) = -12 -> P(1) = -36
        { b: 1, m: -1, k: 5 }, // P(5) = (16-4)/(2) = 6 -> P(1) = -6
      ]);
      const pk = ((cfg.k - 1) * (cfg.k - 1) - cfg.b * (cfg.k - 1)) / (1 - cfg.m);
      const ans = cfg.m * pk;
      const { options, correctOptionId } = buildFiveNumericOptions({
        rng,
        correct: ans,
        pedagogicalDistractors: [pk, -ans, ans + 6, ans - 6, 0],
        minAllowed: -80,
        maxAllowed: 80,
      });
      const mSign = cfg.m > 0 ? `+ ${cfg.m}·P(${cfg.k})` : `− P(${cfg.k})`;
      const bTerm = cfg.b === 1 ? "x" : `${cfg.b}x`;
      return {
        scenarioId: "authentic-poly-coeff-sum",
        promptAr: `كثيرة الحدود P(x) تحقق العلاقة P(x + 1) = x² − ${bTerm} ${mSign} لجميع قيم x الحقيقية. ما مجموع معاملات كثيرة الحدود P(x)؟`,
        promptEn: `A polynomial P(x) satisfies P(x + 1) = x² − ${bTerm} ${mSign} for every real x. What is the sum of the coefficients of P(x)?`,
        visual: {
          component: "MathCard",
          rendererVersion: "1.0.0",
          ariaLabelAr: `معادلة دالية لكثيرة الحدود P(x)`,
          preserveLtrCoordinates: true,
          data: {
            badgeAr: "مجموع معاملات كثيرة الحدود = P(1)",
            badgeEn: "Sum of Coefficients = P(1)",
            lines: [`P(x + 1) = x² − ${bTerm} ${mSign}`, `P(1) = ?`],
          },
        },
        options,
        correctOptionId,
        parameters: { mode, b: cfg.b, m: cfg.m, k: cfg.k },
        summaryAr: `بوضع x = ${cfg.k - 1} نجد P(${cfg.k}) = ${pk}، ثم بوضع x = 0 نحصل على مجموع المعاملات P(1) = ${cfg.m}·P(${cfg.k}) = ${ans}.`,
        summaryEn: `Setting x = ${cfg.k - 1} gives P(${cfg.k}) = ${pk}; setting x = 0 gives P(1) = ${ans}.`,
        stepsAr: [
          `نعوّض x = ${cfg.k - 1} في المعادلة: P(${cfg.k}) = ${(cfg.k - 1) ** 2} − ${cfg.b * (cfg.k - 1)} + ${cfg.m}P(${cfg.k}).`,
          `نحلّ لنجد P(${cfg.k}) = ${pk}.`,
          `مجموع معاملات أي كثيرة حدود يساوي P(1)، وبوضع x = 0 نجد P(1) = 0 − 0 + ${cfg.m}×(${pk}) = ${ans}.`,
        ],
        stepsEn: [`P(${cfg.k}) = ${pk} ⇒ P(1) = ${ans}.`],
        hintsAr: [
          `تذكّر أن P(${cfg.k}) عدد ثابت؛ أوجد قيمته بتعويض x = ${cfg.k - 1}.`,
          `ما قيمة x التي تُخرج لنا P(1) في الطرف الأيسر P(x + 1)؟`,
          `مجموع معاملات كثيرة الحدود P(x) يساوي دائماً P(1).`,
        ],
        hintsEn: [
          `Plug x = ${cfg.k - 1} to solve for the constant P(${cfg.k}).`,
          `Recall that the sum of coefficients of P(x) is P(1).`,
          `Plug x = 0 into P(x + 1).`,
        ],
      };
    }

    // Parallel (2024 Q28): f(a - x) = f(b + x) with exactly 2 (or 4) real roots -> sum of roots = (numRoots/2)*(a + b)
    const cfg = rng.pick([
      { a: 20, b: 22, roots: 2 }, // 2024 Q28 exact: 42
      { a: 15, b: 21, roots: 2 }, // 36
      { a: 12, b: 18, roots: 4 }, // 60
      { a: 10, b: 14, roots: 4 }, // 48
      { a: 17, b: 25, roots: 2 }, // 42
      { a: 13, b: 19, roots: 4 }, // 64
    ]);
    const ans = (cfg.roots / 2) * (cfg.a + cfg.b);
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [
        (cfg.a + cfg.b) / 2,
        cfg.a,
        cfg.b,
        cfg.b - cfg.a,
        ans + cfg.a,
      ],
      minAllowed: 5,
      maxAllowed: 120,
    });
    return {
      scenarioId: "parallel-symmetric-function-roots-sum",
      promptAr: `الدالة f : ℝ → ℝ تحقق العلاقة f(${cfg.a} − x) = f(${cfg.b} + x) لجميع قيم x الحقيقية. إذا كان لهذه الدالة ${cfg.roots === 2 ? "جذران حقيقيان مختلفان بالضبط" : "أربعة جذور حقيقية مختلفة بالضبط"}، فما مجموع هذه الجذور؟`,
      promptEn: `A function f: ℝ → ℝ satisfies f(${cfg.a} − x) = f(${cfg.b} + x) for all real x and has exactly ${cfg.roots} distinct real roots. What is the sum of these roots?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `معادلة تماثل دالة حول المحور x = ${(cfg.a + cfg.b) / 2}`,
        preserveLtrCoordinates: true,
        data: {
          badgeAr: "تماثل الدوال ومجموع الجذور",
          badgeEn: "Axis of Symmetry & Root Sum",
          lines: [`f(${cfg.a} − x) = f(${cfg.b} + x)`, `عدد الجذور = ${cfg.roots}`],
        },
      },
      options,
      correctOptionId,
      parameters: { mode, a: cfg.a, b: cfg.b, roots: cfg.roots },
      summaryAr: `كل جذر r يقابله جذر متماثل (${cfg.a + cfg.b} − r)، ولا يمكن أن يكون محور التماثل جذراً لأن عدد الجذور زوجي، فيكون مجموع الـ ${cfg.roots / 2} أزواج = ${ans}.`,
      summaryEn: `Roots pair as {r, ${cfg.a + cfg.b} − r} (none on the symmetry axis since the root count is even), summing to ${ans}.`,
      stepsAr: [
        `بوضع x = ${cfg.a} − r نجد f(r) = f(${cfg.a + cfg.b} − r)، أي إن كان r جذراً فإن (${cfg.a + cfg.b} − r) جذر أيضاً.`,
        `لأن عدد الجذور زوجي (${cfg.roots})، لا يمكن لمركز التماثل ${(cfg.a + cfg.b) / 2} أن يكون جذراً (وإلا لكان عدد الجذور فردياً).`,
        `إذن الجذور تتوزع في ${cfg.roots / 2} أزواج مجموع كل زوج ${cfg.a + cfg.b}، فالمجموع الكلي = ${ans}.`,
      ],
      stepsEn: [`${cfg.roots / 2} symmetric pairs × ${cfg.a + cfg.b} = ${ans}.`],
      hintsAr: [
        `إذا كان r جذراً (أي f(r) = 0)، فاختر x بحيث ${cfg.a} − x = r.`,
        `استنتج أن (${cfg.a + cfg.b} − r) يجب أن يكون جذراً أيضاً!`,
        `هل يمكن أن يكون r = ${cfg.a + cfg.b} − r ويبقى عدد الجذور زوجياً؟`,
      ],
      hintsEn: [
        `If f(r) = 0, substitute x = ${cfg.a} − r.`,
        `Deduce that ${cfg.a + cfg.b} − r is also a root.`,
        `Since there are an even number of roots, they pair up completely.`,
      ],
    };
  },
  solve(p) {
    if (p.mode === "authentic") {
      const b = p.b as number;
      const m = p.m as number;
      const k = p.k as number;
      const pk = ((k - 1) * (k - 1) - b * (k - 1)) / (1 - m);
      return String(m * pk);
    }
    return String(((p.roots as number) / 2) * ((p.a as number) + (p.b as number)));
  },
});

// Source: Kangaroo KSA 2024 Student Q27
const KSA_L6_T5_09 = makeKangarooTemplate({
  templateId: "KSA-L6-T5-09",
  axis: "LOG",
  points: 5,
  build(rng) {
    const mode = rng.bool() ? "authentic" : "parallel";
    const ops = rng.pick([
      { a: 17, b: 13, c: 12, d: 10, e: 14 }, // 2024 Q27 exact! B=30, C=42, F=36, G=24, H=14
      { a: 15, b: 11, c: 9, d: 12, e: 8 },   // B=26, C=35, F=29, G=20, H=8
      { a: 12, b: 18, c: 14, d: 9, e: 11 },  // B=30, C=44, F=34, G=20, H=11
      { a: 20, b: 10, c: 15, d: 13, e: 12 }, // B=30, C=45, F=40, G=25, H=12
      { a: 14, b: 16, c: 11, d: 8, e: 15 },  // B=30, C=41, F=34, G=23, H=15
      { a: 19, b: 12, c: 13, d: 11, e: 9 },  // B=31, C=44, F=33, G=20, H=9
    ]);
    const B = ops.a + ops.b;
    const C = ops.a + ops.b + ops.c;
    const F = ops.c + ops.d + ops.e;
    const G = ops.d + ops.e;
    const H = ops.e;

    if (mode === "authentic") {
      const ans = G;
      const { options, correctOptionId } = buildFiveNumericOptions({
        rng,
        correct: ans,
        pedagogicalDistractors: [ans + 6, ans - 6, F, B, ans + 12],
        minAllowed: 5,
        maxAllowed: 80,
      });
      return {
        scenarioId: "authentic-ink-strip-find-g",
        promptAr: `شريط من الورق مكوّن من 8 مربعات متجاورة (من اليسار لليمين)، في البداية كان كل مربع يحتوي على 0. في كل حركة نختار 4 مربعات متتالية ونضيف 1 لكل عدد فيها. بعد عدد من الحركات غطّى الحبر بعض المربعات، فظهرت الأعداد في المواقع: الثاني = ${B}، الثالث = ${C}، السادس = ${F}، الثامن = ${H}. ما العدد المكتوب في المربع السابع؟`,
        promptEn: `An 8-square strip starts with all 0s. Each move adds 1 to 4 consecutive squares. After several moves, the 2nd, 3rd, 6th, and 8th squares show ${B}, ${C}, ${F}, and ${H}. What number is in the 7th square?`,
        visual: {
          component: "NumberTiles",
          rendererVersion: "1.0.0",
          ariaLabelAr: `شريط من 8 مربعات يحوي ${B} و ${C} و ${F} وعلامة استفهام و ${H}`,
          preserveLtrCoordinates: true,
          data: {
            tiles: [
              { text: "■", tone: "slate" },
              { text: String(B), tone: "purple" },
              { text: String(C), tone: "purple" },
              { text: "■", tone: "slate" },
              { text: "■", tone: "slate" },
              { text: String(F), tone: "emerald" },
              { text: "?", tone: "rose" },
              { text: String(H), tone: "amber" },
            ],
            captionAr: "إضافة 1 لأربعة مربعات متتالية في كل خطوة",
            captionEn: "Add 1 to 4 consecutive squares per move",
          },
        },
        options,
        correctOptionId,
        parameters: { mode, B, C, F, H },
        summaryAr: `الفرق بين المربع الثالث والثاني يساوي عدد العمليات على النافذة الوسطى (3..6) أي c = ${C} − ${B} = ${C - B}، وهو نفسه الفرق بين السادس والسابع، إذن السابع = ${F} − ${C - B} = ${ans}.`,
        summaryEn: `c = C − B = ${C - B}, and F − G = c ⇒ G = ${F} − ${C - B} = ${ans}.`,
        stepsAr: [
          `نفرض عدد الحركات على النوافذ الخمس الممكنة هو a, b, c, d, e من اليسار لليمين.`,
          `المربع الثاني = a + b = ${B}، والثالث = a + b + c = ${C}، ومنه c = ${C} − ${B} = ${C - B}.`,
          `المربع السادس = c + d + e = ${F}، والمربع السابع = d + e = ${F} − c = ${ans}.`,
        ],
        stepsEn: [`G = F − (C − B) = ${ans}.`],
        hintsAr: [
          `توجد 5 نوافذ ممكنة فقط من 4 مربعات متتالية داخل شريط طوله 8.`,
          `ما الفرق بين محتوى المربع الثالث ومحتوى المربع الثاني؟`,
          `لاحظ أن الفرق نفسه يربط بين المربع السادس والمربع السابع!`,
        ],
        hintsEn: [
          `Let a, b, c, d, e be move counts on the 5 possible length-4 windows.`,
          `Find c from square 3 minus square 2.`,
          `Notice square 6 minus square 7 also equals c.`,
        ],
      };
    }

    // Parallel: given B, C, G, H -> find F = G + (C - B)
    const ans = F;
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [ans + 6, ans - 6, G, C, ans + 4],
      minAllowed: 10,
      maxAllowed: 90,
    });
    return {
      scenarioId: "parallel-ink-strip-find-f",
      promptAr: `شريط من 8 مربعات تبدأ كلها بالعدد 0، وفي كل خطوة نضيف 1 إلى أربعة مربعات متتالية. بعد عدة خطوات ظهرت الأعداد التالية: المربع الثاني = ${B}، الثالث = ${C}، السابع = ${G}، الثامن = ${H}. ما العدد المكتوب في المربع السادس؟`,
      promptEn: `On an 8-square strip starting at all 0s, each move adds 1 to 4 consecutive squares. Later, squares 2, 3, 7, and 8 read ${B}, ${C}, ${G}, and ${H}. What number is in square 6?`,
      visual: {
        component: "NumberTiles",
        rendererVersion: "1.0.0",
        ariaLabelAr: `شريط 8 مربعات والمطلوب المربع السادس`,
        preserveLtrCoordinates: true,
        data: {
          tiles: [
            { text: "■", tone: "slate" },
            { text: String(B), tone: "purple" },
            { text: String(C), tone: "purple" },
            { text: "■", tone: "slate" },
            { text: "■", tone: "slate" },
            { text: "?", tone: "rose" },
            { text: String(G), tone: "emerald" },
            { text: String(H), tone: "amber" },
          ],
          captionAr: "أوجد قيمة المربع السادس",
          captionEn: "Find the 6th square",
        },
      },
      options,
      correctOptionId,
      parameters: { mode, B, C, G, H },
      summaryAr: `النافذة الوسطى c = ${C} − ${B} = ${C - B}، والمربع السادس يساوي السابع + c = ${G} + ${C - B} = ${ans}.`,
      summaryEn: `c = C − B = ${C - B} ⇒ F = G + c = ${ans}.`,
      stepsAr: [
        `من المربعين الثاني والثالث نجد c = ${C} − ${B} = ${C - B}.`,
        `المربع السادس = c + d + e = c + (المربع السابع) = ${C - B} + ${G} = ${ans}.`,
      ],
      stepsEn: [`F = G + (C − B) = ${ans}.`],
      hintsAr: [
        `المربع الثالث يزيد على الثاني بمقدار c (عدد حركات النافذة الوسطى).`,
        `المربع السادس يزيد على السابع بالمقدار c نفسه!`,
        `احسب ${G} + (${C} − ${B}).`,
      ],
      hintsEn: [
        `Square 3 − Square 2 = c.`,
        `Square 6 − Square 7 = c as well.`,
        `Compute ${G} + (${C} − ${B}).`,
      ],
    };
  },
  solve(p) {
    const B = p.B as number;
    const C = p.C as number;
    if (p.mode === "authentic") {
      return String((p.F as number) - (C - B));
    }
    return String((p.G as number) + (C - B));
  },
});

// Source: Kangaroo KSA 2024 Student Q29
const KSA_L6_T5_10 = makeKangarooTemplate({
  templateId: "KSA-L6-T5-10",
  axis: "COM",
  points: 5,
  build(rng) {
    const mode = rng.bool() ? "authentic" : "parallel";
    if (mode === "authentic") {
      // N multiple of 4, triangles with a 45° angle: N*(N - N/4 - 2)
      const n = rng.pick([8, 12, 16, 20, 24]);
      const q = n / 4;
      const ans = n * (n - q - 2);
      const { options, correctOptionId } = buildFiveNumericOptions({
        rng,
        correct: ans,
        pedagogicalDistractors: [n * (n - q - 1), ans - n, ans + n, ans - 2 * n, n * (n - q)],
        minAllowed: 10,
        maxAllowed: 500,
      });
      return {
        scenarioId: "authentic-circle-45-triangles",
        promptAr: `لدينا ${n} نقطةً متباعدةً بشكلٍ متساوٍ على محيط دائرة. كم عدد المثلثات المختلفة التي تحتوي على زاوية قياسها 45° والتي يمكن تكوينها باختيار ثلاث من هذه النقاط؟`,
        promptEn: `There are ${n} equally spaced points on a circle. How many triangles containing a 45° angle can be formed by choosing three of these points?`,
        visual: {
          component: "CirclePass",
          rendererVersion: "1.0.0",
          ariaLabelAr: `نقاط متباعدة بانتظام على دائرة ووتر يقابل زاوية محيطية 45 درجة`,
          preserveLtrCoordinates: true,
          data: {
            count: Math.min(12, n),
            step: Math.min(12, n) / 4,
            startPlayer: 1,
            captionAr: `${n} نقطة على الدائرة — زاوية محيطية 45° (قوس 90°)`,
            captionEn: `${n} points — 45° inscribed angle (90° arc)`,
          },
        },
        options,
        correctOptionId,
        parameters: { mode, n },
        summaryAr: `كل زاوية 45° تقابل قوساً قياسه 90° (أي ${q} مسافات). عدد الأزواج (وتر، رأس) هو ${n}×${n - q - 1} = ${n * (n - q - 1)}، ونطرح ${n} مثلثاً متطابق الضلعين عُدّ كل منها مرتين، فالمجموع = ${ans}.`,
        summaryEn: `${n}·(${n - q - 1}) − ${n} = ${ans} distinct triangles.`,
        stepsAr: [
          `القوس المقابل لزاوية محيطية 45° قياسه 90°، أي يفصل بين طرفَي الوتر ${q} أقواس متتالية.`,
          `يوجد ${n} أوتار بطول ${q}، ولكل وتر ${n - q - 1} رؤوس على القوس الأكبر، فيعطي ذلك ${n * (n - q - 1)} عدّاً.`,
          `المثلثات القائمة المتطابقة الضلعين (45°-45°-90°) عددها ${n} وعُدّ كل منها مرتين، فنطرح ${n} لنحصل على ${ans}.`,
        ],
        stepsEn: [`${n}×${n - q - 1} − ${n} = ${ans}.`],
        hintsAr: [
          `الزاوية المحيطية 45° تقابل قوساً مركزياً قياسه 90° (ربع الدائرة).`,
          `كم وتراً على الدائرة يقابل ربع الدائرة، وكم نقطةً صالحةً للرأس الثالث؟`,
          `انتبه للمثلثات التي تحتوي على زاويتين قياس كل منهما 45° فقد عُدّت مرتين!`,
        ],
        hintsEn: [
          `A 45° inscribed angle subtends a 90° arc (${q} steps).`,
          `Count (chord, third vertex) pairs: ${n} × ${n - q - 1}.`,
          `Subtract the ${n} right isosceles triangles counted twice.`,
        ],
      };
    }

    // Parallel: N multiple of 3, triangles with a 60° angle: N*(N - N/3 - 1) - 2*(N/3)
    const n = rng.pick([6, 9, 12, 15, 18]);
    const q = n / 3;
    const ans = n * (n - q - 1) - 2 * q;
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [n * (n - q - 1), n * (n - q - 1) - q, ans - n, ans + q, ans + 2 * q],
      minAllowed: 6,
      maxAllowed: 300,
    });
    return {
      scenarioId: "parallel-circle-60-triangles",
      promptAr: `لدينا ${n} نقطةً متباعدةً بشكلٍ متساوٍ على محيط دائرة. كم عدد المثلثات المختلفة التي تحتوي على زاوية قياسها 60° والتي يمكن تكوينها باختيار ثلاث من هذه النقاط؟`,
      promptEn: `There are ${n} equally spaced points on a circle. How many distinct triangles containing a 60° angle can be formed by choosing three of these points?`,
      visual: {
        component: "CirclePass",
        rendererVersion: "1.0.0",
        ariaLabelAr: `${n} نقطة متباعدة بانتظام على دائرة لتكوين مثلثات بزاوية 60 درجة`,
        preserveLtrCoordinates: true,
        data: {
          count: Math.min(12, n),
          step: Math.max(2, Math.floor(Math.min(12, n) / 3)),
          startPlayer: 1,
          captionAr: `${n} نقطة على الدائرة — زاوية محيطية 60° (قوس 120°)`,
          captionEn: `${n} points — 60° inscribed angle (120° arc)`,
        },
      },
      options,
      correctOptionId,
      parameters: { mode, n },
      summaryAr: `الزاوية 60° تقابل قوساً 120° (${q} مسافات)، فلدينا ${n}×${n - q - 1} = ${n * (n - q - 1)} عدّاً، وكل مثلث متطابق الأضلاع (وعددها ${q}) عُدّ 3 مرات، فنطرح 2×${q} = ${2 * q} لنحصل على ${ans}.`,
      summaryEn: `${n}·(${n - q - 1}) − 2·(${q}) = ${ans}.`,
      stepsAr: [
        `القوس المقابل لزاوية 60° هو ثلث الدائرة (${q} مسافات).`,
        `عدد الأزواج (وتر، رأس مقابل) = ${n} × (${n} − ${q} − 1) = ${n * (n - q - 1)}.`,
        `المثلثات المتطابقة الأضلاع عددها ${q} وعُدّ كلّ منها 3 مرات بدلاً من مرة واحدة، إذن نطرح 2×${q} فيتبقى ${ans}.`,
      ],
      stepsEn: [`${n}×${n - q - 1} − 2×${q} = ${ans}.`],
      hintsAr: [
        `الزاوية المحيطية 60° تقابل قوساً قياسه 120° (ثلث الدائرة).`,
        `المثلث الذي يحوي أكثر من زاوية 60° هو مثلث متطابق الأضلاع (3 زوايا 60°).`,
        `اطرح ضعف عدد المثلثات المتطابقة الأضلاع لتصحيح التكرار.`,
      ],
      hintsEn: [
        `A 60° inscribed angle subtends a 120° arc (${q} steps).`,
        `Any triangle with two 60° angles is equilateral (three 60° angles!).`,
        `Subtract 2 × (${n}/3) for the equilateral triangles counted 3 times.`,
      ],
    };
  },
  solve(p) {
    const n = p.n as number;
    if (p.mode === "authentic") {
      const q = n / 4;
      return String(n * (n - q - 2));
    }
    const q = n / 3;
    return String(n * (n - q - 1) - 2 * q);
  },
});

// Source: Kangaroo KSA 2023 Student Q25
const KSA_L6_T5_11 = makeKangarooTemplate({
  templateId: "KSA-L6-T5-11",
  axis: "NUM",
  points: 5,
  build(rng) {
    const mode = rng.bool() ? "authentic" : "parallel";
    if (mode === "authentic") {
      // Monic degree 5 polynomial with integer roots: x^5 - S*x^4 + ... ± p = 0
      const cfg = rng.pick([
        { d: 5, p: 7, plusOnes: 4 },  // 2023 Q25 exact! S=11, C=-7 -> (x-1)^4
        { d: 5, p: 11, plusOnes: 3 }, // S=13, C=+11 -> (x-1)^3
        { d: 5, p: 13, plusOnes: 2 }, // S=13, C=-13 -> (x-1)^2
        { d: 5, p: 5, plusOnes: 4 },  // S=9, C=-5 -> (x-1)^4
        { d: 5, p: 17, plusOnes: 3 }, // S=19, C=+17 -> (x-1)^3
        { d: 5, p: 7, plusOnes: 2 },  // S=7, C=-7 -> (x-1)^2
      ]);
      const minusOnes = cfg.d - 1 - cfg.plusOnes;
      const S = cfg.p + cfg.plusOnes - minusOnes;
      const constTerm = (cfg.d % 2 === 0 ? 1 : -1) * cfg.p * (minusOnes % 2 === 0 ? 1 : -1);
      const ans = solvePrimeConstantPoly(cfg.d, S, constTerm, 1);
      const constStr = constTerm > 0 ? `+ ${constTerm}` : `− ${Math.abs(constTerm)}`;
      const { options, correctOptionId } = buildFiveChoiceOptions({
        rng,
        correct: { canonicalValue: String(ans), labelAr: `(x − 1)${sup(ans)}`, labelEn: `(x − 1)${sup(ans)}` },
        distractors: [1, 2, 3, 4, 5]
          .filter((e) => e !== ans)
          .map((e) => ({ canonicalValue: String(e), labelAr: `(x − 1)${sup(e)}`, labelEn: `(x − 1)${sup(e)}` })),
      });
      return {
        scenarioId: "authentic-inkblot-poly-x-minus-1",
        promptAr: `كثيرة حدود من الدرجة الخامسة هي: x⁵ − ${S}x⁴ + (بقعة حبر) ${constStr}، وجميع جذورها الخمسة أعداد صحيحة. ما أكبر قوة للمقدار (x − 1) تقسم كثيرة الحدود هذه؟`,
        promptEn: `A 5th-degree polynomial x⁵ − ${S}x⁴ + [inkblot] ${constStr} has all five roots integers. What is the highest power of (x − 1) that divides this polynomial?`,
        visual: {
          component: "MathCard",
          rendererVersion: "1.0.0",
          ariaLabelAr: `كثيرة حدود من الدرجة الخامسة جزء منها مغطى ببقعة حبر`,
          preserveLtrCoordinates: true,
          data: {
            badgeAr: "علاقات فييت للجذور الصحيحة",
            badgeEn: "Vieta's Formulas & Integer Roots",
            lines: [`x⁵ − ${S}x⁴ + ●●● ${constStr}`, `مجموع الجذور = ${S} | الجداء = ${-constTerm}`],
          },
        },
        options,
        correctOptionId,
        parameters: { mode, d: cfg.d, S, constTerm, targetRoot: 1 },
        summaryAr: `لأن حاصل ضرب الجذور الصحيحة الخمسة يساوي ${-constTerm} (و ${cfg.p} أولي)، فالجذور هي ${cfg.p} مع ${ans} آحاد موجبة و ${minusOnes} آحاد سالبة لتحقيق المجموع ${S}، إذن أكبر قوة هي (x − 1)${sup(ans)}.`,
        summaryEn: `By Vieta, the roots are ${cfg.p} with ${ans} copies of +1 and ${minusOnes} copies of −1 → (x − 1)${sup(ans)}.`,
        stepsAr: [
          `بعلاقات فييت: مجموع الجذور الخمسة = ${S}، وحاصل ضربها = ${-constTerm}.`,
          `بما أن ${cfg.p} أولي فالجذور لا بد أن تكون أحد ±${cfg.p} وأربعة أعداد من {1, −1}.`,
          `لتحقيق المجموع ${S} والجداء ${-constTerm} معاً نجد بالضبط ${ans} جذوراً تساوي +1، إذن (x − 1)${sup(ans)}.`,
        ],
        stepsEn: [`Unique root multiset has multiplicity ${ans} for root 1 → (x − 1)${sup(ans)}.`],
        hintsAr: [
          `تذكّر علاقات فييت: مجموع الجذور = ${S} وحاصل ضربها = ${-constTerm}.`,
          `لأن ${cfg.p} عدد أولي، ما القيم الممكنة للجذور الخمسة الصحيحة؟`,
          `احسب عدد الآحاد الموجبة (+1) والسالبة (−1) التي تحقق المجموع ${S}.`,
        ],
        hintsEn: [
          `Use Vieta: sum of roots = ${S}, product = ${-constTerm}.`,
          `Since ${cfg.p} is prime, the roots must be one ±${cfg.p} and four ±1s.`,
          `Match the sum ${S} to find how many roots equal +1.`,
        ],
      };
    }

    // Parallel: highest power of (x + 1) when sum of roots is negative!
    const cfg = rng.pick([
      { d: 5, p: 7, minusOnes: 4 },  // S = -11
      { d: 5, p: 11, minusOnes: 3 }, // S = -13
      { d: 5, p: 13, minusOnes: 2 }, // S = -13
      { d: 5, p: 5, minusOnes: 3 },  // S = -7
      { d: 5, p: 17, minusOnes: 4 }, // S = -21
    ]);
    const plusOnes = cfg.d - 1 - cfg.minusOnes;
    const S = -cfg.p - cfg.minusOnes + plusOnes; // negative!
    const constTerm = (cfg.d % 2 === 0 ? 1 : -1) * (-cfg.p) * (cfg.minusOnes % 2 === 0 ? 1 : -1);
    const ans = solvePrimeConstantPoly(cfg.d, S, constTerm, -1);
    const constStr = constTerm > 0 ? `+ ${constTerm}` : `− ${Math.abs(constTerm)}`;
    const { options, correctOptionId } = buildFiveChoiceOptions({
      rng,
      correct: { canonicalValue: String(ans), labelAr: `(x + 1)${sup(ans)}`, labelEn: `(x + 1)${sup(ans)}` },
      distractors: [1, 2, 3, 4, 5]
        .filter((e) => e !== ans)
        .map((e) => ({ canonicalValue: String(e), labelAr: `(x + 1)${sup(e)}`, labelEn: `(x + 1)${sup(e)}` })),
    });
    return {
      scenarioId: "parallel-inkblot-poly-x-plus-1",
      promptAr: `كثيرة حدود من الدرجة الخامسة هي: x⁵ + ${Math.abs(S)}x⁴ + (بقعة حبر) ${constStr}، وجميع جذورها الخمسة أعداد صحيحة. ما أكبر قوة للمقدار (x + 1) تقسم كثيرة الحدود هذه؟`,
      promptEn: `A 5th-degree polynomial x⁵ + ${Math.abs(S)}x⁴ + [inkblot] ${constStr} has all five roots integers. What is the highest power of (x + 1) that divides it?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `كثيرة حدود من الدرجة الخامسة لإيجاد أعلى قوة للعامل (x + 1)`,
        preserveLtrCoordinates: true,
        data: {
          badgeAr: "علاقات فييت وتعدد الجذر (−1)",
          badgeEn: "Vieta's Formulas & Multiplicity of −1",
          lines: [`x⁵ + ${Math.abs(S)}x⁴ + ●●● ${constStr}`, `مجموع الجذور = ${S}`],
        },
      },
      options,
      correctOptionId,
      parameters: { mode, d: cfg.d, S, constTerm, targetRoot: -1 },
      summaryAr: `مجموع الجذور = ${S} وجداؤها = ${-constTerm}، فالجذور هي −${cfg.p} و ${ans} جذوراً تساوي −1 و ${plusOnes} تساوي +1، إذن أكبر قوة هي (x + 1)${sup(ans)}.`,
      summaryEn: `Roots are −${cfg.p}, ${ans} copies of −1, and ${plusOnes} copies of +1 → (x + 1)${sup(ans)}.`,
      stepsAr: [
        `مجموع الجذور = ${S} (سالب) وجداؤها = ${-constTerm}.`,
        `إذن الجذر الأولي هو −${cfg.p}، ولتحقيق المجموع ${S} يجب وجود ${ans} جذور تساوي −1.`,
        `إذن أكبر قوة تقسم كثيرة الحدود هي (x + 1)${sup(ans)}.`,
      ],
      stepsEn: [`Multiplicity of −1 is ${ans} → (x + 1)${sup(ans)}.`],
      hintsAr: [
        `مجموع الجذور يساوي سالب معامل x⁴، أي ${S}.`,
        `حلّل الحد الثابت (عدد أولي) لتعرف الجذر الأكبر بالقيمة المطلقة.`,
        `ابحث عن عدد الجذور المساوية لـ (−1) التي تجعل المجموع ${S}.`,
      ],
      hintsEn: [
        `Sum of roots is ${S}.`,
        `Since ${cfg.p} is prime, one root must be −${cfg.p}.`,
        `Count how many −1 roots are needed to reach sum ${S}.`,
      ],
    };
  },
  solve(p) {
    return String(
      solvePrimeConstantPoly(
        p.d as number,
        p.S as number,
        p.constTerm as number,
        p.targetRoot as 1 | -1
      )
    );
  },
});

// Source: Kangaroo KSA 2022 Student Q30
const KSA_L6_T5_12 = makeKangarooTemplate({
  templateId: "KSA-L6-T5-12",
  axis: "NUM",
  points: 5,
  build(rng) {
    const mode = rng.bool() ? "authentic" : "parallel";
    const cfg = rng.pick([
      { a: 11, b: 14, e: 17 }, // 2022 Q30 exact! K=171=9*19 -> minSeats=660, configs=6
      { a: 8, b: 10, e: 16 },  // K=96 -> minSeats, configs=12
      { a: 6, b: 9, e: 18 },   // K=72 -> configs=12
      { a: 7, b: 12, e: 16 },  // K=100 -> configs=9
      { a: 9, b: 11, e: 21 },  // K=120 -> configs=16
      { a: 10, b: 12, e: 24 }, // K=144 -> configs=15
    ]);
    const K = cfg.a * cfg.b + cfg.e;
    if (mode === "authentic") {
      const ans = solveStadiumSeats(cfg.a, cfg.b, cfg.e, "minSeats");
      const { options, correctOptionId } = buildFiveNumericOptions({
        rng,
        correct: ans,
        pedagogicalDistractors: [ans + 30, ans - 20, ans + 60, ans + 15, ans - 40],
        minAllowed: 100,
        maxAllowed: 2000,
      });
      return {
        scenarioId: "authentic-stadium-min-seats",
        promptAr: `في ملعب كرة قدم يحتوي على شبكة مستطيلة من المقاعد، يجلس ${cfg.a} مشجعاً للفريق الأول في كل صف، و${cfg.b} مشجعاً للفريق الثاني في كل عمود، وتبقى بالضبط ${cfg.e} مقعداً فارغاً. ما أصغر عدد ممكن من المقاعد في هذا الملعب؟`,
        promptEn: `A stadium has a rectangular array of seats. There are ${cfg.a} Team-A fans in every row, ${cfg.b} Team-B fans in every column, and exactly ${cfg.e} empty seats. What is the smallest possible number of seats in the stadium?`,
        visual: {
          component: "MathCard",
          rendererVersion: "1.0.0",
          ariaLabelAr: `معادلة ديوفانتية لعدد مقاعد الملعب المستطيل`,
          preserveLtrCoordinates: true,
          data: {
            badgeAr: "التحليل الديوفانتي (Simon's Favorite Factoring)",
            badgeEn: "Diophantine Factoring",
            lines: [`xy = ${cfg.a}x + ${cfg.b}y + ${cfg.e}`, `(x − ${cfg.b})(y − ${cfg.a}) = ${K}`],
          },
        },
        options,
        correctOptionId,
        parameters: { mode, a: cfg.a, b: cfg.b, e: cfg.e },
        summaryAr: `بتحليل المعادلة (x − ${cfg.b})(y − ${cfg.a}) = ${K} واختبار أزواج قواسم ${K}، نجد أن أصغر قيمة لحاصل الضرب xy هي ${ans}.`,
        summaryEn: `Factoring (x − ${cfg.b})(y − ${cfg.a}) = ${K} and minimizing xy over all divisor pairs gives ${ans}.`,
        stepsAr: [
          `نفرض عدد الصفوف x وعدد الأعمدة y، فيكون xy = ${cfg.a}x + ${cfg.b}y + ${cfg.e}.`,
          `بإضافة ${cfg.a * cfg.b} للطرفين نحصل على (x − ${cfg.b})(y − ${cfg.a}) = ${K}.`,
          `بفحص جميع أزواج قواسم ${K} نحصل على أصغر قيمة لـ xy وهي ${ans}.`,
        ],
        stepsEn: [`Min xy over (x − ${cfg.b})(y − ${cfg.a}) = ${K} is ${ans}.`],
        hintsAr: [
          `اكتب المعادلة: عدد المقاعد الكلي xy = ${cfg.a}x + ${cfg.b}y + ${cfg.e}.`,
          `أضف ${cfg.a * cfg.b} إلى الطرفين لتحلّل الطرف الأيسر إلى (x − ${cfg.b})(y − ${cfg.a}).`,
          `ابحث بين أزواج قواسم ${K} الأقرب لتقليل xy.`,
        ],
        hintsEn: [
          `Set xy = ${cfg.a}x + ${cfg.b}y + ${cfg.e}.`,
          `Rewrite as (x − ${cfg.b})(y − ${cfg.a}) = ${K}.`,
          `Test the most balanced divisor pairs of ${K}.`,
        ],
      };
    }

    // Parallel: count how many ordered pairs (rows, cols) satisfy the stadium equation = τ(a*b + e)
    const ans = solveStadiumSeats(cfg.a, cfg.b, cfg.e, "configCount");
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [Math.ceil(ans / 2), ans - 1, ans + 1, ans + 2, ans - 2],
      minAllowed: 2,
      maxAllowed: 30,
    });
    return {
      scenarioId: "parallel-stadium-config-count",
      promptAr: `في ملعب ذي مدرجات مستطيلة الشكل (x صفاً و y عموداً)، يجلس ${cfg.a} مشجعاً للفريق الأول في كل صف، و${cfg.b} مشجعاً للفريق الثاني في كل عمود، وتبقى ${cfg.e} مقعداً فارغاً. كم زوجاً مرتباً مختلفاً (x, y) يحقق هذه الشروط؟`,
      promptEn: `In a rectangular stadium of x rows and y columns, there are ${cfg.a} Team-A fans per row, ${cfg.b} Team-B fans per column, and ${cfg.e} empty seats. How many ordered pairs (x, y) satisfy these conditions?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `حساب عدد الأزواج الصحيحة (x, y) للمعادلة الديوفانتية`,
        preserveLtrCoordinates: true,
        data: {
          badgeAr: "عدد حلول المعادلة الديوفانتية",
          badgeEn: "Count of Diophantine Solutions",
          lines: [`(x − ${cfg.b})(y − ${cfg.a}) = ${K}`, `عدد الأزواج (x, y) = ?`],
        },
      },
      options,
      correctOptionId,
      parameters: { mode, a: cfg.a, b: cfg.b, e: cfg.e },
      summaryAr: `كل قاسم موجب d للعدد ${K} يعطي حلاً فريداً x = ${cfg.b} + d و y = ${cfg.a} + ${K}/d، فعدد الحلول يساوي عدد قواسم ${K} وهو ${ans}.`,
      summaryEn: `Each positive divisor of ${K} gives a unique valid pair (x, y), so the count is τ(${K}) = ${ans}.`,
      stepsAr: [
        `المعادلة تكافئ (x − ${cfg.b})(y − ${cfg.a}) = ${K} مع x > ${cfg.b} و y > ${cfg.a}.`,
        `إذن كل قاسم موجب للعدد ${K} يقابله زوج مرتب صحيح ومقبول (x, y).`,
        `بإحصاء القواسم الموجبة للعدد ${K} نجد عددها = ${ans}.`,
      ],
      stepsEn: [`τ(${K}) = ${ans} ordered pairs.`],
      hintsAr: [
        `حوّل xy = ${cfg.a}x + ${cfg.b}y + ${cfg.e} إلى حاصل ضرب قوسين يساوي ${K}.`,
        `كل قاسم موجب للعدد ${K} يحدد قيمة (x − ${cfg.b}) وقيمة (y − ${cfg.a}).`,
        `حلّل ${K} إلى عوامله الأولية واحسب عدد قواسمه.`,
      ],
      hintsEn: [
        `Factor as (x − ${cfg.b})(y − ${cfg.a}) = ${K}.`,
        `Valid solutions correspond 1-to-1 with positive divisors of ${K}.`,
        `Prime factorize ${K} to compute τ(${K}).`,
      ],
    };
  },
  solve(p) {
    return String(
      solveStadiumSeats(
        p.a as number,
        p.b as number,
        p.e as number,
        p.mode === "authentic" ? "minSeats" : "configCount"
      )
    );
  },
});

// Source: Kangaroo KSA 2022 Student Q27
const KSA_L6_T5_13 = makeKangarooTemplate({
  templateId: "KSA-L6-T5-13",
  axis: "NUM",
  points: 5,
  build(rng) {
    const mode = rng.bool() ? "authentic" : "parallel";
    const cfg = rng.pick([
      { a: 1, b: 3, N: 20 }, // 2022 Q27 exact structure!
      { a: 1, b: 4, N: 15 },
      { a: 2, b: 5, N: 12 },
      { a: 1, b: 5, N: 25 },
      { a: 2, b: 4, N: 30 },
      { a: 3, b: 6, N: 18 },
    ]);
    if (mode === "authentic") {
      // Symbolic version (exact 2022 Q27): between √(a²N² + N + 1) and √(b²N² + N + 1) -> (b - a)N
      const diff = cfg.b - cfg.a;
      const ansStr = `${diff}N`;
      const aSq = cfg.a === 1 ? "" : String(cfg.a * cfg.a);
      const bSq = String(cfg.b * cfg.b);
      const { options, correctOptionId } = buildFiveChoiceOptions({
        rng,
        correct: { canonicalValue: ansStr, labelAr: ansStr, labelEn: ansStr },
        distractors: [
          { canonicalValue: `${diff}N-1`, labelAr: `${diff}N − 1`, labelEn: `${diff}N − 1` },
          { canonicalValue: `${diff}N+1`, labelAr: `${diff}N + 1`, labelEn: `${diff}N + 1` },
          { canonicalValue: `${cfg.b}N`, labelAr: `${cfg.b}N`, labelEn: `${cfg.b}N` },
          { canonicalValue: `${diff + 1}N`, labelAr: `${diff + 1}N`, labelEn: `${diff + 1}N` },
          { canonicalValue: `N+1`, labelAr: `N + 1`, labelEn: `N + 1` },
        ],
      });
      return {
        scenarioId: "authentic-integers-between-radicals-symbolic",
        promptAr: `ليكن N عدداً صحيحاً موجباً. كم عدد الأعداد الصحيحة المحصورة بين العددين √(${aSq}N² + N + 1) و √(${bSq}N² + N + 1)؟`,
        promptEn: `Let N be a positive integer. How many integers lie between √(${aSq}N² + N + 1) and √(${bSq}N² + N + 1)?`,
        visual: {
          component: "MathCard",
          rendererVersion: "1.0.0",
          ariaLabelAr: `حصر جذرين تربيعيين بدلالة N`,
          preserveLtrCoordinates: true,
          data: {
            badgeAr: "حصر الجذور الجبرية",
            badgeEn: "Bounding Algebraic Radicals",
            lines: [`√(${aSq}N² + N + 1)  <  k  <  √(${bSq}N² + N + 1)`],
          },
        },
        options,
        correctOptionId,
        parameters: { mode, a: cfg.a, b: cfg.b },
        summaryAr: `بما أن ${cfg.a}N < √(${aSq}N² + N + 1) < ${cfg.a}N + 1 و ${cfg.b}N < √(${bSq}N² + N + 1) < ${cfg.b}N + 1، فالأعداد الصحيحة هي من (${cfg.a}N + 1) إلى ${cfg.b}N، وعددها ${ansStr}.`,
        summaryEn: `The integers run from ${cfg.a}N + 1 to ${cfg.b}N inclusive, giving ${ansStr}.`,
        stepsAr: [
          `نحصر الأول: (${cfg.a}N)² < ${aSq}N² + N + 1 < (${cfg.a}N + 1)²، إذن أصغر عدد صحيح أكبر منه هو ${cfg.a}N + 1.`,
          `نحصر الثاني: (${cfg.b}N)² < ${bSq}N² + N + 1 < (${cfg.b}N + 1)²، إذن أكبر عدد صحيح أصغر منه هو ${cfg.b}N.`,
          `عدد الأعداد الصحيحة = ${cfg.b}N − (${cfg.a}N + 1) + 1 = ${ansStr}.`,
        ],
        stepsEn: [`${cfg.b}N − (${cfg.a}N + 1) + 1 = ${ansStr}.`],
        hintsAr: [
          `قارن (${aSq}N² + N + 1) بالمربعين الكاملين (${cfg.a}N)² و (${cfg.a}N + 1)².`,
          `افعل الشيء نفسه مع الجذر الثاني بين (${cfg.b}N)² و (${cfg.b}N + 1)².`,
          `عدّ الأعداد الصحيحة من (${cfg.a}N + 1) إلى ${cfg.b}N شاملةً الطرفين.`,
        ],
        hintsEn: [
          `Sandwich ${aSq}N² + N + 1 between (${cfg.a}N)² and (${cfg.a}N + 1)².`,
          `Do the same for the upper radical.`,
          `Count integers from ${cfg.a}N + 1 to ${cfg.b}N.`,
        ],
      };
    }

    // Parallel: concrete N and slightly shifted lower radical √(a²N² - N) < aN -> includes aN! Count = (b - a)N + 1
    const ans = (cfg.b - cfg.a) * cfg.N + 1;
    const aSq = cfg.a === 1 ? "" : String(cfg.a * cfg.a);
    const bSq = String(cfg.b * cfg.b);
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [ans - 1, ans - 2, ans + 1, ans + 2, cfg.b * cfg.N],
      minAllowed: 10,
      maxAllowed: 250,
    });
    return {
      scenarioId: "parallel-integers-between-shifted-radicals",
      promptAr: `إذا كان N = ${cfg.N}، فكم عدد الأعداد الصحيحة المحصورة بين √(${aSq}N² − N) و √(${bSq}N² + N + 1)؟`,
      promptEn: `For N = ${cfg.N}, how many integers lie strictly between √(${aSq}N² − N) and √(${bSq}N² + N + 1)?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `حصر الجذور عند N = ${cfg.N}`,
        preserveLtrCoordinates: true,
        data: {
          badgeAr: "الأعداد الصحيحة المحصورة بدقة",
          badgeEn: "Exact Integer Count Between Radicals",
          lines: [`N = ${cfg.N}`, `√(${aSq}N² − N)  <  k  <  √(${bSq}N² + N + 1)`],
        },
      },
      options,
      correctOptionId,
      parameters: { mode, a: cfg.a, b: cfg.b, N: cfg.N },
      summaryAr: `لأن ${cfg.a}N − 1 < √(${aSq}N² − N) < ${cfg.a}N و ${cfg.b}N < √(${bSq}N² + N + 1) < ${cfg.b}N + 1، فالأعداد الصحيحة من ${cfg.a * cfg.N} إلى ${cfg.b * cfg.N} وعددها ${ans}.`,
      summaryEn: `Integers run from ${cfg.a * cfg.N} to ${cfg.b * cfg.N} inclusive, giving ${ans}.`,
      stepsAr: [
        `الأول محصور بين (${cfg.a}N − 1) = ${cfg.a * cfg.N - 1} و ${cfg.a}N = ${cfg.a * cfg.N}، إذن أول عدد صحيح أكبر منه هو ${cfg.a * cfg.N}.`,
        `الثاني محصور بين ${cfg.b * cfg.N} و ${cfg.b * cfg.N + 1}، إذن آخر عدد صحيح أصغر منه هو ${cfg.b * cfg.N}.`,
        `العدد الكلي = ${cfg.b * cfg.N} − ${cfg.a * cfg.N} + 1 = ${ans}.`,
      ],
      stepsEn: [`${cfg.b * cfg.N} − ${cfg.a * cfg.N} + 1 = ${ans}.`],
      hintsAr: [
        `لاحظ إشارة الطرح في الجذر الأول: ${aSq}N² − N أصغر بقليل من (${cfg.a}N)².`,
        `إذن العدد ${cfg.a * cfg.N} داخل ضمن الفترة!`,
        `عدّ الأعداد من ${cfg.a * cfg.N} إلى ${cfg.b * cfg.N} شاملةً الطرفين.`,
      ],
      hintsEn: [
        `Notice the minus sign: ${aSq}N² − N is slightly less than (${cfg.a}N)².`,
        `So ${cfg.a * cfg.N} is included in the interval.`,
        `Count from ${cfg.a * cfg.N} to ${cfg.b * cfg.N} inclusive.`,
      ],
    };
  },
  solve(p) {
    const a = p.a as number;
    const b = p.b as number;
    if (p.mode === "authentic") {
      return `${b - a}N`;
    }
    const N = p.N as number;
    const lo = Math.floor(Math.sqrt(a * a * N * N - N)) + 1;
    const hi = Math.floor(Math.sqrt(b * b * N * N + N + 1));
    return String(hi - lo + 1);
  },
});

// Source: Kangaroo KSA 2021 Student Q23
const KSA_L6_T5_14 = makeKangarooTemplate({
  templateId: "KSA-L6-T5-14",
  axis: "NUM",
  points: 5,
  build(rng) {
    const mode = rng.bool() ? "authentic" : "parallel";
    const c = rng.pick([2, 3, 4, 5]);
    const N = rng.pick([100, 250, 500, 1000, 2020, 2025]);

    if (mode === "authentic") {
      const ans = c * N;
      const { options, correctOptionId } = buildFiveNumericOptions({
        rng,
        correct: ans,
        pedagogicalDistractors: [N, c, c * (N + 1), c * (N - 1), ans + N],
        minAllowed: 2,
        maxAllowed: 15000,
      });
      return {
        scenarioId: "authentic-cauchy-exp-ratio-sum",
        promptAr: `الدالة f(x) تحقق العلاقة f(x + y) = f(x) · f(y) لجميع x, y، و f(1) = ${c}. ما قيمة المجموع:\nf(2)/f(1) + f(3)/f(2) + ... + f(${N + 1})/f(${N})؟`,
        promptEn: `A function f satisfies f(x + y) = f(x) · f(y) and f(1) = ${c}. What is the value of f(2)/f(1) + f(3)/f(2) + ... + f(${N + 1})/f(${N})?`,
        visual: {
          component: "MathCard",
          rendererVersion: "1.0.0",
          ariaLabelAr: `معادلة كوشي الأسية ومجموع ${N} نسب متتالية`,
          preserveLtrCoordinates: true,
          data: {
            badgeAr: "المعادلة الدالية الأسية",
            badgeEn: "Cauchy Exponential Equation",
            lines: [`f(x + y) = f(x)·f(y),  f(1) = ${c}`, `Σ f(k+1)/f(k)  (k = 1..${N})`],
          },
        },
        options,
        correctOptionId,
        parameters: { mode, c, N },
        summaryAr: `لكل k لدينا f(k+1)/f(k) = f(k)·f(1)/f(k) = f(1) = ${c}، وبجمع ${N} حدود متساوية يكون الناتج ${c} × ${N} = ${ans}.`,
        summaryEn: `Each ratio simplifies to f(1) = ${c}; summing ${N} terms gives ${c}·${N} = ${ans}.`,
        stepsAr: [
          `نستبدل f(k + 1) بـ f(k) · f(1) باستخدام المعادلة الدالية.`,
          `يختصر f(k) من البسط والمقام ليبقى كل حد مساوياً لـ f(1) = ${c}.`,
          `عدد الحدود هو ${N}، إذن المجموع = ${N} × ${c} = ${ans}.`,
        ],
        stepsEn: [`${N} terms each equal to ${c} → ${ans}.`],
        hintsAr: [
          `طبّق القاعدة f(k + 1) = f(k) · f(1) على كل كسر.`,
          `اختصر f(k) من البسط والمقام.`,
          `كم عدد الحدود في المجموع من k = 1 إلى ${N}؟`,
        ],
        hintsEn: [
          `Rewrite f(k + 1) = f(k)·f(1).`,
          `Every single fraction reduces to f(1) = ${c}.`,
          `Multiply ${c} by the number of terms (${N}).`,
        ],
      };
    }

    // Parallel: step-2 ratios f(3)/f(1) + f(4)/f(2) + ... + f(N+2)/f(N) = c^2 * N
    const ans = c * c * N;
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [c * N, 2 * c * N, c * c * (N + 1), c * c * (N - 1), N],
      minAllowed: 10,
      maxAllowed: 60000,
    });
    return {
      scenarioId: "parallel-cauchy-exp-step2-sum",
      promptAr: `الدالة f(x) تحقق العلاقة f(x + y) = f(x) · f(y) لجميع x, y، و f(1) = ${c}. ما قيمة المجموع:\nf(3)/f(1) + f(4)/f(2) + ... + f(${N + 2})/f(${N})؟`,
      promptEn: `A function f satisfies f(x + y) = f(x) · f(y) and f(1) = ${c}. What is the value of f(3)/f(1) + f(4)/f(2) + ... + f(${N + 2})/f(${N})?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `مجموع ${N} نسب بفرق خطوتين في المعادلة الدالية الأسية`,
        preserveLtrCoordinates: true,
        data: {
          badgeAr: "النسبة ذات الخطوتين في المعادلة الدالية",
          badgeEn: "Step-2 Ratio Sum",
          lines: [`f(x + y) = f(x)·f(y),  f(1) = ${c}`, `Σ f(k+2)/f(k)  (k = 1..${N})`],
        },
      },
      options,
      correctOptionId,
      parameters: { mode, c, N },
      summaryAr: `كل كسر يساوي f(k+2)/f(k) = f(2) = (f(1))² = ${c * c}، وبجمع ${N} حدود يكون المجموع ${c * c} × ${N} = ${ans}.`,
      summaryEn: `Each term equals f(2) = f(1)² = ${c * c}; summing ${N} terms gives ${ans}.`,
      stepsAr: [
        `نجد أولاً f(2) = f(1 + 1) = f(1)·f(1) = ${c}² = ${c * c}.`,
        `لكل k يكون f(k + 2)/f(k) = f(k)·f(2)/f(k) = ${c * c}.`,
        `المجموع الكلي = ${N} × ${c * c} = ${ans}.`,
      ],
      stepsEn: [`f(2) = ${c * c} ⇒ sum = ${N} × ${c * c} = ${ans}.`],
      hintsAr: [
        `احسب أولاً قيمة f(2) من f(1 + 1) = f(1)·f(1).`,
        `بسّط كل كسر f(k + 2) / f(k) إلى f(2).`,
        `اضرب f(2) في عدد الحدود ${N}.`,
      ],
      hintsEn: [
        `Compute f(2) = f(1)² = ${c * c}.`,
        `Every term simplifies to f(2).`,
        `Multiply by ${N}.`,
      ],
    };
  },
  solve(p) {
    const c = p.c as number;
    const N = p.N as number;
    return p.mode === "authentic" ? String(c * N) : String(c * c * N);
  },
});

// Source: Kangaroo KSA 2020 Student Q26 & Q28
const KSA_L6_T5_15 = makeKangarooTemplate({
  templateId: "KSA-L6-T5-15",
  axis: "NUM",
  points: 5,
  build(rng) {
    const mode = rng.bool() ? "authentic" : "parallel";
    if (mode === "authentic") {
      // 2020 Q26: Taher has N marbles, can take out a or return b -> min remaining = N % gcd(a, b)
      const cfg = rng.pick([
        { N: 71, a: 30, b: 18 }, // 2020 Q26 exact! gcd=6, rem=5
        { N: 85, a: 36, b: 24 }, // gcd=12, rem=1
        { N: 94, a: 45, b: 27 }, // gcd=9, rem=4
        { N: 79, a: 40, b: 24 }, // gcd=8, rem=7
        { N: 67, a: 28, b: 20 }, // gcd=4, rem=3
        { N: 89, a: 42, b: 28 }, // gcd=14, rem=5
      ]);
      const g = gcd(cfg.a, cfg.b);
      const ans = cfg.N % g;
      const { options, correctOptionId } = buildFiveNumericOptions({
        rng,
        correct: ans,
        pedagogicalDistractors: [g, ans + 2, ans - 2, ans + 4, (cfg.N % (cfg.a - cfg.b)) || 1],
        minAllowed: 1,
        maxAllowed: Math.max(15, g + 4),
      });
      return {
        scenarioId: "authentic-marbles-gcd-invariant",
        promptAr: `يحتفظ طاهر بـ ${arCount(cfg.N, AR_NOUNS.piece, "acc")} من الأحجار الكريمة في صندوق أثري. في كل مرة يُسمح له بأن يأخذ ${arCount(cfg.a, AR_NOUNS.piece, "acc")} بالضبط من الصندوق أو أن يعيد ${arCount(cfg.b, AR_NOUNS.piece, "acc")} بالضبط إليه. إذا سُمح لطاهر بتكرار هذه العمليات كما يشاء، فما أقل عدد من القطع يمكن أن يبقى في الصندوق؟`,
        promptEn: `Taher has ${cfg.N} marbles in a box. In each move he may take out exactly ${cfg.a} marbles or return exactly ${cfg.b} marbles. Repeating these moves as many times as he wishes, what is the smallest number of marbles that can remain in the box?`,
        visual: {
          component: "MathCard",
          rendererVersion: "1.0.0",
          ariaLabelAr: `صندوق به ${cfg.N} قطعة مع عمليتي سحب ${cfg.a} أو إعادة ${cfg.b}`,
          preserveLtrCoordinates: true,
          data: {
            badgeAr: "ثابت القاسم المشترك الأكبر (Bézout)",
            badgeEn: "GCD Modular Invariant",
            lines: [`البداية: ${cfg.N} | العمليات: −${cfg.a} , +${cfg.b}`, `gcd(${cfg.a}, ${cfg.b}) = ${g}`],
          },
        },
        options,
        correctOptionId,
        parameters: { mode, N: cfg.N, a: cfg.a, b: cfg.b },
        summaryAr: `لأن gcd(${cfg.a}, ${cfg.b}) = ${g} فإن التغيّر الصافي دائماً مضاعف لـ ${g}، فيبقى باقي القسمة على ${g} ثابتاً ويساوي ${cfg.N} mod ${g} = ${ans}.`,
        summaryEn: `Every net change is a multiple of gcd(${cfg.a}, ${cfg.b}) = ${g}, so the minimum remainder is ${cfg.N} mod ${g} = ${ans}.`,
        stepsAr: [
          `نحسب القاسم المشترك الأكبر: gcd(${cfg.a}, ${cfg.b}) = ${g}.`,
          `أيّ سحب أو إضافة يغيّر العدد بمضاعف للعدد ${g}، لذا لا يتغير باقي العدد عند القسمة على ${g}.`,
          `باقي قسمة ${cfg.N} على ${g} هو ${ans}، ويمكن الوصول إليه بتكرار (−${cfg.a}) و (+${cfg.b}).`,
        ],
        stepsEn: [`${cfg.N} mod gcd(${cfg.a}, ${cfg.b}) = ${ans}.`],
        hintsAr: [
          `ما القاسم المشترك الأكبر للعددين ${cfg.a} و ${cfg.b}؟`,
          `هل يمكن أن يتغير باقي قسمة عدد القطع على ${g} بعد أي عملية؟`,
          `أوجد باقي قسمة ${cfg.N} على ${g}.`,
        ],
        hintsEn: [
          `Compute gcd(${cfg.a}, ${cfg.b}).`,
          `The remainder modulo ${g} is invariant under −${cfg.a} and +${cfg.b}.`,
          `Find ${cfg.N} mod ${g}.`,
        ],
      };
    }

    // Parallel (2020 Q28): Cube iceberg with (100 - 100/k)% submerged, 3 visible edges x, y, z -> s = cbrt(k * x*y*z / 6)
    const cfg = rng.pick([
      { x: 24, y: 25, z: 27, k: 10, s: 30, pctSub: "90%" }, // 2020 Q28 exact!
      { x: 10, y: 15, z: 16, k: 20, s: 20, pctSub: "95%" }, // 10*15*16/6=400, *20=8000=20^3
      { x: 18, y: 18, z: 25, k: 20, s: 30, pctSub: "95%" }, // 1350*20=27000=30^3
      { x: 12, y: 16, z: 18, k: 24, s: 24, pctSub: "23/24" }, // 576*24=13824=24^3
      { x: 18, y: 24, z: 27, k: 24, s: 36, pctSub: "23/24" }, // 1944*24=46656=36^3
      { x: 48, y: 50, z: 54, k: 10, s: 60, pctSub: "90%" }, // 21600*10=216000=60^3
    ]);
    const aboveTextAr =
      cfg.pctSub === "90%"
        ? "90% من حجمه مغمور تحت الماء"
        : cfg.pctSub === "95%"
        ? "95% من حجمه مغمور تحت الماء"
        : `1/${cfg.k} من حجمه فقط ظاهر فوق سطح الماء`;
    const aboveTextEn =
      cfg.pctSub.includes("%")
        ? `${cfg.pctSub} of its volume is submerged`
        : `only 1/${cfg.k} of its volume is above water`;

    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: cfg.s,
      pedagogicalDistractors: [cfg.s + 3, cfg.s + 4, cfg.s + 6, cfg.s - 2, cfg.s + 9],
      minAllowed: Math.max(cfg.x, cfg.y, cfg.z) + 1,
      maxAllowed: cfg.s + 20,
      formatAr: (n) => `${n} m`,
      formatEn: (n) => `${n} m`,
    });
    return {
      scenarioId: "parallel-cube-iceberg-edge",
      promptAr: `جبل جليدي على شكل مكعب، ${aboveTextAr}، وتظهر ثلاثة أجزاء من ثلاثة أحرف متلاقية في رأس واحد فوق سطح الماء بأطوال ${cfg.x} m و ${cfg.y} m و ${cfg.z} m. كم متراً يبلغ طول حرف المكعب؟`,
      promptEn: `A cube-shaped iceberg has ${aboveTextEn}. Three edges meeting at a vertex protrude above the water with visible lengths ${cfg.x} m, ${cfg.y} m, and ${cfg.z} m. How long is an edge of the cube?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `حجم الهرم الثلاثي القائم الظاهر من جبل جليدي مكعب`,
        preserveLtrCoordinates: true,
        data: {
          badgeAr: "حجم الهرم القائم والمكعب",
          badgeEn: "Right Tetrahedron & Cube Volume",
          lines: [`V_visible = (${cfg.x} · ${cfg.y} · ${cfg.z}) / 6`, `s³ = ${cfg.k} · V_visible`],
        },
      },
      options,
      correctOptionId,
      parameters: { mode, x: cfg.x, y: cfg.y, z: cfg.z, k: cfg.k },
      summaryAr: `حجم الهرم الثلاثي القائم الظاهر = (${cfg.x}×${cfg.y}×${cfg.z})/6 = ${(cfg.x * cfg.y * cfg.z) / 6} m³، فيكون حجم المكعب ${cfg.k}×${(cfg.x * cfg.y * cfg.z) / 6} = ${cfg.s ** 3} m³ وطول حرفه ${cfg.s} m.`,
      summaryEn: `Visible tetrahedron volume = ${(cfg.x * cfg.y * cfg.z) / 6} → s³ = ${cfg.s ** 3} → s = ${cfg.s} m.`,
      stepsAr: [
        `الجزء الظاهر هرم ثلاثي قائم أحرفه المتعامدة ${cfg.x}, ${cfg.y}, ${cfg.z}، وحجمه (1/6)×${cfg.x}×${cfg.y}×${cfg.z} = ${(cfg.x * cfg.y * cfg.z) / 6} m³.`,
        `لأن هذا يمثّل 1/${cfg.k} من حجم المكعب، يكون s³ = ${cfg.k} × ${(cfg.x * cfg.y * cfg.z) / 6} = ${cfg.s ** 3}.`,
        `بأخذ الجذر التكعيبي نجد s = ${cfg.s} m.`,
      ],
      stepsEn: [`s = ∛(${cfg.k}·${cfg.x}·${cfg.y}·${cfg.z}/6) = ${cfg.s} m.`],
      hintsAr: [
        `الجزء الظاهر فوق الماء هو هرم ثلاثي قاعدته مثلث قائم.`,
        `حجم هرم أحرفه الثلاثة المتعامدة x, y, z يساوي (x·y·z) / 6.`,
        `اضرب حجم الجزء الظاهر في ${cfg.k} ثم خذ الجذر التكعيبي.`,
      ],
      hintsEn: [
        `The visible corner is a trirectangular tetrahedron.`,
        `Its volume is (x·y·z) / 6.`,
        `Multiply by ${cfg.k} and take the cube root.`,
      ],
    };
  },
  solve(p) {
    if (p.mode === "authentic") {
      const g = gcd(p.a as number, p.b as number);
      return String((p.N as number) % g);
    }
    const vol = ((p.x as number) * (p.y as number) * (p.z as number)) / 6;
    return String(Math.round(Math.cbrt((p.k as number) * vol)));
  },
});

export const KSA_L6_TIER5: TemplateGeneratorModule[] = [
  KSA_L6_T5_01,
  KSA_L6_T5_02,
  KSA_L6_T5_03,
  KSA_L6_T5_04,
  KSA_L6_T5_05,
  KSA_L6_T5_06,
  KSA_L6_T5_07,
  KSA_L6_T5_08,
  KSA_L6_T5_09,
  KSA_L6_T5_10,
  KSA_L6_T5_11,
  KSA_L6_T5_12,
  KSA_L6_T5_13,
  KSA_L6_T5_14,
  KSA_L6_T5_15,
];
