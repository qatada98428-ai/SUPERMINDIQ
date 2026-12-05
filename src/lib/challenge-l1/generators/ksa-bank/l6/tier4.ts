/**
 * SUPER MIND CHALLENGE — Level 6 (Student — Grades 11 & 12 / الخامس والسادس الإعدادي)
 * Official Kangaroo KSA (2020–2025) Bank — 15 Distinct Medium (4-Point) Templates
 * IDs: KSA-L6-T4-01 .. KSA-L6-T4-15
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

function gcdBig(a: bigint, b: bigint): bigint {
  let x = a < BigInt(0) ? -a : a;
  let y = b < BigInt(0) ? -b : b;
  while (y !== BigInt(0)) {
    const t = x % y;
    x = y;
    y = t;
  }
  return x;
}

function powBig(base: number, exp: number): bigint {
  let res = BigInt(1);
  const b = BigInt(base);
  for (let i = 0; i < exp; i++) {
    res *= b;
  }
  return res;
}

function fmtFrac(num: number, den: number): string {
  const g = gcd(num, den);
  const n = num / g;
  const d = den / g;
  return d === 1 ? String(n) : `${n}/${d}`;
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
 * Exact solver for 2025 Q12:
 * Among T distinct positive integers, exactly a are divisible by p and exactly b by q (gcd(p,q)=1).
 * Returns the minimum possible value of the largest integer M.
 */
function minLargestWithDivisibility(T: number, a: number, p: number, b: number, q: number): number {
  const minBoth = Math.max(0, a + b - T);
  const maxBoth = Math.min(a, b);
  let best = Number.POSITIVE_INFINITY;

  for (let x = minBoth; x <= maxBoth; x++) {
    const onlyP = a - x;
    const onlyQ = b - x;
    const neither = T - (a + b - x);

    // Smallest x multiples of p*q
    const maxBothVal = x > 0 ? x * p * q : 0;

    // Smallest onlyP multiples of p that are NOT multiples of q
    let maxPVal = 0;
    let cntP = 0;
    let cur = p;
    while (cntP < onlyP) {
      if (cur % q !== 0) {
        maxPVal = cur;
        cntP++;
      }
      cur += p;
    }

    // Smallest onlyQ multiples of q that are NOT multiples of p
    let maxQVal = 0;
    let cntQ = 0;
    cur = q;
    while (cntQ < onlyQ) {
      if (cur % p !== 0) {
        maxQVal = cur;
        cntQ++;
      }
      cur += q;
    }

    // Smallest neither numbers coprime to p and q
    let maxNVal = 0;
    let cntN = 0;
    cur = 1;
    while (cntN < neither) {
      if (cur % p !== 0 && cur % q !== 0) {
        maxNVal = cur;
        cntN++;
      }
      cur++;
    }

    const M = Math.max(maxBothVal, maxPVal, maxQVal, maxNVal);
    if (M < best) best = M;
  }
  return best;
}

/**
 * Exact solver for 2024 Q14: minimum black unit cubes in an n×n×n cube to achieve T black outer unit squares.
 */
function minBlackCubes(n: number, targetSquares: number): number {
  const maxCorners = 8;
  const maxEdges = 12 * (n - 2);
  const c = Math.min(maxCorners, Math.floor(targetSquares / 3));
  const rem1 = targetSquares - 3 * c;
  const e = Math.min(maxEdges, Math.floor(rem1 / 2));
  const f = rem1 - 2 * e;
  return c + e + f;
}

/**
 * Exact solver for 2024 Q14 parallel: maximum black unit cubes in n×n×n cube with at most T black outer unit squares.
 */
function maxBlackCubes(n: number, maxSquares: number): number {
  const interior = (n - 2) * (n - 2) * (n - 2);
  const faceCenters = 6 * (n - 2) * (n - 2);
  const edgeCubes = 12 * (n - 2);
  let rem = maxSquares;
  const takeF = Math.min(faceCenters, rem);
  rem -= takeF;
  const takeE = Math.min(edgeCubes, Math.floor(rem / 2));
  rem -= 2 * takeE;
  const takeC = Math.min(8, Math.floor(rem / 3));
  return interior + takeF + takeE + takeC;
}

// Source: Kangaroo KSA 2025 Student Q12
const KSA_L6_T4_01 = makeKangarooTemplate({
  templateId: "KSA-L6-T4-01",
  axis: "NUM",
  points: 4,
  build(rng) {
    const mode = rng.bool() ? "authentic" : "parallel";
    if (mode === "authentic") {
      const cfg = rng.pick([
        { T: 10, a: 5, p: 5, b: 7, q: 7 }, // 2025 Q12 exact: M = 70
        { T: 10, a: 6, p: 3, b: 6, q: 5 }, // x>=2 -> 30, onlyP=4 -> 18, onlyQ=4 -> 25 => 30
        { T: 12, a: 7, p: 3, b: 7, q: 7 }, // x>=2 -> 42, onlyP=5 -> 18, onlyQ=5 -> 49 => 49
        { T: 11, a: 6, p: 5, b: 7, q: 7 }, // x>=2 -> 70
        { T: 9, a: 5, p: 4, b: 6, q: 5 },  // x>=2 -> 40, onlyP=3 -> 16, onlyQ=4 -> 25 => 40
        { T: 10, a: 6, p: 4, b: 6, q: 7 }, // x>=2 -> 56, onlyP=4 -> 20, onlyQ=4 -> 35 => 56
      ]);
      const ans = minLargestWithDivisibility(cfg.T, cfg.a, cfg.p, cfg.b, cfg.q);
      const { options, correctOptionId } = buildFiveNumericOptions({
        rng,
        correct: ans,
        pedagogicalDistractors: [
          ans + cfg.q,
          ans + cfg.p,
          ans - cfg.q,
          cfg.p * cfg.q * (cfg.a + cfg.b - cfg.T + 1),
          cfg.b * cfg.q,
        ],
        minAllowed: 10,
        maxAllowed: 200,
      });
      return {
        scenarioId: "authentic-min-max-divisibility",
        promptAr: `من بين ${cfg.T} أعداد صحيحة موجبة مختلفة، يوجد بالضبط ${cfg.a} أعداد تقبل القسمة على ${cfg.p}، وبالضبط ${cfg.b} أعداد تقبل القسمة على ${cfg.q}. بفرض أن M هو أكبر هذه الأعداد، ما أصغر قيمة ممكنة للعدد M؟`,
        promptEn: `Amongst ${cfg.T} different positive integers, exactly ${cfg.a} are divisible by ${cfg.p} and exactly ${cfg.b} are divisible by ${cfg.q}. Let M be the largest of these numbers. What is the smallest possible value of M?`,
        visual: {
          component: "VennTwo",
          rendererVersion: "1.0.0",
          ariaLabelAr: `مخطط فن لتقاطع مضاعفات ${cfg.p} ومضاعفات ${cfg.q} ضمن ${cfg.T} أعداد`,
          preserveLtrCoordinates: true,
          data: {
            leftLabelAr: `مضاعفات ${cfg.p}`,
            leftLabelEn: `Multiples of ${cfg.p}`,
            rightLabelAr: `مضاعفات ${cfg.q}`,
            rightLabelEn: `Multiples of ${cfg.q}`,
            leftVal: `${cfg.a}−x`,
            midVal: "x",
            rightVal: `${cfg.b}−x`,
            outsideVal: `T = ${cfg.T}`,
          },
        },
        options,
        correctOptionId,
        parameters: { mode, T: cfg.T, a: cfg.a, p: cfg.p, b: cfg.b, q: cfg.q },
        summaryAr: `بمبدأ التضمين والاستبعاد يوجد على الأقل ${cfg.a + cfg.b - cfg.T} مضاعفات مشتركة للعدد ${cfg.p * cfg.q}، وبأخذ أصغر المضاعفات الممكنة نحصل على M = ${ans}.`,
        summaryEn: `By inclusion-exclusion, at least ${cfg.a + cfg.b - cfg.T} numbers are multiples of ${cfg.p * cfg.q}, yielding min M = ${ans}.`,
        stepsAr: [
          `عدد المضاعفات المشتركة x يحقق ${cfg.a} + ${cfg.b} − x ≤ ${cfg.T}، إذن x ≥ ${cfg.a + cfg.b - cfg.T}.`,
          `نختار أصغر x مضاعفات للعدد ${cfg.p * cfg.q} وأصغر المضاعفات المتبقية لـ ${cfg.p} و ${cfg.q} دون تكرار.`,
          `بالمقارنة بين أكبر عنصر في كل مجموعة نجد أن أصغر قيمة ممكنة لأكبر عدد هي M = ${ans}.`,
        ],
        stepsEn: [`At least ${cfg.a + cfg.b - cfg.T} multiples of ${cfg.p * cfg.q} are needed → min M = ${ans}.`],
        hintsAr: [
          `استخدم مبدأ التضمين والاستبعاد لحساب أقل عدد ممكن من المضاعفات المشتركة لـ ${cfg.p} و ${cfg.q}.`,
          `أيّ عدد يقبل القسمة على ${cfg.p} و ${cfg.q} معاً هو مضاعف للعدد ${cfg.p * cfg.q}.`,
          `رتّب أصغر المضاعفات اللازمة في كل فئة وخذ أكبرها.`,
        ],
        hintsEn: [
          `Use inclusion-exclusion to find minimum multiples of ${cfg.p * cfg.q}.`,
          `Choose the smallest possible multiples in each region.`,
          `Take the maximum of those chosen numbers.`,
        ],
      };
    }

    // Parallel: same Venn setting, ask for minimum count of common multiples x = a + b - T
    const cfg = rng.pick([
      { T: 10, a: 6, p: 5, b: 7, q: 7 }, // 3
      { T: 12, a: 8, p: 3, b: 9, q: 5 }, // 5
      { T: 15, a: 9, p: 4, b: 10, q: 7 }, // 4
      { T: 14, a: 10, p: 3, b: 10, q: 11 }, // 6
      { T: 18, a: 11, p: 5, b: 14, q: 6 }, // 7
    ]);
    const ans = cfg.a + cfg.b - cfg.T;
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [ans - 1, ans + 1, ans + 2, cfg.T - cfg.a, cfg.T - cfg.b],
      minAllowed: 1,
      maxAllowed: Math.min(cfg.a, cfg.b),
    });
    return {
      scenarioId: "parallel-min-common-multiples",
      promptAr: `من بين ${cfg.T} أعداد صحيحة موجبة مختلفة، يوجد ${cfg.a} أعداد تقبل القسمة على ${cfg.p}، و${cfg.b} أعداد تقبل القسمة على ${cfg.q}. ما أقل عدد ممكن من هذه الأعداد يقبل القسمة على ${cfg.p * cfg.q}؟`,
      promptEn: `Among ${cfg.T} distinct positive integers, ${cfg.a} are divisible by ${cfg.p} and ${cfg.b} are divisible by ${cfg.q}. What is the minimum possible number divisible by ${cfg.p * cfg.q}?`,
      visual: {
        component: "VennTwo",
        rendererVersion: "1.0.0",
        ariaLabelAr: `تقاطع مجموعتي مضاعفات ${cfg.p} و ${cfg.q} ضمن ${cfg.T} أعداد`,
        preserveLtrCoordinates: true,
        data: {
          leftLabelAr: `مضاعفات ${cfg.p}`,
          leftLabelEn: `Div by ${cfg.p}`,
          rightLabelAr: `مضاعفات ${cfg.q}`,
          rightLabelEn: `Div by ${cfg.q}`,
          leftVal: `${cfg.a}−?`,
          midVal: "?",
          rightVal: `${cfg.b}−?`,
          outsideVal: `T = ${cfg.T}`,
        },
      },
      options,
      correctOptionId,
      parameters: { mode, T: cfg.T, a: cfg.a, p: cfg.p, b: cfg.b, q: cfg.q },
      summaryAr: `بمبدأ التضمين والاستبعاد، أقل عدد في التقاطع هو ${cfg.a} + ${cfg.b} − ${cfg.T} = ${ans}.`,
      summaryEn: `Minimum overlap = ${cfg.a} + ${cfg.b} − ${cfg.T} = ${ans}.`,
      stepsAr: [
        `مجموع حجمي المجموعتين هو ${cfg.a} + ${cfg.b} = ${cfg.a + cfg.b}.`,
        `بما أن عدد العناصر الكلي لا يتجاوز ${cfg.T}، فإن التقاطع لا يقل عن ${cfg.a + cfg.b} − ${cfg.T} = ${ans}.`,
      ],
      stepsEn: [`|A ∩ B| ≥ |A| + |B| − T = ${ans}.`],
      hintsAr: [
        `استخدم قاعدة |A ∪ B| = |A| + |B| − |A ∩ B|.`,
        `بما أن |A ∪ B| ≤ ${cfg.T}، استنتج الحد الأدنى للتقاطع.`,
        `احسب ${cfg.a} + ${cfg.b} − ${cfg.T}.`,
      ],
      hintsEn: [
        `Use |A ∪ B| = |A| + |B| − |A ∩ B| ≤ ${cfg.T}.`,
        `Solve for the minimum of |A ∩ B|.`,
        `Compute ${cfg.a} + ${cfg.b} − ${cfg.T}.`,
      ],
    };
  },
  solve(p) {
    if (p.mode === "authentic") {
      return String(
        minLargestWithDivisibility(
          p.T as number,
          p.a as number,
          p.p as number,
          p.b as number,
          p.q as number
        )
      );
    }
    return String((p.a as number) + (p.b as number) - (p.T as number));
  },
});

// Source: Kangaroo KSA 2025 Student Q19
const KSA_L6_T4_02 = makeKangarooTemplate({
  templateId: "KSA-L6-T4-02",
  axis: "MEA",
  points: 4,
  build(rng) {
    const mode = rng.bool() ? "authentic" : "parallel";
    if (mode === "authentic") {
      const semi = rng.pick([8, 10, 12, 14, 16, 20]);
      const quarter = (5 * semi) / 2;
      const { options, correctOptionId } = buildFiveNumericOptions({
        rng,
        correct: quarter,
        pedagogicalDistractors: [2 * semi, 3 * semi, quarter + 2, quarter + 6, quarter - 4],
        minAllowed: 10,
        maxAllowed: 100,
        formatAr: (n) => `${n} cm²`,
        formatEn: (n) => `${n} cm²`,
      });
      return {
        scenarioId: "authentic-semicircle-in-quarter",
        promptAr: `رُسم نصف دائرة داخل ربع دائرة كبيرة بحيث يرتكز قطره أفقياً ويمس نصف قطري ربع الدائرة من الداخل، ويمس طرفه الأيمن قوس ربع الدائرة. إذا كانت مساحة نصف الدائرة تساوي ${semi} cm²، فما مساحة ربع الدائرة الكبيرة؟`,
        promptEn: `A semicircle is inscribed inside a large quarter-circle so that its curved arc touches the bottom radius, one diameter endpoint lies on the vertical radius, and the other lies on the quarter-circle arc. If the semicircle has area ${semi} cm², what is the area of the quarter-circle?`,
        visual: {
          component: "GeometryDiagram",
          rendererVersion: "1.0.0",
          ariaLabelAr: `مثلث قائم فيثاغورسي يربط نصف قطر نصف الدائرة بنصف قطر ربع الدائرة`,
          preserveLtrCoordinates: true,
          data: {
            variant: "right-tri",
            labels: ["r", "2r", "R = √5·r"],
            captionAr: `مساحة نصف الدائرة = ${semi} cm²`,
            captionEn: `Semicircle area = ${semi} cm²`,
          },
        },
        options,
        correctOptionId,
        parameters: { mode, semi },
        summaryAr: `من فيثاغورس R² = r² + (2r)² = 5r²، فتكون مساحة ربع الدائرة (1/4)πR² = (5/2) × ((1/2)πr²) = (5/2) × ${semi} = ${quarter} cm².`,
        summaryEn: `By Pythagoras R² = 5r², so quarter-circle area = (5/2) × ${semi} = ${quarter} cm².`,
        stepsAr: [
          `نضع مركز ربع الدائرة عند (0, 0). إذا كان نصف قطر نصف الدائرة r، فإن طرف قطره على قوس ربع الدائرة يقع عند (2r, r).`,
          `إذن R² = (2r)² + r² = 5r².`,
          `مساحة ربع الدائرة = (1/4)πR² = (5/4)πr² = (5/2) × ((1/2)πr²) = (5/2) × ${semi} = ${quarter} cm².`,
        ],
        stepsEn: [`R² = (2r)² + r² = 5r² ⇒ Area = (5/2)·${semi} = ${quarter} cm².`],
        hintsAr: [
          `افرض أن نصف قطر نصف الدائرة يساوي r، ما إحداثيا الطرف الأيمن لقطره بالنسبة لمركز ربع الدائرة؟`,
          `طبّق نظرية فيثاغورس لإيجاد R² بدلالة r².`,
          `قارن (1/4)πR² مع مساحة نصف الدائرة (1/2)πr².`,
        ],
        hintsEn: [
          `Place the quarter-circle center at (0,0); the far diameter endpoint is at (2r, r).`,
          `Apply Pythagoras: R² = 5r².`,
          `Compute (1/4)π(5r²) as a multiple of (1/2)πr².`,
        ],
      };
    }

    // Parallel: reverse — given quarter-circle area Q (multiple of 5), find semicircle area = 2Q/5
    const quarter = rng.pick([25, 30, 35, 40, 45, 50]);
    const semi = (2 * quarter) / 5;
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: semi,
      pedagogicalDistractors: [quarter / 2, quarter / 5, semi + 2, semi - 2, semi + 4],
      minAllowed: 4,
      maxAllowed: 40,
      formatAr: (n) => `${n} cm²`,
      formatEn: (n) => `${n} cm²`,
    });
    return {
      scenarioId: "parallel-quarter-to-semicircle",
      promptAr: `رُسم نصف دائرة داخل ربع دائرة مساحته ${quarter} cm² بحيث يمس قوسه نصف القطر السفلي ويقع طرفا قطره على نصف القطر الرأسي وقوس ربع الدائرة. ما مساحة نصف الدائرة الداخلي؟`,
      promptEn: `A semicircle is inscribed in a quarter-circle of area ${quarter} cm² with one diameter endpoint on the vertical radius, the other on the arc, and its arc tangent to the horizontal radius. What is the area of the semicircle?`,
      visual: {
        component: "GeometryDiagram",
        rendererVersion: "1.0.0",
        ariaLabelAr: `العلاقة الهندسية بين نصف القطر الصغير والكبير في ربع الدائرة`,
        preserveLtrCoordinates: true,
        data: {
          variant: "right-tri",
          labels: ["r", "2r", "R"],
          captionAr: `مساحة ربع الدائرة = ${quarter} cm²`,
          captionEn: `Quarter-circle area = ${quarter} cm²`,
        },
      },
      options,
      correctOptionId,
      parameters: { mode, quarter },
      summaryAr: `لأن R² = 5r² فإن مساحة نصف الدائرة تساوي (2/5) من مساحة ربع الدائرة = (2/5) × ${quarter} = ${semi} cm².`,
      summaryEn: `Since R² = 5r², semicircle area = (2/5) × ${quarter} = ${semi} cm².`,
      stepsAr: [
        `بالتماثل والفيثاغورس نجد R² = r² + (2r)² = 5r².`,
        `النسبة بين مساحتي نصف الدائرة وربع الدائرة هي ((1/2)πr²) ÷ ((1/4)π·5r²) = 2/5.`,
        `إذن مساحة نصف الدائرة = (2/5) × ${quarter} = ${semi} cm².`,
      ],
      stepsEn: [`Semicircle area = (2/5) × ${quarter} = ${semi} cm².`],
      hintsAr: [
        `اربط بين R و r باستخدام نظرية فيثاغورس: R² = 5r².`,
        `أوجد نسبة مساحة نصف الدائرة إلى مساحة ربع الدائرة.`,
        `اضرب ${quarter} في 2/5.`,
      ],
      hintsEn: [
        `Use R² = 5r².`,
        `Ratio of areas is 2/5.`,
        `Multiply ${quarter} by 2/5.`,
      ],
    };
  },
  solve(p) {
    return p.mode === "authentic"
      ? String((5 * (p.semi as number)) / 2)
      : String((2 * (p.quarter as number)) / 5);
  },
});

// Source: Kangaroo KSA 2025 Student Q15
const KSA_L6_T4_03 = makeKangarooTemplate({
  templateId: "KSA-L6-T4-03",
  axis: "NUM",
  points: 4,
  build(rng) {
    const mode = rng.bool() ? "authentic" : "parallel";
    const pair = rng.pick([
      { p: 2, q: 3 },
      { p: 2, q: 5 },
      { p: 3, q: 5 },
      { p: 2, q: 7 },
      { p: 3, q: 7 },
    ]);
    if (mode === "authentic") {
      // √(p^u · √(q^v · √N)) integer -> p^(4u) * q^(2v) * N is an 8th power
      const expCfg = rng.pick([
        { u: 1, v: 1 }, // p^4 * q^6 (2025 Q15 exact!)
        { u: 1, v: 3 }, // p^4 * q^2
        { u: 1, v: 2 }, // p^4 * q^4
      ]);
      const ep = (8 - ((4 * expCfg.u) % 8)) % 8;
      const eq = (8 - ((2 * expCfg.v) % 8)) % 8;
      const fmt = (a: number, b: number) => `${pair.p}${sup(a)} · ${pair.q}${sup(b)}`;
      const canon = (a: number, b: number) => `${pair.p}^${a}*${pair.q}^${b}`;
      const pTerm = expCfg.u === 1 ? `${pair.p}` : `${pair.p}${sup(expCfg.u)}`;
      const qTerm = expCfg.v === 1 ? `${pair.q}` : `${pair.q}${sup(expCfg.v)}`;

      const { options, correctOptionId } = buildFiveChoiceOptions({
        rng,
        correct: { canonicalValue: canon(ep, eq), labelAr: fmt(ep, eq), labelEn: fmt(ep, eq) },
        distractors: [
          { canonicalValue: canon(ep, 2), labelAr: fmt(ep, 2), labelEn: fmt(ep, 2) },
          { canonicalValue: canon(ep + 8, eq), labelAr: fmt(ep + 8, eq), labelEn: fmt(ep + 8, eq) },
          { canonicalValue: canon(ep, eq + 4), labelAr: fmt(ep, eq + 4), labelEn: fmt(ep, eq + 4) },
          { canonicalValue: canon(2, eq), labelAr: fmt(2, eq), labelEn: fmt(2, eq) },
          { canonicalValue: canon(ep + 4, eq + 2), labelAr: fmt(ep + 4, eq + 2), labelEn: fmt(ep + 4, eq + 2) },
        ],
      });
      return {
        scenarioId: "authentic-triple-nested-radical",
        promptAr: `ما أصغر عدد صحيح موجب N بحيث يكون المقدار √(${pTerm} · √(${qTerm} · √N)) عدداً صحيحاً؟`,
        promptEn: `What is the smallest positive integer N such that √(${pTerm} · √(${qTerm} · √N)) is an integer?`,
        visual: {
          component: "MathCard",
          rendererVersion: "1.0.0",
          ariaLabelAr: `جذور تربيعية متداخلة ثلاث مرات للعدد N`,
          preserveLtrCoordinates: true,
          data: {
            badgeAr: "الجذور المتداخلة والأسس الكسرية",
            badgeEn: "Nested Square Roots",
            lines: [`√(${pTerm} · √(${qTerm} · √N)) ∈ ℤ⁺`],
          },
        },
        options,
        correctOptionId,
        parameters: { mode, p: pair.p, q: pair.q, u: expCfg.u, v: expCfg.v },
        summaryAr: `برفع المقدار للقوة 8 نحتاج أن يكون ${pair.p}${sup(4 * expCfg.u)} · ${pair.q}${sup(2 * expCfg.v)} · N قوة ثامنة كاملة، فأصغر قيمة هي N = ${fmt(ep, eq)}.`,
        summaryEn: `Raising to the 8th power requires ${pair.p}${sup(4 * expCfg.u)}·${pair.q}${sup(2 * expCfg.v)}·N to be an 8th power → N = ${fmt(ep, eq)}.`,
        stepsAr: [
          `نكتب المقدار بالأسس الكسرية: ${pair.p}^(${expCfg.u}/2) · ${pair.q}^(${expCfg.v}/4) · N^(1/8).`,
          `نضرب الأسس في 8: يجب أن يكون ${pair.p}${sup(4 * expCfg.u)} · ${pair.q}${sup(2 * expCfg.v)} · N مضاعف أسّه للعدد 8.`,
          `لكي تكمل الأسس إلى مضاعف 8 نختار N = ${fmt(ep, eq)}.`,
        ],
        stepsEn: [`Complete exponents to multiples of 8 → N = ${fmt(ep, eq)}.`],
        hintsAr: [
          `حوّل الجذور المتداخلة إلى قوى كسرية ذات مقامات 2 و 4 و 8.`,
          `ارفع العبارة كاملةً إلى القوة 8 للتخلص من جميع الجذور.`,
          `أكمل أسّ كل عامل أولي في الناتج إلى أقرب مضاعف للعدد 8.`,
        ],
        hintsEn: [
          `Rewrite nested roots as powers 1/2, 1/4, 1/8.`,
          `Raise to the 8th power.`,
          `Round each prime exponent up to a multiple of 8.`,
        ],
      };
    }

    // Parallel: double nested radical √(p^u · √(q^v · N)) -> p^(2u) * q^v * N is a 4th power
    const expCfg = rng.pick([
      { u: 1, v: 1 }, // p^2 * q^3
      { u: 1, v: 2 }, // p^2 * q^2
      { u: 1, v: 3 }, // p^2 * q^1
    ]);
    const ep = (4 - ((2 * expCfg.u) % 4)) % 4;
    const eq = (4 - (expCfg.v % 4)) % 4;
    const fmt = (a: number, b: number) => `${pair.p}${sup(a)} · ${pair.q}${sup(b)}`;
    const canon = (a: number, b: number) => `${pair.p}^${a}*${pair.q}^${b}`;
    const qTerm = expCfg.v === 1 ? `${pair.q}` : `${pair.q}${sup(expCfg.v)}`;
    const { options, correctOptionId } = buildFiveChoiceOptions({
      rng,
      correct: { canonicalValue: canon(ep, eq), labelAr: fmt(ep, eq), labelEn: fmt(ep, eq) },
      distractors: [
        { canonicalValue: canon(ep, eq + 4), labelAr: fmt(ep, eq + 4), labelEn: fmt(ep, eq + 4) },
        { canonicalValue: canon(4, eq), labelAr: fmt(4, eq), labelEn: fmt(4, eq) },
        { canonicalValue: canon(ep, expCfg.v), labelAr: fmt(ep, expCfg.v), labelEn: fmt(ep, expCfg.v) },
        { canonicalValue: canon(1, eq), labelAr: fmt(1, eq), labelEn: fmt(1, eq) },
        { canonicalValue: canon(ep + 2, eq + 1), labelAr: fmt(ep + 2, eq + 1), labelEn: fmt(ep + 2, eq + 1) },
      ],
    });
    return {
      scenarioId: "parallel-double-nested-radical",
      promptAr: `ما أصغر عدد صحيح موجب N بحيث يكون المقدار √(${pair.p} · √(${qTerm} · N)) عدداً صحيحاً؟`,
      promptEn: `What is the smallest positive integer N such that √(${pair.p} · √(${qTerm} · N)) is an integer?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `جذران تربيعيان متداخلان للعدد N`,
        preserveLtrCoordinates: true,
        data: {
          badgeAr: "الجذور المتداخلة (القوة الرابعة)",
          badgeEn: "Double Nested Radical",
          lines: [`√(${pair.p} · √(${qTerm} · N)) ∈ ℤ⁺`],
        },
      },
      options,
      correctOptionId,
      parameters: { mode, p: pair.p, q: pair.q, u: expCfg.u, v: expCfg.v },
      summaryAr: `برفع المقدار للقوة 4 نحتاج أن يكون ${pair.p}² · ${qTerm} · N قوة رابعة كاملة، فأصغر قيمة هي N = ${fmt(ep, eq)}.`,
      summaryEn: `Raising to the 4th power requires ${pair.p}²·${qTerm}·N to be a 4th power → N = ${fmt(ep, eq)}.`,
      stepsAr: [
        `المقدار يساوي (${pair.p}² · ${qTerm} · N)^(1/4).`,
        `لكي يكون عدداً صحيحاً يجب أن يقبل أسّ كل عامل أولي القسمة على 4.`,
        `إذن أصغر قيمة هي N = ${fmt(ep, eq)}.`,
      ],
      stepsEn: [`Make all exponents multiples of 4 → N = ${fmt(ep, eq)}.`],
      hintsAr: [
        `ارفع المقدار للقوة الرابعة لإزالة الجذرين.`,
        `يجب أن تصبح جميع الأسس من مضاعفات 4.`,
        `أوجد ما ينقص أسّي ${pair.p} و ${pair.q} ليبلغا 4.`,
      ],
      hintsEn: [
        `Raise to the 4th power.`,
        `Each prime exponent must be divisible by 4.`,
        `Complete the exponents of ${pair.p} and ${pair.q}.`,
      ],
    };
  },
  solve(p) {
    const prime1 = p.p as number;
    const prime2 = p.q as number;
    const u = p.u as number;
    const v = p.v as number;
    if (p.mode === "authentic") {
      const ep = (8 - ((4 * u) % 8)) % 8;
      const eq = (8 - ((2 * v) % 8)) % 8;
      return `${prime1}^${ep}*${prime2}^${eq}`;
    }
    const ep = (4 - ((2 * u) % 4)) % 4;
    const eq = (4 - (v % 4)) % 4;
    return `${prime1}^${ep}*${prime2}^${eq}`;
  },
});

// Source: Kangaroo KSA 2025 Student Q20
const KSA_L6_T4_04 = makeKangarooTemplate({
  templateId: "KSA-L6-T4-04",
  axis: "MEA",
  points: 4,
  build(rng) {
    const mode = rng.bool() ? "authentic" : "parallel";
    if (mode === "authentic") {
      const cfg = rng.pick([
        { D: 30, d: 15, made: 70 },  // 2025 Q20 exact: 70/7 = 10
        { D: 24, d: 12, made: 56 },  // 56/7 = 8
        { D: 40, d: 20, made: 84 },  // 84/7 = 12
        { D: 36, d: 18, made: 105 }, // 105/7 = 15
        { D: 30, d: 10, made: 52 },  // r=3 -> 52/26 = 2
        { D: 24, d: 16, made: 38 },  // (3/2)^3 = 27/8 -> used 19 parts -> 38/19*8 = 16
      ]);
      const ratioNum = cfg.D / gcd(cfg.D, cfg.d);
      const ratioDen = cfg.d / gcd(cfg.D, cfg.d);
      const usedParts = ratioNum ** 3 - ratioDen ** 3;
      const remParts = ratioDen ** 3;
      const ans = (cfg.made * remParts) / usedParts;
      const { options, correctOptionId } = buildFiveNumericOptions({
        rng,
        correct: ans,
        pedagogicalDistractors: [
          Math.round(cfg.made / 2),
          Math.round(cfg.made / 4),
          ans * 2,
          ans + 5,
          ans + 10,
        ],
        minAllowed: 1,
        maxAllowed: cfg.made,
      });
      return {
        scenarioId: "authentic-yarn-sphere-remaining",
        promptAr: `عندما بدأت الجدة في غزل جوارب الصوف، كان لديها كرة ضخمة من خيط الصوف طول قطرها ${cfg.D} cm. وبعدما أنهت ${arCount(cfg.made, AR_NOUNS.sock, "acc")}، تبقّت لديها كرة من خيط الصوف طول قطرها ${cfg.d} cm. كم عدد الجوارب الإضافية التي يمكن أن تغزلها الجدة بما تبقّى لديها من الخيوط؟`,
        promptEn: `When grandma started knitting socks, she had a ball of yarn of diameter ${cfg.D} cm. After finishing ${cfg.made} socks, the remaining ball has diameter ${cfg.d} cm. How many more socks can she knit with the remaining yarn?`,
        visual: {
          component: "MathCard",
          rendererVersion: "1.0.0",
          ariaLabelAr: `كرة صوف قطرها ${cfg.D} سم تقلصت إلى قطر ${cfg.d} سم`,
          preserveLtrCoordinates: true,
          data: {
            badgeAr: "نسبة حجوم الكرات المتشابهة",
            badgeEn: "Volume Scaling of Spheres",
            lines: [`D₁ = ${cfg.D} cm  →  D₂ = ${cfg.d} cm`, `V₁ : V₂ = (${ratioNum})³ : (${ratioDen})³`],
          },
        },
        options,
        correctOptionId,
        parameters: { mode, D: cfg.D, d: cfg.d, made: cfg.made },
        summaryAr: `حجم الكرة يتناسب مع مكعب القطر، فالحجم المتبقي هو ${remParts}/${ratioNum ** 3} والمستهلك ${usedParts}/${ratioNum ** 3}، لذا المتبقي يكفي لـ ${cfg.made} × (${remParts}/${usedParts}) = ${ans}.`,
        summaryEn: `Volume scales as diameter³, so remaining yarn makes ${cfg.made} × (${remParts}/${usedParts}) = ${ans} more socks.`,
        stepsAr: [
          `نسبة القطرين = ${cfg.D} : ${cfg.d} = ${ratioNum} : ${ratioDen}.`,
          `نسبة الحجمين = ${ratioNum}³ : ${ratioDen}³ = ${ratioNum ** 3} : ${remParts}.`,
          `الجزء المستهلك = ${ratioNum ** 3} − ${remParts} = ${usedParts} أجزاء أنتجت ${cfg.made} جورباً، إذن المتبقي (${remParts} أجزاء) ينتج ${ans}.`,
        ],
        stepsEn: [`Volume ratio ${ratioNum ** 3}:${remParts} → ${ans} more socks.`],
        hintsAr: [
          `يتناسب حجم الكرة مع مكعّب قطرها (D³) لا مع قطرها فقط.`,
          `احسب نسبة الحجم المتبقي إلى الحجم الأصلي.`,
          `اطرح الحجم المتبقي من الحجم الأصلي لتعرف نسبة الخيط المستهلك في ${cfg.made} جورباً.`,
        ],
        hintsEn: [
          `Sphere volume scales with the cube of diameter.`,
          `Find the fraction of volume remaining.`,
          `Compare used fraction to remaining fraction.`,
        ],
      };
    }

    // Parallel: full ball makes totalSocks -> how many socks have been knitted when diameter shrinks from D to d?
    const cfg = rng.pick([
      { D: 30, d: 15, total: 80 },  // 70
      { D: 24, d: 12, total: 64 },  // 56
      { D: 20, d: 10, total: 96 },  // 84
      { D: 36, d: 12, total: 54 },  // 52
      { D: 24, d: 16, total: 54 },  // 38
    ]);
    const g = gcd(cfg.D, cfg.d);
    const ratioNum = cfg.D / g;
    const ratioDen = cfg.d / g;
    const ans = (cfg.total * (ratioNum ** 3 - ratioDen ** 3)) / ratioNum ** 3;
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [
        cfg.total - ans,
        Math.round(cfg.total / 2),
        ans - 4,
        ans + 4,
        Math.round((cfg.total * 3) / 4),
      ],
      minAllowed: 4,
      maxAllowed: cfg.total - 1,
    });
    return {
      scenarioId: "parallel-yarn-sphere-used",
      promptAr: `تكفي كرة صوف كاملة قطرها ${cfg.D} cm لغزل ${arCount(cfg.total, AR_NOUNS.sock, "acc")}. إذا غزلت الجدة عدداً من الجوارب حتى تقلّص قطر الكرة إلى ${cfg.d} cm، فكم جورباً غزلت الجدة حتى الآن؟`,
      promptEn: `A full ball of yarn of diameter ${cfg.D} cm is enough to knit ${cfg.total} socks. Grandma knits until the ball's diameter shrinks to ${cfg.d} cm. How many socks has she knitted so far?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `كرة صوف كاملة تكفي ${cfg.total} جورباً وتقلص قطرها من ${cfg.D} إلى ${cfg.d}`,
        preserveLtrCoordinates: true,
        data: {
          badgeAr: "التشابه الحجمي للكرات",
          badgeEn: "Cubic Volume Scaling",
          lines: [`${cfg.D} cm → ${cfg.total} socks`, `${cfg.d} cm → ? used`],
        },
      },
      options,
      correctOptionId,
      parameters: { mode, D: cfg.D, d: cfg.d, total: cfg.total },
      summaryAr: `المتبقي يمثل (${ratioDen}/${ratioNum})³ = ${ratioDen ** 3}/${ratioNum ** 3} من الكرة، فالمستخدم يساوي (${ratioNum ** 3 - ratioDen ** 3}/${ratioNum ** 3}) × ${cfg.total} = ${ans}.`,
      summaryEn: `Used volume fraction is (${ratioNum ** 3} − ${ratioDen ** 3})/${ratioNum ** 3} → ${ans} socks knitted.`,
      stepsAr: [
        `نسبة الحجم المتبقي إلى الأصلي = (${cfg.d}/${cfg.D})³ = ${ratioDen ** 3}/${ratioNum ** 3}.`,
        `إذن نسبة الحجم المستهلك = 1 − ${ratioDen ** 3}/${ratioNum ** 3} = ${ratioNum ** 3 - ratioDen ** 3}/${ratioNum ** 3}.`,
        `عدد الجوارب المغزولة = (${ratioNum ** 3 - ratioDen ** 3}/${ratioNum ** 3}) × ${cfg.total} = ${ans}.`,
      ],
      stepsEn: [`Knitted = ${cfg.total} × (1 − (${cfg.d}/${cfg.D})³) = ${ans}.`],
      hintsAr: [
        `نسبة الحجم المتبقي تساوي مكعّب نسبة القطرين.`,
        `اطرح نسبة الحجم المتبقي من 1 لتحصل على نسبة الخيط المستهلك.`,
        `اضرب النسبة في ${cfg.total}.`,
      ],
      hintsEn: [
        `Remaining volume fraction = (${cfg.d}/${cfg.D})³.`,
        `Subtract from 1 to get used fraction.`,
        `Multiply by ${cfg.total}.`,
      ],
    };
  },
  solve(p) {
    const D = p.D as number;
    const d = p.d as number;
    const g = gcd(D, d);
    const rn = D / g;
    const rd = d / g;
    if (p.mode === "authentic") {
      return String(((p.made as number) * rd ** 3) / (rn ** 3 - rd ** 3));
    }
    return String(((p.total as number) * (rn ** 3 - rd ** 3)) / rn ** 3);
  },
});

// Source: Kangaroo KSA 2024 Student Q13
const KSA_L6_T4_05 = makeKangarooTemplate({
  templateId: "KSA-L6-T4-05",
  axis: "SPA",
  points: 4,
  build(rng) {
    const mode = rng.bool() ? "authentic" : "parallel";
    const triples = [
      { a: 4, c: 2, b: 8, h: 10 },  // 2024 Q13 exact!
      { a: 3, c: 2, b: 12, h: 13 },
      { a: 5, c: 3, b: 15, h: 17 },
      { a: 4, c: 3, b: 24, h: 25 },
      { a: 6, c: 3, b: 12, h: 15 },
      { a: 8, c: 4, b: 16, h: 20 },
    ];
    const t = rng.pick(triples);

    if (mode === "authentic") {
      const { options, correctOptionId } = buildFiveNumericOptions({
        rng,
        correct: t.h,
        pedagogicalDistractors: [t.h + 2, t.h + 3, t.b + t.c, t.a + t.b + t.c, t.h - 2],
        minAllowed: 5,
        maxAllowed: 40,
      });
      return {
        scenarioId: "authentic-reflection-min-path",
        promptAr: `الشكل الرباعي ABCD فيه زاويتان قائمتان عند B و C، بحيث AB = ${t.a} و BC = ${t.b} و CD = ${t.c}. تقع النقطة X على القطعة BC. ما أصغر قيمة ممكنة للمقدار AX + DX؟`,
        promptEn: `Quadrilateral ABCD has right angles at B and C, with AB = ${t.a}, BC = ${t.b}, and CD = ${t.c}. Point X lies on BC. What is the minimum value of AX + DX?`,
        visual: {
          component: "GeometryDiagram",
          rendererVersion: "1.0.0",
          ariaLabelAr: `رباعي بزاويتين قائمتين عند B و C وأطواله ${t.a} و ${t.b} و ${t.c}`,
          preserveLtrCoordinates: true,
          data: {
            variant: "right-tri",
            labels: [`${t.a} + ${t.c}`, `${t.b}`, "AX + DX = ?"],
            captionAr: "الانعكاس حول المستقيم BC",
            captionEn: "Reflection across BC",
          },
        },
        options,
        correctOptionId,
        parameters: { mode, a: t.a, b: t.b, c: t.c },
        summaryAr: `بعكس النقطة A حول المستقيم BC إلى Y نجد أصغر مسافة هي الوتر YD = √(${t.b}² + (${t.a} + ${t.c})²) = ${t.h}.`,
        summaryEn: `Reflecting A across BC gives minimum length √(${t.b}² + (${t.a} + ${t.c})²) = ${t.h}.`,
        stepsAr: [
          `نعكس A حول BC إلى النقطة Y بحيث BY = AB = ${t.a}، فيكون AX = YX.`,
          `أصغر قيمة لـ YX + XD هي طول القطعة المستقيمة YD.`,
          `من نظرية فيثاغورس: YD = √(${t.b}² + (${t.a} + ${t.c})²) = √(${t.b * t.b} + ${(t.a + t.c) * (t.a + t.c)}) = ${t.h}.`,
        ],
        stepsEn: [`YD = √(${t.b}² + ${t.a + t.c}²) = ${t.h}.`],
        hintsAr: [
          `اعكس النقطة A حول الضلع BC لتصبح في الجهة المقابلة.`,
          `أقصر مسار بين نقطتين هو الخط المستقيم.`,
          `كوّن مثلثاً قائماً ساقاه BC = ${t.b} و (AB + CD) = ${t.a + t.c}.`,
        ],
        hintsEn: [
          `Reflect A across line BC.`,
          `The shortest path between two points is a straight line.`,
          `Apply Pythagoras to legs ${t.b} and ${t.a + t.c}.`,
        ],
      };
    }

    // Parallel: reverse ask — given AB = a, BC = b, and min(AX + DX) = h, find CD = √(h² - b²) - a
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: t.c,
      pedagogicalDistractors: [t.c + 1, t.c + 2, t.a, t.h - t.b, t.a + t.c],
      minAllowed: 1,
      maxAllowed: 25,
    });
    return {
      scenarioId: "parallel-reflection-find-side",
      promptAr: `في الشكل الرباعي ABCD زاويتان قائمتان عند B و C، حيث AB = ${t.a} و BC = ${t.b}. إذا كانت أصغر قيمة ممكنة للمقدار AX + DX (عندما تتحرك X على BC) تساوي ${t.h}، فما طول الضلع CD؟`,
      promptEn: `Quadrilateral ABCD has right angles at B and C, with AB = ${t.a} and BC = ${t.b}. If the minimum value of AX + DX for X on BC is ${t.h}, what is the length of CD?`,
      visual: {
        component: "GeometryDiagram",
        rendererVersion: "1.0.0",
        ariaLabelAr: `رباعي بزاويتين قائمتين ووتر الانعكاس يساوي ${t.h}`,
        preserveLtrCoordinates: true,
        data: {
          variant: "right-tri",
          labels: [`${t.a} + CD`, `${t.b}`, `${t.h}`],
          captionAr: "إيجاد الضلع المجهول بالانعكاس",
          captionEn: "Find unknown side via reflection",
        },
      },
      options,
      correctOptionId,
      parameters: { mode, a: t.a, b: t.b, h: t.h },
      summaryAr: `من علاقة الانعكاس (${t.a} + CD)² + ${t.b}² = ${t.h}²، إذن ${t.a} + CD = ${t.a + t.c} ومنه CD = ${t.c}.`,
      summaryEn: `(${t.a} + CD)² + ${t.b}² = ${t.h}² ⇒ CD = ${t.c}.`,
      stepsAr: [
        `أقصر مسار يساوي وتر مثلث قائم ساقاه BC = ${t.b} و (AB + CD).`,
        `إذن AB + CD = √(${t.h}² − ${t.b}²) = √${t.h * t.h - t.b * t.b} = ${t.a + t.c}.`,
        `ومنه CD = ${t.a + t.c} − ${t.a} = ${t.c}.`,
      ],
      stepsEn: [`CD = √(${t.h}² − ${t.b}²) − ${t.a} = ${t.c}.`],
      hintsAr: [
        `الانعكاس يحوّل أقصر مسار إلى وتر مثلث قائم.`,
        `احسب طول الساق الرأسية √(${t.h}² − ${t.b}²).`,
        `اطرح AB = ${t.a} من الناتج.`,
      ],
      hintsEn: [
        `Reflection gives a right triangle with hypotenuse ${t.h}.`,
        `Find the other leg √(${t.h}² − ${t.b}²).`,
        `Subtract ${t.a}.`,
      ],
    };
  },
  solve(p) {
    if (p.mode === "authentic") {
      const s = (p.a as number) + (p.c as number);
      const b = p.b as number;
      return String(Math.round(Math.sqrt(s * s + b * b)));
    }
    const h = p.h as number;
    const b = p.b as number;
    return String(Math.round(Math.sqrt(h * h - b * b)) - (p.a as number));
  },
});

// Source: Kangaroo KSA 2024 Student Q14
const KSA_L6_T4_06 = makeKangarooTemplate({
  templateId: "KSA-L6-T4-06",
  axis: "SPA",
  points: 4,
  build(rng) {
    const mode = rng.bool() ? "authentic" : "parallel";
    if (mode === "authentic") {
      const cfg = rng.pick([
        { n: 3, target: 27 }, // 2024 Q14 exact: 10
        { n: 3, target: 30 }, // 8*3 + 3*2 = 30 -> 11
        { n: 3, target: 33 }, // 8*3 + 4*2 + 1 = 33 -> 13
        { n: 4, target: 48 }, // half of 96: 8*3=24, rem 24 -> 12 edges => 20
        { n: 4, target: 36 }, // 8*3=24, rem 12 -> 6 edges => 14
        { n: 3, target: 25 }, // 8*3 + 1 = 25 -> 9
      ]);
      const ans = minBlackCubes(cfg.n, cfg.target);
      const totalSurface = 6 * cfg.n * cfg.n;
      const { options, correctOptionId } = buildFiveNumericOptions({
        rng,
        correct: ans,
        pedagogicalDistractors: [ans - 1, ans + 1, ans + 2, ans + 3, ans - 2],
        minAllowed: 6,
        maxAllowed: cfg.n * cfg.n * cfg.n,
      });
      return {
        scenarioId: "authentic-min-black-unit-cubes",
        promptAr: `لدى حمزة مكعبات وحدة بيضاء بالكامل وأخرى سوداء بالكامل، ويريد بناء مكعب كبير أبعاده ${cfg.n}×${cfg.n}×${cfg.n} (سطحه الخارجي يتألف من ${totalSurface} مربعاً صغيراً) بحيث يكون بالضبط ${cfg.target} مربعاً صغيراً على السطح الخارجي باللون الأسود. ما أصغر عدد ممكن من المكعبات السوداء التي يمكنه استخدامها؟`,
        promptEn: `Hamza builds a ${cfg.n}×${cfg.n}×${cfg.n} cube from all-black and all-white unit cubes so that exactly ${cfg.target} of the ${totalSurface} outer unit squares are black. What is the smallest number of black unit cubes he can use?`,
        visual: {
          component: "CubeNetView",
          rendererVersion: "1.0.0",
          ariaLabelAr: `شبكة أوجه مكعب ${cfg.n}×${cfg.n}×${cfg.n} سطحه الخارجي ${totalSurface} مربعاً`,
          preserveLtrCoordinates: true,
          data: {
            faces: [
              { c: 1, r: 0, label: `${cfg.n}×${cfg.n}`, fill: "#EEF2FF" },
              { c: 0, r: 1, label: `${cfg.n}×${cfg.n}`, fill: "#FEF3C7" },
              { c: 1, r: 1, label: `${cfg.target}■`, fill: "#C4B5FD" },
              { c: 2, r: 1, label: `${cfg.n}×${cfg.n}`, fill: "#FEF3C7" },
              { c: 3, r: 1, label: `${cfg.n}×${cfg.n}`, fill: "#EEF2FF" },
              { c: 1, r: 2, label: `${cfg.n}×${cfg.n}`, fill: "#EEF2FF" },
            ],
            captionAr: `السطح الكلي = ${totalSurface} — المطلوب أسود = ${cfg.target}`,
            captionEn: `Total surface = ${totalSurface} — Black needed = ${cfg.target}`,
          },
        },
        options,
        correctOptionId,
        parameters: { mode, n: cfg.n, target: cfg.target },
        summaryAr: `للتقليل من عدد المكعبات السوداء نبدأ بملء الرؤوس الـ 8 (كل رأس يُظهر 3 أوجه = 24)، ثم الحواف (وجهان لكل مكعب) ثم مراكز الأوجه، فنحتاج ${ans} مكعبات سوداء.`,
        summaryEn: `Use all 8 corners (3 faces each = 24), then edge cubes (2 each), then face centers → minimum ${ans} black cubes.`,
        stepsAr: [
          `نضع 8 مكعبات سوداء في الأركان فتُغطي 8 × 3 = 24 مربعاً أسود.`,
          `المتبقي = ${cfg.target} − 24 = ${cfg.target - 24} مربعاً أسود.`,
          `نغطي المتبقي بـ ${Math.floor((cfg.target - 24) / 2)} مكعبات على الحواف و ${(cfg.target - 24) % 2} في مراكز الأوجه، فالمجموع = ${ans}.`,
        ],
        stepsEn: [`8 corners (24) + ${Math.floor((cfg.target - 24) / 2)} edges + ${(cfg.target - 24) % 2} face = ${ans}.`],
        hintsAr: [
          `مكعب الركن يُظهر 3 مربعات على السطح، ومكعب الحافة يُظهر مربعين، ومركز الوجه مربعاً واحداً.`,
          `للحصول على أصغر عدد من المكعبات، املأ الأركان الثمانية أولاً (24 مربعاً).`,
          `كم مكعباً إضافياً يلزم لتغطية ${cfg.target - 24} مربعاً متبقياً؟`,
        ],
        hintsEn: [
          `Corners show 3 faces, edges show 2, face-centers show 1.`,
          `Fill all 8 corners first for 24 black squares.`,
          `Cover the remaining ${cfg.target - 24} squares using edges first.`,
        ],
      };
    }

    // Parallel: MAXIMUM black cubes in 3×3×3 or 4×4×4 cube with AT MOST maxSquares black outer unit squares
    const cfg = rng.pick([
      { n: 3, maxSq: 10 }, // 1 interior + 6 faces (6) + 2 edges (4) = 9
      { n: 3, maxSq: 14 }, // 1 + 6 + 4 = 11
      { n: 3, maxSq: 18 }, // 1 + 6 + 6 = 13
      { n: 4, maxSq: 28 }, // 8 interior + 24 faces (24) + 2 edges (4) = 34
      { n: 3, maxSq: 27 }, // 1 + 6 + 10 (20) + 0 (rem 1 -> cannot add corner!) wait check: 6 + 20 = 26 <= 27 -> 17
    ]);
    const ans = maxBlackCubes(cfg.n, cfg.maxSq);
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [ans - 1, ans + 1, ans - 2, ans + 2, ans + 3],
      minAllowed: 3,
      maxAllowed: cfg.n * cfg.n * cfg.n,
    });
    return {
      scenarioId: "parallel-max-black-unit-cubes",
      promptAr: `يريد حمزة بناء مكعب أبعاده ${cfg.n}×${cfg.n}×${cfg.n} من مكعبات وحدة بيضاء وسوداء بحيث لا يزيد عدد المربعات السوداء الظاهرة على السطح الخارجي عن ${cfg.maxSq} مربعاً. ما أكبر عدد ممكن من المكعبات السوداء التي يمكنه استخدامها؟`,
      promptEn: `Hamza builds a ${cfg.n}×${cfg.n}×${cfg.n} cube from black and white unit cubes so that at most ${cfg.maxSq} outer unit squares are black. What is the largest number of black unit cubes he can use?`,
      visual: {
        component: "CubeNetView",
        rendererVersion: "1.0.0",
        ariaLabelAr: `مكعب ${cfg.n}×${cfg.n}×${cfg.n} بحد أقصى ${cfg.maxSq} مربعاً أسود ظاهراً`,
        preserveLtrCoordinates: true,
        data: {
          faces: [
            { c: 1, r: 0, label: `${cfg.n}×${cfg.n}`, fill: "#EEF2FF" },
            { c: 0, r: 1, label: `${cfg.n}×${cfg.n}`, fill: "#ECFDF5" },
            { c: 1, r: 1, label: `≤ ${cfg.maxSq}■`, fill: "#FDE68A" },
            { c: 2, r: 1, label: `${cfg.n}×${cfg.n}`, fill: "#ECFDF5" },
            { c: 3, r: 1, label: `${cfg.n}×${cfg.n}`, fill: "#EEF2FF" },
            { c: 1, r: 2, label: `${cfg.n}×${cfg.n}`, fill: "#EEF2FF" },
          ],
          captionAr: `تعظيم المكعبات السوداء (الظاهر ≤ ${cfg.maxSq})`,
          captionEn: `Maximize black cubes (visible ≤ ${cfg.maxSq})`,
        },
      },
      options,
      correctOptionId,
      parameters: { mode, n: cfg.n, maxSq: cfg.maxSq },
      summaryAr: `نبدأ بالمكعبات المخفية داخل المكعب (${(cfg.n - 2) ** 3}) ثم مراكز الأوجه (وجه ظاهر واحد) ثم الحواف (وجهان)، فيكون أكبر عدد هو ${ans}.`,
      summaryEn: `Pack hidden interior cubes first (${(cfg.n - 2) ** 3}), then 1-face centers, then 2-face edges → max ${ans}.`,
      stepsAr: [
        `المكعبات الداخلية المخفية لا تُظهر أيّ وجه، وعددها (${cfg.n}−2)³ = ${(cfg.n - 2) ** 3}.`,
        `نضيف مكعبات مراكز الأوجه (كل منها يستهلك مربعاً واحداً من الحد ${cfg.maxSq}) ثم الحواف (مربعان لكل مكعب).`,
        `إجمالي أكبر عدد ممكن من المكعبات السوداء = ${ans}.`,
      ],
      stepsEn: [`Interior + face centers + affordable edges = ${ans}.`],
      hintsAr: [
        `لا تنسَ المكعبات المخفية تماماً في قلب المكعب الكبير!`,
        `بعد المخفية، استخدم المكعبات التي تُظهر وجهاً واحداً فقط قبل مكعبات الحواف.`,
        `اجمع عدد المكعبات من كل طبقة دون تجاوز ${cfg.maxSq} وجهاً ظاهراً.`,
      ],
      hintsEn: [
        `Don't forget hidden interior cubes with 0 visible faces!`,
        `Next use 1-face center cubes, then 2-face edge cubes.`,
        `Keep total visible black squares ≤ ${cfg.maxSq}.`,
      ],
    };
  },
  solve(p) {
    if (p.mode === "authentic") {
      return String(minBlackCubes(p.n as number, p.target as number));
    }
    return String(maxBlackCubes(p.n as number, p.maxSq as number));
  },
});

// Source: Kangaroo KSA 2024 Student Q18
const KSA_L6_T4_07 = makeKangarooTemplate({
  templateId: "KSA-L6-T4-07",
  axis: "COM",
  points: 4,
  build(rng) {
    const mode = rng.bool() ? "authentic" : "parallel";
    if (mode === "authentic") {
      const k = rng.pick([1, 2, 3, 4, 5]);
      const digitsList = Array.from({ length: k }, (_, i) => i + 1);
      const ans = 900 - (9 - k) * (10 - k) * (10 - k);
      const { options, correctOptionId } = buildFiveNumericOptions({
        rng,
        correct: ans,
        pedagogicalDistractors: [
          (9 - k) * (10 - k) * (10 - k),
          900 - (10 - k) ** 3,
          1000 - (10 - k) ** 3,
          ans - 49,
          ans + 49,
        ],
        minAllowed: 100,
        maxAllowed: 899,
      });
      const digitsAr = digitsList.join(" أو ");
      const digitsEn = digitsList.join(" or ");
      return {
        scenarioId: "authentic-3digit-contains-nonzero",
        promptAr: `كم عدد الأعداد المكوّنة من ثلاث منازل والتي تحتوي على أحد الأرقام ${digitsAr} مرةً واحدةً على الأقل؟`,
        promptEn: `How many three-digit numbers contain at least one of the digits ${digitsEn}?`,
        visual: {
          component: "NumberTiles",
          rendererVersion: "1.0.0",
          ariaLabelAr: `الأرقام المطلوب ظهور أحدها على الأقل: ${digitsAr}`,
          preserveLtrCoordinates: true,
          data: {
            tiles: [
              ...digitsList.map((d) => ({ text: String(d), tone: "purple" as const })),
              { text: "في 100..999", tone: "amber" as const },
            ],
            captionAr: "العدّ بالمتممة (900 − الممنوعة)",
            captionEn: "Complementary counting",
          },
        },
        options,
        correctOptionId,
        parameters: { mode, k },
        summaryAr: `العدد الكلي 900، وعدد الأعداد الخالية تماماً من هذه الأرقام هو ${9 - k} × ${10 - k} × ${10 - k} = ${(9 - k) * (10 - k) ** 2}، فيكون المطلوب ${ans}.`,
        summaryEn: `900 − ${9 - k}×${10 - k}×${10 - k} = ${ans}.`,
        stepsAr: [
          `عدد جميع الأعداد ذات الثلاث منازل = 9 × 10 × 10 = 900.`,
          `للأعداد التي لا تحتوي أيّاً من الأرقام الـ ${k}: للمئات ${9 - k} خيارات (باستثناء الصفر والأرقام الـ ${k})، وللعشرات والآحاد ${10 - k} خيارات لكل منهما.`,
          `العدد المطلوب = 900 − ${9 - k} × ${10 - k}² = 900 − ${(9 - k) * (10 - k) ** 2} = ${ans}.`,
        ],
        stepsEn: [`900 − ${9 - k}·${10 - k}² = ${ans}.`],
        hintsAr: [
          `الأسهل هو حساب الأعداد التي لا تحتوي أيّاً من هذه الأرقام ثم طرحها من 900.`,
          `تذكّر أن خانة المئات لا يمكن أن تكون صفراً!`,
          `احسب 900 − (${9 - k} × ${10 - k} × ${10 - k}).`,
        ],
        hintsEn: [
          `Use complementary counting from 900.`,
          `Remember the hundreds digit cannot be 0.`,
          `Compute 900 − (${9 - k} × ${10 - k} × ${10 - k}).`,
        ],
      };
    }

    // Parallel: target set INCLUDES 0 (e.g. {0}, {0,1}, {0,1,2}, {0,1,2,3}, {0,1,2,3,4})
    const k = rng.pick([1, 2, 3, 4, 5]);
    const digitsList = Array.from({ length: k }, (_, i) => i);
    const ans = 900 - (10 - k) ** 3;
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [
        (10 - k) ** 3,
        900 - (9 - k) * (10 - k) ** 2,
        1000 - (10 - k) ** 3,
        ans - 50,
        ans + 50,
      ],
      minAllowed: 100,
      maxAllowed: 899,
    });
    const digitsAr = digitsList.join(" أو ");
    const digitsEn = digitsList.join(" or ");
    return {
      scenarioId: "parallel-3digit-contains-with-zero",
      promptAr: `كم عدد الأعداد المكوّنة من ثلاث منازل والتي تحتوي على أحد الأرقام ${digitsAr} مرةً واحدةً على الأقل؟`,
      promptEn: `How many three-digit numbers contain at least one of the digits ${digitsEn}?`,
      visual: {
        component: "NumberTiles",
        rendererVersion: "1.0.0",
        ariaLabelAr: `الأرقام بما فيها الصفر: ${digitsAr}`,
        preserveLtrCoordinates: true,
        data: {
          tiles: [
            ...digitsList.map((d) => ({ text: String(d), tone: "emerald" as const })),
            { text: "في 100..999", tone: "amber" as const },
          ],
          captionAr: "الصفر ضمن الأرقام المستهدفة",
          captionEn: "Zero included in target digits",
        },
      },
      options,
      correctOptionId,
      parameters: { mode, k },
      summaryAr: `لأن الصفر مستبعد بالفعل في المتممة، يكون لكل منزلة ${10 - k} خيارات، فيكون المطلوب 900 − ${10 - k}³ = ${ans}.`,
      summaryEn: `Since 0 is already excluded in the complement, each of the 3 digits has ${10 - k} choices: 900 − ${10 - k}³ = ${ans}.`,
      stepsAr: [
        `الأعداد الخالية من الأرقام الـ ${k} (بما فيها الصفر) لها ${10 - k} خيارات في كل خانة من الخانات الثلاث.`,
        `عددها = ${10 - k}³ = ${(10 - k) ** 3}.`,
        `العدد المطلوب = 900 − ${(10 - k) ** 3} = ${ans}.`,
      ],
      stepsEn: [`900 − ${10 - k}³ = ${ans}.`],
      hintsAr: [
        `احسب الأعداد الخالية من الأرقام ${digitsAr} واطرحها من 900.`,
        `بما أن الصفر محذوف أصلاً، كم خياراً يتاح لخانة المئات؟`,
        `احسب 900 − ${10 - k}³.`,
      ],
      hintsEn: [
        `Count 3-digit numbers avoiding ${digitsEn}.`,
        `Since 0 is already forbidden, all 3 positions have ${10 - k} choices.`,
        `Compute 900 − ${10 - k}³.`,
      ],
    };
  },
  solve(p) {
    const k = p.k as number;
    return p.mode === "authentic"
      ? String(900 - (9 - k) * (10 - k) * (10 - k))
      : String(900 - (10 - k) * (10 - k) * (10 - k));
  },
});

// Source: Kangaroo KSA 2024 Student Q20
const KSA_L6_T4_08 = makeKangarooTemplate({
  templateId: "KSA-L6-T4-08",
  axis: "TIM",
  points: 4,
  build(rng) {
    const mode = rng.bool() ? "authentic" : "parallel";
    if (mode === "authentic") {
      const cfg = rng.pick([
        { a: 4, b: 5, k: 3 }, // 40/11 (2024 Q20 exact!)
        { a: 3, b: 4, k: 2 }, // 12/5
        { a: 4, b: 5, k: 2 }, // 20/6 = 10/3
        { a: 3, b: 5, k: 3 }, // 30/12 = 5/2
        { a: 5, b: 6, k: 3 }, // 60/13
        { a: 4, b: 7, k: 2 }, // 28/10 = 14/5
      ]);
      const num = cfg.a * cfg.b * (cfg.k - 1);
      const den = cfg.k * cfg.b - cfg.a;
      const ans = fmtFrac(num, den);
      const cands = [
        fmtFrac(num + cfg.a, den),
        fmtFrac(num, den + 1),
        fmtFrac(cfg.a * cfg.b, cfg.a + cfg.b),
        String(cfg.a - 1),
        fmtFrac(num + 5, den + 2),
        fmtFrac(cfg.a * cfg.b * cfg.k, cfg.k * cfg.b + cfg.a),
      ];
      const { options, correctOptionId } = buildFiveChoiceOptions({
        rng,
        correct: { canonicalValue: ans, labelAr: ans, labelEn: ans },
        distractors: cands
          .filter((c) => c !== ans)
          .map((c) => ({ canonicalValue: c, labelAr: c, labelEn: c })),
      });
      const multAr = cfg.k === 2 ? "ضعف" : `${cfg.k} أمثال`;
      return {
        scenarioId: "authentic-burning-candles-hours",
        promptAr: `أشعلنا شمعتين لهما الطول نفسه في الوقت نفسه، وكلٌّ منهما تحترق بمعدل ثابت خاص بها. إذا كانت إحداهما تحترق تماماً خلال ${arCount(cfg.a, AR_NOUNS.hour)} والأخرى تحترق تماماً خلال ${arCount(cfg.b, AR_NOUNS.hour)}، فبعد كم ساعةً من بدء احتراقهما يصبح طول إحداهما ${multAr} طول الأخرى؟`,
        promptEn: `Two candles of equal length start burning simultaneously at constant rates; one burns down in ${cfg.a} hours and the other in ${cfg.b} hours. After how many hours will one candle be ${cfg.k} times as long as the other?`,
        visual: {
          component: "MathCard",
          rendererVersion: "1.0.0",
          ariaLabelAr: `معادلة احتراق شمعتين خلال ${cfg.a} و ${cfg.b} ساعات`,
          preserveLtrCoordinates: true,
          data: {
            badgeAr: "معدلات الاحتراق المتزامن",
            badgeEn: "Burning Candles Rate Equation",
            lines: [`1 − t/${cfg.b} = ${cfg.k}(1 − t/${cfg.a})`, `t = ?`],
          },
        },
        options,
        correctOptionId,
        parameters: { mode, a: cfg.a, b: cfg.b, k: cfg.k },
        summaryAr: `بحلّ المعادلة 1 − t/${cfg.b} = ${cfg.k}(1 − t/${cfg.a}) نجد t = ${cfg.a}×${cfg.b}×(${cfg.k}−1) / (${cfg.k}×${cfg.b}−${cfg.a}) = ${ans} ساعة.`,
        summaryEn: `Solving 1 − t/${cfg.b} = ${cfg.k}(1 − t/${cfg.a}) yields t = ${ans} hours.`,
        stepsAr: [
          `بعد t ساعة يكون طول الأسرع (1 − t/${cfg.a}) وطول الأبطأ (1 − t/${cfg.b}).`,
          `نضع 1 − t/${cfg.b} = ${cfg.k}(1 − t/${cfg.a}) ونضرب في ${cfg.a * cfg.b}.`,
          `نحصل على (${cfg.k * cfg.b} − ${cfg.a})t = ${cfg.a * cfg.b * (cfg.k - 1)}، ومنه t = ${ans}.`,
        ],
        stepsEn: [`t = ${num}/${den} = ${ans} hours.`],
        hintsAr: [
          `افرض الطول الأصلي لكل شمعة يساوي 1.`,
          `بعد t ساعة، المتبقي من الأولى (1 − t/${cfg.a}) ومن الثانية (1 − t/${cfg.b}).`,
          `اجعل المتبقي من الأبطأ يساوي ${cfg.k} أمثال المتبقي من الأسرع.`,
        ],
        hintsEn: [
          `Set initial length to 1.`,
          `Remaining lengths are 1 − t/${cfg.a} and 1 − t/${cfg.b}.`,
          `Solve 1 − t/${cfg.b} = ${cfg.k}(1 − t/${cfg.a}).`,
        ],
      };
    }

    // Parallel: clean integer minutes!
    const cfg = rng.pick([
      { a: 3, b: 4, k: 2 },  // 12/5 h = 144 min
      { a: 4, b: 6, k: 2 },  // 24/8 h = 180 min
      { a: 3, b: 6, k: 3 },  // 36/15 h = 144 min
      { a: 2, b: 3, k: 2 },  // 6/4 h = 90 min
      { a: 3, b: 5, k: 3 },  // 30/12 h = 150 min
      { a: 4, b: 8, k: 3 },  // 64/20 h = 192 min
    ]);
    const mins = Math.round((60 * cfg.a * cfg.b * (cfg.k - 1)) / (cfg.k * cfg.b - cfg.a));
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: mins,
      pedagogicalDistractors: [mins - 12, mins + 12, mins - 24, mins + 18, mins + 30],
      minAllowed: 30,
      maxAllowed: 300,
      formatAr: (n) => `${n} دقيقةً`,
      formatEn: (n) => `${n} min`,
    });
    const multAr = cfg.k === 2 ? "ضعف" : `${cfg.k} أمثال`;
    return {
      scenarioId: "parallel-burning-candles-minutes",
      promptAr: `أُشعلت شمعتان متساويتان في الطول معاً؛ تحترق الأولى تماماً في ${arCount(cfg.a, AR_NOUNS.hour)} والثانية في ${arCount(cfg.b, AR_NOUNS.hour)}. بعد كم دقيقةً يصبح طول الثانية ${multAr} طول الأولى؟`,
      promptEn: `Two equal-length candles are lit together; the first burns completely in ${cfg.a} hours and the second in ${cfg.b} hours. After how many minutes is the second ${cfg.k} times as long as the first?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `حساب زمن احتراق الشمعتين بالدقائق`,
        preserveLtrCoordinates: true,
        data: {
          badgeAr: "التحويل إلى الدقائق",
          badgeEn: "Burning Candles in Minutes",
          lines: [`1 − t/${cfg.b} = ${cfg.k}(1 − t/${cfg.a})`, `60 · t = ? min`],
        },
      },
      options,
      correctOptionId,
      parameters: { mode, a: cfg.a, b: cfg.b, k: cfg.k },
      summaryAr: `الزمن بالساعات هو ${fmtFrac(cfg.a * cfg.b * (cfg.k - 1), cfg.k * cfg.b - cfg.a)} ساعة، وبالضرب في 60 نحصل على ${mins} دقيقةً.`,
      summaryEn: `Time in hours is ${fmtFrac(cfg.a * cfg.b * (cfg.k - 1), cfg.k * cfg.b - cfg.a)}, which equals ${mins} minutes.`,
      stepsAr: [
        `نحلّ 1 − t/${cfg.b} = ${cfg.k}(1 − t/${cfg.a}) فنجد t = ${fmtFrac(cfg.a * cfg.b * (cfg.k - 1), cfg.k * cfg.b - cfg.a)} ساعة.`,
        `نحوّل إلى دقائق بالضرب في 60: ${mins} دقيقةً.`,
      ],
      stepsEn: [`t × 60 = ${mins} min.`],
      hintsAr: [
        `أوجد الزمن بالساعات أولاً من 1 − t/${cfg.b} = ${cfg.k}(1 − t/${cfg.a}).`,
        `اضرب الناتج في 60 لتحويله إلى دقائق.`,
        `تحقّق من اختصار المقام مع العدد 60.`,
      ],
      hintsEn: [
        `Solve for t in hours first.`,
        `Multiply by 60 to convert to minutes.`,
        `Simplify the fraction cleanly.`,
      ],
    };
  },
  solve(p) {
    const a = p.a as number;
    const b = p.b as number;
    const k = p.k as number;
    const num = a * b * (k - 1);
    const den = k * b - a;
    return p.mode === "authentic" ? fmtFrac(num, den) : String(Math.round((60 * num) / den));
  },
});

// Source: Kangaroo KSA 2023 Student Q13
const KSA_L6_T4_09 = makeKangarooTemplate({
  templateId: "KSA-L6-T4-09",
  axis: "NUM",
  points: 4,
  build(rng) {
    const mode = rng.bool() ? "authentic" : "parallel";
    if (mode === "authentic") {
      const cfg = rng.pick([
        { p: 3, c: 2, d: 4 },  // 2023 Q13 exact: x0=-2, y0=8 -> sum=6
        { p: 4, c: 2, d: 1 },  // x0=-2, y0=-8+16+1=9 -> sum=7
        { p: 5, c: 3, d: 2 },  // x0=-3, y0=-27+45+2=20 -> sum=17
        { p: 2, c: 1, d: 7 },  // x0=-1, y0=-1+2+7=8 -> sum=7
        { p: 4, c: 3, d: 5 },  // x0=-3, y0=-27+36+5=14 -> sum=11
        { p: 3, c: 1, d: 9 },  // x0=-1, y0=-1+3+9=11 -> sum=10
      ]);
      const x0 = -cfg.c;
      const y0 = x0 * x0 * x0 + cfg.p * x0 * x0 + cfg.d;
      const ans = x0 + y0;
      const { options, correctOptionId } = buildFiveNumericOptions({
        rng,
        correct: ans,
        pedagogicalDistractors: [y0, y0 - x0, ans + 2, ans - 2, cfg.d],
        minAllowed: -10,
        maxAllowed: 40,
      });
      return {
        scenarioId: "authentic-cubic-fixed-point-sum",
        promptAr: `منحنيات الدوال y = x³ + ${cfg.p}x² + ax + ${cfg.c}a + ${cfg.d} تمرّ جميعها بالنقطة الثابتة نفسها مهما كانت قيمة a. ما مجموع إحداثيَي هذه النقطة؟`,
        promptEn: `The graphs of y = x³ + ${cfg.p}x² + ax + ${cfg.c}a + ${cfg.d} all pass through the same fixed point regardless of a. What is the sum of the coordinates of that point?`,
        visual: {
          component: "MathCard",
          rendererVersion: "1.0.0",
          ariaLabelAr: `عائلة منحنيات تكعيبية تعتمد على الوسيط a`,
          preserveLtrCoordinates: true,
          data: {
            badgeAr: "النقطة الثابتة لعائلة دوال",
            badgeEn: "Fixed Point of a Function Family",
            lines: [`y = x³ + ${cfg.p}x² + a(x + ${cfg.c}) + ${cfg.d}`, `x₀ + y₀ = ?`],
          },
        },
        options,
        correctOptionId,
        parameters: { mode, p: cfg.p, c: cfg.c, d: cfg.d },
        summaryAr: `لإلغاء أثر a نضع x + ${cfg.c} = 0 أي x₀ = ${x0}، فيكون y₀ = ${y0}، ومجموع الإحداثيين ${x0} + ${y0} = ${ans}.`,
        summaryEn: `Setting x + ${cfg.c} = 0 eliminates a: (${x0}, ${y0}) has coordinate sum ${ans}.`,
        stepsAr: [
          `نجمع حدود a معاً: y = x³ + ${cfg.p}x² + a(x + ${cfg.c}) + ${cfg.d}.`,
          `تختفي a عند x = ${x0}، وعندها y = (${x0})³ + ${cfg.p}(${x0})² + ${cfg.d} = ${y0}.`,
          `مجموع الإحداثيين = ${x0} + ${y0} = ${ans}.`,
        ],
        stepsEn: [`Fixed point (${x0}, ${y0}) → sum = ${ans}.`],
        hintsAr: [
          `أخرج a عاملاً مشتركاً من الحدود التي تحتوي عليه: a(x + ${cfg.c}).`,
          `ما قيمة x التي تجعل معامل a يساوي صفراً؟`,
          `عوّض بهذه القيمة لحساب y ثم اجمع x + y.`,
        ],
        hintsEn: [
          `Factor out a: a(x + ${cfg.c}).`,
          `Set x + ${cfg.c} = 0 to eliminate a.`,
          `Evaluate y at x = ${x0} and add x + y.`,
        ],
      };
    }

    // Parallel: quadratic family y = 2x² - ax + c*a + d -> fixed at x = c, ask for y0
    const cfg = rng.pick([
      { p: 2, c: 3, d: 5 },  // x0=3, y0=18+5=23
      { p: 3, c: 2, d: 7 },  // x0=2, y0=12+7=19
      { p: 2, c: 4, d: -3 }, // x0=4, y0=32-3=29
      { p: 1, c: 5, d: 4 },  // x0=5, y0=25+4=29
      { p: 3, c: 3, d: -2 }, // x0=3, y0=27-2=25
    ]);
    const y0 = cfg.p * cfg.c * cfg.c + cfg.d;
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: y0,
      pedagogicalDistractors: [y0 + cfg.c, y0 - cfg.c, cfg.p * cfg.c + cfg.d, y0 + 2, y0 - 2],
      minAllowed: 5,
      maxAllowed: 60,
    });
    const dStr = cfg.d >= 0 ? `+ ${cfg.d}` : `− ${Math.abs(cfg.d)}`;
    return {
      scenarioId: "parallel-quadratic-fixed-y",
      promptAr: `تمرّ جميع منحنيات الدوال y = ${cfg.p === 1 ? "" : cfg.p}x² − ax + ${cfg.c}a ${dStr} بنقطة ثابتة واحدة مهما تغيّرت قيمة الوسيط a. ما الإحداثي الصادي (y) لهذه النقطة؟`,
      promptEn: `All curves y = ${cfg.p === 1 ? "" : cfg.p}x² − ax + ${cfg.c}a ${dStr} pass through one fixed point for every real a. What is the y-coordinate of this point?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `عائلة قطوع مكافئة تعتمد على الوسيط a`,
        preserveLtrCoordinates: true,
        data: {
          badgeAr: "النقطة الثابتة للقطع المكافئ",
          badgeEn: "Fixed Point of Parabolas",
          lines: [`y = ${cfg.p === 1 ? "" : cfg.p}x² + a(${cfg.c} − x) ${dStr}`, `y₀ = ?`],
        },
      },
      options,
      correctOptionId,
      parameters: { mode, p: cfg.p, c: cfg.c, d: cfg.d },
      summaryAr: `يتلاشى أثر a عند x = ${cfg.c}، وبالتعويض نحصل على y₀ = ${cfg.p}(${cfg.c})² ${dStr} = ${y0}.`,
      summaryEn: `At x = ${cfg.c}, the a-term vanishes, giving y₀ = ${y0}.`,
      stepsAr: [
        `نكتب المعادلة على الصورة y = ${cfg.p === 1 ? "" : cfg.p}x² + a(${cfg.c} − x) ${dStr}.`,
        `عند x = ${cfg.c} يختفي الوسيط a تماماً.`,
        `إذن y₀ = ${cfg.p} × ${cfg.c * cfg.c} ${dStr} = ${y0}.`,
      ],
      stepsEn: [`Substitute x = ${cfg.c} → y₀ = ${y0}.`],
      hintsAr: [
        `اجمع الحدود التي تحتوي على a: a(${cfg.c} − x).`,
        `اجعل معامل a صفراً لتحصل على x.`,
        `عوّض x = ${cfg.c} في المعادلة.`,
      ],
      hintsEn: [
        `Group the a-terms as a(${cfg.c} − x).`,
        `Set ${cfg.c} − x = 0.`,
        `Evaluate y at x = ${cfg.c}.`,
      ],
    };
  },
  solve(p) {
    const pv = p.p as number;
    const c = p.c as number;
    const d = p.d as number;
    if (p.mode === "authentic") {
      const x0 = -c;
      const y0 = x0 * x0 * x0 + pv * x0 * x0 + d;
      return String(x0 + y0);
    }
    return String(pv * c * c + d);
  },
});

// Source: Kangaroo KSA 2023 Student Q20
const KSA_L6_T4_10 = makeKangarooTemplate({
  templateId: "KSA-L6-T4-10",
  axis: "NUM",
  points: 4,
  build(rng) {
    const mode = rng.bool() ? "authentic" : "parallel";
    if (mode === "authentic") {
      const cfg = rng.pick([
        { a: 20, b: 23, c: 10, d: 20 }, // 2023 Q20 exact: 504 - 231 = 273
        { a: 15, b: 18, c: 10, d: 12 }, // 16*19 - 11*13 = 304 - 143 = 161
        { a: 12, b: 14, c: 8, d: 10 },  // 13*15 - 9*11 = 195 - 99 = 96
        { a: 18, b: 20, c: 12, d: 15 }, // 19*21 - 13*16 = 399 - 208 = 191
        { a: 14, b: 19, c: 9, d: 14 },  // 15*20 - 10*15 = 300 - 150 = 150
        { a: 16, b: 15, c: 11, d: 10 }, // 17*16 - 12*11 = 272 - 132 = 140
      ]);
      const ans = (cfg.a + 1) * (cfg.b + 1) - (cfg.c + 1) * (cfg.d + 1);
      const { options, correctOptionId } = buildFiveNumericOptions({
        rng,
        correct: ans,
        pedagogicalDistractors: [
          cfg.a * cfg.b - cfg.c * cfg.d,
          (cfg.a - cfg.c) * (cfg.b - cfg.d),
          ans + (cfg.b + 1),
          ans - (cfg.a + 1),
          (cfg.a + 1) * (cfg.b + 1),
        ],
        minAllowed: 20,
        maxAllowed: 600,
      });
      return {
        scenarioId: "authentic-divisor-set-difference",
        promptAr: `كم عدد القواسم الصحيحة الموجبة للعدد 2${sup(cfg.a)} · 3${sup(cfg.b)} وليست قواسم للعدد 2${sup(cfg.c)} · 3${sup(cfg.d)}؟`,
        promptEn: `How many positive integers are factors of 2${sup(cfg.a)} · 3${sup(cfg.b)} but are not factors of 2${sup(cfg.c)} · 3${sup(cfg.d)}?`,
        visual: {
          component: "MathCard",
          rendererVersion: "1.0.0",
          ariaLabelAr: `الفرق بين عدد قواسم عددين محللين إلى عوامل أولية`,
          preserveLtrCoordinates: true,
          data: {
            badgeAr: "دالة عدد القواسم τ(n)",
            badgeEn: "Divisor Count Difference",
            lines: [`A = 2${sup(cfg.a)} · 3${sup(cfg.b)}`, `B = 2${sup(cfg.c)} · 3${sup(cfg.d)}`],
          },
        },
        options,
        correctOptionId,
        parameters: { mode, a: cfg.a, b: cfg.b, c: cfg.c, d: cfg.d },
        summaryAr: `بما أن كل قاسم لـ B هو قاسم لـ A، فإن المطلوب (${cfg.a}+1)(${cfg.b}+1) − (${cfg.c}+1)(${cfg.d}+1) = ${(cfg.a + 1) * (cfg.b + 1)} − ${(cfg.c + 1) * (cfg.d + 1)} = ${ans}.`,
        summaryEn: `Since B | A, the count is (${cfg.a}+1)(${cfg.b}+1) − (${cfg.c}+1)(${cfg.d}+1) = ${ans}.`,
        stepsAr: [
          `عدد قواسم A = (${cfg.a} + 1)(${cfg.b} + 1) = ${(cfg.a + 1) * (cfg.b + 1)}.`,
          `عدد قواسم B = (${cfg.c} + 1)(${cfg.d} + 1) = ${(cfg.c + 1) * (cfg.d + 1)}، وجميعها قواسم لـ A.`,
          `الفرق = ${(cfg.a + 1) * (cfg.b + 1)} − ${(cfg.c + 1) * (cfg.d + 1)} = ${ans}.`,
        ],
        stepsEn: [`${(cfg.a + 1) * (cfg.b + 1)} − ${(cfg.c + 1) * (cfg.d + 1)} = ${ans}.`],
        hintsAr: [
          `تحقّق أولاً أن العدد الثاني يقسم العدد الأول تماماً.`,
          `عدد قواسم 2ᵐ · 3ⁿ يساوي (m + 1)(n + 1).`,
          `اطرح عدد قواسم العدد الثاني من عدد قواسم العدد الأول.`,
        ],
        hintsEn: [
          `Notice the second number divides the first.`,
          `Number of divisors of 2ᵐ·3ⁿ is (m + 1)(n + 1).`,
          `Subtract the two counts.`,
        ],
      };
    }

    // Parallel: count EVEN divisors (or divisors of 2^a · 3^b · 5^e that are NOT odd) = a * (b + 1) * (e + 1)
    const cfg = rng.pick([
      { a: 6, b: 5, e: 4 }, // 6*6*5 = 180
      { a: 5, b: 4, e: 3 }, // 5*5*4 = 100
      { a: 7, b: 3, e: 4 }, // 7*4*5 = 140
      { a: 4, b: 6, e: 5 }, // 4*7*6 = 168
      { a: 8, b: 4, e: 2 }, // 8*5*3 = 120
    ]);
    const ans = cfg.a * (cfg.b + 1) * (cfg.e + 1);
    const total = (cfg.a + 1) * (cfg.b + 1) * (cfg.e + 1);
    const odd = (cfg.b + 1) * (cfg.e + 1);
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [total, odd, cfg.a * cfg.b * cfg.e, ans + odd, ans - odd],
      minAllowed: 20,
      maxAllowed: 300,
    });
    return {
      scenarioId: "parallel-even-divisors-count",
      promptAr: `كم عدد القواسم الصحيحة الموجبة الزوجية للعدد 2${sup(cfg.a)} · 3${sup(cfg.b)} · 5${sup(cfg.e)}؟`,
      promptEn: `How many positive even divisors does 2${sup(cfg.a)} · 3${sup(cfg.b)} · 5${sup(cfg.e)} have?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `حساب القواسم الزوجية لعدد محلل إلى عوامله الأولية`,
        preserveLtrCoordinates: true,
        data: {
          badgeAr: "القواسم الزوجية لعدد",
          badgeEn: "Even Divisors Count",
          lines: [`N = 2${sup(cfg.a)} · 3${sup(cfg.b)} · 5${sup(cfg.e)}`, `τ_even(N) = ?`],
        },
      },
      options,
      correctOptionId,
      parameters: { mode, a: cfg.a, b: cfg.b, e: cfg.e },
      summaryAr: `للقاسم الزوجي يجب أن يكون أسّ العدد 2 بين 1 و ${cfg.a} (${cfg.a} خيارات)، فيكون عددها ${cfg.a}×(${cfg.b}+1)×(${cfg.e}+1) = ${ans}.`,
      summaryEn: `Exponent of 2 ranges from 1 to ${cfg.a}, giving ${cfg.a}·(${cfg.b}+1)·(${cfg.e}+1) = ${ans}.`,
      stepsAr: [
        `أيّ قاسم زوجي يأخذ الصورة 2ⁱ · 3ʲ · 5ᵏ حيث 1 ≤ i ≤ ${cfg.a} و 0 ≤ j ≤ ${cfg.b} و 0 ≤ k ≤ ${cfg.e}.`,
        `عدد الخيارات = ${cfg.a} × ${cfg.b + 1} × ${cfg.e + 1} = ${ans}.`,
      ],
      stepsEn: [`${cfg.a} × ${cfg.b + 1} × ${cfg.e + 1} = ${ans}.`],
      hintsAr: [
        `القاسم الزوجي يجب أن يحتوي على العامل 2 مرةً واحدةً على الأقل.`,
        `كم خياراً متاحاً لأسّ 2 (من 1 إلى ${cfg.a})؟`,
        `اضرب ${cfg.a} × (${cfg.b}+1) × (${cfg.e}+1).`,
      ],
      hintsEn: [
        `An even divisor must include at least one factor of 2.`,
        `How many choices for the exponent of 2?`,
        `Multiply ${cfg.a} × (${cfg.b}+1) × (${cfg.e}+1).`,
      ],
    };
  },
  solve(p) {
    if (p.mode === "authentic") {
      return String(
        ((p.a as number) + 1) * ((p.b as number) + 1) -
          ((p.c as number) + 1) * ((p.d as number) + 1)
      );
    }
    return String((p.a as number) * ((p.b as number) + 1) * ((p.e as number) + 1));
  },
});

// Source: Kangaroo KSA 2023 Student Q16
const KSA_L6_T4_11 = makeKangarooTemplate({
  templateId: "KSA-L6-T4-11",
  axis: "LOG",
  points: 4,
  build(rng) {
    const mode = rng.bool() ? "authentic" : "parallel";
    const n = rng.pick([15, 18, 20, 22, 23, 27, 30, 31]);
    const maxCamels = 2 * Math.floor(n / 4) + (n % 4 === 3 ? 1 : 0);
    const minKangaroos = n - maxCamels;

    if (mode === "authentic") {
      const { options, correctOptionId } = buildFiveNumericOptions({
        rng,
        correct: maxCamels,
        pedagogicalDistractors: [
          maxCamels - 1,
          maxCamels + 1,
          Math.floor(n / 2) + 1,
          maxCamels - 2,
          maxCamels + 2,
        ],
        minAllowed: 2,
        maxAllowed: n - 2,
      });
      return {
        scenarioId: "authentic-max-camels-row",
        promptAr: `يقف ${n} حيواناً في صفٍّ واحد، كل حيوان إما جمل أو كنغر. كل حيوان في الصف يجاوره كنغر واحد على الأقل. ما أكبر عدد ممكن من الجمال في هذا الصف؟`,
        promptEn: `There are ${n} animals standing in a row, each either a camel or a kangaroo. Every animal has at least one neighbor who is a kangaroo. What is the largest possible number of camels in the row?`,
        visual: {
          component: "NumberTiles",
          rendererVersion: "1.0.0",
          ariaLabelAr: `نمط صف من الجمال والكناغر عددها ${n}`,
          preserveLtrCoordinates: true,
          data: {
            tiles: [
              { text: "C", tone: "amber" },
              { text: "K", tone: "purple" },
              { text: "K", tone: "purple" },
              { text: "C", tone: "amber" },
              { text: "...", tone: "slate" },
              { text: `N = ${n}`, tone: "emerald" },
            ],
            captionAr: "ممنوع CCC وممنوع CKC",
            captionEn: "Forbidden: CCC and CKC",
          },
        },
        options,
        correctOptionId,
        parameters: { mode, n },
        summaryAr: `كل كتلة من الكناغر طولها ≥ 2، وبين كل كتلتين جملان على الأكثر وجمل واحد على الأكثر عند الطرفين، فيكون أكبر عدد للجمال 2⌊${n}/4⌋ + (${n}%4=3 ? 1 : 0) = ${maxCamels}.`,
        summaryEn: `Grouping into CKKC blocks yields at most ${maxCamels} camels.`,
        stepsAr: [
          `لأن كل كنغر يحتاج جاراً كنغراً، تظهر الكناغر في مجموعات حجم كل منها 2 على الأقل.`,
          `بين كل أربعة حيوانات متجاورة يوجد جملان على الأكثر (نمط CKKC).`,
          `بتقسيم ${n} إلى أربعات: ${n} = 4×${Math.floor(n / 4)} + ${n % 4}، فيكون أقصى عدد للجمال = ${maxCamels}.`,
        ],
        stepsEn: [`Max camels for N = ${n} is ${maxCamels}.`],
        hintsAr: [
          `لاحظ أن الكنغر نفسه يجب أن يجاوره كنغر آخر، فلا يجوز وجود CKC!`,
          `قسّم الصف إلى مجموعات من 4 حيوانات متتالية: كم جملاً يمكن وضعه في كل مجموعة؟`,
          `ادرس باقي قسمة ${n} على 4 في نهاية الصف.`,
        ],
        hintsEn: [
          `Even a kangaroo needs a kangaroo neighbor, so CKC is forbidden!`,
          `Every block of 4 has at most 2 camels (CKKC).`,
          `Check the remainder ${n} mod 4 at the end of the row.`,
        ],
      };
    }

    // Parallel: minimum number of kangaroos in the row = n - maxCamels
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: minKangaroos,
      pedagogicalDistractors: [
        minKangaroos - 1,
        minKangaroos + 1,
        minKangaroos - 2,
        minKangaroos + 2,
        Math.ceil(n / 3),
      ],
      minAllowed: 2,
      maxAllowed: n - 2,
    });
    return {
      scenarioId: "parallel-min-kangaroos-row",
      promptAr: `يقف ${n} حيواناً في صفٍّ واحد، كل منها إما جمل أو كنغر، بحيث يجاور كل حيوان كنغرٌ واحد على الأقل. ما أقل عدد ممكن من الكناغر في هذا الصف؟`,
      promptEn: `There are ${n} animals in a row, each a camel or a kangaroo, such that every animal has at least one kangaroo neighbor. What is the smallest possible number of kangaroos in the row?`,
      visual: {
        component: "NumberTiles",
        rendererVersion: "1.0.0",
        ariaLabelAr: `أقل عدد ممكن من الكناغر في صف طوله ${n}`,
        preserveLtrCoordinates: true,
        data: {
          tiles: [
            { text: "C", tone: "amber" },
            { text: "K", tone: "purple" },
            { text: "K", tone: "purple" },
            { text: "C", tone: "amber" },
            { text: "...", tone: "slate" },
            { text: `K = ?`, tone: "rose" },
          ],
          captionAr: `عدد الحيوانات الكلي = ${n}`,
          captionEn: `Total animals = ${n}`,
        },
      },
      options,
      correctOptionId,
      parameters: { mode, n },
      summaryAr: `بما أن أكبر عدد ممكن للجمال هو ${maxCamels}، فإن أقل عدد ممكن للكناغر هو ${n} − ${maxCamels} = ${minKangaroos}.`,
      summaryEn: `Since max camels is ${maxCamels}, min kangaroos is ${n} − ${maxCamels} = ${minKangaroos}.`,
      stepsAr: [
        `كل زوج من الكناغر KK يمكنه تغطية جملين على الأكثر حوله (نمط CKKC).`,
        `أكبر عدد للجمال في صف طوله ${n} هو ${maxCamels}.`,
        `إذن أقل عدد للكناغر = ${n} − ${maxCamels} = ${minKangaroos}.`,
      ],
      stepsEn: [`Min kangaroos = ${n} − ${maxCamels} = ${minKangaroos}.`],
      hintsAr: [
        `تقليل عدد الكناغر يكافئ تعظيم عدد الجمال.`,
        `كل مجموعة من 4 حيوانات تحتاج على الأقل كنغرين متجاورين.`,
        `احسب أكبر عدد للجمال ثم اطرحه من ${n}.`,
      ],
      hintsEn: [
        `Minimizing kangaroos is equivalent to maximizing camels.`,
        `Every block of 4 needs at least 2 kangaroos.`,
        `Subtract max camels from ${n}.`,
      ],
    };
  },
  solve(p) {
    const n = p.n as number;
    const maxC = 2 * Math.floor(n / 4) + (n % 4 === 3 ? 1 : 0);
    return p.mode === "authentic" ? String(maxC) : String(n - maxC);
  },
});

// Source: Kangaroo KSA 2022 Student Q13
const KSA_L6_T4_12 = makeKangarooTemplate({
  templateId: "KSA-L6-T4-12",
  axis: "NUM",
  points: 4,
  build(rng) {
    const mode = rng.bool() ? "authentic" : "parallel";
    const year = rng.pick([2021, 2022, 2024, 2025, 2026]);
    if (mode === "authentic") {
      // gcd(p^n + p^(n+1), q^n + q^(n+1))
      const pair = rng.pick([
        { p: 2, q: 3 },  // 12 (2022 Q13 exact!)
        { p: 2, q: 7 },  // 8
        { p: 2, q: 5 },  // 6
        { p: 3, q: 11 }, // 12
        { p: 2, q: 11 }, // 12
        { p: 3, q: 5 },  // 6
      ]);
      const aBig = powBig(pair.p, 10) * BigInt(1 + pair.p);
      const bBig = powBig(pair.q, 10) * BigInt(1 + pair.q);
      const ans = Number(gcdBig(aBig, bBig));
      const { options, correctOptionId } = buildFiveNumericOptions({
        rng,
        correct: ans,
        pedagogicalDistractors: [1, 2, pair.p * pair.q, (1 + pair.p) * (1 + pair.q), ans * 2, ans + 2],
        minAllowed: 1,
        maxAllowed: 60,
      });
      return {
        scenarioId: "authentic-gcd-sum-two-powers",
        promptAr: `ما القاسم المشترك الأكبر للعددين ${pair.p}${sup(year)} + ${pair.p}${sup(year + 1)} و ${pair.q}${sup(year)} + ${pair.q}${sup(year + 1)}؟`,
        promptEn: `What is the greatest common divisor of ${pair.p}${sup(year)} + ${pair.p}${sup(year + 1)} and ${pair.q}${sup(year)} + ${pair.q}${sup(year + 1)}?`,
        visual: {
          component: "MathCard",
          rendererVersion: "1.0.0",
          ariaLabelAr: `القاسم المشترك الأكبر لمجموع قوتين متتاليتين`,
          preserveLtrCoordinates: true,
          data: {
            badgeAr: "القاسم المشترك الأكبر للقوى",
            badgeEn: "GCD of Sum of Powers",
            lines: [`gcd(${pair.p}${sup(year)} + ${pair.p}${sup(year + 1)}, ${pair.q}${sup(year)} + ${pair.q}${sup(year + 1)}) = ?`],
          },
        },
        options,
        correctOptionId,
        parameters: { mode, p: pair.p, q: pair.q, year },
        summaryAr: `بالتحليل نحصل على ${1 + pair.p} · ${pair.p}${sup(year)} و ${1 + pair.q} · ${pair.q}${sup(year)}، وبأخذ العوامل المشتركة يكون القاسم المشترك الأكبر ${ans}.`,
        summaryEn: `Factoring gives ${1 + pair.p}·${pair.p}${sup(year)} and ${1 + pair.q}·${pair.q}${sup(year)}, whose gcd is ${ans}.`,
        stepsAr: [
          `نُخرج العامل المشترك: الأول = ${pair.p}${sup(year)}(1 + ${pair.p}) = ${1 + pair.p} × ${pair.p}${sup(year)}.`,
          `والثاني = ${pair.q}${sup(year)}(1 + ${pair.q}) = ${1 + pair.q} × ${pair.q}${sup(year)}.`,
          `لأن gcd(${pair.p}, ${pair.q}) = 1، فإن القاسم المشترك الأكبر يساوي ${ans}.`,
        ],
        stepsEn: [`gcd(${1 + pair.p}·${pair.p}${sup(year)}, ${1 + pair.q}·${pair.q}${sup(year)}) = ${ans}.`],
        hintsAr: [
          `أخرج ${pair.p}${sup(year)} عاملاً مشتركاً من العدد الأول، و${pair.q}${sup(year)} من الثاني.`,
          `تذكّر أن ${pair.p} و ${pair.q} عددان أوليان مختلفان فلا يشتركان بأيّ عامل.`,
          `ابحث عن عوامل (${1 + pair.p}) المشتركة مع ${pair.q}${sup(year)} و (${1 + pair.q})، والعكس.`,
        ],
        hintsEn: [
          `Factor out ${pair.p}${sup(year)} and ${pair.q}${sup(year)}.`,
          `Since ${pair.p} and ${pair.q} are distinct primes, compare (${1 + pair.p}) and (${1 + pair.q}) with the prime powers.`,
          `Compute the exact gcd.`,
        ],
      };
    }

    // Parallel: gcd(p^n + p^(n+k), q^n + q^(n+k))
    const cfg = rng.pick([
      { p: 2, q: 3, k: 2 }, // 5*2^n, 10*3^n -> 10
      { p: 2, q: 3, k: 3 }, // 9*2^n, 28*3^n -> 9*4 = 36
      { p: 2, q: 5, k: 2 }, // 5*2^n, 26*5^n -> 10
      { p: 3, q: 5, k: 3 }, // 28*3^n, 126*5^n (126=2*9*7) -> 14
      { p: 2, q: 7, k: 3 }, // 9*2^n, 344*7^n (344=8*43) -> 8
      { p: 3, q: 2, k: 4 }, // 82*3^n, 17*2^n -> 2
    ]);
    const aBig = powBig(cfg.p, 10) * (BigInt(1) + powBig(cfg.p, cfg.k));
    const bBig = powBig(cfg.q, 10) * (BigInt(1) + powBig(cfg.q, cfg.k));
    const ans = Number(gcdBig(aBig, bBig));
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [1, 2, 4, cfg.p * cfg.q, ans + 2, ans * 2],
      minAllowed: 1,
      maxAllowed: 80,
    });
    return {
      scenarioId: "parallel-gcd-power-gap-k",
      promptAr: `ما القاسم المشترك الأكبر للعددين ${cfg.p}${sup(year)} + ${cfg.p}${sup(year + cfg.k)} و ${cfg.q}${sup(year)} + ${cfg.q}${sup(year + cfg.k)}؟`,
      promptEn: `What is the greatest common divisor of ${cfg.p}${sup(year)} + ${cfg.p}${sup(year + cfg.k)} and ${cfg.q}${sup(year)} + ${cfg.q}${sup(year + cfg.k)}?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `القاسم المشترك الأكبر لقوى متباعدة بـ ${cfg.k}`,
        preserveLtrCoordinates: true,
        data: {
          badgeAr: "التحليل وإيجاد القاسم الأكبر",
          badgeEn: "GCD via Factoring",
          lines: [`gcd(${cfg.p}${sup(year)}(1+${cfg.p}${sup(cfg.k)}), ${cfg.q}${sup(year)}(1+${cfg.q}${sup(cfg.k)}))`],
        },
      },
      options,
      correctOptionId,
      parameters: { mode, p: cfg.p, q: cfg.q, k: cfg.k, year },
      summaryAr: `بعد إخراج العامل المشترك نحصل على ${1 + cfg.p ** cfg.k}·${cfg.p}${sup(year)} و ${1 + cfg.q ** cfg.k}·${cfg.q}${sup(year)}، وقاسمهما المشترك الأكبر هو ${ans}.`,
      summaryEn: `Factoring gives ${1 + cfg.p ** cfg.k}·${cfg.p}${sup(year)} and ${1 + cfg.q ** cfg.k}·${cfg.q}${sup(year)}, with gcd = ${ans}.`,
      stepsAr: [
        `الأول = ${1 + cfg.p ** cfg.k} × ${cfg.p}${sup(year)}، والثاني = ${1 + cfg.q ** cfg.k} × ${cfg.q}${sup(year)}.`,
        `بمقارنة العوامل الأولية المشتركة بين الطرفين نجد أن القاسم المشترك الأكبر هو ${ans}.`,
      ],
      stepsEn: [`gcd = ${ans}.`],
      hintsAr: [
        `أخرج ${cfg.p}${sup(year)} من الأول و ${cfg.q}${sup(year)} من الثاني.`,
        `حلّل العددين ${1 + cfg.p ** cfg.k} و ${1 + cfg.q ** cfg.k} إلى عوامل أولية.`,
        `اجمع كل العوامل المشتركة بين التحليلين.`,
      ],
      hintsEn: [
        `Factor out ${cfg.p}${sup(year)} and ${cfg.q}${sup(year)}.`,
        `Prime factorize ${1 + cfg.p ** cfg.k} and ${1 + cfg.q ** cfg.k}.`,
        `Multiply all shared prime factors.`,
      ],
    };
  },
  solve(p) {
    const pv = p.p as number;
    const qv = p.q as number;
    const k = p.mode === "authentic" ? 1 : (p.k as number);
    const aBig = powBig(pv, 10) * (BigInt(1) + powBig(pv, k));
    const bBig = powBig(qv, 10) * (BigInt(1) + powBig(qv, k));
    return String(Number(gcdBig(aBig, bBig)));
  },
});

// Source: Kangaroo KSA 2022 Student Q18
const KSA_L6_T4_13 = makeKangarooTemplate({
  templateId: "KSA-L6-T4-13",
  axis: "NUM",
  points: 4,
  build(rng) {
    const mode = rng.bool() ? "authentic" : "parallel";
    if (mode === "authentic") {
      // 5 numbers: mean M, 3 smallest mean S, 3 largest mean L -> median = 3S + 3L - 5M
      const cfg = rng.pick([
        { M: 24, S: 19, L: 28 }, // 21 (2022 Q18 exact!)
        { M: 30, S: 25, L: 34 }, // 75 + 102 - 150 = 27
        { M: 20, S: 16, L: 24 }, // 48 + 72 - 100 = 20
        { M: 18, S: 14, L: 21 }, // 42 + 63 - 90 = 15
        { M: 26, S: 21, L: 31 }, // 63 + 93 - 130 = 26
        { M: 32, S: 27, L: 36 }, // 81 + 108 - 160 = 29
      ]);
      const ans = 3 * cfg.S + 3 * cfg.L - 5 * cfg.M;
      const { options, correctOptionId } = buildFiveNumericOptions({
        rng,
        correct: ans,
        pedagogicalDistractors: [ans - 1, ans + 1, ans + 2, cfg.M, Math.round((cfg.S + cfg.L) / 2)],
        minAllowed: 5,
        maxAllowed: 60,
      });
      return {
        scenarioId: "authentic-median-5-numbers",
        promptAr: `المتوسط الحسابي لخمسة أعداد يساوي ${cfg.M}. المتوسط الحسابي للأعداد الثلاثة الأصغر يساوي ${cfg.S}، والمتوسط الحسابي للأعداد الثلاثة الأكبر يساوي ${cfg.L}. ما الوسيط للأعداد الخمسة؟`,
        promptEn: `Five numbers have a mean of ${cfg.M}. The mean of the three smallest numbers is ${cfg.S}, and the mean of the three largest is ${cfg.L}. What is the median of the five numbers?`,
        visual: {
          component: "NumberTiles",
          rendererVersion: "1.0.0",
          ariaLabelAr: `خمسة أعداد مرتبة تصاعدياً والوسيط هو العدد الأوسط`,
          preserveLtrCoordinates: true,
          data: {
            tiles: [
              { text: "a₁", tone: "slate" },
              { text: "a₂", tone: "slate" },
              { text: "a₃ = ?", tone: "rose" },
              { text: "a₄", tone: "slate" },
              { text: "a₅", tone: "slate" },
            ],
            captionAr: `المتوسط الكلي ${cfg.M} — الأصغر ${cfg.S} — الأكبر ${cfg.L}`,
            captionEn: `Mean ${cfg.M} — Smallest 3: ${cfg.S} — Largest 3: ${cfg.L}`,
          },
        },
        options,
        correctOptionId,
        parameters: { mode, M: cfg.M, S: cfg.S, L: cfg.L },
        summaryAr: `الوسيط a₃ يظهر مرتين عند جمع مجموع الأصغر الثلاثة ومجموع الأكبر الثلاثة، لذا a₃ = 3×${cfg.S} + 3×${cfg.L} − 5×${cfg.M} = ${ans}.`,
        summaryEn: `Median = 3(${cfg.S}) + 3(${cfg.L}) − 5(${cfg.M}) = ${ans}.`,
        stepsAr: [
          `مجموع الأعداد الخمسة = 5 × ${cfg.M} = ${5 * cfg.M}.`,
          `مجموع الثلاثة الأصغر = 3 × ${cfg.S} = ${3 * cfg.S}، ومجموع الثلاثة الأكبر = 3 × ${cfg.L} = ${3 * cfg.L}.`,
          `الوسيط = ${3 * cfg.S} + ${3 * cfg.L} − ${5 * cfg.M} = ${ans}.`,
        ],
        stepsEn: [`${3 * cfg.S} + ${3 * cfg.L} − ${5 * cfg.M} = ${ans}.`],
        hintsAr: [
          `رتّب الأعداد الخمسة تصاعدياً: a₁ ≤ a₂ ≤ a₃ ≤ a₄ ≤ a₅؛ الوسيط هو a₃.`,
          `عند جمع (a₁+a₂+a₃) + (a₃+a₄+a₅)، أيّ عدد يُحسب مرتين؟`,
          `اطرح مجموع الأعداد الخمسة من مجموع الجزأين.`,
        ],
        hintsEn: [
          `The median of 5 sorted numbers is the middle one a₃.`,
          `Adding the smallest 3 and largest 3 counts a₃ twice.`,
          `Subtract 5×${cfg.M} from 3×${cfg.S} + 3×${cfg.L}.`,
        ],
      };
    }

    // Parallel: 7 numbers, mean M, 4 smallest mean S, 4 largest mean L -> median = 4S + 4L - 7M
    const cfg = rng.pick([
      { M: 20, S: 16, L: 24 }, // 64 + 96 - 140 = 20
      { M: 25, S: 20, L: 29 }, // 80 + 116 - 175 = 21
      { M: 30, S: 25, L: 36 }, // 100 + 144 - 210 = 34
      { M: 22, S: 18, L: 27 }, // 72 + 108 - 154 = 26
      { M: 28, S: 24, L: 31 }, // 96 + 124 - 196 = 24
    ]);
    const ans = 4 * cfg.S + 4 * cfg.L - 7 * cfg.M;
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [ans - 2, ans + 2, ans + 1, cfg.M, Math.round((cfg.S + cfg.L) / 2)],
      minAllowed: 5,
      maxAllowed: 60,
    });
    return {
      scenarioId: "parallel-median-7-numbers",
      promptAr: `المتوسط الحسابي لسبعة أعداد يساوي ${cfg.M}. إذا كان المتوسط الحسابي للأعداد الأربعة الأصغر يساوي ${cfg.S}، والمتوسط الحسابي للأعداد الأربعة الأكبر يساوي ${cfg.L}، فما الوسيط للأعداد السبعة؟`,
      promptEn: `Seven numbers have a mean of ${cfg.M}. The four smallest have mean ${cfg.S}, and the four largest have mean ${cfg.L}. What is the median of the seven numbers?`,
      visual: {
        component: "NumberTiles",
        rendererVersion: "1.0.0",
        ariaLabelAr: `سبعة أعداد مرتبة والوسيط هو الرابع`,
        preserveLtrCoordinates: true,
        data: {
          tiles: [
            { text: "a₁..a₃", tone: "slate" },
            { text: "a₄ = ?", tone: "rose" },
            { text: "a₅..a₇", tone: "slate" },
          ],
          captionAr: `المتوسط الكلي ${cfg.M} — الأصغر 4: ${cfg.S} — الأكبر 4: ${cfg.L}`,
          captionEn: `All 7: ${cfg.M} — First 4: ${cfg.S} — Last 4: ${cfg.L}`,
        },
      },
      options,
      correctOptionId,
      parameters: { mode, M: cfg.M, S: cfg.S, L: cfg.L },
      summaryAr: `الوسيط a₄ = 4×${cfg.S} + 4×${cfg.L} − 7×${cfg.M} = ${4 * cfg.S} + ${4 * cfg.L} − ${7 * cfg.M} = ${ans}.`,
      summaryEn: `Median = 4(${cfg.S}) + 4(${cfg.L}) − 7(${cfg.M}) = ${ans}.`,
      stepsAr: [
        `مجموع السبعة = 7 × ${cfg.M} = ${7 * cfg.M}.`,
        `مجموع الأربعة الأصغر + مجموع الأربعة الأكبر = ${4 * cfg.S} + ${4 * cfg.L} = ${4 * cfg.S + 4 * cfg.L}.`,
        `الوسيط هو الفرق = ${4 * cfg.S + 4 * cfg.L} − ${7 * cfg.M} = ${ans}.`,
      ],
      stepsEn: [`4·${cfg.S} + 4·${cfg.L} − 7·${cfg.M} = ${ans}.`],
      hintsAr: [
        `وسيط سبعة أعداد هو العدد الرابع a₄.`,
        `العدد الرابع مشترك بين الأربعة الأصغر والأربعة الأكبر.`,
        `احسب 4×${cfg.S} + 4×${cfg.L} − 7×${cfg.M}.`,
      ],
      hintsEn: [
        `The median of 7 numbers is the 4th number.`,
        `It is counted in both the smallest 4 and largest 4.`,
        `Compute 4·${cfg.S} + 4·${cfg.L} − 7·${cfg.M}.`,
      ],
    };
  },
  solve(p) {
    const M = p.M as number;
    const S = p.S as number;
    const L = p.L as number;
    return p.mode === "authentic" ? String(3 * S + 3 * L - 5 * M) : String(4 * S + 4 * L - 7 * M);
  },
});

// Source: Kangaroo KSA 2021 Student Q13 & Q16
const KSA_L6_T4_14 = makeKangarooTemplate({
  templateId: "KSA-L6-T4-14",
  axis: "NUM",
  points: 4,
  build(rng) {
    const mode = rng.bool() ? "authentic" : "parallel";
    if (mode === "authentic") {
      // 2021 Q13: 3-digit natural numbers where reversed digits exceed original by 99*k
      const k = rng.pick([1, 2, 3, 4, 5, 6]);
      const diff = 99 * k;
      const ans = 10 * (9 - k);
      const { options, correctOptionId } = buildFiveNumericOptions({
        rng,
        correct: ans,
        pedagogicalDistractors: [9 - k, 9 * (9 - k), 10 * (10 - k), ans - 10, ans + 1],
        minAllowed: 5,
        maxAllowed: 100,
      });
      return {
        scenarioId: "authentic-reverse-3digit-diff",
        promptAr: `كم عدداً صحيحاً موجباً مكوّناً من ثلاث خانات له الخاصية التالية: عند كتابة أرقام خاناته بعكس ترتيبها تكون النتيجة عدداً مكوّناً من ثلاث خانات أكبر من العدد الأصلي بمقدار ${diff}؟`,
        promptEn: `How many three-digit natural numbers have the property that reversing their digits yields a three-digit number that is ${diff} more than the original number?`,
        visual: {
          component: "MathCard",
          rendererVersion: "1.0.0",
          ariaLabelAr: `معادلة عكس أرقام عدد من ثلاث خانات بزيادة ${diff}`,
          preserveLtrCoordinates: true,
          data: {
            badgeAr: "القيمة المكانية وعكس الأرقام",
            badgeEn: "Place Value & Reversed Digits",
            lines: [`cba − abc = ${diff}`, `99(c − a) = ${diff}`],
          },
        },
        options,
        correctOptionId,
        parameters: { mode, k },
        summaryAr: `لأن cba − abc = 99(c − a) = ${diff}، نجد c − a = ${k} ولها ${9 - k} أزواج غير صفرية، بينما للخانة الوسطى b عشر قيم، فالمجموع = ${ans}.`,
        summaryEn: `c − a = ${k} gives ${9 - k} valid pairs (a,c) and 10 choices for b → ${ans} numbers.`,
        stepsAr: [
          `نكتب (100c + 10b + a) − (100a + 10b + c) = ${diff}، أي 99(c − a) = ${diff}.`,
          `ومنه c − a = ${k}، وحيث 1 ≤ a, c ≤ 9 توجد ${9 - k} قيم ممكنة لـ a (من 1 إلى ${9 - k}).`,
          `تأخذ b أي رقم من 0 إلى 9 (10 خيارات)، إذن عدد الأعداد = ${9 - k} × 10 = ${ans}.`,
        ],
        stepsEn: [`c − a = ${k} (${9 - k} pairs) × 10 choices for b = ${ans}.`],
        hintsAr: [
          `اكتب العدد بالصورة 100a + 10b + c ومعكوسه 100c + 10b + a.`,
          `اطرح العددين لتجد قيمة c − a.`,
          `لا تنسَ أن خانة العشرات b يمكن أن تكون أيّ رقم من 0 إلى 9!`,
        ],
        hintsEn: [
          `Expand cba − abc = 99(c − a).`,
          `Solve for c − a = ${k} with 1 ≤ a, c ≤ 9.`,
          `Multiply the number of (a,c) pairs by 10 choices for b.`,
        ],
      };
    }

    // Parallel (2021 Q16): sum of digit products p(10) + p(11) + ... + p(10m + 9)
    const m = rng.pick([4, 5, 6, 7, 8, 9]);
    const endN = m === 9 ? 100 : m * 10 + 9;
    const ans = ((m * (m + 1)) / 2) * 45;
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [
        ans + 45,
        ans - 45,
        m * 45,
        ((m * (m + 1)) / 2) * 55,
        ans + 90,
      ],
      minAllowed: 100,
      maxAllowed: 3000,
    });
    return {
      scenarioId: "parallel-sum-digit-products",
      promptAr: `لأيّ عدد صحيح موجب N نعرّف p(N) بأنه حاصل ضرب أرقام خانات N (مثلاً p(23) = 2×3 = 6). ما قيمة المجموع:\np(10) + p(11) + p(12) + ... + p(${endN})؟`,
      promptEn: `Let p(N) be the product of the digits of N (e.g., p(23) = 6). What is the value of p(10) + p(11) + ... + p(${endN})?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `مجموع حاصل ضرب أرقام الأعداد من 10 إلى ${endN}`,
        preserveLtrCoordinates: true,
        data: {
          badgeAr: "مجموع جداءات الأرقام",
          badgeEn: "Sum of Digit Products",
          lines: [`p(10) + p(11) + ... + p(${endN}) = ?`],
        },
      },
      options,
      correctOptionId,
      parameters: { mode, m },
      summaryAr: `المجموع يتحلّل إلى (1 + 2 + ... + ${m}) × (0 + 1 + ... + 9) = ${(m * (m + 1)) / 2} × 45 = ${ans}.`,
      summaryEn: `(1 + ... + ${m}) × (0 + ... + 9) = ${(m * (m + 1)) / 2} × 45 = ${ans}.`,
      stepsAr: [
        `لكل رقم عشرات ثابت a (من 1 إلى ${m})، مجموع جداءات أرقام العقد هو a × (0 + 1 + ... + 9) = 45a.`,
        `بجمع العقود من a = 1 إلى ${m} نحصل على 45 × (1 + 2 + ... + ${m}) = 45 × ${(m * (m + 1)) / 2} = ${ans}${m === 9 ? " (علماً أن p(100) = 0)" : ""}.`,
      ],
      stepsEn: [`45 × (${m}·${m + 1}/2) = ${ans}.`],
      hintsAr: [
        `قسّم الأعداد إلى عشرات: (10..19)، (20..29)، ...`,
        `في كل عشرة برقم عشرات a، ما مجموع p(a0) + p(a1) + ... + p(a9)؟`,
        `أخرج 45 عاملاً مشتركاً واجمع 1 + 2 + ... + ${m}.`,
      ],
      hintsEn: [
        `Group by tens digit a ∈ {1, ..., ${m}}.`,
        `Each decade sums to a·(0+1+...+9) = 45a.`,
        `Sum 45a for a = 1..${m}.`,
      ],
    };
  },
  solve(p) {
    if (p.mode === "authentic") {
      return String(10 * (9 - (p.k as number)));
    }
    const m = p.m as number;
    return String(((m * (m + 1)) / 2) * 45);
  },
});

// Source: Kangaroo KSA 2020 Student Q18
const KSA_L6_T4_15 = makeKangarooTemplate({
  templateId: "KSA-L6-T4-15",
  axis: "NUM",
  points: 4,
  build(rng) {
    const mode = rng.bool() ? "authentic" : "parallel";
    if (mode === "authentic") {
      const cfg = rng.pick([
        { f1: 1, f2: 3, N: 2020 }, // 2020 Q18 exact: 673
        { f1: 1, f2: 5, N: 2025 }, // 675
        { f1: 3, f2: 7, N: 2024 }, // 674
        { f1: 1, f2: 1, N: 2026 }, // 675
        { f1: 5, f2: 9, N: 1500 }, // 500
        { f1: 3, f2: 5, N: 1202 }, // 400
      ]);
      const ans = Math.floor(cfg.N / 3);
      const { options, correctOptionId } = buildFiveNumericOptions({
        rng,
        correct: ans,
        pedagogicalDistractors: [ans + 1, ans - 1, Math.floor(cfg.N / 2), Math.ceil(cfg.N / 2), cfg.N - ans],
        minAllowed: 100,
        maxAllowed: cfg.N,
      });
      return {
        scenarioId: "authentic-fibonacci-parity-even",
        promptAr: `المتتابعة fₙ معرّفة بالقاعدة: f₁ = ${cfg.f1} و f₂ = ${cfg.f2} و fₙ₊₂ = fₙ + fₙ₊₁ لكل n ≥ 1. كم حدّاً من الحدود الـ ${cfg.N} الأولى يكون عدداً زوجياً؟`,
        promptEn: `The sequence fₙ is given by f₁ = ${cfg.f1}, f₂ = ${cfg.f2}, and fₙ₊₂ = fₙ + fₙ₊₁ for n ≥ 1. How many of the first ${cfg.N} terms are even?`,
        visual: {
          component: "FunctionTable",
          rendererVersion: "1.0.0",
          ariaLabelAr: `جدول زوجية وفردية الحدود الأولى من المتتابعة`,
          preserveLtrCoordinates: true,
          data: {
            headers: ["n", "1", "2", "3", "4", "5", "6"],
            rows: [
              ["fₙ", String(cfg.f1), String(cfg.f2), String(cfg.f1 + cfg.f2), String(cfg.f1 + 2 * cfg.f2), String(2 * cfg.f1 + 3 * cfg.f2), String(3 * cfg.f1 + 5 * cfg.f2)],
              ["الزوجية", "فردي", "فردي", "زوجي", "فردي", "فردي", "زوجي"],
            ],
            captionAr: "دورة الزوجية طولها 3: (فردي، فردي، زوجي)",
            captionEn: "Parity cycle of length 3: (O, O, E)",
          },
        },
        options,
        correctOptionId,
        parameters: { mode, f1: cfg.f1, f2: cfg.f2, N: cfg.N },
        summaryAr: `تتكرر دورة (فردي، فردي، زوجي) كل 3 حدود، فيكون عدد الحدود الزوجية ضمن أول ${cfg.N} حدّاً هو ⌊${cfg.N} ÷ 3⌋ = ${ans}.`,
        summaryEn: `Parity repeats (O, O, E) every 3 terms, giving ⌊${cfg.N}/3⌋ = ${ans} even terms.`,
        stepsAr: [
          `بما أن f₁ و f₂ فرديان، يكون f₃ زوجياً ثم f₄ و f₅ فرديين ثم f₆ زوجياً وهكذا.`,
          `يظهر عدد زوجي واحد بالضبط في كل ثلاثية (المواقع 3، 6، 9، ...).`,
          `عدد الحدود الزوجية = ⌊${cfg.N} ÷ 3⌋ = ${ans}.`,
        ],
        stepsEn: [`Even terms sit at multiples of 3 → ⌊${cfg.N}/3⌋ = ${ans}.`],
        hintsAr: [
          `اكتب أول 6 حدود وراقب هل كل حدّ فردي أم زوجي.`,
          `ستلاحظ دورة متكررة طولها 3: (فردي، فردي، زوجي).`,
          `احسب عدد مضاعفات 3 التي لا تزيد عن ${cfg.N}.`,
        ],
        hintsEn: [
          `Check the parity of the first 6 terms.`,
          `Notice the period-3 pattern: O, O, E, O, O, E, ...`,
          `Count multiples of 3 up to ${cfg.N}.`,
        ],
      };
    }

    // Parallel: count ODD terms when starting (Odd, Odd) OR count EVEN terms when starting (Even, Odd)
    const cfg = rng.pick([
      { f1: 2, f2: 3, N: 2020, askOdd: false }, // E, O, O -> ceil(2020/3) = 674
      { f1: 4, f2: 5, N: 2025, askOdd: false }, // 675
      { f1: 2, f2: 7, N: 2024, askOdd: false }, // 675
      { f1: 1, f2: 3, N: 2021, askOdd: true },  // O, O, E -> 2021 - 673 = 1348
      { f1: 3, f2: 5, N: 2025, askOdd: true },  // 2025 - 675 = 1350
      { f1: 1, f2: 5, N: 1802, askOdd: true },  // 1802 - 600 = 1202
    ]);
    const ans = cfg.askOdd
      ? cfg.N - Math.floor(cfg.N / 3)
      : Math.floor((cfg.N + 2) / 3);
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [ans - 1, ans + 1, Math.floor(cfg.N / 3), Math.floor(cfg.N / 2), ans + 2],
      minAllowed: 100,
      maxAllowed: cfg.N,
    });
    return {
      scenarioId: cfg.askOdd ? "parallel-fibonacci-parity-odd" : "parallel-fibonacci-start-even",
      promptAr: `المتتابعة fₙ معرّفة بالقاعدة: f₁ = ${cfg.f1} و f₂ = ${cfg.f2} و fₙ₊₂ = fₙ + fₙ₊₁ لكل n ≥ 1. كم حدّاً من الحدود الـ ${cfg.N} الأولى يكون عدداً ${cfg.askOdd ? "فردياً" : "زوجياً"}؟`,
      promptEn: `The sequence fₙ satisfies f₁ = ${cfg.f1}, f₂ = ${cfg.f2}, and fₙ₊₂ = fₙ + fₙ₊₁ for n ≥ 1. How many of the first ${cfg.N} terms are ${cfg.askOdd ? "odd" : "even"}?`,
      visual: {
        component: "FunctionTable",
        rendererVersion: "1.0.0",
        ariaLabelAr: `جدول الحدود الأولى للمتتابعة لتحديد دورة الزوجية`,
        preserveLtrCoordinates: true,
        data: {
          headers: ["n", "1", "2", "3", "4", "5", "6"],
          rows: [
            ["fₙ", String(cfg.f1), String(cfg.f2), String(cfg.f1 + cfg.f2), String(cfg.f1 + 2 * cfg.f2), String(2 * cfg.f1 + 3 * cfg.f2), String(3 * cfg.f1 + 5 * cfg.f2)],
          ],
          captionAr: cfg.askOdd ? "عدّ الحدود الفردية" : "دورة (زوجي، فردي، فردي)",
          captionEn: cfg.askOdd ? "Count odd terms" : "Cycle (E, O, O)",
        },
      },
      options,
      correctOptionId,
      parameters: { mode, f1: cfg.f1, f2: cfg.f2, N: cfg.N, askOdd: cfg.askOdd },
      summaryAr: cfg.askOdd
        ? `الحدود الزوجية عددها ⌊${cfg.N}/3⌋ = ${Math.floor(cfg.N / 3)}، فتكون الفردية ${cfg.N} − ${Math.floor(cfg.N / 3)} = ${ans}.`
        : `تتكرر الدورة (زوجي، فردي، فردي) فالمواقع الزوجية هي 1، 4، 7، ... وعددها ⌊(${cfg.N}+2)/3⌋ = ${ans}.`,
      summaryEn: `Exact count from the period-3 parity cycle is ${ans}.`,
      stepsAr: [
        `نكتب نمط الزوجية للحدود الأولى فنكتشف دورة طولها 3.`,
        `بحساب عدد الدورات الكاملة والحدود المتبقية نجد العدد المطلوب = ${ans}.`,
      ],
      stepsEn: [`Period-3 parity counting gives ${ans}.`],
      hintsAr: [
        `اكتب أول 6 حدود وحدّد نوع كل حد (فردي/زوجي).`,
        `اقسم ${cfg.N} على طول الدورة (3) وانتبه للباقي!`,
        `احسب كم حدّاً مطلوباً في كل دورة وفي الباقي.`,
      ],
      hintsEn: [
        `Find the period-3 parity cycle of the first 6 terms.`,
        `Divide ${cfg.N} by 3 and check the remainder.`,
        `Count matching terms in full cycles plus the remainder.`,
      ],
    };
  },
  solve(p) {
    const f1 = p.f1 as number;
    const f2 = p.f2 as number;
    const N = p.N as number;
    const askOdd = p.mode === "authentic" ? false : Boolean(p.askOdd);
    // Simulate exact parity cycle of length 3
    const p1 = f1 % 2;
    const p2 = f2 % 2;
    const p3 = (p1 + p2) % 2;
    const cycle = [p1, p2, p3];
    const target = askOdd ? 1 : 0;
    const perCycle = cycle.filter((x) => x === target).length;
    const full = Math.floor(N / 3);
    const rem = N % 3;
    let extra = 0;
    for (let i = 0; i < rem; i++) {
      if (cycle[i] === target) extra++;
    }
    return String(full * perCycle + extra);
  },
});

export const KSA_L6_TIER4: TemplateGeneratorModule[] = [
  KSA_L6_T4_01,
  KSA_L6_T4_02,
  KSA_L6_T4_03,
  KSA_L6_T4_04,
  KSA_L6_T4_05,
  KSA_L6_T4_06,
  KSA_L6_T4_07,
  KSA_L6_T4_08,
  KSA_L6_T4_09,
  KSA_L6_T4_10,
  KSA_L6_T4_11,
  KSA_L6_T4_12,
  KSA_L6_T4_13,
  KSA_L6_T4_14,
  KSA_L6_T4_15,
];
