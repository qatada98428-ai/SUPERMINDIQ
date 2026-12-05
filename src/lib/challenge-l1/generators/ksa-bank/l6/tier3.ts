/**
 * SUPER MIND CHALLENGE — Level 6 (Student — Grades 11 & 12 / الخامس والسادس الإعدادي)
 * Official Kangaroo KSA (2020–2025) Bank — 15 Distinct Easy (3-Point) Templates
 * IDs: KSA-L6-T3-01 .. KSA-L6-T3-15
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

function reduceFrac(num: number, den: number): [number, number] {
  const g = gcd(num, den);
  return [num / g, den / g];
}

function fmtFrac(num: number, den: number): string {
  const [n, d] = reduceFrac(num, den);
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

function repeatDigit(d: number, len: number): string {
  return String(d).repeat(len);
}

// Source: Kangaroo KSA 2025 Student Q1
const KSA_L6_T3_01 = makeKangarooTemplate({
  templateId: "KSA-L6-T3-01",
  axis: "TIM",
  points: 3,
  build(rng) {
    const mode = rng.bool() ? "authentic" : "parallel";
    const base = rng.pick([43, 44, 45, 46, 47, 48]);
    const year = base * base;
    if (mode === "authentic") {
      const ans = (base + 1) * (base + 1) - year;
      const { options, correctOptionId } = buildFiveNumericOptions({
        rng,
        correct: ans,
        pedagogicalDistractors: [2 * base, 2 * base - 1, base, base + 1, ans + 30],
        minAllowed: 20,
        maxAllowed: 250,
      });
      return {
        scenarioId: "authentic-next-square-year",
        promptAr: `العام ${year} هو مربع كامل لأن ${year} = ${base}². كم سنة ستمر حتى يأتي العام المربع الكامل التالي؟`,
        promptEn: `The year ${year} is a perfect square because ${year} = ${base}². How many years will pass until the next year that is a perfect square?`,
        visual: {
          component: "MathCard",
          rendererVersion: "1.0.0",
          ariaLabelAr: `العام ${year} يساوي مربع ${base}`,
          preserveLtrCoordinates: true,
          data: {
            badgeAr: "الأعوام المربعة الكاملة",
            badgeEn: "Perfect Square Years",
            lines: [`${year} = ${base}²`, `(${base} + 1)² − ${base}² = ?`],
          },
        },
        options,
        correctOptionId,
        parameters: { mode, base },
        summaryAr: `العام المربع الكامل التالي هو ${base + 1}² = ${(base + 1) * (base + 1)}، والفرق هو 2×${base} + 1 = ${ans} سنةً.`,
        summaryEn: `The next perfect square year is ${base + 1}² = ${(base + 1) * (base + 1)}, so the gap is ${ans} years.`,
        stepsAr: [
          `نستخدم المتطابقة (n + 1)² − n² = 2n + 1.`,
          `بالتعويض عن n = ${base}: عدد السنوات = 2 × ${base} + 1 = ${ans}.`,
        ],
        stepsEn: [`Use (n + 1)² − n² = 2n + 1 = ${ans}.`],
        hintsAr: [
          `ما العدد الصحيح التالي للعدد ${base}؟`,
          `احسب الفرق (${base + 1})² − ${base}².`,
          `تذكّر المتطابقة (n + 1)² − n² = 2n + 1.`,
        ],
        hintsEn: [
          `What integer comes right after ${base}?`,
          `Compute (${base + 1})² − ${base}².`,
          `Recall (n + 1)² − n² = 2n + 1.`,
        ],
      };
    }

    const ans = year - (base - 1) * (base - 1);
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [2 * base + 1, 2 * base, base, base - 1, ans - 10],
      minAllowed: 20,
      maxAllowed: 250,
    });
    return {
      scenarioId: "parallel-prev-square-year",
      promptAr: `العام ${year} هو مربع كامل لأن ${year} = ${base}². كم سنة مضت منذ العام المربع الكامل الذي سبقه مباشرةً؟`,
      promptEn: `The year ${year} is a perfect square because ${year} = ${base}². How many years have passed since the immediately preceding perfect-square year?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `الفرق بين العام ${year} والعام المربع السابق له`,
        preserveLtrCoordinates: true,
        data: {
          badgeAr: "الفرق بين مربعين متتاليين",
          badgeEn: "Consecutive Square Years",
          lines: [`${year} = ${base}²`, `${base}² − (${base} − 1)² = ?`],
        },
      },
      options,
      correctOptionId,
      parameters: { mode, base },
      summaryAr: `العام المربع السابق هو ${base - 1}² = ${(base - 1) * (base - 1)}، والفرق 2×${base} − 1 = ${ans} سنةً.`,
      summaryEn: `The previous square year is ${base - 1}² = ${(base - 1) * (base - 1)}, so ${ans} years passed.`,
      stepsAr: [
        `نستخدم المتطابقة n² − (n − 1)² = 2n − 1.`,
        `بالتعويض عن n = ${base}: عدد السنوات = 2 × ${base} − 1 = ${ans}.`,
      ],
      stepsEn: [`Use n² − (n − 1)² = 2n − 1 = ${ans}.`],
      hintsAr: [
        `العام المربع السابق هو (${base - 1})².`,
        `احسب ${base}² − ${base - 1}².`,
        `استخدم الفرق بين مربعين: (${base} − ${base - 1})(${base} + ${base - 1}).`,
      ],
      hintsEn: [
        `The previous square year is (${base - 1})².`,
        `Compute ${base}² − ${base - 1}².`,
        `Factor as (${base} − ${base - 1})(${base} + ${base - 1}).`,
      ],
    };
  },
  solve(p) {
    const base = p.base as number;
    return p.mode === "authentic"
      ? String((base + 1) * (base + 1) - base * base)
      : String(base * base - (base - 1) * (base - 1));
  },
});

// Source: Kangaroo KSA 2025 Student Q3
const KSA_L6_T3_02 = makeKangarooTemplate({
  templateId: "KSA-L6-T3-02",
  axis: "LOG",
  points: 3,
  build(rng) {
    const mode = rng.bool() ? "authentic" : "parallel";
    const sets = [
      { total: 20, g: 3, bk: 5, y: 8, bl: 4 },
      { total: 24, g: 5, bk: 6, y: 7, bl: 6 },
      { total: 28, g: 4, bk: 9, y: 8, bl: 7 },
      { total: 30, g: 6, bk: 7, y: 9, bl: 8 },
      { total: 26, g: 4, bk: 5, y: 12, bl: 5 },
      { total: 32, g: 7, bk: 8, y: 11, bl: 6 },
    ];
    const s = rng.pick(sets);
    const notG = s.total - s.g;
    const notBk = s.total - s.bk;
    const notY = s.total - s.y;

    if (mode === "authentic") {
      const ans = s.bl;
      const { options, correctOptionId } = buildFiveNumericOptions({
        rng,
        correct: ans,
        pedagogicalDistractors: [s.g, s.bk, s.y, ans + 2, ans - 1],
        minAllowed: 1,
        maxAllowed: s.total - 2,
      });
      return {
        scenarioId: "authentic-four-color-balls",
        promptAr: `لدى جودي ${arCount(s.total, AR_NOUNS.ball)} مختلفة وملونة إما باللون الأصفر أو الأخضر أو الأزرق أو الأسود. منها بالضبط ${notG} ليست خضراء، و${notBk} ليست سوداء، و${notY} ليست صفراء. كم عدد الكرات الزرقاء؟`,
        promptEn: `Judy has ${s.total} balls colored yellow, green, blue, or black. Exactly ${notG} are not green, ${notBk} are not black, and ${notY} are not yellow. How many balls are blue?`,
        visual: {
          component: "FunctionTable",
          rendererVersion: "1.0.0",
          ariaLabelAr: `جدول أعداد الكرات غير الملونة بكل لون من إجمالي ${s.total} كرة`,
          preserveLtrCoordinates: true,
          data: {
            headers: ["المعطى", "العدد"],
            rows: [
              ["المجموع الكلي", String(s.total)],
              ["ليست خضراء", String(notG)],
              ["ليست سوداء", String(notBk)],
              ["ليست صفراء", String(notY)],
              ["زرقاء", "?"],
            ],
            captionAr: "أربعة ألوان متنافية",
            captionEn: "Four mutually exclusive colors",
          },
        },
        options,
        correctOptionId,
        parameters: { mode, total: s.total, notG, notBk, notY },
        summaryAr: `الكرات الخضراء ${s.g}، والسوداء ${s.bk}، والصفراء ${s.y}، فيتبقى ${s.total} − (${s.g} + ${s.bk} + ${s.y}) = ${ans} كرات زرقاء.`,
        summaryEn: `Green = ${s.g}, black = ${s.bk}, yellow = ${s.y}, leaving ${ans} blue balls.`,
        stepsAr: [
          `عدد الخضراء = ${s.total} − ${notG} = ${s.g}.`,
          `عدد السوداء = ${s.total} − ${notBk} = ${s.bk}، وعدد الصفراء = ${s.total} − ${notY} = ${s.y}.`,
          `عدد الزرقاء = ${s.total} − (${s.g} + ${s.bk} + ${s.y}) = ${ans}.`,
        ],
        stepsEn: [`Blue = ${s.total} − (${s.g} + ${s.bk} + ${s.y}) = ${ans}.`],
        hintsAr: [
          `إذا كانت ${notG} كرة ليست خضراء من أصل ${s.total}، فكم كرة خضراء توجد؟`,
          `أوجد عدد الكرات الخضراء والسوداء والصفراء كلّاً على حدة.`,
          `اطرح مجموع الألوان الثلاثة من العدد الكلي ${s.total}.`,
        ],
        hintsEn: [
          `Find the count of green balls by subtracting ${notG} from ${s.total}.`,
          `Do the same for black and yellow.`,
          `Subtract their sum from ${s.total}.`,
        ],
      };
    }

    // Parallel: given notG, notBk, notY, and exact blue count -> find total N = (notG + notBk + notY - bl) / 2
    const ans = s.total;
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [ans - 2, ans + 2, ans + 4, ans - 4, notG + s.bl],
      minAllowed: 10,
      maxAllowed: 60,
    });
    return {
      scenarioId: "parallel-find-total-balls",
      promptAr: `في صندوق عددٌ من الكرات الملونة بأربعة ألوان فقط: أخضر وأسود وأصفر وأزرق. إذا كان في الصندوق ${notG} كرةً ليست خضراء، و${notBk} كرةً ليست سوداء، و${notY} كرةً ليست صفراء، وكان عدد الكرات الزرقاء ${s.bl}، فما العدد الكلي للكرات في الصندوق؟`,
      promptEn: `A box contains balls of four colors: green, black, yellow, and blue. Exactly ${notG} are not green, ${notBk} are not black, ${notY} are not yellow, and ${s.bl} are blue. What is the total number of balls?`,
      visual: {
        component: "FunctionTable",
        rendererVersion: "1.0.0",
        ariaLabelAr: `جدول معطيات الألوان لإيجاد العدد الكلي للكرات`,
        preserveLtrCoordinates: true,
        data: {
          headers: ["الوصف", "العدد"],
          rows: [
            ["ليست خضراء", String(notG)],
            ["ليست سوداء", String(notBk)],
            ["ليست صفراء", String(notY)],
            ["زرقاء", String(s.bl)],
            ["المجموع الكلي N", "?"],
          ],
          captionAr: "استنتاج المجموع الكلي",
          captionEn: "Deduce total count",
        },
      },
      options,
      correctOptionId,
      parameters: { mode, notG, notBk, notY, bl: s.bl },
      summaryAr: `بجمع الأعداد الثلاثة نحصل على (N−G)+(N−B)+(N−Y) = 2N + Bl، ومنها N = (${notG}+${notBk}+${notY}−${s.bl}) / 2 = ${ans}.`,
      summaryEn: `(N−G)+(N−B)+(N−Y) = 2N + Blue ⇒ N = (${notG}+${notBk}+${notY}−${s.bl})/2 = ${ans}.`,
      stepsAr: [
        `مجموع (ليست خضراء + ليست سوداء + ليست صفراء) = 3N − (G + B + Y) = 2N + Bl.`,
        `إذن 2N + ${s.bl} = ${notG} + ${notBk} + ${notY} = ${notG + notBk + notY}.`,
        `ومنه N = (${notG + notBk + notY} − ${s.bl}) ÷ 2 = ${ans}.`,
      ],
      stepsEn: [`2N + ${s.bl} = ${notG + notBk + notY} ⇒ N = ${ans}.`],
      hintsAr: [
        `ارمز للعدد الكلي بالرمز N، فتكون الخضراء N − ${notG}.`,
        `مجموع الألوان الأربعة يساوي N: (N−${notG}) + (N−${notBk}) + (N−${notY}) + ${s.bl} = N.`,
        `حلّ المعادلة الخطية لإيجاد N.`,
      ],
      hintsEn: [
        `Let total be N; green = N − ${notG}, etc.`,
        `Sum of all 4 colors equals N.`,
        `Solve 2N = ${notG} + ${notBk} + ${notY} − ${s.bl}.`,
      ],
    };
  },
  solve(p) {
    if (p.mode === "authentic") {
      const total = p.total as number;
      const g = total - (p.notG as number);
      const bk = total - (p.notBk as number);
      const y = total - (p.notY as number);
      return String(total - g - bk - y);
    }
    return String(((p.notG as number) + (p.notBk as number) + (p.notY as number) - (p.bl as number)) / 2);
  },
});

// Source: Kangaroo KSA 2025 Student Q5
const KSA_L6_T3_03 = makeKangarooTemplate({
  templateId: "KSA-L6-T3-03",
  axis: "NUM",
  points: 3,
  build(rng) {
    const mode = rng.bool() ? "authentic" : "parallel";
    if (mode === "authentic") {
      const cfg = rng.pick([
        { b: 4, e: 16 }, // sqrt(16^16) = 4^16
        { b: 3, e: 14 }, // sqrt(9^14) = 3^14
        { b: 5, e: 12 }, // sqrt(25^12) = 5^12
        { b: 2, e: 18 }, // sqrt(4^18) = 2^18
        { b: 6, e: 10 }, // sqrt(36^10) = 6^10
      ]);
      const baseSq = cfg.b * cfg.b;
      const correctStr = `${cfg.b}^${cfg.e}`;
      const correctDisp = `${cfg.b}${sup(cfg.e)}`;
      const cleanDistractors = [
        { canonicalValue: `${cfg.b}^${cfg.e / 2}`, labelAr: `${cfg.b}${sup(cfg.e / 2)}`, labelEn: `${cfg.b}${sup(cfg.e / 2)}` },
        { canonicalValue: `${cfg.b}^${cfg.e - 2}`, labelAr: `${cfg.b}${sup(cfg.e - 2)}`, labelEn: `${cfg.b}${sup(cfg.e - 2)}` },
        { canonicalValue: `${baseSq}^${cfg.e - 1}`, labelAr: `${baseSq}${sup(cfg.e - 1)}`, labelEn: `${baseSq}${sup(cfg.e - 1)}` },
        { canonicalValue: `${cfg.b}^${cfg.e + 2}`, labelAr: `${cfg.b}${sup(cfg.e + 2)}`, labelEn: `${cfg.b}${sup(cfg.e + 2)}` },
      ];
      const { options, correctOptionId } = buildFiveChoiceOptions({
        rng,
        correct: { canonicalValue: correctStr, labelAr: correctDisp, labelEn: correctDisp },
        distractors: cleanDistractors,
      });
      return {
        scenarioId: "authentic-sqrt-power",
        promptAr: `أيّ مما يلي يساوي الجذر التربيعي للعدد ${baseSq}${sup(cfg.e)}؟`,
        promptEn: `Which of the following is equal to the square root of ${baseSq}${sup(cfg.e)}?`,
        visual: {
          component: "MathCard",
          rendererVersion: "1.0.0",
          ariaLabelAr: `الجذر التربيعي للعدد ${baseSq} أس ${cfg.e}`,
          preserveLtrCoordinates: true,
          data: {
            badgeAr: "خواص الأسس والجذور",
            badgeEn: "Exponents & Radicals",
            lines: [`√(${baseSq}${sup(cfg.e)}) = ?`],
          },
        },
        options,
        correctOptionId,
        parameters: { mode, b: cfg.b, e: cfg.e },
        summaryAr: `بما أن ${baseSq} = ${cfg.b}²، فإن √(${baseSq}${sup(cfg.e)}) = √(${cfg.b}${sup(2 * cfg.e)}) = ${correctDisp}.`,
        summaryEn: `Since ${baseSq} = ${cfg.b}², √(${baseSq}${sup(cfg.e)}) = ${correctDisp}.`,
        stepsAr: [
          `نكتب الأساس على صورة مربع: ${baseSq} = ${cfg.b}².`,
          `فيكون ${baseSq}${sup(cfg.e)} = (${cfg.b}²)${sup(cfg.e)} = ${cfg.b}${sup(2 * cfg.e)}.`,
          `بأخذ الجذر التربيعي نقسم الأس على 2 لنحصل على ${correctDisp}.`,
        ],
        stepsEn: [`√((${cfg.b}²)${sup(cfg.e)}) = ${correctDisp}.`],
        hintsAr: [
          `الجذر التربيعي لـ aⁿ هو a^(n/2).`,
          `تذكّر أن ${baseSq} = ${cfg.b}².`,
          `اقسم الأس ${2 * cfg.e} على 2.`,
        ],
        hintsEn: [
          `√(aⁿ) = a^(n/2).`,
          `Write ${baseSq} as ${cfg.b}².`,
          `Divide the exponent ${2 * cfg.e} by 2.`,
        ],
      };
    }

    // Parallel: cube root of (b^3)^e = b^e
    const cfg = rng.pick([
      { b: 2, e: 12 }, // cbrt(8^12) = 2^12
      { b: 3, e: 9 },  // cbrt(27^9) = 3^9
      { b: 4, e: 15 }, // cbrt(64^15) = 4^15
      { b: 5, e: 12 }, // cbrt(125^12) = 5^12
      { b: 2, e: 18 }, // cbrt(8^18) = 2^18
    ]);
    const baseCube = cfg.b * cfg.b * cfg.b;
    const correctStr = `${cfg.b}^${cfg.e}`;
    const correctDisp = `${cfg.b}${sup(cfg.e)}`;
    const { options, correctOptionId } = buildFiveChoiceOptions({
      rng,
      correct: { canonicalValue: correctStr, labelAr: correctDisp, labelEn: correctDisp },
      distractors: [
        { canonicalValue: `${cfg.b}^${cfg.e / 3}`, labelAr: `${cfg.b}${sup(cfg.e / 3)}`, labelEn: `${cfg.b}${sup(cfg.e / 3)}` },
        { canonicalValue: `${cfg.b}^${cfg.e + 3}`, labelAr: `${cfg.b}${sup(cfg.e + 3)}`, labelEn: `${cfg.b}${sup(cfg.e + 3)}` },
        { canonicalValue: `${baseCube}^${cfg.e / 3 + 1}`, labelAr: `${baseCube}${sup(cfg.e / 3 + 1)}`, labelEn: `${baseCube}${sup(cfg.e / 3 + 1)}` },
        { canonicalValue: `${cfg.b}^${cfg.e - 3}`, labelAr: `${cfg.b}${sup(cfg.e - 3)}`, labelEn: `${cfg.b}${sup(cfg.e - 3)}` },
      ],
    });
    return {
      scenarioId: "parallel-cbrt-power",
      promptAr: `أيّ مما يلي يساوي الجذر التكعيبي للعدد ${baseCube}${sup(cfg.e)}؟`,
      promptEn: `Which of the following is equal to the cube root of ${baseCube}${sup(cfg.e)}?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `الجذر التكعيبي للعدد ${baseCube} أس ${cfg.e}`,
        preserveLtrCoordinates: true,
        data: {
          badgeAr: "الجذور التكعيبية والقوى",
          badgeEn: "Cube Roots & Powers",
          lines: [`∛(${baseCube}${sup(cfg.e)}) = ?`],
        },
      },
      options,
      correctOptionId,
      parameters: { mode, b: cfg.b, e: cfg.e },
      summaryAr: `بما أن ${baseCube} = ${cfg.b}³، فإن ∛(${baseCube}${sup(cfg.e)}) = ∛(${cfg.b}${sup(3 * cfg.e)}) = ${correctDisp}.`,
      summaryEn: `Since ${baseCube} = ${cfg.b}³, ∛(${baseCube}${sup(cfg.e)}) = ${correctDisp}.`,
      stepsAr: [
        `نكتب ${baseCube} = ${cfg.b}³.`,
        `إذن ${baseCube}${sup(cfg.e)} = ${cfg.b}${sup(3 * cfg.e)}.`,
        `بأخذ الجذر التكعيبي نقسم الأس على 3 لنحصل على ${correctDisp}.`,
      ],
      stepsEn: [`∛((${cfg.b}³)${sup(cfg.e)}) = ${correctDisp}.`],
      hintsAr: [
        `الجذر التكعيبي لـ aⁿ هو a^(n/3).`,
        `اكتب ${baseCube} على صورة مكعب كامل.`,
        `اقسم الأس ${3 * cfg.e} على 3.`,
      ],
      hintsEn: [
        `∛(aⁿ) = a^(n/3).`,
        `Express ${baseCube} as a cube.`,
        `Divide ${3 * cfg.e} by 3.`,
      ],
    };
  },
  solve(p) {
    return `${p.b as number}^${p.e as number}`;
  },
});

// Source: Kangaroo KSA 2025 Student Q8
const KSA_L6_T3_04 = makeKangarooTemplate({
  templateId: "KSA-L6-T3-04",
  axis: "MEA",
  points: 3,
  build(rng) {
    const mode = rng.bool() ? "authentic" : "parallel";
    if (mode === "authentic") {
      const cfg = rng.pick([
        { oldN: 5, newN: 4, price: 20 },  // +25%
        { oldN: 6, newN: 5, price: 30 },  // +20%
        { oldN: 6, newN: 4, price: 12 },  // +50%
        { oldN: 7, newN: 5, price: 35 },  // +40%
        { oldN: 8, newN: 5, price: 40 },  // +60%
        { oldN: 13, newN: 10, price: 26 }, // +30%
      ]);
      const pct = Math.round(((cfg.oldN - cfg.newN) * 100) / cfg.newN);
      const { options, correctOptionId } = buildFiveNumericOptions({
        rng,
        correct: pct,
        pedagogicalDistractors: [
          Math.round(((cfg.oldN - cfg.newN) * 100) / cfg.oldN),
          pct + 10,
          pct - 10,
          pct + 25,
          pct + 5,
        ],
        minAllowed: 5,
        maxAllowed: 95,
        formatAr: (n) => `${n}%`,
        formatEn: (n) => `${n}%`,
      });
      return {
        scenarioId: "authentic-shrinkflation-percent",
        promptAr: `تأتي ألواح الشوكولاتة المفضلة لدى محمد في عبوات تباع الواحدة منها بـ ${arCount(cfg.price, AR_NOUNS.dinar, "acc")}. كانت كل عبوة تحتوي على ${cfg.oldN} ألواح، والآن تحتوي العبوة على ${cfg.newN} ألواح فقط ولكنها تُباع بالسعر نفسه. بأيّ نسبة مئوية ارتفع سعر اللوح الواحد؟`,
        promptEn: `Mohamed's favorite chocolate bars come in packets sold for ${cfg.price} dinars. Each packet used to contain ${cfg.oldN} bars, and now contains ${cfg.newN} bars at the same price. By what percentage did the price of each bar increase?`,
        visual: {
          component: "FunctionTable",
          rendererVersion: "1.0.0",
          ariaLabelAr: `مقارنة عدد الألواح في العبوة قبل التغيير وبعده`,
          preserveLtrCoordinates: true,
          data: {
            headers: ["الحالة", "عدد الألواح", "سعر العبوة"],
            rows: [
              ["سابقاً", String(cfg.oldN), `${cfg.price} د`],
              ["حالياً", String(cfg.newN), `${cfg.price} د`],
            ],
            captionAr: "تغيّر سعر الوحدة الواحدة",
            captionEn: "Unit price change",
          },
        },
        options,
        correctOptionId,
        parameters: { mode, oldN: cfg.oldN, newN: cfg.newN },
        summaryAr: `نسبة السعر الجديد إلى القديم هي ${cfg.oldN}/${cfg.newN}، فيكون الارتفاع (${cfg.oldN} − ${cfg.newN})/${cfg.newN} × 100% = ${pct}%.`,
        summaryEn: `The unit price ratio is ${cfg.oldN}/${cfg.newN}, an increase of ${pct}%.`,
        stepsAr: [
          `السعر القديم للوح = P / ${cfg.oldN}، والسعر الجديد = P / ${cfg.newN}.`,
          `نسبة الزيادة = (P/${cfg.newN} − P/${cfg.oldN}) ÷ (P/${cfg.oldN}) = (${cfg.oldN} − ${cfg.newN}) / ${cfg.newN}.`,
          `بالنسبة المئوية = (${cfg.oldN - cfg.newN}/${cfg.newN}) × 100% = ${pct}%.`,
        ],
        stepsEn: [`Increase = (${cfg.oldN} − ${cfg.newN}) / ${cfg.newN} × 100% = ${pct}%.`],
        hintsAr: [
          `افرض سعر العبوة P = ${cfg.oldN * cfg.newN} ديناراً لتسهيل الحساب.`,
          `احسب سعر اللوح الواحد قبل التخفيض وبعده.`,
          `اقسم مقدار الزيادة على السعر القديم للوح واضرب في 100%.`,
        ],
        hintsEn: [
          `Pick a convenient packet price like ${cfg.oldN * cfg.newN} dinars.`,
          `Find old and new unit prices.`,
          `Divide the increase by the old unit price.`,
        ],
      };
    }

    // Parallel: bonus pack (more bars at same price -> % decrease in unit price)
    const cfg = rng.pick([
      { oldN: 4, newN: 5, price: 20 },  // -20%
      { oldN: 3, newN: 4, price: 12 },  // -25%
      { oldN: 3, newN: 5, price: 15 },  // -40%
      { oldN: 7, newN: 10, price: 35 }, // -30%
      { oldN: 9, newN: 10, price: 45 }, // -10%
      { oldN: 4, newN: 8, price: 16 },  // -50%
    ]);
    const pct = Math.round(((cfg.newN - cfg.oldN) * 100) / cfg.newN);
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: pct,
      pedagogicalDistractors: [
        Math.round(((cfg.newN - cfg.oldN) * 100) / cfg.oldN),
        pct + 10,
        pct - 5,
        pct + 15,
        pct + 5,
      ],
      minAllowed: 5,
      maxAllowed: 90,
      formatAr: (n) => `${n}%`,
      formatEn: (n) => `${n}%`,
    });
    return {
      scenarioId: "parallel-bonus-pack-discount",
      promptAr: `عرض متجر عبوة عصير تباع بـ ${arCount(cfg.price, AR_NOUNS.dinar, "acc")}. كانت العبوة تحوي ${cfg.oldN} علب صغيرة، ثم زاد المتجر محتواها لتصبح ${cfg.newN} علب بالسعر نفسه. بأيّ نسبة مئوية انخفض سعر العلبة الواحدة؟`,
      promptEn: `A pack sold for ${cfg.price} dinars used to hold ${cfg.oldN} juice boxes, and now holds ${cfg.newN} boxes at the same price. By what percentage did the price per box decrease?`,
      visual: {
        component: "FunctionTable",
        rendererVersion: "1.0.0",
        ariaLabelAr: `جدول مقارنة عبوة العرض الترويجي قبل الزيادة وبعدها`,
        preserveLtrCoordinates: true,
        data: {
          headers: ["الحالة", "عدد العلب", "سعر العبوة"],
          rows: [
            ["سابقاً", String(cfg.oldN), `${cfg.price} د`],
            ["عرض جديد", String(cfg.newN), `${cfg.price} د`],
          ],
          captionAr: "انخفاض سعر الوحدة الواحدة",
          captionEn: "Unit price decrease",
        },
      },
      options,
      correctOptionId,
      parameters: { mode, oldN: cfg.oldN, newN: cfg.newN },
      summaryAr: `انخفض سعر العلبة بنسبة (${cfg.newN} − ${cfg.oldN})/${cfg.newN} × 100% = ${pct}%.`,
      summaryEn: `The unit price decreased by (${cfg.newN} − ${cfg.oldN})/${cfg.newN} × 100% = ${pct}%.`,
      stepsAr: [
        `السعر القديم للعلبة = P/${cfg.oldN}، والسعر الجديد = P/${cfg.newN}.`,
        `نسبة الانخفاض = (P/${cfg.oldN} − P/${cfg.newN}) ÷ (P/${cfg.oldN}) = (${cfg.newN} − ${cfg.oldN})/${cfg.newN}.`,
        `بالنسبة المئوية = ${pct}%.`,
      ],
      stepsEn: [`Decrease = (${cfg.newN} − ${cfg.oldN})/${cfg.newN} × 100% = ${pct}%.`],
      hintsAr: [
        `افرض سعر العبوة ${cfg.oldN * cfg.newN} ديناراً.`,
        `قارن سعر العلبة الواحدة قبل العرض وبعده.`,
        `اقسم مقدار الانخفاض على السعر القديم.`,
      ],
      hintsEn: [
        `Assume packet price = ${cfg.oldN * cfg.newN} dinars.`,
        `Compare unit price before and after.`,
        `Divide savings by the old unit price.`,
      ],
    };
  },
  solve(p) {
    const oldN = p.oldN as number;
    const newN = p.newN as number;
    return p.mode === "authentic"
      ? String(Math.round(((oldN - newN) * 100) / newN))
      : String(Math.round(((newN - oldN) * 100) / newN));
  },
});

// Source: Kangaroo KSA 2024 Student Q3
const KSA_L6_T3_05 = makeKangarooTemplate({
  templateId: "KSA-L6-T3-05",
  axis: "MEA",
  points: 3,
  build(rng) {
    const mode = rng.bool() ? "authentic" : "parallel";
    if (mode === "authentic") {
      const cfg = rng.pick([
        { n: 6, k: 1 },  // 60 / 5 = 12
        { n: 5, k: 1 },  // 72 / 4 = 18
        { n: 9, k: 1 },  // 40 / 8 = 5
        { n: 10, k: 1 }, // 36 / 9 = 4
        { n: 8, k: 2 },  // 90 / 6 = 15
        { n: 10, k: 2 }, // 72 / 8 = 9
      ]);
      const gap = (cfg.k * 360) / (cfg.n * (cfg.n - cfg.k));
      const { options, correctOptionId } = buildFiveNumericOptions({
        rng,
        correct: gap,
        pedagogicalDistractors: [
          Math.round(360 / cfg.n),
          gap + 2,
          gap - 2,
          gap + 4,
          gap + 6,
        ],
        minAllowed: 2,
        maxAllowed: 60,
        formatAr: (v) => `${v}°`,
        formatEn: (v) => `${v}°`,
      });
      return {
        scenarioId: "authentic-pizza-gaps",
        promptAr: `قطّع صغير الكنغر فطيرة بيتزا إلى ${cfg.n} شرائح متساوية. وبعد أن أكل ${cfg.k === 1 ? "شريحةً واحدةً" : "شريحتين"} منها، رتّب الشرائح المتبقية بحيث تكون الفراغات بينها متساوية. ما قياس الزاوية بين كل شريحتين متجاورتين؟`,
        promptEn: `A young kangaroo cut a pizza into ${cfg.n} equal slices. After eating ${cfg.k} slice${cfg.k > 1 ? "s" : ""}, he arranged the remaining slices with equal gaps between them. What is the angle of each gap?`,
        visual: {
          component: "CirclePass",
          rendererVersion: "1.0.0",
          ariaLabelAr: `فطيرة دائرية مقسمة إلى ${cfg.n} شرائح متساوية`,
          preserveLtrCoordinates: true,
          data: {
            count: cfg.n,
            step: 1,
            startPlayer: 1,
            captionAr: `${cfg.n} شرائح أصلية — المتبقي ${cfg.n - cfg.k}`,
            captionEn: `${cfg.n} original slices — ${cfg.n - cfg.k} left`,
          },
        },
        options,
        correctOptionId,
        parameters: { mode, n: cfg.n, k: cfg.k },
        summaryAr: `مجموع زوايا الفراغات يساوي زاوية الشرائح المأكولة ${cfg.k * (360 / cfg.n)}° مقسوماً على ${cfg.n - cfg.k} فراغات = ${gap}°.`,
        summaryEn: `Total empty angle is ${cfg.k * (360 / cfg.n)}°, divided into ${cfg.n - cfg.k} gaps = ${gap}°.`,
        stepsAr: [
          `الزاوية المركزية لكل شريحة = 360° ÷ ${cfg.n} = ${360 / cfg.n}°.`,
          `مجموع زوايا الفراغات = ${cfg.k} × ${360 / cfg.n}° = ${(cfg.k * 360) / cfg.n}°.`,
          `يوجد ${cfg.n - cfg.k} فراغات متساوية، فقياس كل فراغ = ${(cfg.k * 360) / cfg.n}° ÷ ${cfg.n - cfg.k} = ${gap}°.`,
        ],
        stepsEn: [`Gap = (${cfg.k} × ${360 / cfg.n}°) / ${cfg.n - cfg.k} = ${gap}°.`,],
        hintsAr: [
          `احسب أولاً الزاوية المركزية لكل شريحة: 360° ÷ ${cfg.n}.`,
          `كم عدد الفراغات بين ${cfg.n - cfg.k} شرائح مرتبة في دائرة؟`,
          `اقسم مجموع زوايا الشرائح المأكولة على عدد الفراغات.`,
        ],
        hintsEn: [
          `Each slice has central angle 360° / ${cfg.n}.`,
          `Around a circle, ${cfg.n - cfg.k} slices form ${cfg.n - cfg.k} gaps.`,
          `Divide the eaten angle by ${cfg.n - cfg.k}.`,
        ],
      };
    }

    // Parallel: angle spanned by (1 slice + 1 gap) = 360 / (n - k)
    const cfg = rng.pick([
      { n: 6, k: 1 },  // 72
      { n: 8, k: 2 },  // 60
      { n: 10, k: 1 }, // 40
      { n: 10, k: 2 }, // 45
      { n: 12, k: 2 }, // 36
      { n: 15, k: 3 }, // 30
    ]);
    const stepAngle = 360 / (cfg.n - cfg.k);
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: stepAngle,
      pedagogicalDistractors: [
        Math.round(360 / cfg.n),
        stepAngle + 6,
        stepAngle - 6,
        stepAngle + 12,
        stepAngle - 10,
      ],
      minAllowed: 15,
      maxAllowed: 120,
      formatAr: (v) => `${v}°`,
      formatEn: (v) => `${v}°`,
    });
    return {
      scenarioId: "parallel-slice-plus-gap",
      promptAr: `قُسّمت كعكة دائرية إلى ${cfg.n} شرائح متساوية، وأُكلت منها ${cfg.k === 1 ? "شريحة واحدة" : `${cfg.k} شرائح`}. رُتّبت الشرائح المتبقية بانتظام على الطبق بفراغات متساوية بينها. ما قياس الزاوية المركزية التي تشغلها شريحة واحدة مع فراغ واحد مجاور لها؟`,
      promptEn: `A circular cake was cut into ${cfg.n} equal slices and ${cfg.k} were eaten. The remaining slices are evenly spaced around the plate. What is the central angle of one slice plus one adjacent gap?`,
      visual: {
        component: "CirclePass",
        rendererVersion: "1.0.0",
        ariaLabelAr: `كعكة دائرية مقسمة إلى ${cfg.n} شرائح متساوية`,
        preserveLtrCoordinates: true,
        data: {
          count: Math.min(12, cfg.n),
          step: 1,
          startPlayer: 1,
          captionAr: `عدد الشرائح المتبقية = ${cfg.n - cfg.k}`,
          captionEn: `Remaining slices = ${cfg.n - cfg.k}`,
        },
      },
      options,
      correctOptionId,
      parameters: { mode, n: cfg.n, k: cfg.k },
      summaryAr: `الدائرة الكاملة 360° تتوزع بالتساوي على ${cfg.n - cfg.k} أزواج من (شريحة + فراغ)، فقياس كل زوج = 360° ÷ ${cfg.n - cfg.k} = ${stepAngle}°.`,
      summaryEn: `360° is split evenly into ${cfg.n - cfg.k} (slice + gap) pairs, giving ${stepAngle}°.`,
      stepsAr: [
        `عدد الشرائح المتبقية هو ${cfg.n} − ${cfg.k} = ${cfg.n - cfg.k}.`,
        `بما أن التوزيع منتظم على الدائرة (360°)، فإن كل (شريحة + فراغ) تشغل 360° ÷ ${cfg.n - cfg.k} = ${stepAngle}°.`,
      ],
      stepsEn: [`360° / (${cfg.n} − ${cfg.k}) = ${stepAngle}°.`,],
      hintsAr: [
        `كم شريحة بقيت على الطبق؟`,
        `كم زوجاً من (شريحة + فراغ) يغطي الدائرة كاملةً؟`,
        `اقسم 360° على عدد الشرائح المتبقية.`,
      ],
      hintsEn: [
        `How many slices remain?`,
        `Each remaining slice pairs with one gap.`,
        `Divide 360° by ${cfg.n - cfg.k}.`,
      ],
    };
  },
  solve(p) {
    const n = p.n as number;
    const k = p.k as number;
    return p.mode === "authentic"
      ? String((k * 360) / (n * (n - k)))
      : String(360 / (n - k));
  },
});

// Source: Kangaroo KSA 2024 Student Q5
const KSA_L6_T3_06 = makeKangarooTemplate({
  templateId: "KSA-L6-T3-06",
  axis: "COM",
  points: 3,
  build(rng) {
    const mode = rng.bool() ? "authentic" : "parallel";
    const m = rng.pick([2, 3, 4, 5, 7]);
    const [num, den] = mode === "authentic" ? reduceFrac(m, 3 * (m + 1)) : reduceFrac(1, 3 * (m + 1));
    const ans = `${num}/${den}`;
    const candFracs = [
      fmtFrac(1, 6),
      fmtFrac(1, 3),
      fmtFrac(m, 6 * (m + 1)),
      fmtFrac(m + 1, 3 * (m + 2)),
      fmtFrac(m - 1, 3 * m),
      fmtFrac(1, 2 * (m + 1)),
      fmtFrac(m, 3 * m + 1),
      fmtFrac(2, 3 * (m + 1)),
      fmtFrac(1, 3 * m),
    ];
    const distractors = candFracs
      .filter((f) => f !== ans)
      .map((f) => ({ canonicalValue: f, labelAr: f, labelEn: f }));
    const { options, correctOptionId } = buildFiveChoiceOptions({
      rng,
      correct: { canonicalValue: ans, labelAr: ans, labelEn: ans },
      distractors,
    });
    const multAr = m === 2 ? "ضعف" : `${m} أمثال`;
    const multEn = m === 2 ? "twice" : `${m} times`;

    return {
      scenarioId: mode === "authentic" ? "authentic-biased-die-six" : "parallel-biased-die-one",
      promptAr:
        mode === "authentic"
          ? `لدى عمر مكعب نرد مرقّم بالأرقام 1، 2، 3، 4، 5، 6. إذا كان احتمال ظهور أيّ عدد من الأعداد 2، 3، 4، 5 يساوي 1/6، وكان احتمال ظهور العدد 6 يساوي ${multAr} احتمال ظهور العدد 1، فما احتمال ظهور العدد 6؟`
          : `لدى عمر مكعب نرد مرقّم بالأرقام 1، 2، 3، 4، 5، 6. إذا كان احتمال ظهور كلّ من الأعداد 2، 3، 4، 5 يساوي 1/6، وكان احتمال ظهور العدد 6 يساوي ${multAr} احتمال ظهور العدد 1، فما احتمال ظهور العدد 1؟`,
      promptEn:
        mode === "authentic"
          ? `Omar has a die numbered 1 to 6. Rolling 2, 3, 4, or 5 each has probability 1/6, while rolling a 6 is ${multEn} as likely as rolling a 1. What is the probability of rolling a 6?`
          : `Omar has a die numbered 1 to 6. Rolling 2, 3, 4, or 5 each has probability 1/6, while rolling a 6 is ${multEn} as likely as rolling a 1. What is the probability of rolling a 1?`,
      visual: {
        component: "FunctionTable",
        rendererVersion: "1.0.0",
        ariaLabelAr: `جدول احتمالات أوجه مكعب النرد غير المتوازن`,
        preserveLtrCoordinates: true,
        data: {
          headers: ["الوجه", "1", "2", "3", "4", "5", "6"],
          rows: [["الاحتمال", "p", "1/6", "1/6", "1/6", "1/6", `${m}p`]],
          captionAr: "مجموع جميع الاحتمالات = 1",
          captionEn: "Sum of all probabilities = 1",
        },
      },
      options,
      correctOptionId,
      parameters: { mode, m },
      summaryAr: `لدينا P(1) + P(6) = 1 − 4/6 = 1/3، وبالتعويض عن P(6) = ${m}P(1) نجد P(1) = ${fmtFrac(1, 3 * (m + 1))} و P(6) = ${fmtFrac(m, 3 * (m + 1))}.`,
      summaryEn: `P(1) + P(6) = 1/3 and P(6) = ${m}P(1) give ${ans}.`,
      stepsAr: [
        `مجموع احتمالات الأوجه الستة يساوي 1، إذن P(1) + P(6) = 1 − 4×(1/6) = 1/3.`,
        `بفرض P(1) = p فإن P(6) = ${m}p، ومنها ${m + 1}p = 1/3 أي p = ${fmtFrac(1, 3 * (m + 1))}.`,
        mode === "authentic"
          ? `إذن P(6) = ${m} × p = ${ans}.`
          : `إذن P(1) = p = ${ans}.`,
      ],
      stepsEn: [`(${m + 1})p = 1/3 ⇒ answer = ${ans}.`],
      hintsAr: [
        `احسب أولاً مجموع احتمالي الوجهين 1 و 6 بطرح 4/6 من 1.`,
        `افرض P(1) = p، فيكون P(6) = ${m}p.`,
        `حلّ المعادلة (${m + 1})p = 1/3.`,
      ],
      hintsEn: [
        `Find P(1) + P(6) = 1 − 4/6 = 1/3.`,
        `Let P(1) = p, so P(6) = ${m}p.`,
        `Solve (${m + 1})p = 1/3.`,
      ],
    };
  },
  solve(p) {
    const m = p.m as number;
    return p.mode === "authentic" ? fmtFrac(m, 3 * (m + 1)) : fmtFrac(1, 3 * (m + 1));
  },
});

// Source: Kangaroo KSA 2024 Student Q6
const KSA_L6_T3_07 = makeKangarooTemplate({
  templateId: "KSA-L6-T3-07",
  axis: "NUM",
  points: 3,
  build(rng) {
    const mode = rng.bool() ? "authentic" : "parallel";
    const m = rng.pick([2, 3, 4, 5, 6]);
    const e = rng.pick([10, 12, 14, 15, 18]);
    const bigBase = mode === "authentic" ? m * m : m * m * m;
    const ansExp = mode === "authentic" ? 2 * e + 1 : 3 * e + 1;
    const ansCanon = `${m}^${ansExp}`;
    const ansDisp = `${m}${sup(ansExp)}`;

    const termsDisp =
      m <= 4
        ? Array.from({ length: m }, () => `${bigBase}${sup(e)}`).join(" + ")
        : `${bigBase}${sup(e)} + ${bigBase}${sup(e)} + ... + ${bigBase}${sup(e)} (${m} حدود)`;

    const { options, correctOptionId } = buildFiveChoiceOptions({
      rng,
      correct: { canonicalValue: ansCanon, labelAr: ansDisp, labelEn: ansDisp },
      distractors: [
        { canonicalValue: `${bigBase}^${e + m}`, labelAr: `${bigBase}${sup(e + m)}`, labelEn: `${bigBase}${sup(e + m)}` },
        { canonicalValue: `${m}^${m * e}`, labelAr: `${m}${sup(m * e)}`, labelEn: `${m}${sup(m * e)}` },
        { canonicalValue: `${bigBase}^${m * e}`, labelAr: `${bigBase}${sup(m * e)}`, labelEn: `${bigBase}${sup(m * e)}` },
        { canonicalValue: `${m}^${ansExp + 1}`, labelAr: `${m}${sup(ansExp + 1)}`, labelEn: `${m}${sup(ansExp + 1)}` },
        { canonicalValue: `${m}^${ansExp - 1}`, labelAr: `${m}${sup(ansExp - 1)}`, labelEn: `${m}${sup(ansExp - 1)}` },
      ],
    });

    return {
      scenarioId: mode === "authentic" ? "authentic-sum-powers-sq" : "parallel-sum-powers-cube",
      promptAr:
        m <= 4
          ? `أيّ العبارات أدناه لها قيمة العبارة ${termsDisp} نفسها؟`
          : `ما القيمة المكافئة لمجموع ${m} حدود متساوية كلٌّ منها يساوي ${bigBase}${sup(e)}؟`,
      promptEn:
        m <= 4
          ? `Which expression has the same value as ${termsDisp}?`
          : `What is the value of the sum of ${m} identical terms, each equal to ${bigBase}${sup(e)}?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `مجموع ${m} حدود متساوية كل منها ${bigBase} أس ${e}`,
        preserveLtrCoordinates: true,
        data: {
          badgeAr: "جمع القوى المتساوية",
          badgeEn: "Sum of Equal Powers",
          lines: [m <= 4 ? `${termsDisp} = ?` : `${m} × ${bigBase}${sup(e)} = ?`],
        },
      },
      options,
      correctOptionId,
      parameters: { mode, m, e },
      summaryAr: `المجموع = ${m} × ${bigBase}${sup(e)} = ${m} × (${m}${sup(mode === "authentic" ? 2 : 3)})${sup(e)} = ${ansDisp}.`,
      summaryEn: `Sum = ${m} × ${bigBase}${sup(e)} = ${ansDisp}.`,
      stepsAr: [
        `جمع ${m} حدود متطابقة يعني الضرب في ${m}: ${m} × ${bigBase}${sup(e)}.`,
        `نكتب ${bigBase} = ${m}${sup(mode === "authentic" ? 2 : 3)} فتصبح العبارة ${m}¹ × ${m}${sup(ansExp - 1)}.`,
        `بجمع الأسس نحصل على ${ansDisp}.`,
      ],
      stepsEn: [`${m} × ${bigBase}${sup(e)} = ${m}¹ × ${m}${sup(ansExp - 1)} = ${ansDisp}.`],
      hintsAr: [
        `حوّل الجمع المتكرر إلى ضرب: ${m} × ${bigBase}${sup(e)}.`,
        `اكتب ${bigBase} كقوة للأساس ${m}.`,
        `اجمع الأسس عند ضرب قوى لها الأساس نفسه.`,
      ],
      hintsEn: [
        `Rewrite repeated addition as ${m} × ${bigBase}${sup(e)}.`,
        `Express ${bigBase} as a power of ${m}.`,
        `Add the exponents.`,
      ],
    };
  },
  solve(p) {
    const m = p.m as number;
    const e = p.e as number;
    const exp = p.mode === "authentic" ? 2 * e + 1 : 3 * e + 1;
    return `${m}^${exp}`;
  },
});

// Source: Kangaroo KSA 2024 Student Q9
const KSA_L6_T3_08 = makeKangarooTemplate({
  templateId: "KSA-L6-T3-08",
  axis: "NUM",
  points: 3,
  build(rng) {
    const mode = rng.bool() ? "authentic" : "parallel";
    const cfg = rng.pick([
      { p: 2, q: 3, r: 5 },  // 6 and 10
      { p: 2, q: 3, r: 7 },  // 6 and 14
      { p: 2, q: 5, r: 7 },  // 10 and 14
      { p: 3, q: 2, r: 5 },  // 6 and 15
      { p: 3, q: 5, r: 7 },  // 15 and 21
    ]);
    const f1 = cfg.p * cfg.q;
    const f2 = cfg.p * cfg.r;
    const fmt = (ep: number, eq: number, er: number) =>
      `${cfg.p}${sup(ep)} · ${cfg.q}${sup(eq)} · ${cfg.r}${sup(er)}`;
    const canon = (ep: number, eq: number, er: number) => `${ep},${eq},${er}`;

    const a1 = rng.pick([20, 25, 30]);
    const b1 = rng.pick([50, 60, 70, 80]);

    if (mode === "authentic") {
      // 4 valid (ep = eq + er), 1 invalid (ep != eq + er)
      const badEp = a1 + b1 - 10;
      const tuples: [number, number, number][] = [
        [badEp, a1, b1],
        [a1 + b1, a1, b1],
        [a1 + b1 - 10, a1, b1 - 10],
        [a1 + b1 + 10, a1 + 10, b1],
        [b1 + 10, 10, b1],
      ];
      const bad = { canonicalValue: canon(badEp, a1, b1), labelAr: fmt(badEp, a1, b1), labelEn: fmt(badEp, a1, b1) };
      const good = tuples.slice(1).map(([ep, eq, er]) => ({
        canonicalValue: canon(ep, eq, er),
        labelAr: fmt(ep, eq, er),
        labelEn: fmt(ep, eq, er),
      }));
      const { options, correctOptionId } = buildFiveChoiceOptions({
        rng,
        correct: bad,
        distractors: good,
      });
      return {
        scenarioId: "authentic-cannot-obtain-product",
        promptAr: `بدأ سلمان بالعدد 1 ثم ضربه في ${f1} أو في ${f2}، ثم ضرب الناتج في ${f1} أو في ${f2}، واستمر في إجراء ذلك مرات عديدة. أيّ مما يلي لا يمكن أن يكون أحد النواتج التي حصل عليها؟`,
        promptEn: `Salman started with 1 and repeatedly multiplied it by either ${f1} or ${f2}. Which of the following cannot be one of the numbers he obtained?`,
        visual: {
          component: "MathCard",
          rendererVersion: "1.0.0",
          ariaLabelAr: `الضرب المتكرر في ${f1} أو ${f2} بدءاً من 1`,
          preserveLtrCoordinates: true,
          data: {
            badgeAr: "التحليل إلى عوامل أولية",
            badgeEn: "Prime Factorization Invariant",
            lines: [`${f1} = ${cfg.p} × ${cfg.q}`, `${f2} = ${cfg.p} × ${cfg.r}`],
          },
        },
        options,
        correctOptionId,
        parameters: { mode, p: cfg.p, q: cfg.q, r: cfg.r, tuples },
        summaryAr: `كل ناتج على الصورة ${cfg.p}^(N+M) · ${cfg.q}^N · ${cfg.r}^M، فيجب أن يساوي أسّ ${cfg.p} مجموع أسّي ${cfg.q} و ${cfg.r}، وهذا يختل في ${bad.labelAr} لأن ${badEp} ≠ ${a1} + ${b1}.`,
        summaryEn: `The exponent of ${cfg.p} must equal the sum of the exponents of ${cfg.q} and ${cfg.r}; ${bad.labelAr} violates this.`,
        stepsAr: [
          `عند الضرب في ${f1} عدد N من المرات وفي ${f2} عدد M من المرات نحصل على ${cfg.p}^(N+M) · ${cfg.q}^N · ${cfg.r}^M.`,
          `لذلك يجب دائماً أن يكون أسّ ${cfg.p} مساوياً لمجموع أسّي ${cfg.q} و ${cfg.r}.`,
          `في الخيار ${bad.labelAr} نجد ${badEp} ≠ ${a1} + ${b1}، لذا يستحيل الحصول عليه.`,
        ],
        stepsEn: [`Only ${bad.labelAr} fails exp(${cfg.p}) = exp(${cfg.q}) + exp(${cfg.r}).`],
        hintsAr: [
          `حلّل كلّاً من ${f1} و ${f2} إلى عوامله الأولية.`,
          `كم مرة يظهر العامل الأولي ${cfg.p} مقارنة بظهور ${cfg.q} و ${cfg.r}؟`,
          `تحقّق في أي خيار لا يساوي أسّ ${cfg.p} مجموع الأسّين الآخرين.`,
        ],
        hintsEn: [
          `Factor ${f1} and ${f2} into primes.`,
          `Compare the exponent of ${cfg.p} with the exponents of ${cfg.q} and ${cfg.r}.`,
          `Find the option where exp(${cfg.p}) ≠ exp(${cfg.q}) + exp(${cfg.r}).`,
        ],
      };
    }

    // Parallel: 1 valid, 4 invalid -> which CAN be obtained?
    const goodEp = a1 + b1;
    const tuples: [number, number, number][] = [
      [goodEp, a1, b1],
      [a1 + b1 + 10, a1, b1],
      [a1 + b1 - 10, a1, b1],
      [b1, a1, b1],
      [a1 + b1 + 5, a1 + 5, b1 + 5],
    ];
    const goodOpt = { canonicalValue: canon(goodEp, a1, b1), labelAr: fmt(goodEp, a1, b1), labelEn: fmt(goodEp, a1, b1) };
    const bads = tuples.slice(1).map(([ep, eq, er]) => ({
      canonicalValue: canon(ep, eq, er),
      labelAr: fmt(ep, eq, er),
      labelEn: fmt(ep, eq, er),
    }));
    const { options, correctOptionId } = buildFiveChoiceOptions({
      rng,
      correct: goodOpt,
      distractors: bads,
    });
    return {
      scenarioId: "parallel-can-obtain-product",
      promptAr: `بدأ سلمان بالعدد 1 وكرّر ضربه في ${f1} أو في ${f2} عدة مرات. أيّ الأعداد التالية يمكن أن يكون أحد النواتج التي حصل عليها؟`,
      promptEn: `Salman started with 1 and repeatedly multiplied it by either ${f1} or ${f2}. Which of the following can be one of the numbers he obtained?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `الضرب المتكرر في ${f1} أو ${f2} بدءاً من 1`,
        preserveLtrCoordinates: true,
        data: {
          badgeAr: "شرط قابلية التكوين",
          badgeEn: "Reachable Prime Powers",
          lines: [`${f1} = ${cfg.p} × ${cfg.q}`, `${f2} = ${cfg.p} × ${cfg.r}`],
        },
      },
      options,
      correctOptionId,
      parameters: { mode, p: cfg.p, q: cfg.q, r: cfg.r, tuples },
      summaryAr: `العدد الوحيد الذي يحقق أن أسّ ${cfg.p} يساوي مجموع أسّي ${cfg.q} و ${cfg.r} هو ${goodOpt.labelAr} لأن ${goodEp} = ${a1} + ${b1}.`,
      summaryEn: `Only ${goodOpt.labelAr} satisfies ${goodEp} = ${a1} + ${b1}.`,
      stepsAr: [
        `كل عدد ناتج يأخذ الصورة ${cfg.p}^(N+M) · ${cfg.q}^N · ${cfg.r}^M.`,
        `نفحص الخيارات فنجد ${goodEp} = ${a1} + ${b1} يتحقق في ${goodOpt.labelAr} فقط.`,
      ],
      stepsEn: [`Check exp(${cfg.p}) = exp(${cfg.q}) + exp(${cfg.r}) → ${goodOpt.labelAr}.`],
      hintsAr: [
        `حلّل ${f1} و ${f2} إلى عوامل أولية.`,
        `يجب أن يساوي أسّ ${cfg.p} مجموع أسّي ${cfg.q} و ${cfg.r}.`,
        `ابحث عن الخيار الذي يحقق هذه المساواة.`,
      ],
      hintsEn: [
        `Factor ${f1} and ${f2}.`,
        `exp(${cfg.p}) must equal exp(${cfg.q}) + exp(${cfg.r}).`,
        `Check each option.`,
      ],
    };
  },
  solve(p) {
    const tuples = p.tuples as [number, number, number][];
    const match =
      p.mode === "authentic"
        ? tuples.find(([ep, eq, er]) => ep !== eq + er)
        : tuples.find(([ep, eq, er]) => ep === eq + er);
    if (!match) throw new Error("No matching tuple in KSA-L6-T3-08");
    return `${match[0]},${match[1]},${match[2]}`;
  },
});

// Source: Kangaroo KSA 2023 Student Q1
const KSA_L6_T3_09 = makeKangarooTemplate({
  templateId: "KSA-L6-T3-09",
  axis: "NUM",
  points: 3,
  build(rng) {
    const mode = rng.bool() ? "authentic" : "parallel";
    if (mode === "authentic") {
      const cfg = rng.pick([
        { a: 7, b: 5, c: 2, len: 4 }, // 49/10
        { a: 7, b: 3, c: 2, len: 4 }, // 49/6
        { a: 5, b: 3, c: 4, len: 4 }, // 25/12
        { a: 9, b: 4, c: 5, len: 5 }, // 81/20
        { a: 8, b: 3, c: 5, len: 5 }, // 64/15
        { a: 5, b: 2, c: 7, len: 4 }, // 25/14
      ]);
      const ans = fmtFrac(cfg.a * cfg.a, cfg.b * cfg.c);
      const A = repeatDigit(cfg.a, cfg.len);
      const B = repeatDigit(cfg.b, cfg.len);
      const C = repeatDigit(cfg.c, cfg.len);
      const cands = [
        fmtFrac(cfg.a, cfg.b * cfg.c),
        String(cfg.a * cfg.a),
        fmtFrac(cfg.a * 11, cfg.b * cfg.c * 11 + 1),
        fmtFrac(cfg.a * cfg.a, cfg.b + cfg.c),
        "1",
        fmtFrac(cfg.a * cfg.b, cfg.c),
      ];
      const { options, correctOptionId } = buildFiveChoiceOptions({
        rng,
        correct: { canonicalValue: ans, labelAr: ans, labelEn: ans },
        distractors: cands
          .filter((x) => x !== ans)
          .map((x) => ({ canonicalValue: x, labelAr: x, labelEn: x })),
      });
      return {
        scenarioId: "authentic-repdigit-square-ratio",
        promptAr: `ما قيمة المقدار (${A}²) ÷ (${B} × ${C})؟`,
        promptEn: `What is the value of ${A}² / (${B} × ${C})?`,
        visual: {
          component: "MathCard",
          rendererVersion: "1.0.0",
          ariaLabelAr: `الكسر ${A} تربيع مقسوماً على ${B} في ${C}`,
          preserveLtrCoordinates: true,
          data: {
            badgeAr: "اختصار الأعداد المتكررة الأرقام",
            badgeEn: "Repdigit Simplification",
            lines: [`${A}² / (${B} × ${C}) = ?`],
          },
        },
        options,
        correctOptionId,
        parameters: { mode, a: cfg.a, b: cfg.b, c: cfg.c, len: cfg.len },
        summaryAr: `بإخراج ${repeatDigit(1, cfg.len)} عاملاً مشتركاً من البسط والمقام مرتين نجد ${cfg.a}² / (${cfg.b} × ${cfg.c}) = ${ans}.`,
        summaryEn: `Factoring out ${repeatDigit(1, cfg.len)}² cancels to ${cfg.a}² / (${cfg.b}·${cfg.c}) = ${ans}.`,
        stepsAr: [
          `نكتب ${A} = ${cfg.a} × ${repeatDigit(1, cfg.len)}، وكذلك ${B} و ${C}.`,
          `يختصر (${repeatDigit(1, cfg.len)})² من البسط والمقام.`,
          `يتبقى (${cfg.a} × ${cfg.a}) ÷ (${cfg.b} × ${cfg.c}) = ${ans}.`,
        ],
        stepsEn: [`Cancel ${repeatDigit(1, cfg.len)}² → ${ans}.`],
        hintsAr: [
          `اكتب كل عدد على صورة رقم × ${repeatDigit(1, cfg.len)}.`,
          `ستجد أن (${repeatDigit(1, cfg.len)})² يظهر في البسط والمقام معاً.`,
          `اختصره واحسب ${cfg.a}² ÷ (${cfg.b} × ${cfg.c}).`,
        ],
        hintsEn: [
          `Factor ${repeatDigit(1, cfg.len)} out of every number.`,
          `Notice (${repeatDigit(1, cfg.len)})² cancels completely.`,
          `Compute ${cfg.a}² / (${cfg.b} × ${cfg.c}).`,
        ],
      };
    }

    // Parallel: (AAAA * DDDD) / (BBBB * CCCC)
    const cfg = rng.pick([
      { a: 7, d: 5, b: 3, c: 2, len: 4 }, // 35/6
      { a: 9, d: 5, b: 4, c: 2, len: 4 }, // 45/8
      { a: 7, d: 3, b: 5, c: 2, len: 5 }, // 21/10
      { a: 8, d: 7, b: 5, c: 3, len: 5 }, // 56/15
      { a: 9, d: 7, b: 4, c: 5, len: 4 }, // 63/20
    ]);
    const ans = fmtFrac(cfg.a * cfg.d, cfg.b * cfg.c);
    const A = repeatDigit(cfg.a, cfg.len);
    const D = repeatDigit(cfg.d, cfg.len);
    const B = repeatDigit(cfg.b, cfg.len);
    const C = repeatDigit(cfg.c, cfg.len);
    const cands = [
      fmtFrac(cfg.a + cfg.d, cfg.b + cfg.c),
      fmtFrac(cfg.a * cfg.d, cfg.b + cfg.c),
      fmtFrac(cfg.a, cfg.b),
      String(cfg.a * cfg.d),
      fmtFrac(cfg.d * cfg.b, cfg.a * cfg.c),
    ];
    const { options, correctOptionId } = buildFiveChoiceOptions({
      rng,
      correct: { canonicalValue: ans, labelAr: ans, labelEn: ans },
      distractors: cands
        .filter((x) => x !== ans)
        .map((x) => ({ canonicalValue: x, labelAr: x, labelEn: x })),
    });
    return {
      scenarioId: "parallel-repdigit-product-ratio",
      promptAr: `ما قيمة المقدار (${A} × ${D}) ÷ (${B} × ${C})؟`,
      promptEn: `What is the value of (${A} × ${D}) / (${B} × ${C})?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `حاصل ضرب ${A} في ${D} مقسوماً على ${B} في ${C}`,
        preserveLtrCoordinates: true,
        data: {
          badgeAr: "تبسيط كسر الأعداد المتكررة",
          badgeEn: "Repdigit Fraction",
          lines: [`(${A} × ${D}) / (${B} × ${C}) = ?`],
        },
      },
      options,
      correctOptionId,
      parameters: { mode, a: cfg.a, d: cfg.d, b: cfg.b, c: cfg.c, len: cfg.len },
      summaryAr: `باختصار (${repeatDigit(1, cfg.len)})² من البسط والمقام نحصل على (${cfg.a} × ${cfg.d}) / (${cfg.b} × ${cfg.c}) = ${ans}.`,
      summaryEn: `Cancelling ${repeatDigit(1, cfg.len)}² yields ${ans}.`,
      stepsAr: [
        `كل عدد يساوي رقمه مضروباً في ${repeatDigit(1, cfg.len)}.`,
        `نختصر (${repeatDigit(1, cfg.len)})² بين البسط والمقام.`,
        `الناتج = (${cfg.a} × ${cfg.d}) ÷ (${cfg.b} × ${cfg.c}) = ${ans}.`,
      ],
      stepsEn: [`(${cfg.a} × ${cfg.d}) / (${cfg.b} × ${cfg.c}) = ${ans}.`],
      hintsAr: [
        `اكتب كل عدد على صورة رقم × ${repeatDigit(1, cfg.len)}.`,
        `اختصر العامل المشترك من البسط والمقام.`,
        `بسّط الكسر (${cfg.a * cfg.d}) / (${cfg.b * cfg.c}).`,
      ],
      hintsEn: [
        `Factor out ${repeatDigit(1, cfg.len)} from each number.`,
        `Cancel the common factor.`,
        `Reduce ${cfg.a * cfg.d}/${cfg.b * cfg.c}.`,
      ],
    };
  },
  solve(p) {
    if (p.mode === "authentic") {
      const a = p.a as number;
      return fmtFrac(a * a, (p.b as number) * (p.c as number));
    }
    return fmtFrac((p.a as number) * (p.d as number), (p.b as number) * (p.c as number));
  },
});

// Source: Kangaroo KSA 2023 Student Q2
const KSA_L6_T3_10 = makeKangarooTemplate({
  templateId: "KSA-L6-T3-10",
  axis: "LOG",
  points: 3,
  build(rng) {
    const mode = rng.bool() ? "authentic" : "parallel";
    if (mode === "authentic") {
      const cfg = rng.pick([
        { n: 5, s: 19 }, // floor(14/5) = 2
        { n: 6, s: 25 }, // floor(19/5) = 3
        { n: 7, s: 24 }, // floor(17/5) = 3
        { n: 6, s: 20 }, // floor(14/5) = 2
        { n: 8, s: 33 }, // floor(25/5) = 5
        { n: 7, s: 29 }, // floor(22/5) = 4
      ]);
      const ans = Math.floor((cfg.s - cfg.n) / 5);
      const { options, correctOptionId } = buildFiveNumericOptions({
        rng,
        correct: ans,
        pedagogicalDistractors: [ans - 1, ans + 1, ans + 2, Math.floor(cfg.s / 6), 0],
        minAllowed: 0,
        maxAllowed: cfg.n,
      });
      return {
        scenarioId: "authentic-max-sixes-dice",
        promptAr: `ألقت جودي ${cfg.n} أحجار نرد قياسية، وحصلت إجمالاً على ${cfg.s} نقطةً. ما أكبر عدد ممكن من الأحجار يظهر عليها العدد 6؟`,
        promptEn: `Judy rolls ${cfg.n} standard dice and gets ${cfg.s} points in total. What is the maximum number of sixes she could have rolled?`,
        visual: {
          component: "NumberTiles",
          rendererVersion: "1.0.0",
          ariaLabelAr: `${cfg.n} أحجار نرد مجموعها ${cfg.s}`,
          preserveLtrCoordinates: true,
          data: {
            tiles: [
              ...Array.from({ length: cfg.n }, () => ({ text: "🎲", tone: "purple" as const })),
              { text: `= ${cfg.s}`, tone: "amber" as const },
            ],
            captionAr: "أكبر عدد ممكن من الستّات",
            captionEn: "Maximum possible sixes",
          },
        },
        options,
        correctOptionId,
        parameters: { mode, n: cfg.n, s: cfg.s },
        summaryAr: `إذا ظهر العدد 6 على k أحجار، فإن أقل مجموع ممكن هو 6k + (${cfg.n} − k) = 5k + ${cfg.n} ≤ ${cfg.s}، ومنه k ≤ ${ans}.`,
        summaryEn: `With k sixes, minimum total is 5k + ${cfg.n} ≤ ${cfg.s}, so k ≤ ${ans}.`,
        stepsAr: [
          `نفرض ظهور العدد 6 في k أحجار، وباقي الأحجار (${cfg.n} − k) يعطي كل منها 1 على الأقل.`,
          `إذن 6k + (${cfg.n} − k) ≤ ${cfg.s} أي 5k ≤ ${cfg.s - cfg.n}.`,
          `أكبر عدد صحيح يحقق المتباينة هو k = ${ans}.`,
        ],
        stepsEn: [`5k ≤ ${cfg.s - cfg.n} ⇒ max k = ${ans}.`],
        hintsAr: [
          `كل حجر نرد لا يظهر عليه 6 يجب أن يظهر عليه 1 على الأقل.`,
          `إذا كانت k أحجار تحمل 6، فما أقل مجموع ممكن للنقاط؟`,
          `حلّ المتباينة 6k + (${cfg.n} − k) ≤ ${cfg.s}.`,
        ],
        hintsEn: [
          `Every non-6 die contributes at least 1.`,
          `Minimum total with k sixes is 6k + (${cfg.n} − k).`,
          `Solve 5k + ${cfg.n} ≤ ${cfg.s}.`,
        ],
      };
    }

    // Parallel: max number of 1s given n dice and sum s -> k + 6(n-k) >= s => 5k <= 6n - s
    const cfg = rng.pick([
      { n: 5, s: 17 }, // floor(13/5) = 2
      { n: 6, s: 19 }, // floor(17/5) = 3
      { n: 7, s: 21 }, // floor(21/5) = 4
      { n: 6, s: 25 }, // floor(11/5) = 2
      { n: 8, s: 22 }, // floor(26/5) = 5
      { n: 7, s: 26 }, // floor(16/5) = 3
    ]);
    const ans = Math.floor((6 * cfg.n - cfg.s) / 5);
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [ans - 1, ans + 1, ans + 2, ans - 2, cfg.n - 1],
      minAllowed: 0,
      maxAllowed: cfg.n,
    });
    return {
      scenarioId: "parallel-max-ones-dice",
      promptAr: `ألقت جودي ${cfg.n} أحجار نرد قياسية، وحصلت إجمالاً على ${cfg.s} نقطةً. ما أكبر عدد ممكن من الأحجار يظهر عليها العدد 1؟`,
      promptEn: `Judy rolls ${cfg.n} standard dice and gets ${cfg.s} points in total. What is the maximum number of ones she could have rolled?`,
      visual: {
        component: "NumberTiles",
        rendererVersion: "1.0.0",
        ariaLabelAr: `${cfg.n} أحجار نرد مجموعها ${cfg.s} والمطلوب أكبر عدد من الآحاد`,
        preserveLtrCoordinates: true,
        data: {
          tiles: [
            ...Array.from({ length: cfg.n }, () => ({ text: "🎲", tone: "emerald" as const })),
            { text: `= ${cfg.s}`, tone: "amber" as const },
          ],
          captionAr: "أكبر عدد ممكن من الآحاد (1)",
          captionEn: "Maximum possible ones",
        },
      },
      options,
      correctOptionId,
      parameters: { mode, n: cfg.n, s: cfg.s },
      summaryAr: `إذا ظهر العدد 1 على k أحجار، فأكبر مجموع ممكن هو k + 6(${cfg.n} − k) = ${6 * cfg.n} − 5k ≥ ${cfg.s}، ومنه k ≤ ${ans}.`,
      summaryEn: `With k ones, max sum is ${6 * cfg.n} − 5k ≥ ${cfg.s}, giving k ≤ ${ans}.`,
      stepsAr: [
        `لكي نزيد عدد الآحاد إلى أقصى حد نجعل بقية الأحجار تحمل 6.`,
        `إذن k + 6(${cfg.n} − k) ≥ ${cfg.s} أي 5k ≤ ${6 * cfg.n - cfg.s}.`,
        `ومنه أكبر عدد ممكن للآحاد هو ${ans}.`,
      ],
      stepsEn: [`5k ≤ ${6 * cfg.n - cfg.s} ⇒ max k = ${ans}.`],
      hintsAr: [
        `كل حجر غير الواحد يمكنه إعطاء 6 نقاط على الأكثر.`,
        `اكتب المتباينة: k + 6(${cfg.n} − k) ≥ ${cfg.s}.`,
        `أوجد أكبر عدد صحيح k يحقق 5k ≤ ${6 * cfg.n - cfg.s}.`,
      ],
      hintsEn: [
        `Each non-1 die contributes at most 6.`,
        `Write k + 6(${cfg.n} − k) ≥ ${cfg.s}.`,
        `Solve for max integer k.`,
      ],
    };
  },
  solve(p) {
    const n = p.n as number;
    const s = p.s as number;
    return p.mode === "authentic"
      ? String(Math.floor((s - n) / 5))
      : String(Math.floor((6 * n - s) / 5));
  },
});

// Source: Kangaroo KSA 2023 Student Q4
const KSA_L6_T3_11 = makeKangarooTemplate({
  templateId: "KSA-L6-T3-11",
  axis: "COM",
  points: 3,
  build(rng) {
    const mode = rng.bool() ? "authentic" : "parallel";
    if (mode === "authentic") {
      const cfg = rng.pick([
        { c: 4, s: 3 }, // 36
        { c: 5, s: 3 }, // 80
        { c: 3, s: 4 }, // 24
        { c: 4, s: 4 }, // 108
        { c: 6, s: 3 }, // 150
        { c: 3, s: 5 }, // 48
      ]);
      const ans = cfg.c * Math.pow(cfg.c - 1, cfg.s - 1);
      const { options, correctOptionId } = buildFiveNumericOptions({
        rng,
        correct: ans,
        pedagogicalDistractors: [
          Math.pow(cfg.c, cfg.s),
          cfg.c * (cfg.c - 1) * (cfg.c - 2),
          Math.pow(cfg.c - 1, cfg.s),
          ans + cfg.c,
          ans - cfg.c,
        ],
        minAllowed: 6,
        maxAllowed: 300,
      });
      return {
        scenarioId: "authentic-flag-coloring",
        promptAr: `لدى هبة الله ${cfg.c} أقلام تلوين مختلفة، وتريد تلوين ${cfg.s} مستطيلات أفقية في علم بحيث يُلوّن كل مستطيل بلون واحد فقط ولا يتجاور مستطيلان لهما اللون نفسه. بكم طريقةً يمكنها فعل ذلك؟`,
        promptEn: `Hebatallah has ${cfg.c} different colored pens and wants to color a ${cfg.s}-striped flag so that no two adjacent stripes share a color. In how many ways can she do this?`,
        visual: {
          component: "PaintGrid",
          rendererVersion: "1.0.0",
          ariaLabelAr: `علم مكوّن من ${cfg.s} مستطيلات أفقية`,
          preserveLtrCoordinates: true,
          data: {
            rows: cfg.s,
            cols: 2,
            paintedRows: [0],
            captionAr: `${cfg.s} أشرطة أفقية — ${cfg.c} ألوان متاحة`,
            captionEn: `${cfg.s} stripes — ${cfg.c} available colors`,
          },
        },
        options,
        correctOptionId,
        parameters: { mode, c: cfg.c, s: cfg.s },
        summaryAr: `للمستطيل الأول ${cfg.c} خيارات، ولكل مستطيل من الـ ${cfg.s - 1} التالية ${cfg.c - 1} خيارات، فالمجموع = ${cfg.c} × ${cfg.c - 1}${sup(cfg.s - 1)} = ${ans}.`,
        summaryEn: `${cfg.c} × ${cfg.c - 1}${sup(cfg.s - 1)} = ${ans} ways.`,
        stepsAr: [
          `نختار لون الشريط الأول بـ ${cfg.c} طرق.`,
          `كل شريط تالٍ يجب أن يختلف عن الشريط الذي فوقه مباشرةً، فله ${cfg.c - 1} طرق.`,
          `عدد الطرق الكلي = ${cfg.c} × ${cfg.c - 1}${sup(cfg.s - 1)} = ${ans}.`,
        ],
        stepsEn: [`Total = ${cfg.c} × (${cfg.c - 1})^${cfg.s - 1} = ${ans}.`],
        hintsAr: [
          `ابدأ بتلوين الشريط العلوي: كم لوناً متاحاً له؟`,
          `كم لوناً يبقى للشريط الثاني بحيث يختلف عن الأول؟`,
          `اضرب عدد خيارات كل شريط معاً (لاحظ أن الشريط الثالث يمكن أن يشبه الأول).`,
        ],
        hintsEn: [
          `Top stripe has ${cfg.c} choices.`,
          `Each next stripe has ${cfg.c - 1} choices.`,
          `Multiply all choices together.`,
        ],
      };
    }

    // Parallel: 3-stripe flag where top and bottom must ALSO be different (all 3 different = c(c-1)(c-2))
    // OR 3-stripe flag where top and bottom must have the SAME color (c(c-1))
    const cfg = rng.pick([
      { c: 4, sameEnds: false }, // 24
      { c: 5, sameEnds: false }, // 60
      { c: 6, sameEnds: false }, // 120
      { c: 7, sameEnds: false }, // 210
      { c: 5, sameEnds: true },  // 20
      { c: 6, sameEnds: true },  // 30
    ]);
    const ans = cfg.sameEnds ? cfg.c * (cfg.c - 1) : cfg.c * (cfg.c - 1) * (cfg.c - 2);
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [
        cfg.c * (cfg.c - 1) * (cfg.c - 1),
        cfg.c * cfg.c * cfg.c,
        cfg.sameEnds ? cfg.c * (cfg.c - 1) * (cfg.c - 2) : cfg.c * (cfg.c - 1),
        ans + cfg.c,
        ans - cfg.c,
      ],
      minAllowed: 6,
      maxAllowed: 300,
    });
    return {
      scenarioId: cfg.sameEnds ? "parallel-flag-same-ends" : "parallel-flag-distinct-ends",
      promptAr: cfg.sameEnds
        ? `لدى هبة الله ${cfg.c} أقلام تلوين مختلفة لتلوين علم مكوّن من 3 أشرطة أفقية بحيث لا يتجاور شريطان باللون نفسه، ويكون للشريطين العلوي والسفلي اللون نفسه. بكم طريقةً يمكنها ذلك؟`
        : `لدى هبة الله ${cfg.c} أقلام تلوين مختلفة لتلوين علم مكوّن من 3 أشرطة أفقية بحيث تكون جميع الأشرطة الثلاثة بألوان مختلفة. بكم طريقةً يمكنها ذلك؟`,
      promptEn: cfg.sameEnds
        ? `Hebatallah has ${cfg.c} colors for a 3-stripe flag where adjacent stripes differ and the top and bottom stripes share the same color. How many ways?`
        : `Hebatallah has ${cfg.c} colors for a 3-stripe flag where all three stripes must have different colors. How many ways?`,
      visual: {
        component: "PaintGrid",
        rendererVersion: "1.0.0",
        ariaLabelAr: `علم مكوّن من 3 أشرطة أفقية`,
        preserveLtrCoordinates: true,
        data: {
          rows: 3,
          cols: 2,
          paintedRows: cfg.sameEnds ? [0, 2] : [0],
          captionAr: cfg.sameEnds ? "العلوي والسفلي متماثلان" : "ثلاثة ألوان مختلفة",
          captionEn: cfg.sameEnds ? "Top & bottom match" : "All 3 distinct",
        },
      },
      options,
      correctOptionId,
      parameters: { mode, c: cfg.c, sameEnds: cfg.sameEnds },
      summaryAr: cfg.sameEnds
        ? `نختار لون الطرفين بـ ${cfg.c} طرق ولون الوسط بـ ${cfg.c - 1} طرق، فالمجموع = ${ans}.`
        : `عدد التراتيب = ${cfg.c} × ${cfg.c - 1} × ${cfg.c - 2} = ${ans}.`,
      summaryEn: cfg.sameEnds
        ? `${cfg.c} × ${cfg.c - 1} = ${ans}.`
        : `${cfg.c} × ${cfg.c - 1} × ${cfg.c - 2} = ${ans}.`,
      stepsAr: cfg.sameEnds
        ? [
            `الشريط العلوي والسفلي يأخذان اللون نفسه: ${cfg.c} خيارات.`,
            `الشريط الأوسط يختلف عنهما: ${cfg.c - 1} خيارات.`,
            `إجمالي الطرق = ${cfg.c} × ${cfg.c - 1} = ${ans}.`,
          ]
        : [
            `الشريط الأول له ${cfg.c} خيارات، والثاني ${cfg.c - 1}، والثالث ${cfg.c - 2}.`,
            `إجمالي الطرق = ${cfg.c} × ${cfg.c - 1} × ${cfg.c - 2} = ${ans}.`,
          ],
      stepsEn: [`Total ways = ${ans}.`],
      hintsAr: [
        `حدّد عدد الخيارات المتاحة للشريط العلوي أولاً.`,
        cfg.sameEnds
          ? `بمجرد اختيار لون العلوي يتحدد السفلي تلقائياً.`
          : `كل شريط جديد يُنقص عدد الألوان المتبقية بمقدار 1.`,
        `اضرب عدد الخيارات المتاحة.`,
      ],
      hintsEn: [
        `Start with the top stripe.`,
        cfg.sameEnds ? `The bottom stripe is then fixed.` : `Each stripe reduces remaining choices by 1.`,
        `Multiply the choices.`,
      ],
    };
  },
  solve(p) {
    const c = p.c as number;
    if (p.mode === "authentic") {
      return String(c * Math.pow(c - 1, (p.s as number) - 1));
    }
    return p.sameEnds ? String(c * (c - 1)) : String(c * (c - 1) * (c - 2));
  },
});

// Source: Kangaroo KSA 2023 Student Q8
const KSA_L6_T3_12 = makeKangarooTemplate({
  templateId: "KSA-L6-T3-12",
  axis: "SPA",
  points: 3,
  build(rng) {
    const mode = rng.bool() ? "authentic" : "parallel";
    const area = rng.pick([60, 72, 84, 96, 108, 120]);
    const shadedPerStep = mode === "authentic" ? 1 : 2;
    const ans = (area * shadedPerStep) / 3;
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [
        Math.round(area / 4),
        Math.round(area / 2),
        ans + 4,
        ans - 4,
        ans + 6,
      ],
      minAllowed: 10,
      maxAllowed: area,
    });

    return {
      scenarioId: mode === "authentic" ? "authentic-fractal-quarter-one" : "parallel-fractal-quarter-two",
      promptAr:
        mode === "authentic"
          ? `تم تقسيم مربع مساحته ${area} إلى أربعة مربعات متطابقة، ولُوّن المربع العلوي الأيسر باللون الأسود. ثم كُرّرت العملية مع المربع السفلي الأيمن بتقسيمه إلى أربعة مربعات وتلوين مربعه العلوي الأيسر باللون الأسود، وهكذا إلى ما لا نهاية. ما المساحة الكلية الملونة باللون الأسود؟`
          : `تم تقسيم مربع مساحته ${area} إلى أربعة مربعات متطابقة، ولُوّن مربعان منها باللون الأسود وترك واحد أبيض، ثم قُسّم المربع الرابع المتبقي إلى أربعة مربعات ولُوّن اثنان منها بالأسود وتُرك واحد أبيض، وهكذا إلى ما لا نهاية. ما المساحة الكلية الملونة باللون الأسود؟`,
      promptEn:
        mode === "authentic"
          ? `A square of area ${area} is divided into 4 equal squares; the top-left is shaded black, and the bottom-right is recursively divided into 4 infinitely. What is the total black area?`
          : `A square of area ${area} is divided into 4 equal squares; 2 are shaded black, 1 is left white, and the 4th is recursively subdivided the same way infinitely. What is the total black area?`,
      visual: {
        component: "PaintGrid",
        rendererVersion: "1.0.0",
        ariaLabelAr: `تقسيم متكرر لمربع مساحته ${area} إلى أرباع`,
        preserveLtrCoordinates: true,
        data: {
          rows: 4,
          cols: 4,
          shadedCells:
            mode === "authentic"
              ? [
                  [0, 0],
                  [0, 1],
                  [1, 0],
                  [1, 1],
                  [2, 2],
                ]
              : [
                  [0, 0],
                  [0, 1],
                  [1, 0],
                  [1, 1],
                  [2, 0],
                  [2, 1],
                  [3, 0],
                  [3, 1],
                  [2, 2],
                  [3, 2],
                ],
          captionAr: `المساحة الكلية = ${area}`,
          captionEn: `Total area = ${area}`,
        },
      },
      options,
      correctOptionId,
      parameters: { mode, area },
      summaryAr: `في كل خطوة يُلوّن ${shadedPerStep} من أصل 3 مربعات لا يُعاد تقسيمها، فتكون المساحة السوداء ${shadedPerStep}/3 × ${area} = ${ans}.`,
      summaryEn: `At every stage ${shadedPerStep} of the 3 non-subdivided squares are black, giving (${shadedPerStep}/3) × ${area} = ${ans}.`,
      stepsAr: [
        `في كل مرحلة تُستثنى 3 مربعات من التقسيم اللاحق، يُلوّن منها ${shadedPerStep} بالأسود.`,
        `لذا تشكل المساحة السوداء نسبة ${shadedPerStep}/3 من المساحة الكلية.`,
        `المساحة السوداء = (${shadedPerStep}/3) × ${area} = ${ans}.`,
      ],
      stepsEn: [`Infinite geometric sum = (${shadedPerStep}/4)/(1 − 1/4) × ${area} = ${ans}.`],
      hintsAr: [
        `انظر إلى المربعات الثلاثة التي لا يُعاد تقسيمها في كل خطوة.`,
        `ما نسبة الملوّن بالأسود بين هذه المربعات الثلاثة؟`,
        `اضرب النسبة ${shadedPerStep}/3 في المساحة الكلية ${area}.`,
      ],
      hintsEn: [
        `Consider the 3 squares that stop being subdivided at each stage.`,
        `What fraction of those 3 squares is black?`,
        `Multiply ${shadedPerStep}/3 by ${area}.`,
      ],
    };
  },
  solve(p) {
    const area = p.area as number;
    return p.mode === "authentic" ? String(area / 3) : String((2 * area) / 3);
  },
});

// Source: Kangaroo KSA 2022 Student Q2 & Q4
const KSA_L6_T3_13 = makeKangarooTemplate({
  templateId: "KSA-L6-T3-13",
  axis: "NUM",
  points: 3,
  build(rng) {
    const mode = rng.bool() ? "authentic" : "parallel";
    if (mode === "authentic") {
      // 2022 Q2: How many positive 3-digit integers are divisible by d?
      const d = rng.pick([11, 13, 14, 17, 19, 23]);
      const ans = Math.floor(999 / d) - Math.floor(99 / d);
      const { options, correctOptionId } = buildFiveNumericOptions({
        rng,
        correct: ans,
        pedagogicalDistractors: [ans - 1, ans + 1, Math.floor(999 / d), Math.floor(999 / d) + 1, ans - 2],
        minAllowed: 20,
        maxAllowed: 120,
      });
      return {
        scenarioId: "authentic-3digit-divisible-by-d",
        promptAr: `كم عدد الأعداد الصحيحة الموجبة المكوّنة من ثلاث خانات وتقبل القسمة على ${d}؟`,
        promptEn: `How many positive three-digit integers are divisible by ${d}?`,
        visual: {
          component: "NumberTiles",
          rendererVersion: "1.0.0",
          ariaLabelAr: `الأعداد من 100 إلى 999 القابلة للقسمة على ${d}`,
          preserveLtrCoordinates: true,
          data: {
            tiles: [
              { text: "100", tone: "slate" },
              { text: "...", tone: "purple" },
              { text: "999", tone: "slate" },
              { text: `÷ ${d}`, tone: "amber" },
            ],
            captionAr: `مضاعفات العدد ${d} ذات الثلاث خانات`,
            captionEn: `3-digit multiples of ${d}`,
          },
        },
        options,
        correctOptionId,
        parameters: { mode, d },
        summaryAr: `أصغر مضاعف من 3 خانات هو ${Math.ceil(100 / d) * d} وأكبرها ${Math.floor(999 / d) * d}، فيكون عددها ${Math.floor(999 / d)} − ${Math.floor(99 / d)} = ${ans}.`,
        summaryEn: `⌊999/${d}⌋ − ⌊99/${d}⌋ = ${Math.floor(999 / d)} − ${Math.floor(99 / d)} = ${ans}.`,
        stepsAr: [
          `عدد مضاعفات ${d} حتى 999 هو ⌊999 ÷ ${d}⌋ = ${Math.floor(999 / d)}.`,
          `عدد مضاعفات ${d} الأقل من 100 هو ⌊99 ÷ ${d}⌋ = ${Math.floor(99 / d)}.`,
          `الفرق = ${Math.floor(999 / d)} − ${Math.floor(99 / d)} = ${ans}.`,
        ],
        stepsEn: [`⌊999/${d}⌋ − ⌊99/${d}⌋ = ${ans}.`],
        hintsAr: [
          `الأعداد ذات الثلاث خانات محصورة بين 100 و 999.`,
          `أوجد أكبر مضاعف لـ ${d} لا يزيد عن 999، وأكبر مضاعف لا يزيد عن 99.`,
          `اطرح عدد المضاعفات حتى 99 من عددها حتى 999.`,
        ],
        hintsEn: [
          `3-digit numbers run from 100 to 999.`,
          `Count multiples up to 999 and subtract those up to 99.`,
          `Compute ⌊999/${d}⌋ − ⌊99/${d}⌋.`,
        ],
      };
    }

    // Parallel (2022 Q4): Product of digits of n-digit number is p*q (unique single-digit prime pair)
    const pair = rng.pick([
      { p: 3, q: 5 },
      { p: 3, q: 7 },
      { p: 5, q: 7 },
      { p: 2, q: 7 },
      { p: 2, q: 5 },
    ]);
    const nDigits = rng.pick([8, 9, 10, 11, 12]);
    const prod = pair.p * pair.q;
    const ans = pair.p + pair.q + (nDigits - 2);
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [pair.p + pair.q, prod, ans - 2, ans + 2, ans + 1],
      minAllowed: 6,
      maxAllowed: 40,
    });
    return {
      scenarioId: "parallel-digit-product-to-sum",
      promptAr: `حاصل ضرب أرقام خانات عدد صحيح موجب ذي ${nDigits} خانات يساوي ${prod}. ما مجموع أرقام خانات هذا العدد؟`,
      promptEn: `The product of the digits of a ${nDigits}-digit positive integer is ${prod}. What is the sum of its digits?`,
      visual: {
        component: "NumberTiles",
        rendererVersion: "1.0.0",
        ariaLabelAr: `عدد من ${nDigits} خانات حاصل ضرب أرقامه ${prod}`,
        preserveLtrCoordinates: true,
        data: {
          tiles: [
            { text: `${nDigits} خانات`, tone: "purple" },
            { text: `الضرب = ${prod}`, tone: "amber" },
            { text: "المجموع = ?", tone: "rose" },
          ],
          captionAr: "تحليل حاصل ضرب الأرقام",
          captionEn: "Factor the digit product",
        },
      },
      options,
      correctOptionId,
      parameters: { mode, p: pair.p, q: pair.q, nDigits },
      summaryAr: `التحليل الوحيد لـ ${prod} كحاصل ضرب أرقام هو ${pair.p} × ${pair.q} مع تكرار الرقم 1 عدد ${nDigits - 2} مرات، فالمجموع = ${pair.p} + ${pair.q} + ${nDigits - 2} = ${ans}.`,
      summaryEn: `${prod} = ${pair.p} × ${pair.q} with ${nDigits - 2} ones, giving digit sum ${ans}.`,
      stepsAr: [
        `نحلّل ${prod} إلى عوامله الأولية: ${prod} = ${pair.p} × ${pair.q} (لا يوجد رقم مفرد يساوي ${prod}).`,
        `إذن رقمان هما ${pair.p} و ${pair.q}، وبقية الـ ${nDigits - 2} خانات كلها تساوي 1.`,
        `مجموع الأرقام = ${pair.p} + ${pair.q} + ${nDigits - 2} = ${ans}.`,
      ],
      stepsEn: [`Digits are ${pair.p}, ${pair.q}, and ${nDigits - 2} ones → sum = ${ans}.`],
      hintsAr: [
        `حلّل ${prod} إلى عاملين أوليين أصغر من 10.`,
        `ما قيمة بقية الخانات الـ ${nDigits - 2} حتى لا يتغير حاصل الضرب؟`,
        `اجمع ${pair.p} + ${pair.q} + (${nDigits - 2} × 1).`,
      ],
      hintsEn: [
        `Factor ${prod} into primes < 10.`,
        `All remaining ${nDigits - 2} digits must be 1.`,
        `Add ${pair.p} + ${pair.q} + ${nDigits - 2}.`,
      ],
    };
  },
  solve(p) {
    if (p.mode === "authentic") {
      const d = p.d as number;
      return String(Math.floor(999 / d) - Math.floor(99 / d));
    }
    return String((p.p as number) + (p.q as number) + ((p.nDigits as number) - 2));
  },
});

// Source: Kangaroo KSA 2021 Student Q2
const KSA_L6_T3_14 = makeKangarooTemplate({
  templateId: "KSA-L6-T3-14",
  axis: "NUM",
  points: 3,
  build(rng) {
    const mode = rng.bool() ? "authentic" : "parallel";
    const m = rng.pick([15, 20, 25, 30, 40]);
    if (mode === "authentic") {
      const d = rng.pick([14, 21, 31, 42, 55, 70]);
      const ans = 2 * Math.floor(Math.sqrt(d)) + 1;
      const { options, correctOptionId } = buildFiveNumericOptions({
        rng,
        correct: ans,
        pedagogicalDistractors: [ans - 1, ans + 1, ans + 2, ans - 2, ans + 3],
        minAllowed: 3,
        maxAllowed: 30,
      });
      return {
        scenarioId: "authentic-symmetric-radical-interval",
        promptAr: `كم عدد الأعداد الصحيحة الموجودة في الفترة المفتوحة (${m} − √${d} , ${m} + √${d})؟`,
        promptEn: `How many integers lie in the open interval (${m} − √${d}, ${m} + √${d})?`,
        visual: {
          component: "MathCard",
          rendererVersion: "1.0.0",
          ariaLabelAr: `الفترة المفتوحة من ${m} ناقص جذر ${d} إلى ${m} زائد جذر ${d}`,
          preserveLtrCoordinates: true,
          data: {
            badgeAr: "حصر الجذور التربيعية",
            badgeEn: "Bounding Square Roots",
            lines: [`(${m} − √${d} , ${m} + √${d})`],
          },
        },
        options,
        correctOptionId,
        parameters: { mode, m, d },
        summaryAr: `بما أن ${Math.floor(Math.sqrt(d))} < √${d} < ${Math.floor(Math.sqrt(d)) + 1}، يوجد ${Math.floor(Math.sqrt(d))} أعداد صحيحة أصغر من ${m} ومثلها أكبر منه، إضافة إلى ${m}، فيكون المجموع ${ans}.`,
        summaryEn: `Since ${Math.floor(Math.sqrt(d))} < √${d} < ${Math.floor(Math.sqrt(d)) + 1}, there are 2·${Math.floor(Math.sqrt(d))} + 1 = ${ans} integers.`,
        stepsAr: [
          `الإزاحة بمقدار ${m} لا تغيّر عدد الأعداد الصحيحة، فالفترة تكافئ (−√${d} , √${d}).`,
          `نحصر √${d} بين مربعين كاملين: ${Math.floor(Math.sqrt(d))} < √${d} < ${Math.floor(Math.sqrt(d)) + 1}.`,
          `عدد الأعداد الصحيحة = 2 × ${Math.floor(Math.sqrt(d))} + 1 = ${ans}.`,
        ],
        stepsEn: [`Count = 2·⌊√${d}⌋ + 1 = ${ans}.`],
        hintsAr: [
          `احصر √${d} بين عددين صحيحين متتاليين.`,
          `لا تنسَ عدّ العدد ${m} نفسه في المنتصف.`,
          `العدد الكلي يساوي 2 × ⌊√${d}⌋ + 1.`,
        ],
        hintsEn: [
          `Bound √${d} between two consecutive integers.`,
          `Remember to include the midpoint ${m}.`,
          `Total = 2·⌊√${d}⌋ + 1.`,
        ],
      };
    }

    // Parallel: asymmetric radical interval (m - √a, m + √b)
    const pair = rng.pick([
      { a: 14, b: 30 }, // 3 + 5 + 1 = 9
      { a: 21, b: 40 }, // 4 + 6 + 1 = 11
      { a: 10, b: 55 }, // 3 + 7 + 1 = 11
      { a: 29, b: 68 }, // 5 + 8 + 1 = 14
      { a: 18, b: 52 }, // 4 + 7 + 1 = 12
    ]);
    const ans = Math.floor(Math.sqrt(pair.a)) + Math.floor(Math.sqrt(pair.b)) + 1;
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [ans - 1, ans + 1, ans + 2, ans - 2, ans + 3],
      minAllowed: 4,
      maxAllowed: 30,
    });
    return {
      scenarioId: "parallel-asymmetric-radical-interval",
      promptAr: `كم عدد الأعداد الصحيحة الموجودة في الفترة المفتوحة (${m} − √${pair.a} , ${m} + √${pair.b})؟`,
      promptEn: `How many integers lie in the open interval (${m} − √${pair.a}, ${m} + √${pair.b})?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `الفترة المفتوحة من ${m} ناقص جذر ${pair.a} إلى ${m} زائد جذر ${pair.b}`,
        preserveLtrCoordinates: true,
        data: {
          badgeAr: "الأعداد الصحيحة في فترة جذرية",
          badgeEn: "Integers in a Radical Interval",
          lines: [`(${m} − √${pair.a} , ${m} + √${pair.b})`],
        },
      },
      options,
      correctOptionId,
      parameters: { mode, m, a: pair.a, b: pair.b },
      summaryAr: `عدد الأعداد الصحيحة = ⌊√${pair.a}⌋ + ⌊√${pair.b}⌋ + 1 = ${Math.floor(Math.sqrt(pair.a))} + ${Math.floor(Math.sqrt(pair.b))} + 1 = ${ans}.`,
      summaryEn: `⌊√${pair.a}⌋ + ⌊√${pair.b}⌋ + 1 = ${ans}.`,
      stepsAr: [
        `الأعداد الصحيحة الأصغر من ${m} عددها ⌊√${pair.a}⌋ = ${Math.floor(Math.sqrt(pair.a))}.`,
        `الأعداد الصحيحة الأكبر من ${m} عددها ⌊√${pair.b}⌋ = ${Math.floor(Math.sqrt(pair.b))}.`,
        `بإضافة العدد ${m} يكون المجموع = ${ans}.`,
      ],
      stepsEn: [`${Math.floor(Math.sqrt(pair.a))} + ${Math.floor(Math.sqrt(pair.b))} + 1 = ${ans}.`],
      hintsAr: [
        `احصر √${pair.a} و √${pair.b} بين عددين صحيحين متتاليين.`,
        `عدّ الأعداد الصحيحة قبل ${m} وبعده ثم أضف ${m}.`,
        `استخدم ⌊√${pair.a}⌋ + ⌊√${pair.b}⌋ + 1.`,
      ],
      hintsEn: [
        `Find ⌊√${pair.a}⌋ and ⌊√${pair.b}⌋.`,
        `Count integers below and above ${m}, plus ${m} itself.`,
        `Sum = ⌊√${pair.a}⌋ + ⌊√${pair.b}⌋ + 1.`,
      ],
    };
  },
  solve(p) {
    if (p.mode === "authentic") {
      return String(2 * Math.floor(Math.sqrt(p.d as number)) + 1);
    }
    return String(Math.floor(Math.sqrt(p.a as number)) + Math.floor(Math.sqrt(p.b as number)) + 1);
  },
});

// Source: Kangaroo KSA 2020 Student Q6 & Q10
const KSA_L6_T3_15 = makeKangarooTemplate({
  templateId: "KSA-L6-T3-15",
  axis: "NUM",
  points: 3,
  build(rng) {
    const mode = rng.bool() ? "authentic" : "parallel";
    if (mode === "authentic") {
      // 2020 Q6: ((aN)^2 + (bN)^2 + (cN)^2) / (dN)
      const base = rng.pick([1010, 1001, 505, 202, 404]);
      const cfg = rng.pick([
        { a: 1, b: 2, c: 3, d: 2 }, // 14/2 = 7
        { a: 1, b: 3, c: 4, d: 2 }, // 26/2 = 13
        { a: 1, b: 2, c: 5, d: 2 }, // 30/2 = 15
        { a: 3, b: 4, c: 5, d: 5 }, // 50/5 = 10
        { a: 1, b: 2, c: 3, d: 7 }, // 14/7 = 2
      ]);
      const factor = (cfg.a * cfg.a + cfg.b * cfg.b + cfg.c * cfg.c) / cfg.d;
      const ans = factor * base;
      const { options, correctOptionId } = buildFiveNumericOptions({
        rng,
        correct: ans,
        pedagogicalDistractors: [
          (factor - 1) * base,
          (factor + 1) * base,
          (factor - 2) * base,
          (cfg.a + cfg.b + cfg.c) * base,
          ans + base * 2,
        ],
        minAllowed: base,
        maxAllowed: 25 * base,
      });
      return {
        scenarioId: "authentic-scaled-squares-ratio",
        promptAr: `ما قيمة المقدار (${cfg.a * base}² + ${cfg.b * base}² + ${cfg.c * base}²) ÷ ${cfg.d * base}؟`,
        promptEn: `What is the value of (${cfg.a * base}² + ${cfg.b * base}² + ${cfg.c * base}²) / ${cfg.d * base}?`,
        visual: {
          component: "MathCard",
          rendererVersion: "1.0.0",
          ariaLabelAr: `كسر مجموع مربعات مضاعفات ${base}`,
          preserveLtrCoordinates: true,
          data: {
            badgeAr: "إخراج العامل المشترك",
            badgeEn: "Common Factor Simplification",
            lines: [`(${cfg.a * base}² + ${cfg.b * base}² + ${cfg.c * base}²) / ${cfg.d * base} = ?`],
          },
        },
        options,
        correctOptionId,
        parameters: { mode, base, a: cfg.a, b: cfg.b, c: cfg.c, d: cfg.d },
        summaryAr: `بإخراج ${base}² عاملاً مشتركاً في البسط نجد (${cfg.a}² + ${cfg.b}² + ${cfg.c}²) ÷ ${cfg.d} × ${base} = ${factor} × ${base} = ${ans}.`,
        summaryEn: `Factoring ${base}² gives (${cfg.a * cfg.a + cfg.b * cfg.b + cfg.c * cfg.c}/${cfg.d}) × ${base} = ${ans}.`,
        stepsAr: [
          `نضع k = ${base}، فيصبح البسط (${cfg.a}² + ${cfg.b}² + ${cfg.c}²)k² = ${cfg.a * cfg.a + cfg.b * cfg.b + cfg.c * cfg.c}k².`,
          `نقسم على ${cfg.d}k فنحصل على ${factor}k = ${factor} × ${base} = ${ans}.`,
        ],
        stepsEn: [`(${cfg.a * cfg.a + cfg.b * cfg.b + cfg.c * cfg.c} / ${cfg.d}) × ${base} = ${ans}.`],
        hintsAr: [
          `لاحظ أن جميع الأعداد مضاعفات للعدد ${base}.`,
          `أخرج ${base}² عاملاً مشتركاً من البسط.`,
          `اختصر ${base} من البسط والمقام ثم احسب الناتج.`,
        ],
        hintsEn: [
          `All numbers are multiples of ${base}.`,
          `Factor ${base}² out of the numerator.`,
          `Cancel ${base} and simplify.`,
        ],
      };
    }

    // Parallel (2020 Q10): Which algebraic expression is NEVER divisible by m for any integer n?
    type ExprSpec = { label: string; kind: "lin" | "sq" | "prod" | "cube"; a: number; b: number };
    const cfg = rng.pick<{ m: number; good: ExprSpec; bads: ExprSpec[] }>([
      {
        m: 3,
        good: { label: "6n − 1", kind: "lin", a: 6, b: -1 },
        bads: [
          { label: "5n + 1", kind: "lin", a: 5, b: 1 },
          { label: "n²", kind: "sq", a: 1, b: 0 },
          { label: "n(n + 1)", kind: "prod", a: 1, b: 1 },
          { label: "n³ − 2", kind: "cube", a: 1, b: -2 },
        ],
      },
      {
        m: 4,
        good: { label: "8n + 3", kind: "lin", a: 8, b: 3 },
        bads: [
          { label: "3n + 1", kind: "lin", a: 3, b: 1 },
          { label: "n²", kind: "sq", a: 1, b: 0 },
          { label: "n(n + 3)", kind: "prod", a: 1, b: 3 },
          { label: "n² + 3", kind: "sq", a: 1, b: 3 },
        ],
      },
      {
        m: 5,
        good: { label: "10n + 2", kind: "lin", a: 10, b: 2 },
        bads: [
          { label: "4n + 1", kind: "lin", a: 4, b: 1 },
          { label: "n²", kind: "sq", a: 1, b: 0 },
          { label: "n(n + 2)", kind: "prod", a: 1, b: 2 },
          { label: "n³ − 3", kind: "cube", a: 1, b: -3 },
        ],
      },
      {
        m: 6,
        good: { label: "12n − 1", kind: "lin", a: 12, b: -1 },
        bads: [
          { label: "5n + 1", kind: "lin", a: 5, b: 1 },
          { label: "n²", kind: "sq", a: 1, b: 0 },
          { label: "n(n + 1)", kind: "prod", a: 1, b: 1 },
          { label: "n³ − 2", kind: "cube", a: 1, b: -2 },
        ],
      },
      {
        m: 3,
        good: { label: "9n + 2", kind: "lin", a: 9, b: 2 },
        bads: [
          { label: "4n + 2", kind: "lin", a: 4, b: 2 },
          { label: "n²", kind: "sq", a: 1, b: 0 },
          { label: "n(n + 2)", kind: "prod", a: 1, b: 2 },
          { label: "n³ + 1", kind: "cube", a: 1, b: 1 },
        ],
      },
    ]);
    const allExprs = [cfg.good, ...cfg.bads];
    const { options, correctOptionId } = buildFiveChoiceOptions({
      rng,
      correct: { canonicalValue: cfg.good.label, labelAr: cfg.good.label, labelEn: cfg.good.label },
      distractors: cfg.bads.map((b) => ({ canonicalValue: b.label, labelAr: b.label, labelEn: b.label })),
    });
    return {
      scenarioId: "parallel-never-divisible-by-m",
      promptAr: `أيّ من الأعداد التالية لا يقبل القسمة على ${cfg.m} لأيّ قيمة صحيحة للعدد n؟`,
      promptEn: `Which of the following numbers is not divisible by ${cfg.m} for any integer n?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `تحديد العبارة التي لا تقبل القسمة على ${cfg.m} أبداً`,
        preserveLtrCoordinates: true,
        data: {
          badgeAr: "قابلية القسمة والباقي",
          badgeEn: "Divisibility & Modular Arithmetic",
          lines: [`≢ 0 (mod ${cfg.m})  ∀ n ∈ ℤ`],
        },
      },
      options,
      correctOptionId,
      parameters: { mode, m: cfg.m, exprs: allExprs },
      summaryAr: `العبارة ${cfg.good.label} تعطي دائماً باقياً غير صفري عند القسمة على ${cfg.m} لكل n صحيح، بينما بقية العبارات تقبل القسمة على ${cfg.m} لبعض قيم n.`,
      summaryEn: `${cfg.good.label} is never divisible by ${cfg.m} for any integer n.`,
      stepsAr: [
        `الحد الأول في ${cfg.good.label} مضاعف دائم للعدد ${cfg.m}، بينما الحد الثابت لا يقبل القسمة على ${cfg.m}.`,
        `أما بقية الخيارات فيمكن إيجاد قيمة صحيحة لـ n تجعل كلّاً منها مضاعفاً للعدد ${cfg.m}.`,
      ],
      stepsEn: [`The linear term in ${cfg.good.label} is always a multiple of ${cfg.m}, leaving a non-zero remainder.`],
      hintsAr: [
        `ابحث عن عبارة فيها معامل n مضاعف للعدد ${cfg.m}.`,
        `إذا كان معامل n مضاعفاً لـ ${cfg.m}، فما باقي قسمة العبارة على ${cfg.m}؟`,
        `تحقّق أن بقية الخيارات تقبل القسمة على ${cfg.m} عند تعويض قيم صغيرة لـ n.`,
      ],
      hintsEn: [
        `Look for an expression whose coefficient of n is a multiple of ${cfg.m}.`,
        `Its remainder mod ${cfg.m} is constant and non-zero.`,
        `Verify the other four can hit 0 mod ${cfg.m}.`,
      ],
    };
  },
  solve(p) {
    if (p.mode === "authentic") {
      const a = p.a as number;
      const b = p.b as number;
      const c = p.c as number;
      const d = p.d as number;
      return String(((a * a + b * b + c * c) / d) * (p.base as number));
    }
    const m = p.m as number;
    const exprs = p.exprs as { label: string; kind: "lin" | "sq" | "prod" | "cube"; a: number; b: number }[];
    const found = exprs.find((e) => {
      for (let n = 0; n < m; n++) {
        const val =
          e.kind === "lin"
            ? e.a * n + e.b
            : e.kind === "sq"
            ? n * n + e.b
            : e.kind === "prod"
            ? n * (n + e.b)
            : n * n * n + e.b;
        if (((val % m) + m) % m === 0) return false;
      }
      return true;
    });
    if (!found) throw new Error("No never-divisible expression found in KSA-L6-T3-15");
    return found.label;
  },
});

export const KSA_L6_TIER3: TemplateGeneratorModule[] = [
  KSA_L6_T3_01,
  KSA_L6_T3_02,
  KSA_L6_T3_03,
  KSA_L6_T3_04,
  KSA_L6_T3_05,
  KSA_L6_T3_06,
  KSA_L6_T3_07,
  KSA_L6_T3_08,
  KSA_L6_T3_09,
  KSA_L6_T3_10,
  KSA_L6_T3_11,
  KSA_L6_T3_12,
  KSA_L6_T3_13,
  KSA_L6_T3_14,
  KSA_L6_T3_15,
];
