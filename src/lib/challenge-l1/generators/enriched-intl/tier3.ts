/**
 * SUPER MIND CHALLENGE — Level 1 (International Kangaroo Pre-Ecolier 2020–2024 — 3-Point Easy Tier)
 * 5 Brand-New Dynamic Generators with Spotless Modern Standard Arabic
 *
 * - L1-INT-01 (Kangaroo 2023 Q3): Birthday cake with tens & ones candles → deduce age
 * - L1-INT-02 (Kangaroo 2024 Q6): Missing small triangular tiles to finish a large triangle
 * - L1-INT-03 (Kangaroo 2023 Q7): Repeated word banner → count occurrences of a target Arabic letter
 * - L1-INT-04 (Kangaroo 2024 Q5): Board of icons where all appear twice except one → find the unique icon
 * - L1-INT-05 (Kangaroo 2023 Q6): Mixed animals scene → count total legs altogether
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
   L1-INT-01 (Kangaroo 2023 Q3): Birthday Cake Tens & Ones Candles
   ═══════════════════════════════════════════════════════════════════ */
const CAKE_PERSONS = [
  { id: "grandpa", ar: "الجد", en: "Grandpa" },
  { id: "grandma", ar: "الجدة", en: "Grandma" },
  { id: "uncle", ar: "العم سالم", en: "Uncle Salem" },
];

export const L1_INT_01_BIRTHDAY_CANDLES: TemplateGeneratorModule = {
  templateId: "L1-INT-01",
  axis: "NUM",
  version: INTL_VERSION,
  supportedPoints: [3],
  scenarios: ["default"],
  generate(req): ChallengeQuestionInternal {
    const rng = createDeterministicRng({
      seed: req.seed,
      version: req.version ?? INTL_VERSION,
      templateId: "L1-INT-01",
      scenarioId: req.scenarioId ?? "birthday-candles",
    });

    const person = rng.pick(CAKE_PERSONS);
    const tens = rng.int(4, 8);
    const ones = rng.int(2, 7);
    const age = tens * 10 + ones;

    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: age,
      pedagogicalDistractors: [
        age - 1,
        age + 1,
        age - 10,
        age + 10,
        ones * 10 + tens,
        tens + ones,
      ],
      minAllowed: 20,
      maxAllowed: 99,
      formatAr: (n) => arCount(n, AR_NOUNS.year),
      formatEn: (n) => `${n} years`,
    });

    const promptAr = `هذه كعكة عيد ميلاد ${person.ar}. كل شمعة طويلة تمثّل 10 سنوات، وكل شمعة قصيرة تمثّل سنةً واحدةً. كم عمر ${person.ar}؟`;
    const parameters = { tens, ones, age };
    const fingerprints = computeQuestionFingerprints({
      templateId: "L1-INT-01",
      scenarioId: person.id,
      points: req.points,
      mathParameters: { tens, ones },
      canonicalAnswer: String(age),
      promptAr,
      optionCanonicalOrder: options.map((o) => o.canonicalValue),
    });

    return {
      id: `q_l1_int_01_${fingerprints.display.slice(0, 8)}`,
      templateId: "L1-INT-01",
      scenarioId: person.id,
      axis: "NUM",
      level: 1,
      grades: [1, 2],
      points: req.points,
      difficulty: pointsToDifficulty(req.points),
      type: "numeric-choice",
      prompt: {
        ar: promptAr,
        en: `This is ${person.en}'s birthday cake. Each tall purple candle stands for 10 years, and each short blue candle stands for 1 year. How old is ${person.en}?`,
      },
      visual: {
        component: "BirthdayCake",
        rendererVersion: "1.0.0",
        ariaLabelAr: `كعكة عيد ميلاد عليها ${arCount(tens, AR_NOUNS.candle)} طويلة و${arCount(ones, AR_NOUNS.candle)} قصيرة`,
        preserveLtrCoordinates: true,
        data: {
          tens,
          ones,
          captionAr: "الشمعة الطويلة = 10 سنوات • الشمعة القصيرة = سنة واحدة",
          captionEn: "Tall candle = 10 years • Short candle = 1 year",
        },
      },
      options,
      correctOptionId,
      parameters,
      explanation: {
        summaryAr: `لدينا ${arCount(tens, AR_NOUNS.candle)} طويلة (${tens * 10}) و${arCount(ones, AR_NOUNS.candle)} قصيرة (${ones})، إذن العمر هو ${arCount(age, AR_NOUNS.year)}.`,
        summaryEn: `There are ${tens} tall candles (${tens * 10}) and ${ones} short candles (${ones}), making ${age} years.`,
        stepsAr: [
          `نعدّ الشموع الطويلة (العشرات): ${tens} × 10 = ${tens * 10} سنةً.`,
          `نعدّ الشموع القصيرة (الآحاد): ${arCount(ones, AR_NOUNS.year)}.`,
          `نجمع القيمتين معاً: ${tens * 10} + ${ones} = ${arCount(age, AR_NOUNS.year)}.`,
        ],
        stepsEn: [
          `Count the tall candles (tens): ${tens} × 10 = ${tens * 10}.`,
          `Count the short candles (ones): ${ones}.`,
          `Add them together: ${tens * 10} + ${ones} = ${age} years.`,
        ],
        hintsAr: [
          "عدّ الشموع البنفسجية الطويلة أولاً؛ كل شمعة منها تساوي 10.",
          "عدّ الشموع الزرقاء القصيرة؛ كل شمعة منها تساوي 1.",
          "اجمع ناتج العشرات مع عدد الآحاد.",
        ],
        hintsEn: [
          "Count the tall purple candles first — skip-count by 10s!",
          "Count the short blue candles by 1s.",
          "Add the tens and ones together.",
        ],
      },
      seed: req.seed,
      version: INTL_VERSION,
      fingerprint: fingerprints,
      status: "approved",
    };
  },
  solveIndependently(q): IndependentSolverResult {
    const { tens, ones } = q.parameters as { tens: number; ones: number };
    const ans = tens * 10 + ones;
    const matching = q.options
      .filter((o) => o.canonicalValue === String(ans))
      .map((o) => o.id);
    return {
      matchingOptionIds: matching,
      expectedCanonicalAnswer: String(ans),
      notes: `Verified 10*${tens} + ${ones} = ${ans}.`,
    };
  },
};

/* ═══════════════════════════════════════════════════════════════════
   L1-INT-02 (Kangaroo 2024 Q6): Missing Triangular Tiles in Mosaic
   ═══════════════════════════════════════════════════════════════════ */
const MOSAIC_COLORS = ["#10B981", "#7C5CFC", "#0EA5E9", "#F59E0B", "#EC4899"];

export const L1_INT_02_TRIANGLE_MOSAIC: TemplateGeneratorModule = {
  templateId: "L1-INT-02",
  axis: "SPA",
  version: INTL_VERSION,
  supportedPoints: [3],
  scenarios: ["default"],
  generate(req): ChallengeQuestionInternal {
    const rng = createDeterministicRng({
      seed: req.seed,
      version: req.version ?? INTL_VERSION,
      templateId: "L1-INT-02",
      scenarioId: req.scenarioId ?? "triangle-mosaic",
    });

    const rows = rng.pick([3, 4]);
    const totalTiles = rows * rows;
    const missingCount = rows === 3 ? rng.int(3, 6) : rng.int(4, 8);
    const allIndices = Array.from({ length: totalTiles }, (_, i) => i);
    const missingIndices = rng.sample(allIndices, missingCount).sort((a, b) => a - b);
    const fillColor = rng.pick(MOSAIC_COLORS);

    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: missingCount,
      pedagogicalDistractors: [
        missingCount - 1,
        missingCount + 1,
        missingCount + 2,
        totalTiles - missingCount,
      ],
      minAllowed: 1,
      maxAllowed: totalTiles - 1,
      formatAr: (n) => arCount(n, AR_NOUNS.tile),
      formatEn: (n) => (n === 1 ? "1 tile" : `${n} tiles`),
    });

    const promptAr =
      "يصنع رامي مثلثاً كبيراً باستخدام بلاطات مثلثة صغيرة متطابقة. كم بلاطةً مثلثةً صغيرةً إضافيةً يحتاج إليها لإكمال المثلث الكبير بالكامل؟";
    const parameters = { rows, missingIndices, missingCount };
    const fingerprints = computeQuestionFingerprints({
      templateId: "L1-INT-02",
      scenarioId: `rows-${rows}`,
      points: req.points,
      mathParameters: { rows, missingIndices },
      canonicalAnswer: String(missingCount),
      promptAr,
      optionCanonicalOrder: options.map((o) => o.canonicalValue),
    });

    return {
      id: `q_l1_int_02_${fingerprints.display.slice(0, 8)}`,
      templateId: "L1-INT-02",
      scenarioId: `rows-${rows}`,
      axis: "SPA",
      level: 1,
      grades: [1, 2],
      points: req.points,
      difficulty: pointsToDifficulty(req.points),
      type: "numeric-choice",
      prompt: {
        ar: promptAr,
        en: "Rami is building a large triangle from identical small triangular tiles. How many MORE small triangular tiles does he need to complete the large triangle?",
      },
      visual: {
        component: "TriangleMosaic",
        rendererVersion: "1.0.0",
        ariaLabelAr: `مثلث كبير مكوّن من ${totalTiles} مثلثاً صغيراً وبعضها فارغ`,
        preserveLtrCoordinates: true,
        data: { rows, missingIndices, fillColor },
      },
      options,
      correctOptionId,
      parameters,
      explanation: {
        summaryAr: `بإحصاء الفراغات المثلثة البيضاء صفّاً بعد صف نجد أننا نحتاج إلى ${arCount(missingCount, AR_NOUNS.tile, "acc")} إضافية.`,
        summaryEn: `Counting the empty white triangular slots row by row shows ${missingCount} more tiles are needed.`,
        stepsAr: [
          `نعدّ المثلثات البيضاء الفارغة في كل صف من الأعلى إلى الأسفل (بما فيها المثلثات المقلوبة).`,
          `المثلث الكبير يتكوّن من ${totalTiles} مثلثاً صغيراً، منها ${totalTiles - missingCount} ملوّنة.`,
          `إذن عدد البلاطات الناقصة = ${totalTiles} − ${totalTiles - missingCount} = ${arCount(missingCount, AR_NOUNS.tile)}.`,
        ],
        stepsEn: [
          "Count every empty white triangle row by row from top to bottom (including upside-down ones).",
          `The full triangle holds ${totalTiles} small tiles, with ${totalTiles - missingCount} already placed.`,
          `Missing tiles = ${totalTiles} − ${totalTiles - missingCount} = ${missingCount}.`,
        ],
        hintsAr: [
          "انتبه للمثلثات الفارغة المتجهة لأعلى والمثلثات الفارغة المقلوبة لأسفل!",
          "عدّ الفراغات البيضاء صفّاً تلو الآخر من القمة نحو القاعدة.",
          `يمكنك أيضاً عدّ البلاطات الملوّنة وطرحها من إجمالي بلاطات المثلث (${totalTiles}).`,
        ],
        hintsEn: [
          "Don't miss the upside-down white triangles between the upright ones!",
          "Count empty spaces one row at a time from top to bottom.",
          `You can also subtract the colored tiles from ${totalTiles}.`,
        ],
      },
      seed: req.seed,
      version: INTL_VERSION,
      fingerprint: fingerprints,
      status: "approved",
    };
  },
  solveIndependently(q): IndependentSolverResult {
    const missing = q.parameters.missingIndices as number[];
    const ans = missing.length;
    const matching = q.options
      .filter((o) => o.canonicalValue === String(ans))
      .map((o) => o.id);
    return {
      matchingOptionIds: matching,
      expectedCanonicalAnswer: String(ans),
      notes: `Verified ${ans} missing triangular tiles.`,
    };
  },
};

/* ═══════════════════════════════════════════════════════════════════
   L1-INT-03 (Kangaroo 2023 Q7): Repeated Word Letter Count
   ═══════════════════════════════════════════════════════════════════ */
const WORD_BANNER_PRESETS = [
  { id: "kangaroo-a", wordAr: "كانجارو", wordEn: "KANGAROO", letterAr: "ا", letterEn: "A", countInOneAr: 2, countInOneEn: 2 },
  { id: "math-a", wordAr: "الرياضيات", wordEn: "BANANA", letterAr: "ا", letterEn: "A", countInOneAr: 3, countInOneEn: 3 },
  { id: "talent-w", wordAr: "موهوبون", wordEn: "BALLOON", letterAr: "و", letterEn: "O", countInOneAr: 3, countInOneEn: 2 },
  { id: "hero-l", wordAr: "أبطالنا", wordEn: "LEVELS", letterAr: "ا", letterEn: "E", countInOneAr: 2, countInOneEn: 2 },
  { id: "stars-m", wordAr: "مغامرات", wordEn: "MAMMALS", letterAr: "ا", letterEn: "M", countInOneAr: 2, countInOneEn: 3 },
];

export const L1_INT_03_WORD_LETTER_COUNT: TemplateGeneratorModule = {
  templateId: "L1-INT-03",
  axis: "NUM",
  version: INTL_VERSION,
  supportedPoints: [3],
  scenarios: ["default"],
  generate(req): ChallengeQuestionInternal {
    const rng = createDeterministicRng({
      seed: req.seed,
      version: req.version ?? INTL_VERSION,
      templateId: "L1-INT-03",
      scenarioId: req.scenarioId ?? "word-letter-count",
    });

    // Use presets where countInOneAr === countInOneEn so bilingual parity is exact!
    const alignedPresets = WORD_BANNER_PRESETS.filter(
      (p) => p.countInOneAr === p.countInOneEn
    );
    const preset = rng.pick(alignedPresets);
    const repeatCount = rng.int(2, 4);
    const totalOccurrences = preset.countInOneAr * repeatCount;

    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: totalOccurrences,
      pedagogicalDistractors: [
        preset.countInOneAr,
        totalOccurrences - 1,
        totalOccurrences + 1,
        totalOccurrences + preset.countInOneAr,
      ],
      minAllowed: 2,
      maxAllowed: 16,
      formatAr: (n) => arCount(n, AR_NOUNS.time),
      formatEn: (n) => (n === 1 ? "1 time" : `${n} times`),
    });

    const promptAr = `كتبت هدى كلمة «${preset.wordAr}» ${arCount(repeatCount, AR_NOUNS.time, "acc")} كما في اللوحة. كم مرةً كتبت حرف «${preset.letterAr}» في المجموع؟`;
    const parameters = {
      wordAr: preset.wordAr,
      letterAr: preset.letterAr,
      countInOne: preset.countInOneAr,
      repeatCount,
      totalOccurrences,
    };

    const fingerprints = computeQuestionFingerprints({
      templateId: "L1-INT-03",
      scenarioId: preset.id,
      points: req.points,
      mathParameters: { word: preset.wordAr, letter: preset.letterAr, repeatCount },
      canonicalAnswer: String(totalOccurrences),
      promptAr,
      optionCanonicalOrder: options.map((o) => o.canonicalValue),
    });

    return {
      id: `q_l1_int_03_${fingerprints.display.slice(0, 8)}`,
      templateId: "L1-INT-03",
      scenarioId: preset.id,
      axis: "NUM",
      level: 1,
      grades: [1, 2],
      points: req.points,
      difficulty: pointsToDifficulty(req.points),
      type: "numeric-choice",
      prompt: {
        ar: promptAr,
        en: `Huda wrote the word "${preset.wordEn}" ${repeatCount} times as shown. How many times did she write the letter "${preset.letterEn}" altogether?`,
      },
      visual: {
        component: "WordBanner",
        rendererVersion: "1.0.0",
        ariaLabelAr: `لوحة تتكرر فيها كلمة ${preset.wordAr} ${arCount(repeatCount, AR_NOUNS.time, "acc")}`,
        preserveLtrCoordinates: true,
        data: {
          wordAr: preset.wordAr,
          wordEn: preset.wordEn,
          repeatCount,
        },
      },
      options,
      correctOptionId,
      parameters,
      explanation: {
        summaryAr: `يظهر حرف «${preset.letterAr}» ${arCount(preset.countInOneAr, AR_NOUNS.time, "acc")} في الكلمة الواحدة، ومع التكرار ${arCount(repeatCount, AR_NOUNS.time, "acc")} يصبح المجموع ${arCount(totalOccurrences, AR_NOUNS.time, "acc")}.`,
        summaryEn: `The letter "${preset.letterEn}" appears ${preset.countInOneEn} times per word, so across ${repeatCount} copies it appears ${totalOccurrences} times.`,
        stepsAr: [
          `نعدّ حرف «${preset.letterAr}» في كلمة «${preset.wordAr}» واحدة فقط = ${preset.countInOneAr}.`,
          `تتكرر الكلمة ${arCount(repeatCount, AR_NOUNS.time, "acc")}.`,
          `نضرب (أو نجمع بالتكرار): ${preset.countInOneAr} × ${repeatCount} = ${arCount(totalOccurrences, AR_NOUNS.time, "acc")}.`,
        ],
        stepsEn: [
          `Count "${preset.letterEn}" inside one copy of "${preset.wordEn}": ${preset.countInOneEn}.`,
          `The word is written ${repeatCount} times.`,
          `Multiply: ${preset.countInOneEn} × ${repeatCount} = ${totalOccurrences} times.`,
        ],
        hintsAr: [
          `عدّ كم مرة يظهر حرف «${preset.letterAr}» في كلمة واحدة فقط أولاً.`,
          `اجمع هذا العدد لنفسه ${arCount(repeatCount, AR_NOUNS.time, "acc")}.`,
          `تأكّد من عدّ كلّ موضع للحرف داخل الكلمة دون إغفال أي حرف.`,
        ],
        hintsEn: [
          `First count how many times "${preset.letterEn}" appears in a single copy of the word.`,
          `Add that count ${repeatCount} times.`,
          "Check every letter in the word carefully.",
        ],
      },
      seed: req.seed,
      version: INTL_VERSION,
      fingerprint: fingerprints,
      status: "approved",
    };
  },
  solveIndependently(q): IndependentSolverResult {
    const { wordAr, letterAr, repeatCount } = q.parameters as {
      wordAr: string;
      letterAr: string;
      repeatCount: number;
    };
    const inOne = Array.from(wordAr).filter((ch) => ch === letterAr).length;
    const ans = inOne * repeatCount;
    const matching = q.options
      .filter((o) => o.canonicalValue === String(ans))
      .map((o) => o.id);
    return {
      matchingOptionIds: matching,
      expectedCanonicalAnswer: String(ans),
      notes: `Verified ${inOne} × ${repeatCount} = ${ans} occurrences of '${letterAr}' in '${wordAr}'.`,
    };
  },
};

/* ═══════════════════════════════════════════════════════════════════
   L1-INT-04 (Kangaroo 2024 Q5): Spot the Unique Unpaired Icon
   ═══════════════════════════════════════════════════════════════════ */
const UNIQUE_ICON_POOL = [
  { id: "cat", fill: "#F59E0B", ar: "القطة", en: "Cat" },
  { id: "rabbit", fill: "#EC4899", ar: "الأرنب", en: "Rabbit" },
  { id: "duck", fill: "#EAB308", ar: "البطة", en: "Duck" },
  { id: "bear", fill: "#B45309", ar: "الدب", en: "Bear" },
  { id: "bee", fill: "#D97706", ar: "النحلة", en: "Bee" },
  { id: "star", fill: "#7C5CFC", ar: "النجمة", en: "Star" },
  { id: "heart", fill: "#F43F5E", ar: "القلب", en: "Heart" },
  { id: "flower", fill: "#10B981", ar: "الزهرة", en: "Flower" },
  { id: "rocket", fill: "#0EA5E9", ar: "الصاروخ", en: "Rocket" },
];

export const L1_INT_04_UNIQUE_ICON: TemplateGeneratorModule = {
  templateId: "L1-INT-04",
  axis: "VIS",
  version: INTL_VERSION,
  supportedPoints: [3],
  scenarios: ["default"],
  generate(req): ChallengeQuestionInternal {
    const rng = createDeterministicRng({
      seed: req.seed,
      version: req.version ?? INTL_VERSION,
      templateId: "L1-INT-04",
      scenarioId: req.scenarioId ?? "unique-icon",
    });

    const pickedSix = rng.sample(UNIQUE_ICON_POOL, 6);
    const uniqueIcon = pickedSix[0];
    const pairedIcons = pickedSix.slice(1); // 5 paired icons (each appears twice = 10 + 1 unique = 11 cards!)

    const boardIcons = rng.shuffle([
      uniqueIcon,
      ...pairedIcons,
      ...pairedIcons,
    ]);

    const distractorIcons = rng.sample(pairedIcons, 4);
    const optionIcons = rng.shuffle([uniqueIcon, ...distractorIcons]);

    const options: ChallengeOption[] = CHALLENGE_OPTION_IDS.map((id, idx) => {
      const ic = optionIcons[idx];
      return {
        id,
        labelAr: ic.ar,
        labelEn: ic.en,
        canonicalValue: ic.id,
        visual: {
          component: "ChoiceScene",
          rendererVersion: "1.0.0",
          ariaLabelAr: `رمز ${ic.ar}`,
          preserveLtrCoordinates: true,
          data: {
            groups: [
              {
                titleAr: ic.ar,
                titleEn: ic.en,
                items: [{ assetId: ic.id, fill: ic.fill }],
              },
            ],
          },
        },
      };
    });

    const correctOpt = options.find((o) => o.canonicalValue === uniqueIcon.id)!;
    const promptAr =
      "في اللوحة التالية يظهر كلّ رمزٍ مرتين تماماً ما عدا رمزٍ واحدٍ فقط يظهر مرةً واحدةً. أيُّ رمزٍ يظهر مرةً واحدةً فقط؟";
    const parameters = {
      boardIds: boardIcons.map((i) => i.id),
      uniqueId: uniqueIcon.id,
    };

    const fingerprints = computeQuestionFingerprints({
      templateId: "L1-INT-04",
      scenarioId: uniqueIcon.id,
      points: req.points,
      mathParameters: { boardIds: parameters.boardIds },
      canonicalAnswer: uniqueIcon.id,
      promptAr,
      optionCanonicalOrder: options.map((o) => o.canonicalValue),
    });

    return {
      id: `q_l1_int_04_${fingerprints.display.slice(0, 8)}`,
      templateId: "L1-INT-04",
      scenarioId: uniqueIcon.id,
      axis: "VIS",
      level: 1,
      grades: [1, 2],
      points: req.points,
      difficulty: pointsToDifficulty(req.points),
      type: "visual-choice",
      prompt: {
        ar: promptAr,
        en: "On this board, every icon appears TWICE except for one icon that appears only ONCE. Which icon appears only once?",
      },
      visual: {
        component: "ShapeGrid",
        rendererVersion: "1.0.0",
        ariaLabelAr: "لوحة تحتوي 11 بطاقة لرموز متكررة ما عدا رمز واحد فريد",
        preserveLtrCoordinates: true,
        data: {
          variant: "cards",
          cols: 4,
          cells: boardIcons.map((ic) => ({ assetId: ic.id, fill: ic.fill })),
          captionAr: "ابحث عن الرمز الوحيد الذي لا يوجد له شبيه",
          captionEn: "Find the only icon with no twin",
        },
      },
      options,
      correctOptionId: correctOpt.id,
      parameters,
      explanation: {
        summaryAr: `الرمز الفريد الذي ظهر مرةً واحدةً فقط دون شبيه هو (${uniqueIcon.ar}).`,
        summaryEn: `Every other icon appears twice; only (${uniqueIcon.en}) appears once.`,
        stepsAr: [
          "نشطب ذهنياً كل رمزين متطابقين يظهران معاً في اللوحة.",
          "نجد أن خمسة رموز تكرّر كلٌّ منها مرتين بالضبط.",
          `يبقى رمز (${uniqueIcon.ar}) وحيداً دون شبيه — فهو الإجابة الصحيحة.`,
        ],
        stepsEn: [
          "Pair up every twin icon on the board.",
          "Five different icons appear twice each.",
          `Only (${uniqueIcon.en}) is left without a twin!`,
        ],
        hintsAr: [
          "ابدأ بالخيارات الخمسة وابحث عن توأم كل رمز في اللوحة.",
          "إذا وجدت الرمز مرتين في اللوحة فاستبعده فوراً.",
          "الرمز الذي لا تجد له نسخةً ثانيةً هو الجواب الصحيح.",
        ],
        hintsEn: [
          "Check each of the 5 option icons on the board to see if it has a twin.",
          "Eliminate any icon you spot twice.",
          "The icon that appears only once is the answer.",
        ],
      },
      seed: req.seed,
      version: INTL_VERSION,
      fingerprint: fingerprints,
      status: "approved",
    };
  },
  solveIndependently(q): IndependentSolverResult {
    const boardIds = q.parameters.boardIds as string[];
    const freq = new Map<string, number>();
    for (const id of boardIds) freq.set(id, (freq.get(id) ?? 0) + 1);
    const singles = Array.from(freq.entries())
      .filter(([, c]) => c === 1)
      .map(([id]) => id);
    const matching = q.options
      .filter((o) => singles.includes(o.canonicalValue))
      .map((o) => o.id);
    return {
      matchingOptionIds: matching,
      expectedCanonicalAnswer: singles[0] || "",
      notes: `Verified unique singleton icon: ${singles.join(", ")}.`,
    };
  },
};

/* ═══════════════════════════════════════════════════════════════════
   L1-INT-05 (Kangaroo 2023 Q6): Mixed Animals Total Legs Count
   ═══════════════════════════════════════════════════════════════════ */
const LEG_SCENARIOS = [
  {
    id: "cats-ducks",
    a: { asset: "cat", fill: "#F59E0B", legs: 4, ar: "القطط", en: "Cats" },
    b: { asset: "duck", fill: "#EAB308", legs: 2, ar: "البطّات", en: "Ducks" },
  },
  {
    id: "rabbits-birds",
    a: { asset: "rabbit", fill: "#EC4899", legs: 4, ar: "الأرانب", en: "Rabbits" },
    b: { asset: "bird", fill: "#0EA5E9", legs: 2, ar: "العصافير", en: "Birds" },
  },
  {
    id: "sheep-birds",
    a: { asset: "sheep", fill: "#64748B", legs: 4, ar: "الخراف", en: "Sheep" },
    b: { asset: "duck", fill: "#F59E0B", legs: 2, ar: "البطّات", en: "Ducks" },
  },
];

export const L1_INT_05_ANIMAL_LEGS: TemplateGeneratorModule = {
  templateId: "L1-INT-05",
  axis: "NUM",
  version: INTL_VERSION,
  supportedPoints: [3],
  scenarios: ["default"],
  generate(req): ChallengeQuestionInternal {
    const rng = createDeterministicRng({
      seed: req.seed,
      version: req.version ?? INTL_VERSION,
      templateId: "L1-INT-05",
      scenarioId: req.scenarioId ?? "animal-legs",
    });

    const sc = rng.pick(LEG_SCENARIOS);
    const countA = rng.int(2, 4);
    const countB = rng.int(2, 5);
    const totalLegs = countA * sc.a.legs + countB * sc.b.legs;

    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: totalLegs,
      pedagogicalDistractors: [
        countA + countB,
        totalLegs - 2,
        totalLegs + 2,
        totalLegs + 4,
        (countA + countB) * 2,
      ],
      minAllowed: 6,
      maxAllowed: 32,
      formatAr: (n) => arCount(n, AR_NOUNS.leg),
      formatEn: (n) => `${n} legs`,
    });

    const promptAr = `كم مجموع أرجل جميع هذه الحيوانات معاً؟`;
    const parameters = { countA, legsA: sc.a.legs, countB, legsB: sc.b.legs, totalLegs };
    const fingerprints = computeQuestionFingerprints({
      templateId: "L1-INT-05",
      scenarioId: sc.id,
      points: req.points,
      mathParameters: { countA, countB },
      canonicalAnswer: String(totalLegs),
      promptAr: `${sc.id}-${countA}-${countB}`,
      optionCanonicalOrder: options.map((o) => o.canonicalValue),
    });

    return {
      id: `q_l1_int_05_${fingerprints.display.slice(0, 8)}`,
      templateId: "L1-INT-05",
      scenarioId: sc.id,
      axis: "NUM",
      level: 1,
      grades: [1, 2],
      points: req.points,
      difficulty: pointsToDifficulty(req.points),
      type: "numeric-choice",
      prompt: {
        ar: promptAr,
        en: "How many legs do all these animals have altogether?",
      },
      visual: {
        component: "ChoiceScene",
        rendererVersion: "1.0.0",
        ariaLabelAr: `مجموعتان من الحيوانات: ${countA} من ${sc.a.ar} و${countB} من ${sc.b.ar}`,
        preserveLtrCoordinates: true,
        data: {
          groups: [
            {
              titleAr: `${sc.a.ar} (4 أرجل لكلّ منها)`,
              titleEn: `${sc.a.en} (4 legs each)`,
              items: Array.from({ length: countA }, () => ({
                assetId: sc.a.asset,
                fill: sc.a.fill,
              })),
            },
            {
              titleAr: `${sc.b.ar} (رجلان لكلّ منها)`,
              titleEn: `${sc.b.en} (2 legs each)`,
              items: Array.from({ length: countB }, () => ({
                assetId: sc.b.asset,
                fill: sc.b.fill,
              })),
            },
          ],
        },
      },
      options,
      correctOptionId,
      parameters,
      explanation: {
        summaryAr: `مجموع الأرجل = (${countA} × 4) + (${countB} × 2) = ${countA * 4} + ${countB * 2} = ${arCount(totalLegs, AR_NOUNS.leg)}.`,
        summaryEn: `Total legs = (${countA} × 4) + (${countB} × 2) = ${countA * 4} + ${countB * 2} = ${totalLegs} legs.`,
        stepsAr: [
          `عدد أرجل ${sc.a.ar} = ${countA} × 4 = ${arCount(countA * 4, AR_NOUNS.leg)}.`,
          `عدد أرجل ${sc.b.ar} = ${countB} × 2 = ${arCount(countB * 2, AR_NOUNS.leg)}.`,
          `نجمع العددين معاً: ${countA * 4} + ${countB * 2} = ${arCount(totalLegs, AR_NOUNS.leg)}.`,
        ],
        stepsEn: [
          `Legs of ${sc.a.en} = ${countA} × 4 = ${countA * 4}.`,
          `Legs of ${sc.b.en} = ${countB} × 2 = ${countB * 2}.`,
          `Total legs = ${countA * 4} + ${countB * 2} = ${totalLegs}.`,
        ],
        hintsAr: [
          `احسب أرجل ${sc.a.ar} أولاً بالعدّ أربعاً أربعاً.`,
          `احسب أرجل ${sc.b.ar} بالعدّ اثنتين اثنتين.`,
          "اجمع الناتجين معاً.",
        ],
        hintsEn: [
          `Count the ${sc.a.en}'s legs by 4s first.`,
          `Count the ${sc.b.en}'s legs by 2s.`,
          "Add both totals together.",
        ],
      },
      seed: req.seed,
      version: INTL_VERSION,
      fingerprint: fingerprints,
      status: "approved",
    };
  },
  solveIndependently(q): IndependentSolverResult {
    const { countA, legsA, countB, legsB } = q.parameters as {
      countA: number;
      legsA: number;
      countB: number;
      legsB: number;
    };
    const ans = countA * legsA + countB * legsB;
    const matching = q.options
      .filter((o) => o.canonicalValue === String(ans))
      .map((o) => o.id);
    return {
      matchingOptionIds: matching,
      expectedCanonicalAnswer: String(ans),
      notes: `Verified ${countA}*${legsA} + ${countB}*${legsB} = ${ans} legs.`,
    };
  },
};

export const L1_INT_TIER3: readonly TemplateGeneratorModule[] = [
  L1_INT_01_BIRTHDAY_CANDLES,
  L1_INT_02_TRIANGLE_MOSAIC,
  L1_INT_03_WORD_LETTER_COUNT,
  L1_INT_04_UNIQUE_ICON,
  L1_INT_05_ANIMAL_LEGS,
];
