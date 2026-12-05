/**
 * SUPER MIND CHALLENGE — Level 5 (Junior — Grades 9 & 10 / الثالث المتوسط والرابع الإعدادي)
 * Official Kangaroo KSA Bank (2020–2025) — Tier 3 (15 Distinct Easy 3-Point Templates)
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

function countDivisors(n: number): number {
  let c = 0;
  for (let i = 1; i * i <= n; i++) {
    if (n % i === 0) {
      c += i * i === n ? 1 : 2;
    }
  }
  return c;
}

function solvePalindromeDigitSum(divisor: number, mode: string): number {
  if (mode === "official") {
    for (let a = 9; a >= 1; a--) {
      for (let b = 9; b >= 0; b--) {
        const val = 100 * a + 10 * b + a;
        if (val % divisor === 0) return 2 * a + b;
      }
    }
  } else {
    for (let a = 1; a <= 9; a++) {
      for (let b = 0; b <= 9; b++) {
        const val = 100 * a + 10 * b + a;
        if (val % divisor === 0) return 2 * a + b;
      }
    }
  }
  return 0;
}

// Source: Kangaroo KSA 2024 Junior Q8
const KSA_L5_T3_01 = makeKangarooTemplate({
  templateId: "KSA-L5-T3-01",
  axis: "NUM",
  points: 3,
  build(rng) {
    const mode = rng.bool() ? "official" : "parallel";
    const divisor = rng.pick([6, 7, 8, 9, 12, 14, 15, 18]);
    const ans = solvePalindromeDigitSum(divisor, mode);
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [ans - 3, ans - 2, ans + 2, ans + 3, ans + 4, 24, 18],
      minAllowed: 2,
      maxAllowed: 27,
    });

    const isOfficial = mode === "official";
    return {
      scenarioId: mode,
      promptAr: isOfficial
        ? `العدد المتناظر المكوّن من ثلاثة أرقام هو عدد على الشكل «aba» حيث يمكن أن يكون الرقمان a و b متساويين أو مختلفين. ما مجموع أرقام أكبر عدد متناظر مكوّن من ثلاثة أرقام وفي الوقت نفسه من مضاعفات ${divisor}؟`
        : `العدد المتناظر المكوّن من ثلاثة أرقام هو عدد على الشكل «aba» حيث a ≥ 1. ما مجموع أرقام أصغر عدد متناظر مكوّن من ثلاثة أرقام وفي الوقت نفسه من مضاعفات ${divisor}؟`,
      promptEn: isOfficial
        ? `A three-digit palindrome has the form "aba" where digits a and b may be equal or different. What is the sum of the digits of the largest three-digit palindrome that is a multiple of ${divisor}?`
        : `A three-digit palindrome has the form "aba" (a ≥ 1). What is the sum of the digits of the smallest three-digit palindrome that is a multiple of ${divisor}?`,
      visual: {
        component: "NumberTiles",
        rendererVersion: "1.0.0",
        ariaLabelAr: `عدد متناظر من ثلاثة أرقام من مضاعفات ${divisor}`,
        preserveLtrCoordinates: true,
        data: {
          captionAr: isOfficial
            ? `أكبر عدد متناظر من مضاعفات ${divisor}`
            : `أصغر عدد متناظر من مضاعفات ${divisor}`,
          captionEn: isOfficial
            ? `Largest palindrome divisible by ${divisor}`
            : `Smallest palindrome divisible by ${divisor}`,
          tiles: [
            { text: "a", tone: "purple" },
            { text: "b", tone: "amber" },
            { text: "a", tone: "purple" },
            { text: `÷ ${divisor}`, tone: "emerald" },
          ],
        },
      },
      options,
      correctOptionId,
      parameters: { mode, divisor },
      summaryAr: `بفحص الأعداد المتناظرة الثلاثية التي تقبل القسمة على ${divisor} نجد أن مجموع أرقام العدد المطلوب يساوي ${ans}.`,
      summaryEn: `Checking three-digit palindromes divisible by ${divisor}, the required digit sum is ${ans}.`,
      stepsAr: [
        `العدد المتناظر الثلاثي يكتب بالصورة 101a + 10b حيث 1 ≤ a ≤ 9 و 0 ≤ b ≤ 9.`,
        isOfficial
          ? `نبحث تنازلياً من a = 9 عن أول عدد يقبل القسمة على ${divisor}.`
          : `نبحث تصاعدياً من a = 1 عن أول عدد يقبل القسمة على ${divisor}.`,
        `يكون مجموع أرقام هذا العدد 2a + b = ${ans}.`,
      ],
      stepsEn: [
        `A three-digit palindrome equals 101a + 10b.`,
        `Finding the ${isOfficial ? "largest" : "smallest"} multiple of ${divisor} gives digit sum ${ans}.`,
      ],
      hintsAr: [
        `تذكّر أن العدد المتناظر يبدأ وينتهي بالرقم نفسه a.`,
        `طبّق شروط قابلية القسمة على عوامل العدد ${divisor}.`,
        `بعد إيجاد العدد aba، اجمع أرقامه الثلاثة 2a + b.`,
      ],
      hintsEn: [
        `The first and last digits must be equal.`,
        `Apply divisibility rules for the factors of ${divisor}.`,
        `Add the three digits 2a + b.`,
      ],
    };
  },
  solve: (p) => String(solvePalindromeDigitSum(p.divisor as number, p.mode as string)),
});

function solvePrimeRectArea(semiPerimeter: number, mode: string): number {
  let best = mode === "official" ? 0 : Number.MAX_SAFE_INTEGER;
  for (let w = 2; w <= Math.floor(semiPerimeter / 2); w++) {
    const l = semiPerimeter - w;
    if (isPrime(w) && isPrime(l)) {
      const area = w * l;
      if (mode === "official") {
        if (area > best) best = area;
      } else {
        if (area < best) best = area;
      }
    }
  }
  return best;
}

// Source: Kangaroo KSA 2024 Junior Q10
const KSA_L5_T3_02 = makeKangarooTemplate({
  templateId: "KSA-L5-T3-02",
  axis: "MEA",
  points: 3,
  build(rng) {
    const mode = rng.bool() ? "official" : "parallel";
    const semi = rng.pick([16, 18, 20, 24, 28, 30, 32]);
    const perimeter = 2 * semi;
    const ans = solvePrimeRectArea(semi, mode);
    const alt = solvePrimeRectArea(semi, mode === "official" ? "parallel" : "official");
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [alt, semi * semi / 4 - 1, ans - 4, ans + 4, ans + 6, ans - 6],
      minAllowed: 15,
      maxAllowed: 300,
    });

    const isOfficial = mode === "official";
    return {
      scenarioId: mode,
      promptAr: isOfficial
        ? `يحيط آدم حقلاً مستطيلاً بسياج يبلغ طوله ${perimeter} متراً. إذا كانت أطوال أضلاع الحقل كلها أعداداً أولية، فما أكبر مساحة ممكنة للحقل بالمتر المربع؟`
        : `يحيط آدم حقلاً مستطيلاً بسياج يبلغ طوله ${perimeter} متراً. إذا كانت أطوال أضلاع الحقل كلها أعداداً أولية، فما أصغر مساحة ممكنة للحقل بالمتر المربع؟`,
      promptEn: isOfficial
        ? `Adam encloses a rectangular field with ${perimeter} m of fence. The side lengths are all prime numbers. What is the maximum possible area of the field in square meters?`
        : `Adam encloses a rectangular field with ${perimeter} m of fence. The side lengths are all prime numbers. What is the minimum possible area of the field in square meters?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `مستطيل محيطه ${perimeter} متراً وأضلاعه أعداد أولية`,
        preserveLtrCoordinates: true,
        data: {
          badgeAr: "سياج بأبعاد أولية",
          badgeEn: "Prime-Sided Field",
          lines: [
            `2(l + w) = ${perimeter} m`,
            `l + w = ${semi}`,
            isOfficial ? `max(l × w) = ?` : `min(l × w) = ?`,
          ],
        },
      },
      options,
      correctOptionId,
      parameters: { mode, semi },
      summaryAr: `نصف المحيط يساوي ${semi}، ومن الأزواج الأولية التي مجموعها ${semi} تكون المساحة ${isOfficial ? "الكبرى" : "الصغرى"} تساوي ${ans} م².`,
      summaryEn: `The semi-perimeter is ${semi}; among prime pairs summing to ${semi}, the ${isOfficial ? "maximum" : "minimum"} area is ${ans} m².`,
      stepsAr: [
        `محيط المستطيل 2(l + w) = ${perimeter}، إذن l + w = ${semi}.`,
        `نسرد أزواج الأعداد الأولية (w, l) التي مجموعها ${semi}.`,
        `تكون المساحة ${isOfficial ? "الأكبر عند أقرب عددين أوليين للنصف" : "الأصغر عند أبعد عددين أوليين"} وتساوي ${ans}.`,
      ],
      stepsEn: [
        `l + w = ${perimeter} / 2 = ${semi}.`,
        `List prime pairs (w, l) adding to ${semi}; the ${isOfficial ? "largest" : "smallest"} product is ${ans}.`,
      ],
      hintsAr: [
        `اقسم المحيط ${perimeter} على 2 لتحصل على مجموع الطول والعرض.`,
        `اكتب كل أزواج الأعداد الأولية التي مجموعها ${semi}.`,
        `كلما اقترب البعدان من بعضهما كبرت المساحة، وكلما تباعدا صغرت.`,
      ],
      hintsEn: [
        `Divide perimeter ${perimeter} by 2 to get l + w = ${semi}.`,
        `Find all prime pairs summing to ${semi}.`,
        `Closer factors maximize area; farther factors minimize area.`,
      ],
    };
  },
  solve: (p) => String(solvePrimeRectArea(p.semi as number, p.mode as string)),
});

function solveHoppingTouches(squares: number, mode: string): number {
  let count = 0;
  for (let i = 0; i < squares; i++) {
    const step = i % 4; // 0: L, 1: B, 2: R, 3: B
    if (mode === "official") {
      if (step === 0 || step === 1 || step === 3) count++;
    } else {
      if (step === 1 || step === 2 || step === 3) count++;
    }
  }
  return count;
}

// Source: Kangaroo KSA 2024 Junior Q4
const KSA_L5_T3_03 = makeKangarooTemplate({
  templateId: "KSA-L5-T3-03",
  axis: "TIM",
  points: 3,
  build(rng) {
    const mode = rng.bool() ? "official" : "parallel";
    const squares =
      mode === "official"
        ? rng.pick([36, 40, 44, 48, 52, 56, 60])
        : rng.pick([33, 37, 41, 45, 49, 53, 57]);
    const ans = solveHoppingTouches(squares, mode);
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [
        Math.floor(squares / 2),
        Math.floor(squares / 4),
        ans + 1,
        ans - 1,
        ans + 2,
        squares,
      ],
      minAllowed: 5,
      maxAllowed: 65,
    });

    const isOfficial = mode === "official";
    return {
      scenarioId: mode,
      promptAr: isOfficial
        ? `في لعبة القفز يبدّل اللاعب بين المربعات بالنمط: القدم اليسرى — كلتا القدمين — القدم اليمنى — كلتا القدمين — وهكذا. قفزت مايا إلى ${squares} مربعاً بالضبط وبدأت بقدمها اليسرى. كم مرةً لمست قدمها اليسرى الأرض؟`
        : `في لعبة القفز يبدّل اللاعب بين المربعات بالنمط: القدم اليسرى — كلتا القدمين — القدم اليمنى — كلتا القدمين — وهكذا. قفزت مايا إلى ${squares} مربعاً بالضبط وبدأت بقدمها اليسرى. كم مرةً لمست قدمها اليمنى الأرض؟`,
      promptEn: isOfficial
        ? `In a hopping game, a player repeats: left foot, both feet, right foot, both feet, and so on. Maya hopped into ${squares} squares starting with her left foot. How many times did her left foot touch the ground?`
        : `In a hopping game, a player repeats: left foot, both feet, right foot, both feet, and so on. Maya hopped into ${squares} squares starting with her left foot. How many times did her right foot touch the ground?`,
      visual: {
        component: "CoinTrack",
        rendererVersion: "1.0.0",
        ariaLabelAr: `نمط القفز الدوري كل 4 مربعات لعدد ${squares} مربعاً`,
        preserveLtrCoordinates: true,
        data: {
          maxNum: 8,
          markers: [
            { pos: 1, label: "L" },
            { pos: 2, label: "L+R" },
            { pos: 3, label: "R" },
            { pos: 4, label: "L+R" },
            { pos: 5, label: "L" },
            { pos: 6, label: "L+R" },
          ],
          ruleLineAr: `دورة من 4 مربعات • الإجمالي ${squares} مربعاً`,
          ruleLineEn: `4-step cycle • Total ${squares} squares`,
        },
      },
      options,
      correctOptionId,
      parameters: { mode, squares },
      summaryAr: `في كل دورة من 4 مربعات تلمس القدم ${isOfficial ? "اليسرى" : "اليمنى"} الأرض 3 مرات، وبحساب الدورات الكاملة والباقي نحصل على ${ans} مرةً.`,
      summaryEn: `In each 4-square cycle the ${isOfficial ? "left" : "right"} foot touches 3 times, giving ${ans} touches in total.`,
      stepsAr: [
        `الدورة تتكرر كل 4 مربعات: (يسرى، كلتاهما، يمنى، كلتاهما).`,
        `عدد الدورات الكاملة = ${Math.floor(squares / 4)} والباقي = ${squares % 4}.`,
        `إجمالي اللمسات للقدم ${isOfficial ? "اليسرى" : "اليمنى"} = ${ans}.`,
      ],
      stepsEn: [
        `Each cycle of 4 squares contributes 3 touches for either foot.`,
        `With ${Math.floor(squares / 4)} full cycles and remainder ${squares % 4}, total = ${ans}.`,
      ],
      hintsAr: [
        `احسب عدد مرات لمس القدم المطلوبة في أول 4 مربعات فقط.`,
        `اقسم ${squares} على 4 لإيجاد عدد الدورات الكاملة والباقي.`,
        `اضرب عدد الدورات في 3 ثم أضف اللمسات الموجودة في المربعات المتبقية.`,
      ],
      hintsEn: [
        `Count touches in the first 4 squares.`,
        `Divide ${squares} by 4 to get full cycles and remainder.`,
        `Multiply cycles by 3 and check the leftover squares.`,
      ],
    };
  },
  solve: (p) => String(solveHoppingTouches(p.squares as number, p.mode as string)),
});

function solveFamilyAgeSum(
  members: number,
  totalNow: number,
  a: number,
  b: number,
  yearsAgo: number,
  mode: string
): number {
  if (mode === "official") {
    return totalNow - a - (members - 1) * yearsAgo;
  }
  return totalNow - a - b - (members - 2) * yearsAgo;
}

// Source: Kangaroo KSA 2023 Junior Q7
const KSA_L5_T3_04 = makeKangarooTemplate({
  templateId: "KSA-L5-T3-04",
  axis: "TIM",
  points: 3,
  build(rng) {
    const mode = rng.bool() ? "official" : "parallel";
    const cfg =
      mode === "official"
        ? rng.pick([
            { members: 5, totalNow: 80, a: 6, b: 8, yearsAgo: 7 },
            { members: 5, totalNow: 92, a: 5, b: 9, yearsAgo: 8 },
            { members: 6, totalNow: 110, a: 4, b: 10, yearsAgo: 6 },
            { members: 5, totalNow: 88, a: 3, b: 7, yearsAgo: 5 },
            { members: 6, totalNow: 124, a: 7, b: 11, yearsAgo: 9 },
            { members: 5, totalNow: 96, a: 4, b: 9, yearsAgo: 6 },
          ])
        : rng.pick([
            { members: 5, totalNow: 95, a: 4, b: 6, yearsAgo: 8 },
            { members: 6, totalNow: 120, a: 3, b: 5, yearsAgo: 7 },
            { members: 5, totalNow: 104, a: 5, b: 7, yearsAgo: 9 },
            { members: 6, totalNow: 130, a: 4, b: 6, yearsAgo: 8 },
            { members: 5, totalNow: 112, a: 6, b: 8, yearsAgo: 10 },
            { members: 6, totalNow: 140, a: 5, b: 7, yearsAgo: 9 },
          ]);

    const ans = solveFamilyAgeSum(cfg.members, cfg.totalNow, cfg.a, cfg.b, cfg.yearsAgo, mode);
    const naive = cfg.totalNow - cfg.members * cfg.yearsAgo;
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [naive, ans - 2, ans + 2, ans + cfg.a, ans - cfg.yearsAgo],
      minAllowed: 20,
      maxAllowed: 140,
    });

    const isOfficial = mode === "official";
    return {
      scenarioId: mode,
      promptAr: isOfficial
        ? `يبلغ مجموع أعمار أسرة مكوّنة من ${cfg.members} أفراد ${cfg.totalNow} عاماً، وأصغر اثنين فيهم يبلغان من العمر ${arCount(cfg.a, AR_NOUNS.year)} و${arCount(cfg.b, AR_NOUNS.year)}. ما مجموع أعمار الأسرة قبل ${arCount(cfg.yearsAgo, AR_NOUNS.year)}؟`
        : `يبلغ مجموع أعمار أسرة مكوّنة من ${cfg.members} أفراد ${cfg.totalNow} عاماً، وأصغر اثنين فيهم يبلغان من العمر ${arCount(cfg.a, AR_NOUNS.year)} و${arCount(cfg.b, AR_NOUNS.year)} بينما يزيد عمر كل من بقية الأفراد على ${arCount(cfg.yearsAgo, AR_NOUNS.year)}. ما مجموع أعمار الأسرة قبل ${arCount(cfg.yearsAgo, AR_NOUNS.year)}؟`,
      promptEn: isOfficial
        ? `The ages of a family of ${cfg.members} add up to ${cfg.totalNow}. The two youngest are ${cfg.a} and ${cfg.b} years old. What was the sum of the ages of the family ${cfg.yearsAgo} years ago?`
        : `The ages of a family of ${cfg.members} add up to ${cfg.totalNow}. The two youngest are ${cfg.a} and ${cfg.b} (and all others are older than ${cfg.yearsAgo}). What was the sum of the ages of the family ${cfg.yearsAgo} years ago?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `مجموع أعمار أسرة من ${cfg.members} أفراد قبل ${cfg.yearsAgo} سنوات`,
        preserveLtrCoordinates: true,
        data: {
          badgeAr: "مجموع أعمار الأسرة",
          badgeEn: "Family Ages Sum",
          lines: [
            `Members = ${cfg.members}  |  Sum now = ${cfg.totalNow}`,
            `Youngest two: ${cfg.a}, ${cfg.b}`,
            `${cfg.yearsAgo} years ago → Sum = ?`,
          ],
        },
      },
      options,
      correctOptionId,
      parameters: { mode, ...cfg },
      summaryAr: isOfficial
        ? `قبل ${arCount(cfg.yearsAgo, AR_NOUNS.year)} لم يكن الطفل ذو الـ ${cfg.a} سنوات قد وُلد، لذا نطرح عمره ثم نطرح ${cfg.yearsAgo} من كل من الأفراد الـ ${cfg.members - 1} الباقين: ${cfg.totalNow} − ${cfg.a} − ${cfg.members - 1}×${cfg.yearsAgo} = ${ans}.`
        : `قبل ${arCount(cfg.yearsAgo, AR_NOUNS.year)} لم يكن الأصغران (${cfg.a} و${cfg.b}) قد وُلدا، فيكون المجموع ${cfg.totalNow} − ${cfg.a} − ${cfg.b} − ${cfg.members - 2}×${cfg.yearsAgo} = ${ans}.`,
      summaryEn: isOfficial
        ? `${cfg.yearsAgo} years ago, the ${cfg.a}-year-old was not yet born: (${cfg.totalNow} − ${cfg.a}) − ${cfg.members - 1}×${cfg.yearsAgo} = ${ans}.`
        : `${cfg.yearsAgo} years ago, neither of the two youngest was born: (${cfg.totalNow} − ${cfg.a} − ${cfg.b}) − ${cfg.members - 2}×${cfg.yearsAgo} = ${ans}.`,
      stepsAr: isOfficial
        ? [
            `الأصغر عمره ${cfg.a} < ${cfg.yearsAgo}، فلم يكن مولوداً قبل ${cfg.yearsAgo} سنوات.`,
            `مجموع أعمار الباقين الآن = ${cfg.totalNow} − ${cfg.a} = ${cfg.totalNow - cfg.a}.`,
            `قبل ${cfg.yearsAgo} سنوات ينقص كل فرد من الـ ${cfg.members - 1} بمقدار ${cfg.yearsAgo}: ${cfg.totalNow - cfg.a} − ${(cfg.members - 1) * cfg.yearsAgo} = ${ans}.`,
          ]
        : [
            `كلا الأصغرين (${cfg.a} و${cfg.b}) أصغر من ${cfg.yearsAgo}، فلم يكونا مولودين آنذاك.`,
            `مجموع أعمار الأفراد الـ ${cfg.members - 2} الكبار الآن = ${cfg.totalNow - cfg.a - cfg.b}.`,
            `نطرح ${cfg.members - 2} × ${cfg.yearsAgo} فنحصل على ${ans}.`,
          ],
      stepsEn: [
        `Exclude members younger than ${cfg.yearsAgo}, then subtract ${cfg.yearsAgo} per remaining member → ${ans}.`,
      ],
      hintsAr: [
        `انتبه! هل كان جميع أفراد الأسرة مولودين قبل ${cfg.yearsAgo} سنوات؟`,
        `استبعد أعمار من تقل أعمارهم عن ${cfg.yearsAgo} من المجموع الحالي أولاً.`,
        `اطرح ${cfg.yearsAgo} من عمر كل فرد كان مولوداً في ذلك الوقت.`,
      ],
      hintsEn: [
        `Check if the youngest children were already born ${cfg.yearsAgo} years ago!`,
        `Remove the ages of unborn children from ${cfg.totalNow} first.`,
        `Subtract ${cfg.yearsAgo} for each remaining family member.`,
      ],
    };
  },
  solve: (p) =>
    String(
      solveFamilyAgeSum(
        p.members as number,
        p.totalNow as number,
        p.a as number,
        p.b as number,
        p.yearsAgo as number,
        p.mode as string
      )
    ),
});

// Source: Kangaroo KSA 2023 Junior Q8
const KSA_L5_T3_05 = makeKangarooTemplate({
  templateId: "KSA-L5-T3-05",
  axis: "PTH",
  points: 3,
  build(rng) {
    const mode = rng.bool() ? "official" : "parallel";
    const h = rng.pick([4, 5, 6, 7, 8]);
    const step = h + 1;

    if (mode === "official") {
      const k = rng.int(12, 22);
      const ans = step * k + 1;
      const offset = rng.int(0, 4);
      const start = ans - offset;
      const distractors: number[] = [];
      for (let v = start; v < start + 5; v++) {
        if (v !== ans) distractors.push(v);
      }
      const { options, correctOptionId } = buildFiveNumericOptions({
        rng,
        correct: ans,
        pedagogicalDistractors: distractors,
        minAllowed: 10,
        maxAllowed: 250,
      });
      return {
        scenarioId: mode,
        promptAr: `يتكوّن سياج خشبي من سلسلة من الألواح الرأسية، كل لوح منها متصل باللوح التالي بـ ${h} ألواح أفقية. اللوح الأول واللوح الأخير في السياج رأسيان. أيٌّ مما يلي يمكن أن يكون إجمالي عدد الألواح في السياج؟`,
        promptEn: `A wooden fence consists of vertical planks, each joined to the next by ${h} horizontal planks. Both the first and last planks are vertical. Which of the following could be the total number of planks?`,
        visual: {
          component: "FunctionTable",
          rendererVersion: "1.0.0",
          ariaLabelAr: `جدول عدد الألواح في السياج الخشبي بوجود ${h} ألواح أفقية بين كل لوحين رأسيين`,
          preserveLtrCoordinates: true,
          data: {
            captionAr: `لكل مقطع جديد: لوح رأسي + ${h} أفقية`,
            captionEn: `Each section adds 1 vertical + ${h} horizontal`,
            headers: ["المقاطع (x)", "الألواح الكلية"],
            rows: [
              ["1", String(step + 1)],
              ["2", String(2 * step + 1)],
              ["3", String(3 * step + 1)],
              ["x", `${step}x + 1`],
            ],
          },
        },
        options,
        correctOptionId,
        parameters: { mode, h, k },
        summaryAr: `العدد الكلي للألواح دائماً على الصورة ${step}x + 1، والعدد الوحيد بين الخيارات الذي يترك باقياً 1 عند القسمة على ${step} هو ${ans}.`,
        summaryEn: `Total planks = ${step}x + 1; the unique choice ≡ 1 (mod ${step}) is ${ans}.`,
        stepsAr: [
          `نبدأ بلوح رأسي واحد، ثم كل مقطع يضيف ${h} ألواح أفقية ولوحاً رأسياً واحداً (أي ${step} ألواح).`,
          `إذن العدد الكلي يساوي ${step}x + 1.`,
          `العدد ${ans} = ${step} × ${k} + 1 هو الوحيد الذي يحقق الصيغة.`,
        ],
        stepsEn: [
          `Total planks = 1 + ${step}x.`,
          `Only ${ans} = ${step}×${k} + 1 has remainder 1 mod ${step}.`,
        ],
        hintsAr: [
          `احسب عدد الألواح لمقطع واحد ثم لمقطعين.`,
          `ستلاحظ أن العدد الكلي يزيد بمقدار ${step} في كل مقطع.`,
          `اطرح 1 من كل خيار وابحث عن العدد الذي يقبل القسمة على ${step}.`,
        ],
        hintsEn: [
          `Count planks for 1 and 2 sections.`,
          `Each new section adds ${step} planks.`,
          `Subtract 1 from each option and check divisibility by ${step}.`,
        ],
      };
    }

    const k = rng.int(10, 22);
    const total = step * k + 1;
    const ans = k + 1; // vertical planks
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [k, k - 1, k + 2, h * k, Math.floor(total / h)],
      minAllowed: 5,
      maxAllowed: 120,
    });
    return {
      scenarioId: mode,
      promptAr: `يتكوّن سياج خشبي من سلسلة من الألواح الرأسية، كل لوح منها متصل باللوح التالي بـ ${h} ألواح أفقية، ويبدأ السياج وينتهي بلوح رأسي. إذا كان إجمالي عدد الألواح في السياج ${total} لوحاً، فكم عدد الألواح الرأسية في السياج؟`,
      promptEn: `A wooden fence has vertical planks joined by ${h} horizontal planks between each adjacent pair, starting and ending with a vertical plank. If the total number of planks is ${total}, how many vertical planks are there?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `سياج خشبي إجمالي ألواحه ${total}`,
        preserveLtrCoordinates: true,
        data: {
          badgeAr: "الألواح الرأسية في السياج",
          badgeEn: "Vertical Planks",
          lines: [`Total = ${total}`, `Horizontal per gap = ${h}`, `Vertical planks = ?`],
        },
      },
      options,
      correctOptionId,
      parameters: { mode, h, total },
      summaryAr: `عدد المقاطع = (${total} − 1) ÷ ${step} = ${k}، وبما أن السياج يبدأ وينتهي بلوح رأسي فعدد الألواح الرأسية = ${k} + 1 = ${ans}.`,
      summaryEn: `Number of gaps = (${total} − 1)/${step} = ${k}, so vertical planks = ${k} + 1 = ${ans}.`,
      stepsAr: [
        `نطرح لوح البداية الرأسي: ${total} − 1 = ${total - 1}.`,
        `عدد المقاطع = ${total - 1} ÷ ${step} = ${k}.`,
        `عدد الألواح الرأسية = عدد المقاطع + 1 = ${ans}.`,
      ],
      stepsEn: [`Gaps = (${total} − 1)/${step} = ${k}; vertical planks = ${k} + 1 = ${ans}.`],
      hintsAr: [
        `كل مقطع يحوي ${h} ألواح أفقية ولوحاً رأسياً واحداً.`,
        `لا تنسَ لوح البداية الرأسي الذي يسبق المقطع الأول.`,
        `اقسم (${total} − 1) على ${step} ثم أضف 1.`,
      ],
      hintsEn: [
        `Each gap pairs ${h} horizontal planks with 1 vertical plank.`,
        `Remember the extra starting vertical plank.`,
        `Compute (${total} − 1)/${step} + 1.`,
      ],
    };
  },
  solve: (p) => {
    const h = p.h as number;
    if (p.mode === "official") {
      return String((h + 1) * (p.k as number) + 1);
    }
    return String(((p.total as number) - 1) / (h + 1) + 1);
  },
});

function solveChessExtraGames(games: number, pct: number, targetPct: number): number {
  const wins = Math.round((games * pct) / 100);
  const losses = games - wins;
  // (wins + k) / (games + k) = targetPct / 100
  // 100*wins + 100*k = targetPct*games + targetPct*k
  // k = (targetPct*games - 100*wins) / (100 - targetPct)
  return Math.round((targetPct * games - 100 * wins) / (100 - targetPct) + 0 * losses);
}

// Source: Kangaroo KSA 2023 Junior Q10
const KSA_L5_T3_06 = makeKangarooTemplate({
  templateId: "KSA-L5-T3-06",
  axis: "NUM",
  points: 3,
  build(rng) {
    const mode = rng.bool() ? "official" : "parallel";
    const cfg =
      mode === "official"
        ? rng.pick([
            { games: 200, pct: 49, targetPct: 50 },
            { games: 100, pct: 46, targetPct: 50 },
            { games: 150, pct: 48, targetPct: 50 },
            { games: 250, pct: 48, targetPct: 50 },
            { games: 200, pct: 47, targetPct: 50 },
            { games: 300, pct: 49, targetPct: 50 },
          ])
        : rng.pick([
            { games: 100, pct: 50, targetPct: 60 },
            { games: 80, pct: 50, targetPct: 60 },
            { games: 120, pct: 50, targetPct: 60 },
            { games: 100, pct: 52, targetPct: 60 },
            { games: 150, pct: 52, targetPct: 60 },
            { games: 200, pct: 55, targetPct: 60 },
          ]);

    const ans = solveChessExtraGames(cfg.games, cfg.pct, cfg.targetPct);
    const wins = Math.round((cfg.games * cfg.pct) / 100);
    const losses = cfg.games - wins;
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [
        Math.max(1, ans - 2),
        ans - 1,
        ans + 1,
        ans + 2,
        Math.round(ans / 2),
        ans + 5,
      ],
      minAllowed: 1,
      maxAllowed: 80,
    });

    return {
      scenarioId: mode,
      promptAr: `بعد أن لعبت ${cfg.games} مباراةً في الشطرنج، كان معدل الفوز هو ${cfg.pct}% بالضبط. ما أقل عدد من المباريات الإضافية التي أحتاج إلى لعبها ليرتفع معدل الفوز ويصبح ${cfg.targetPct}% بالضبط؟`,
      promptEn: `After playing ${cfg.games} games of chess, my winning rate is exactly ${cfg.pct}%. What is the smallest number of extra games I need to play to raise my winning rate to exactly ${cfg.targetPct}%?`,
      visual: {
        component: "FunctionTable",
        rendererVersion: "1.0.0",
        ariaLabelAr: `جدول مباريات الشطرنج الحالية ومعدل الفوز المستهدف`,
        preserveLtrCoordinates: true,
        data: {
          captionAr: `رفع نسبة الفوز من ${cfg.pct}% إلى ${cfg.targetPct}%`,
          captionEn: `Raise win rate from ${cfg.pct}% to ${cfg.targetPct}%`,
          headers: ["الحالة", "المباريات", "نسبة الفوز"],
          rows: [
            ["الآن", String(cfg.games), `${cfg.pct}%`],
            ["الهدف", `${cfg.games} + k`, `${cfg.targetPct}%`],
          ],
        },
      },
      options,
      correctOptionId,
      parameters: { mode, ...cfg },
      summaryAr: `عدد مرات الفوز الحالية ${wins} وغير الفوز ${losses}. للوصول إلى ${cfg.targetPct}% بأقل مباريات إضافية نفوز بها جميعاً، نحتاج k = ${ans} مباراةً.`,
      summaryEn: `Current wins = ${wins}, non-wins = ${losses}. Winning the next k = ${ans} games raises the rate to ${cfg.targetPct}%.`,
      stepsAr: [
        `عدد مرات الفوز الحالية = ${cfg.pct}% × ${cfg.games} = ${wins}، وعدد غير الفوز = ${losses}.`,
        `لتحقيق أقل عدد إضافي k نفترض الفوز بجميع المباريات الإضافية: (${wins} + k) / (${cfg.games} + k) = ${cfg.targetPct} / 100.`,
        `بحل المعادلة نجد k = ${ans}.`,
      ],
      stepsEn: [
        `Wins = ${wins}, losses = ${losses}.`,
        `Solve (${wins} + k) / (${cfg.games} + k) = ${cfg.targetPct}/100 → k = ${ans}.`,
      ],
      hintsAr: [
        `احسب عدد المباريات التي فزتَ بها والتي لم تفز بها حتى الآن.`,
        `لتقليل عدد المباريات الإضافية، يجب الفوز في جميع المباريات الجديدة.`,
        `اجعل عدد غير الفوز ${losses} يمثّل ${100 - cfg.targetPct}% من الإجمالي الجديد.`,
      ],
      hintsEn: [
        `Find current wins and non-wins.`,
        `Win every extra game to minimize the count.`,
        `The ${losses} non-wins must become ${100 - cfg.targetPct}% of the new total.`,
      ],
    };
  },
  solve: (p) =>
    String(solveChessExtraGames(p.games as number, p.pct as number, p.targetPct as number)),
});

// Source: Kangaroo KSA 2023 Junior Q9
const KSA_L5_T3_07 = makeKangarooTemplate({
  templateId: "KSA-L5-T3-07",
  axis: "NUM",
  points: 3,
  build(rng) {
    const mode = rng.bool() ? "official" : "parallel";
    const pair =
      mode === "official"
        ? rng.pick([
            { m: 5, n: 7 },
            { m: 4, n: 9 },
            { m: 3, n: 8 },
            { m: 6, n: 10 },
            { m: 5, n: 8 },
            { m: 4, n: 7 },
            { m: 6, n: 9 },
          ])
        : rng.pick([
            { m: 5, n: 7 },
            { m: 3, n: 8 },
            { m: 6, n: 10 },
            { m: 4, n: 7 },
            { m: 6, n: 8 },
            { m: 8, n: 9 },
            { m: 6, n: 14 },
          ]);
    const prod = pair.m * pair.n;
    const totalDivs = countDivisors(prod);
    const ans = mode === "official" ? totalDivs : Math.floor(totalDivs / 2);

    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [ans - 2, ans - 1, ans + 1, ans + 2, totalDivs, ans + 3],
      minAllowed: 0,
      maxAllowed: 20,
    });

    const isOfficial = mode === "official";
    return {
      scenarioId: mode,
      promptAr: isOfficial
        ? `يجب استبدال الحرفين a و b بعددين صحيحين موجبين حتى تكون المعادلة a / ${pair.m} = ${pair.n} / b صحيحة. كم عدد الطرق المختلفة لإتمام ذلك؟`
        : `يجب استبدال الحرفين a و b بعددين صحيحين موجبين بحيث a < b وتكون المعادلة a / ${pair.m} = ${pair.n} / b صحيحة. كم عدد الأزواج (a, b) التي تحقق ذلك؟`,
      promptEn: isOfficial
        ? `The letters a and b are to be replaced by positive integers so that a / ${pair.m} = ${pair.n} / b. In how many different ways can this be done?`
        : `Replace a and b with positive integers such that a < b and a / ${pair.m} = ${pair.n} / b. How many pairs (a, b) satisfy this?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `معادلة تناسب a على ${pair.m} تساوي ${pair.n} على b`,
        preserveLtrCoordinates: true,
        data: {
          badgeAr: "التناسب والقواسم الموجبة",
          badgeEn: "Proportion & Divisors",
          lines: [
            `a / ${pair.m} = ${pair.n} / b`,
            isOfficial ? `a, b ∈ ℤ⁺` : `a, b ∈ ℤ⁺  ,  a < b`,
            `Count = ?`,
          ],
        },
      },
      options,
      correctOptionId,
      parameters: { mode, m: pair.m, n: pair.n },
      summaryAr: `بالضرب التبادلي نحصل على ab = ${prod}، وعدد قواسمه الموجبة ${totalDivs}${isOfficial ? "" : `، ونصفها يحقق a < b أي ${ans}`}.`,
      summaryEn: `Cross-multiplying gives ab = ${prod}, which has ${totalDivs} positive divisors${isOfficial ? "" : `, so ${ans} pairs with a < b`}.`,
      stepsAr: [
        `من التناسب نضرب تبادلياً: a × b = ${pair.m} × ${pair.n} = ${prod}.`,
        `عدد القواسم الموجبة للعدد ${prod} هو ${totalDivs}.`,
        isOfficial
          ? `كل قاسم موجب يحدد قيمة وحيدة لـ a ومن ثم قيمة وحيدة لـ b، إذن العدد ${ans}.`
          : `بما أن ${prod} ليس مربعاً كاملاً، نصف الأزواج يحقق a < b، إذن العدد ${ans}.`,
      ],
      stepsEn: [
        `a · b = ${prod}.`,
        `${prod} has ${totalDivs} positive divisors → answer is ${ans}.`,
      ],
      hintsAr: [
        `اضرب طرفي التناسب تبادلياً للحصول على حاصل ضرب a × b.`,
        `كل قيمة ممكنة لـ a يجب أن تكون قاسماً موجباً للعدد ${prod}.`,
        isOfficial ? `احسب عدد القواسم الموجبة للعدد ${prod}.` : `خذ نصف عدد القواسم لأن a < b.`,
      ],
      hintsEn: [
        `Cross-multiply to get a · b = ${prod}.`,
        `Count the positive divisors of ${prod}.`,
        isOfficial ? `Each divisor gives one valid pair.` : `Divide by 2 since a < b.`,
      ],
    };
  },
  solve: (p) => {
    const prod = (p.m as number) * (p.n as number);
    const divs = countDivisors(prod);
    return String(p.mode === "official" ? divs : Math.floor(divs / 2));
  },
});

function solveElection(
  votes: number[],
  countedPct: number,
  mode: string
): number {
  const sum = votes.reduce((a, b) => a + b, 0);
  const total = Math.round((sum * 100) / countedPct);
  const rem = total - sum;
  const sorted = [...votes].sort((a, b) => b - a);
  const leader = sorted[0];
  if (mode === "official") {
    return votes.filter((v) => v + rem > leader).length;
  }
  const runnerUp = sorted[1];
  // Need runnerUp + x > leader + (rem - x) => 2x > leader - runnerUp + rem
  return Math.floor((leader - runnerUp + rem) / 2) + 1;
}

// Source: Kangaroo KSA 2022 Junior Q9
const KSA_L5_T3_08 = makeKangarooTemplate({
  templateId: "KSA-L5-T3-08",
  axis: "LOG",
  points: 3,
  build(rng) {
    const mode = rng.bool() ? "official" : "parallel";
    const cfg =
      mode === "official"
        ? rng.pick([
            { votes: [14, 11, 10, 8, 2], countedPct: 90 }, // rem=5, >14: 14,11,10 -> 3
            { votes: [18, 15, 13, 10, 7], countedPct: 90 }, // sum=63, tot=70, rem=7, >18: 18,15,13 -> 3
            { votes: [16, 12, 11, 4, 2], countedPct: 90 }, // sum=45, rem=5, >16: 16,12 -> 2
            { votes: [20, 18, 17, 15, 11], countedPct: 90 }, // sum=81, rem=9, >20: 20,18,17,15 -> 4
            { votes: [20, 14, 10, 8, 4], countedPct: 80 }, // sum=56, tot=70, rem=14, >20: 20,14,10,8 -> 4
            { votes: [22, 13, 12, 6, 3], countedPct: 80 }, // sum=56, rem=14, >22: 22,13,12 -> 3
          ])
        : rng.pick([
            { votes: [14, 11, 10, 8, 2], countedPct: 90 }, // rem=5, need floor((3+5)/2)+1 = 5
            { votes: [18, 14, 12, 11, 8], countedPct: 90 }, // rem=7, need floor((4+7)/2)+1 = 6
            { votes: [20, 17, 16, 15, 13], countedPct: 90 }, // rem=9, need floor((3+9)/2)+1 = 7
            { votes: [18, 15, 12, 7, 4], countedPct: 80 }, // rem=14, need floor((3+14)/2)+1 = 9
            { votes: [24, 19, 15, 10, 4], countedPct: 80 }, // rem=18, need floor((5+18)/2)+1 = 12
            { votes: [21, 16, 12, 10, 5], countedPct: 80 }, // rem=16, need floor((5+16)/2)+1 = 11
          ]);

    const ans = solveElection(cfg.votes, cfg.countedPct, mode);
    const sum = cfg.votes.reduce((a, b) => a + b, 0);
    const total = Math.round((sum * 100) / cfg.countedPct);
    const rem = total - sum;

    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors:
        mode === "official"
          ? [1, 2, 3, 4, 5]
          : [ans - 2, ans - 1, ans + 1, ans + 2, rem],
      minAllowed: 1,
      maxAllowed: mode === "official" ? 5 : 25,
    });

    const isOfficial = mode === "official";
    const namesAr = ["صالح", "محمد", "فهد", "ناصر", "عبد الله"];
    return {
      scenarioId: mode,
      promptAr: isOfficial
        ? `هناك خمسة مرشحين في الانتخابات المدرسية. وبعد فرز ${cfg.countedPct}% من أصوات الناخبين كانت النتائج الأولية كما في الجدول. كم عدد الطلاب الذين لا يزال لديهم فرصة للفوز الصريح في الانتخابات؟`
        : `هناك خمسة مرشحين في الانتخابات المدرسية. وبعد فرز ${cfg.countedPct}% من أصوات الناخبين كانت النتائج الأولية كما في الجدول. ما أقل عدد من الأصوات المتبقية يحتاج إليه محمد (صاحب المركز الثاني) ليضمن الفوز الصريح مهما كان توزيع بقية الأصوات؟`,
      promptEn: isOfficial
        ? `There are five candidates in a school election. After ${cfg.countedPct}% of the votes were counted, the table shows the results. How many students still have a chance of winning outright?`
        : `After ${cfg.countedPct}% of the votes were counted, what is the minimum number of remaining votes Mohamed (in 2nd place) needs to guarantee winning outright?`,
      visual: {
        component: "FunctionTable",
        rendererVersion: "1.0.0",
        ariaLabelAr: `جدول أصوات المرشحين الخمسة بعد فرز ${cfg.countedPct}%`,
        preserveLtrCoordinates: true,
        data: {
          captionAr: `بعد فرز ${cfg.countedPct}% من الأصوات`,
          captionEn: `After ${cfg.countedPct}% counted`,
          headers: namesAr,
          rows: [cfg.votes.map(String)],
        },
      },
      options,
      correctOptionId,
      parameters: { mode, votes: cfg.votes, countedPct: cfg.countedPct },
      summaryAr: isOfficial
        ? `مجموع الأصوات المفروزة ${sum} (${cfg.countedPct}%)، إذن تبقّى ${rem} صوتاً، وعدد من يمكنهم تجاوز المتصدر (${cfg.votes[0]}) هو ${ans}.`
        : `تبقّى ${rem} صوتاً والفارق مع المتصدر ${cfg.votes[0] - cfg.votes[1]}؛ ليضمن محمد الفوز يحتاج ${ans} صوتاً من المتبقية.`,
      summaryEn: isOfficial
        ? `${rem} votes remain; ${ans} candidates can exceed ${cfg.votes[0]}.`
        : `${rem} votes remain; Mohamed needs ${ans} of them to guarantee beating ${cfg.votes[0]}.`,
      stepsAr: isOfficial
        ? [
            `الأصوات المفروزة = ${sum} وتمثّل ${cfg.countedPct}%، إذن العدد الكلي للناخبين = ${total}.`,
            `الأصوات المتبقية = ${total} − ${sum} = ${rem}.`,
            `نفحص كل مرشح: من يحقق (أصواته + ${rem} > ${cfg.votes[0]}) لديه فرصة، وعددهم ${ans}.`,
          ]
        : [
            `عدد الأصوات المتبقية = ${rem}.`,
            `إذا نال محمد x صوتاً ونال المتصدر الباقي (${rem} − x)، نحتاج: ${cfg.votes[1]} + x > ${cfg.votes[0]} + (${rem} − x).`,
            `إذن 2x > ${cfg.votes[0] - cfg.votes[1] + rem}، ومنه أصغر عدد صحيح هو x = ${ans}.`,
          ],
      stepsEn: [`Remaining votes = ${rem}; final answer = ${ans}.`],
      hintsAr: [
        `اجمع الأصوات في الجدول أولاً، فهذا المجموع يمثّل ${cfg.countedPct}% من الإجمالي.`,
        `احسب عدد الأصوات المتبقية التي لم تُفرَز بعد (${rem}).`,
        isOfficial
          ? `أضف الأصوات المتبقية لكل مرشح وقارن الناتج بأصوات المتصدر.`
          : `افترض أسوأ حالة وهي ذهاب كل الأصوات المتبقية الأخرى إلى المتصدر.`,
      ],
      hintsEn: [
        `Sum the table to find the ${cfg.countedPct}% count.`,
        `Compute remaining votes = ${rem}.`,
        isOfficial ? `Check who can beat ${cfg.votes[0]}.` : `Assume the leader gets all other remaining votes.`,
      ],
    };
  },
  solve: (p) =>
    String(solveElection(p.votes as number[], p.countedPct as number, p.mode as string)),
});

// Source: Kangaroo KSA 2022 Junior Q10
const KSA_L5_T3_09 = makeKangarooTemplate({
  templateId: "KSA-L5-T3-09",
  axis: "MEA",
  points: 3,
  build(rng) {
    const mode = rng.bool() ? "official" : "parallel";
    if (mode === "official") {
      const cfg = rng.pick([
        { a: 3, b: 22, c: 8 }, // 17
        { a: 5, b: 24, c: 11 }, // 18
        { a: 7, b: 29, c: 14 }, // 22
        { a: 9, b: 31, c: 13 }, // 27
        { a: 6, b: 34, c: 15 }, // 25
        { a: 11, b: 37, c: 19 }, // 29
      ]);
      const ans = cfg.a + cfg.b - cfg.c;
      const { options, correctOptionId } = buildFiveNumericOptions({
        rng,
        correct: ans,
        pedagogicalDistractors: [ans - 2, ans - 1, ans + 1, ans + 2, cfg.a + cfg.b],
        minAllowed: 5,
        maxAllowed: 60,
        formatAr: (n) => `${n} م²`,
        formatEn: (n) => `${n} m²`,
      });
      return {
        scenarioId: mode,
        promptAr: `رُتّبت خمسة مربعات ومثلثان قائما الزاوية بحيث يكون وترا المثلثين هما ضلعين في المربع الأوسط نفسه. إذا كانت مساحتا المربعين على ساقي المثلث الأول هما ${cfg.a} م² و ${cfg.b} م²، ومساحة أحد المربعين على ساقي المثلث الثاني هي ${cfg.c} م²، فما مساحة المربع الرابع؟`,
        promptEn: `Five squares and two right triangles are arranged so both triangles' hypotenuses are sides of the same central square. The squares on the legs of the first triangle have areas ${cfg.a} m² and ${cfg.b} m², and one leg-square of the second has area ${cfg.c} m². What is the area of the fourth leg-square?`,
        visual: {
          component: "GeometryDiagram",
          rendererVersion: "1.0.0",
          ariaLabelAr: `مثلثان قائمان يشتركان في طول الوتر مع مساحات المربعات`,
          preserveLtrCoordinates: true,
          data: {
            variant: "right-tri",
            captionAr: `a² + b² = c² + ?`,
            captionEn: `a² + b² = c² + ?`,
            labels: [`${cfg.a} م²`, `${cfg.b} م²`, `${cfg.a + cfg.b} م²`],
          },
        },
        options,
        correctOptionId,
        parameters: { mode, ...cfg },
        summaryAr: `بتطبيق نظرية فيثاغورس على المثلثين المتساويَي الوتر: ${cfg.a} + ${cfg.b} = ${cfg.c} + ?، إذن المساحة المطلوبة = ${ans} م².`,
        summaryEn: `By Pythagoras on equal hypotenuses: ${cfg.a} + ${cfg.b} = ${cfg.c} + ? → ${ans} m².`,
        stepsAr: [
          `مساحة المربع المركزي = مجموع مساحتي مربعي الساقين في المثلث الأول = ${cfg.a} + ${cfg.b} = ${cfg.a + cfg.b} م².`,
          `في المثلث الثاني أيضاً: ${cfg.c} + المساحة المطلوبة = ${cfg.a + cfg.b}.`,
          `إذن المساحة المطلوبة = ${cfg.a + cfg.b} − ${cfg.c} = ${ans} م².`,
        ],
        stepsEn: [`Central square area = ${cfg.a + cfg.b}, so missing square = ${cfg.a + cfg.b} − ${cfg.c} = ${ans} m².`],
        hintsAr: [
          `تذكّر أن جميع أضلاع المربع المركزي متساوية، لذا فإن وترَي المثلثين متساويان.`,
          `مساحة المربع المنشأ على الوتر تساوي مجموع مساحتي المربعين على الساقين.`,
          `احسب ${cfg.a} + ${cfg.b} − ${cfg.c}.`,
        ],
        hintsEn: [
          `Both triangles share the same hypotenuse length.`,
          `Apply Pythagoras in area form.`,
          `Compute ${cfg.a} + ${cfg.b} − ${cfg.c}.`,
        ],
      };
    }

    const cfg = rng.pick([
      { a: 9, b: 16, side: 5 },
      { a: 11, b: 25, side: 6 },
      { a: 13, b: 36, side: 7 },
      { a: 15, b: 49, side: 8 },
      { a: 17, b: 64, side: 9 },
      { a: 28, b: 72, side: 10 },
    ]);
    const ans = cfg.side;
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [ans - 2, ans - 1, ans + 1, ans + 2, ans + 3],
      minAllowed: 2,
      maxAllowed: 20,
      formatAr: (n) => `${n} م`,
      formatEn: (n) => `${n} m`,
    });
    return {
      scenarioId: mode,
      promptAr: `أُنشئ مربعان على ساقي مثلث قائم الزاوية فكانت مساحتاهما ${cfg.a} م² و ${cfg.b} م². ما طول ضلع المربع المنشأ على وتر هذا المثلث بالمتر؟`,
      promptEn: `Two squares of areas ${cfg.a} m² and ${cfg.b} m² are built on the legs of a right triangle. What is the side length (in meters) of the square built on its hypotenuse?`,
      visual: {
        component: "GeometryDiagram",
        rendererVersion: "1.0.0",
        ariaLabelAr: `مثلث قائم مساحتا مربعي ساقيه ${cfg.a} و ${cfg.b}`,
        preserveLtrCoordinates: true,
        data: {
          variant: "right-tri",
          captionAr: `طول ضلع المربع على الوتر`,
          captionEn: `Hypotenuse length`,
          labels: [`${cfg.a} م²`, `${cfg.b} م²`, `? م`],
        },
      },
      options,
      correctOptionId,
      parameters: { mode, a: cfg.a, b: cfg.b },
      summaryAr: `مساحة مربع الوتر = ${cfg.a} + ${cfg.b} = ${cfg.a + cfg.b} م²، فيكون طول ضلعه √${cfg.a + cfg.b} = ${ans} م.`,
      summaryEn: `Hypotenuse squared = ${cfg.a} + ${cfg.b} = ${cfg.a + cfg.b}, so side = ${ans} m.`,
      stepsAr: [
        `مساحة المربع على الوتر = ${cfg.a} + ${cfg.b} = ${cfg.a + cfg.b}.`,
        `طول الوتر = √${cfg.a + cfg.b} = ${ans} م.`,
      ],
      stepsEn: [`Side = √(${cfg.a} + ${cfg.b}) = ${ans} m.`],
      hintsAr: [
        `اجمع مساحتي المربعين المنشأين على الساقين.`,
        `الناتج يساوي مربع طول الوتر.`,
        `خذ الجذر التربيعي للعدد ${cfg.a + cfg.b}.`,
      ],
      hintsEn: [
        `Add the two leg-square areas.`,
        `Take the square root of ${cfg.a + cfg.b}.`,
        `Check ${ans}² = ${cfg.a + cfg.b}.`,
      ],
    };
  },
  solve: (p) => {
    if (p.mode === "official") {
      return String((p.a as number) + (p.b as number) - (p.c as number));
    }
    return String(Math.round(Math.sqrt((p.a as number) + (p.b as number))));
  },
});

// Source: Kangaroo KSA 2021 Junior Q5
const KSA_L5_T3_10 = makeKangarooTemplate({
  templateId: "KSA-L5-T3-10",
  axis: "NUM",
  points: 3,
  build(rng) {
    const mode = rng.bool() ? "official" : "parallel";
    const cfg =
      mode === "official"
        ? rng.pick([
            { h1: 9, a1: 14, mult: 2, margin: 1 }, // x=6 -> 21:20
            { h1: 8, a1: 13, mult: 2, margin: 2 }, // x=7 -> 22:20
            { h1: 10, a1: 16, mult: 2, margin: 1 }, // x=7 -> 24:23
            { h1: 7, a1: 12, mult: 2, margin: 3 }, // x=8 -> 23:20
            { h1: 11, a1: 18, mult: 2, margin: 1 }, // x=8 -> 27:26
            { h1: 6, a1: 13, mult: 2, margin: 2 }, // x=9 -> 24:22
          ])
        : rng.pick([
            { h1: 8, a1: 15, mult: 3, margin: 1 }, // 2x=8 -> x=4, h2=12
            { h1: 7, a1: 16, mult: 3, margin: 1 }, // 2x=10 -> x=5, h2=15
            { h1: 9, a1: 19, mult: 3, margin: 2 }, // 2x=12 -> x=6, h2=18
            { h1: 10, a1: 17, mult: 2, margin: 2 }, // x=9, h2=18
            { h1: 6, a1: 14, mult: 3, margin: 2 }, // 2x=10 -> x=5, h2=15
            { h1: 11, a1: 17, mult: 3, margin: 2 }, // 2x=8 -> x=4, h2=12
          ]);

    const x = (cfg.a1 - cfg.h1 + cfg.margin) / (cfg.mult - 1);
    const hFinal = cfg.h1 + cfg.mult * x;
    const aFinal = cfg.a1 + x;

    if (mode === "official") {
      const correctStr = `${hFinal} : ${aFinal}`;
      const { options, correctOptionId } = buildFiveChoiceOptions({
        rng,
        correct: { canonicalValue: correctStr, labelAr: correctStr, labelEn: correctStr },
        distractors: [-2, -1, 1, 2, 3].map((d) => {
          const s = `${hFinal + d} : ${aFinal + d}`;
          return { canonicalValue: s, labelAr: s, labelEn: s };
        }),
      });
      return {
        scenarioId: mode,
        promptAr: `إذا كانت نتيجة الشوط الأول من مباراة كرة اليد هي ${cfg.h1} : ${cfg.a1} (لصالح الفريق الزائر)، ثم سيطر الفريق المضيف في الشوط الثاني وسجّل ضعف عدد الأهداف التي سجّلها الفريق الزائر في الشوط الثاني، وفاز الفريق المضيف بالمباراة بفارق ${cfg.margin === 1 ? "هدف واحد" : cfg.margin === 2 ? "هدفين" : `${cfg.margin} أهداف`}. فما النتيجة النهائية للمباراة (المضيف : الزائر)؟`,
        promptEn: `The halftime score of a handball match was ${cfg.h1} : ${cfg.a1} (visitors leading). In the second half, the home team scored twice as many goals as the visitors and won the match by ${cfg.margin} goal(s). What was the final score (Home : Away)?`,
        visual: {
          component: "FunctionTable",
          rendererVersion: "1.0.0",
          ariaLabelAr: `جدول أهداف الشوط الأول والثاني في مباراة كرة اليد`,
          preserveLtrCoordinates: true,
          data: {
            captionAr: `مباراة كرة اليد`,
            captionEn: `Handball Match`,
            headers: ["الفريق", "الشوط الأول", "الشوط الثاني"],
            rows: [
              ["المضيف", String(cfg.h1), "2x"],
              ["الزائر", String(cfg.a1), "x"],
            ],
          },
        },
        options,
        correctOptionId,
        parameters: { mode, ...cfg },
        summaryAr: `في الشوط الثاني عوض المضيف الفارق ${cfg.a1 - cfg.h1} وتقدّم بـ ${cfg.margin}، إذن 2x − x = ${cfg.a1 - cfg.h1 + cfg.margin} ← x = ${x}، والنتيجة النهائية ${correctStr}.`,
        summaryEn: `2x − x = ${cfg.a1 - cfg.h1 + cfg.margin} → x = ${x}, giving final score ${correctStr}.`,
        stepsAr: [
          `نفرض أن الزائر سجل x هدفاً في الشوط الثاني والمضيف سجل 2x.`,
          `فاز المضيف بفارق ${cfg.margin}، إذن (${cfg.h1} + 2x) − (${cfg.a1} + x) = ${cfg.margin}.`,
          `نحل المعادلة فنجد x = ${x}، ومنها النتيجة النهائية ${hFinal} : ${aFinal}.`,
        ],
        stepsEn: [
          `(${cfg.h1} + 2x) − (${cfg.a1} + x) = ${cfg.margin} → x = ${x}.`,
          `Final score: ${hFinal} : ${aFinal}.`,
        ],
        hintsAr: [
          `افرض أن عدد أهداف الفريق الزائر في الشوط الثاني هو x.`,
          `كم يجب أن يزيد عدد أهداف المضيف على الزائر في الشوط الثاني ليعوّض التأخر ويفوز؟`,
          `احسب x ثم أضف 2x إلى ${cfg.h1} و x إلى ${cfg.a1}.`,
        ],
        hintsEn: [
          `Let the visitors score x goals in the second half.`,
          `The home team must outscore them by ${cfg.a1 - cfg.h1 + cfg.margin} in the second half.`,
          `Find x and add to halftime scores.`,
        ],
      };
    }

    const ans = cfg.mult * x; // goals scored by home team in second half
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [x, ans - 3, ans + 3, ans + x, hFinal],
      minAllowed: 4,
      maxAllowed: 35,
    });
    return {
      scenarioId: mode,
      promptAr: `انتهى الشوط الأول من مباراة كرة اليد بتأخّر الفريق المضيف بنتيجة ${cfg.h1} : ${cfg.a1}. وفي الشوط الثاني سجّل الفريق المضيف ${cfg.mult === 2 ? "ضعف" : "ثلاثة أمثال"} أهداف الزائر، ففاز بالمباراة بفارق ${cfg.margin === 1 ? "هدف واحد" : "هدفين"}. كم هدفاً سجّل الفريق المضيف في الشوط الثاني؟`,
      promptEn: `At halftime the home team trailed ${cfg.h1} : ${cfg.a1}. In the second half, the home team scored ${cfg.mult} times as many goals as the visitors and won by ${cfg.margin}. How many goals did the home team score in the second half?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `معادلة أهداف الشوط الثاني`,
        preserveLtrCoordinates: true,
        data: {
          badgeAr: "أهداف الشوط الثاني",
          badgeEn: "Second-Half Goals",
          lines: [
            `Halftime: ${cfg.h1} : ${cfg.a1}`,
            `2nd half: ${cfg.mult}x vs x`,
            `Home wins by ${cfg.margin} ⇒ ${cfg.mult}x = ?`,
          ],
        },
      },
      options,
      correctOptionId,
      parameters: { mode, ...cfg },
      summaryAr: `(${cfg.mult} − 1)x = ${cfg.a1 - cfg.h1 + cfg.margin} ← x = ${x}، إذن سجّل المضيف في الشوط الثاني ${cfg.mult} × ${x} = ${ans} هدفاً.`,
      summaryEn: `(${cfg.mult} − 1)x = ${cfg.a1 - cfg.h1 + cfg.margin} → x = ${x}, so home team scored ${ans}.`,
      stepsAr: [
        `ليكن عدد أهداف الزائر في الشوط الثاني x، فتكون أهداف المضيف ${cfg.mult}x.`,
        `الفارق اللازم في الشوط الثاني = (${cfg.a1} − ${cfg.h1}) + ${cfg.margin} = ${cfg.a1 - cfg.h1 + cfg.margin}.`,
        `نحل (${cfg.mult - 1})x = ${cfg.a1 - cfg.h1 + cfg.margin} فنجد x = ${x}، وأهداف المضيف = ${ans}.`,
      ],
      stepsEn: [`x = ${x}, home second-half goals = ${cfg.mult} × ${x} = ${ans}.`],
      hintsAr: [
        `احسب الفارق الكلي الذي احتاج المضيف لتعويضه ثم التفوق به.`,
        `الفرق بين أهدافهما في الشوط الثاني هو (${cfg.mult} − 1)x.`,
        `لا تنسَ ضرب x في ${cfg.mult} للحصول على أهداف المضيف.`,
      ],
      hintsEn: [
        `Find the required second-half goal swing.`,
        `Solve (${cfg.mult} − 1)x = ${cfg.a1 - cfg.h1 + cfg.margin}.`,
        `Multiply x by ${cfg.mult}.`,
      ],
    };
  },
  solve: (p) => {
    const h1 = p.h1 as number;
    const a1 = p.a1 as number;
    const mult = p.mult as number;
    const margin = p.margin as number;
    const x = (a1 - h1 + margin) / (mult - 1);
    if (p.mode === "official") {
      return `${h1 + mult * x} : ${a1 + x}`;
    }
    return String(mult * x);
  },
});

// Source: Kangaroo KSA 2021 Junior Q7
const KSA_L5_T3_11 = makeKangarooTemplate({
  templateId: "KSA-L5-T3-11",
  axis: "NUM",
  points: 3,
  build(rng) {
    const mode = rng.bool() ? "official" : "parallel";
    const safeCfg =
      mode === "official"
        ? rng.pick([
            { equalCount: 3, others: [19, 20, 21], avg: 21 },
            { equalCount: 3, others: [16, 18, 20], avg: 20 },
            { equalCount: 3, others: [15, 17, 19], avg: 19 },
            { equalCount: 3, others: [20, 22, 24], avg: 23 },
            { equalCount: 3, others: [14, 16, 18], avg: 18 },
            { equalCount: 3, others: [21, 24, 27], avg: 26 },
          ])
        : rng.pick([
            { equalCount: 4, others: [15, 17, 20], avg: 20 },
            { equalCount: 4, others: [12, 16, 20], avg: 20 },
            { equalCount: 4, others: [17, 19, 22], avg: 22 },
            { equalCount: 4, others: [13, 15, 18], avg: 18 },
            { equalCount: 4, others: [16, 20, 22], avg: 22 },
            { equalCount: 4, others: [14, 18, 20], avg: 20 },
          ]);

    const totalMembers = safeCfg.equalCount + safeCfg.others.length;
    const sumOthers = safeCfg.others.reduce((a, b) => a + b, 0);
    const ans = (totalMembers * safeCfg.avg - sumOthers) / safeCfg.equalCount;

    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [ans - 2, ans - 1, ans + 1, ans + 2, safeCfg.avg],
      minAllowed: 12,
      maxAllowed: 40,
    });

    const isOfficial = mode === "official";
    return {
      scenarioId: mode,
      promptAr: isOfficial
        ? `يتكوّن فريق الخدمة المجتمعية من ${totalMembers} أعضاء: أحمد وماجد وبدر (جميعهم بالعمر نفسه)، والأعضاء الثلاثة الآخرون أعمارهم ${safeCfg.others.join("، ")} عاماً. إذا كان متوسط أعمار الفريق ${safeCfg.avg} عاماً، فكم يبلغ عمر بدر؟`
        : `يتكوّن فريق تطوّعي من ${totalMembers} أعضاء: أربعة منهم بالعمر نفسه، والأعضاء الثلاثة الآخرون أعمارهم ${safeCfg.others.join("، ")} عاماً. إذا كان متوسط أعمار الفريق ${safeCfg.avg} عاماً، فما عمر كل واحد من الأعضاء الأربعة؟`,
      promptEn: isOfficial
        ? `A team of ${totalMembers} members has Ahmed, Majed, and Badr (all the same age), while the other three are ${safeCfg.others.join(", ")} years old. If the team's average age is ${safeCfg.avg}, how old is Badr?`
        : `A volunteer team of ${totalMembers} members has four members of the same age, and three others aged ${safeCfg.others.join(", ")}. If the average age is ${safeCfg.avg}, what is the common age of the four members?`,
      visual: {
        component: "NumberTiles",
        rendererVersion: "1.0.0",
        ariaLabelAr: `أعمار أعضاء الفريق ومتوسطهم ${safeCfg.avg}`,
        preserveLtrCoordinates: true,
        data: {
          captionAr: `المتوسط الحسابي = ${safeCfg.avg}`,
          captionEn: `Mean = ${safeCfg.avg}`,
          tiles: [
            ...Array.from({ length: safeCfg.equalCount }, () => ({ text: "x", tone: "rose" as const })),
            ...safeCfg.others.map((v) => ({ text: String(v), tone: "purple" as const })),
          ],
        },
      },
      options,
      correctOptionId,
      parameters: { mode, equalCount: safeCfg.equalCount, others: safeCfg.others, avg: safeCfg.avg },
      summaryAr: `مجموع الأعمار الكلي = ${totalMembers} × ${safeCfg.avg} = ${totalMembers * safeCfg.avg}، وبعد طرح ${sumOthers} نقسم على ${safeCfg.equalCount} فنجد x = ${ans}.`,
      summaryEn: `Total sum = ${totalMembers * safeCfg.avg}; subtracting ${sumOthers} and dividing by ${safeCfg.equalCount} gives ${ans}.`,
      stepsAr: [
        `مجموع أعمار الفريق كاملاً = ${totalMembers} × ${safeCfg.avg} = ${totalMembers * safeCfg.avg}.`,
        `مجموع الأعمار المعلومة = ${sumOthers}.`,
        `إذن ${safeCfg.equalCount}x = ${totalMembers * safeCfg.avg - sumOthers} ← x = ${ans}.`,
      ],
      stepsEn: [`${safeCfg.equalCount}x = ${totalMembers * safeCfg.avg} − ${sumOthers} → x = ${ans}.`],
      hintsAr: [
        `اضرب المتوسط الحسابي في عدد الأعضاء الكلي لتحصل على مجموع الأعمار.`,
        `اطرح مجموع الأعمار المعلومة من المجموع الكلي.`,
        `اقسم الناتج على ${safeCfg.equalCount}.`,
      ],
      hintsEn: [
        `Multiply the mean by ${totalMembers}.`,
        `Subtract the sum of the known ages.`,
        `Divide by ${safeCfg.equalCount}.`,
      ],
    };
  },
  solve: (p) => {
    const eq = p.equalCount as number;
    const others = p.others as number[];
    const avg = p.avg as number;
    const sumOthers = others.reduce((a, b) => a + b, 0);
    return String(((eq + others.length) * avg - sumOthers) / eq);
  },
});

// Source: Kangaroo KSA 2020 Junior Q6
const KSA_L5_T3_12 = makeKangarooTemplate({
  templateId: "KSA-L5-T3-12",
  axis: "NUM",
  points: 3,
  build(rng) {
    const mode = rng.bool() ? "official" : "parallel";
    const k = rng.pick([4, 5, 6, 7]);
    const start = rng.pick([-5, -4, -3, -2, -1, 1, 2]);
    const sum = k * start + (k * (k - 1)) / 2;
    const ans = mode === "official" ? start : start + k - 1;

    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [ans - 2, ans - 1, ans + 1, ans + 2, Math.floor(sum / k)],
      minAllowed: -10,
      maxAllowed: 15,
    });

    const isOfficial = mode === "official";
    return {
      scenarioId: mode,
      promptAr: isOfficial
        ? `ناتج جمع ${k} أعداد صحيحة متتالية هو ${sum}. ما أصغر عدد في هذه الأعداد؟`
        : `ناتج جمع ${k} أعداد صحيحة متتالية هو ${sum}. ما أكبر عدد في هذه الأعداد؟`,
      promptEn: isOfficial
        ? `The sum of ${k} consecutive integers is ${sum}. What is the least of these integers?`
        : `The sum of ${k} consecutive integers is ${sum}. What is the greatest of these integers?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `مجموع ${k} أعداد صحيحة متتالية يساوي ${sum}`,
        preserveLtrCoordinates: true,
        data: {
          badgeAr: "الأعداد الصحيحة المتتالية",
          badgeEn: "Consecutive Integers",
          lines: [
            `x + (x + 1) + ... + (x + ${k - 1}) = ${sum}`,
            isOfficial ? `min = x = ?` : `max = x + ${k - 1} = ?`,
          ],
        },
      },
      options,
      correctOptionId,
      parameters: { mode, k, sum },
      summaryAr: `${k}x + ${(k * (k - 1)) / 2} = ${sum} ← x = ${start}، ومنه العدد ${isOfficial ? "الأصغر" : "الأكبر"} يساوي ${ans}.`,
      summaryEn: `${k}x + ${(k * (k - 1)) / 2} = ${sum} → x = ${start}, so the ${isOfficial ? "least" : "greatest"} is ${ans}.`,
      stepsAr: [
        `نفرض الأعداد المتتالية x، x+1، ...، x+${k - 1}.`,
        `مجموعها ${k}x + ${(k * (k - 1)) / 2} = ${sum}، إذن ${k}x = ${sum - (k * (k - 1)) / 2}.`,
        `نجد x = ${start}${isOfficial ? "" : `، والعدد الأكبر = ${start} + ${k - 1} = ${ans}`}.`,
      ],
      stepsEn: [`x = ${start} → answer = ${ans}.`],
      hintsAr: [
        `ارمز لأصغر عدد بالرمز x واكتب الأعداد الـ ${k} بدلالة x.`,
        `اجمع الثوابت من 0 إلى ${k - 1} وهو ${(k * (k - 1)) / 2}.`,
        `انتبه إلى أن الأعداد الصحيحة قد تكون سالبة أو صفراً!`,
      ],
      hintsEn: [
        `Let the smallest integer be x.`,
        `Solve ${k}x + ${(k * (k - 1)) / 2} = ${sum}.`,
        `Remember integers can be negative or zero!`,
      ],
    };
  },
  solve: (p) => {
    const k = p.k as number;
    const sum = p.sum as number;
    const start = (sum - (k * (k - 1)) / 2) / k;
    return String(p.mode === "official" ? start : start + k - 1);
  },
});

// Source: Kangaroo KSA 2020 Junior Q8
const KSA_L5_T3_13 = makeKangarooTemplate({
  templateId: "KSA-L5-T3-13",
  axis: "SPA",
  points: 3,
  build(rng) {
    const mode = rng.bool() ? "official" : "parallel";
    const cfg = rng.pick([
      { total: 10, cuts: 3, triangles: 4 }, // V=42 (official 2020 Q8)
      { total: 12, cuts: 4, triangles: 5 }, // V=51
      { total: 14, cuts: 3, triangles: 6 }, // V=56
      { total: 11, cuts: 2, triangles: 3 }, // V=45
      { total: 15, cuts: 5, triangles: 7 }, // V=63
      { total: 13, cuts: 4, triangles: 4 }, // V=56
      { total: 16, cuts: 6, triangles: 5 }, // V=71
    ]);
    const vertices = 4 * cfg.total + 2 * cfg.cuts - cfg.triangles;
    const ans = mode === "official" ? cfg.triangles : cfg.total - cfg.triangles;

    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [
        cfg.total - ans,
        ans - 1,
        ans + 1,
        ans + 2,
        ans - 2,
      ],
      minAllowed: 1,
      maxAllowed: 18,
    });

    const isOfficial = mode === "official";
    return {
      scenarioId: mode,
      promptAr: isOfficial
        ? `لدى مريم ${cfg.total} قطع من الأوراق، بعضها مربعات وبعضها مثلثات. قامت بقص ${cfg.cuts} مربعات قطرياً من ركن إلى الركن المقابل، ثم عدّت إجمالي الرؤوس للأوراق الـ ${cfg.total + cfg.cuts} الناتجة فوجدتها ${vertices} رأساً. كم مثلثاً كانت تمتلك مريم قبل القص؟`
        : `لدى مريم ${cfg.total} قطع من الأوراق، بعضها مربعات وبعضها مثلثات. قامت بقص ${cfg.cuts} مربعات قطرياً من ركن إلى الركن المقابل، ثم عدّت إجمالي الرؤوس للأوراق الـ ${cfg.total + cfg.cuts} الناتجة فوجدتها ${vertices} رأساً. كم مربعاً كانت تمتلك مريم قبل القص؟`,
      promptEn: isOfficial
        ? `Maryam had ${cfg.total} pieces of paper, some squares and the rest triangles. She cut ${cfg.cuts} squares diagonally corner-to-corner, obtaining ${cfg.total + cfg.cuts} pieces with ${vertices} vertices in total. How many triangles did she have originally?`
        : `Maryam had ${cfg.total} pieces of paper (squares and triangles). She cut ${cfg.cuts} squares diagonally, yielding ${cfg.total + cfg.cuts} pieces with ${vertices} vertices total. How many squares did she have originally?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `قص ${cfg.cuts} مربعات قطرياً وعدّ الرؤوس`,
        preserveLtrCoordinates: true,
        data: {
          badgeAr: "الرؤوس قبل القص وبعده",
          badgeEn: "Vertices After Diagonal Cuts",
          lines: [
            `Pieces: ${cfg.total} → ${cfg.total + cfg.cuts}`,
            `Total vertices = ${vertices}`,
            isOfficial ? `Initial triangles = ?` : `Initial squares = ?`,
          ],
        },
      },
      options,
      correctOptionId,
      parameters: { mode, total: cfg.total, cuts: cfg.cuts, vertices },
      summaryAr: `كل مربع يُقص قطرياً يزيد مجموع الرؤوس بمقدار 2 (من 4 إلى 6)، إذن عدد الرؤوس الأصلي = ${vertices - 2 * cfg.cuts}، ومنه عدد ${isOfficial ? "المثلثات" : "المربعات"} الأصلي = ${ans}.`,
      summaryEn: `Each diagonal cut adds 2 vertices, so original vertices = ${vertices - 2 * cfg.cuts}, giving ${ans} initial ${isOfficial ? "triangles" : "squares"}.`,
      stepsAr: [
        `قص مربع واحد قطرياً يحوّله إلى مثلثين (6 رؤوس بدلاً من 4)، أي يزيد الرؤوس بمقدار 2.`,
        `إذن مجموع الرؤوس قبل القص = ${vertices} − 2×${cfg.cuts} = ${vertices - 2 * cfg.cuts}.`,
        `بفرض عدد المثلثات t: 3t + 4(${cfg.total} − t) = ${vertices - 2 * cfg.cuts} ← t = ${cfg.triangles} والمربعات = ${cfg.total - cfg.triangles}.`,
      ],
      stepsEn: [
        `Original vertices = ${vertices} − ${2 * cfg.cuts} = ${vertices - 2 * cfg.cuts}.`,
        `Triangles = ${cfg.triangles}, Squares = ${cfg.total - cfg.triangles}.`,
      ],
      hintsAr: [
        `كم رأساً يضيفه قص مربع واحد قطرياً إلى مثلثين؟`,
        `اطرح ${2 * cfg.cuts} من ${vertices} لإيجاد عدد الرؤوس قبل القص.`,
        `إذا كانت كل القطع الـ ${cfg.total} مربعات لكان عدد الرؤوس ${4 * cfg.total}.`,
      ],
      hintsEn: [
        `Cutting a square into two triangles increases vertices from 4 to 6 (+2).`,
        `Subtract ${2 * cfg.cuts} from ${vertices} to get original vertices.`,
        `Compare with ${4 * cfg.total} vertices if all were squares.`,
      ],
    };
  },
  solve: (p) => {
    const total = p.total as number;
    const cuts = p.cuts as number;
    const vertices = p.vertices as number;
    const triangles = 4 * total + 2 * cuts - vertices;
    return String(p.mode === "official" ? triangles : total - triangles);
  },
});

// Source: Kangaroo KSA 2025 Junior Q9
const KSA_L5_T3_14 = makeKangarooTemplate({
  templateId: "KSA-L5-T3-14",
  axis: "LOG",
  points: 3,
  build(rng) {
    const mode = rng.bool() ? "official" : "parallel";
    const cfg = rng.pick([
      { d: 2, r: 5, c: 3 }, // notD=8, notR=5, notC=7 (official 2025 Q9!)
      { d: 3, r: 4, c: 5 },
      { d: 4, r: 6, c: 3 },
      { d: 2, r: 7, c: 5 },
      { d: 5, r: 3, c: 6 },
      { d: 4, r: 5, c: 7 },
      { d: 6, r: 4, c: 5 },
    ]);
    const notD = cfg.r + cfg.c;
    const notR = cfg.d + cfg.c;
    const notC = cfg.d + cfg.r;
    const total = cfg.d + cfg.r + cfg.c;
    const ans = mode === "official" ? total : cfg.r;

    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors:
        mode === "official"
          ? [ans + 1, ans + 5, ans + 6, notD + notR + notC, ans - 2]
          : [cfg.d, cfg.c, total, ans + 1, ans - 1, ans + 2],
      minAllowed: 1,
      maxAllowed: 40,
    });

    const isOfficial = mode === "official";
    return {
      scenarioId: mode,
      promptAr: isOfficial
        ? `لدى كمال بعض الكلاب وبعض الأرانب وبعض القطط. ${notD} من حيواناته الأليفة ليست كلاباً، و${notR} منها ليست أرانب، و${notC} منها ليست قططاً. كم عدد الحيوانات الأليفة التي يمتلكها كمال؟`
        : `لدى كمال بعض الكلاب وبعض الأرانب وبعض القطط. ${notD} من حيواناته الأليفة ليست كلاباً، و${notR} منها ليست أرانب، و${notC} منها ليست قططاً. كم أرنباً يمتلك كمال؟`,
      promptEn: isOfficial
        ? `Kamal has some dogs, rabbits, and cats. ${notD} of his pets are not dogs, ${notR} are not rabbits, and ${notC} are not cats. How many pets does Kamal have in total?`
        : `Kamal has some dogs, rabbits, and cats. ${notD} of his pets are not dogs, ${notR} are not rabbits, and ${notC} are not cats. How many rabbits does Kamal have?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `معادلات الحيوانات الأليفة لدى كمال`,
        preserveLtrCoordinates: true,
        data: {
          badgeAr: "نظام المجاميع الثنائية",
          badgeEn: "Pairwise Sums System",
          lines: [
            `R + C = ${notD}`,
            `D + C = ${notR}`,
            `D + R = ${notC}`,
            isOfficial ? `D + R + C = ?` : `R = ?`,
          ],
        },
      },
      options,
      correctOptionId,
      parameters: { mode, notD, notR, notC },
      summaryAr: `بجمع المعادلات الثلاث: 2(الكل) = ${notD + notR + notC} ← المجموع الكلي = ${total}${isOfficial ? "" : `، إذن عدد الأرانب = ${total} − ${notR} = ${ans}`}.`,
      summaryEn: `Adding all three equations gives 2·Total = ${notD + notR + notC} → Total = ${total}${isOfficial ? "" : `, Rabbits = ${total} − ${notR} = ${ans}`}.`,
      stepsAr: [
        `ليست كلاباً تعني (أرانب + قطط) = ${notD}، وبالمثل (كلاب + قطط) = ${notR}، و(كلاب + أرانب) = ${notC}.`,
        `بجمع الأعداد الثلاثة نحصل على ضعف العدد الكلي: ${notD} + ${notR} + ${notC} = ${2 * total}.`,
        isOfficial
          ? `بقسمة الناتج على 2 يكون عدد الحيوانات الكلي = ${total}.`
          : `العدد الكلي = ${total}، ومنه عدد الأرانب = ${total} − ${notR} = ${ans}.`,
      ],
      stepsEn: [`Total = (${notD} + ${notR} + ${notC}) / 2 = ${total}${isOfficial ? "" : `; R = ${ans}`}.`],
      hintsAr: [
        `إذا جمعت الأعداد الثلاثة ${notD} و${notR} و${notC}، كم مرة يُحسَب كل حيوان؟`,
        `كل نوع يُحسَب مرتين، فاقسم المجموع على 2 لإيجاد العدد الكلي.`,
        isOfficial ? `احسب (${notD} + ${notR} + ${notC}) ÷ 2.` : `اطرح ${notR} من العدد الكلي لتحصل على عدد الأرانب.`,
      ],
      hintsEn: [
        `Add all three numbers: each pet is counted twice!`,
        `Divide by 2 to get the total number of pets.`,
        isOfficial ? `Total = ${total}.` : `Subtract ${notR} from the total.`,
      ],
    };
  },
  solve: (p) => {
    const total = ((p.notD as number) + (p.notR as number) + (p.notC as number)) / 2;
    return String(p.mode === "official" ? total : total - (p.notR as number));
  },
});

function solveMissingTwoDigits(prefix: number, mode: string): number {
  const mod = mode === "official" ? 72 : 99;
  for (let last = 0; last < 100; last++) {
    if ((prefix * 100 + last) % mod === 0) {
      const d1 = Math.floor(last / 10);
      const d2 = last % 10;
      return mode === "official" ? d1 * d2 : d1 + d2;
    }
  }
  return 0;
}

// Source: Kangaroo KSA 2025 Junior Q8
const KSA_L5_T3_15 = makeKangarooTemplate({
  templateId: "KSA-L5-T3-15",
  axis: "NUM",
  points: 3,
  build(rng) {
    const mode = rng.bool() ? "official" : "parallel";
    // Each official prefix has a STRICTLY UNIQUE multiple of 72 in [100*p, 100*p+99]
    const prefix =
      mode === "official"
        ? rng.pick([80, 70, 60, 40, 91, 81, 71, 31, 11])
        : rng.pick([23, 34, 45, 52, 61, 73, 84, 37]);
    const ans = solveMissingTwoDigits(prefix, mode);
    const d0 = Math.floor(prefix / 10);
    const d1 = prefix % 10;

    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors:
        mode === "official"
          ? [6, 16, 20, 24, 48, ans + 4, ans - 4]
          : [ans - 2, ans - 1, ans + 1, ans + 2, ans + 3],
      minAllowed: 2,
      maxAllowed: 60,
    });

    const isOfficial = mode === "official";
    return {
      scenarioId: mode,
      promptAr: isOfficial
        ? `العدد المكوّن من 4 أرقام «${prefix}□□» فيه آخر رقمين مفقودان. إذا كان العدد يقبل القسمة على 8 و 9، فما حاصل ضرب الرقمين المفقودين؟`
        : `العدد المكوّن من 4 أرقام «${prefix}□□» فيه آخر رقمين مفقودان. إذا كان العدد يقبل القسمة على 9 و 11، فما مجموع الرقمين المفقودين؟`,
      promptEn: isOfficial
        ? `The 4-digit number ${prefix}□□ is missing its last two digits. If the number is divisible by 8 and 9, what is the product of the two missing digits?`
        : `The 4-digit number ${prefix}□□ is missing its last two digits. If the number is divisible by 9 and 11, what is the sum of the two missing digits?`,
      visual: {
        component: "NumberTiles",
        rendererVersion: "1.0.0",
        ariaLabelAr: `العدد الرباعي ${prefix} مع رقمين مفقودين`,
        preserveLtrCoordinates: true,
        data: {
          captionAr: isOfficial ? "يقبل القسمة على 8 و 9" : "يقبل القسمة على 9 و 11",
          captionEn: isOfficial ? "Divisible by 8 and 9" : "Divisible by 9 and 11",
          tiles: [
            { text: String(d0), tone: "purple" },
            { text: String(d1), tone: "purple" },
            { text: "?", tone: "rose" },
            { text: "?", tone: "rose" },
          ],
        },
      },
      options,
      correctOptionId,
      parameters: { mode, prefix },
      summaryAr: isOfficial
        ? `قابلية القسمة على 8 و 9 تعني القسمة على 72؛ العدد الوحيد بين ${prefix}00 و ${prefix}99 هو المضاعف الوحيد لـ 72، وحاصل ضرب رقميه الأخيرين = ${ans}.`
        : `قابلية القسمة على 9 و 11 تعني القسمة على 99؛ نجد أن الرقمين الأخيرين يكوّنان ${99 - prefix}، ومجموعهما = ${ans}.`,
      summaryEn: isOfficial
        ? `Divisible by lcm(8,9) = 72 yields a unique 4-digit number; product of last two digits = ${ans}.`
        : `Divisible by lcm(9,11) = 99 gives last two digits ${99 - prefix}, sum = ${ans}.`,
      stepsAr: isOfficial
        ? [
            `بما أن 8 و 9 أوليان نسبياً، فالعدد يقبل القسمة على 8 × 9 = 72.`,
            `نقسم ${prefix}00 على 72 لإيجاد المضاعف التالي الوحيد ضمن هذا المئات.`,
            `نضرب الرقمين الأخيرين فنحصل على ${ans}.`,
          ]
        : [
            `العدد يقبل القسمة على 9 × 11 = 99.`,
            `بما أن 100 ≡ 1 (mod 99)، فإن ${prefix}00 + xy ≡ ${prefix} + xy ≡ 0 (mod 99)، إذن xy = ${99 - prefix}.`,
            `مجموع الرقمين = ${digitSum(99 - prefix)} = ${ans}.`,
          ],
      stepsEn: [`Unique multiple gives answer = ${ans}.`],
      hintsAr: [
        isOfficial
          ? `العدد الذي يقبل القسمة على 8 و 9 يقبل القسمة على 72.`
          : `العدد الذي يقبل القسمة على 9 و 11 يقبل القسمة على 99.`,
        `ابحث عن مضاعف العدد ${isOfficial ? 72 : 99} المحصور بين ${prefix}00 و ${prefix}99.`,
        isOfficial ? `اضرب الرقمين الأخيرين معاً.` : `اجمع الرقمين الأخيرين معاً.`,
      ],
      hintsEn: [
        `Use lcm(${isOfficial ? "8, 9) = 72" : "9, 11) = 99"}.`,
        `Find the unique multiple between ${prefix}00 and ${prefix}99.`,
        isOfficial ? `Multiply the last two digits.` : `Add the last two digits.`,
      ],
    };
  },
  solve: (p) => String(solveMissingTwoDigits(p.prefix as number, p.mode as string)),
});

export const KSA_L5_TIER3: readonly TemplateGeneratorModule[] = [
  KSA_L5_T3_01,
  KSA_L5_T3_02,
  KSA_L5_T3_03,
  KSA_L5_T3_04,
  KSA_L5_T3_05,
  KSA_L5_T3_06,
  KSA_L5_T3_07,
  KSA_L5_T3_08,
  KSA_L5_T3_09,
  KSA_L5_T3_10,
  KSA_L5_T3_11,
  KSA_L5_T3_12,
  KSA_L5_T3_13,
  KSA_L5_T3_14,
  KSA_L5_T3_15,
] as const;
