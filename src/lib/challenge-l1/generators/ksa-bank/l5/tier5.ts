/**
 * SUPER MIND CHALLENGE — Level 5 (Junior — Grades 9 & 10 / الثالث المتوسط والرابع الإعدادي)
 * Official Kangaroo KSA Bank (2020–2025) — Tier 5 (15 Distinct Hard 5-Point Templates)
 *
 * Every template preserves authentic official Kangaroo KSA Arabic wording in its primary mode
 * (>= 5 numeric variants) AND provides a parallel-idea mode (>= 5 shifted/reversed variants),
 * generating >= 10 distinct verified questions per template.
 */

import type { TemplateGeneratorModule } from "../../../types";
import { arCount, AR_NOUNS } from "../../../arabic-grammar";
import {
  buildFiveChoiceOptions,
  buildFiveNumericOptions,
  makeKangarooTemplate,
} from "../../upper-factory";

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

function isPrime(n: number): boolean {
  if (n < 2) return false;
  if (n % 2 === 0) return n === 2;
  for (let i = 3; i * i <= n; i += 2) {
    if (n % i === 0) return false;
  }
  return true;
}

function digitSum(n: number): number {
  let s = 0;
  let x = Math.abs(Math.trunc(n));
  while (x > 0) {
    s += x % 10;
    x = Math.floor(x / 10);
  }
  return s;
}

function nCr(n: number, r: number): number {
  if (r < 0 || r > n) return 0;
  const k = Math.min(r, n - r);
  let res = 1;
  for (let i = 1; i <= k; i++) {
    res = (res * (n - k + i)) / i;
  }
  return Math.round(res);
}

function solveDigitSumRatio(p: number, q: number): number {
  // S(N) / S(N+1) = p / q  (p > q, gcd(p, q) = 1)
  // S(N+1) = S(N) - 9t + 1  =>  (p - q) * S(N) = p * (9t - 1), with S(N) >= 9t
  for (let t = 1; t <= 40; t++) {
    const num = p * (9 * t - 1);
    const den = p - q;
    if (num % den === 0) {
      const s = num / den;
      if (s >= 9 * t) return s;
    }
  }
  return 0;
}

// Source: Kangaroo KSA 2024 Junior Q23
const KSA_L5_T5_01 = makeKangarooTemplate({
  templateId: "KSA-L5-T5-01",
  axis: "NUM",
  points: 5,
  build(rng) {
    const mode = rng.bool() ? "official" : "parallel";
    const ratio =
      mode === "official"
        ? rng.pick([
            { p: 3, q: 1 }, // 12 (Official 2024 Q23!)
            { p: 2, q: 1 }, // 16
            { p: 5, q: 1 }, // 10
            { p: 9, q: 1 }, // 9
            { p: 6, q: 1 }, // 42 (t=4)
            { p: 8, q: 1 }, // 40 (t=4)
          ])
        : rng.pick([
            { p: 3, q: 2 }, // 24
            { p: 5, q: 3 }, // 20
            { p: 7, q: 3 }, // 14
            { p: 7, q: 5 }, // 28
            { p: 9, q: 5 }, // 18
            { p: 9, q: 7 }, // 36
          ]);

    const ans = solveDigitSumRatio(ratio.p, ratio.q);
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [ans - 3, ans + 3, ans + 6, ans - 2, ans + 4, 27],
      minAllowed: 6,
      maxAllowed: 60,
    });

    const isOfficial = mode === "official";
    return {
      scenarioId: mode,
      promptAr: isOfficial
        ? `مجموع أرقام العدد الصحيح الموجب N يساوي ${ratio.p === 2 ? "ضعف" : `${ratio.p} أمثال`} مجموع أرقام العدد N + 1. ما أصغر مجموع ممكن لأرقام العدد N؟`
        : `النسبة بين مجموع أرقام العدد الصحيح الموجب N ومجموع أرقام العدد N + 1 هي ${ratio.p} : ${ratio.q}. ما أصغر مجموع ممكن لأرقام العدد N؟`,
      promptEn: isOfficial
        ? `The sum of the digits of a positive integer N is ${ratio.p} times the sum of the digits of N + 1. What is the smallest possible sum of the digits of N?`
        : `The ratio of the digit sum of a positive integer N to the digit sum of N + 1 is ${ratio.p} : ${ratio.q}. What is the smallest possible sum of the digits of N?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `العلاقة بين مجموع أرقام N ومجموع أرقام N+1`,
        preserveLtrCoordinates: true,
        data: {
          badgeAr: "مجموع أرقام عددين متتاليين",
          badgeEn: "Consecutive Digit Sums",
          lines: [
            isOfficial ? `S(N) = ${ratio.p} · S(N + 1)` : `S(N) / S(N + 1) = ${ratio.p} / ${ratio.q}`,
            `S(N + 1) = S(N) − 9t + 1`,
            `min S(N) = ?`,
          ],
        },
      },
      options,
      correctOptionId,
      parameters: { mode, p: ratio.p, q: ratio.q },
      summaryAr: `عندما ينتهي N بـ t تسعةً متتالية، ينقص مجموع الأرقام بـ (9t − 1)، وبحل (${ratio.p} − ${ratio.q})S(N) = ${ratio.p}(9t − 1) لأصغر t يحقق S(N) ≥ 9t نجد S(N) = ${ans}.`,
      summaryEn: `If N ends in t nines, S(N+1) = S(N) − (9t − 1). Solving (${ratio.p} − ${ratio.q})S(N) = ${ratio.p}(9t − 1) for minimal valid t gives ${ans}.`,
      stepsAr: [
        `لكي يقل مجموع أرقام N + 1 عن N لا بد أن ينتهي N بـ t ≥ 1 من الأرقام 9.`,
        `عند إضافة 1 تتحول التسعات الـ t إلى أصفار وتزيد الخانة السابقة بـ 1، فيصبح S(N+1) = S(N) − 9t + 1.`,
        `نعوّض في النسبة فنجد (${ratio.p - ratio.q})S(N) = ${ratio.p}(9t − 1)، وأصغر حل صحيح يحقق S(N) ≥ 9t هو ${ans}.`,
      ],
      stepsEn: [`Minimal integer solution to (${ratio.p - ratio.q})S = ${ratio.p}(9t − 1) with S ≥ 9t is S = ${ans}.`],
      hintsAr: [
        `متى يكون مجموع أرقام N + 1 أصغر من مجموع أرقام N؟`,
        `إذا انتهى N بـ t تسعةً متتالية، فبكم ينقص مجموع الأرقام عند إضافة 1؟`,
        `جرّب t = 1 أولاً: S(N+1) = S(N) − 8، وإن لم يُعطِ عدداً صحيحاً جرّب t = 2، 3، 4.`,
      ],
      hintsEn: [
        `Digit sum decreases only when N ends in one or more 9s.`,
        `Ending in t nines reduces the digit sum by 9t − 1 upon adding 1.`,
        `Test t = 1, 2, 3, ... for the smallest integer S(N) ≥ 9t.`,
      ],
    };
  },
  solve: (p) => String(solveDigitSumRatio(p.p as number, p.q as number)),
});

function solveDiceExtreme(rolls: number, mode: string): number {
  let maxSum = 0;
  for (let c1 = 2; c1 <= rolls - 5; c1++) {
    const rem = rolls - c1 - 5;
    const cap = c1 - 2; // each of faces 2..6 can take at most c1-2 extra above its mandatory 1
    if (rem > 5 * cap) continue;
    let left = rem;
    let sum = 21 + (c1 - 1) * 1;
    for (let face = 6; face >= 2; face--) {
      const add = Math.min(left, cap);
      sum += add * face;
      left -= add;
    }
    if (sum > maxSum) maxSum = sum;
  }
  return mode === "official" ? maxSum : 7 * rolls - maxSum;
}

// Source: Kangaroo KSA 2024 Junior Q25
const KSA_L5_T5_02 = makeKangarooTemplate({
  templateId: "KSA-L5-T5-02",
  axis: "COM",
  points: 5,
  build(rng) {
    const mode = rng.bool() ? "official" : "parallel";
    const rolls = rng.pick([18, 20, 22, 24, 26, 28, 30]); // Official 2024 Q25 is 24 -> 90!
    const ans = solveDiceExtreme(rolls, mode);

    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [ans - 6, ans - 2, ans - 1, ans + 1, ans + 5, ans + 10],
      minAllowed: 30,
      maxAllowed: 160,
    });

    const isOfficial = mode === "official";
    return {
      scenarioId: mode,
      promptAr: isOfficial
        ? `قامت أنوار برمي حجر نرد عادي ${rolls} مرةً. ظهرت جميع الأرقام من 1 إلى 6 مرةً واحدةً على الأقل، وظهر الرقم 1 مرات أكثر من أي رقم آخر. جمعت أنوار كل الأرقام التي ظهرت فحصلت على أكبر مجموع ممكن. ما هذا المجموع؟`
        : `قامت أنوار برمي حجر نرد عادي ${rolls} مرةً. ظهرت جميع الأرقام من 1 إلى 6 مرةً واحدةً على الأقل، وظهر الرقم 6 مرات أكثر من أي رقم آخر. جمعت أنوار كل الأرقام التي ظهرت فحصلت على أصغر مجموع ممكن. ما هذا المجموع؟`,
      promptEn: isOfficial
        ? `Anwar rolled a standard die ${rolls} times. Every number 1..6 appeared at least once, and 1 appeared strictly more times than any other number. What is the largest possible sum of all ${rolls} rolls?`
        : `Anwar rolled a standard die ${rolls} times. Every number 1..6 appeared at least once, and 6 appeared strictly more times than any other number. What is the smallest possible sum of all ${rolls} rolls?`,
      visual: {
        component: "FunctionTable",
        rendererVersion: "1.0.0",
        ariaLabelAr: `جدول شروط رمي حجر النرد ${rolls} مرة`,
        preserveLtrCoordinates: true,
        data: {
          captionAr: `${rolls} رمية • كل وجه ≥ 1`,
          captionEn: `${rolls} rolls • every face ≥ 1`,
          headers: ["الشرط", "القيمة"],
          rows: [
            ["عدد الرميات", String(rolls)],
            ["الأكثر ظهوراً", isOfficial ? "الوجه 1" : "الوجه 6"],
            ["الهدف", isOfficial ? "أكبر مجموع" : "أصغر مجموع"],
          ],
        },
      },
      options,
      correctOptionId,
      parameters: { mode, rolls },
      summaryAr: `نخصص رميةً لكل وجه أولاً (مجموعها 21)، ثم نختار عدد مرات ظهور الوجه ${isOfficial ? "1" : "6"} ليُعطي ${isOfficial ? "أكبر" : "أصغر"} مجموع ممكن وهو ${ans}.`,
      summaryEn: `Reserving one of each face (sum 21) and optimizing the frequency of ${isOfficial ? 1 : 6} yields ${ans}.`,
      stepsAr: [
        `تظهر الأوجه 1..6 مرةً واحدةً على الأقل (6 رميات مجموعها 21)، وتتبقى ${rolls - 6} رميةً.`,
        isOfficial
          ? `نجرّب عدد مرات ظهور الرقم 1 (ليكن c) ونضع أكبر عدد ممكن (حتى c − 1) من الوجوه 6 ثم 5 ثم 4.`
          : `نجرّب عدد مرات ظهور الرقم 6 (ليكن c) ونضع أكبر عدد ممكن (حتى c − 1) من الوجوه 1 ثم 2 ثم 3.`,
        `بمقارنة القيم الممكنة لـ c نجد أن المجموع الأمثل هو ${ans}.`,
      ],
      stepsEn: [`Optimizing over the count c of the most frequent face gives ${ans}.`],
      hintsAr: [
        `ضع جانباً رميةً واحدةً لكل وجه من 1 إلى 6 (مجموعها 21).`,
        `إذا ظهر الوجه الأكثر تكراراً c مرة، فكل وجه آخر يمكن أن يظهر على الأكثر (c − 1) مرة.`,
        isOfficial
          ? `ركّز بقية الرميات في الوجوه 6 و5 و4 وقارن بين قيم c المتجاورة.`
          : `ركّز بقية الرميات في الوجوه 1 و2 و3 وقارن بين قيم c المتجاورة.`,
      ],
      hintsEn: [
        `Reserve 1+2+3+4+5+6 = 21 first.`,
        `Every other face can appear at most c − 1 times.`,
        `Test adjacent feasible values of c to find the optimum.`,
      ],
    };
  },
  solve: (p) => String(solveDiceExtreme(p.rolls as number, p.mode as string)),
});

function solvePolygonChords(n: number, mode: string): number {
  let validK = 0;
  for (let k = 1; k < n / 2; k++) {
    // Central angle is 360*k / n; chord > R iff angle > 60 iff 6k > n; chord < R iff 6k < n
    if (mode === "official") {
      if (6 * k > n) validK++;
    } else {
      if (6 * k < n) validK++;
    }
  }
  return n * validK;
}

// Source: Kangaroo KSA 2024 Junior Q28
const KSA_L5_T5_03 = makeKangarooTemplate({
  templateId: "KSA-L5-T5-03",
  axis: "SPA",
  points: 5,
  build(rng) {
    const mode = rng.bool() ? "official" : "parallel";
    const n =
      mode === "official"
        ? rng.pick([14, 16, 18, 20, 22, 24, 26]) // Official 2024 Q28 is 20 -> 120!
        : rng.pick([14, 16, 19, 20, 22, 25, 26]); // shorter than radius (1 <= k < n/6)
    const ans = solvePolygonChords(n, mode);
    const validK = ans / n;

    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [
        ans - n,
        ans + n,
        ans - Math.floor(n / 2),
        ans + Math.floor(n / 2),
        2 * ans,
      ],
      minAllowed: 10,
      maxAllowed: 300,
    });

    const isOfficial = mode === "official";
    return {
      scenarioId: mode,
      promptAr: isOfficial
        ? `مضلع منتظم به ${n} رأساً مرسوم على محيط دائرة. رسم داوود جميع الأوتار الممكنة التي تربط أزواجاً من هذه الرؤوس (بما في ذلك أضلاع المضلع). كم عدد الأوتار التي يكون طولها أطول تماماً من نصف قطر الدائرة وأقصر تماماً من قطرها؟`
        : `مضلع منتظم به ${n} رأساً مرسوم على محيط دائرة. رسم داوود جميع الأوتار الممكنة التي تربط أزواجاً من هذه الرؤوس (بما في ذلك أضلاع المضلع). كم عدد الأوتار التي يكون طولها أقصر تماماً من نصف قطر الدائرة؟`,
      promptEn: isOfficial
        ? `A regular ${n}-gon is inscribed in a circle. David draws all chords connecting pairs of vertices (including sides). How many chords are strictly longer than the radius and strictly shorter than the diameter?`
        : `A regular ${n}-gon is inscribed in a circle. David draws all chords connecting pairs of vertices (including sides). How many chords are strictly shorter than the radius?`,
      visual: {
        component: "GeometryDiagram",
        rendererVersion: "1.0.0",
        ariaLabelAr: `مضلع منتظم له ${n} رأساً مرسوم على دائرة`,
        preserveLtrCoordinates: true,
        data: {
          variant: "polygon-angles",
          params: { sides: 8 },
          captionAr: `مضلع منتظم بـ ${n} رأساً على دائرة`,
          captionEn: `Regular ${n}-gon on a circle`,
          labels: [`n = ${n}`],
        },
      },
      options,
      correctOptionId,
      parameters: { mode, n },
      summaryAr: `الوتر يساوي نصف القطر عند زاوية مركزية 60° (أي k = n/6 خطوات). لكل رأس يوجد ${2 * validK} وتراً تحقق الشرط، وبقسمة ${n} × ${2 * validK} على 2 نجد ${ans} وتراً.`,
      summaryEn: `Chords equal R at central angle 60° (k = n/6). Each vertex has ${2 * validK} valid chords, giving ${n} × ${2 * validK} / 2 = ${ans}.`,
      stepsAr: [
        `الزاوية المركزية بين رأسين متجاورين هي 360° / ${n}.`,
        `لكي يساوي الوتر نصف القطر تكون زاويته المركزية 60° (مثلث متطابق الأضلاع)، أي k = ${n} / 6 خطوات.`,
        isOfficial
          ? `نحتاج أعداد الخطوات الصحيحة k التي تحقق ${n}/6 < k < ${n}/2، وعددها ${validK} من كل جهة.`
          : `نحتاج أعداد الخطوات الصحيحة k التي تحقق 1 ≤ k < ${n}/6، وعددها ${validK} من كل جهة.`,
        `إذن العدد الكلي للأوتار = (${n} × ${2 * validK}) ÷ 2 = ${ans}.`,
      ],
      stepsEn: [`Valid step counts per side = ${validK}; total chords = ${n} × ${validK} = ${ans}.`],
      hintsAr: [
        `ما قياس الزاوية المركزية التي تقابل وتراً طوله يساوي نصف قطر الدائرة؟ (60°).`,
        `قارن الزاوية المركزية لكل وتر k × (360° / ${n}) مع 60° و 180°.`,
        `لا تنسَ القسمة على 2 لأن كل وتر يُعدّ مرةً من كل طرف من طرفيه!`,
      ],
      hintsEn: [
        `A chord of length R subtends a central angle of 60°.`,
        `Find integer steps k satisfying ${isOfficial ? `${n}/6 < k < ${n}/2` : `1 ≤ k < ${n}/6`}.`,
        `Multiply ${n} by the number of valid steps on one side.`,
      ],
    };
  },
  solve: (p) => String(solvePolygonChords(p.n as number, p.mode as string)),
});

function reduceFrac(num: number, den: number): string {
  const g = gcd(num, den);
  const n = num / g;
  const d = den / g;
  return d === 1 ? String(n) : `${n}/${d}`;
}

// Source: Kangaroo KSA 2023 Junior Q23
const KSA_L5_T5_04 = makeKangarooTemplate({
  templateId: "KSA-L5-T5-04",
  axis: "SPA",
  points: 5,
  build(rng) {
    const mode = rng.bool() ? "official" : "parallel";
    if (mode === "official") {
      const cfg = rng.pick([
        { W: 12, H: 10, cx: 11, cy: 6 }, // center (6,5) -> slope 1/5 (Exact 2023 Q23 slope!)
        { W: 12, H: 10, cx: 10, cy: 6 }, // slope 1/4
        { W: 12, H: 10, cx: 9, cy: 6 }, // slope 1/3
        { W: 12, H: 10, cx: 11, cy: 7 }, // slope 2/5
        { W: 12, H: 10, cx: 8, cy: 6 }, // slope 1/2
        { W: 12, H: 10, cx: 9, cy: 7 }, // slope 2/3
        { W: 12, H: 10, cx: 11, cy: 8 }, // slope 3/5
      ]);
      const mx = cfg.W / 2;
      const my = cfg.H / 2;
      const correct = reduceFrac(cfg.cy - my, cfg.cx - mx);
      const pool = ["1/5", "1/4", "1/3", "2/5", "1/2", "3/5", "2/3", "3/4"];
      const distractors = pool
        .filter((f) => f !== correct)
        .slice(0, 4)
        .map((f) => ({ canonicalValue: f, labelAr: f, labelEn: f }));
      const { options, correctOptionId } = buildFiveChoiceOptions({
        rng,
        correct: { canonicalValue: correct, labelAr: correct, labelEn: correct },
        distractors,
      });
      return {
        scenarioId: mode,
        promptAr: `مستطيل رؤوسه (0, 0)، (${cfg.W}, 0)، (${cfg.W}, ${cfg.H})، (0, ${cfg.H})، قُطعت منه دائرة تقع بالكامل داخله مركزها (${cfg.cx}, ${cfg.cy}) ونصف قطرها 1. ما ميل المستقيم المار بالمركز (${cfg.cx}, ${cfg.cy}) الذي يقسم المساحة المتبقية من المستطيل إلى قسمين متساويين؟`,
        promptEn: `A rectangle with vertices (0,0), (${cfg.W},0), (${cfg.W},${cfg.H}), (0,${cfg.H}) has a circle of center (${cfg.cx},${cfg.cy}) and radius 1 cut out of it. What is the slope of the line through (${cfg.cx},${cfg.cy}) that bisects the remaining area?`,
        visual: {
          component: "CoordinateGraph",
          rendererVersion: "1.0.0",
          ariaLabelAr: `مستطيل في المستوى الإحداثي ومركز الدائرة المقطوعة منه`,
          preserveLtrCoordinates: true,
          data: {
            maxCoord: 12,
            connectPolygon: true,
            captionAr: `مركز الدائرة (${cfg.cx}, ${cfg.cy})`,
            captionEn: `Circle center (${cfg.cx}, ${cfg.cy})`,
            points: [
              { x: 0, y: 0, label: "(0,0)" },
              { x: cfg.W, y: 0, label: `(${cfg.W},0)` },
              { x: cfg.W, y: cfg.H, label: `(${cfg.W},${cfg.H})` },
              { x: 0, y: cfg.H, label: `(0,${cfg.H})` },
            ],
          },
        },
        options,
        correctOptionId,
        parameters: { mode, ...cfg },
        summaryAr: `المستقيم الذي ينصّف المساحة المتبقية يجب أن يمر بمركز المستطيل (${mx}, ${my}) ومركز الدائرة (${cfg.cx}, ${cfg.cy}) معاً، فميله = (${cfg.cy} − ${my}) / (${cfg.cx} − ${mx}) = ${correct}.`,
        summaryEn: `The area-bisecting line passes through both centers (${mx},${my}) and (${cfg.cx},${cfg.cy}), with slope ${correct}.`,
        stepsAr: [
          `أي مستقيم يمر بمركز المستطيل (${mx}, ${my}) ينصّف مساحة المستطيل، وأي مستقيم يمر بمركز الدائرة (${cfg.cx}, ${cfg.cy}) ينصّف مساحة الدائرة.`,
          `إذن المستقيم الواصل بين المركزين ينصّف المساحة المتبقية.`,
          `الميل = (${cfg.cy} − ${my}) ÷ (${cfg.cx} − ${mx}) = ${correct}.`,
        ],
        stepsEn: [`Slope = (${cfg.cy} − ${my}) / (${cfg.cx} − ${mx}) = ${correct}.`],
        hintsAr: [
          `أي مستقيم ينصّف مساحة المستطيل يجب أن يمر بنقطة تقاطع قطريه (مركزه).`,
          `احسب إحداثيي مركز المستطيل: (${cfg.W}/2, ${cfg.H}/2) = (${mx}, ${my}).`,
          `احسب ميل المستقيم الواصل بين (${mx}, ${my}) و (${cfg.cx}, ${cfg.cy}).`,
        ],
        hintsEn: [
          `Any line through a rectangle's center bisects its area.`,
          `Find rectangle center (${mx}, ${my}).`,
          `Compute slope between (${mx}, ${my}) and (${cfg.cx}, ${cfg.cy}).`,
        ],
      };
    }

    // Parallel: ask for the y-intercept where the bisecting line crosses the left edge x = 0!
    const cfg = rng.pick([
      { W: 12, H: 10, cx: 9, cy: 6 }, // slope 1/3 -> y(0) = 5 - 2 = 3
      { W: 12, H: 10, cx: 8, cy: 6 }, // slope 1/2 -> y(0) = 5 - 3 = 2
      { W: 12, H: 10, cx: 9, cy: 7 }, // slope 2/3 -> y(0) = 5 - 4 = 1
      { W: 12, H: 12, cx: 9, cy: 7 }, // center (6,6), slope 1/3 -> y(0) = 4
      { W: 12, H: 12, cx: 8, cy: 7 }, // slope 1/2 -> y(0) = 3
      { W: 12, H: 12, cx: 9, cy: 8 }, // slope 2/3 -> y(0) = 2
      { W: 8, H: 10, cx: 6, cy: 6 }, // center (4,5), slope 1/2 -> y(0) = 3
    ]);
    const mx = cfg.W / 2;
    const my = cfg.H / 2;
    const ans = my - ((cfg.cy - my) * mx) / (cfg.cx - mx);
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [ans - 1, ans + 1, ans + 2, my, cfg.cy],
      minAllowed: 0,
      maxAllowed: 12,
    });
    return {
      scenarioId: mode,
      promptAr: `مستطيل رؤوسه (0, 0)، (${cfg.W}, 0)، (${cfg.W}, ${cfg.H})، (0, ${cfg.H})، قُطعت منه دائرة تقع داخله مركزها (${cfg.cx}, ${cfg.cy}) ونصف قطرها 1. المستقيم الذي يقسم المساحة المتبقية إلى نصفين متساويين يقطع المحور الصادي (x = 0) عند النقطة (0, y). ما قيمة y؟`,
      promptEn: `A rectangle (0,0)–(${cfg.W},${cfg.H}) has a circle centered at (${cfg.cx},${cfg.cy}) of radius 1 cut out. The line bisecting the remaining area crosses the y-axis at (0, y). What is y?`,
      visual: {
        component: "CoordinateGraph",
        rendererVersion: "1.0.0",
        ariaLabelAr: `مستطيل في المستوى الإحداثي مع نقطة تقاطع المستقيم المنصّف للمساحة مع المحور الصادي`,
        preserveLtrCoordinates: true,
        data: {
          maxCoord: 12,
          connectPolygon: true,
          captionAr: `مركز الدائرة (${cfg.cx}, ${cfg.cy})`,
          captionEn: `Circle center (${cfg.cx}, ${cfg.cy})`,
          points: [
            { x: 0, y: 0, label: "(0,0)" },
            { x: cfg.W, y: 0, label: `(${cfg.W},0)` },
            { x: cfg.W, y: cfg.H, label: `(${cfg.W},${cfg.H})` },
            { x: 0, y: cfg.H, label: `(0,${cfg.H})` },
          ],
        },
      },
      options,
      correctOptionId,
      parameters: { mode, ...cfg },
      summaryAr: `المستقيم يمر بمركزي المستطيل (${mx}, ${my}) والدائرة (${cfg.cx}, ${cfg.cy})، وبالتعويض x = 0 في معادلته نجد y = ${ans}.`,
      summaryEn: `The line through (${mx},${my}) and (${cfg.cx},${cfg.cy}) has y-intercept ${ans}.`,
      stepsAr: [
        `مركز المستطيل هو (${mx}, ${my}) ومركز الدائرة (${cfg.cx}, ${cfg.cy}).`,
        `الميل m = (${cfg.cy} − ${my}) / (${cfg.cx} − ${mx}) = ${reduceFrac(cfg.cy - my, cfg.cx - mx)}.`,
        `معادلة المستقيم: y − ${my} = m(x − ${mx})، وعند x = 0 نحصل على y = ${ans}.`,
      ],
      stepsEn: [`y-intercept = ${my} − m·${mx} = ${ans}.`],
      hintsAr: [
        `المستقيم المنصّف يمر بمركز المستطيل (${mx}, ${my}) وبمركز الدائرة (${cfg.cx}, ${cfg.cy}).`,
        `احسب ميل هذا المستقيم أولاً.`,
        `عوّض x = 0 في معادلة المستقيم لإيجاد المقطع الصادي y.`,
      ],
      hintsEn: [
        `Find the line through (${mx}, ${my}) and (${cfg.cx}, ${cfg.cy}).`,
        `Compute its slope m.`,
        `Evaluate y at x = 0.`,
      ],
    };
  },
  solve: (p) => {
    const mx = (p.W as number) / 2;
    const my = (p.H as number) / 2;
    const cx = p.cx as number;
    const cy = p.cy as number;
    if (p.mode === "official") {
      return reduceFrac(cy - my, cx - mx);
    }
    return String(Math.round(my - ((cy - my) * mx) / (cx - mx)));
  },
});

function solveBatteryHours(a: number, b: number, c: number, chargePct: number): number {
  // (x / 3) * (1/a + 1/b + 1/c) = chargePct / 100
  const rateSum = 1 / a + 1 / b + 1 / c;
  return Math.round(((3 * chargePct) / 100) / rateSum);
}

// Source: Kangaroo KSA 2023 Junior Q24
const KSA_L5_T5_05 = makeKangarooTemplate({
  templateId: "KSA-L5-T5-05",
  axis: "TIM",
  points: 5,
  build(rng) {
    const mode = rng.bool() ? "official" : "parallel";
    const cfg =
      mode === "official"
        ? rng.pick([
            { a: 32, b: 20, c: 80, chargePct: 50 }, // 16 (Official 2023 Q24!)
            { a: 24, b: 16, c: 48, chargePct: 50 }, // 12
            { a: 30, b: 20, c: 60, chargePct: 50 }, // 15
            { a: 36, b: 24, c: 72, chargePct: 50 }, // 18
            { a: 40, b: 24, c: 120, chargePct: 50 }, // 20
            { a: 48, b: 30, c: 120, chargePct: 50 }, // 24
          ])
        : rng.pick([
            { a: 24, b: 16, c: 48, chargePct: 100 }, // 24
            { a: 30, b: 20, c: 60, chargePct: 100 }, // 30
            { a: 18, b: 12, c: 36, chargePct: 100 }, // 18
            { a: 36, b: 18, c: 36, chargePct: 100 }, // 27
            { a: 40, b: 24, c: 120, chargePct: 100 }, // 40
            { a: 32, b: 20, c: 80, chargePct: 100 }, // 32
          ]);

    const ans = solveBatteryHours(cfg.a, cfg.b, cfg.c, cfg.chargePct);
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [ans - 4, ans - 2, ans + 2, ans + 4, Math.round(ans / 2)],
      minAllowed: 6,
      maxAllowed: 50,
    });

    const isOfficial = mode === "official";
    return {
      scenarioId: mode,
      promptAr: `عندما يكون هاتف محمد مشحوناً بالكامل، ينفد الشحن في ${cfg.a} ساعةً للمكالمات فقط، وفي ${cfg.b} ساعةً للإنترنت فقط، وفي ${cfg.c} ساعةً دون استخدام. ركب محمد القطار وهاتفه ${isOfficial ? "مشحون إلى النصف (50%)" : "مشحون بالكامل (100%)"}. قضى في القطار أوقاتاً متساويةً في المكالمات والإنترنت وعدم الاستخدام حتى نفد الشحن لحظة الوصول. كم ساعةً استغرقت رحلة القطار؟`,
      promptEn: `A fully charged phone lasts ${cfg.a} h on calls only, ${cfg.b} h on internet only, and ${cfg.c} h on standby. Mohammed boards a train at ${cfg.chargePct}% battery and spends equal time on calls, internet, and standby until the battery hits 0% upon arrival. How many hours did the trip take?`,
      visual: {
        component: "FunctionTable",
        rendererVersion: "1.0.0",
        ariaLabelAr: `جدول استهلاك بطارية الهاتف في الأوضاع الثلاثة`,
        preserveLtrCoordinates: true,
        data: {
          captionAr: `الشحن الابتدائي = ${cfg.chargePct}% • أوقات متساوية`,
          captionEn: `Initial charge = ${cfg.chargePct}% • Equal times`,
          headers: ["الوضع", "زمن النفاد (100%)", "معدل الاستهلاك/ساعة"],
          rows: [
            ["مكالمات", `${cfg.a} ساعة`, `1/${cfg.a}`],
            ["إنترنت", `${cfg.b} ساعة`, `1/${cfg.b}`],
            ["انتظار", `${cfg.c} ساعة`, `1/${cfg.c}`],
          ],
        },
      },
      options,
      correctOptionId,
      parameters: { mode, ...cfg },
      summaryAr: `المعادلة (x/3)(1/${cfg.a} + 1/${cfg.b} + 1/${cfg.c}) = ${isOfficial ? "1/2" : "1"}، وبحلها نجد زمن الرحلة x = ${ans} ساعةً.`,
      summaryEn: `Solving (x/3)(1/${cfg.a} + 1/${cfg.b} + 1/${cfg.c}) = ${cfg.chargePct / 100} gives x = ${ans} hours.`,
      stepsAr: [
        `إذا استغرقت الرحلة x ساعةً، فإن كل وضع يستهلك البطارية لمدة x/3 ساعة.`,
        `إجمالي الاستهلاك = (x/3)(1/${cfg.a} + 1/${cfg.b} + 1/${cfg.c}) = ${isOfficial ? "1/2" : "1"}.`,
        `بتوحيد المقامات وحل المعادلة نجد x = ${ans} ساعةً.`,
      ],
      stepsEn: [`(x/3)(1/${cfg.a} + 1/${cfg.b} + 1/${cfg.c}) = ${cfg.chargePct / 100} → x = ${ans}.`],
      hintsAr: [
        `احسب نسبة ما يُستهلك من البطارية في ساعة واحدة لكل وضع.`,
        `بما أن الأوقات الثلاثة متساوية، فكل وضع يأخذ ثلث زمن الرحلة (x/3).`,
        `ساوِ مجموع الاستهلاكات الثلاثة بـ ${isOfficial ? "1/2 (نصف شحن)" : "1 (شحن كامل)"}.`,
      ],
      hintsEn: [
        `Hourly drain rates are 1/${cfg.a}, 1/${cfg.b}, and 1/${cfg.c}.`,
        `Each mode runs for x/3 hours.`,
        `Set total drain equal to ${cfg.chargePct / 100}.`,
      ],
    };
  },
  solve: (p) =>
    String(
      solveBatteryHours(
        p.a as number,
        p.b as number,
        p.c as number,
        p.chargePct as number
      )
    ),
});

function solveThreeDigitMinusSum(mode: string, filter: string, modM: number): number {
  let count = 0;
  for (let x = 100; x <= 999; x++) {
    const diff = x - digitSum(x);
    if (mode === "official") {
      // diff must be a 3-digit repdigit (111, 222, ..., 999)
      if (diff >= 111 && diff <= 999 && diff % 111 === 0) {
        if (filter === "all") count++;
        else if (filter === "even" && x % 2 === 0) count++;
        else if (filter === "odd" && x % 2 === 1) count++;
        else if (filter === "div5" && x % 5 === 0) count++;
        else if (filter === "le500" && x <= 500) count++;
        else if (filter === "distinct") {
          const a = Math.floor(x / 100);
          const b = Math.floor((x % 100) / 10);
          const c = x % 10;
          if (a !== b && b !== c && a !== c) count++;
        }
      }
    } else {
      // diff is a multiple of modM
      if (diff % modM === 0) count++;
    }
  }
  return count;
}

// Source: Kangaroo KSA 2023 Junior Q27
const KSA_L5_T5_06 = makeKangarooTemplate({
  templateId: "KSA-L5-T5-06",
  axis: "NUM",
  points: 5,
  build(rng) {
    const mode = rng.bool() ? "official" : "parallel";
    const filter =
      mode === "official"
        ? rng.pick(["all", "even", "odd", "div5", "le500", "distinct"])
        : "none";
    const modM = mode === "official" ? 111 : rng.pick([45, 63, 72, 81, 90, 99, 108]);
    const ans = solveThreeDigitMinusSum(mode, filter, modM);

    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors:
        mode === "official"
          ? [2, 3, 10, 16, 20, 30, ans + 2, ans - 2]
          : [ans - 10, ans + 10, ans - 5, ans + 5, 90, 100],
      minAllowed: 1,
      maxAllowed: 250,
    });

    const isOfficial = mode === "official";
    const filterArMap: Record<string, string> = {
      all: "المكوّنة من ثلاثة أرقام",
      even: "الزوجية المكوّنة من ثلاثة أرقام",
      odd: "الفردية المكوّنة من ثلاثة أرقام",
      div5: "المكوّنة من ثلاثة أرقام وتقبل القسمة على 5",
      le500: "المكوّنة من ثلاثة أرقام والأقل من 500",
      distinct: "المكوّنة من ثلاثة أرقام مختلفة فيما بينها",
    };
    const filterEnMap: Record<string, string> = {
      all: "three-digit positive integers",
      even: "even three-digit positive integers",
      odd: "odd three-digit positive integers",
      div5: "three-digit positive integers divisible by 5",
      le500: "three-digit positive integers less than 500",
      distinct: "three-digit positive integers with all distinct digits",
    };

    return {
      scenarioId: mode,
      promptAr: isOfficial
        ? `كم عدد الأعداد الصحيحة الموجبة x ${filterArMap[filter]}، بحيث إن ناتج طرح مجموع أرقام x من العدد x نفسه يعطي عدداً مكوّناً من ثلاثة أرقام متشابهة؟`
        : `كم عدد الأعداد الصحيحة الموجبة x المكوّنة من ثلاثة أرقام (من 100 إلى 999)، بحيث إن ناتج طرح مجموع أرقام x من العدد x نفسه يقبل القسمة على ${modM}؟`,
      promptEn: isOfficial
        ? `How many ${filterEnMap[filter]} x are there such that subtracting the sum of digits of x from x gives a three-digit number whose digits are all the same?`
        : `How many three-digit positive integers x (100..999) satisfy that x minus the sum of its digits is divisible by ${modM}?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `معادلة طرح مجموع الأرقام من عدد ثلاثي الخانات`,
        preserveLtrCoordinates: true,
        data: {
          badgeAr: "طرح مجموع الأرقام",
          badgeEn: "Subtracting Digit Sum",
          lines: [
            `x = 100a + 10b + c`,
            `x − (a + b + c) = 9(11a + b)`,
            isOfficial ? `9(11a + b) = 111d` : `${modM} | 9(11a + b)`,
          ],
        },
      },
      options,
      correctOptionId,
      parameters: { mode, filter, modM },
      summaryAr: isOfficial
        ? `الفرق 9(11a + b) = 111d يعطي (a,b) ∈ {(3,4), (6,8)} مع أي رقم آحاد c ∈ {0..9}، وبتطبيق شرط المسألة يكون العدد ${ans}.`
        : `الفرق 9(11a + b) يقبل القسمة على ${modM} أي (11a + b) يقبل القسمة على ${modM / 9} (مع 10 خيارات للآحاد c)، فيكون العدد ${ans}.`,
      summaryEn: isOfficial
        ? `9(11a + b) = 111d forces (a,b) ∈ {(3,4),(6,8)}; applying the condition gives ${ans}.`
        : `${modM / 9} | (11a + b) with 10 choices for c gives ${ans} integers.`,
      stepsAr: isOfficial
        ? [
            `نكتب x = 100a + 10b + c، فيكون x − (a + b + c) = 99a + 9b = 9(11a + b) (لا يعتمد على c!).`,
            `مساواة 9(11a + b) = 111d تعطي 3(11a + b) = 37d، فتكون d ∈ {3, 6} ومنه 11a + b ∈ {37, 74}.`,
            `الزوجان الممكنان لـ (a, b) هما (3, 4) و (6, 8)، أي الأعداد 340..349 و 680..689؛ وعدد ما يحقق الشرط هو ${ans}.`,
          ]
        : [
            `x − (a + b + c) = 9(11a + b) مستقل تماماً عن رقم الآحاد c (وله 10 قيم 0..9).`,
            `الشرط يكافئ أن يقبل (11a + b) القسمة على ${modM} ÷ 9 = ${modM / 9}.`,
            `بإحصاء الأزواج (a, b) وضربها في 10 نجد ${ans} عدداً.`,
          ],
      stepsEn: [`x − S(x) = 9(11a + b) independent of c → exact count = ${ans}.`],
      hintsAr: [
        `اكتب العدد بالصورة التحليلية 100a + 10b + c ثم اطرح (a + b + c).`,
        `لاحظ أن رقم الآحاد c يختفي تماماً من الناتج 9(11a + b)!`,
        isOfficial
          ? `العدد المكوّن من ثلاثة أرقام متشابهة يساوي 111d = 3 × 37 × d.`
          : `اقسم الشرط على 9 لتحصل على قابلية قسمة (11a + b) على ${modM / 9}.`,
      ],
      hintsEn: [
        `Expand x − (a + b + c) = 9(11a + b).`,
        `Notice the units digit c cancels completely!`,
        isOfficial ? `Solve 3(11a + b) = 37d.` : `Count (a,b) pairs with ${modM / 9} | (11a + b), then multiply by 10.`,
      ],
    };
  },
  solve: (p) =>
    String(solveThreeDigitMinusSum(p.mode as string, p.filter as string, p.modM as number)),
});

function solveFootballPoints(teams: number, totalPts: number, mode: string): number {
  const matches = (teams * (teams - 1)) / 2;
  const decisive = totalPts - 2 * matches;
  if (mode === "official") {
    const champWins = Math.min(decisive, teams - 1);
    const champDraws = teams - 1 - champWins;
    return 3 * champWins + champDraws;
  }
  // Parallel: minimum possible points of the last-place team (loses as many decisive matches as possible)
  const lastLosses = Math.min(decisive, teams - 1);
  return teams - 1 - lastLosses;
}

// Source: Kangaroo KSA 2022 Junior Q22
const KSA_L5_T5_07 = makeKangarooTemplate({
  templateId: "KSA-L5-T5-07",
  axis: "COM",
  points: 5,
  build(rng) {
    const mode = rng.bool() ? "official" : "parallel";
    const cfg = rng.pick([
      { teams: 8, decisive: 5 }, // matches=28, totalPts=61, champ=17, last=2 (Official 2022 Q22!)
      { teams: 8, decisive: 4 }, // totalPts=60, champ=15, last=3
      { teams: 7, decisive: 4 }, // matches=21, totalPts=46, champ=14, last=2
      { teams: 9, decisive: 6 }, // matches=36, totalPts=78, champ=20, last=2
      { teams: 6, decisive: 3 }, // matches=15, totalPts=33, champ=11, last=2
      { teams: 10, decisive: 5 }, // matches=45, totalPts=95, champ=19, last=4
      { teams: 7, decisive: 3 }, // matches=21, totalPts=45, champ=12, last=3
    ]);
    const matches = (cfg.teams * (cfg.teams - 1)) / 2;
    const totalPts = 2 * matches + cfg.decisive;
    const ans = solveFootballPoints(cfg.teams, totalPts, mode);

    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors:
        mode === "official"
          ? [ans - 2, ans - 1, ans + 1, ans + 2, 3 * (cfg.teams - 1)]
          : [0, 1, 2, 3, 4, 5, ans + 2],
      minAllowed: 0,
      maxAllowed: 30,
    });

    const isOfficial = mode === "official";
    return {
      scenarioId: mode,
      promptAr: isOfficial
        ? `تشارك ${cfg.teams} فرق في بطولة لكرة القدم، يواجه فيها كل فريق بقية الفرق مرةً واحدةً فقط. يحصل الفائز على 3 نقاط والخاسر على 0، وفي حالة التعادل يحصل كل فريق على نقطة واحدة. في نهاية البطولة كان مجموع نقاط جميع الفرق ${totalPts} نقطةً. ما أكبر عدد من النقاط يمكن أن يحصل عليه الفريق البطل؟`
        : `تشارك ${cfg.teams} فرق في بطولة لكرة القدم، يواجه فيها كل فريق بقية الفرق مرةً واحدةً فقط (الفوز 3 نقاط، التعادل نقطة لكل فريق، الخسارة 0). في نهاية البطولة كان مجموع نقاط جميع الفرق ${totalPts} نقطةً. ما أصغر عدد ممكن من النقاط يحصل عليه الفريق صاحب المركز الأخير؟`,
      promptEn: isOfficial
        ? `${cfg.teams} teams play a round-robin football tournament (win = 3 pts, draw = 1 pt each, loss = 0). At the end, the sum of all teams' points is ${totalPts}. What is the largest possible number of points the champion could have obtained?`
        : `${cfg.teams} teams play a round-robin football tournament (3 pts win, 1 pt draw, 0 loss). Total points across all teams is ${totalPts}. What is the smallest possible number of points for the last-place team?`,
      visual: {
        component: "FunctionTable",
        rendererVersion: "1.0.0",
        ariaLabelAr: `جدول بيانات بطولة كرة القدم لعدد ${cfg.teams} فرق`,
        preserveLtrCoordinates: true,
        data: {
          captionAr: `دوري من دور واحد • ${cfg.teams} فرق`,
          captionEn: `Single Round-Robin • ${cfg.teams} Teams`,
          headers: ["المعطى", "القيمة"],
          rows: [
            ["عدد الفرق", String(cfg.teams)],
            ["إجمالي المباريات", String(matches)],
            ["مجموع النقاط الكلي", String(totalPts)],
          ],
        },
      },
      options,
      correctOptionId,
      parameters: { mode, teams: cfg.teams, totalPts },
      summaryAr: `عدد المباريات ${matches} (حدها الأدنى ${2 * matches} نقطةً عند التعادل الكامل)، إذن عدد المباريات الحاسمة = ${totalPts} − ${2 * matches} = ${cfg.decisive}، ومنه ${isOfficial ? `أقصى نقاط للبطل = 3×${cfg.decisive} + ${cfg.teams - 1 - cfg.decisive} = ${ans}` : `أقل نقاط للأخير = ${cfg.teams - 1} − ${cfg.decisive} = ${ans}`}.`,
      summaryEn: `Total matches = ${matches}, so decisive games = ${totalPts} − ${2 * matches} = ${cfg.decisive}, yielding ${ans} points.`,
      stepsAr: [
        `عدد المباريات الكلي = ${cfg.teams} × ${cfg.teams - 1} ÷ 2 = ${matches} مباراةً.`,
        `كل تعادل يضيف نقطتين للمجموع، وكل فوز يضيف 3 نقاط (بزيادة +1 عن التعادل).`,
        `إذن عدد المباريات التي انتهت بفوز = ${totalPts} − 2×${matches} = ${cfg.decisive} مباراةً.`,
        isOfficial
          ? `لتحقيق أكبر رصيد للبطل يفوز بالمباريات الحاسمة الـ ${cfg.decisive} ويتعادل في الباقي (${cfg.teams - 1 - cfg.decisive}): 3×${cfg.decisive} + ${cfg.teams - 1 - cfg.decisive} = ${ans}.`
          : `لتحقيق أقل رصيد للأخير يخسر جميع المباريات الحاسمة الـ ${cfg.decisive} ويتعادل في الباقي: ${cfg.teams - 1} − ${cfg.decisive} = ${ans}.`,
      ],
      stepsEn: [`Decisive matches = ${cfg.decisive} → answer = ${ans}.`],
      hintsAr: [
        `احسب العدد الكلي للمباريات في البطولة: n(n − 1) / 2.`,
        `المباراة المنتهية بالتعادل تضيف نقطتين للمجموع الكلي، بينما الفوز يضيف 3 نقاط.`,
        `اطرح ضعف عدد المباريات من ${totalPts} لتعرف العدد الدقيق للمباريات التي لم تنتهِ بالتعادل!`,
      ],
      hintsEn: [
        `Total matches = ${cfg.teams}(${cfg.teams} − 1)/2 = ${matches}.`,
        `Each decisive game adds +1 to the baseline 2×${matches}.`,
        `Find the exact number of decisive matches (${cfg.decisive}).`,
      ],
    };
  },
  solve: (p) =>
    String(solveFootballPoints(p.teams as number, p.totalPts as number, p.mode as string)),
});

// Source: Kangaroo KSA 2022 Junior Q23
const KSA_L5_T5_08 = makeKangarooTemplate({
  templateId: "KSA-L5-T5-08",
  axis: "NUM",
  points: 5,
  build(rng) {
    const mode = rng.bool() ? "official" : "parallel";
    if (mode === "official") {
      // Constant difference s_i - g_i = d for all three ranks
      const cfg = rng.pick([
        { g: [5, 3, 1], d: 5, G: 200, N: 80 }, // S = 600 (Official 2022 Q23!)
        { g: [6, 4, 2], d: 4, G: 240, N: 60 }, // S = 480
        { g: [5, 3, 2], d: 6, G: 210, N: 70 }, // S = 630
        { g: [7, 4, 1], d: 5, G: 180, N: 50 }, // S = 430
        { g: [6, 3, 1], d: 4, G: 220, N: 90 }, // S = 580
        { g: [5, 4, 2], d: 3, G: 250, N: 75 }, // S = 475
      ]);
      const S = cfg.G + cfg.d * cfg.N;
      const ans = cfg.N;
      const { options, correctOptionId } = buildFiveNumericOptions({
        rng,
        correct: ans,
        pedagogicalDistractors: [ans - 20, ans - 10, ans + 10, ans + 15, ans - 8],
        minAllowed: 20,
        maxAllowed: 140,
      });
      return {
        scenarioId: mode,
        promptAr: `تقاسمت مجموعة من القراصنة (قادة وبحارة ومساعدو بحارة) ${arCount(cfg.G, AR_NOUNS.dinar)} ذهبياً و${arCount(S, AR_NOUNS.dinar)} فضياً. نال كل قائد ${cfg.g[0]} دنانير ذهبية و${cfg.g[0] + cfg.d} فضية، ونال كل بحار ${cfg.g[1]} دنانير ذهبية و${cfg.g[1] + cfg.d} فضية، ونال كل مساعد ${arCount(cfg.g[2], AR_NOUNS.dinar)} ذهبياً و${cfg.g[2] + cfg.d} فضية. ما عدد القراصنة في المجموعة؟`,
        promptEn: `A group of pirates (officers, sailors, cabin boys) divided ${cfg.G} gold dinars and ${S} silver dinars. Each officer got ${cfg.g[0]} gold & ${cfg.g[0] + cfg.d} silver, each sailor ${cfg.g[1]} gold & ${cfg.g[1] + cfg.d} silver, and each cabin boy ${cfg.g[2]} gold & ${cfg.g[2] + cfg.d} silver. How many pirates are in the group?`,
        visual: {
          component: "BalancePairs",
          rendererVersion: "1.0.0",
          ariaLabelAr: `حصص الدنانير الذهبية والفضية لرتب القراصنة الثلاث`,
          preserveLtrCoordinates: true,
          data: {
            captionAr: `الفضية − الذهبية = ${cfg.d} لكل قرصان`,
            captionEn: `Silver − Gold = ${cfg.d} per pirate`,
            scales: [
              { items: ["star", "circ"], weightLabel: `${cfg.g[0]} / ${cfg.g[0] + cfg.d}` },
              { items: ["tri", "circ"], weightLabel: `${cfg.g[1]} / ${cfg.g[1] + cfg.d}` },
              { items: ["rect", "circ"], weightLabel: `${cfg.g[2]} / ${cfg.g[2] + cfg.d}` },
            ],
          },
        },
        options,
        correctOptionId,
        parameters: { mode, G: cfg.G, S, d: cfg.d },
        summaryAr: `يزيد ما يناله كل قرصان (مهما كانت رتبته) من الدنانير الفضية على الذهبية بمقدار ${cfg.d}، إذن عدد القراصنة = (${S} − ${cfg.G}) ÷ ${cfg.d} = ${ans}.`,
        summaryEn: `Every pirate gets exactly ${cfg.d} more silver than gold dinars, so N = (${S} − ${cfg.G}) / ${cfg.d} = ${ans}.`,
        stepsAr: [
          `نلاحظ الثابت: الفارق بين الدنانير الفضية والذهبية لكل رتبة يساوي ${cfg.d} ديناراً.`,
          `إجمالي الفارق بين الفضية والذهبية للمجموعة كلها = ${S} − ${cfg.G} = ${S - cfg.G}.`,
          `إذن عدد القراصنة = ${S - cfg.G} ÷ ${cfg.d} = ${ans}.`,
        ],
        stepsEn: [`(${S} − ${cfg.G}) / ${cfg.d} = ${ans} pirates.`],
        hintsAr: [
          `قارن بين حصة الفضية وحصة الذهبية لكل رتبة من الرتب الثلاث!`,
          `ستكتشف أن (الفضية − الذهبية) مقدار ثابت يساوي ${cfg.d} لكل فرد.`,
          `اقسم الفارق الكلي (${S} − ${cfg.G}) على ${cfg.d}.`,
        ],
        hintsEn: [
          `Compute (silver − gold) for each rank.`,
          `It is the same constant ${cfg.d} for every pirate!`,
          `Divide (${S} − ${cfg.G}) by ${cfg.d}.`,
        ],
      };
    }

    // Parallel: Constant SUM g_i + s_i = d for all three ranks
    const cfg = rng.pick([
      { g: [7, 5, 3], sumPerPerson: 12, G: 260, N: 55 }, // Total=660 -> S=400
      { g: [6, 5, 3], sumPerPerson: 10, G: 300, N: 65 }, // Total=650 -> S=350
      { g: [8, 6, 4], sumPerPerson: 15, G: 360, N: 60 }, // Total=900 -> S=540
      { g: [5, 4, 2], sumPerPerson: 9, G: 240, N: 70 }, // Total=630 -> S=390
      { g: [9, 6, 3], sumPerPerson: 14, G: 320, N: 50 }, // Total=700 -> S=380
      { g: [7, 4, 2], sumPerPerson: 11, G: 300, N: 80 }, // Total=880 -> S=580
    ]);
    const S = cfg.sumPerPerson * cfg.N - cfg.G;
    const ans = cfg.N;
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [ans - 15, ans - 5, ans + 5, ans + 10, ans + 20],
      minAllowed: 25,
      maxAllowed: 120,
    });
    return {
      scenarioId: mode,
      promptAr: `تقاسم تجّار من ثلاث درجات ${arCount(cfg.G, AR_NOUNS.dinar)} ذهبياً و${arCount(S, AR_NOUNS.dinar)} فضياً. نال كل تاجر من الدرجة الأولى ${cfg.g[0]} ذهبية و${cfg.sumPerPerson - cfg.g[0]} فضية، ومن الثانية ${cfg.g[1]} ذهبية و${cfg.sumPerPerson - cfg.g[1]} فضية، ومن الثالثة ${cfg.g[2]} ذهبية و${cfg.sumPerPerson - cfg.g[2]} فضية. ما عدد التجّار الكلي؟`,
      promptEn: `Merchants of three ranks shared ${cfg.G} gold dinars and ${S} silver dinars. Rank 1 got ${cfg.g[0]} gold & ${cfg.sumPerPerson - cfg.g[0]} silver, Rank 2 got ${cfg.g[1]} gold & ${cfg.sumPerPerson - cfg.g[1]} silver, Rank 3 got ${cfg.g[2]} gold & ${cfg.sumPerPerson - cfg.g[2]} silver. How many merchants are there in total?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `تقسيم الدنانير الذهبية والفضية على التجار بمجموع ثابت لكل فرد`,
        preserveLtrCoordinates: true,
        data: {
          badgeAr: "المجموع الثابت لكل فرد",
          badgeEn: "Constant Total per Person",
          lines: [
            `Gold = ${cfg.G}  |  Silver = ${S}`,
            `Each rank gets ${cfg.sumPerPerson} dinars total`,
            `Merchants = ?`,
          ],
        },
      },
      options,
      correctOptionId,
      parameters: { mode, G: cfg.G, S, sumPerPerson: cfg.sumPerPerson },
      summaryAr: `ينال كل تاجر بغض النظر عن درجته مجموعاً ثابتاً يساوي ${cfg.sumPerPerson} ديناراً، فيكون العدد الكلي = (${cfg.G} + ${S}) ÷ ${cfg.sumPerPerson} = ${ans}.`,
      summaryEn: `Every merchant receives ${cfg.sumPerPerson} dinars total, so N = (${cfg.G} + ${S}) / ${cfg.sumPerPerson} = ${ans}.`,
      stepsAr: [
        `مجموع ما يناله كل تاجر في كل درجة = ${cfg.sumPerPerson} ديناراً.`,
        `مجموع الدنانير الكلي = ${cfg.G} + ${S} = ${cfg.G + S}.`,
        `عدد التجار = ${cfg.G + S} ÷ ${cfg.sumPerPerson} = ${ans}.`,
      ],
      stepsEn: [`(${cfg.G} + ${S}) / ${cfg.sumPerPerson} = ${ans}.`],
      hintsAr: [
        `اجمع عدد الدنانير الذهبية والفضية لكل درجة على حدة.`,
        `ستجد أن كل شخص يحصل على العدد الكلي نفسه (${cfg.sumPerPerson} ديناراً).`,
        `اقسم مجموع الدنانير الكلي على ${cfg.sumPerPerson}.`,
      ],
      hintsEn: [
        `Add gold + silver for each rank.`,
        `Every merchant gets ${cfg.sumPerPerson} dinars total.`,
        `Divide (${cfg.G} + ${S}) by ${cfg.sumPerPerson}.`,
      ],
    };
  },
  solve: (p) => {
    const G = p.G as number;
    const S = p.S as number;
    if (p.mode === "official") {
      return String((S - G) / (p.d as number));
    }
    return String((G + S) / (p.sumPerPerson as number));
  },
});

function solveSmallestDigitSumPlusAdd(K: number, addVal: number): number {
  // Smallest positive integer N with digit sum K is r99...9 (q nines, where K = 9q + r, 0 <= r <= 8).
  // Provided q > number of digits of (addVal - 1) (always true for K >= 100 and addVal <= 9999):
  // N + addVal = (N + 1) + (addVal - 1) = (r + 1)*10^q + (addVal - 1)
  // So digitSum(N + addVal) = (r + 1) + digitSum(addVal - 1).
  const r = K % 9;
  return r + 1 + digitSum(addVal - 1);
}

// Source: Kangaroo KSA 2021 Junior Q23
const KSA_L5_T5_09 = makeKangarooTemplate({
  templateId: "KSA-L5-T5-09",
  axis: "NUM",
  points: 5,
  build(rng) {
    const mode = rng.bool() ? "official" : "parallel";
    const cfg =
      mode === "official"
        ? rng.pick([
            { K: 2021, addVal: 2021 }, // r=5, S(2020)=4 -> 6+4=10 (Official 2021 Q23!)
            { K: 2023, addVal: 2023 }, // r=7, S(2022)=6 -> 8+6=14
            { K: 2024, addVal: 2024 }, // r=8, S(2023)=7 -> 9+7=16
            { K: 2026, addVal: 2026 }, // r=1, S(2025)=9 -> 2+9=11
            { K: 2027, addVal: 2027 }, // r=2, S(2026)=10 -> 3+10=13
            { K: 2028, addVal: 2028 }, // r=3, S(2027)=11 -> 4+11=15
          ])
        : rng.pick([
            { K: 2024, addVal: 1001 }, // r=8, S(1000)=1 -> 9+1=10
            { K: 2026, addVal: 2025 }, // r=1, S(2024)=8 -> 2+8=10
            { K: 1000, addVal: 2026 }, // r=1, S(2025)=9 -> 2+9=11
            { K: 1500, addVal: 1235 }, // r=6, S(1234)=10 -> 7+10=17
            { K: 2000, addVal: 505 }, // r=2, S(504)=9 -> 3+9=12
            { K: 2025, addVal: 2025 }, // r=0, S(2024)=8 -> 1+8=9
          ]);

    const ans = solveSmallestDigitSumPlusAdd(cfg.K, cfg.addVal);
    const r = cfg.K % 9;
    const q = Math.floor(cfg.K / 9);
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [ans - 2, ans - 1, ans + 2, ans + 4, ans + 9, digitSum(cfg.addVal)],
      minAllowed: 4,
      maxAllowed: 35,
    });

    return {
      scenarioId: mode,
      promptAr: `إذا كان N هو أصغر عدد صحيح موجب مجموع أرقامه ${cfg.K}، فما مجموع أرقام العدد N + ${cfg.addVal}؟`,
      promptEn: `Let N be the smallest positive integer whose sum of digits is ${cfg.K}. What is the sum of the digits of N + ${cfg.addVal}?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `أصغر عدد مجموع أرقامه ${cfg.K} ومجموع أرقام N + ${cfg.addVal}`,
        preserveLtrCoordinates: true,
        data: {
          badgeAr: "العدد ذو التسعات المتتالية",
          badgeEn: "Minimal Digit-Sum Carry",
          lines: [
            `min N with S(N) = ${cfg.K}`,
            `S(N + ${cfg.addVal}) = ?`,
          ],
        },
      },
      options,
      correctOptionId,
      parameters: { mode, K: cfg.K, addVal: cfg.addVal },
      summaryAr: `لأن ${cfg.K} = 9×${q} + ${r} فإن N = ${r === 0 ? "" : r}99...9 (${q} تسعةً). عند إضافة 1 يصبح ${r + 1}00...0 ثم نضيف ${cfg.addVal - 1}، فيكون مجموع الأرقام (${r + 1}) + ${digitSum(cfg.addVal - 1)} = ${ans}.`,
      summaryEn: `N ends in ${q} nines with leading digit ${r === 0 ? "9" : r}; N + ${cfg.addVal} = (${r + 1})·10^${q} + ${cfg.addVal - 1}, digit sum = ${ans}.`,
      stepsAr: [
        `لتصغير N نجعل عدد خاناته أقل ما يمكن بملئها بأكبر رقم (9): ${cfg.K} = 9 × ${q} + ${r}.`,
        `إذن N + 1 = ${r + 1} × 10^${q}.`,
        `وبالتالي N + ${cfg.addVal} = (N + 1) + ${cfg.addVal - 1} = ${r + 1}00...0${cfg.addVal - 1}.`,
        `مجموع أرقامه = (${r + 1}) + مجموع أرقام (${cfg.addVal - 1}) = ${r + 1} + ${digitSum(cfg.addVal - 1)} = ${ans}.`,
      ],
      stepsEn: [`S(N + ${cfg.addVal}) = (${r + 1}) + S(${cfg.addVal - 1}) = ${ans}.`],
      hintsAr: [
        `ما شكل أصغر عدد صحيح موجب مجموع أرقامه ${cfg.K}؟ (استخدم أكبر عدد من الرقم 9).`,
        `أضف 1 أولاً إلى N؛ ماذا يحدث لجميع التسعات المتتالية؟`,
        `اكتب N + ${cfg.addVal} = (N + 1) + ${cfg.addVal - 1}.`,
      ],
      hintsEn: [
        `Minimize the number of digits of N by using as many 9s as possible.`,
        `Rewrite N + ${cfg.addVal} as (N + 1) + ${cfg.addVal - 1}.`,
        `Add the leading carry digit (${r + 1}) to the digit sum of ${cfg.addVal - 1}.`,
      ],
    };
  },
  solve: (p) => String(solveSmallestDigitSumPlusAdd(p.K as number, p.addVal as number)),
});

// Source: Kangaroo KSA 2021 Junior Q26
const KSA_L5_T5_10 = makeKangarooTemplate({
  templateId: "KSA-L5-T5-10",
  axis: "NUM",
  points: 5,
  build(rng) {
    const mode = rng.bool() ? "official" : "parallel";
    // a = m^2, b = n^2, a - b = (m-n)(m+n) = prime <=> m - n = 1 and 2n + 1 is prime!
    const validN = [9, 11, 14, 15, 18, 20, 21, 23, 26, 29, 30, 33]; // 2n+1: 19,23,29,31,37,41,43,47,53,59,61,67
    const invalidN = [7, 10, 12, 13, 16, 17, 19, 22, 24, 25, 27, 28, 31, 32]; // 2n+1 composite!

    const isOfficial = mode === "official";
    let ansSq: number;
    let distractors: number[];
    if (isOfficial) {
      const nGood = rng.pick(validN);
      const nBads = rng.sample(invalidN, 4);
      ansSq = nGood * nGood;
      distractors = nBads.map((n) => n * n);
    } else {
      const nBad = rng.pick(invalidN);
      const nGoods = rng.sample(validN, 4);
      ansSq = nBad * nBad;
      distractors = nGoods.map((n) => n * n);
    }

    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ansSq,
      pedagogicalDistractors: distractors,
      minAllowed: 1,
      maxAllowed: 2000,
    });
    const rootAns = Math.round(Math.sqrt(ansSq));

    return {
      scenarioId: mode,
      promptAr: isOfficial
        ? `كلٌّ من العددين a و b هو مربع لعدد صحيح موجب. إذا كان ناتج الطرح a − b عدداً أولياً، فأيٌّ مما يلي يمكن أن يكون قيمةً للعدد b؟`
        : `كلٌّ من العددين a و b هو مربع لعدد صحيح موجب. إذا كان ناتج الطرح a − b عدداً أولياً، فأيٌّ مما يلي لا يمكن أن يكون قيمةً للعدد b؟`,
      promptEn: isOfficial
        ? `Each of a and b is the square of a positive integer, and a − b is a prime number. Which of the following COULD be b?`
        : `Each of a and b is the square of a positive integer, and a − b is a prime number. Which of the following CANNOT be b?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `الفرق بين مربعين يساوي عدداً أولياً`,
        preserveLtrCoordinates: true,
        data: {
          badgeAr: "الفرق بين مربعين وعدد أولي",
          badgeEn: "Prime Difference of Squares",
          lines: [
            `a = m²,  b = n²`,
            `m² − n² = (m − n)(m + n) = p (prime)`,
            isOfficial ? `Which b works?` : `Which b fails?`,
          ],
        },
      },
      options,
      correctOptionId,
      parameters: { mode, candidates: [ansSq, ...distractors] },
      summaryAr: `لأن (m − n)(m + n) أولي، لا بد أن يكون m − n = 1 ويكون 2n + 1 أولياً؛ وبفحص n = √b نجد أن ${ansSq} (حيث n = ${rootAns} و 2n + 1 = ${2 * rootAns + 1}) هو الخيار المطلوب.`,
      summaryEn: `m − n = 1 forces 2n + 1 to be prime; checking n = √b uniquely identifies ${ansSq} (2n + 1 = ${2 * rootAns + 1}).`,
      stepsAr: [
        `نحلّل a − b = m² − n² = (m − n)(m + n) = p حيث p أولي.`,
        `إذن العامل الأصغر m − n = 1، ومنه m = n + 1 ويكون p = 2n + 1 عدداً أولياً.`,
        `نأخذ n = √b لكل خيار ونفحص أولية 2n + 1: عند b = ${ansSq} يكون 2(${rootAns}) + 1 = ${2 * rootAns + 1} (${isOfficial ? "أولي" : "غير أولي"}).`,
      ],
      stepsEn: [`Check primality of 2√b + 1 → unique answer is ${ansSq}.`],
      hintsAr: [
        `حلّل الفرق بين مربعين: m² − n² = (m − n)(m + n).`,
        `إذا كان حاصل ضرب عددين صحيحين موجبين عدداً أولياً، فما قيمة أصغرهما؟`,
        `بما أن m − n = 1، افحص هل العدد 2√b + 1 أولي أم لا لكل خيار.`,
      ],
      hintsEn: [
        `Factor m² − n² = (m − n)(m + n).`,
        `Since it is prime, m − n = 1, so m + n = 2n + 1 must be prime.`,
        `Test 2√b + 1 for each option.`,
      ],
    };
  },
  solve: (p) => {
    const cands = p.candidates as number[];
    const check = (b: number) => isPrime(2 * Math.round(Math.sqrt(b)) + 1);
    const hit =
      p.mode === "official"
        ? cands.find((b) => check(b))!
        : cands.find((b) => !check(b))!;
    return String(hit);
  },
});

// Source: Kangaroo KSA 2020 Junior Q22
const KSA_L5_T5_11 = makeKangarooTemplate({
  templateId: "KSA-L5-T5-11",
  axis: "MEA",
  points: 5,
  build(rng) {
    const mode = rng.bool() ? "official" : "parallel";
    // Right triangle: legs d and y, hyp x, with y + x = k*d => x = d(k^2+1)/(2k), y = d(k^2-1)/(2k)
    const cfg = rng.pick([
      { d: 5, k: 5 }, // x=13, y=12 (Official 2020 Q22!)
      { d: 3, k: 3 }, // x=5, y=4
      { d: 6, k: 3 }, // x=10, y=8
      { d: 7, k: 7 }, // x=25, y=24
      { d: 9, k: 3 }, // x=15, y=12
      { d: 10, k: 5 }, // x=26, y=24
      { d: 4, k: 2 }, // x=5, y=3
      { d: 8, k: 4 }, // x=17, y=15
    ]);
    const hyp = (cfg.d * (cfg.k * cfg.k + 1)) / (2 * cfg.k);
    const perp = (cfg.d * (cfg.k * cfg.k - 1)) / (2 * cfg.k);
    const ans = mode === "official" ? hyp : perp;

    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [
        mode === "official" ? perp : hyp,
        ans - 2,
        ans + 2,
        ans + 1,
        cfg.d * cfg.k,
      ],
      minAllowed: 2,
      maxAllowed: 50,
      formatAr: (n) => `${n} كم`,
      formatEn: (n) => `${n} km`,
    });

    const isOfficial = mode === "official";
    return {
      scenarioId: mode,
      promptAr: isOfficial
        ? `تنافس أرنب وسلحفاة في سباق مسافته ${cfg.d} كم في خط مستقيم، وسرعة الأرنب ${cfg.k === 2 ? "ضعف" : `${cfg.k} أمثال`} سرعة السلحفاة. انطلق الأرنب خطأً في اتجاه عمودي على خط السباق ثم انتبه لخطئه وتحوّل بخط مستقيم إلى نقطة النهاية فوصل مع السلحفاة في الوقت نفسه. ما المسافة بين نقطة تحوّل الأرنب ونقطة النهاية؟`
        : `تنافس أرنب وسلحفاة في سباق مسافته ${cfg.d} كم في خط مستقيم، وسرعة الأرنب ${cfg.k === 2 ? "ضعف" : `${cfg.k} أمثال`} سرعة السلحفاة. انطلق الأرنب خطأً في اتجاه عمودي على خط السباق ثم تحوّل بخط مستقيم إلى نقطة النهاية فوصل مع السلحفاة في الوقت نفسه. ما المسافة التي قطعها الأرنب في الاتجاه العمودي قبل أن يتحوّل؟`,
      promptEn: isOfficial
        ? `A hare and a tortoise compete in a ${cfg.d} km straight-line race. The hare is ${cfg.k} times as fast as the tortoise. The hare mistakenly runs perpendicular to the track, then turns straight to the finish and arrives at the same time as the tortoise. What is the distance from the turning point to the finish?`
        : `In a ${cfg.d} km race, a hare (${cfg.k}× tortoise's speed) runs perpendicular to the route, then straight to the finish, tying with the tortoise. How far did the hare run perpendicular to the track before turning?`,
      visual: {
        component: "GeometryDiagram",
        rendererVersion: "1.0.0",
        ariaLabelAr: `مثلث قائم يمثل مسار السلحفاة ومسار الأرنب العمودي والمائل`,
        preserveLtrCoordinates: true,
        data: {
          variant: "right-tri",
          captionAr: `مسافة الأرنب = ${cfg.k * cfg.d} كم`,
          captionEn: `Hare total distance = ${cfg.k * cfg.d} km`,
          labels: [`${cfg.d} كم`, isOfficial ? `${cfg.k * cfg.d} − x` : "y", isOfficial ? "x" : `${cfg.k * cfg.d} − y`],
        },
      },
      options,
      correctOptionId,
      parameters: { mode, d: cfg.d, k: cfg.k },
      summaryAr: `قطع الأرنب مسافة كلية ${cfg.k * cfg.d} كم (تشكّل ضلعاً ووتراً في مثلث قائم ضلعه الآخر ${cfg.d} كم)، وبتطبيق فيثاغورس نجد الوتر ${hyp} كم والضلع العمودي ${perp} كم.`,
      summaryEn: `Hare runs ${cfg.k * cfg.d} km = y + x with ${cfg.d}² + y² = x², giving x = ${hyp} km, y = ${perp} km.`,
      stepsAr: [
        `في الزمن الذي تقطع فيه السلحفاة ${cfg.d} كم، يقطع الأرنب ${cfg.k} × ${cfg.d} = ${cfg.k * cfg.d} كم.`,
        `إذا كانت المسافة من نقطة التحول للنهاية x، فإن المسافة العمودية هي (${cfg.k * cfg.d} − x).`,
        `بتطبيق فيثاغورس: ${cfg.d}² + (${cfg.k * cfg.d} − x)² = x² ← x = ${hyp} كم و y = ${perp} كم.`,
      ],
      stepsEn: [`Pythagoras: ${cfg.d}² + (${cfg.k * cfg.d} − x)² = x² → x = ${hyp}, y = ${perp}.`],
      hintsAr: [
        `ما المسافة الكلية التي قطعها الأرنب خلال زمن السباق نفسه؟ (${cfg.k} × ${cfg.d}).`,
        `مسار السلحفاة ومسارا الأرنب يكوّنون مثلثاً قائم الزاوية.`,
        `طبّق نظرية فيثاغورس مع y + x = ${cfg.k * cfg.d} وستُحذف x² من الطرفين!`,
      ],
      hintsEn: [
        `Hare's total distance is ${cfg.k * cfg.d} km.`,
        `Use Pythagoras on the right triangle with legs ${cfg.d}, y and hypotenuse x.`,
        `Substitute y = ${cfg.k * cfg.d} − x so x² cancels out.`,
      ],
    };
  },
  solve: (p) => {
    const d = p.d as number;
    const k = p.k as number;
    const val =
      p.mode === "official"
        ? (d * (k * k + 1)) / (2 * k)
        : (d * (k * k - 1)) / (2 * k);
    return String(val);
  },
});

// Source: Kangaroo KSA 2020 Junior Q26
const KSA_L5_T5_12 = makeKangarooTemplate({
  templateId: "KSA-L5-T5-12",
  axis: "SPA",
  points: 5,
  build(rng) {
    const mode = rng.bool() ? "official" : "parallel";
    const n = rng.pick([3, 4, 5, 6, 7, 8]); // Official 2020 Q26 is n=4 (64 cubes) -> max=32, min=27!
    const totalCubes = n * n * n;
    const uConfig = 3 * n * n - 4 * n; // 2 opposite + 1 connecting face
    const cornerConfig = 3 * (n - 1) * (n - 1); // 3 faces meeting at a corner
    const ans = mode === "official" ? uConfig : cornerConfig;

    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [
        mode === "official" ? cornerConfig : uConfig,
        ans - 4,
        ans + 4,
        ans - 2,
        ans + 2,
        3 * n * n,
      ],
      minAllowed: 8,
      maxAllowed: 200,
    });

    const isOfficial = mode === "official";
    return {
      scenarioId: mode,
      promptAr: isOfficial
        ? `مكعب كبير مكوّن من ${totalCubes} مكعباً صغيراً متطابقاً، طُليت ثلاثة أوجه من المكعب الكبير. ما أكبر عدد ممكن من المكعبات الصغيرة التي طُلي وجه واحد فقط منها؟`
        : `مكعب كبير مكوّن من ${totalCubes} مكعباً صغيراً متطابقاً، طُليت ثلاثة أوجه من المكعب الكبير. ما أصغر عدد ممكن من المكعبات الصغيرة التي طُلي وجه واحد فقط منها؟`,
      promptEn: isOfficial
        ? `A large cube is built from ${totalCubes} identical small cubes, and three of its faces are painted. What is the maximum possible number of small cubes with exactly one painted face?`
        : `A large cube is built from ${totalCubes} identical small cubes, and three of its faces are painted. What is the minimum possible number of small cubes with exactly one painted face?`,
      visual: {
        component: "CubeNetView",
        rendererVersion: "1.0.0",
        ariaLabelAr: `مكعب أبعاده ${n} في ${n} في ${n} مطلي منه 3 أوجه`,
        preserveLtrCoordinates: true,
        data: {
          captionAr: `مكعب ${n}×${n}×${n} • ثلاثة أوجه مطلية`,
          captionEn: `${n}×${n}×${n} cube • 3 painted faces`,
          faces: [
            { c: 1, r: 0, label: "مطلي", fill: "#FDA4AF" },
            { c: 0, r: 1, label: "مطلي", fill: "#FDA4AF" },
            { c: 1, r: 1, label: "مطلي", fill: "#FDA4AF" },
            { c: 2, r: 1, label: "—", fill: "#F1F5F9" },
            { c: 3, r: 1, label: "—", fill: "#F1F5F9" },
            { c: 1, r: 2, label: "—", fill: "#F1F5F9" },
          ],
        },
      },
      options,
      correctOptionId,
      parameters: { mode, n },
      summaryAr: `هناك حالتان فقط لاختيار 3 أوجه: متجاورة حول رأس وتعطي 3(${n}−1)² = ${cornerConfig}، أو وجهان متقابلان ووجه بينهما وتعطي 3(${n})² − 4(${n}) = ${uConfig}. إذن الجواب ${ans}.`,
      summaryEn: `Only two configs exist: corner-meeting gives 3(${n}−1)² = ${cornerConfig}; U-shaped gives 3n² − 4n = ${uConfig}. Answer: ${ans}.`,
      stepsAr: [
        `طول حرف المكعب الكبير هو ∛${totalCubes} = ${n}.`,
        `الحالة 1 (3 أوجه تلتقي في رأس واحد): على كل وجه (${n}−1)² مكعباً بوجْه واحد مطلي، فالمجموع 3(${n}−1)² = ${cornerConfig}.`,
        `الحالة 2 (وجهان متقابلان + وجه ثالث بينهما): مجموعها 2×${n}(${n}−1) + ${n}(${n}−2) = ${uConfig}.`,
        `إذن ${isOfficial ? "أكبر" : "أصغر"} عدد ممكن هو ${ans}.`,
      ],
      stepsEn: [`Corner config = ${cornerConfig}, U-config = ${uConfig} → ${ans}.`],
      hintsAr: [
        `أوجد أولاً طول حرف المكعب الكبير: ∛${totalCubes} = ${n}.`,
        `هناك طريقتان فقط لاختيار 3 أوجه: ثلاثتها تلتقي في ركن، أو وجهان متقابلان ووجه يصل بينهما.`,
        `في كل حالة استبعد المكعبات الواقعة على الحواف المشتركة بين الأوجه المطلية.`,
      ],
      hintsEn: [
        `Cube side length is n = ${n}.`,
        `Compare the corner configuration (3 shared edges) vs the U-shape (2 shared edges).`,
        `Subtract edge overlaps from 3n² painted squares.`,
      ],
    };
  },
  solve: (p) => {
    const n = p.n as number;
    return String(p.mode === "official" ? 3 * n * n - 4 * n : 3 * (n - 1) * (n - 1));
  },
});

function solveOverlapSquare(w1: number, h1: number, w2: number, h2: number, overlap: number, mode: string): number {
  const minS = Math.max(w1, h1, w2, h2);
  const maxS = Math.min(w1 + w2, h1 + h2) - 1;
  for (let s = minS; s <= maxS; s++) {
    if ((w1 + w2 - s) * (h1 + h2 - s) === overlap) {
      if (mode === "official") return 4 * s;
      return s * s - (w1 * h1 + w2 * h2 - overlap);
    }
  }
  return 0;
}

// Source: Kangaroo KSA 2025 Junior Q21
const KSA_L5_T5_13 = makeKangarooTemplate({
  templateId: "KSA-L5-T5-13",
  axis: "MEA",
  points: 5,
  build(rng) {
    const mode = rng.bool() ? "official" : "parallel";
    const cfg = rng.pick([
      { w1: 7, h1: 5, w2: 8, h2: 7, s: 9 }, // overlap=(15-9)(12-9)=6*3=18, perim=36 (Official 2025 Q21!)
      { w1: 6, h1: 5, w2: 7, h2: 6, s: 8 }, // overlap=5*3=15, perim=32
      { w1: 8, h1: 6, w2: 9, h2: 7, s: 10 }, // overlap=7*3=21, perim=40
      { w1: 9, h1: 6, w2: 8, h2: 8, s: 11 }, // overlap=6*3=18, perim=44
      { w1: 7, h1: 6, w2: 9, h2: 8, s: 10 }, // overlap=6*4=24, perim=40
      { w1: 8, h1: 5, w2: 7, h2: 8, s: 10 }, // overlap=5*3=15, perim=40
      { w1: 10, h1: 7, w2: 9, h2: 8, s: 12 }, // overlap=7*3=21, perim=48
    ]);
    const overlap = (cfg.w1 + cfg.w2 - cfg.s) * (cfg.h1 + cfg.h2 - cfg.s);
    const ans = solveOverlapSquare(cfg.w1, cfg.h1, cfg.w2, cfg.h2, overlap, mode);

    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors:
        mode === "official"
          ? [ans - 8, ans - 2, ans + 2, ans + 4, ans - 4]
          : [ans - 4, ans - 2, ans + 2, ans + 4, cfg.s * cfg.s - overlap],
      minAllowed: 4,
      maxAllowed: 90,
      formatAr: (n) => (mode === "official" ? `${n} سم` : `${n} سم²`),
      formatEn: (n) => (mode === "official" ? `${n} cm` : `${n} cm²`),
    });

    const isOfficial = mode === "official";
    return {
      scenarioId: mode,
      promptAr: isOfficial
        ? `يحتوي المربع ABCD على مستطيلين، الأول في الركن العلوي الأيسر بأبعاد ${cfg.w1} سم × ${cfg.h1} سم، والثاني في الركن السفلي الأيمن بأبعاد ${cfg.w2} سم × ${cfg.h2} سم. إذا كانت مساحة الجزء المتداخل بين المستطيلين تساوي ${overlap} سم²، فما محيط المربع ABCD بالسنتيمتر؟`
        : `يحتوي المربع ABCD على مستطيلين، الأول في الركن العلوي الأيسر بأبعاد ${cfg.w1} سم × ${cfg.h1} سم، والثاني في الركن السفلي الأيمن بأبعاد ${cfg.w2} سم × ${cfg.h2} سم. إذا كانت مساحة الجزء المتداخل بينهما تساوي ${overlap} سم²، فما مساحة المنطقة البيضاء (غير المغطاة بأي مستطيل) داخل المربع؟`,
      promptEn: isOfficial
        ? `Square ABCD contains two rectangles: ${cfg.w1}×${cfg.h1} cm in the top-left corner and ${cfg.w2}×${cfg.h2} cm in the bottom-right corner. Their overlapping region has area ${overlap} cm². What is the perimeter of square ABCD?`
        : `Square ABCD contains a ${cfg.w1}×${cfg.h1} cm rectangle in the top-left corner and a ${cfg.w2}×${cfg.h2} cm rectangle in the bottom-right corner, overlapping in ${overlap} cm². What is the uncovered area inside square ABCD?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `مستطيلان متداخلان داخل مربع ABCD`,
        preserveLtrCoordinates: true,
        data: {
          badgeAr: "تداخل مستطيلين داخل مربع",
          badgeEn: "Overlapping Corner Rectangles",
          lines: [
            `Rect 1: ${cfg.w1} × ${cfg.h1}  |  Rect 2: ${cfg.w2} × ${cfg.h2}`,
            `Overlap = (${cfg.w1 + cfg.w2} − s)(${cfg.h1 + cfg.h2} − s) = ${overlap}`,
            isOfficial ? `Perimeter = 4s = ?` : `Uncovered area = ?`,
          ],
        },
      },
      options,
      correctOptionId,
      parameters: { mode, w1: cfg.w1, h1: cfg.h1, w2: cfg.w2, h2: cfg.h2, overlap },
      summaryAr: `بفرض طول ضلع المربع s يكون التداخل (${cfg.w1 + cfg.w2} − s)(${cfg.h1 + cfg.h2} − s) = ${overlap} ← s = ${cfg.s} سم، ومنه ${isOfficial ? `المحيط = ${ans} سم` : `المساحة غير المغطاة = ${ans} سم²`}.`,
      summaryEn: `(${cfg.w1 + cfg.w2} − s)(${cfg.h1 + cfg.h2} − s) = ${overlap} uniquely gives s = ${cfg.s} cm → ${ans}.`,
      stepsAr: [
        `إذا كان طول ضلع المربع s، فإن عرض منطقة التداخل (${cfg.w1} + ${cfg.w2} − s) وارتفاعها (${cfg.h1} + ${cfg.h2} − s).`,
        `نحل (${cfg.w1 + cfg.w2} − s)(${cfg.h1 + cfg.h2} − s) = ${overlap} مع s ≥ ${Math.max(cfg.w1, cfg.h1, cfg.w2, cfg.h2)} فنجد s = ${cfg.s}.`,
        isOfficial
          ? `محيط المربع = 4 × ${cfg.s} = ${ans} سم.`
          : `المساحة المغطاة = ${cfg.w1 * cfg.h1} + ${cfg.w2 * cfg.h2} − ${overlap} = ${cfg.w1 * cfg.h1 + cfg.w2 * cfg.h2 - overlap}، إذن غير المغطاة = ${cfg.s * cfg.s} − ${cfg.w1 * cfg.h1 + cfg.w2 * cfg.h2 - overlap} = ${ans} سم².`,
      ],
      stepsEn: [`Unique side s = ${cfg.s} cm → answer = ${ans}.`],
      hintsAr: [
        `ارمز لطول ضلع المربع بالرمز s وعبّر عن أبعاد منطقة التداخل بدلالة s.`,
        `العرض المتداخل = (${cfg.w1} + ${cfg.w2} − s) والارتفاع المتداخل = (${cfg.h1} + ${cfg.h2} − s).`,
        `تذكّر أن s يجب أن يكون أكبر من أو يساوي أكبر بُعد معطى (${Math.max(cfg.w1, cfg.h1, cfg.w2, cfg.h2)}).`,
      ],
      hintsEn: [
        `Overlap dimensions are (${cfg.w1 + cfg.w2} − s) by (${cfg.h1 + cfg.h2} − s).`,
        `Factor ${overlap} with s ≥ ${Math.max(cfg.w1, cfg.h1, cfg.w2, cfg.h2)}.`,
        isOfficial ? `Multiply s by 4.` : `Use inclusion-exclusion: s² − (A1 + A2 − overlap).`,
      ],
    };
  },
  solve: (p) =>
    String(
      solveOverlapSquare(
        p.w1 as number,
        p.h1 as number,
        p.w2 as number,
        p.h2 as number,
        p.overlap as number,
        p.mode as string
      )
    ),
});

// Source: Kangaroo KSA 2025 Junior Q26
const KSA_L5_T5_14 = makeKangarooTemplate({
  templateId: "KSA-L5-T5-14",
  axis: "NUM",
  points: 5,
  build(rng) {
    const mode = rng.bool() ? "official" : "parallel";
    if (mode === "official") {
      const cfg = rng.pick([
        { a1: 8, target: 26, idx: 10 }, // a2 = 44 (Official 2025 Q26!)
        { a1: 10, target: 24, idx: 12 }, // a2 = 38
        { a1: 6, target: 19, idx: 15 }, // a2 = 32
        { a1: 12, target: 31, idx: 20 }, // a2 = 50
        { a1: 7, target: 25, idx: 25 }, // a2 = 43
        { a1: 14, target: 29, idx: 18 }, // a2 = 44
      ]);
      const ans = 2 * cfg.target - cfg.a1;
      const { options, correctOptionId } = buildFiveNumericOptions({
        rng,
        correct: ans,
        pedagogicalDistractors: [ans - 16, ans - 12, ans - 6, ans + 6, cfg.target + cfg.a1],
        minAllowed: 10,
        maxAllowed: 80,
      });
      return {
        scenarioId: mode,
        promptAr: `متتابعة أعداد a₁, a₂, a₃, …, a_${cfg.idx} يكون كل حد فيها اعتباراً من الحد الثالث فصاعداً مساوياً لمتوسط جميع الحدود التي قبله (أي a₃ متوسط a₁ و a₂، و a₄ متوسط a₁ و a₂ و a₃، وهكذا). إذا كان a₁ = ${cfg.a1} و a_${cfg.idx} = ${cfg.target}، فما قيمة a₂؟`,
        promptEn: `In a sequence a₁, a₂, …, a_${cfg.idx}, every term from a₃ onwards equals the mean of all preceding terms. If a₁ = ${cfg.a1} and a_${cfg.idx} = ${cfg.target}, what is the value of a₂?`,
        visual: {
          component: "FunctionTable",
          rendererVersion: "1.0.0",
          ariaLabelAr: `جدول حدود المتتابعة ذات المتوسط الثابت`,
          preserveLtrCoordinates: true,
          data: {
            captionAr: `كل حد (n ≥ 3) = متوسط ما قبله`,
            captionEn: `Each term (n ≥ 3) = mean of previous terms`,
            headers: ["a₁", "a₂", "a₃", "…", `a_${cfg.idx}`],
            rows: [[String(cfg.a1), "?", "(a₁+a₂)/2", "…", String(cfg.target)]],
          },
        },
        options,
        correctOptionId,
        parameters: { mode, ...cfg },
        summaryAr: `لأن a₃ = (a₁ + a₂)/2 فإن a₄ = (a₁ + a₂ + a₃)/3 = a₃، وهكذا جميع الحدود بدءاً من a₃ متساوية وتساوي ${cfg.target}، إذن a₂ = 2(${cfg.target}) − ${cfg.a1} = ${ans}.`,
        summaryEn: `All terms from a₃ onwards equal (a₁ + a₂)/2 = ${cfg.target}, so a₂ = 2(${cfg.target}) − ${cfg.a1} = ${ans}.`,
        stepsAr: [
          `نلاحظ أن a₃ = (a₁ + a₂) / 2، إذن a₁ + a₂ = 2a₃.`,
          `بالتعويض في a₄ = (a₁ + a₂ + a₃) / 3 = (2a₃ + a₃) / 3 = a₃، وبالتكرار تصبح a₃ = a₄ = … = a_${cfg.idx} = ${cfg.target}.`,
          `إذن (${cfg.a1} + a₂) / 2 = ${cfg.target} ← a₂ = ${ans}.`,
        ],
        stepsEn: [`a₃ = a₄ = … = a_${cfg.idx} = ${cfg.target} → a₂ = ${ans}.`],
        hintsAr: [
          `احسب a₄ بدلالة a₃ فقط مستفيداً من أن a₁ + a₂ = 2a₃.`,
          `ستفاجأ بأن a₄ = a₃ وكذلك a₅ = a₃ وكل الحدود التالية ثابتة!`,
          `إذن (${cfg.a1} + a₂) / 2 = ${cfg.target}.`,
        ],
        hintsEn: [
          `Express a₄ in terms of a₃ using a₁ + a₂ = 2a₃.`,
          `Every term from a₃ onwards is identical!`,
          `Solve (${cfg.a1} + a₂) / 2 = ${cfg.target}.`,
        ],
      };
    }

    // Parallel: rule starts from the 4th term onwards (a4 = a5 = ... = an = (a1+a2+a3)/3)
    const cfg = rng.pick([
      { a1: 7, a2: 11, target: 16, idx: 12 }, // a3 = 48-18 = 30
      { a1: 5, a2: 13, target: 18, idx: 15 }, // a3 = 54-18 = 36
      { a1: 9, a2: 14, target: 20, idx: 20 }, // a3 = 60-23 = 37
      { a1: 6, a2: 12, target: 15, idx: 10 }, // a3 = 45-18 = 27
      { a1: 8, a2: 16, target: 22, idx: 14 }, // a3 = 66-24 = 42
      { a1: 10, a2: 15, target: 19, idx: 25 }, // a3 = 57-25 = 32
    ]);
    const ans = 3 * cfg.target - cfg.a1 - cfg.a2;
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [ans - 6, ans - 3, ans + 3, ans + 6, 2 * cfg.target - cfg.a1],
      minAllowed: 10,
      maxAllowed: 70,
    });
    return {
      scenarioId: mode,
      promptAr: `متتابعة أعداد a₁, a₂, a₃, …, a_${cfg.idx} يكون كل حد فيها اعتباراً من الحد الرابع فصاعداً مساوياً لمتوسط جميع الحدود التي قبله (أي a₄ متوسط a₁, a₂, a₃ وهكذا). إذا كان a₁ = ${cfg.a1} و a₂ = ${cfg.a2} و a_${cfg.idx} = ${cfg.target}، فما قيمة a₃؟`,
      promptEn: `In a sequence a₁, …, a_${cfg.idx}, every term from a₄ onwards equals the mean of all preceding terms. If a₁ = ${cfg.a1}, a₂ = ${cfg.a2}, and a_${cfg.idx} = ${cfg.target}, what is a₃?`,
      visual: {
        component: "FunctionTable",
        rendererVersion: "1.0.0",
        ariaLabelAr: `جدول متتابعة المتوسط الثابت بدءاً من الحد الرابع`,
        preserveLtrCoordinates: true,
        data: {
          captionAr: `كل حد (n ≥ 4) = متوسط ما قبله`,
          captionEn: `Each term (n ≥ 4) = mean of previous terms`,
          headers: ["a₁", "a₂", "a₃", "a₄", "…", `a_${cfg.idx}`],
          rows: [[String(cfg.a1), String(cfg.a2), "?", String(cfg.target), "…", String(cfg.target)]],
        },
      },
      options,
      correctOptionId,
      parameters: { mode, ...cfg },
      summaryAr: `تثبت المتتابعة بدءاً من الحد الرابع: a₄ = a₅ = … = a_${cfg.idx} = (a₁ + a₂ + a₃)/3 = ${cfg.target}، إذن a₃ = 3(${cfg.target}) − ${cfg.a1} − ${cfg.a2} = ${ans}.`,
      summaryEn: `a₄ = … = a_${cfg.idx} = (a₁+a₂+a₃)/3 = ${cfg.target} → a₃ = ${ans}.`,
      stepsAr: [
        `بما أن a₁ + a₂ + a₃ = 3a₄ فإن a₅ = (3a₄ + a₄)/4 = a₄، وتبقى جميع الحدود بدءاً من a₄ ثابتة وتساوي ${cfg.target}.`,
        `إذن (${cfg.a1} + ${cfg.a2} + a₃) / 3 = ${cfg.target} ← a₃ = ${3 * cfg.target} − ${cfg.a1 + cfg.a2} = ${ans}.`,
      ],
      stepsEn: [`a₃ = 3×${cfg.target} − ${cfg.a1} − ${cfg.a2} = ${ans}.`],
      hintsAr: [
        `تحقّق من قيمة a₅ بدلالة a₄ فقط.`,
        `جميع الحدود من a₄ حتى a_${cfg.idx} متساوية وتساوي ${cfg.target}!`,
        `اضرب ${cfg.target} في 3 ثم اطرح (${cfg.a1} + ${cfg.a2}).`,
      ],
      hintsEn: [
        `Notice a₅ = (3a₄ + a₄)/4 = a₄.`,
        `All terms from a₄ onwards equal ${cfg.target}.`,
        `Solve (${cfg.a1} + ${cfg.a2} + a₃)/3 = ${cfg.target}.`,
      ],
    };
  },
  solve: (p) => {
    if (p.mode === "official") {
      return String(2 * (p.target as number) - (p.a1 as number));
    }
    return String(3 * (p.target as number) - (p.a1 as number) - (p.a2 as number));
  },
});

function solveTwinHats(halfChildren: number, twinPairs: number, mode: string): number {
  const singles = 2 * halfChildren - 2 * twinPairs;
  if (mode === "official") {
    let total = 0;
    for (let k = 0; k <= twinPairs; k++) {
      const blueLeft = halfChildren - 2 * k;
      total += nCr(twinPairs, k) * nCr(singles, blueLeft);
    }
    return total;
  }
  // Parallel: each twin pair wears DIFFERENT colors (1 blue, 1 red): 2^twinPairs * C(singles, halfChildren - twinPairs)
  return Math.pow(2, twinPairs) * nCr(singles, halfChildren - twinPairs);
}

// Source: Kangaroo KSA 2025 Junior Q28
const KSA_L5_T5_15 = makeKangarooTemplate({
  templateId: "KSA-L5-T5-15",
  axis: "COM",
  points: 5,
  build(rng) {
    const mode = rng.bool() ? "official" : "parallel";
    const cfg =
      mode === "official"
        ? rng.pick([
            { m: 6, t: 3 }, // 92 (Official 2025 Q28!)
            { m: 5, t: 2 }, // 52
            { m: 4, t: 2 }, // 14
            { m: 5, t: 3 }, // 24
            { m: 6, t: 2 }, // 196
            { m: 4, t: 1 }, // 30
            { m: 7, t: 4 }, // 168
          ])
        : rng.pick([
            { m: 5, t: 2 }, // 4 * C(6,3) = 80
            { m: 4, t: 2 }, // 4 * C(4,2) = 24
            { m: 5, t: 3 }, // 8 * C(4,2) = 48
            { m: 6, t: 3 }, // 8 * C(6,3) = 160
            { m: 4, t: 1 }, // 2 * C(6,3) = 40
            { m: 6, t: 4 }, // 16 * C(4,2) = 96
          ]);

    const ans = solveTwinHats(cfg.m, cfg.t, mode);
    const totalKids = 2 * cfg.m;
    const singles = totalKids - 2 * cfg.t;
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [ans - 20, ans - 6, ans + 10, ans + 40, ans - 10, ans + 12],
      minAllowed: 6,
      maxAllowed: 300,
    });

    const isOfficial = mode === "official";
    return {
      scenarioId: mode,
      promptAr: isOfficial
        ? `في إحدى الحفلات يوجد ${arCount(totalKids, AR_NOUNS.child)}، من بينهم ${arCount(cfg.t, AR_NOUNS.pair)} من التوائم. ما عدد الطرق التي يمكن بها توزيع ${cfg.m} قبعات زرقاء و${cfg.m} قبعات حمراء على الأطفال، بحيث يرتدي الطفلان في كل زوج من التوائم قبعتين من اللون نفسه؟`
        : `في إحدى الحفلات يوجد ${arCount(totalKids, AR_NOUNS.child)}، من بينهم ${arCount(cfg.t, AR_NOUNS.pair)} من التوائم. ما عدد الطرق التي يمكن بها توزيع ${cfg.m} قبعات زرقاء و${cfg.m} قبعات حمراء على الأطفال، بحيث يرتدي الطفلان في كل زوج من التوائم لونين مختلفين؟`,
      promptEn: isOfficial
        ? `At a party there are ${totalKids} children, including ${cfg.t} pairs of twins. In how many ways can ${cfg.m} blue hats and ${cfg.m} red hats be distributed so that in each pair of twins both wear the SAME color?`
        : `At a party there are ${totalKids} children, including ${cfg.t} pairs of twins. In how many ways can ${cfg.m} blue hats and ${cfg.m} red hats be distributed so that in each pair of twins the two children wear DIFFERENT colors?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `توزيع القبعات الزرقاء والحمراء على الأطفال والتوائم`,
        preserveLtrCoordinates: true,
        data: {
          badgeAr: "التوافيق وتوزيع القبعات",
          badgeEn: "Combinatorics with Twins",
          lines: [
            `Children = ${totalKids} (${cfg.t} twin pairs + ${singles} others)`,
            `Hats: ${cfg.m} Blue, ${cfg.m} Red`,
            isOfficial ? `Each twin pair: SAME color` : `Each twin pair: DIFFERENT colors`,
          ],
        },
      },
      options,
      correctOptionId,
      parameters: { mode, m: cfg.m, t: cfg.t },
      summaryAr: isOfficial
        ? `بجمع الحالات حسب عدد أزواج التوائم التي ترتدي الأزرق (k = 0..${cfg.t}): ∑ C(${cfg.t}, k)·C(${singles}, ${cfg.m}−2k) = ${ans}.`
        : `لكل زوج من التوائم خياران (أزرق/أحمر أو أحمر/أزرق) أي 2^${cfg.t}، ثم نختار ${cfg.m - cfg.t} من بين ${singles} للأزرق: 2^${cfg.t} × C(${singles}, ${cfg.m - cfg.t}) = ${ans}.`,
      summaryEn: isOfficial
        ? `Summing C(${cfg.t}, k)·C(${singles}, ${cfg.m}−2k) over k = 0..${cfg.t} gives ${ans}.`
        : `2^${cfg.t} × C(${singles}, ${cfg.m - cfg.t}) = ${ans}.`,
      stepsAr: isOfficial
        ? [
            `يوجد ${cfg.t} أزواج من التوائم و ${singles} أطفال منفردين.`,
            `إذا ارتدى k زوجاً من التوائم الأزرق، فإننا نختارهم بـ C(${cfg.t}, k) طريقة، وتبقى (${cfg.m} − 2k) قبعةً زرقاء لتوزيعها على الـ ${singles} أطفال بـ C(${singles}, ${cfg.m} − 2k) طريقة.`,
            `بجمع النواتج لجميع قيم k الممكنة نحصل على ${ans} طريقةً.`,
          ]
        : [
            `كل زوج من التوائم يأخذ قبعةً زرقاء وأخرى حمراء بطريقتين، إذن للتوائم 2^${cfg.t} = ${Math.pow(2, cfg.t)} طريقةً.`,
            `يتبقى ${cfg.m - cfg.t} قبعةً زرقاء لتوزيعها على الـ ${singles} أطفال الآخرين بـ C(${singles}, ${cfg.m - cfg.t}) = ${nCr(singles, cfg.m - cfg.t)} طريقةً.`,
            `المجموع = ${Math.pow(2, cfg.t)} × ${nCr(singles, cfg.m - cfg.t)} = ${ans}.`,
          ],
      stepsEn: [`Total valid distributions = ${ans}.`],
      hintsAr: [
        `افصل الأطفال إلى مجموعتين: أزواج التوائم الـ ${cfg.t}، والأطفال الآخرين (${singles}).`,
        isOfficial
          ? `قسّم الحل إلى حالات حسب عدد أزواج التوائم الذين يرتدون اللون الأزرق.`
          : `لكل زوج من التوائم خياران فقط (أزرق ثم أحمر، أو أحمر ثم أزرق).`,
        `استخدم التوافيق C(n, r) لتوزيع ما تبقّى من القبعات الزرقاء على الأطفال الـ ${singles}.`,
      ],
      hintsEn: [
        `Split into ${cfg.t} twin pairs and ${singles} single children.`,
        isOfficial
          ? `Casework on k = number of twin pairs wearing blue.`
          : `Each twin pair has 2 ways and uses 1 blue + 1 red hat.`,
        `Multiply by combinations for the remaining ${singles} children.`,
      ],
    };
  },
  solve: (p) => String(solveTwinHats(p.m as number, p.t as number, p.mode as string)),
});

export const KSA_L5_TIER5: readonly TemplateGeneratorModule[] = [
  KSA_L5_T5_01,
  KSA_L5_T5_02,
  KSA_L5_T5_03,
  KSA_L5_T5_04,
  KSA_L5_T5_05,
  KSA_L5_T5_06,
  KSA_L5_T5_07,
  KSA_L5_T5_08,
  KSA_L5_T5_09,
  KSA_L5_T5_10,
  KSA_L5_T5_11,
  KSA_L5_T5_12,
  KSA_L5_T5_13,
  KSA_L5_T5_14,
  KSA_L5_T5_15,
] as const;
