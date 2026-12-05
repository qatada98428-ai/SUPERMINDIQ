/**
 * SUPER MIND CHALLENGE — Official Kangaroo KSA Bank (2020–2025)
 * Level 4 (Cadet — Grades 7 & 8 / الأول والثاني المتوسط)
 * 15 Distinct Hard (5-Point) Templates: KSA-L4-T5-01 .. KSA-L4-T5-15
 */

import type { TemplateGeneratorModule } from "../../../types";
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

function lcm(a: number, b: number): number {
  return Math.abs(a * b) / gcd(a, b);
}

function harmonicMeanFraction(speeds: number[]): string {
  const L = speeds.reduce((acc, v) => lcm(acc, v), 1);
  const num = speeds.length * L;
  const den = speeds.reduce((acc, v) => acc + L / v, 0);
  const g = gcd(num, den);
  const rn = num / g;
  const rd = den / g;
  return rd === 1 ? String(rn) : `${rn}/${rd}`;
}

function countSquareDivisors(T: number): number {
  let cnt = 0;
  for (let n = 1; n * n <= T; n++) {
    if (T % (n * n) === 0) cnt++;
  }
  return cnt;
}

function maxSquareRootDivisor(T: number): number {
  let best = 1;
  for (let n = 1; n * n <= T; n++) {
    if (T % (n * n) === 0) best = n;
  }
  return best;
}

// Source: Kangaroo KSA 2024 Cadet Q24
const KSA_L4_T5_01 = makeKangarooTemplate({
  templateId: "KSA-L4-T5-01",
  axis: "NUM",
  points: 5,
  build(rng) {
    const mode = rng.bool() ? "authentic" : "parallel";
    const cases: [number, number][] = [
      // [students N, step s] with gcd(N, s) > 1
      [50, 6], // g=2, catch=25, never=25 (exact 2024 Q24!)
      [48, 6], // g=6, catch=8, never=40
      [60, 8], // g=4, catch=15, never=45
      [45, 6], // g=3, catch=15, never=30
      [36, 8], // g=4, catch=9, never=27
      [42, 9], // g=3, catch=14, never=28
      [56, 8], // g=8, catch=7, never=49
    ];
    const [N, s] = rng.pick(cases);
    const g = gcd(N, s);
    const catchCount = N / g;
    const neverCount = N - catchCount;

    if (mode === "authentic") {
      const { options, correctOptionId } = buildFiveNumericOptions({
        rng,
        correct: neverCount,
        pedagogicalDistractors: [0, s, catchCount - 2, neverCount - 5, Math.min(N - 1, neverCount + 5)],
        minAllowed: 0,
        maxAllowed: N,
      });
      return {
        scenarioId: "authentic-2024-q24",
        promptAr: `يجلس ${N} طالباً في دائرة ويمرّرون كرةً حولها؛ كل طالب يحصل على الكرة يقذفها إلى الطالب رقم ${s} الذي يجلس عكس اتجاه عقارب الساعة من مكانه. أمسكت فريدة بالكرة 100 مرة. كم عدد الطلاب الذين لم يمسكوا بالكرة أبداً؟`,
        promptEn: `${N} students sit in a circle passing a ball. Each student throws it to the ${s}th student anticlockwise. Freda catches the ball 100 times. How many students NEVER catch the ball?`,
        visual: {
          component: "MathCard",
          rendererVersion: "1.0.0",
          ariaLabelAr: `${N} طالباً في دائرة والكرة تُمرَّر كل ${s} طلاب`,
          preserveLtrCoordinates: true,
          data: {
            badgeAr: "تمرير الكرة حول الدائرة",
            badgeEn: "Circle Ball Passing",
            lines: [`عدد الطلاب = ${N}  |  الخطوة = ${s}`, `gcd(${N}, ${s}) = ?`],
          },
        },
        options,
        correctOptionId,
        parameters: { mode, N, s },
        summaryAr: `القاسم المشترك الأكبر للعددين ${N} و ${s} هو ${g}، إذن عدد من يلمسون الكرة = ${N} ÷ ${g} = ${catchCount} طالباً، والذين لا يلمسونها أبداً = ${N} − ${catchCount} = ${neverCount}.`,
        summaryEn: `gcd(${N}, ${s}) = ${g}, so ${N}/${g} = ${catchCount} students catch the ball and ${N} − ${catchCount} = ${neverCount} never do.`,
        stepsAr: [
          `تعود الكرة لأول طالب بعد مضاعف مشترك أصغر لـ ${N} و ${s} يساوي ${lcm(N, s)} خطوةً.`,
          `عدد الطلاب المختلفين الذين استلموا الكرة = ${lcm(N, s)} ÷ ${s} = ${catchCount} طالباً، ثم يتكرر النمط نفسه.`,
          `عدد الطلاب الذين لم يلمسوا الكرة أبداً = ${N} − ${catchCount} = ${neverCount}.`,
        ],
        stepsEn: [
          `The ball returns to the starter after lcm(${N}, ${s}) = ${lcm(N, s)} steps.`,
          `Distinct catchers = ${lcm(N, s)} / ${s} = ${catchCount}.`,
          `Never catch = ${N} − ${catchCount} = ${neverCount}.`,
        ],
        hintsAr: [
          `بعد كم تمريرة تعود الكرة إلى فريدة للمرة الأولى؟`,
          `احسب القاسم المشترك الأكبر gcd(${N}, ${s}) = ${g}.`,
          `فقط ${N} ÷ ${g} طالباً يمسكون الكرة، اطرح هذا العدد من ${N}.`,
        ],
        hintsEn: [
          `When does the ball first return to Freda?`,
          `Compute gcd(${N}, ${s}) = ${g}.`,
          `Only ${N}/${g} students ever touch the ball; subtract from ${N}.`,
        ],
      };
    }

    // Parallel mode: Ask how many distinct students DO catch the ball
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: catchCount,
      pedagogicalDistractors: [N, g, catchCount * 2, catchCount + 3, Math.max(2, catchCount - 3)],
      minAllowed: 2,
      maxAllowed: N,
    });
    return {
      scenarioId: "parallel-catch-count",
      promptAr: `يجلس ${N} طالباً في دائرة، ويمرّر كل طالب الكرة إلى الطالب رقم ${s} الذي يليه في الدائرة. إذا استمر اللعب لمئات التمريرات، فما عدد الطلاب المختلفين الذين سيمسكون بالكرة ولو مرةً واحدةً؟`,
      promptEn: `${N} students sit in a circle, each passing a ball to the ${s}th student ahead. If play continues indefinitely, how many distinct students will ever catch the ball?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `${N} طالباً في دائرة بخطوة تمرير ${s} والمطلوب عدد المستلمين`,
        preserveLtrCoordinates: true,
        data: {
          badgeAr: "دورة التمرير في الدائرة",
          badgeEn: "Distinct Ball Catchers",
          lines: [`N = ${N}  |  الخطوة = ${s}`, "عدد المستلمين المختلفين = ?"],
        },
      },
      options,
      correctOptionId,
      parameters: { mode, N, s },
      summaryAr: `عدد الطلاب الذين يمسكون الكرة = ${N} ÷ gcd(${N}, ${s}) = ${N} ÷ ${g} = ${catchCount} طالباً.`,
      summaryEn: `The cycle visits ${N} / gcd(${N}, ${s}) = ${N} / ${g} = ${catchCount} distinct students.`,
      stepsAr: [
        `القاسم المشترك الأكبر gcd(${N}, ${s}) = ${g}.`,
        `إذن تزور الكرة ${N} ÷ ${g} = ${catchCount} طالباً مختلفاً قبل أن تكرر نفسها.`,
      ],
      stepsEn: [
        `gcd(${N}, ${s}) = ${g}.`,
        `Distinct students visited = ${N} / ${g} = ${catchCount}.`,
      ],
      hintsAr: [
        `هل يقبل العدد ${N} والعدد ${s} القسمة على عامل مشترك أكبر من 1؟`,
        `القاسم المشترك الأكبر لهما هو ${g}.`,
        `اقسم ${N} على ${g}.`,
      ],
      hintsEn: [
        `Find gcd(${N}, ${s}).`,
        `gcd(${N}, ${s}) = ${g}.`,
        `Divide ${N} by ${g}.`,
      ],
    };
  },
  solve(p) {
    const N = p.N as number;
    const s = p.s as number;
    const catchCount = N / gcd(N, s);
    return p.mode === "authentic" ? String(N - catchCount) : String(catchCount);
  },
});

// Source: Kangaroo KSA 2024 Cadet Q25
const KSA_L4_T5_02 = makeKangarooTemplate({
  templateId: "KSA-L4-T5-02",
  axis: "NUM",
  points: 5,
  build(rng) {
    const mode = rng.bool() ? "authentic" : "parallel";
    const tops = [720, 144, 576, 900, 1296, 360, 2304];
    const T = rng.pick(tops);

    if (mode === "authentic") {
      const ans = countSquareDivisors(T);
      const { options, correctOptionId } = buildFiveNumericOptions({
        rng,
        correct: ans,
        pedagogicalDistractors: [ans - 2, ans - 1, ans + 1, ans + 2, 1],
        minAllowed: 1,
        maxAllowed: 16,
      });
      return {
        scenarioId: "authentic-2024-q25",
        promptAr: `يريد فوزي إكمال هرم من ثلاثة صفوف (3 مربعات في الأسفل: a و n و b، ومربعان في الوسط، ومربع واحد في الأعلى قيمته ${T}) بحيث يحتوي كل مربع على عدد صحيح موجب ويساوي حاصل ضرب العددين في المربعين أسفله مباشرةً. كم قيمةً مختلفةً يمكن أن يأخذها العدد الصحيح الموجب n؟`,
        promptEn: `Fawzy builds a 3-row product pyramid with bottom row (a, n, b) of positive integers and top box equal to ${T} (each box equals the product of the two directly below it). How many different values can the positive integer n take?`,
        visual: {
          component: "MathCard",
          rendererVersion: "1.0.0",
          ariaLabelAr: `هرم ضرب قمته ${T} وصفه السفلي a و n و b`,
          preserveLtrCoordinates: true,
          data: {
            badgeAr: "هرم حاصل الضرب",
            badgeEn: "Product Pyramid",
            lines: [`[ ${T} ]`, "[ a×n ]  [ b×n ]", "[ a ]  [ n ]  [ b ]"],
          },
        },
        options,
        correctOptionId,
        parameters: { mode, T },
        summaryAr: `قيمة المربع العلوي تساوي (an)(bn) = abn² = ${T}، لذا يجب أن يكون n² قاسماً للعدد ${T}. عدد قيم n الموجبة التي تحقق n² | ${T} هو ${ans}.`,
        summaryEn: `The top box equals (an)(bn) = abn² = ${T}, so n² must divide ${T}. There are ${ans} positive integers n with n² | ${T}.`,
        stepsAr: [
          `الصف الأوسط يحوي (a × n) و (b × n)، إذن القمة = a × b × n² = ${T}.`,
          `لإيجاد قيم n الممكنة يكفي عدّ الأعداد الموجبة n التي يقسم مربعها n² العدد ${T}.`,
          `أكبر قيمة لـ n هي ${maxSquareRootDivisor(T)}، وعدد قواسمها الموجبة هو ${ans}.`,
        ],
        stepsEn: [
          `Top box = (an)(bn) = abn² = ${T}.`,
          `Any positive n with n² dividing ${T} works (set a = 1, b = ${T}/n²).`,
          `Maximum such n is ${maxSquareRootDivisor(T)}, which has ${ans} divisors.`,
        ],
        hintsAr: [
          `عبّر عن المربعين الأوسطين بدلالة a و n و b.`,
          `قيمة القمة تساوي a × b × n² = ${T}.`,
          `عدّ كل عدد موجب n بحيث يقبل ${T} القسمة على n².`,
        ],
        hintsEn: [
          `Write the middle row as an and bn.`,
          `Then top = abn² = ${T}.`,
          `Count all positive integers n such that n² divides ${T}.`,
        ],
      };
    }

    // Parallel mode: Find the LARGEST possible integer value of n
    const ans = maxSquareRootDivisor(T);
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [ans / 2, ans * 2, ans - 2, ans + 4, ans + 6],
      minAllowed: 2,
      maxAllowed: 96,
    });
    return {
      scenarioId: "parallel-max-n",
      promptAr: `في هرم ضرب من ثلاثة صفوف أعداده صحيحة موجبة، الصف السفلي هو (a ، n ، b) وكل مربع يساوي حاصل ضرب المربعين أسفله، والمربع العلوي يساوي ${T}. ما أكبر قيمة ممكنة للعدد الصحيح الموجب n؟`,
      promptEn: `In a 3-row product pyramid of positive integers with bottom row (a, n, b) and top box ${T}, what is the largest possible value of n?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `هرم ضرب قمته ${T} والمطلوب أكبر قيمة للعدد n`,
        preserveLtrCoordinates: true,
        data: {
          badgeAr: "أكبر قيمة ممكنة لـ n",
          badgeEn: "Maximum Middle Base n",
          lines: [`a × b × n² = ${T}`, "أكبر قيمة لـ n = ?"],
        },
      },
      options,
      correctOptionId,
      parameters: { mode, T },
      summaryAr: `بما أن abn² = ${T}، فإن أكبر قيمة لـ n هي أكبر عدد صحيح موجب يقسم مربعه n² العدد ${T}، وهي n = ${ans} (لأن ${ans}² = ${ans * ans} يقسم ${T}).`,
      summaryEn: `Since abn² = ${T}, the largest n is the greatest integer whose square divides ${T}, namely n = ${ans}.`,
      stepsAr: [
        `القمة تساوي a × b × n² = ${T}.`,
        `بالتحليل إلى العوامل الأولية نأخذ نصف الأس الزوجي لكل عامل أولي، فنجد أكبر قيمة n = ${ans}.`,
      ],
      stepsEn: [
        `abn² = ${T}, so n² divides ${T}.`,
        `Taking the largest square factor of ${T} gives n² = ${ans * ans} ⇒ n = ${ans}.`,
      ],
      hintsAr: [
        `استنتج العلاقة abn² = ${T}.`,
        `حلّل العدد ${T} إلى عوامله الأولية.`,
        `استخرج أكبر مربع كامل يقسم ${T} وخذ جذره التربيعي.`,
      ],
      hintsEn: [
        `Express the top box as abn² = ${T}.`,
        `Prime-factorize ${T}.`,
        `Take the square root of the largest square factor of ${T}.`,
      ],
    };
  },
  solve(p) {
    const T = p.T as number;
    return p.mode === "authentic"
      ? String(countSquareDivisors(T))
      : String(maxSquareRootDivisor(T));
  },
});

// Source: Kangaroo KSA 2024 Cadet Q26
const KSA_L4_T5_03 = makeKangarooTemplate({
  templateId: "KSA-L4-T5-03",
  axis: "NUM",
  points: 5,
  build(rng) {
    const mode = rng.bool() ? "authentic" : "parallel";
    if (mode === "authentic") {
      // Remaining chicken = 2 * duck -> remaining sum divisible by 3; unique basket === total (mod 3)
      const cases: { baskets: number[]; ans: number }[] = [
        { baskets: [4, 6, 12, 13, 22, 29], ans: 29 }, // exact 2024 Q26!
        { baskets: [3, 7, 10, 13, 15, 20], ans: 20 },
        { baskets: [4, 6, 9, 13, 16, 26], ans: 26 },
        { baskets: [7, 9, 12, 13, 16, 20], ans: 20 },
        { baskets: [4, 7, 12, 13, 15, 26], ans: 26 },
        { baskets: [3, 4, 9, 10, 16, 14], ans: 14 },
      ];
      const ch = rng.pick(cases);
      const total = ch.baskets.reduce((s, v) => s + v, 0);
      const remMod = total % 3;
      const others = ch.baskets.filter((v) => v !== ch.ans);
      const { options, correctOptionId } = buildFiveChoiceOptions({
        rng,
        correct: { canonicalValue: String(ch.ans), labelAr: String(ch.ans), labelEn: String(ch.ans) },
        distractors: others.slice(0, 4).map((v) => ({
          canonicalValue: String(v),
          labelAr: String(v),
          labelEn: String(v),
        })),
      });
      return {
        scenarioId: "authentic-2024-q26",
        promptAr: `تبيع المزارعة فوزية بيض الدجاج وبيض البط؛ ولديها ست سلال تحتوي على ${ch.baskets.join(" ، ")} بيضةً (كل سلة من نوع واحد فقط). اشترى العميل الأول جميع البيض في سلة واحدة، فلاحظت فوزية أن عدد بيض الدجاج المتبقي أصبح ضعف عدد بيض البط المتبقي. كم بيضةً اشترى العميل الأول؟`,
        promptEn: `Farmer Fawzia has six baskets holding ${ch.baskets.join(", ")} eggs (each basket has either chicken or duck eggs). Her first customer buys one whole basket. Afterwards, remaining chicken eggs are twice remaining duck eggs. How many eggs did the customer buy?`,
        visual: {
          component: "NumberTiles",
          rendererVersion: "1.0.0",
          ariaLabelAr: `ست سلال بيض تحتوي على ${ch.baskets.join(" و ")} بيضة`,
          preserveLtrCoordinates: true,
          data: {
            captionAr: "سلال البيض الست",
            captionEn: "Six Egg Baskets",
            tiles: ch.baskets.map((v) => ({ text: String(v), tone: "amber" as const })),
          },
        },
        options,
        correctOptionId,
        parameters: { mode, baskets: ch.baskets, mult: 2 },
        summaryAr: `المجموع الكلي = ${total} وباقيه على 3 يساوي ${remMod}. المتبقي من مضاعفات 3، إذن السلة المباعة باقيها على 3 هو ${remMod} أيضاً، والسلة الوحيدة التي تحقق ذلك هي ${ch.ans}.`,
        summaryEn: `Total = ${total} ≡ ${remMod} (mod 3). Remaining eggs are divisible by 3, so the sold basket must be ≡ ${remMod} (mod 3), uniquely ${ch.ans}.`,
        stepsAr: [
          `مجموع البيض في السلال الست = ${total}.`,
          `بعد البيع: الدجاج = 2 × البط، إذن إجمالي المتبقي = 3 × البط (من مضاعفات 3).`,
          `باقي قسمة ${total} على 3 هو ${remMod}، والسلة الوحيدة ذات الباقي ${remMod} عند القسمة على 3 هي ${ch.ans}.`,
        ],
        stepsEn: [
          `Total eggs = ${total} ≡ ${remMod} (mod 3).`,
          `Remaining total is 3 × (duck eggs), divisible by 3.`,
          `Only basket ${ch.ans} leaves remainder ${remMod} mod 3.`,
        ],
        hintsAr: [
          `إذا كان بيض الدجاج المتبقي ضعف بيض البط المتبقي، فعلى أي عدد يقبل مجموع المتبقي القسمة؟ (3).`,
          `احسب مجموع السلال الست (${total}) وباقي قسمته على 3.`,
          `ابحث عن السلة الوحيدة التي لها الباقي نفسه عند القسمة على 3.`,
        ],
        hintsEn: [
          `Remaining total = 2d + d = 3d, a multiple of 3.`,
          `Find ${total} mod 3.`,
          `Pick the unique basket with the same remainder mod 3.`,
        ],
      };
    }

    // Parallel mode: Remaining chicken = 3 * duck -> remaining divisible by 4
    const cases: { baskets: number[]; ans: number }[] = [
      { baskets: [4, 5, 8, 9, 10, 15], ans: 15 },
      { baskets: [4, 5, 6, 9, 16, 19], ans: 19 },
      { baskets: [6, 8, 9, 12, 13, 23], ans: 23 },
      { baskets: [4, 9, 10, 13, 16, 27], ans: 27 },
      { baskets: [4, 6, 8, 13, 17, 11], ans: 11 },
      { baskets: [6, 9, 12, 16, 17, 31], ans: 31 },
    ];
    const ch = rng.pick(cases);
    const total = ch.baskets.reduce((s, v) => s + v, 0);
    const remMod = total % 4;
    const others = ch.baskets.filter((v) => v !== ch.ans);
    const { options, correctOptionId } = buildFiveChoiceOptions({
      rng,
      correct: { canonicalValue: String(ch.ans), labelAr: String(ch.ans), labelEn: String(ch.ans) },
      distractors: others.slice(0, 4).map((v) => ({
        canonicalValue: String(v),
        labelAr: String(v),
        labelEn: String(v),
      })),
    });
    return {
      scenarioId: "parallel-mod4-baskets",
      promptAr: `لدى مزارع ست سلال تحتوي على ${ch.baskets.join(" ، ")} تفاحةً (كل سلة إما تفاح أحمر أو أخضر فقط). بعد بيع سلة كاملة واحدة، لاحظ أن عدد التفاح الأحمر المتبقي يساوي ثلاثة أمثال عدد التفاح الأخضر المتبقي. كم تفاحةً كانت في السلة المباعة؟`,
      promptEn: `A farmer has six baskets of ${ch.baskets.join(", ")} apples (each basket is purely red or purely green). After selling one whole basket, remaining red apples are three times remaining green apples. How many apples were in the sold basket?`,
      visual: {
        component: "NumberTiles",
        rendererVersion: "1.0.0",
        ariaLabelAr: `ست سلال تفاح تحتوي على ${ch.baskets.join(" و ")} تفاحة`,
        preserveLtrCoordinates: true,
        data: {
          captionAr: "سلال التفاح الست (قابلية القسمة على 4)",
          captionEn: "Six Apple Baskets (Mod 4)",
          tiles: ch.baskets.map((v) => ({ text: String(v), tone: "emerald" as const })),
        },
      },
      options,
      correctOptionId,
      parameters: { mode, baskets: ch.baskets, mult: 3 },
      summaryAr: `المتبقي من مضاعفات 4 (أحمر + أخضر = 4 × أخضر). المجموع الكلي ${total} باقيه على 4 هو ${remMod}، والسلة الوحيدة ذات الباقي ${remMod} على 4 هي ${ch.ans}.`,
      summaryEn: `Remaining total is 4 × (green), divisible by 4. Total ${total} ≡ ${remMod} (mod 4), matching only basket ${ch.ans}.`,
      stepsAr: [
        `المجموع الكلي = ${total}، وباقي قسمته على 4 هو ${remMod}.`,
        `إجمالي المتبقي يقبل القسمة على 4، إذن السلة المباعة باقيها على 4 هو ${remMod}، وهي ${ch.ans}.`,
      ],
      stepsEn: [
        `Total = ${total} ≡ ${remMod} (mod 4).`,
        `The unique basket ≡ ${remMod} (mod 4) is ${ch.ans}.`,
      ],
      hintsAr: [
        `مجموع التفاح المتبقي يساوي 3 × أخضر + أخضر = 4 × أخضر.`,
        `احسب باقي قسمة المجموع الكلي (${total}) على 4.`,
        `اختر السلة الوحيدة التي لها الباقي نفسه عند القسمة على 4.`,
      ],
      hintsEn: [
        `Remaining total = 4 × (green apples), a multiple of 4.`,
        `Compute ${total} mod 4.`,
        `Find the unique basket congruent to ${total} mod 4.`,
      ],
    };
  },
  solve(p) {
    const baskets = p.baskets as number[];
    const mod = (p.mult as number) + 1;
    const total = baskets.reduce((s, v) => s + v, 0);
    const targetRem = total % mod;
    const match = baskets.find((b) => b % mod === targetRem);
    return String(match ?? 0);
  },
});

// Source: Kangaroo KSA 2024 Cadet Q29
const KSA_L4_T5_04 = makeKangarooTemplate({
  templateId: "KSA-L4-T5-04",
  axis: "TIM",
  points: 5,
  build(rng) {
    const mode = rng.bool() ? "authentic" : "parallel";
    // k > 2: second meeting t2 = ((k+1)/(k-1)) * t1; gap after first meeting = (2/(k-1)) * t1
    const cases: [number, number][] = [
      // [speed ratio k, first meeting t1 in min]
      [3, 15], // t2 = 30, diff = 15 (exact 2024 Q29!)
      [3, 20], // t2 = 40, diff = 20
      [4, 12], // t2 = 20, diff = 8
      [4, 18], // t2 = 30, diff = 12
      [5, 12], // t2 = 18, diff = 6
      [6, 15], // t2 = 21, diff = 6
      [5, 20], // t2 = 30, diff = 10
    ];
    const [k, t1] = rng.pick(cases);
    const t2 = ((k + 1) * t1) / (k - 1);
    const diff = t2 - t1;

    if (mode === "authentic") {
      const { options, correctOptionId } = buildFiveNumericOptions({
        rng,
        correct: t2,
        pedagogicalDistractors: [t2 - 5, t2 + 5, 3 * t1, t2 - 10, t2 + 10],
        minAllowed: 14,
        maxAllowed: 75,
        formatAr: (v) => `${v} دقيقة`,
        formatEn: (v) => `${v} min`,
      });
      return {
        scenarioId: "authentic-2024-q29",
        promptAr: `ينطلق إبراهيم من النقطة A نحو B ثم يعود فوراً إلى A، وينطلق زياد في اللحظة نفسها من B نحو A ثم يعود فوراً إلى B على الطريق نفسه وبسرعة ثابتة لكل منهما. إذا كانت سرعة إبراهيم تساوي ${k} أمثال سرعة زياد، وتقابلا للمرة الأولى بعد ${t1} دقيقةً من البداية، فبعد كم دقيقةً من البداية سيتقابلان للمرة الثانية؟`,
        promptEn: `Ibrahim drives A → B → A and Ziad simultaneously drives B → A → B on the same road at constant speeds. Ibrahim's speed is ${k} times Ziad's. They meet for the first time ${t1} minutes after the start. How many minutes after the start do they meet for the second time?`,
        visual: {
          component: "MathCard",
          rendererVersion: "1.0.0",
          ariaLabelAr: `سرعة إبراهيم ${k} أمثال سرعة زياد وأول لقاء بعد ${t1} دقيقة`,
          preserveLtrCoordinates: true,
          data: {
            badgeAr: "الالتقاء الثاني على الطريق",
            badgeEn: "Second Meeting Time",
            lines: [
              `A ──(${k}v)──▶ ◀──(v)── B`,
              `اللقاء الأول = ${t1} د  |  اللقاء الثاني = ? د`,
            ],
          },
        },
        options,
        correctOptionId,
        parameters: { mode, k, t1 },
        summaryAr: `لأن سرعة إبراهيم ${k} أمثال زياد (أكبر من الضعف)، يصل إبراهيم إلى B ويعود ليلحق بزياد قبل وصول زياد إلى A، فيكون زمن اللقاء الثاني = (${k} + 1)/(${k} − 1) × ${t1} = ${t2} دقيقةً.`,
        summaryEn: `Since ${k} > 2, Ibrahim reaches B and overtakes Ziad before Ziad reaches A: t2 = ((${k}+1)/(${k}−1)) × ${t1} = ${t2} min.`,
        stepsAr: [
          `نفرض المسافة من B إلى نقطة اللقاء الأول d، فتكون المسافة الكلية AB = (${k} + 1)d = ${k + 1}d، ويقطع زياد مسافة d في ${t1} دقيقةً.`,
          `بين اللقاءين يقطع زياد مسافة x نحو A، بينما يقطع إبراهيم 2d + x، وحيث أن سرعة إبراهيم ${k} أمثال زياد فإن 2d + x = ${k}x ← x = 2d/(${k - 1}).`,
          `المسافة الكلية لزياد حتى اللقاء الثاني = d + x = (${k + 1}/${k - 1})d، بزمن = (${k + 1}/${k - 1}) × ${t1} = ${t2} دقيقةً.`,
        ],
        stepsEn: [
          `At first meeting (${t1} min), Ziad covered d and AB = ${k + 1}d.`,
          `Between meetings Ziad covers x while Ibrahim covers 2d + x = ${k}x ⇒ x = 2d/${k - 1}.`,
          `Total time = (d + x)/v = ((${k}+1)/(${k}−1)) × ${t1} = ${t2} min.`,
        ],
        hintsAr: [
          `بما أن سرعة إبراهيم أكثر من ضعف سرعة زياد، فهل يصل إبراهيم إلى B ويلحق بزياد قبل وصول زياد إلى A؟ نعم!`,
          `افرض أن المسافة التي قطعها زياد حتى اللقاء الأول هي d، فكم المسافة من اللقاء الأول إلى B ثم العودة؟`,
          `احل المعادلة 2d + x = ${k}x لإيجاد المسافة الإضافية x التي يقطعها زياد.`,
        ],
        hintsEn: [
          `Since ${k} > 2, Ibrahim bounces off B and catches Ziad from behind.`,
          `If Ziad covered d by ${t1} min, then between meetings Ibrahim covers 2d + x = ${k}x.`,
          `Solve for x and compute total time for d + x.`,
        ],
      };
    }

    // Parallel mode: Ask how many minutes AFTER the first meeting they meet the second time
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: diff,
      pedagogicalDistractors: [t2, t1, diff + 4, Math.max(2, diff - 4), diff + 6],
      minAllowed: 2,
      maxAllowed: 50,
      formatAr: (v) => `${v} دقيقة`,
      formatEn: (v) => `${v} min`,
    });
    return {
      scenarioId: "parallel-time-between-meetings",
      promptAr: `انطلق إبراهيم من A نحو B ثم عاد فوراً، وانطلق زياد في الوقت نفسه من B نحو A. سرعة إبراهيم ${k} أمثال سرعة زياد، وقد تقابلا للمرة الأولى بعد ${t1} دقيقةً من الانطلاق. بعد كم دقيقةً من اللقاء الأول سيتقابلان للمرة الثانية؟`,
      promptEn: `Ibrahim drives A → B → A at ${k} times Ziad's speed (B → A → B). They first meet ${t1} minutes after starting. How many minutes AFTER the first meeting do they meet the second time?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `الزمن الفاصل بين اللقاء الأول واللقاء الثاني`,
        preserveLtrCoordinates: true,
        data: {
          badgeAr: "الفاصل الزمني بين اللقاءين",
          badgeEn: "Time Between Meetings",
          lines: [`v(إبراهيم) = ${k} × v(زياد)`, `t1 = ${t1} د  |  t2 − t1 = ?`],
        },
      },
      options,
      correctOptionId,
      parameters: { mode, k, t1 },
      summaryAr: `الزمن الفاصل بين اللقاءين يساوي 2/(${k} − 1) × ${t1} = ${diff} دقيقةً.`,
      summaryEn: `The interval between meetings is (2/(${k}−1)) × ${t1} = ${diff} minutes.`,
      stepsAr: [
        `بين اللقاءين يقطع زياد مسافة x ويقطع إبراهيم 2d + x = ${k}x، ومنه x = 2d / (${k - 1}).`,
        `الزمن الذي يستغرقه زياد لقطع x هو (2 / ${k - 1}) × ${t1} = ${diff} دقيقةً.`,
      ],
      stepsEn: [
        `Between meetings: 2d + x = ${k}x ⇒ x = 2d/(${k - 1}).`,
        `Time interval = (2/${k - 1}) × ${t1} = ${diff} min.`,
      ],
      hintsAr: [
        `أوجد زمن اللقاء الثاني من البداية: (${k + 1}/${k - 1}) × ${t1}.`,
        `اطرح زمن اللقاء الأول (${t1}) من زمن اللقاء الثاني (${t2}).`,
        `الناتج يساوي 2/(${k - 1}) × ${t1}.`,
      ],
      hintsEn: [
        `Compute t2 = ((${k}+1)/(${k}−1)) × ${t1}.`,
        `Subtract t1 = ${t1} from t2.`,
        `This simplifies to (2/${k - 1}) × ${t1}.`,
      ],
    };
  },
  solve(p) {
    const k = p.k as number;
    const t1 = p.t1 as number;
    const t2 = ((k + 1) * t1) / (k - 1);
    return p.mode === "authentic" ? String(t2) : String(t2 - t1);
  },
});

// Source: Kangaroo KSA 2023 Cadet Q22
const KSA_L4_T5_05 = makeKangarooTemplate({
  templateId: "KSA-L4-T5-05",
  axis: "MEA",
  points: 5,
  build(rng) {
    const mode = rng.bool() ? "authentic" : "parallel";
    if (mode === "authentic") {
      // Equilateral triangle with 3 side speeds -> harmonic mean fraction
      const cases: { speeds: number[]; distractors: string[] }[] = [
        { speeds: [5, 15, 20], distractors: ["10", "80/11", "15", "40/3"] }, // 180/19 (exact 2023 Q22!)
        { speeds: [10, 15, 20], distractors: ["15", "180/19", "45/4", "12"] }, // 180/13
        { speeds: [6, 15, 20], distractors: ["14", "180/19", "41/3", "12"] }, // 180/17
        { speeds: [4, 8, 12], distractors: ["8", "72/13", "6", "24/5"] }, // 72/11
        { speeds: [3, 6, 15], distractors: ["8", "90/19", "6", "24/5"] }, // 90/17
        { speeds: [4, 12, 15], distractors: ["10", "31/3", "15/4", "9"] }, // 15/2
      ];
      const ch = rng.pick(cases);
      const ans = harmonicMeanFraction(ch.speeds);
      const L = ch.speeds.reduce((acc, v) => lcm(acc, v), 1);
      const { options, correctOptionId } = buildFiveChoiceOptions({
        rng,
        correct: { canonicalValue: ans, labelAr: `${ans} سم/د`, labelEn: `${ans} cm/min` },
        distractors: ch.distractors.map((d) => ({
          canonicalValue: d,
          labelAr: `${d} سم/د`,
          labelEn: `${d} cm/min`,
        })),
      });
      return {
        scenarioId: "authentic-2023-q22",
        promptAr: `تمشي نملة حول أضلاع مثلث متطابق الأضلاع بالسرعات ${ch.speeds[0]} سم/د و ${ch.speeds[1]} سم/د و ${ch.speeds[2]} سم/د على الأضلاع الثلاثة على التوالي. ما السرعة المتوسطة للنملة على محيط المثلث بالكامل؟`,
        promptEn: `An ant walks along the three sides of an equilateral triangle at ${ch.speeds[0]}, ${ch.speeds[1]}, and ${ch.speeds[2]} cm/min. What is its average speed around the entire perimeter?`,
        visual: {
          component: "MathCard",
          rendererVersion: "1.0.0",
          ariaLabelAr: `نملة تمشي على أضلاع مثلث متطابق الأضلاع بسرعات ${ch.speeds.join(" و ")} سم في الدقيقة`,
          preserveLtrCoordinates: true,
          data: {
            badgeAr: "السرعة المتوسطة على محيط مثلث",
            badgeEn: "Average Speed on Equilateral Triangle",
            lines: [
              `السرعات: ${ch.speeds.join(" ، ")} سم/د`,
              "السرعة المتوسطة = المسافة الكلية ÷ الزمن الكلي",
            ],
          },
        },
        options,
        correctOptionId,
        parameters: { mode, speeds: ch.speeds },
        summaryAr: `بفرض طول كل ضلع ${L} سم (المضاعف المشترك الأصغر)، تكون المسافة الكلية ${3 * L} سم والزمن الكلي ${ch.speeds.reduce((s, v) => s + L / v, 0)} دقيقةً، فتصبح السرعة المتوسطة ${ans} سم/د.`,
        summaryEn: `Let each side be ${L} cm. Total distance = ${3 * L} cm, total time = ${ch.speeds.reduce((s, v) => s + L / v, 0)} min, average speed = ${ans} cm/min.`,
        stepsAr: [
          `نفرض طول كل ضلع = ${L} سم، فتكون المسافة الكلية = 3 × ${L} = ${3 * L} سم.`,
          `الزمن الكلي = ${ch.speeds.map((v) => `${L}/${v}`).join(" + ")} = ${ch.speeds.reduce((s, v) => s + L / v, 0)} دقيقةً.`,
          `السرعة المتوسطة = ${3 * L} ÷ ${ch.speeds.reduce((s, v) => s + L / v, 0)} = ${ans} سم/د.`,
        ],
        stepsEn: [
          `Take side length = ${L} cm ⇒ total distance = ${3 * L} cm.`,
          `Total time = ${ch.speeds.reduce((s, v) => s + L / v, 0)} min.`,
          `Average speed = ${ans} cm/min.`,
        ],
        hintsAr: [
          `السرعة المتوسطة لا تساوي المتوسط الحسابي للسرعات الثلاث!`,
          `اختر طولاً مناسباً لكل ضلع (مثل ${L} سم) لحساب زمن كل ضلع دون كسور.`,
          `اقسم المحيط الكلي (3 × ${L}) على مجموع الأزمنة الثلاثة.`,
        ],
        hintsEn: [
          `Average speed is total distance divided by total time, not the arithmetic mean.`,
          `Pick side length = ${L} cm to avoid fractions.`,
          `Divide ${3 * L} by the sum of the three times.`,
        ],
      };
    }

    // Parallel mode: Ant walks around a SQUARE at 4 side speeds
    const cases: { speeds: number[]; distractors: string[] }[] = [
      { speeds: [4, 6, 12, 12], distractors: ["8", "17/2", "48/5", "6"] }, // 48/7
      { speeds: [6, 10, 15, 30], distractors: ["15", "120/13", "61/4", "12"] }, // 120/11
      { speeds: [6, 12, 12, 24], distractors: ["27/2", "12", "96/11", "10"] }, // 32/3
      { speeds: [4, 8, 8, 16], distractors: ["9", "8", "64/7", "7"] }, // 64/9
      { speeds: [5, 10, 15, 20], distractors: ["25/2", "12", "48/7", "10"] }, // 48/5
      { speeds: [4, 10, 20, 20], distractors: ["27/2", "10", "80/11", "12"] }, // 80/9
    ];
    const ch = rng.pick(cases);
    const ans = harmonicMeanFraction(ch.speeds);
    const L = ch.speeds.reduce((acc, v) => lcm(acc, v), 1);
    const { options, correctOptionId } = buildFiveChoiceOptions({
      rng,
      correct: { canonicalValue: ans, labelAr: `${ans} سم/د`, labelEn: `${ans} cm/min` },
      distractors: ch.distractors.map((d) => ({
        canonicalValue: d,
        labelAr: `${d} سم/د`,
        labelEn: `${d} cm/min`,
      })),
    });
    return {
      scenarioId: "parallel-square-speeds",
      promptAr: `تمشي نملة على أضلاع مربع بالسرعات ${ch.speeds.join(" و ")} سم/د على الأضلاع الأربعة على التوالي. ما السرعة المتوسطة للنملة على محيط المربع كاملاً؟`,
      promptEn: `An ant walks along the four sides of a square at ${ch.speeds.join(", ")} cm/min. What is its average speed around the entire square?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `نملة تمشي على أضلاع مربع بسرعات ${ch.speeds.join(" و ")} سم في الدقيقة`,
        preserveLtrCoordinates: true,
        data: {
          badgeAr: "السرعة المتوسطة على محيط مربع",
          badgeEn: "Average Speed Around a Square",
          lines: [
            `السرعات الأربعة: ${ch.speeds.join(" ، ")} سم/د`,
            "السرعة المتوسطة = ?",
          ],
        },
      },
      options,
      correctOptionId,
      parameters: { mode, speeds: ch.speeds },
      summaryAr: `بفرض طول ضلع المربع ${L} سم، يكون المحيط ${4 * L} سم والزمن الكلي ${ch.speeds.reduce((s, v) => s + L / v, 0)} دقيقةً، والسرعة المتوسطة = ${ans} سم/د.`,
      summaryEn: `Let side length = ${L} cm. Perimeter = ${4 * L} cm, total time = ${ch.speeds.reduce((s, v) => s + L / v, 0)} min, average speed = ${ans} cm/min.`,
      stepsAr: [
        `نفرض طول كل ضلع = ${L} سم، إذن المحيط = 4 × ${L} = ${4 * L} سم.`,
        `الزمن الكلي = ${ch.speeds.reduce((s, v) => s + L / v, 0)} دقيقةً.`,
        `السرعة المتوسطة = ${4 * L} ÷ ${ch.speeds.reduce((s, v) => s + L / v, 0)} = ${ans} سم/د.`,
      ],
      stepsEn: [
        `Take side = ${L} cm ⇒ perimeter = ${4 * L} cm.`,
        `Total time = ${ch.speeds.reduce((s, v) => s + L / v, 0)} min.`,
        `Average speed = ${ans} cm/min.`,
      ],
      hintsAr: [
        `اختر طولاً مناسباً لضلع المربع يقبل القسمة على جميع السرعات (${L} سم).`,
        `احسب زمن كل ضلع واجمع الأزمنة الأربعة.`,
        `اقسم المحيط (4 × ${L}) على مجموع الأزمنة وبسّط الكسر.`,
      ],
      hintsEn: [
        `Set the square's side to lcm = ${L} cm.`,
        `Add the 4 traversal times.`,
        `Divide ${4 * L} by the total time and reduce.`,
      ],
    };
  },
  solve(p) {
    return harmonicMeanFraction(p.speeds as number[]);
  },
});

// Source: Kangaroo KSA 2023 Cadet Q23
const KSA_L4_T5_06 = makeKangarooTemplate({
  templateId: "KSA-L4-T5-06",
  axis: "COM",
  points: 5,
  build(rng) {
    const mode = rng.bool() ? "authentic" : "parallel";
    const oddPlayers = [7, 9, 11, 13, 15, 17];
    const N = rng.pick(oddPlayers);
    const k = (N - 1) / 2;
    const totalMatches = k * (k + 1);

    if (mode === "authentic") {
      const { options, correctOptionId } = buildFiveNumericOptions({
        rng,
        correct: k,
        pedagogicalDistractors: [k - 1, k + 1, k + 2, Math.max(1, k - 2), N - 1],
        minAllowed: 1,
        maxAllowed: Math.max(6, N - 1),
      });
      return {
        scenarioId: "authentic-2023-q23",
        promptAr: `شارك ${N} لاعبين في بطولة شطرنج يلعب فيها كل لاعب مباراةً واحدةً مع كل لاعب آخر. في يوم الاثنين كان عدد المباريات التي لعبها ${N - 1} منهم مختلفاً تماماً: 1، 2، ...، ${N - 1} مباراةً. كم مباراةً لعبها اللاعب الأخير نواف يوم الاثنين؟`,
        promptEn: `${N} players enter a round-robin chess tournament. On Monday, ${N - 1} of them played 1, 2, ..., ${N - 1} games respectively. How many games did the last player, Nawaf, play on Monday?`,
        visual: {
          component: "FunctionTable",
          rendererVersion: "1.0.0",
          ariaLabelAr: `جدول مباريات يوم الاثنين لـ ${N} لاعبين`,
          preserveLtrCoordinates: true,
          data: {
            captionAr: `مباريات يوم الاثنين (${N} لاعبين)`,
            captionEn: `Monday Games (${N} Players)`,
            headers: ["اللاعبون الآخرون", "نواف"],
            rows: [[`1, 2, ..., ${N - 1}`, "?"]],
          },
        },
        options,
        correctOptionId,
        parameters: { mode, N },
        summaryAr: `اللاعب الذي لعب ${N - 1} مباراةً لعب مع الجميع (بما فيهم صاحب المباراة الواحدة)، وبحذف هذا الزوج وتكرار الاستدلال ${k} مرات نجد أن نواف لعب ${k} مباريات.`,
        summaryEn: `The player with ${N - 1} games played everyone (exhausting the degree-1 player). Peeling ${k} such pairs leaves Nawaf with ${k} games.`,
        stepsAr: [
          `صاحب الـ ${N - 1} مباراةً لعب ضد جميع اللاعبين الآخرين، إذن صاحب المباراة الواحدة لم يلعب إلا ضده.`,
          `بحذف هذين اللاعبين يبقى ${N - 2} لاعبين، واللاعب التالي لعب ضد جميع الباقين ما عدا صاحب الـ 1.`,
          `بتكرار هذه الخطوة نجد أن نواف لعب مع أصحاب أكبر ${k} أعداد فقط، أي ${k} مباريات.`,
        ],
        stepsEn: [
          `The player with ${N - 1} games played everyone, including the player with 1 game.`,
          `Removing both reduces the remaining counts by 1; repeating ${k} times shows Nawaf played only the top ${k} players.`,
          `Thus Nawaf played ${k} games.`,
        ],
        hintsAr: [
          `ابدأ باللاعب الذي لعب أكبر عدد من المباريات (${N - 1})؛ لقد واجه الجميع!`,
          `بذلك انتهت مباريات اللاعب الذي لعب مباراةً واحدةً فقط.`,
          `تأمّل النمط عند حذف (أكبر درجة، أصغر درجة) تدريجياً؛ الإجابة هي (${N} − 1) ÷ 2.`,
        ],
        hintsEn: [
          `Start with the player who played all ${N - 1} other players.`,
          `That accounts for the player who played only 1 game.`,
          `Repeat inward to see Nawaf's degree is (${N} − 1)/2.`,
        ],
      };
    }

    // Parallel mode: Total matches played on Monday = k*(k+1)
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: totalMatches,
      pedagogicalDistractors: [totalMatches - k, totalMatches + k, (N * (N - 1)) / 2, totalMatches + 2, totalMatches - 2],
      minAllowed: 4,
      maxAllowed: 110,
    });
    return {
      scenarioId: "parallel-total-monday-games",
      promptAr: `في بطولة شطرنج بين ${N} لاعبين، لعب ${N - 1} منهم يوم الاثنين 1، 2، ...، ${N - 1} مباراةً على الترتيب. ما العدد الكلي للمباريات التي أُقيمت يوم الاثنين بين جميع اللاعبين الـ ${N}؟`,
      promptEn: `In a ${N}-player chess tournament, ${N - 1} players played 1, 2, ..., ${N - 1} games on Monday. What is the total number of games played on Monday across all ${N} players?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `حساب إجمالي المباريات الملعوبة يوم الاثنين بين ${N} لاعبين`,
        preserveLtrCoordinates: true,
        data: {
          badgeAr: "مجموع مباريات يوم الاثنين",
          badgeEn: "Total Monday Matches",
          lines: [
            `عدد اللاعبين = ${N}`,
            `درجات ${N - 1} لاعباً: 1, 2, ..., ${N - 1}`,
          ],
        },
      },
      options,
      correctOptionId,
      parameters: { mode, N },
      summaryAr: `اللاعب الأخير لعب ${k} مباريات، فيكون مجموع الدرجات = (${N - 1}×${N}/2) + ${k} = ${2 * totalMatches}، وبقسمته على 2 نجد إجمالي المباريات = ${totalMatches}.`,
      summaryEn: `The last player played ${k} games, giving degree sum ${2 * totalMatches}, so total matches = ${totalMatches}.`,
      stepsAr: [
        `كما في قاعدة الحذف المتدرج، لعب اللاعب الأخير (${N} − 1) ÷ 2 = ${k} مباريات.`,
        `مجموع عدد المباريات المحسوبة للاعبين = (1 + 2 + ... + ${N - 1}) + ${k} = ${2 * totalMatches}.`,
        `كل مباراة يشارك فيها لاعبان، إذن عدد المباريات الفعلي = ${2 * totalMatches} ÷ 2 = ${totalMatches}.`,
      ],
      stepsEn: [
        `The remaining player played k = ${k} games.`,
        `Sum of all degrees = ${2 * totalMatches}.`,
        `Total games = ${2 * totalMatches} / 2 = ${totalMatches}.`,
      ],
      hintsAr: [
        `أوجد أولاً عدد مباريات اللاعب الأخير: (${N} − 1) ÷ 2 = ${k}.`,
        `اجمع عدد مباريات جميع اللاعبين الـ ${N}.`,
        `اقسم المجموع على 2 لأن كل مباراة تُحسب لطرفيها.`,
      ],
      hintsEn: [
        `First find the last player's count (${k}).`,
        `Sum all ${N} game counts.`,
        `Divide by 2 (handshaking lemma).`,
      ],
    };
  },
  solve(p) {
    const N = p.N as number;
    const k = (N - 1) / 2;
    return p.mode === "authentic" ? String(k) : String(k * (k + 1));
  },
});

// Source: Kangaroo KSA 2023 Cadet Q25
const KSA_L4_T5_07 = makeKangarooTemplate({
  templateId: "KSA-L4-T5-07",
  axis: "LOG",
  points: 5,
  build(rng) {
    const mode = rng.bool() ? "authentic" : "parallel";
    // Each [m, f1, f2] yields a STRICTLY UNIQUE p satisfying p < f1, 2p-1 >= f2, (2p-1) % m === 0
    const cases: [number, number, number][] = [
      [3, 19, 28], // p=17, total=33 (exact 2023 Q25!)
      [3, 14, 21], // p=11, total=21
      [5, 22, 35], // p=18, total=35
      [5, 27, 43], // p=23, total=45
      [7, 29, 47], // p=25, total=49
      [3, 25, 43], // p=23, total=45
    ];
    const [m, f1, f2] = rng.pick(cases);
    let pos = 0;
    for (let p = Math.ceil((f2 + 1) / 2); p < f1; p++) {
      if ((2 * p - 1) % m === 0) pos = p;
    }
    const total = 2 * pos - 1;

    if (mode === "authentic") {
      const { options, correctOptionId } = buildFiveNumericOptions({
        rng,
        correct: pos,
        pedagogicalDistractors: [pos - 3, pos - 2, pos - 1, pos + 1, pos + 2],
        minAllowed: Math.max(5, pos - 5),
        maxAllowed: pos + 6,
      });
      return {
        scenarioId: "authentic-2023-q25",
        promptAr: `يقف عبد الله في طابور عدد أشخاصه من مضاعفات العدد ${m}، ولاحظ أن عدد الأشخاص الواقفين أمامه يساوي عدد الواقفين خلفه. شاهد عبد الله صديقين له يقف كلاهما خلفه في الطابور، أحدهما في الترتيب ${f1} والآخر في الترتيب ${f2}. في أي ترتيب يقف عبد الله في هذا الطابور؟`,
        promptEn: `Abdallah stands in a queue whose size is a multiple of ${m}, with equally many people in front of him and behind him. Two friends stand behind him in positions ${f1} and ${f2}. What is Abdallah's position?`,
        visual: {
          component: "MathCard",
          rendererVersion: "1.0.0",
          ariaLabelAr: `طابور عدده مضاعف للعدد ${m} وعبد الله في المنتصف وصديقان خلفه في ${f1} و ${f2}`,
          preserveLtrCoordinates: true,
          data: {
            badgeAr: "موقع عبد الله في الطابور",
            badgeEn: "Queue Position Puzzle",
            lines: [
              `العدد الكلي = 2p − 1 (مضاعف لـ ${m})`,
              `p < ${f1}  و  2p − 1 ≥ ${f2}`,
            ],
          },
        },
        options,
        correctOptionId,
        parameters: { mode, m, f1, f2 },
        summaryAr: `لأن الصديقين خلفه فإن p < ${f1} والعدد الكلي 2p − 1 ≥ ${f2}، والمضاعف الفردي الوحيد للعدد ${m} في هذا النطاق هو ${total}، إذن p = ${pos}.`,
        summaryEn: `We need p < ${f1}, 2p − 1 ≥ ${f2}, and ${m} | (2p − 1). Uniquely 2p − 1 = ${total}, so p = ${pos}.`,
        stepsAr: [
          `نفرض ترتيب عبد الله هو p، فيكون عدد أشخاص الطابور 2p − 1.`,
          `من موقع الصديقين: p < ${f1} و 2p − 1 ≥ ${f2}، إذن 2p − 1 عدد فردي في [${f2}، ${2 * f1 - 3}].`,
          `المضاعف الوحيد للعدد ${m} بين هذه الأعداد الفردية هو ${total}، ومنه p = (${total} + 1) ÷ 2 = ${pos}.`,
        ],
        stepsEn: [
          `Total queue size = 2p − 1 with p < ${f1} and 2p − 1 ≥ ${f2}.`,
          `The unique odd multiple of ${m} in [${f2}, ${2 * f1 - 3}] is ${total}.`,
          `Hence p = (${total} + 1)/2 = ${pos}.`,
        ],
        hintsAr: [
          `إذا كان أمام عبد الله n شخصاً وخلفه n شخصاً، فترتيبه n + 1 والعدد الكلي 2n + 1.`,
          `يجب أن يكون 2n + 1 أكبر من أو يساوي ${f2}، و n + 1 أصغر من ${f1}.`,
          `ابحث عن العدد الفردي الوحيد الذي يقبل القسمة على ${m} ضمن هذا النطاق.`,
        ],
        hintsEn: [
          `If n people stand in front and n behind, total = 2n + 1.`,
          `Use ${f2} ≤ 2n + 1 and n + 1 < ${f1}.`,
          `Pick the unique odd multiple of ${m}.`,
        ],
      };
    }

    // Parallel mode: Ask for total number of people in the queue
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: total,
      pedagogicalDistractors: [total - m, total + m, total - 2, total + 2, total + 2 * m],
      minAllowed: f2 - 6,
      maxAllowed: total + 20,
    });
    return {
      scenarioId: "parallel-queue-total",
      promptAr: `يقف عبد الله في منتصف طابور تماماً (عدد من أمامه يساوي عدد من خلفه)، وعدد أشخاص الطابور مضاعف للعدد ${m}. يقف خلفه صديقان في المركزين ${f1} و ${f2}. كم العدد الكلي للأشخاص في الطابور؟`,
      promptEn: `Abdallah stands at the exact middle of a queue whose total length is a multiple of ${m}. Two friends stand behind him at positions ${f1} and ${f2}. How many people are in the queue in total?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `حساب العدد الكلي لطابور مضاعف للعدد ${m}`,
        preserveLtrCoordinates: true,
        data: {
          badgeAr: "العدد الكلي للطابور",
          badgeEn: "Total Queue Length",
          lines: [
            `فردي ومضاعف لـ ${m}`,
            `${f2} ≤ المجموع ≤ ${2 * f1 - 3}`,
          ],
        },
      },
      options,
      correctOptionId,
      parameters: { mode, m, f1, f2 },
      summaryAr: `العدد الكلي فردي ومحصور بين ${f2} و ${2 * f1 - 3} ومضاعف للعدد ${m}، والعدد الوحيد الذي يحقق ذلك هو ${total}.`,
      summaryEn: `The total must be an odd multiple of ${m} in [${f2}, ${2 * f1 - 3}], uniquely ${total}.`,
      stepsAr: [
        `لأن عبد الله في المنتصف تماماً فالعدد الكلي 2p − 1 عدد فردي.`,
        `لدينا p ≤ ${f1 - 1} إذن 2p − 1 ≤ ${2 * f1 - 3}، وكذلك 2p − 1 ≥ ${f2}.`,
        `المضاعف الفردي الوحيد للعدد ${m} في هذا النطاق هو ${total}.`,
      ],
      stepsEn: [
        `Total = 2p − 1 is odd and lies in [${f2}, ${2 * f1 - 3}].`,
        `Unique odd multiple of ${m} in this range is ${total}.`,
      ],
      hintsAr: [
        `هل العدد الكلي للأشخاص في الطابور زوجي أم فردي؟ (فردي!).`,
        `احصر العدد الكلي بين ${f2} و ${2 * f1 - 3}.`,
        `ابحث عن مضاعف فردي للعدد ${m} في هذا النطاق.`,
      ],
      hintsEn: [
        `Having an exact middle person means the total is odd.`,
        `Bound the total between ${f2} and ${2 * f1 - 3}.`,
        `Find the unique odd multiple of ${m}.`,
      ],
    };
  },
  solve(p) {
    const m = p.m as number;
    const f1 = p.f1 as number;
    const f2 = p.f2 as number;
    for (let pos = Math.ceil((f2 + 1) / 2); pos < f1; pos++) {
      if ((2 * pos - 1) % m === 0) {
        return p.mode === "authentic" ? String(pos) : String(2 * pos - 1);
      }
    }
    return "0";
  },
});

// Source: Kangaroo KSA 2023 Cadet Q30
const KSA_L4_T5_08 = makeKangarooTemplate({
  templateId: "KSA-L4-T5-08",
  axis: "NUM",
  points: 5,
  build(rng) {
    const mode = rng.bool() ? "authentic" : "parallel";
    const cases: { s7: number; s8: number; s9: number; targetAvg: number }[] =
      mode === "authentic"
        ? [
            { s7: 24, s8: 17, s9: 25, targetAvg: 22 }, // M=22, ans=24 (exact 2023 Q30!)
            { s7: 20, s8: 15, s9: 25, targetAvg: 20 }, // M=20, ans=22
            { s7: 19, s8: 22, s9: 13, targetAvg: 18 }, // M=18, ans=20
            { s7: 28, s8: 21, s9: 26, targetAvg: 25 }, // M=25, ans=27
            { s7: 16, s8: 19, s9: 13, targetAvg: 16 }, // M=16, ans=18
            { s7: 30, s8: 23, s9: 28, targetAvg: 27 }, // M=27, ans=29
          ]
        : [
            // Parallel mode: target average after 10 games is M + 1 (so min 10th score = 10*(M+1)+1 - (6M-1) - 3M = M + 12)
            { s7: 24, s8: 17, s9: 25, targetAvg: 23 }, // M=22, T=23 -> 231 - 131 - 66 = 34
            { s7: 20, s8: 15, s9: 25, targetAvg: 21 }, // M=20, T=21 -> 211 - 119 - 60 = 32
            { s7: 19, s8: 22, s9: 13, targetAvg: 19 }, // M=18, T=19 -> 191 - 107 - 54 = 30
            { s7: 28, s8: 21, s9: 26, targetAvg: 26 }, // M=25, T=26 -> 261 - 149 - 75 = 37
            { s7: 16, s8: 19, s9: 13, targetAvg: 17 }, // M=16, T=17 -> 171 - 95 - 48 = 28
            { s7: 21, s8: 16, s9: 20, targetAvg: 20 }, // M=19, T=20 -> 201 - 113 - 57 = 31
          ];
    const ch = rng.pick(cases);
    const sum3 = ch.s7 + ch.s8 + ch.s9;
    const M = sum3 / 3;
    const maxFirst6 = 6 * M - 1;
    const minTotal10 = 10 * ch.targetAvg + 1;
    const ans = minTotal10 - maxFirst6 - sum3;
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [ans - 2, ans - 1, ans + 1, ans + 2, ch.targetAvg],
      minAllowed: 12,
      maxAllowed: 50,
    });
    return {
      scenarioId: mode === "authentic" ? "authentic-2023-q30" : "parallel-higher-target",
      promptAr: `سجّل فريق رياضي ${ch.s7} نقطةً و ${ch.s8} نقطةً و ${ch.s9} نقطةً في المباريات السابعة والثامنة والتاسعة على الترتيب. إذا كان متوسط نقاط الفريق بعد 9 مباريات أعلى مما كان عليه بعد أول 6 مباريات، وكان متوسط نقاطه بعد 10 مباريات أكبر من ${ch.targetAvg}، فما أقل عدد صحيح من النقاط يمكن أن يكون الفريق قد سجّله في مباراته العاشرة؟`,
      promptEn: `A team scored ${ch.s7}, ${ch.s8}, and ${ch.s9} points in its 7th, 8th, and 9th games. Its average after 9 games was higher than after 6 games, and its average after 10 games was strictly greater than ${ch.targetAvg}. What is the smallest integer number of points they could have scored in the 10th game?`,
      visual: {
        component: "FunctionTable",
        rendererVersion: "1.0.0",
        ariaLabelAr: `جدول نقاط المباريات السابعة ${ch.s7} والثامنة ${ch.s8} والتاسعة ${ch.s9}`,
        preserveLtrCoordinates: true,
        data: {
          captionAr: "نقاط المباريات والمتوسط",
          captionEn: "Game Scores & Averages",
          headers: ["المباراة", "1–6", "7", "8", "9", "10"],
          rows: [["النقاط", `< ${6 * M}`, `${ch.s7}`, `${ch.s8}`, `${ch.s9}`, "?"]],
        },
      },
      options,
      correctOptionId,
      parameters: { mode, s7: ch.s7, s8: ch.s8, s9: ch.s9, targetAvg: ch.targetAvg },
      summaryAr: `متوسط المباريات (7–9) = ${M}، فمتوسط أول 6 مباريات أقل من ${M} وأقصى مجموع لها = ${maxFirst6}. ومجموع 10 مباريات على الأقل ${minTotal10}، إذن أقل نقاط للمباراة العاشرة = ${minTotal10} − ${maxFirst6} − ${sum3} = ${ans}.`,
      summaryEn: `Average of games 7–9 is ${M}, so first 6 games total at most ${maxFirst6}. 10-game total is at least ${minTotal10}, so game 10 ≥ ${minTotal10} − ${maxFirst6} − ${sum3} = ${ans}.`,
      stepsAr: [
        `متوسط المباريات السابعة والثامنة والتاسعة = (${ch.s7} + ${ch.s8} + ${ch.s9}) ÷ 3 = ${M}.`,
        `لكي يرتفع المتوسط بعد 9 مباريات يجب أن يكون مجموع أول 6 مباريات أقل من 6 × ${M} = ${6 * M}، أي على الأكثر ${maxFirst6}.`,
        `لكي يفوق متوسط 10 مباريات العدد ${ch.targetAvg} يجب أن يكون المجموع على الأقل 10 × ${ch.targetAvg} + 1 = ${minTotal10}.`,
        `إذن أقل نتيجة ممكنة للمباراة العاشرة = ${minTotal10} − ${maxFirst6} − ${sum3} = ${ans}.`,
      ],
      stepsEn: [
        `Games 7–9 average = ${M} (sum ${sum3}).`,
        `First 6 games sum ≤ 6×${M} − 1 = ${maxFirst6}.`,
        `All 10 games sum ≥ 10×${ch.targetAvg} + 1 = ${minTotal10}.`,
        `Min 10th game = ${minTotal10} − ${maxFirst6} − ${sum3} = ${ans}.`,
      ],
      hintsAr: [
        `احسب متوسط المباريات الثلاث (7، 8، 9) أولاً: يساوي ${M}.`,
        `لرفع المتوسط بعد إضافة ثلاث مباريات متوسطها ${M}، يجب أن يكون متوسط أول 6 مباريات أقل من ${M}.`,
        `اجعل مجموع أول 6 مباريات أكبر ما يمكن (${maxFirst6}) واجعل مجموع 10 مباريات أصغر ما يمكن (${minTotal10}).`,
      ],
      hintsEn: [
        `Compute the average of games 7, 8, and 9 (${M}).`,
        `First 6 games must have average < ${M}, so sum ≤ ${maxFirst6}.`,
        `Subtract ${maxFirst6} and ${sum3} from ${minTotal10}.`,
      ],
    };
  },
  solve(p) {
    const sum3 = (p.s7 as number) + (p.s8 as number) + (p.s9 as number);
    const M = sum3 / 3;
    const maxFirst6 = 6 * M - 1;
    const minTotal10 = 10 * (p.targetAvg as number) + 1;
    return String(minTotal10 - maxFirst6 - sum3);
  },
});

// Source: Kangaroo KSA 2022 Cadet Q30 & 2022 Cadet Q21
const KSA_L4_T5_09 = makeKangarooTemplate({
  templateId: "KSA-L4-T5-09",
  axis: "NUM",
  points: 5,
  build(rng) {
    const mode = rng.bool() ? "authentic" : "parallel";
    if (mode === "authentic") {
      // 2022 Q30: K kangaroos across P parks; in each park, kangaroos = sum of koalas in all OTHER parks -> total koalas = K / (P - 1)
      const cases: [number, number][] = [
        [2022, 7], // 337 (exact 2022 Q30!)
        [2025, 6], // 405
        [1800, 7], // 300
        [1440, 9], // 180
        [1500, 6], // 300 -> use [1260, 8] => 180 -> use [1680, 8] => 240
        [1680, 8], // 240
        [2024, 9], // 253
      ];
      const [K, P] = rng.pick(cases);
      const ans = K / (P - 1);
      const { options, correctOptionId } = buildFiveNumericOptions({
        rng,
        correct: ans,
        pedagogicalDistractors: [Math.floor(K / P), ans * 2, ans - 20, ans + 30, K],
        minAllowed: 50,
        maxAllowed: 2100,
      });
      return {
        scenarioId: "authentic-2022-q30",
        promptAr: `تعيش مجموعة من حيوانات الكوالا مع ${K} كنغراً في ${P} منتزهات. في كل منتزه يكون عدد حيوانات الكنغر مساوياً لمجموع حيوانات الكوالا في المنتزهات الأخرى كلها. كم العدد الكلي لحيوانات الكوالا في المنتزهات الـ ${P}؟`,
        promptEn: `There are ${K} kangaroos and some koalas living across ${P} parks. In each park, the number of kangaroos equals the total number of koalas in all the OTHER parks. How many koalas live in the ${P} parks in total?`,
        visual: {
          component: "MathCard",
          rendererVersion: "1.0.0",
          ariaLabelAr: `${K} كنغراً في ${P} منتزهات وكل منتزه به كناغر بعدد كوالا المنتزهات الأخرى`,
          preserveLtrCoordinates: true,
          data: {
            badgeAr: "الكناغر والكوالا في المنتزهات",
            badgeEn: "Kangaroos & Koalas Across Parks",
            lines: [
              `عدد المنتزهات = ${P}  |  الكناغر = ${K}`,
              `(${P} − 1) × مجموع الكوالا = ${K}`,
            ],
          },
        },
        options,
        correctOptionId,
        parameters: { mode, K, P },
        summaryAr: `عند جمع معادلات المنتزهات الـ ${P} يظهر عدد الكوالا في كل منتزه (${P} − 1) مرات، إذن (${P} − 1) × الكوالا = ${K}، ومنه مجموع الكوالا = ${ans}.`,
        summaryEn: `Summing across all ${P} parks counts each park's koalas ${P - 1} times, so (${P - 1}) × (total koalas) = ${K} ⇒ ${ans}.`,
        stepsAr: [
          `في كل منتزه: كناغر المنتزه = مجموع الكوالا الكلي − كوالا هذا المنتزه.`,
          `بجمع المعادلات للمنتزهات الـ ${P}: مجموع الكناغر = (${P} − 1) × مجموع الكوالا.`,
          `إذن مجموع الكوالا = ${K} ÷ ${P - 1} = ${ans}.`,
        ],
        stepsEn: [
          `In park i: kangaroos_i = (Total koalas) − koalas_i.`,
          `Summing over all ${P} parks gives ${K} = ${P - 1} × (Total koalas).`,
          `Total koalas = ${K} / ${P - 1} = ${ans}.`,
        ],
        hintsAr: [
          `اجمع عدد الكناغر في جميع المنتزهات الـ ${P}.`,
          `كم مرة سيظهر عدد الكوالا في المنتزه الأول داخل هذا المجموع؟ (${P - 1} مرات!).`,
          `اقسم ${K} على (${P} − 1).`,
        ],
        hintsEn: [
          `Sum the equation over all ${P} parks.`,
          `Each park's koalas appear in the other ${P - 1} equations.`,
          `Divide ${K} by ${P - 1}.`,
        ],
      };
    }

    // Parallel mode (2022 Q21): 3x3 table where all four 2x2 squares have equal sum -> TL + BR = TR + BL
    const cases: [number, number, number][] = [
      // [TL, TR, BR] -> BL = TL + BR - TR
      [2, 4, 3], // 1 (exact 2022 Q21!)
      [5, 7, 6], // 4
      [3, 8, 9], // 4
      [6, 5, 7], // 8
      [4, 9, 8], // 3
      [7, 6, 5], // 6
    ];
    const [TL, TR, BR] = rng.pick(cases);
    const BL = TL + BR - TR;
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: BL,
      pedagogicalDistractors: [BL - 1, BL + 1, BL + 2, TR, TL + TR - BR],
      minAllowed: 0,
      maxAllowed: 15,
    });
    return {
      scenarioId: "parallel-2022-q21",
      promptAr: `تريد جنى كتابة أعداد في خلايا جدول 3 × 3 بحيث يتساوى مجموع الأعداد الأربعة في كل مربع 2 × 2 داخل الجدول. إذا كانت الأعداد في ثلاث خلايا ركنية هي ${TL} (أعلى اليسار) و ${TR} (أعلى اليمين) و ${BR} (أسفل اليمين)، فما العدد الذي يجب كتابته في الخلية الركنية الرابعة (أسفل اليسار)؟`,
      promptEn: `Janna fills a 3 × 3 grid so all four 2 × 2 subsquares have the same sum. Three corners are ${TL} (top-left), ${TR} (top-right), and ${BR} (bottom-right). What number goes in the bottom-left corner?`,
      visual: {
        component: "FunctionTable",
        rendererVersion: "1.0.0",
        ariaLabelAr: `جدول 3 في 3 أركانه ${TL} و ${TR} و ${BR} وعلامة استفهام`,
        preserveLtrCoordinates: true,
        data: {
          captionAr: "جدول 3×3 بمربعات 2×2 متساوية المجموع",
          captionEn: "3×3 Equal 2×2 Sums",
          headers: ["ع1", "ع2", "ع3"],
          rows: [
            [`${TL}`, "", `${TR}`],
            ["", "", ""],
            ["?", "", `${BR}`],
          ],
        },
      },
      options,
      correctOptionId,
      parameters: { mode, TL, TR, BR },
      summaryAr: `من تساوي مربعي 2 × 2 العلويين والسفليين ينتج أن مجموع الركنين المتقابلين قطرياً متساوٍ: ${TL} + ${BR} = ${TR} + ?، ومنه ? = ${BL}.`,
      summaryEn: `Comparing the top and bottom pairs of 2 × 2 squares yields TL + BR = TR + BL, so BL = ${TL} + ${BR} − ${TR} = ${BL}.`,
      stepsAr: [
        `بتساوي المربعين العلويين (الأيسر والأيمن) وحذف الخليتين المشتركتين بينهما: ${TL} + a = ${TR} + b.`,
        `بتساوي المربعين السفليين وحذف الخليتين المشتركتين بينهما: ? + a = ${BR} + b.`,
        `بطرح المعادلتين نجد ${TL} − ? = ${TR} − ${BR}، إذن ? = ${TL} + ${BR} − ${TR} = ${BL}.`,
      ],
      stepsEn: [
        `Top two 2×2 squares give ${TL} + a = ${TR} + b.`,
        `Bottom two 2×2 squares give ? + a = ${BR} + b.`,
        `Subtracting gives ? = ${TL} + ${BR} − ${TR} = ${BL}.`,
      ],
      hintsAr: [
        `قارن المربع 2 × 2 العلوي الأيسر بالمربع 2 × 2 العلوي الأيمن؛ ما الخليتان المشتركتان بينهما؟`,
        `افعل الشيء نفسه للمربعين السفليين 2 × 2.`,
        `استنتج أن مجموع الركنين المتقابلين قطرياً متساوٍ: ${TL} + ${BR} = ${TR} + ?`,
      ],
      hintsEn: [
        `Cancel the 2 shared cells between the top-left and top-right 2×2 squares.`,
        `Do the same for the bottom-left and bottom-right 2×2 squares.`,
        `Conclude TL + BR = TR + BL.`,
      ],
    };
  },
  solve(p) {
    if (p.mode === "authentic") {
      return String((p.K as number) / ((p.P as number) - 1));
    }
    return String((p.TL as number) + (p.BR as number) - (p.TR as number));
  },
});

// Source: Kangaroo KSA 2022 Cadet Q25 & 2025 Cadet Q26
const KSA_L4_T5_10 = makeKangarooTemplate({
  templateId: "KSA-L4-T5-10",
  axis: "SPA",
  points: 5,
  build(rng) {
    const mode = rng.bool() ? "authentic" : "parallel";
    if (mode === "authentic") {
      // 2022 Q25: Two identical bricks glued in 3 ways -> S1, S2, S3 -> single brick surface area = (S1+S2+S3)/5
      const bricks: [number, number, number][] = [
        // dimensions [x, y, z] -> faces A=xy, B=yz, C=xz, S = 2(A+B+C)
        [3, 3, 6], // A=9,B=18,C=18 -> wait let's match 72,96,102: 2(A+B+C)=54 => A+B+C=27; 2S-2A=72=>A=18,B=6,C=3! (dims 6x3x1!)
        [6, 3, 1], // S=54; S1=72, S2=96, S3=102 (exact 2022 Q25!)
        [5, 4, 2], // A=20,B=8,C=10, S=76; 112, 132, 136
        [6, 4, 2], // A=24,B=8,C=12, S=88; 128, 152, 160
        [4, 3, 2], // A=12,B=6,C=8, S=52; 80, 88, 92
        [5, 3, 2], // A=15,B=6,C=10, S=62; 94, 104, 112
        [8, 3, 2], // A=24,B=6,C=16, S=92; 136, 152, 172
      ];
      // Skip index 0 and pick from exact 6 distinct bricks
      const [x, y, z] = rng.pick(bricks.slice(1));
      const A = x * y;
      const B = y * z;
      const C = x * z;
      const S = 2 * (A + B + C);
      const areas = [2 * S - 2 * A, 2 * S - 2 * B, 2 * S - 2 * C].sort((u, v) => u - v);
      const [s1, s2, s3] = areas;
      const { options, correctOptionId } = buildFiveNumericOptions({
        rng,
        correct: S,
        pedagogicalDistractors: [S - 6, S - 2, S + 6, S + 4, Math.round(s1 / 2)],
        minAllowed: 24,
        maxAllowed: 130,
      });
      return {
        scenarioId: "authentic-2022-q25",
        promptAr: `لدى عامل بناء قالبان متطابقان من الطوب على شكل متوازي مستطيلات. وضعهما جنباً إلى جنب بثلاث طرق مختلفة (في كل مرة يلصق وجهين متطابقين)، فحصل على ثلاثة مجسمات مساحاتها الكلية ${s1} و ${s2} و ${s3}. ما المساحة الكلية للسطح الخارجي لقالب الطوب الواحد؟`,
        promptEn: `A builder places two identical rectangular bricks side by side in three different ways, obtaining solids with surface areas ${s1}, ${s2}, and ${s3}. What is the surface area of a single brick?`,
        visual: {
          component: "MathCard",
          rendererVersion: "1.0.0",
          ariaLabelAr: `مساحات ثلاث طرق لإلصاق قالبين متطابقين هي ${s1} و ${s2} و ${s3}`,
          preserveLtrCoordinates: true,
          data: {
            badgeAr: "مساحة سطح قالب الطوب",
            badgeEn: "Brick Surface Area",
            lines: [
              `المساحات الثلاث: ${s1} ، ${s2} ، ${s3}`,
              "مساحة القالب الواحد = ?",
            ],
          },
        },
        options,
        correctOptionId,
        parameters: { mode, s1, s2, s3 },
        summaryAr: `إذا كانت مساحة القالب S، فإن مساحات الطرق الثلاث هي (2S − 2A) و (2S − 2B) و (2S − 2C)، ومجموعها 6S − S = 5S = ${s1 + s2 + s3}، إذن S = ${S}.`,
        summaryEn: `Summing (2S − 2A) + (2S − 2B) + (2S − 2C) gives 6S − S = 5S = ${s1 + s2 + s3}, so S = ${S}.`,
        stepsAr: [
          `عند إلصاق قالبين عبر الوجه A تختفي مساحته مرتين فتصبح المساحة 2S − 2A.`,
          `بجمع المعادلات الثلاث: (2S − 2A) + (2S − 2B) + (2S − 2C) = 6S − 2(A + B + C) = 5S.`,
          `إذن 5S = ${s1} + ${s2} + ${s3} = ${s1 + s2 + s3}، ومنه S = ${S}.`,
        ],
        stepsEn: [
          `Gluing along face A gives 2S − 2A (and similarly for B and C).`,
          `Sum of all three = 6S − 2(A+B+C) = 5S = ${s1 + s2 + s3}.`,
          `Divide by 5: S = ${S}.`,
        ],
        hintsAr: [
          `مساحة القالب الواحد هي S = 2(A + B + C).`,
          `كم وجهاً يختفي في كل طريقة من الطرق الثلاث؟ وجهان متطابقان!`,
          `اجمع المساحات الثلاث (${s1} + ${s2} + ${s3}) واقسم الناتج على 5.`,
        ],
        hintsEn: [
          `One brick has surface area S = 2(A + B + C).`,
          `Gluing hides 2A, 2B, or 2C respectively.`,
          `Add ${s1} + ${s2} + ${s3} and divide by 5.`,
        ],
      };
    }

    // Parallel mode (2025 Q26): Cuboid height reduced by h cm -> surface area drops by dS cm^2 and becomes a cube -> original volume
    const cases: [number, number][] = [
      // [cube side s, height cut h] -> dS = 4*s*h, vol = s*s*(s+h)
      [5, 3], // dS=60, vol=200 (exact 2025 Q26!)
      [4, 3], // dS=48, vol=112
      [6, 2], // dS=48, vol=288
      [5, 4], // dS=80, vol=225
      [6, 4], // dS=96, vol=360
      [4, 5], // dS=80, vol=144
    ];
    const [s, h] = rng.pick(cases);
    const dS = 4 * s * h;
    const vol = s * s * (s + h);
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: vol,
      pedagogicalDistractors: [s * s * s, s * s * h, vol + 25, vol - 25, vol + 50],
      minAllowed: 40,
      maxAllowed: 450,
      formatAr: (v) => `${v} سم³`,
      formatEn: (v) => `${v} cm³`,
    });
    return {
      scenarioId: "parallel-2025-q26",
      promptAr: `عندما يقل ارتفاع متوازي مستطيلات بمقدار ${h} سم، تقل مساحة سطحه بمقدار ${dS} سم² ويصبح الشكل الناتج مكعباً. ما حجم متوازي المستطيلات الأصلي بالسنتيمتر المكعب؟`,
      promptEn: `When the height of a cuboid is reduced by ${h} cm, its surface area decreases by ${dS} cm² and the resulting shape is a cube. What is the volume of the original cuboid in cm³?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `إنقاص ارتفاع متوازي مستطيلات بمقدار ${h} سم ينقص مساحته ${dS} سم مربع ليصبح مكعباً`,
        preserveLtrCoordinates: true,
        data: {
          badgeAr: "حجم متوازي المستطيلات الأصلي",
          badgeEn: "Original Cuboid Volume",
          lines: [
            `Δالارتفاع = −${h} سم  ←  Δالمساحة = −${dS} سم²`,
            "الناتج مكعب  |  الحجم الأصلي = ?",
          ],
        },
      },
      options,
      correctOptionId,
      parameters: { mode, h, dS },
      summaryAr: `القاعدة مربعة طول ضلعها s، والنقص في المساحة الجانبية 4sh = ${dS} ← s = ${s} سم. إذن الأبعاد الأصلية ${s} × ${s} × ${s + h} وحجمها ${vol} سم³.`,
      summaryEn: `The square base has side s satisfying 4sh = ${dS} ⇒ s = ${s} cm. Original dimensions are ${s} × ${s} × ${s + h}, volume = ${vol} cm³.`,
      stepsAr: [
        `لأن الشكل الناتج مكعب، فإن قاعدة متوازي المستطيلات مربعة طول ضلعها s.`,
        `النقص في المساحة يقع على الأوجه الجانبية الأربعة فقط: 4 × s × ${h} = ${dS} ← s = ${s} سم.`,
        `الارتفاع الأصلي = ${s} + ${h} = ${s + h} سم، والحجم الأصلي = ${s} × ${s} × ${s + h} = ${vol} سم³.`,
      ],
      stepsEn: [
        `The cube has side s, so the lateral area lost is 4 × s × ${h} = ${dS} ⇒ s = ${s} cm.`,
        `Original height = ${s + h} cm.`,
        `Original volume = ${s} × ${s} × ${s + h} = ${vol} cm³.`,
      ],
      hintsAr: [
        `القاعدة العلوية تبقى مساحتها كما هي عند قصّ شريحة أفقية!`,
        `الفرق ${dS} سم² يساوي محيط القاعدة (4s) × الارتفاع المقصوص (${h}).`,
        `بعد إيجاد s = ${s} سم، احسب الحجم s × s × (s + ${h}).`,
      ],
      hintsEn: [
        `Top and bottom faces don't change area when slicing horizontally.`,
        `Solve 4 × s × ${h} = ${dS} for cube side s.`,
        `Compute s² × (s + ${h}).`,
      ],
    };
  },
  solve(p) {
    if (p.mode === "authentic") {
      return String(((p.s1 as number) + (p.s2 as number) + (p.s3 as number)) / 5);
    }
    const h = p.h as number;
    const dS = p.dS as number;
    const s = dS / (4 * h);
    return String(s * s * (s + h));
  },
});

// Source: Kangaroo KSA 2022 Cadet Q28 & 2021 Cadet Q21
const KSA_L4_T5_11 = makeKangarooTemplate({
  templateId: "KSA-L4-T5-11",
  axis: "NUM",
  points: 5,
  build(rng) {
    const mode = rng.bool() ? "authentic" : "parallel";
    if (mode === "authentic") {
      // 2022 Q28: Insert point between every 2 adjacent points, repeated r more times (k = r+1 rounds) -> F = 2^k*(n-1)+1
      const cases: [number, number][] = [
        // [initial n, total rounds k]
        [15, 4], // F = 225 (exact 2022 Q28!)
        [12, 4], // F = 177
        [17, 3], // F = 129
        [21, 3], // F = 161
        [10, 5], // F = 289
        [19, 4], // F = 289 -> use [16, 4] => F = 241
        [16, 4], // F = 241
      ];
      const [n, k] = rng.pick(cases);
      const F = Math.pow(2, k) * (n - 1) + 1;
      const { options, correctOptionId } = buildFiveNumericOptions({
        rng,
        correct: n,
        pedagogicalDistractors: [n - 1, n + 1, n - 3, n + 5, n - 5],
        minAllowed: 4,
        maxAllowed: 35,
      });
      return {
        scenarioId: "authentic-2022-q28",
        promptAr: `على خط مستقيم عدة نقاط. رسم راشد نقطةً إضافيةً بين كل نقطتين متجاورتين، ثم كرّر هذه العملية ${k - 1} مرات أخرى (أي ${k} مرات إجمالاً)، فأصبح على المستقيم ${F} نقطةً. كم كان عدد النقاط المرسومة في البداية؟`,
        promptEn: `Several points are marked on a line. Rashed marks a new point between every two adjacent points, then repeats this process ${k - 1} more times (${k} rounds total), ending with ${F} points. How many points were there initially?`,
        visual: {
          component: "MathCard",
          rendererVersion: "1.0.0",
          ariaLabelAr: `تكرار إضافة نقطة بين كل نقطتين ${k} مرات ليصبح العدد ${F}`,
          preserveLtrCoordinates: true,
          data: {
            badgeAr: "تضاعف الفترات على المستقيم",
            badgeEn: "Repeated Point Insertion",
            lines: [
              `بعد ${k} جولات = ${F} نقطة`,
              `عدد الفترات يتضاعف × 2 كل جولة`,
            ],
          },
        },
        options,
        correctOptionId,
        parameters: { mode, k, F },
        summaryAr: `في كل جولة يتضاعف عدد الفترات (عدد النقاط − 1)، إذن 2^${k} × (n − 1) = ${F - 1} ← n − 1 = ${n - 1} ← n = ${n}.`,
        summaryEn: `Each round doubles the number of intervals (points − 1), so 2^${k}·(n − 1) = ${F - 1} ⇒ n = ${n}.`,
        stepsAr: [
          `عدد الفترات النهائية = ${F} − 1 = ${F - 1} فترةً.`,
          `تضاعف عدد الفترات ${k} مرات (ضرب في ${Math.pow(2, k)})، إذن الفترات الابتدائية = ${F - 1} ÷ ${Math.pow(2, k)} = ${n - 1}.`,
          `عدد النقاط الابتدائية = ${n - 1} + 1 = ${n}.`,
        ],
        stepsEn: [
          `Final intervals = ${F} − 1 = ${F - 1}.`,
          `Initial intervals = ${F - 1} / ${Math.pow(2, k)} = ${n - 1}.`,
          `Initial points = ${n - 1} + 1 = ${n}.`,
        ],
        hintsAr: [
          `ركّز على عدد القطع (الفترات) بين النقاط لا على النقاط نفسها!`,
          `إذا كان عدد النقاط n فعدد الفترات n − 1، وفي كل جولة يتضاعف عدد الفترات.`,
          `اقسم (${F} − 1) على ${Math.pow(2, k)} ثم أضف 1.`,
        ],
        hintsEn: [
          `Track intervals (= points − 1) instead of points.`,
          `Each round doubles the number of intervals.`,
          `Divide (${F} − 1) by 2^${k} and add 1.`,
        ],
      };
    }

    // Parallel mode (2021 Q21): Positive fraction numerator +p%, new fraction = m times original -> denominator decrease % = 100 - (100+p)/m
    const cases: [number, number][] = [
      // [numInc p%, factor m]
      [40, 2], // 30% (exact 2021 Q21!)
      [20, 2], // 40%
      [60, 2], // 20%
      [50, 2], // 25%
      [50, 3], // 50%
      [80, 3], // 40% -> use [20, 3] => 60%
      [20, 3], // 60%
    ];
    const [pInc, m] = rng.pick(cases);
    const ans = 100 - (100 + pInc) / m;
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [10, 20, 30, 40, 50, 60].filter((v) => v !== ans),
      minAllowed: 10,
      maxAllowed: 80,
      formatAr: (v) => `${v}%`,
      formatEn: (v) => `${v}%`,
    });
    return {
      scenarioId: "parallel-2021-q21",
      promptAr: `لدينا كسر موجب بسطه ومقامه موجبان. زيدَ بسط الكسر بنسبة ${pInc}%. بأي نسبة مئوية يجب أن ينقص المقام ليصبح الكسر الجديد مساوياً ${m === 2 ? "ضعف" : `${m} أمثال`} الكسر الأصلي؟`,
      promptEn: `The numerator of a positive fraction is increased by ${pInc}%. By what percentage must the denominator be decreased so that the new fraction is ${m} times the original?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `كسر يزيد بسطه ${pInc} بالمئة ويصبح ${m} أمثال الكسر الأصلي`,
        preserveLtrCoordinates: true,
        data: {
          badgeAr: "تغيير بسط الكسر ومقامه",
          badgeEn: "Scaling a Fraction",
          lines: [
            `(${100 + pInc}% · a) ÷ ((100 − x)% · b) = ${m} · (a/b)`,
            "x = ?%",
          ],
        },
      },
      options,
      correctOptionId,
      parameters: { mode, pInc, m },
      summaryAr: `البسط الجديد ${100 + pInc}%؛ ولكي تصبح النسبة ${m} يجب أن يصبح المقام الجديد (${100 + pInc}) ÷ ${m} = ${(100 + pInc) / m}%، أي ينقص بنسبة ${ans}%.`,
      summaryEn: `New numerator is ${100 + pInc}%; for ratio ${m}, new denominator must be ${(100 + pInc) / m}%, a decrease of ${ans}%.`,
      stepsAr: [
        `بعد الزيادة يصبح البسط الجديد ${100 + pInc}% من البسط الأصلي.`,
        `نريد (البسط الجديد ÷ المقام الجديد) = ${m}، إذن المقام الجديد = ${100 + pInc}% ÷ ${m} = ${(100 + pInc) / m}%.`,
        `نسبة نقص المقام = 100% − ${(100 + pInc) / m}% = ${ans}%.`,
      ],
      stepsEn: [
        `New numerator = ${100 + pInc}%.`,
        `New denominator = ${100 + pInc}% / ${m} = ${(100 + pInc) / m}%.`,
        `Decrease = 100% − ${(100 + pInc) / m}% = ${ans}%.`,
      ],
      hintsAr: [
        `افترض الكسر الأصلي 100/100 = 1.`,
        `البسط الجديد هو ${100 + pInc}، ونريد أن يساوي الكسر الجديد ${m}.`,
        `أوجد المقام الجديد (${100 + pInc} ÷ ${m}) واطرحه من 100.`,
      ],
      hintsEn: [
        `Start with the fraction 100/100 = 1.`,
        `New numerator is ${100 + pInc}; divide by ${m} for the new denominator.`,
        `Subtract the new denominator from 100.`,
      ],
    };
  },
  solve(p) {
    if (p.mode === "authentic") {
      return String(((p.F as number) - 1) / Math.pow(2, p.k as number) + 1);
    }
    return String(100 - (100 + (p.pInc as number)) / (p.m as number));
  },
});

// Source: Kangaroo KSA 2021 Cadet Q24 & 2021 Cadet Q28
const KSA_L4_T5_12 = makeKangarooTemplate({
  templateId: "KSA-L4-T5-12",
  axis: "LOG",
  points: 5,
  build(rng) {
    const mode = rng.bool() ? "authentic" : "parallel";
    if (mode === "authentic") {
      // 2021 Q24: 4 colors (g, r, b, y), any a has >=1 green, any b >=1 red, any c >=1 blue, any d >=1 yellow -> max = (a+b+c+d-4)/3
      const counts: [number, number, number, number][] = [
        [3, 5, 8, 13], // T=29, thresholds 27,25,22,17 (exact 2021 Q24!)
        [4, 6, 9, 12], // T=31, thresholds 28,26,23,20
        [5, 7, 10, 14], // T=36, thresholds 32,30,27,23
        [3, 6, 7, 11], // T=27, thresholds 25,22,21,17
        [4, 8, 11, 15], // T=38, thresholds 35,31,28,24
        [6, 7, 9, 13], // T=35, thresholds 30,29,27,23
      ];
      const [g, r, b, y] = rng.pick(counts);
      const T = g + r + b + y;
      const a = T - g + 1;
      const bT = T - r + 1;
      const c = T - b + 1;
      const d = T - y + 1;
      const { options, correctOptionId } = buildFiveNumericOptions({
        rng,
        correct: T,
        pedagogicalDistractors: [a, T + 2, T - 2, 3 * T, a + bT],
        minAllowed: 15,
        maxAllowed: 130,
      });
      return {
        scenarioId: "authentic-2021-q24",
        promptAr: `يحوي صندوق كرات خضراء وحمراء وزرقاء وصفراء فقط. يوجد دائماً كرة خضراء واحدة على الأقل بين أي ${a} كرةً تُختار، وكرة حمراء على الأقل بين أي ${bT} كرةً، وكرة زرقاء على الأقل بين أي ${c} كرةً، وكرة صفراء على الأقل بين أي ${d} كرةً. ما أكبر عدد ممكن من الكرات في الصندوق؟`,
        promptEn: `A box contains only green, red, blue, and yellow balls. Any ${a} chosen balls include ≥1 green; any ${bT} include ≥1 red; any ${c} include ≥1 blue; and any ${d} include ≥1 yellow. What is the largest possible number of balls in the box?`,
        visual: {
          component: "MathCard",
          rendererVersion: "1.0.0",
          ariaLabelAr: `قيود الألوان الأربعة في الصندوق: ${a} و ${bT} و ${c} و ${d}`,
          preserveLtrCoordinates: true,
          data: {
            badgeAr: "مبدأ برج الحمام للألوان الأربعة",
            badgeEn: "Four-Color Pigeonhole Bound",
            lines: [
              `r+b+y ≤ ${a - 1}  |  g+b+y ≤ ${bT - 1}`,
              `g+r+y ≤ ${c - 1}  |  g+r+b ≤ ${d - 1}`,
            ],
          },
        },
        options,
        correctOptionId,
        parameters: { mode, a, bT, c, d },
        summaryAr: `مجموع الكرات غير الخضراء ≤ ${a - 1} وهكذا لبقية الألوان؛ بجمع المتباينات الأربع نجد 3(المجموع) ≤ ${3 * T}، إذن أكبر عدد ممكن هو ${T} كرةً.`,
        summaryEn: `Summing the four complementary bounds gives 3(g + r + b + y) ≤ ${3 * T}, so max total = ${T}.`,
        stepsAr: [
          `وجود خضراء بين أي ${a} كرةً يعني أن عدد الكرات غير الخضراء ≤ ${a - 1}، وبالمثل لبقية الألوان: ≤ ${bT - 1}، ≤ ${c - 1}، ≤ ${d - 1}.`,
          `بجمع المتباينات الأربع يظهر كل لون 3 مرات: 3 × (المجموع) ≤ ${(a - 1) + (bT - 1) + (c - 1) + (d - 1)} = ${3 * T}.`,
          `بالقسمة على 3 نجد المجموع ≤ ${T} (ويتحقق فعلياً عند الأعداد ${g}، ${r}، ${b}، ${y}).`,
        ],
        stepsEn: [
          `Non-green ≤ ${a - 1}, non-red ≤ ${bT - 1}, non-blue ≤ ${c - 1}, non-yellow ≤ ${d - 1}.`,
          `Adding all four: 3·Total ≤ ${3 * T}.`,
          `Dividing by 3 gives Total ≤ ${T}.`,
        ],
        hintsAr: [
          `إذا كانت أي ${a} كرةً تضم كرةً خضراء، فما أقصى عدد ممكن للكرات غير الخضراء؟ (${a - 1}).`,
          `اكتب أربع متباينات متشابهة واجمعها معاً.`,
          `اقسم مجموع الحدود العليا على 3.`,
        ],
        hintsEn: [
          `If any ${a} balls contain a green ball, there are at most ${a - 1} non-green balls.`,
          `Write all 4 inequalities and add them.`,
          `Divide the sum by 3.`,
        ],
      };
    }

    // Parallel mode (2021 Q28): Knights & Knaves paired by a judge -> count {knave, knave} pairs
    const cases: { knights: number; knaves: number; calledKnaves: number }[] = [
      { knights: 21, knaves: 2000, calledKnaves: 20 }, // 1010 pairs -> 10 mixed, 5 KK, 995 NN (exact 2021 Q28!)
      { knights: 17, knaves: 1000, calledKnaves: 16 }, // 508 pairs -> 8 mixed, 4 KK, 496 NN
      { knights: 25, knaves: 1200, calledKnaves: 20 }, // 612 pairs -> 10 mixed, 7 KK, 595 NN
      { knights: 19, knaves: 800, calledKnaves: 12 }, // 409 pairs -> 6 mixed, 6 KK, 397 NN
      { knights: 23, knaves: 600, calledKnaves: 16 }, // 311 pairs -> 8 mixed, 7 KK, 296 NN
      { knights: 15, knaves: 400, calledKnaves: 12 }, // 207 pairs -> 6 mixed, 4 KK, 197 NN
    ];
    const ch = rng.pick(cases);
    const totalPop = ch.knights + ch.knaves;
    const pairedPop = totalPop - 1;
    const totalPairs = pairedPop / 2;
    const calledKnights = pairedPop - ch.calledKnaves;
    const mixedPairs = ch.calledKnaves / 2;
    // Since mixedPairs is even and KK pairs use even knights, active knights must be even (= ch.knights - 1 since ch.knights is odd!)
    const activeKnights = ch.knights % 2 === 1 ? ch.knights - 1 : ch.knights;
    const kkPairs = (activeKnights - mixedPairs) / 2;
    const nnPairs = totalPairs - mixedPairs - kkPairs;
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: nnPairs,
      pedagogicalDistractors: [nnPairs - 15, nnPairs - 10, nnPairs - 5, nnPairs + 5, totalPairs - mixedPairs],
      minAllowed: 100,
      maxAllowed: 1100,
    });
    return {
      scenarioId: "parallel-2021-q28",
      promptAr: `يوجد في بلدة ${ch.knights} فارساً يقولون الحقيقة دائماً و ${ch.knaves} محتالاً يكذبون دائماً. قسّم القاضي ${pairedPop} شخصاً من هؤلاء الـ ${totalPop} إلى ${totalPairs} زوجاً، ووصف كل شخص زميله في الزوج بأنه فارس أو محتال، فتم وصف ${calledKnights} شخصاً بأنهم فرسان و ${ch.calledKnaves} شخصاً بأنهم محتالون. كم عدد الأزواج التي تضم محتالَين فقط؟`,
      promptEn: `A town has ${ch.knights} knights (always truthful) and ${ch.knaves} knaves (always lie). A judge divides ${pairedPop} of the ${totalPop} people into ${totalPairs} pairs; each describes their partner. In total ${calledKnights} were called knights and ${ch.calledKnaves} were called knaves. How many {knave, knave} pairs were there?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `${ch.knights} فارساً و ${ch.knaves} محتالاً في ${totalPairs} زوجاً ووصف ${ch.calledKnaves} بأنهم محتالون`,
        preserveLtrCoordinates: true,
        data: {
          badgeAr: "الفرسان والمحتالون في أزواج",
          badgeEn: "Knights & Knaves Pairs",
          lines: [
            `الأزواج = ${totalPairs}  |  وُصفوا محتالين = ${ch.calledKnaves}`,
            `{فارس، محتال} → كلاهما يُوصف محتالاً`,
          ],
        },
      },
      options,
      correctOptionId,
      parameters: { mode, knights: ch.knights, knaves: ch.knaves, calledKnaves: ch.calledKnaves },
      summaryAr: `الزوج المختلط {فارس، محتال} فقط ينتج وصفَي «محتال»، إذن يوجد ${mixedPairs} زوجاً مختلطاً (${mixedPairs} فارساً). يبقى عدد زوجي من الفرسان للحضور وهو ${activeKnights} (غاب فارس واحد)، أي ${kkPairs} أزواج {فارس، فارس}، ويتبقى ${nnPairs} زوجاً {محتال، محتال}.`,
      summaryEn: `Only {knight, knave} pairs yield "knave" labels (2 each), giving ${mixedPairs} mixed pairs. Remaining knights must be even (${activeKnights} present), giving ${kkPairs} {K,K} pairs and ${nnPairs} {N,N} pairs.`,
      stepsAr: [
        `في {فارس، فارس} و {محتال، محتال} يصف كل منهما الآخر بأنه فارس؛ فقط {فارس، محتال} ينتج وصف «محتال» مرتين.`,
        `إذن عدد الأزواج المختلطة = ${ch.calledKnaves} ÷ 2 = ${mixedPairs}، وتضم ${mixedPairs} فارساً.`,
        `بقية الفرسان في أزواج {فارس، فارس} (عدد زوجي)، إذن الفرسان الحاضرون = ${activeKnights} وعدد أزواج {فارس، فارس} = (${activeKnights} − ${mixedPairs}) ÷ 2 = ${kkPairs}.`,
        `أزواج {محتال، محتال} = ${totalPairs} − ${mixedPairs} − ${kkPairs} = ${nnPairs}.`,
      ],
      stepsEn: [
        `Mixed {K,N} pairs = ${ch.calledKnaves}/2 = ${mixedPairs}.`,
        `Remaining knights form {K,K} pairs, so present knights = ${activeKnights} (even), giving ${kkPairs} {K,K} pairs.`,
        `{N,N} pairs = ${totalPairs} − ${mixedPairs} − ${kkPairs} = ${nnPairs}.`,
      ],
      hintsAr: [
        `في أي نوع من الأزواج يصف الشخصان بعضهما بأنهما «محتالان»؟ فقط {فارس، محتال}!`,
        `اقسم ${ch.calledKnaves} على 2 لمعرفة عدد الأزواج المختلطة.`,
        `لاحظ زوجية عدد الفرسان الحاضرين لاستنتاج أن الغائب الوحيد كان فارساً.`,
      ],
      hintsEn: [
        `Only {knight, knave} pairs call each other "knave".`,
        `Divide ${ch.calledKnaves} by 2 for the number of mixed pairs.`,
        `Use parity to deduce the 1 absent person must be a knight.`,
      ],
    };
  },
  solve(p) {
    if (p.mode === "authentic") {
      return String(((p.a as number) + (p.bT as number) + (p.c as number) + (p.d as number) - 4) / 3);
    }
    const knights = p.knights as number;
    const knaves = p.knaves as number;
    const calledKnaves = p.calledKnaves as number;
    const totalPairs = (knights + knaves - 1) / 2;
    const mixed = calledKnaves / 2;
    const activeKnights = (knights - mixed) % 2 === 0 ? knights : knights - 1;
    const kk = (activeKnights - mixed) / 2;
    return String(totalPairs - mixed - kk);
  },
});

// Source: Kangaroo KSA 2020 Cadet Q25 & 2020 Cadet Q23
const KSA_L4_T5_13 = makeKangarooTemplate({
  templateId: "KSA-L4-T5-13",
  axis: "NUM",
  points: 5,
  build(rng) {
    const mode = rng.bool() ? "authentic" : "parallel";
    if (mode === "authentic") {
      // 2020 Q25: Positive integers on edges of square; vertex = product of adjacent edges; sum of vertices = p*q (semiprime) -> sum of edges = p+q
      const semiprimes: [number, number][] = [
        [3, 5], // 15 -> 8 (exact 2020 Q25!)
        [3, 7], // 21 -> 10
        [5, 7], // 35 -> 12
        [3, 11], // 33 -> 14
        [5, 11], // 55 -> 16
        [7, 11], // 77 -> 18
        [7, 13], // 91 -> 20
      ];
      const [p1, p2] = rng.pick(semiprimes);
      const P = p1 * p2;
      const ans = p1 + p2;
      const { options, correctOptionId } = buildFiveNumericOptions({
        rng,
        correct: ans,
        pedagogicalDistractors: [ans - 2, ans - 1, ans + 2, P, ans + 4],
        minAllowed: 4,
        maxAllowed: Math.max(25, P),
      });
      return {
        scenarioId: "authentic-2020-q25",
        promptAr: `كتبت سناء عدداً صحيحاً موجباً على كل ضلع من أضلاع مربع، ثم كتبت عند كل رأس حاصل ضرب العددين المكتوبين على الضلعين المتلاقيين عند ذلك الرأس. إذا كان مجموع الأعداد الأربعة المكتوبة عند الرؤوس يساوي ${P}، فما مجموع الأعداد الأربعة المكتوبة على أضلاع المربع؟`,
        promptEn: `Sana writes a positive integer on each edge of a square, and at each vertex writes the product of the two edges meeting there. The sum of the four vertex numbers is ${P}. What is the sum of the four edge numbers?`,
        visual: {
          component: "MathCard",
          rendererVersion: "1.0.0",
          ariaLabelAr: `مربع مجموع حواصل ضرب أضلاعه المتجاورة يساوي ${P}`,
          preserveLtrCoordinates: true,
          data: {
            badgeAr: "التحليل إلى عاملين",
            badgeEn: "Factoring Vertex Sum",
            lines: [`ab + bc + cd + da = ${P}`, "a + b + c + d = ?"],
          },
        },
        options,
        correctOptionId,
        parameters: { mode, P },
        summaryAr: `بتحليل مجموع الرؤوس: ab + bc + cd + da = (a + c)(b + d) = ${P}. وبما أن كل قوس ≥ 2 والتحليل الوحيد هو ${p1} × ${p2}، فإن a + b + c + d = ${p1} + ${p2} = ${ans}.`,
        summaryEn: `Factoring gives (a + c)(b + d) = ${P}. Since each factor ≥ 2 and ${P} = ${p1} × ${p2} uniquely, a + b + c + d = ${p1} + ${p2} = ${ans}.`,
        stepsAr: [
          `نرمز لأعداد الأضلاع بالترتيب بـ a، b، c، d، فتكون الرؤوس ab و bc و cd و da.`,
          `نحلل المجموع: ab + bc + cd + da = (a + c)(b + d) = ${P}.`,
          `لأن a, b, c, d صحيحة موجبة، فإن (a + c) ≥ 2 و (b + d) ≥ 2، والتحليل الوحيد للعدد ${P} هو ${p1} × ${p2}، إذن المجموع = ${p1} + ${p2} = ${ans}.`,
        ],
        stepsEn: [
          `Vertex sum = ab + bc + cd + da = (a + c)(b + d) = ${P}.`,
          `Both factors are ≥ 2, uniquely ${p1} and ${p2}.`,
          `Edge sum = (a + c) + (b + d) = ${p1} + ${p2} = ${ans}.`,
        ],
        hintsAr: [
          `اكتب مجموع الرؤوس الأربعة كعبارة جبرية: ab + bc + cd + da.`,
          `حلّل العبارة بإخراج العامل المشترك لتصبح (a + c)(b + d) = ${P}.`,
          `كل قوس يساوي مجموع عددين موجبين فهو أكبر من 1؛ حلّل ${P} إلى عاملين أوليين واجمعهما.`,
        ],
        hintsEn: [
          `Factor ab + bc + cd + da as (a + c)(b + d).`,
          `Since a, b, c, d ≥ 1, both factors exceed 1.`,
          `Factor ${P} = ${p1} × ${p2} and add ${p1} + ${p2}.`,
        ],
      };
    }

    // Parallel mode (2020 Q23): Count integers in [lo, hi] whose A/p1 is div by p1, A/p2 div by p2, (and A/p3 div by p3)
    const cases: { lo: number; hi: number; primes: number[]; descAr: string; descEn: string }[] = [
      { lo: 1000, hi: 9999, primes: [2, 3, 5], descAr: "أربع خانات", descEn: "four-digit" }, // mult of 900 -> 10 (exact 2020 Q23!)
      { lo: 100, hi: 999, primes: [2, 3], descAr: "ثلاث خانات", descEn: "three-digit" }, // mult of 36 -> 25
      { lo: 100, hi: 999, primes: [2, 5], descAr: "ثلاث خانات", descEn: "three-digit" }, // mult of 100 -> 9
      { lo: 100, hi: 999, primes: [3, 5], descAr: "ثلاث خانات", descEn: "three-digit" }, // mult of 225 -> 4
      { lo: 1000, hi: 9999, primes: [3, 5], descAr: "أربع خانات", descEn: "four-digit" }, // mult of 225 -> 40
      { lo: 1000, hi: 9999, primes: [2, 3, 7], descAr: "أربع خانات", descEn: "four-digit" }, // mult of 1764 -> 5
    ];
    const ch = rng.pick(cases);
    const M = ch.primes.reduce((acc, pr) => acc * pr * pr, 1);
    const ans = Math.floor(ch.hi / M) - Math.floor((ch.lo - 1) / M);
    const condAr = ch.primes
      .map((pr) =>
        pr === 2
          ? "يقبل نصفه القسمة على 2"
          : pr === 3
          ? "يقبل ثلثه القسمة على 3"
          : pr === 5
          ? "يقبل خُمسه القسمة على 5"
          : `يقبل سُبعه القسمة على 7`
      )
      .join("، و");
    const condEn = ch.primes.map((pr) => `A/${pr} is divisible by ${pr}`).join(", and ");
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [ans - 1, ans + 1, Math.max(1, ans - 3), ans + 2, ans + 5],
      minAllowed: 1,
      maxAllowed: 60,
    });
    return {
      scenarioId: "parallel-2020-q23",
      promptAr: `كم عدداً مكوناً من ${ch.descAr} بحيث ${condAr}؟`,
      promptEn: `How many ${ch.descEn} numbers A are there such that ${condEn}?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `أعداد من ${ch.descAr} تقبل القسمة على مربعات ${ch.primes.join(" و ")}`,
        preserveLtrCoordinates: true,
        data: {
          badgeAr: "قابلية القسمة على المربعات",
          badgeEn: "Divisibility by Prime Squares",
          lines: [
            `${ch.lo} ≤ A ≤ ${ch.hi}`,
            `القواسم: ${ch.primes.map((pr) => `${pr}² = ${pr * pr}`).join(" ، ")}`,
          ],
        },
      },
      options,
      correctOptionId,
      parameters: { mode, lo: ch.lo, hi: ch.hi, primes: ch.primes },
      summaryAr: `الشروط تعني أن A يقبل القسمة على ${ch.primes.map((pr) => pr * pr).join(" × ")} = ${M}، وعدد مضاعفات ${M} في [${ch.lo}، ${ch.hi}] هو ${ans}.`,
      summaryEn: `A must be a multiple of ${M}. Counting multiples of ${M} in [${ch.lo}, ${ch.hi}] gives ${ans}.`,
      stepsAr: [
        `إذا قَبِل A/p القسمة على p فإن A يقبل القسمة على p².`,
        `الأعداد ${ch.primes.map((pr) => pr * pr).join(" و ")} أولية نسبياً مثنى مثنى، فالمضاعف المشترك الأصغر لها = ${M}.`,
        `عدد مضاعفات ${M} من ${ch.lo} إلى ${ch.hi} = ⌊${ch.hi}/${M}⌋ − ⌊${ch.lo - 1}/${M}⌋ = ${ans}.`,
      ],
      stepsEn: [
        `A/p divisible by p means p² divides A.`,
        `lcm = ${M}.`,
        `Count in [${ch.lo}, ${ch.hi}] = ${ans}.`,
      ],
      hintsAr: [
        `إذا كان نصف العدد يقبل القسمة على 2، فعلى أي عدد يقبل العدد الأصلي القسمة؟ (4).`,
        `اضرب مربعات الأعداد الأولية المعطاة لإيجاد المضاعف المشترك الأصغر (${M}).`,
        `عدّ مضاعفات ${M} المحصورة بين ${ch.lo} و ${ch.hi}.`,
      ],
      hintsEn: [
        `A/p divisible by p implies p² | A.`,
        `Multiply the prime squares to get ${M}.`,
        `Count multiples of ${M} between ${ch.lo} and ${ch.hi}.`,
      ],
    };
  },
  solve(p) {
    if (p.mode === "authentic") {
      const P = p.P as number;
      for (let d = 2; d * d <= P; d++) {
        if (P % d === 0) return String(d + P / d);
      }
      return "0";
    }
    const lo = p.lo as number;
    const hi = p.hi as number;
    const primes = p.primes as number[];
    const M = primes.reduce((acc, pr) => acc * pr * pr, 1);
    return String(Math.floor(hi / M) - Math.floor((lo - 1) / M));
  },
});

// Source: Kangaroo KSA 2020 Cadet Q29 & 2025 Cadet Q22
const KSA_L4_T5_14 = makeKangarooTemplate({
  templateId: "KSA-L4-T5-14",
  axis: "NUM",
  points: 5,
  build(rng) {
    const mode = rng.bool() ? "authentic" : "parallel";
    if (mode === "authentic") {
      // 2020 Q29: Race length x = a*c / (a + c - b)
      const cases: [number, number, number][] = [
        // [a, b, c] -> x = a*c / (a+c-b)
        [15, 35, 22], // 330/2 = 165 (exact 2020 Q29!)
        [20, 46, 30], // 600/4 = 150
        [12, 28, 18], // 216/2 = 108
        [24, 54, 36], // 864/6 = 144
        [25, 55, 35], // 875/5 = 175
        [20, 44, 28], // 560/4 = 140
      ];
      const [a, b, c] = rng.pick(cases);
      const ans = (a * c) / (a + c - b);
      const { options, correctOptionId } = buildFiveNumericOptions({
        rng,
        correct: ans,
        pedagogicalDistractors: [ans - 15, ans - 10, ans + 10, ans - 25, ans + 15],
        minAllowed: 80,
        maxAllowed: 240,
        formatAr: (v) => `${v} م`,
        formatEn: (v) => `${v} m`,
      });
      return {
        scenarioId: "authentic-2020-q29",
        promptAr: `اشترك أسامة وبدر وسعد في سباق جري وبدؤوا معاً بسرعة ثابتة لكل منهم. عندما وصل أسامة إلى خط النهاية تبقّى لبدر ${a} متراً وتبقّى لسعد ${b} متراً. وعندما وصل بدر إلى خط النهاية تبقّى لسعد ${c} متراً. ما طول مسافة السباق بالمتر؟`,
        promptEn: `Osama, Bader, and Saad run a race at constant speeds. When Osama finishes, Bader has ${a} m left and Saad has ${b} m left. When Bader finishes, Saad has ${c} m left. What is the race distance in meters?`,
        visual: {
          component: "MathCard",
          rendererVersion: "1.0.0",
          ariaLabelAr: `سباق جري بتناسب المسافات المتبقية ${a} و ${b} و ${c} متراً`,
          preserveLtrCoordinates: true,
          data: {
            badgeAr: "تناسب سرعات العدّائين",
            badgeEn: "Constant-Speed Race Ratio",
            lines: [
              `(x − ${b}) / (x − ${a}) = (x − ${c}) / x`,
              "x = ? م",
            ],
          },
        },
        options,
        correctOptionId,
        parameters: { mode, a, b, c },
        summaryAr: `من ثبات نسبة سرعتَي سعد وبدر: (x − ${b})/(x − ${a}) = (x − ${c})/x ← (${a + c - b})x = ${a * c} ← x = ${ans} متراً.`,
        summaryEn: `Equating Saad/Bader distance ratios: (x − ${b})/(x − ${a}) = (x − ${c})/x ⇒ ${a + c - b}x = ${a * c} ⇒ x = ${ans} m.`,
        stepsAr: [
          `نفرض طول السباق x متراً. نسبة ما قطعه سعد إلى ما قطعه بدر ثابتة دائماً.`,
          `عند وصول أسامة: النسبة (x − ${b}) / (x − ${a})، وعند وصول بدر: النسبة (x − ${c}) / x.`,
          `بالضرب التبادلي: x² − ${b}x = x² − ${a + c}x + ${a * c} ← ${a + c - b}x = ${a * c} ← x = ${ans} متراً.`,
        ],
        stepsEn: [
          `Ratio of Saad's distance to Bader's is constant: (x − ${b})/(x − ${a}) = (x − ${c})/x.`,
          `Cross-multiply: ${a + c - b}x = ${a * c}.`,
          `Solve: x = ${ans} m.`,
        ],
        hintsAr: [
          `نسبة المسافة التي يقطعها سعد إلى المسافة التي يقطعها بدر تظل ثابتةً طوال السباق.`,
          `اكتب التناسب (x − ${b}) ÷ (x − ${a}) = (x − ${c}) ÷ x.`,
          `اضرب ضرباً تبادلياً؛ ستُختصر x² من الطرفين!`,
        ],
        hintsEn: [
          `Saad's distance / Bader's distance is constant throughout the race.`,
          `Set (x − ${b})/(x − ${a}) = (x − ${c})/x.`,
          `Cross-multiply and cancel x² from both sides.`,
        ],
      };
    }

    // Parallel mode (2025 Q22): Two football sessions, total T shots, p1% and p2% hit rates -> unique n1, n2 -> hits in session 2
    const cases: [number, number, number][] = [
      // [T, p1%, p2%] (all p1 multiples of 20% [d=5], p2 multiples of 25% [d=4])
      [17, 60, 75], // n1=5, n2=12, hits2=9 (exact 2025 Q22!)
      [13, 60, 75], // n1=5, n2=8, hits2=6
      [22, 80, 75], // n1=10, n2=12, hits2=9
      [23, 40, 75], // n1=15, n2=8, hits2=6
      [21, 80, 25], // n1=5, n2=16, hits2=4
      [26, 80, 75], // n1=10, n2=16, hits2=12
    ];
    const [T, p1, p2] = rng.pick(cases);
    const d1 = 100 / gcd(p1, 100);
    const d2 = 100 / gcd(p2, 100);
    let n1 = 0;
    let n2 = 0;
    for (let x = d1; x < T; x += d1) {
      if ((T - x) % d2 === 0) {
        n1 = x;
        n2 = T - x;
        break;
      }
    }
    const hits2 = (n2 * p2) / 100;
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: hits2,
      pedagogicalDistractors: [hits2 - 2, hits2 - 1, hits2 + 1, hits2 + 2, n2],
      minAllowed: 2,
      maxAllowed: 20,
    });
    return {
      scenarioId: "parallel-2025-q22",
      promptAr: `خلال حصتين تدريبيتين لكرة القدم، سدّد سلطان ${T} كرةً على المرمى إجمالاً (في كل حصة سدد كرةً واحدةً على الأقل). أصاب ${p1}% من تسديداته في الحصة الأولى، وأصاب ${p2}% من تسديداته في الحصة الثانية. كم مرةً أصاب الهدف في الحصة الثانية؟`,
      promptEn: `Over two football sessions, Sultan takes ${T} shots in total (at least one in each session). He hits ${p1}% of his shots in the first session and ${p2}% in the second. How many times did he hit the target in the second session?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `${T} تسديدة بنسبة إصابة ${p1} بالمئة في الأولى و ${p2} بالمئة في الثانية`,
        preserveLtrCoordinates: true,
        data: {
          badgeAr: "التسديدات والنسب الصحيحة",
          badgeEn: "Integer Shot Counts",
          lines: [
            `المجموع = ${T} تسديدة`,
            `الأولى: ${p1}% (${p1 / gcd(p1, 100)}/${d1})  |  الثانية: ${p2}% (${p2 / gcd(p2, 100)}/${d2})`,
          ],
        },
      },
      options,
      correctOptionId,
      parameters: { mode, T, p1, p2 },
      summaryAr: `لأن عدد الإصابات عدد صحيح، فتسديدات الأولى مضاعف لـ ${d1} والثانية مضاعف لـ ${d2}. الحل الموجب الوحيد لـ n1 + n2 = ${T} هو (${n1}، ${n2})، فتكون إصابات الثانية = ${p2}% × ${n2} = ${hits2}.`,
      summaryEn: `Session 1 shots must be a multiple of ${d1} and session 2 a multiple of ${d2}. Uniquely n1 = ${n1}, n2 = ${n2}, so session 2 hits = ${hits2}.`,
      stepsAr: [
        `نكتب ${p1}% = ${p1 / gcd(p1, 100)}/${d1} و ${p2}% = ${p2 / gcd(p2, 100)}/${d2}، إذن n1 مضاعف للعدد ${d1} و n2 مضاعف للعدد ${d2}.`,
        `نجرّب مضاعفات ${d1} الأصغر من ${T} فنجد حلاً وحيداً: n1 = ${n1} و n2 = ${n2}.`,
        `عدد الإصابات في الحصة الثانية = ${n2} × ${p2}% = ${hits2}.`,
      ],
      stepsEn: [
        `Reduced fractions give ${d1} | n1 and ${d2} | n2.`,
        `The unique positive split of ${T} is ${n1} + ${n2}.`,
        `Session 2 hits = ${p2}% of ${n2} = ${hits2}.`,
      ],
      hintsAr: [
        `بسّط النسبتين ${p1}% و ${p2}% إلى أبسط كسر.`,
        `عدد تسديدات الحصة الأولى يجب أن يقبل القسمة على ${d1}، والثانية على ${d2}.`,
        `أوجد التقسيم الوحيد للعدد ${T} = n1 + n2 ثم احسب ${p2}% من n2.`,
      ],
      hintsEn: [
        `Reduce ${p1}% and ${p2}% to lowest terms.`,
        `Session 1 shots are divisible by ${d1}, session 2 by ${d2}.`,
        `Find the unique split of ${T} and take ${p2}% of session 2.`,
      ],
    };
  },
  solve(p) {
    if (p.mode === "authentic") {
      const a = p.a as number;
      const b = p.b as number;
      const c = p.c as number;
      return String((a * c) / (a + c - b));
    }
    const T = p.T as number;
    const p1 = p.p1 as number;
    const p2 = p.p2 as number;
    const d1 = 100 / gcd(p1, 100);
    const d2 = 100 / gcd(p2, 100);
    for (let x = d1; x < T; x += d1) {
      if ((T - x) % d2 === 0) {
        return String(((T - x) * p2) / 100);
      }
    }
    return "0";
  },
});

// Source: Kangaroo KSA 2025 Cadet Q25 & 2025 Cadet Q23
const KSA_L4_T5_15 = makeKangarooTemplate({
  templateId: "KSA-L4-T5-15",
  axis: "NUM",
  points: 5,
  build(rng) {
    const mode = rng.bool() ? "authentic" : "parallel";
    if (mode === "authentic") {
      // 2025 Q25: Five consecutive integers p,q,r,s,t (any order), p+q=A, s+t=B with (A+B)%4 !== 2 -> unique r!
      const cases: [number, number][] = [
        [69, 72], // S=141 -> m=35, r=34 (exact 2025 Q25!)
        [47, 53], // S=100 -> m=25, r=25
        [78, 81], // S=159 -> m=40, r=41
        [39, 42], // S=81 -> m=20, r=19
        [59, 61], // S=120 -> m=30, r=30
        [88, 91], // S=179 -> m=45, r=46
      ];
      const [A, B] = rng.pick(cases);
      const S = A + B;
      const m = Math.round(S / 4);
      const r = 5 * m - S;
      const { options, correctOptionId } = buildFiveNumericOptions({
        rng,
        correct: r,
        pedagogicalDistractors: [r - 5, r - 3, r + 3, r + 5, m === r ? r + 1 : m],
        minAllowed: 10,
        maxAllowed: 60,
      });
      return {
        scenarioId: "authentic-2025-q25",
        promptAr: `تمثّل الحروف p و q و r و s و t خمسة أعداد صحيحة موجبة متتالية (ليس بالضرورة بهذا الترتيب). إذا كان مجموع p و q يساوي ${A} ومجموع s و t يساوي ${B}، فما قيمة r؟`,
        promptEn: `The letters p, q, r, s, and t represent five consecutive positive integers (not necessarily in that order). If p + q = ${A} and s + t = ${B}, what is the value of r?`,
        visual: {
          component: "MathCard",
          rendererVersion: "1.0.0",
          ariaLabelAr: `خمسة أعداد متتالية فيها p+q يساوي ${A} و s+t يساوي ${B}`,
          preserveLtrCoordinates: true,
          data: {
            badgeAr: "خمسة أعداد صحيحة متتالية",
            badgeEn: "Five Consecutive Integers",
            lines: [`p + q = ${A}  |  s + t = ${B}`, "r = ?"],
          },
        },
        options,
        correctOptionId,
        parameters: { mode, A, B },
        summaryAr: `مجموع الأعداد الأربعة p + q + s + t = ${S}. إذا كان العدد الأوسط m فإن 4m − 2 ≤ ${S} ≤ 4m + 2، ومنه m = ${m} والمجموع الكلي 5m = ${5 * m}، إذن r = ${5 * m} − ${S} = ${r}.`,
        summaryEn: `The four-number sum is ${S}. If the middle integer is m, then 4m − 2 ≤ ${S} ≤ 4m + 2 forces m = ${m}, total 5m = ${5 * m}, and r = ${5 * m} − ${S} = ${r}.`,
        stepsAr: [
          `نرمز للأعداد الخمسة المتتالية بـ (m−2، m−1، m، m+1، m+2) فيكون مجموعها 5m.`,
          `مجموع الأعداد الأربعة غير r هو ${A} + ${B} = ${S}، ويقع بين 4m − 2 و 4m + 2.`,
          `بقسمة ${S} على 4 نجد القيمة الوحيدة m = ${m}، إذن 5m = ${5 * m}، و r = ${5 * m} − ${S} = ${r}.`,
        ],
        stepsEn: [
          `Let the five integers be m−2, m−1, m, m+1, m+2 (sum 5m).`,
          `p + q + s + t = ${S} satisfies 4m − 2 ≤ ${S} ≤ 4m + 2 ⇒ uniquely m = ${m}.`,
          `r = 5(${m}) − ${S} = ${r}.`,
        ],
        hintsAr: [
          `اجمع المعادلتين لتحصل على مجموع أربعة أعداد من الخمسة: ${A} + ${B} = ${S}.`,
          `اقسم ${S} على 4 لتقترب فوراً من العدد الأوسط m.`,
          `اطرح ${S} من 5m لتحصل على r.`,
        ],
        hintsEn: [
          `Add the two sums: p + q + s + t = ${S}.`,
          `Divide ${S} by 4 to pinpoint the middle integer m.`,
          `Compute r = 5m − ${S}.`,
        ],
      };
    }

    // Parallel mode (2025 Q23): School distance D km, walk speed vW, cycle speed vC, walking arrives eW min early -> cycling early = eW + 60*D/vW - 60*D/vC
    const cases: [number, number, number, number][] = [
      // [D km, vW km/h, vC km/h, eW min]
      [1, 4, 15, 5], // walk 15m, cycle 4m -> 16m early (exact 2025 Q23!)
      [2, 4, 12, 6], // walk 30m, cycle 10m -> 26m early
      [3, 6, 15, 4], // walk 30m, cycle 12m -> 22m early
      [2, 5, 15, 5], // walk 24m, cycle 8m -> 21m early
      [3, 5, 12, 3], // walk 36m, cycle 15m -> 24m early
      [1, 3, 12, 4], // walk 20m, cycle 5m -> 19m early
    ];
    const [D, vW, vC, eW] = rng.pick(cases);
    const walkMin = (60 * D) / vW;
    const cycleMin = (60 * D) / vC;
    const ans = eW + walkMin - cycleMin;
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [ans - 4, ans - 2, ans - 1, ans + 1, walkMin - cycleMin],
      minAllowed: 8,
      maxAllowed: 40,
      formatAr: (v) => `${v} دقيقة`,
      formatEn: (v) => `${v} min`,
    });
    return {
      scenarioId: "parallel-2025-q23",
      promptAr: `يغادر أنور منزله إلى المدرسة كل يوم في الساعة 08:00 صباحاً، وتبعد مدرسته ${D} كم. عندما يمشي بسرعة ${vW} كم/ساعة يصل مبكراً بـ ${eW} دقائق. كم دقيقةً يصل فيها مبكراً عندما يركب دراجته بسرعة ${vC} كم/ساعة؟`,
      promptEn: `Anwar leaves for school (${D} km away) at 08:00. Walking at ${vW} km/h, he arrives ${eW} minutes early. How many minutes early does he arrive when cycling at ${vC} km/h?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `مسافة المدرسة ${D} كم والمشي ${vW} كم في الساعة والدراجة ${vC} كم في الساعة`,
        preserveLtrCoordinates: true,
        data: {
          badgeAr: "الوقت المبكر بالدراجة",
          badgeEn: "Cycling Arrival Margin",
          lines: [
            `المسافة = ${D} كم  |  مشي: ${vW} كم/س (مبكر ${eW} د)`,
            `دراجة: ${vC} كم/س (مبكر ? د)`,
          ],
        },
      },
      options,
      correctOptionId,
      parameters: { mode, D, vW, vC, eW },
      summaryAr: `زمن المشي = ${walkMin} دقيقةً وزمن الدراجة = ${cycleMin} دقيقةً، فتوفّر الدراجة ${walkMin - cycleMin} دقيقةً إضافيةً، ليصل مبكراً بـ ${eW} + ${walkMin - cycleMin} = ${ans} دقيقةً.`,
      summaryEn: `Walking takes ${walkMin} min and cycling takes ${cycleMin} min, saving ${walkMin - cycleMin} min, so he arrives ${eW} + ${walkMin - cycleMin} = ${ans} min early.`,
      stepsAr: [
        `زمن المشي بالدقائق = (${D} ÷ ${vW}) × 60 = ${walkMin} دقيقةً.`,
        `زمن الدراجة بالدقائق = (${D} ÷ ${vC}) × 60 = ${cycleMin} دقيقةً.`,
        `الوقت الذي توفّره الدراجة = ${walkMin} − ${cycleMin} = ${walkMin - cycleMin} دقيقةً، إذن يصل مبكراً بـ ${eW} + ${walkMin - cycleMin} = ${ans} دقيقةً.`,
      ],
      stepsEn: [
        `Walk time = 60 × ${D}/${vW} = ${walkMin} min.`,
        `Cycle time = 60 × ${D}/${vC} = ${cycleMin} min.`,
        `Early margin = ${eW} + (${walkMin} − ${cycleMin}) = ${ans} min.`,
      ],
      hintsAr: [
        `حوّل زمن المشي وزمن الدراجة إلى دقائق بالضرب في 60.`,
        `احسب كم دقيقةً توفّرها الدراجة مقارنةً بالمشي.`,
        `أضف الدقائق الموفَّرة إلى الـ ${eW} دقائق التي كان يصل فيها مبكراً أصلاً.`,
      ],
      hintsEn: [
        `Convert both travel times to minutes.`,
        `Subtract cycling time from walking time.`,
        `Add the saved minutes to ${eW} minutes.`,
      ],
    };
  },
  solve(p) {
    if (p.mode === "authentic") {
      const S = (p.A as number) + (p.B as number);
      const m = Math.round(S / 4);
      return String(5 * m - S);
    }
    const D = p.D as number;
    const walkMin = (60 * D) / (p.vW as number);
    const cycleMin = (60 * D) / (p.vC as number);
    return String((p.eW as number) + walkMin - cycleMin);
  },
});

export const KSA_L4_TIER5: TemplateGeneratorModule[] = [
  KSA_L4_T5_01,
  KSA_L4_T5_02,
  KSA_L4_T5_03,
  KSA_L4_T5_04,
  KSA_L4_T5_05,
  KSA_L4_T5_06,
  KSA_L4_T5_07,
  KSA_L4_T5_08,
  KSA_L4_T5_09,
  KSA_L4_T5_10,
  KSA_L4_T5_11,
  KSA_L4_T5_12,
  KSA_L4_T5_13,
  KSA_L4_T5_14,
  KSA_L4_T5_15,
];
