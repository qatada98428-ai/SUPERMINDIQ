/**
 * Axis 07 (TIM — Queue Positions, Analog Clocks & Calendar Sequences)
 * 3 distinct Kangaroo-grade Level 1 generators: L1-TIM-01, L1-TIM-02, L1-TIM-03
 */

import type { TemplateGeneratorModule } from "../types";
import { createDeterministicRng } from "../prng";
import { AR_NOUNS, arCount } from "../arabic-grammar";
import { buildFiveNumericOptions } from "./num/shared";
import {
  assembleQuestion,
  buildFiveLabeledOptions,
  makeCanonicalSolver,
} from "./axis-helpers";

/* ═══════════════════════════════════════════════════════════════════
   L1-TIM-01: Queue / Line Position Puzzle (Kangaroo Classic!)
   ═══════════════════════════════════════════════════════════════════ */
export const L1_TIM_01_MODULE: TemplateGeneratorModule = {
  templateId: "L1-TIM-01",
  axis: "TIM",
  version: "1.0.0",
  supportedPoints: [3, 4, 5],
  scenarios: ["default"],
  generate({ seed, points, version = "1.0.0" }) {
    const rng = createDeterministicRng({
      seed,
      version,
      templateId: "L1-TIM-01",
      scenarioId: "queue-rank",
    });

    const frontRank = points === 3 ? rng.int(2, 4) : rng.int(3, 6);
    const backRank = points === 3 ? rng.int(2, 4) : rng.int(3, 6);
    const total = frontRank + backRank - 1;

    const hero = rng.pick([
      { ar: "أحمد", en: "Ahmad", assetId: "kid", fill: "#6344F5", isFem: false },
      { ar: "سلمى", en: "Salma", assetId: "kid", fill: "#EC4899", isFem: true },
      { ar: "الأرنب", en: "The Bunny", assetId: "bunny", fill: "#F472B6", isFem: false },
    ]);

    // Build visual illustration of up to 7 members (or exact queue when total <= 8)
    const displayCount = Math.min(total, 7);
    const highlightIdx = Math.min(frontRank - 1, displayCount - 1);
    const members = Array.from({ length: displayCount }, (_, i) => ({
      assetId: i === highlightIdx ? hero.assetId : "kid",
      fill:
        i === highlightIdx
          ? hero.fill
          : ["#3B82F6", "#10B981", "#F59E0B", "#8B5CF6"][i % 4],
      nameAr: i === highlightIdx ? hero.ar : `#${i + 1}`,
      nameEn: i === highlightIdx ? hero.en : `#${i + 1}`,
      highlight: i === highlightIdx,
    }));

    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: total,
      pedagogicalDistractors: [
        frontRank + backRank, // Classic Kangaroo trap: double-counting hero!
        total - 1,
        total + 2,
        Math.max(2, total - 2),
      ],
      minAllowed: 3,
      maxAllowed: 20,
      formatAr: (n) => `${n} في الطابور`,
      formatEn: (n) => `${n} in line`,
    });

    return assembleQuestion({
      templateId: "L1-TIM-01",
      scenarioId: "queue-rank",
      axis: "TIM",
      points,
      seed,
      version,
      promptAr: hero.isFem
        ? `تقف ${hero.ar} في طابور منتظم، وترتيبها رقم ${frontRank} من المقدمة، ورقم ${backRank} من النهاية. كم العدد الكلي للواقفين في الطابور؟`
        : `يقف ${hero.ar} في طابور منتظم، وترتيبه رقم ${frontRank} من المقدمة، ورقم ${backRank} من النهاية. كم العدد الكلي للواقفين في الطابور؟`,
      promptEn: `${hero.en} is standing in a straight line. Counting from the front, ${hero.en} is #${frontRank}; counting from the back, ${hero.en} is #${backRank}. How many are in the line altogether?`,
      parameters: { frontRank, backRank },
      visual: {
        component: "QueueScene",
        rendererVersion: "1.0.0",
        ariaLabelAr: "طابور من الأطفال يوضح موقع البطل من الأمام والخلف",
        ariaLabelEn: "Line of children illustrating front and back ranks",
        preserveLtrCoordinates: true,
        data: {
          members,
          frontLabelAr: "مقدمة الطابور",
          frontLabelEn: "Front of Line",
        },
      },
      options,
      correctOptionId,
      explanation: {
        summaryAr: `نجمع الترتيبين ثم نطرح 1 لأننا عددنا ${hero.ar} مرتين: ${frontRank} + ${backRank} − 1 = ${total}.`,
        summaryEn: `Add both positions and subtract 1 so ${hero.en} is not counted twice: ${frontRank} + ${backRank} − 1 = ${total}.`,
        stepsAr: [
          `أمام ${hero.ar} يقف ${frontRank - 1} وخلفه يقف ${backRank - 1}.`,
          `المجموع الكلي = ${frontRank - 1} + 1 + ${backRank - 1} = ${total}.`,
        ],
        stepsEn: [
          `There are ${frontRank - 1} ahead and ${backRank - 1} behind ${hero.en}.`,
          `Total = ${frontRank - 1} + 1 + ${backRank - 1} = ${total}.`,
        ],
        hintsAr: [
          `انتبه! لا تعدّ ${hero.ar} مرتين!`,
          `كم شخصاً يقف أمام ${hero.ar}؟ وكم شخصاً يقف خلفه؟`,
          `احسب: (${frontRank} + ${backRank}) − 1.`,
        ],
        hintsEn: [
          `Careful not to count ${hero.en} twice!`,
          `Count how many stand ahead (${frontRank - 1}) and behind (${backRank - 1}).`,
          `Compute (${frontRank} + ${backRank}) − 1.`,
        ],
      },
    });
  },
  solveIndependently: makeCanonicalSolver((params) => {
    const f = params.frontRank as number;
    const b = params.backRank as number;
    return String(f + b - 1);
  }, "Inclusion-exclusion queue length"),
};

/* ═══════════════════════════════════════════════════════════════════
   L1-TIM-02: Analog Clock & Elapsed Time Passage
   ═══════════════════════════════════════════════════════════════════ */
export const L1_TIM_02_MODULE: TemplateGeneratorModule = {
  templateId: "L1-TIM-02",
  axis: "TIM",
  version: "1.0.0",
  supportedPoints: [3, 4, 5],
  scenarios: ["default"],
  generate({ seed, points, version = "1.0.0" }) {
    const rng = createDeterministicRng({
      seed,
      version,
      templateId: "L1-TIM-02",
      scenarioId: "clock-elapsed",
    });

    const startHour = rng.int(1, 9);
    const startMin = points === 3 ? 0 : rng.pick([0, 30]);
    const addMinutes =
      points === 3
        ? rng.pick([60, 120])
        : points === 4
          ? rng.pick([90, 120, 150])
          : rng.pick([90, 150, 210]);

    const startTotal = startHour * 60 + startMin;
    const endTotal = startTotal + addMinutes;
    const endHourRaw = Math.floor(endTotal / 60) % 12;
    const endHour = endHourRaw === 0 ? 12 : endHourRaw;
    const endMin = endTotal % 60;

    const fmt = (h: number, m: number) =>
      `${h}:${String(m).padStart(2, "0")}`;

    const correctKey = fmt(endHour, endMin);

    const distractorMinutes = [
      endTotal - 60,
      endTotal + 60,
      endTotal + 30,
      endTotal - 30,
      startTotal + 60,
      endTotal + 120,
    ];

    const distractorCandidates = distractorMinutes.map((tot) => {
      const safe = ((tot % 720) + 720) % 720;
      const hRaw = Math.floor(safe / 60) % 12;
      const h = hRaw === 0 ? 12 : hRaw;
      const m = safe % 60;
      const label = fmt(h, m);
      return { canonicalValue: label, labelAr: label, labelEn: label };
    });

    const { options, correctOptionId } = buildFiveLabeledOptions({
      rng,
      correct: {
        canonicalValue: correctKey,
        labelAr: correctKey,
        labelEn: correctKey,
      },
      distractors: distractorCandidates,
    });

    const durationAr =
      addMinutes === 60
        ? "ساعة واحدة"
        : addMinutes === 90
          ? "ساعة ونصف"
          : addMinutes === 120
            ? "ساعتين"
            : addMinutes === 150
              ? "ساعتين ونصف"
              : "ثلاث ساعات ونصف";

    const durationEn =
      addMinutes === 60
        ? "1 hour"
        : addMinutes === 90
          ? "1 hour and 30 minutes"
          : addMinutes === 120
            ? "2 hours"
            : addMinutes === 150
              ? "2 hours and 30 minutes"
              : "3 hours and 30 minutes";

    return assembleQuestion({
      templateId: "L1-TIM-02",
      scenarioId: "clock-elapsed",
      axis: "TIM",
      points,
      seed,
      version,
      promptAr: `تشير الساعة إلى وقت بداية حصة الرسم. إذا استمرت الحصة ${durationAr}، ففي أي ساعة ستنتهي؟`,
      promptEn: `The clock shows when Art Class begins. If the class lasts ${durationEn}, what time will it end?`,
      parameters: { startHour, startMin, addMinutes },
      visual: {
        component: "ClockScene",
        rendererVersion: "1.0.0",
        ariaLabelAr: `ساعة عقارب تشير إلى ${fmt(startHour, startMin)}`,
        ariaLabelEn: `Analog clock showing ${fmt(startHour, startMin)}`,
        preserveLtrCoordinates: true,
        data: {
          hour: startHour,
          minute: startMin,
          captionAr: "اقرأ وقت البداية من الساعة",
          captionEn: "Read the starting time on the clock",
        },
      },
      options,
      correctOptionId,
      explanation: {
        summaryAr: `بدأت الحصة الساعة ${fmt(startHour, startMin)}، وبإضافة ${durationAr} تنتهي الساعة ${correctKey}.`,
        summaryEn: `Class starts at ${fmt(startHour, startMin)}; adding ${durationEn} gives ${correctKey}.`,
        stepsAr: [
          `العقرب القصير (الساعات) والطويل (الدقائق) يشيران إلى ${fmt(startHour, startMin)}.`,
          `نضيف ${durationAr} لنصل إلى الساعة ${correctKey}.`,
        ],
        stepsEn: [
          `The clock shows ${fmt(startHour, startMin)}.`,
          `Adding ${durationEn} brings us to ${correctKey}.`,
        ],
        hintsAr: [
          "العقرب الأسود القصير يدل على الساعة، والأزرق الطويل يدل على الدقائق.",
          "إذا كان العقرب الطويل على 6 فهذا يعني 30 دقيقة (ونصف).",
          `ابدأ من ${fmt(startHour, startMin)} وتقدم للأمام ${durationAr}.`,
        ],
        hintsEn: [
          "The short dark hand shows hours; the long blue hand shows minutes.",
          "Minute hand on 6 means :30 (half past).",
          `Start at ${fmt(startHour, startMin)} and add ${durationEn}.`,
        ],
      },
    });
  },
  solveIndependently: makeCanonicalSolver((params) => {
    const sh = params.startHour as number;
    const sm = params.startMin as number;
    const add = params.addMinutes as number;
    const tot = sh * 60 + sm + add;
    const hRaw = Math.floor(tot / 60) % 12;
    const h = hRaw === 0 ? 12 : hRaw;
    const m = tot % 60;
    return `${h}:${String(m).padStart(2, "0")}`;
  }, "Analog clock addition"),
};

/* ═══════════════════════════════════════════════════════════════════
   L1-TIM-03: Days of the Week & Calendar Sequence Reasoning
   ═══════════════════════════════════════════════════════════════════ */
const DAYS = [
  { id: "sat", ar: "السبت", en: "Saturday" },
  { id: "sun", ar: "الأحد", en: "Sunday" },
  { id: "mon", ar: "الاثنين", en: "Monday" },
  { id: "tue", ar: "الثلاثاء", en: "Tuesday" },
  { id: "wed", ar: "الأربعاء", en: "Wednesday" },
  { id: "thu", ar: "الخميس", en: "Thursday" },
  { id: "fri", ar: "الجمعة", en: "Friday" },
] as const;

export const L1_TIM_03_MODULE: TemplateGeneratorModule = {
  templateId: "L1-TIM-03",
  axis: "TIM",
  version: "1.0.0",
  supportedPoints: [3, 4, 5],
  scenarios: ["default"],
  generate({ seed, points, version = "1.0.0" }) {
    const rng = createDeterministicRng({
      seed,
      version,
      templateId: "L1-TIM-03",
      scenarioId: "calendar-days",
    });

    const todayIdx = rng.int(0, 6);
    const yesterdayIdx = (todayIdx + 6) % 7;
    const shiftForward = points === 3 ? 2 : points === 4 ? 3 : 4;
    const answerIdx = (todayIdx + shiftForward) % 7;

    const givenDay = points === 3 ? DAYS[todayIdx] : DAYS[yesterdayIdx];
    const answerDay = DAYS[answerIdx];

    const distractorDays = DAYS.filter((_, i) => i !== answerIdx);
    const pickedDistractors = rng.sample(distractorDays, 4);

    const { options, correctOptionId } = buildFiveLabeledOptions({
      rng,
      correct: {
        canonicalValue: answerDay.id,
        labelAr: answerDay.ar,
        labelEn: answerDay.en,
      },
      distractors: pickedDistractors.map((d) => ({
        canonicalValue: d.id,
        labelAr: d.ar,
        labelEn: d.en,
      })),
    });

    const promptAr =
      points === 3
        ? `إذا كان اليوم هو ${givenDay.ar}، فما اسم اليوم بعد يومين من اليوم؟`
        : `إذا كان أمس هو ${givenDay.ar}، فما اسم اليوم بعد ${arCount(shiftForward, AR_NOUNS.day, "acc")} من اليوم؟`;

    const promptEn =
      points === 3
        ? `If today is ${givenDay.en}, what day of the week will it be 2 days from today?`
        : `If yesterday was ${givenDay.en}, what day of the week will it be ${shiftForward} days from today?`;

    return assembleQuestion({
      templateId: "L1-TIM-03",
      scenarioId: "calendar-days",
      axis: "TIM",
      points,
      seed,
      version,
      promptAr,
      promptEn,
      parameters: {
        todayIdx,
        shiftForward,
      },
      visual: {
        component: "EventCards",
        rendererVersion: "1.0.0",
        ariaLabelAr: "بطاقات أيام الأسبوع المتتالية",
        ariaLabelEn: "Sequential days of the week cards",
        preserveLtrCoordinates: true,
        data: {
          cards: [
            {
              badge: points === 3 ? "اليوم" : "أمس",
              titleAr: givenDay.ar,
              titleEn: givenDay.en,
              highlight: true,
            },
            {
              badge: points === 3 ? "+1" : "اليوم",
              titleAr: "؟",
              titleEn: "?",
            },
            {
              badge: points === 3 ? "+2" : `+${shiftForward}`,
              titleAr: "المطلوب",
              titleEn: "Target",
            },
          ],
        },
      },
      options,
      correctOptionId,
      explanation: {
        summaryAr: `اليوم هو ${DAYS[todayIdx].ar}، وبالتقدّم ${arCount(shiftForward, AR_NOUNS.day, "acc")} نصل إلى يوم ${answerDay.ar}.`,
        summaryEn: `Today is ${DAYS[todayIdx].en}; counting ${shiftForward} days forward reaches ${answerDay.en}.`,
        stepsAr: [
          points === 3
            ? `نبدأ من اليوم (${DAYS[todayIdx].ar}).`
            : `بما أن أمس كان ${givenDay.ar}، فاليوم هو ${DAYS[todayIdx].ar}.`,
          `نعدّ ${arCount(shiftForward, AR_NOUNS.day, "acc")} للأمام لنصل إلى يوم ${answerDay.ar}.`,
        ],
        stepsEn: [
          points === 3
            ? `Start from today (${DAYS[todayIdx].en}).`
            : `Since yesterday was ${givenDay.en}, today is ${DAYS[todayIdx].en}.`,
          `Count ${shiftForward} days ahead to reach ${answerDay.en}.`,
        ],
        hintsAr: [
          "حدّد أولاً: ما اسم «اليوم»؟",
          "تذكّر ترتيب أيام الأسبوع: السبت، الأحد، الاثنين، الثلاثاء، الأربعاء، الخميس، الجمعة.",
          `تقدَّم ${arCount(shiftForward, AR_NOUNS.step, "acc")} بعد يوم ${DAYS[todayIdx].ar}.`,
        ],
        hintsEn: [
          "First find out what day TODAY is.",
          "Count forward one day at a time through the week.",
          `Move ${shiftForward} days past ${DAYS[todayIdx].en}.`,
        ],
      },
    });
  },
  solveIndependently: makeCanonicalSolver((params) => {
    const t = params.todayIdx as number;
    const s = params.shiftForward as number;
    return DAYS[(t + s) % 7].id;
  }, "Modular weekday sequence"),
};

export const TIM_GENERATOR_MODULES: readonly TemplateGeneratorModule[] = [
  L1_TIM_01_MODULE,
  L1_TIM_02_MODULE,
  L1_TIM_03_MODULE,
] as const;
