/**
 * Axis 06 (LOG — Deduction Clues, Venn Rings & Elimination Puzzles)
 * 3 distinct Kangaroo-grade Level 1 generators: L1-LOG-01, L1-LOG-02, L1-LOG-03
 */

import type { TemplateGeneratorModule } from "../types";
import { createDeterministicRng } from "../prng";
import { buildFiveNumericOptions } from "./num/shared";
import {
  assembleQuestion,
  buildFiveLabeledOptions,
  makeCanonicalSolver,
} from "./axis-helpers";

/* ═══════════════════════════════════════════════════════════════════
   L1-LOG-01: Three Friends & Colored Hats Deduction
   ═══════════════════════════════════════════════════════════════════ */
export const L1_LOG_01_MODULE: TemplateGeneratorModule = {
  templateId: "L1-LOG-01",
  axis: "LOG",
  version: "1.0.0",
  supportedPoints: [3, 4, 5],
  scenarios: ["default"],
  generate({ seed, points, version = "1.0.0" }) {
    const rng = createDeterministicRng({
      seed,
      version,
      templateId: "L1-LOG-01",
      scenarioId: "friends-hats-deduction",
    });

    const kids = rng.sample(
      [
        { id: "sara", ar: "سارة", en: "Sara" },
        { id: "omar", ar: "عمر", en: "Omar" },
        { id: "lina", ar: "لينا", en: "Lina" },
        { id: "zaid", ar: "زيد", en: "Zaid" },
        { id: "noor", ar: "نور", en: "Noor" },
      ],
      3
    );

    const hats = rng.sample(
      [
        { id: "red", ar: "الحمراء", en: "Red", fill: "#F43F5E" },
        { id: "blue", ar: "الزرقاء", en: "Blue", fill: "#3B82F6" },
        { id: "green", ar: "الخضراء", en: "Green", fill: "#10B981" },
        { id: "amber", ar: "الصفراء", en: "Yellow", fill: "#F59E0B" },
        { id: "purple", ar: "البنفسجية", en: "Purple", fill: "#8B5CF6" },
      ],
      5
    );

    // True pairing: kids[0] -> hats[0], kids[1] -> hats[1], kids[2] -> hats[2]
    // Clues guarantee a unique solution:
    // Clue 1: kids[0] wears hats[0] (easy) OR kids[0] does NOT wear hats[1] and NOT hats[2] (medium/hard)
    // Clue 2: kids[1] does NOT wear hats[2]
    // Question asks: which hat does kids[2] (or kids[1]) wear?
    const askIdx = points === 3 ? 2 : rng.pick([1, 2]);
    const targetKid = kids[askIdx];
    const targetHat = hats[askIdx];

    const clue1Ar =
      points === 3
        ? `${kids[0].ar} يرتدي القبعة ${hats[0].ar}.`
        : `${kids[0].ar} لا يرتدي القبعة ${hats[1].ar} ولا القبعة ${hats[2].ar}.`;
    const clue2Ar = `${kids[1].ar} لا يرتدي القبعة ${hats[2].ar}.`;

    const clue1En =
      points === 3
        ? `${kids[0].en} wears the ${hats[0].en} hat.`
        : `${kids[0].en} wears neither the ${hats[1].en} hat nor the ${hats[2].en} hat.`;
    const clue2En = `${kids[1].en} does NOT wear the ${hats[2].en} hat.`;

    const { options, correctOptionId } = buildFiveLabeledOptions({
      rng,
      correct: {
        canonicalValue: targetHat.id,
        labelAr: `القبعة ${targetHat.ar}`,
        labelEn: `${targetHat.en} Hat`,
      },
      distractors: hats
        .filter((h) => h.id !== targetHat.id)
        .map((h) => ({
          canonicalValue: h.id,
          labelAr: `القبعة ${h.ar}`,
          labelEn: `${h.en} Hat`,
        })),
    });

    return assembleQuestion({
      templateId: "L1-LOG-01",
      scenarioId: "friends-hats-deduction",
      axis: "LOG",
      points,
      seed,
      version,
      promptAr: `يلبس كل من ${kids[0].ar} و${kids[1].ar} و${kids[2].ar} قبعة مختلفة من القبعات الثلاث المرسومة. نعلم أن: ${clue1Ar} و${clue2Ar} ما لون قبعة ${targetKid.ar}؟`,
      promptEn: `${kids[0].en}, ${kids[1].en}, and ${kids[2].en} each wear a different hat shown below. Clues: ${clue1En} ${clue2En} Which hat does ${targetKid.en} wear?`,
      parameters: {
        hatIds: [hats[0].id, hats[1].id, hats[2].id],
        askIdx,
      },
      visual: {
        component: "ChoiceScene",
        rendererVersion: "1.0.0",
        ariaLabelAr: "ثلاث قبعات ملونة وثلاثة أطفال",
        ariaLabelEn: "Three colored hats and three friends",
        preserveLtrCoordinates: true,
        data: {
          groups: [
            {
              titleAr: "القبعات الثلاث",
              titleEn: "The 3 Hats",
              items: [hats[0], hats[1], hats[2]].map((h) => ({
                assetId: "hat",
                fill: h.fill,
                labelAr: h.ar,
                labelEn: h.en,
              })),
            },
            {
              titleAr: "الأصدقاء",
              titleEn: "The Friends",
              items: kids.map((k, idx) => ({
                assetId: "kid",
                fill: ["#6344F5", "#0EA5E9", "#F59E0B"][idx],
                labelAr: k.ar,
                labelEn: k.en,
              })),
            },
          ],
        },
      },
      options,
      correctOptionId,
      explanation: {
        summaryAr: `بالاستبعاد المنطقي: ${kids[0].ar} ← ${hats[0].ar}، ${kids[1].ar} ← ${hats[1].ar}، ${kids[2].ar} ← ${hats[2].ar}.`,
        summaryEn: `By elimination: ${kids[0].en} → ${hats[0].en}, ${kids[1].en} → ${hats[1].en}, ${kids[2].en} → ${hats[2].en}.`,
        stepsAr: [
          `من المعلومة الأولى نعرف أن ${kids[0].ar} يرتدي القبعة ${hats[0].ar}.`,
          `تبقّت قبعتان (${hats[1].ar} و${hats[2].ar})، ولأن ${kids[1].ar} لا يرتدي ${hats[2].ar} إذن يرتدي ${hats[1].ar}.`,
          `وبالتالي ${kids[2].ar} يرتدي القبعة ${hats[2].ar}.`,
        ],
        stepsEn: [
          `Clue 1 confirms ${kids[0].en} wears the ${hats[0].en} hat.`,
          `Since ${kids[1].en} cannot wear ${hats[2].en}, ${kids[1].en} must wear ${hats[1].en}.`,
          `That leaves ${hats[2].en} for ${kids[2].en}.`,
        ],
        hintsAr: [
          `ابدأ بالبحث عن قبعة ${kids[0].ar} أولاً.`,
          `بعد أن تحذف قبعة ${kids[0].ar} تبقّت قبعتان فقط.`,
          `استخدم المعلومة الثانية لتعرف من يأخذ كل قبعة.`,
        ],
        hintsEn: [
          `Start by figuring out ${kids[0].en}'s hat first.`,
          "Cross that hat off so only two hats remain.",
          "Use the second clue to assign the last two hats.",
        ],
      },
    });
  },
  solveIndependently: makeCanonicalSolver((params) => {
    const hatIds = params.hatIds as string[];
    const askIdx = params.askIdx as number;
    return hatIds[askIdx];
  }, "Elimination logic assignment"),
};

/* ═══════════════════════════════════════════════════════════════════
   L1-LOG-02: Venn Rings Set Logic (Overlapping Groups)
   ═══════════════════════════════════════════════════════════════════ */
export const L1_LOG_02_MODULE: TemplateGeneratorModule = {
  templateId: "L1-LOG-02",
  axis: "LOG",
  version: "1.0.0",
  supportedPoints: [3, 4, 5],
  scenarios: ["default"],
  generate({ seed, points, version = "1.0.0" }) {
    const rng = createDeterministicRng({
      seed,
      version,
      templateId: "L1-LOG-02",
      scenarioId: "venn-rings",
    });

    const leftOnly = rng.int(3, points === 3 ? 6 : 8);
    const both = rng.int(2, points === 3 ? 4 : 6);
    const rightOnly = rng.int(3, points === 3 ? 6 : 8);

    const askMode: "total" | "leftAll" | "onlyOne" =
      points === 3 ? "total" : points === 4 ? "leftAll" : "onlyOne";

    const pair = rng.pick([
      { lAr: "كرة القدم", lEn: "Soccer", rAr: "السباحة", rEn: "Swimming" },
      { lAr: "الرسم", lEn: "Drawing", rAr: "الشطرنج", rEn: "Chess" },
      { lAr: "التفاح", lEn: "Apples", rAr: "الموز", rEn: "Bananas" },
    ]);

    const correct =
      askMode === "total"
        ? leftOnly + both + rightOnly
        : askMode === "leftAll"
          ? leftOnly + both
          : leftOnly + rightOnly;

    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct,
      pedagogicalDistractors: [
        leftOnly + both + rightOnly + both,
        leftOnly,
        both,
        leftOnly + rightOnly,
        leftOnly + both,
      ],
      minAllowed: 2,
      maxAllowed: 35,
      formatAr: (n) => `${n} طلاب`,
      formatEn: (n) => `${n} students`,
    });

    const promptAr =
      askMode === "total"
        ? `يوضح المخطط أعداد الطلاب الذين يحبون ${pair.lAr} و${pair.rAr}. كم عدد جميع الطلاب في المخطط (دون تكرار)؟`
        : askMode === "leftAll"
          ? `يوضح المخطط أعداد الطلاب الذين يحبون ${pair.lAr} و${pair.rAr}. كم عدد جميع الطلاب الذين يحبون ${pair.lAr}؟`
          : `يوضح المخطط أعداد الطلاب الذين يحبون ${pair.lAr} و${pair.rAr}. كم عدد الطلاب الذين يحبون هواية واحدة فقط (وليس الاثنتين معاً)؟`;

    const promptEn =
      askMode === "total"
        ? `The diagram shows how many students like ${pair.lEn} and ${pair.rEn}. How many students are in the diagram altogether?`
        : askMode === "leftAll"
          ? `The diagram shows students who like ${pair.lEn} and ${pair.rEn}. How many students in total like ${pair.lEn}?`
          : `The diagram shows students who like ${pair.lEn} and ${pair.rEn}. How many students like ONLY ONE activity (not both)?`;

    return assembleQuestion({
      templateId: "L1-LOG-02",
      scenarioId: "venn-rings",
      axis: "LOG",
      points,
      seed,
      version,
      promptAr,
      promptEn,
      parameters: { leftOnly, both, rightOnly, askMode },
      visual: {
        component: "SetScene",
        rendererVersion: "1.0.0",
        ariaLabelAr: "مخطط دائرتين متقاطعتين يوضح أعداد الطلاب في كل منطقة",
        ariaLabelEn: "Two overlapping Venn circles showing student counts",
        preserveLtrCoordinates: true,
        data: {
          leftLabelAr: pair.lAr,
          leftLabelEn: pair.lEn,
          rightLabelAr: pair.rAr,
          rightLabelEn: pair.rEn,
          leftOnlyCount: leftOnly,
          bothCount: both,
          rightOnlyCount: rightOnly,
        },
      },
      options,
      correctOptionId,
      explanation: {
        summaryAr:
          askMode === "total"
            ? `نجمع المناطق الثلاث مرة واحدة: ${leftOnly} + ${both} + ${rightOnly} = ${correct}.`
            : askMode === "leftAll"
              ? `دائرة ${pair.lAr} الكاملة تضم ${leftOnly} + ${both} = ${correct}.`
              : `نجمع الطرفين دون المنطقة الوسطى المشتركة: ${leftOnly} + ${rightOnly} = ${correct}.`,
        summaryEn:
          askMode === "total"
            ? `Add all three regions once: ${leftOnly} + ${both} + ${rightOnly} = ${correct}.`
            : askMode === "leftAll"
              ? `The full ${pair.lEn} circle contains ${leftOnly} + ${both} = ${correct}.`
              : `Add the two outer regions (excluding the overlap): ${leftOnly} + ${rightOnly} = ${correct}.`,
        stepsAr: [
          `المنطقة اليسرى فقط = ${leftOnly}، المشتركة = ${both}، اليمنى فقط = ${rightOnly}.`,
          `نجمع الأعداد المطلوبة لنحصل على ${correct} طلاب.`,
        ],
        stepsEn: [
          `Left only = ${leftOnly}, Both = ${both}, Right only = ${rightOnly}.`,
          `Adding the target regions gives ${correct} students.`,
        ],
        hintsAr: [
          "الرقم في الوسط يمثل الطلاب الذين يحبون الاثنين معاً.",
          "انتبه لأي منطقة بالضبط يطلبها السؤال في الدائرتين.",
          "اجمع أعداد المناطق المطلوبة فقط.",
        ],
        hintsEn: [
          "The middle overlap shows students who like both.",
          "Check carefully which regions the question asks for.",
          "Add only the numbers inside the target regions.",
        ],
      },
    });
  },
  solveIndependently: makeCanonicalSolver((params) => {
    const l = params.leftOnly as number;
    const b = params.both as number;
    const r = params.rightOnly as number;
    const m = params.askMode as string;
    if (m === "total") return String(l + b + r);
    if (m === "leftAll") return String(l + b);
    return String(l + r);
  }, "Venn region arithmetic"),
};

/* ═══════════════════════════════════════════════════════════════════
   L1-LOG-03: Treasure Chest Elimination Logic (4 Chests + Clues)
   ═══════════════════════════════════════════════════════════════════ */
export const L1_LOG_03_MODULE: TemplateGeneratorModule = {
  templateId: "L1-LOG-03",
  axis: "LOG",
  version: "1.0.0",
  supportedPoints: [3, 4, 5],
  scenarios: ["default"],
  generate({ seed, points, version = "1.0.0" }) {
    const rng = createDeterministicRng({
      seed,
      version,
      templateId: "L1-LOG-03",
      scenarioId: "treasure-chest-clues",
    });

    const chests = [
      { id: "1", ar: "الصندوق 1 (الأحمر)", en: "Chest 1 (Red)", fill: "#F43F5E" },
      { id: "2", ar: "الصندوق 2 (الأزرق)", en: "Chest 2 (Blue)", fill: "#3B82F6" },
      { id: "3", ar: "الصندوق 3 (الأخضر)", en: "Chest 3 (Green)", fill: "#10B981" },
      { id: "4", ar: "الصندوق 4 (الأصفر)", en: "Chest 4 (Yellow)", fill: "#F59E0B" },
      { id: "5", ar: "الصندوق 5 (البنفسجي)", en: "Chest 5 (Purple)", fill: "#8B5CF6" },
    ];

    const winnerIdx = rng.int(0, 4);
    const winner = chests[winnerIdx];

    // Pick 3 explicit eliminations + 1 positional/parity clue so winner is uniquely determined!
    const others = chests.filter((_, idx) => idx !== winnerIdx);
    const eliminated = rng.sample(others, 3);
    const remainingOther = others.find((o) => !eliminated.includes(o))!;

    const winnerNum = winnerIdx + 1;
    const otherNum = Number(remainingOther.id);
    const compAr =
      winnerNum > otherNum
        ? `رقم الصندوق الذي فيه الكنز أكبر من ${otherNum}.`
        : `رقم الصندوق الذي فيه الكنز أصغر من ${otherNum}.`;
    const compEn =
      winnerNum > otherNum
        ? `The treasure chest's number is GREATER than ${otherNum}.`
        : `The treasure chest's number is LESS than ${otherNum}.`;

    const { options, correctOptionId } = buildFiveLabeledOptions({
      rng,
      correct: {
        canonicalValue: winner.id,
        labelAr: winner.ar,
        labelEn: winner.en,
      },
      distractors: others.map((o) => ({
        canonicalValue: o.id,
        labelAr: o.ar,
        labelEn: o.en,
      })),
    });

    return assembleQuestion({
      templateId: "L1-LOG-03",
      scenarioId: "treasure-chest-clues",
      axis: "LOG",
      points,
      seed,
      version,
      promptAr: `تختبئ النجمة الذهبية داخل صندوق واحد فقط من الصناديق الخمسة. نعلم أن الكنز ليس في الصناديق (${eliminated.map((e) => e.id).join(" و ")})، و${compAr} في أي صندوق يوجد الكنز؟`,
      promptEn: `A golden star is hidden inside exactly ONE of the five chests. Clues: It is NOT in chests (${eliminated.map((e) => e.id).join(", ")}), and ${compEn} Which chest holds the star?`,
      parameters: {
        eliminatedIds: eliminated.map((e) => Number(e.id)),
        compareWith: otherNum,
        isGreater: winnerNum > otherNum,
      },
      visual: {
        component: "ChoiceScene",
        rendererVersion: "1.0.0",
        ariaLabelAr: "خمسة صناديق كنز مرقمة من 1 إلى 5",
        ariaLabelEn: "Five numbered treasure chests from 1 to 5",
        preserveLtrCoordinates: true,
        data: {
          groups: [
            {
              titleAr: "صناديق الكنز الخمسة",
              titleEn: "The 5 Treasure Chests",
              items: chests.map((c) => ({
                assetId: "chest",
                fill: c.fill,
                labelAr: `#${c.id}`,
                labelEn: `#${c.id}`,
              })),
            },
          ],
        },
      },
      options,
      correctOptionId,
      explanation: {
        summaryAr: `بعد استبعاد الصناديق الثلاثة وتطبيق شرط الرقم، يبقى ${winner.ar} فقط.`,
        summaryEn: `Eliminating the three chests and applying the number clue leaves ${winner.en}.`,
        stepsAr: [
          `نستبعد الصناديق (${eliminated.map((e) => e.id).join("، ")}) فيبقى صندوقان فقط: ${winnerNum} و ${otherNum}.`,
          `نطبق الشرط الأخير (${compAr}) لنجد أن الكنز في ${winner.ar}.`,
        ],
        stepsEn: [
          `Remove chests (${eliminated.map((e) => e.id).join(", ")}), leaving only #${winnerNum} and #${otherNum}.`,
          `Apply the comparison clue to pinpoint ${winner.en}.`,
        ],
        hintsAr: [
          "اشطب أرقام الصناديق المستبعدة في ذهنك أولاً.",
          "سيتبقى صندوقان فقط بعد الشطب.",
          "قارن بين رقمي الصندوقين المتبقيين.",
        ],
        hintsEn: [
          "Cross out the three eliminated chest numbers first.",
          "Only two candidate chests remain.",
          "Use the greater/less clue to pick the winner.",
        ],
      },
    });
  },
  solveIndependently: makeCanonicalSolver((params) => {
    const elim = new Set(params.eliminatedIds as number[]);
    const cmp = params.compareWith as number;
    const isGreater = params.isGreater as boolean;
    const candidates = [1, 2, 3, 4, 5].filter((n) => !elim.has(n));
    const win = candidates.find((n) => (isGreater ? n > cmp : n < cmp));
    return String(win ?? -1);
  }, "Chest elimination constraint solver"),
};

export const LOG_GENERATOR_MODULES: readonly TemplateGeneratorModule[] = [
  L1_LOG_01_MODULE,
  L1_LOG_02_MODULE,
  L1_LOG_03_MODULE,
] as const;
