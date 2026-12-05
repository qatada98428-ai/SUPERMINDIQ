/**
 * SUPER MIND CHALLENGE — Official Kangaroo KSA Bank (2020–2025)
 * Level 2 (Ecolier — Grades 3 & 4 / الصف الثالث والرابع الابتدائي)
 * Tier 5 (Hard — 5 Points): 15 Templates (KSA-L2-T5-01 .. KSA-L2-T5-15)
 *
 * Every template includes:
 * - mode: "authentic" (>= 5 numeric variants preserving official Kangaroo KSA wording)
 * - mode: "parallel"  (>= 5 shifted-ask / parallel-idea variants)
 * - Genuine independent solver recomputing the exact canonical answer from parameters
 * - Spotless Modern Standard Arabic & DINAR-only currency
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
  return (a * b) / gcd(a, b);
}

function solveShapeCryptarithm(eqType: number): { tri: number; circ: number; sq: number } {
  for (let tri = 1; tri <= 9; tri++) {
    for (let circ = 0; circ <= 9; circ++) {
      if (circ === tri) continue;
      for (let sq = 1; sq <= 9; sq++) {
        if (sq === tri || sq === circ) continue;
        const twoDigitSqCirc = 10 * sq + circ;
        const twoDigitSqSq = 11 * sq;
        if (eqType === 0 && 2 * tri === twoDigitSqCirc && circ + tri === twoDigitSqSq) {
          return { tri, circ, sq };
        }
        if (eqType === 1 && 2 * tri === twoDigitSqCirc && tri - circ === sq) {
          return { tri, circ, sq };
        }
        if (eqType === 2 && 2 * tri === twoDigitSqCirc && sq + sq === circ) {
          return { tri, circ, sq };
        }
        if (eqType === 3 && 3 * tri === twoDigitSqCirc && tri - circ === sq) {
          return { tri, circ, sq };
        }
        if (eqType === 4 && tri * tri === twoDigitSqCirc && circ + circ === tri) {
          return { tri, circ, sq };
        }
      }
    }
  }
  return { tri: 0, circ: 0, sq: 0 };
}

function countValidOrderings(
  n: number,
  forbidden: [number, number][],
  mustBefore?: [number, number]
): number {
  const arr = Array.from({ length: n }, (_, i) => i);
  let total = 0;

  function permute(cur: number[], l: number): void {
    if (l === cur.length) {
      // cur[pos] = person at position pos
      for (const [person, pos] of forbidden) {
        if (cur[pos] === person) return;
      }
      if (mustBefore) {
        const idxA = cur.indexOf(mustBefore[0]);
        const idxB = cur.indexOf(mustBefore[1]);
        if (idxA > idxB) return;
      }
      total++;
      return;
    }
    for (let i = l; i < cur.length; i++) {
      const copy = [...cur];
      const tmp = copy[l];
      copy[l] = copy[i];
      copy[i] = tmp;
      permute(copy, l + 1);
    }
  }

  permute(arr, 0);
  return total;
}

function findUniqueBoxPair(weights: number[], target: number): [number, number] {
  for (let i = 0; i < weights.length; i++) {
    for (let j = i + 1; j < weights.length; j++) {
      if (weights[i] + weights[j] === target) {
        return [i + 1, j + 1];
      }
    }
  }
  return [-1, -1];
}

/* ═══════════════════════════════════════════════════════════════════
   KSA-L2-T5-01
   Source: Kangaroo KSA 2024 Ecolier Q17 (Worm ate digits from 3 cards summing to 782)
   ═══════════════════════════════════════════════════════════════════ */
const KSA_L2_T5_01 = makeKangarooTemplate({
  templateId: "KSA-L2-T5-01",
  axis: "NUM",
  points: 5,
  build(rng) {
    const mode = rng.bool() ? "authentic" : "parallel";
    const authPresets = [
      { cards: ["2?3", "1?4", "41?"], total: 782 }, // Official 2024 Q17 -> 5 + 6 = 11
      { cards: ["3?2", "2?5", "12?"], total: 716 }, // 9 + 8 = 17
      { cards: ["1?6", "3?2", "23?"], total: 721 }, // 3 + 8 = 11
      { cards: ["2?5", "2?3", "31?"], total: 804 }, // 6 + 8 = 14
      { cards: ["4?1", "1?7", "22?"], total: 852 }, // 4 + 12 = 16
    ];
    const parPresets = [
      { cards: ["?23", "2?4", "13?"], total: 692 }, // D=335 -> 11
      { cards: ["?15", "3?2", "22?"], total: 983 }, // D=446 -> 14
      { cards: ["?41", "1?6", "21?"], total: 622 }, // D=265 -> 13
      { cards: ["?32", "2?5", "31?"], total: 826 }, // D=279 -> 18
      { cards: ["?24", "1?3", "42?"], total: 895 }, // D=348 -> 15
    ];
    const p = rng.pick(mode === "authentic" ? authPresets : parPresets);
    const knownSum = p.cards.reduce(
      (s, c) => s + Number(c.replace(/\?/g, "0")),
      0
    );
    const diff = p.total - knownSum;
    const ans =
      mode === "authentic"
        ? (diff % 10) + Math.floor(diff / 10)
        : Math.floor(diff / 100) + Math.floor((diff % 100) / 10) + (diff % 10);

    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [ans - 3, ans - 2, ans - 1, ans + 1, ans + 2],
      minAllowed: 5,
      maxAllowed: 25,
    });

    return {
      scenarioId: mode,
      promptAr:
        mode === "authentic"
          ? `لدى طالبٍ 3 بطاقاتٍ عليها أعدادٌ من ثلاث خاناتٍ مجموعها ${p.total}. لسوء الحظّ أكلت دودةٌ رقماً واحداً من كلّ بطاقةٍ كما في الشكل. ما مجموع الأرقام الثلاثة المفقودة؟`
          : `ثلاث بطاقاتٍ تحمل أعداداً من ثلاث خاناتٍ مجموعها ${p.total}، وقد فُقِد رقمٌ واحدٌ من كلّ بطاقةٍ (مئات الأولى، عشرات الثانية، آحاد الثالثة). ما مجموع الأرقام الثلاثة المفقودة؟`,
      promptEn:
        mode === "authentic"
          ? `A student has 3 three-digit cards whose sum is ${p.total}. A worm ate one digit from each card as shown. What is the sum of the 3 missing digits?`
          : `Three 3-digit cards sum to ${p.total}, with one digit missing from each card (hundreds, tens, and ones). What is the sum of the 3 missing digits?`,
      visual: {
        component: "EatenCards",
        rendererVersion: "1.0.0",
        ariaLabelAr: `ثلاث بطاقات ${p.cards.join(" و")} مجموعها ${p.total}`,
        preserveLtrCoordinates: true,
        data: {
          cards: p.cards,
          totalLabel: String(p.total),
          captionAr: "أوجد مجموع الأرقام الثلاثة المفقودة (؟)",
          captionEn: "Find the sum of the 3 missing digits (?)",
        },
      },
      options,
      correctOptionId,
      parameters: { mode, cards: p.cards, total: p.total },
      summaryAr: `مجموع الأجزاء المعلومة = ${knownSum}، والفرق عن ${p.total} هو ${diff}، ومنه مجموع الأرقام الثلاثة المفقودة يساوي ${ans}.`,
      summaryEn: `Known parts sum to ${knownSum}, leaving ${diff}, so the 3 missing digits sum to ${ans}.`,
      stepsAr: [
        `نستبدل كلّ (؟) بالصفر ونجمع الأجزاء المعلومة: ${p.cards.map((c) => c.replace(/\?/g, "0")).join(" + ")} = ${knownSum}.`,
        `الفرق المتبقّي الذي تصنعه الأرقام المفقودة = ${p.total} − ${knownSum} = ${diff}.`,
        mode === "authentic"
          ? `رقم الآحاد المفقود = ${diff % 10}، ومجموع رقمي العشرات المفقودين = ${Math.floor(diff / 10)}، فالمجموع = ${ans}.`
          : `الأرقام المفقودة (مئات، عشرات، آحاد) هي أرقام العدد ${diff}، ومجموعها = ${ans}.`,
      ],
      stepsEn: [
        `Replace ? with 0 and sum: ${knownSum}.`,
        `Difference = ${p.total} − ${knownSum} = ${diff} → missing digits sum to ${ans}.`,
      ],
      hintsAr: [
        "ابدأ بحساب مجموع البطاقات بافتراض أنّ كلّ خانةٍ مفقودةٍ تساوي 0.",
        `اطرح هذا المجموع من ${p.total} لتعرف قيمة إسهام الخانات المفقودة.`,
        "انتبه للقيمة المنزلية لكلّ علامة استفهام (آحاد أم عشرات أم مئات).",
      ],
      hintsEn: [
        "Set each ? to 0 and sum the cards.",
        `Subtract from ${p.total}.`,
        "Match place values (hundreds, tens, ones) to sum the 3 missing digits.",
      ],
    };
  },
  solve(p) {
    const cards = p.cards as string[];
    const knownSum = cards.reduce((s, c) => s + Number(c.replace(/\?/g, "0")), 0);
    const diff = Number(p.total) - knownSum;
    if (p.mode === "authentic") {
      return String((diff % 10) + Math.floor(diff / 10));
    }
    return String(
      Math.floor(diff / 100) + Math.floor((diff % 100) / 10) + (diff % 10)
    );
  },
});

/* ═══════════════════════════════════════════════════════════════════
   KSA-L2-T5-02
   Source: Kangaroo KSA 2024 Ecolier Q18 (Bushra weighs pairs of 3 blocks)
   ═══════════════════════════════════════════════════════════════════ */
const KSA_L2_T5_02 = makeKangarooTemplate({
  templateId: "KSA-L2-T5-02",
  axis: "NUM",
  points: 5,
  build(rng) {
    const mode = rng.bool() ? "authentic" : "parallel";
    const presets = [
      { w1: 200, w2: 100, w3: 240 }, // Official 2024 Q18 -> total 270, heaviest (rect) = 170
      { w1: 180, w2: 120, w3: 200 }, // total 250, heaviest = 130
      { w1: 260, w2: 160, w3: 220 }, // total 320, heaviest = 160
      { w1: 150, w2: 110, w3: 180 }, // total 220, heaviest = 110
      { w1: 280, w2: 180, w3: 240 }, // total 350, heaviest = 170
    ];
    const p = rng.pick(presets);
    const total3 = (p.w1 + p.w2 + p.w3) / 2;
    const heaviest = total3 - Math.min(p.w1, p.w2, p.w3);
    const ans = mode === "authentic" ? total3 : heaviest;

    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [ans - 20, ans - 10, ans + 10, ans + 20, ans + 30],
      minAllowed: 50,
      maxAllowed: 500,
      formatAr: (n) => `${n} غراماً`,
      formatEn: (n) => `${n} g`,
    });

    return {
      scenarioId: mode,
      promptAr:
        mode === "authentic"
          ? `تَزِن بُشرى ثلاثة مجسّماتٍ مختلفةٍ (مستطيل، مثلّث، دائرة) في أزواجٍ كما في الموازين الثلاثة الأولى. كم تزن المجسّمات الثلاثة معاً بالغرامات؟`
          : `بناءً على الموازين الثلاثة الأولى التي تَزِن المجسّمات الثلاثة المختلفة (مستطيل، مثلّث، دائرة) في أزواجٍ، كم يزن أثقل مجسّمٍ واحدٍ من بينها بالغرامات؟`,
      promptEn:
        mode === "authentic"
          ? `Bushra weighs 3 different blocks (rectangle, triangle, circle) in pairs as shown. How much do all 3 blocks weigh together in grams?`
          : `From the three pairwise scale readings shown, what is the weight of the HEAVIEST single block in grams?`,
      visual: {
        component: "BalancePairs",
        rendererVersion: "1.0.0",
        ariaLabelAr: `ثلاثة موازين بأوزان ${p.w1} و${p.w2} و${p.w3} غراماً وميزان رابع مجهول`,
        preserveLtrCoordinates: true,
        data: {
          scales: [
            { items: ["rect", "circ"], weightLabel: `${p.w1} g` },
            { items: ["tri", "circ"], weightLabel: `${p.w2} g` },
            { items: ["rect", "tri"], weightLabel: `${p.w3} g` },
            {
              items: mode === "authentic" ? ["rect", "tri", "circ"] : ["rect"],
              weightLabel: "? g",
            },
          ],
          captionAr:
            mode === "authentic" ? "كم وزن المجسّمات الثلاثة معاً؟" : "كم وزن أثقل مجسّمٍ منفردٍ؟",
          captionEn:
            mode === "authentic" ? "Weight of all 3 blocks together?" : "Weight of the heaviest block?",
        },
      },
      options,
      correctOptionId,
      parameters: { mode, w1: p.w1, w2: p.w2, w3: p.w3 },
      summaryAr:
        mode === "authentic"
          ? `بجمع الموازين الثلاثة يظهر كلّ مجسّمٍ مرّتين، إذن مجموع الثلاثة = (${p.w1} + ${p.w2} + ${p.w3}) ÷ 2 = ${total3} غراماً.`
          : `مجموع المجسّمات الثلاثة = ${total3} غراماً، وأثقلها يساوي ${total3} − أصغر زوج (${Math.min(
              p.w1,
              p.w2,
              p.w3
            )}) = ${heaviest} غراماً.`,
      summaryEn:
        mode === "authentic"
          ? `(${p.w1} + ${p.w2} + ${p.w3}) ÷ 2 = ${total3} g.`
          : `Total = ${total3} g, so heaviest single block = ${total3} − ${Math.min(p.w1, p.w2, p.w3)} = ${heaviest} g.`,
      stepsAr: [
        `نجمع قراءات الموازين الثلاثة: ${p.w1} + ${p.w2} + ${p.w3} = ${p.w1 + p.w2 + p.w3} غراماً.`,
        `في هذا المجموع تكرّر كلّ مجسّمٍ مرّتين، لذا نقسم على 2: ${p.w1 + p.w2 + p.w3} ÷ 2 = ${total3} غراماً.`,
        mode === "authentic"
          ? `إذن وزن المجسّمات الثلاثة معاً = ${total3} غراماً.`
          : `نطرح أخفّ زوجٍ (${Math.min(p.w1, p.w2, p.w3)}) لنحصل على أثقل مجسّمٍ: ${total3} − ${Math.min(
              p.w1,
              p.w2,
              p.w3
            )} = ${heaviest} غراماً.`,
      ],
      stepsEn: [
        `Sum of all 3 scales = ${p.w1 + p.w2 + p.w3} g (each block counted twice).`,
        `Total of all 3 blocks = ${total3} g${
          mode === "parallel" ? ` → heaviest = ${heaviest} g.` : "."
        }`,
      ],
      hintsAr: [
        "جرّب جمع أوزان الموازين الثلاثة الأولى معاً.",
        "كم مرّةً ظهر كلّ مجسّمٍ في المجموع الذي حصلت عليه؟",
        mode === "authentic"
          ? "اقسم مجموع الموازين الثلاثة على 2."
          : "بعد إيجاد مجموع الثلاثة، اطرح أصغر قراءة ميزانٍ لتجد أثقل مجسّمٍ.",
      ],
      hintsEn: [
        "Add all three scale readings together.",
        "Notice each block appears exactly twice.",
        mode === "authentic" ? "Divide the sum by 2." : "Subtract the smallest pair from the 3-block total.",
      ],
    };
  },
  solve(p) {
    const w1 = Number(p.w1);
    const w2 = Number(p.w2);
    const w3 = Number(p.w3);
    const total3 = (w1 + w2 + w3) / 2;
    return p.mode === "authentic"
      ? String(total3)
      : String(total3 - Math.min(w1, w2, w3));
  },
});

/* ═══════════════════════════════════════════════════════════════════
   KSA-L2-T5-03
   Source: Kangaroo KSA 2024 Ecolier Q19 (60 pupils vest & backpack patterns)
   ═══════════════════════════════════════════════════════════════════ */
const KSA_L2_T5_03 = makeKangarooTemplate({
  templateId: "KSA-L2-T5-03",
  axis: "COM",
  points: 5,
  build(rng) {
    const mode = rng.bool() ? "authentic" : "parallel";
    const presets =
      mode === "authentic"
        ? [
            { N: 60, p1: 2, idx1: 0, p2: 3, idx2: 2 }, // Official 2024 Q19 -> 10
            { N: 48, p1: 2, idx1: 0, p2: 3, idx2: 2 }, // 8
            { N: 72, p1: 2, idx1: 1, p2: 3, idx2: 0 }, // 12
            { N: 54, p1: 2, idx1: 0, p2: 3, idx2: 1 }, // 9
            { N: 42, p1: 2, idx1: 1, p2: 3, idx2: 2 }, // 7
          ]
        : [
            { N: 48, p1: 3, idx1: 0, p2: 4, idx2: 2 }, // LCM 12 -> 4
            { N: 60, p1: 3, idx1: 1, p2: 4, idx2: 3 }, // 5
            { N: 72, p1: 3, idx1: 0, p2: 4, idx2: 1 }, // 6
            { N: 84, p1: 3, idx1: 2, p2: 4, idx2: 0 }, // 7
            { N: 96, p1: 3, idx1: 1, p2: 4, idx2: 2 }, // 8
          ];
    const p = rng.pick(presets);
    let ans = 0;
    for (let i = 0; i < p.N; i++) {
      if (i % p.p1 === p.idx1 && i % p.p2 === p.idx2) ans++;
    }
    const period = lcm(p.p1, p.p2);

    const vestsAr = p.p1 === 2 ? ["أصفر", "أخضر"] : ["أصفر", "أخضر", "أزرق"];
    const bagsAr =
      p.p2 === 3 ? ["أحمر", "بني", "برتقالي"] : ["أحمر", "بني", "برتقالي", "أسود"];
    const vestsEn = p.p1 === 2 ? ["yellow", "green"] : ["yellow", "green", "blue"];
    const bagsEn =
      p.p2 === 3 ? ["red", "brown", "orange"] : ["red", "brown", "orange", "black"];

    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [ans - 2, ans - 1, ans + 1, ans + 2, Math.floor(p.N / p.p2)],
      minAllowed: 2,
      maxAllowed: 30,
    });

    return {
      scenarioId: mode,
      promptAr: `يشارك ${p.N} تلميذاً في رحلةٍ، وعند اصطفافهم تتبع ألوان ستراتهم النمط المتكرّر: (${vestsAr.join(
        "، "
      )}، ...)، بينما تتبع ألوان حقائبهم النمط المتكرّر: (${bagsAr.join(
        "، "
      )}، ...). كم تلميذاً يرتدي سترةً بلونٍ (${vestsAr[p.idx1]}) ويحمل في الوقت نفسه حقيبةً بلونٍ (${bagsAr[p.idx2]})؟`,
      promptEn: `There are ${p.N} pupils lined up. Their vests repeat (${vestsEn.join(
        ", "
      )}, ...) and their backpacks repeat (${bagsEn.join(
        ", "
      )}, ...). How many pupils have a ${vestsEn[p.idx1]} vest AND a ${bagsEn[p.idx2]} backpack?`,
      visual: {
        component: "FunctionTable",
        rendererVersion: "1.0.0",
        ariaLabelAr: "جدول يوضح نمط ألوان السترات والحقائب لأوائل التلاميذ في الصف",
        preserveLtrCoordinates: true,
        data: {
          headers: ["التلميذ", "1", "2", "3", "4", "5", "6"],
          rows: [
            ["السترة", ...Array.from({ length: 6 }, (_, i) => vestsAr[i % p.p1])],
            ["الحقيبة", ...Array.from({ length: 6 }, (_, i) => bagsAr[i % p.p2])],
          ],
          captionAr: `العدد الكلي = ${p.N} تلميذاً • يتكرّر الزوج كلّ ${period} تلاميذ`,
          captionEn: `Total = ${p.N} pupils • Combined cycle = ${period}`,
        },
      },
      options,
      correctOptionId,
      parameters: { mode, N: p.N, p1: p.p1, idx1: p.idx1, p2: p.p2, idx2: p.idx2 },
      summaryAr: `يتكرّر النمطان معاً كلّ ${period} تلاميذ، وفي كلّ مجموعةٍ من ${period} تلاميذ يوجد تلميذٌ واحدٌ فقط باللونين المطلوبين، إذن العدد = ${p.N} ÷ ${period} = ${ans}.`,
      summaryEn: `The combined pattern repeats every ${period} pupils (1 match per cycle), giving ${p.N} ÷ ${period} = ${ans}.`,
      stepsAr: [
        `المضاعف المشترك الأصغر لطولي النمطين (${p.p1} و${p.p2}) هو ${period}.`,
        `في كلّ دورةٍ من ${period} تلاميذ يظهر كلّ زوجٍ من الألوان مرّةً واحدةً فقط.`,
        `عدد الدورات في ${p.N} تلميذاً = ${p.N} ÷ ${period} = ${ans} تلاميذ.`,
      ],
      stepsEn: [
        `LCM(${p.p1}, ${p.p2}) = ${period}.`,
        `Each cycle of ${period} pupils has exactly 1 matching pupil → ${p.N} ÷ ${period} = ${ans}.`,
      ],
      hintsAr: [
        "اكتب أزواج الألوان (سترة + حقيبة) للتلاميذ الأوائل 1، 2، 3، ...",
        `بعد كم تلميذٍ يتكرّر النمط المزدوج من جديد؟`,
        `اقسم عدد التلاميذ الكلي (${p.N}) على طول الدورة المشتركة (${period}).`,
      ],
      hintsEn: [
        "Write out the combined (vest, backpack) pairs for the first few pupils.",
        `Find the combined repeat length (${period}).`,
        `Divide ${p.N} by ${period}.`,
      ],
    };
  },
  solve(p) {
    const N = Number(p.N);
    const p1 = Number(p.p1);
    const idx1 = Number(p.idx1);
    const p2 = Number(p.p2);
    const idx2 = Number(p.idx2);
    let cnt = 0;
    for (let i = 0; i < N; i++) {
      if (i % p1 === idx1 && i % p2 === idx2) cnt++;
    }
    return String(cnt);
  },
});

/* ═══════════════════════════════════════════════════════════════════
   KSA-L2-T5-04
   Source: Kangaroo KSA 2024 Ecolier Q20 (Shape cryptarithm ▲ + ▲ = ■●)
   ═══════════════════════════════════════════════════════════════════ */
const KSA_L2_T5_04 = makeKangarooTemplate({
  templateId: "KSA-L2-T5-04",
  axis: "LOG",
  points: 5,
  build(rng) {
    const mode = rng.bool() ? "authentic" : "parallel";
    const eqDefs = [
      { eqType: 0, lines: ["▲ + ▲ = ■●", "● + ▲ = ■■"] },       // Official 2024 Q20: 7,4,1
      { eqType: 1, lines: ["▲ + ▲ = ■●", "▲ − ● = ■"] },        // 9,8,1
      { eqType: 2, lines: ["▲ + ▲ = ■●", "■ + ■ = ●"] },        // 6,2,1
      { eqType: 3, lines: ["▲ + ▲ + ▲ = ■●", "▲ − ● = ■"] },    // 9,7,2
      { eqType: 4, lines: ["▲ × ▲ = ■●", "● + ● = ▲"] },        // 8,4,6
    ];
    const def = rng.pick(eqDefs);
    const sol = solveShapeCryptarithm(def.eqType);
    const ans =
      mode === "authentic"
        ? sol.tri * sol.circ * sol.sq
        : sol.tri * sol.circ + sol.sq;

    const askLine =
      mode === "authentic" ? "▲ × ● × ■ = ?" : "▲ × ● + ■ = ?";

    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [
        ans - 10,
        ans - 4,
        ans + 2,
        ans + 6,
        sol.tri + sol.circ + sol.sq,
      ],
      minAllowed: 6,
      maxAllowed: 230,
    });

    return {
      scenarioId: mode,
      promptAr:
        mode === "authentic"
          ? `في العمليات الحسابية التالية، تخفي الأشكال المتشابهة الأرقام نفسها (من 1 إلى 9)، وتخفي الأشكال المختلفة أرقاماً مختلفةً، حيث يمثّل (■●) عدداً من خانتين. ما قيمة (▲ × ● × ■)؟`
          : `تخفي الأشكال المتشابهة أرقاماً متشابهةً (من 1 إلى 9)، وتخفي الأشكال المختلفة أرقاماً مختلفةً، حيث يمثّل (■●) عدداً من خانتين. ما قيمة (▲ × ● + ■)؟`,
      promptEn:
        mode === "authentic"
          ? `Same shapes hide the same digits (1–9) and different shapes hide different digits, where ■● is a two-digit number. What is the value of ▲ × ● × ■?`
          : `Same shapes hide the same digits (1–9) and different shapes hide different digits, where ■● is a two-digit number. What is the value of ▲ × ● + ■?`,
      visual: {
        component: "ShapeEquation",
        rendererVersion: "1.0.0",
        ariaLabelAr: `معادلات رموز هندسية لإيجاد قيم المثلث والدائرة والمربع`,
        preserveLtrCoordinates: true,
        data: {
          equations: [...def.lines, askLine],
          captionAr: "■● عددٌ من خانتين (عشراته ■ وآحاده ●)",
          captionEn: "■● is a 2-digit number (tens ■, ones ●)",
        },
      },
      options,
      correctOptionId,
      parameters: { mode, eqType: def.eqType },
      summaryAr: `الحلّ الوحيد هو ▲ = ${sol.tri}، ● = ${sol.circ}، ■ = ${sol.sq}، لذا فالقيمة المطلوبة = ${ans}.`,
      summaryEn: `The unique digit solution is ▲ = ${sol.tri}, ● = ${sol.circ}, ■ = ${sol.sq}, giving ${ans}.`,
      stepsAr: [
        `من المعادلة الأولى نجد أنّ خانة العشرات (■) محدودة بقيمةٍ صغيرةٍ جداً.`,
        `بالتعويض في المعادلة الثانية نجد القيم الوحيدة: ▲ = ${sol.tri}، ● = ${sol.circ}، ■ = ${sol.sq}.`,
        mode === "authentic"
          ? `نحسب المطلوب: ${sol.tri} × ${sol.circ} × ${sol.sq} = ${ans}.`
          : `نحسب المطلوب: (${sol.tri} × ${sol.circ}) + ${sol.sq} = ${ans}.`,
      ],
      stepsEn: [
        `Bound the tens digit ■ from the first equation.`,
        `Unique solution: ▲ = ${sol.tri}, ● = ${sol.circ}, ■ = ${sol.sq} → ${ans}.`,
      ],
      hintsAr: [
        "ما القيم الممكنة لخانة العشرات (■) في المعادلة الأولى؟",
        "جرّب قيم المثلث (▲) من 5 إلى 9 وتحقق من المعادلتين معاً.",
        "تأكّد أنّ الأرقام الثلاثة مختلفةٌ جميعها ثم احسب المطلوب.",
      ],
      hintsEn: [
        "Restrict the tens digit ■ using the first equation.",
        "Test digits for ▲ and verify both equations.",
        "Ensure all three digits are distinct, then compute the target.",
      ],
    };
  },
  solve(p) {
    const sol = solveShapeCryptarithm(Number(p.eqType));
    return p.mode === "authentic"
      ? String(sol.tri * sol.circ * sol.sq)
      : String(sol.tri * sol.circ + sol.sq);
  },
});

/* ═══════════════════════════════════════════════════════════════════
   KSA-L2-T5-05
   Source: Kangaroo KSA 2023 Ecolier Q17 (Camels & kangaroos in a line)
   ═══════════════════════════════════════════════════════════════════ */
const KSA_L2_T5_05 = makeKangarooTemplate({
  templateId: "KSA-L2-T5-05",
  axis: "LOG",
  points: 5,
  build(rng) {
    const mode = rng.bool() ? "authentic" : "parallel";
    const presets = [
      { w: 3, k: 2, candStart: 1 }, // Official 2023 Q17: N=8, kangaroos at 3, 6 (cand 1..5 -> 3)
      { w: 3, k: 3, candStart: 4 }, // N=11, kangaroos at 3, 6, 9 (cand 4..8 -> 6)
      { w: 4, k: 2, candStart: 1 }, // N=11, kangaroos at 4, 8 (cand 1..5 -> 4)
      { w: 4, k: 3, candStart: 5 }, // N=15, kangaroos at 4, 8, 12 (cand 5..9 -> 8)
      { w: 5, k: 2, candStart: 2 }, // N=14, kangaroos at 5, 10 (cand 2..6 -> 5)
    ];
    const p = rng.pick(presets);
    const N = (p.k + 1) * p.w - 1;
    const camels = N - p.k;
    const kangPositions = Array.from({ length: p.k }, (_, i) => (i + 1) * p.w);

    if (mode === "authentic") {
      const cands = [0, 1, 2, 3, 4].map((d) => p.candStart + d);
      const ans = cands.find((c) => c % p.w === 0)!;
      const { options, correctOptionId } = buildFiveChoiceOptions({
        rng,
        correct: { canonicalValue: String(ans), labelAr: String(ans), labelEn: String(ans) },
        distractors: cands
          .filter((c) => c !== ans)
          .map((c) => ({ canonicalValue: String(c), labelAr: String(c), labelEn: String(c) })),
      });

      return {
        scenarioId: "authentic",
        promptAr: `يقف ${camels} جمالٍ و${p.k} من الكنغر في صفٍّ واحدٍ مرقّمٍ من 1 إلى ${N}، بحيث بين كلّ ${p.w} حيواناتٍ متجاورةٍ يوجد كنغرٌ واحدٌ بالضبط. أيّ رقمٍ من الأرقام التالية يعود لحيوان الكنغر؟`,
        promptEn: `${camels} camels and ${p.k} kangaroos stand in a line numbered 1 to ${N}. Among any ${p.w} consecutive animals, exactly 1 is a kangaroo. Which numbered animal is a kangaroo?`,
        visual: {
          component: "NumberTiles",
          rendererVersion: "1.0.0",
          ariaLabelAr: `صفٌّ مرقّمٌ من 1 إلى ${N} يقف فيه ${camels} جمالٍ و${p.k} من الكنغر`,
          preserveLtrCoordinates: true,
          data: {
            tiles: Array.from({ length: Math.min(N, 12) }, (_, i) => ({
              text: String(i + 1),
              tone: "slate" as const,
            })),
            captionAr: `${camels} جمال + ${p.k} كنغر • في كلّ ${p.w} متتالية يوجد كنغرٌ واحدٌ`,
            captionEn: `${camels} camels + ${p.k} kangaroos • 1 kangaroo in every ${p.w} consecutive`,
          },
        },
        options,
        correctOptionId,
        parameters: { mode: "authentic", w: p.w, k: p.k, cands },
        summaryAr: `لكي يظهر ${p.k} من الكنغر فقط في صفٍّ طوله ${N} بتباعدٍ ثابتٍ قدره ${p.w}، يجب أن تقف عند الأرقام (${kangPositions.join("، ")})، ومنها الرقم ${ans}.`,
        summaryEn: `Kangaroos must repeat every ${p.w} spots, forcing positions (${kangPositions.join(", ")}); among the choices only ${ans} matches.`,
        stepsAr: [
          `بما أنّ كلّ ${p.w} حيواناتٍ متتاليةٍ فيها كنغرٌ واحدٌ بالضبط، فإنّ مواقع الكنغر تتكرّر كلّ ${p.w} خطواتٍ.`,
          `لو بدأ أوّل كنغرٍ عند موقعٍ أصغر من ${p.w} لاحتاج الصفّ إلى ${p.k + 1} من الكنغر، وهذا مستحيل لأنّ عددها ${p.k} فقط.`,
          `إذن مواقع الكنغر الوحيدة هي: ${kangPositions.join("، ")}، ومن بين الخيارات الرقم الصحيح هو ${ans}.`,
        ],
        stepsEn: [
          `Kangaroos are spaced exactly ${p.w} apart.`,
          `Starting before position ${p.w} would force ${p.k + 1} kangaroos; hence they stand at ${kangPositions.join(", ")}.`,
        ],
        hintsAr: [
          `لاحظ أنّ موقع الكنغر يتكرّر بانتظامٍ كلّ ${p.w} أرقامٍ.`,
          `جرّب وضع أوّل كنغرٍ عند الرقم 1 ثم 2... كم كنغراً سينتج حتى الرقم ${N}؟`,
          `ستجد أنّ العدد ${p.k} يتحقق فقط عندما يبدأ أوّل كنغرٍ عند الرقم ${p.w}.`,
        ],
        hintsEn: [
          `Kangaroo positions repeat every ${p.w} numbers.`,
          `Test starting at 1 or 2 — you get too many kangaroos!`,
          `Only multiples of ${p.w} yield exactly ${p.k} kangaroos.`,
        ],
      };
    }

    // Parallel mode: sum of all kangaroo positions
    const sumPos = kangPositions.reduce((a, b) => a + b, 0);
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: sumPos,
      pedagogicalDistractors: [sumPos - p.k, sumPos - 2, sumPos + 2, sumPos + p.k, N],
      minAllowed: 5,
      maxAllowed: 40,
    });

    return {
      scenarioId: "parallel",
      promptAr: `يقف ${camels} جمالٍ و${p.k} من الكنغر في صفٍّ مرقّمٍ من 1 إلى ${N} بحيث يوجد كنغرٌ واحدٌ بالضبط بين كلّ ${p.w} حيواناتٍ متتاليةٍ. ما مجموع أرقام المواقع التي تقف عليها حيوانات الكنغر؟`,
      promptEn: `${camels} camels and ${p.k} kangaroos stand in a line numbered 1 to ${N} with exactly 1 kangaroo in every ${p.w} consecutive animals. What is the SUM of all kangaroo position numbers?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `صف من ${N} حيواناً فيه ${p.k} كنغر بتكرار كلّ ${p.w}`,
        preserveLtrCoordinates: true,
        data: {
          badgeAr: `إجمالي الحيوانات = ${N} (${p.k} كنغر)`,
          badgeEn: `Total = ${N} (${p.k} kangaroos)`,
          lines: [`كلّ ${p.w} متتالية فيها كنغرٌ واحدٌ فقط`, "مجموع مواقع الكنغر = ؟"],
        },
      },
      options,
      correctOptionId,
      parameters: { mode: "parallel", w: p.w, k: p.k },
      summaryAr: `مواقع الكنغر الوحيدة الممكنة هي (${kangPositions.join("، ")}) ومجموعها = ${sumPos}.`,
      summaryEn: `Kangaroo positions are (${kangPositions.join(", ")}), whose sum is ${sumPos}.`,
      stepsAr: [
        `مواقع الكنغر تتباعد بمقدار ${p.w}، ولكي يكون عددها ${p.k} فقط في صفٍّ طوله ${N} يجب أن تكون عند مضاعفات ${p.w}.`,
        `إذن المواقع هي: ${kangPositions.join(" + ")} = ${sumPos}.`,
      ],
      stepsEn: [`Forced positions: ${kangPositions.join(" + ")} = ${sumPos}.`],
      hintsAr: [
        `المسافة بين كلّ كنغرين متتاليين تساوي ${p.w}.`,
        `حدّد مواقع الكنغر الـ ${p.k} بحيث لا يتجاوز آخرها ${N} ولا يوجد كنغرٌ إضافيٌّ.`,
        "اجمع أرقام تلك المواقع.",
      ],
      hintsEn: [
        `Consecutive kangaroos are ${p.w} apart.`,
        `They must sit at multiples of ${p.w}.`,
        "Sum those positions.",
      ],
    };
  },
  solve(p) {
    const w = Number(p.w);
    const k = Number(p.k);
    if (p.mode === "authentic") {
      const cands = p.cands as number[];
      return String(cands.find((c) => c % w === 0)!);
    }
    let s = 0;
    for (let i = 1; i <= k; i++) s += i * w;
    return String(s);
  },
});

/* ═══════════════════════════════════════════════════════════════════
   KSA-L2-T5-06
   Source: Kangaroo KSA 2023 Ecolier Q19 (Bader, Hashem, Raed entry orders)
   ═══════════════════════════════════════════════════════════════════ */
const KSA_L2_T5_06 = makeKangarooTemplate({
  templateId: "KSA-L2-T5-06",
  axis: "COM",
  points: 5,
  build(rng) {
    const mode = rng.bool() ? "authentic" : "parallel";
    const authPresets = [
      {
        n: 3,
        names: ["بدر", "هاشم", "رائد"],
        forbidden: [[0, 0], [1, 1], [2, 2]] as [number, number][], // Official 2023 Q19 -> 2
        descAr: "لا يكون بدر الأوّل أبداً، ولا يكون هاشم الثاني أبداً، ولا يكون رائد الثالث أبداً",
        descEn: "Bader is never 1st, Hashem is never 2nd, and Raed is never 3rd",
      },
      {
        n: 3,
        names: ["بدر", "هاشم", "رائد"],
        forbidden: [[0, 0], [1, 1]] as [number, number][], // 3
        descAr: "لا يكون بدر الأوّل أبداً، ولا يكون هاشم الثاني أبداً",
        descEn: "Bader is never 1st and Hashem is never 2nd",
      },
      {
        n: 3,
        names: ["بدر", "هاشم", "رائد"],
        forbidden: [[0, 0]] as [number, number][], // 4
        descAr: "لا يكون بدر الأوّل أبداً",
        descEn: "Bader is never 1st",
      },
      {
        n: 4,
        names: ["بدر", "هاشم", "رائد", "سالم"],
        forbidden: [[0, 0], [1, 1], [2, 2], [3, 3]] as [number, number][], // D(4) = 9
        descAr: "لا يكون بدر الأوّل، ولا هاشم الثاني، ولا رائد الثالث، ولا سالم الرابع",
        descEn: "Bader ≠ 1st, Hashem ≠ 2nd, Raed ≠ 3rd, and Salem ≠ 4th",
      },
      {
        n: 4,
        names: ["بدر", "هاشم", "رائد", "سالم"],
        forbidden: [[0, 0], [1, 1], [2, 2]] as [number, number][], // 11
        descAr: "لا يكون بدر الأوّل، ولا هاشم الثاني، ولا رائد الثالث",
        descEn: "Bader ≠ 1st, Hashem ≠ 2nd, and Raed ≠ 3rd",
      },
    ];
    const parPresets = [
      {
        n: 4,
        names: ["سارة", "ريم", "لارا", "هند"],
        forbidden: [[0, 0], [1, 3]] as [number, number][],
        mustBefore: [0, 1] as [number, number],
        descAr: "لا تدخل سارة الأولى، ولا تدخل ريم الرابعة، وتدخل سارة دائماً قبل ريم",
        descEn: "Sara ≠ 1st, Reem ≠ 4th, and Sara always enters before Reem",
      },
      {
        n: 4,
        names: ["سارة", "ريم", "لارا", "هند"],
        forbidden: [[0, 0], [2, 2]] as [number, number][],
        mustBefore: [0, 1] as [number, number],
        descAr: "لا تدخل سارة الأولى، ولا تدخل لارا الثالثة، وتدخل سارة دائماً قبل ريم",
        descEn: "Sara ≠ 1st, Lara ≠ 3rd, and Sara always enters before Reem",
      },
      {
        n: 3,
        names: ["سارة", "ريم", "لارا"],
        forbidden: [[0, 2]] as [number, number][],
        mustBefore: [1, 2] as [number, number],
        descAr: "لا تدخل سارة الثالثة، وتدخل ريم دائماً قبل لارا",
        descEn: "Sara ≠ 3rd, and Reem always enters before Lara",
      },
      {
        n: 4,
        names: ["سارة", "ريم", "لارا", "هند"],
        forbidden: [[0, 0], [1, 1]] as [number, number][],
        mustBefore: [2, 3] as [number, number],
        descAr: "لا تدخل سارة الأولى، ولا تدخل ريم الثانية، وتدخل لارا دائماً قبل هند",
        descEn: "Sara ≠ 1st, Reem ≠ 2nd, and Lara always enters before Hind",
      },
      {
        n: 4,
        names: ["سارة", "ريم", "لارا", "هند"],
        forbidden: [[3, 0], [0, 3]] as [number, number][],
        mustBefore: [0, 2] as [number, number],
        descAr: "لا تدخل هند الأولى، ولا تدخل سارة الرابعة، وتدخل سارة دائماً قبل لارا",
        descEn: "Hind ≠ 1st, Sara ≠ 4th, and Sara always enters before Lara",
      },
    ];

    const chosenAuth = rng.pick(authPresets);
    const chosenPar = rng.pick(parPresets);
    const n = mode === "authentic" ? chosenAuth.n : chosenPar.n;
    const names = mode === "authentic" ? chosenAuth.names : chosenPar.names;
    const forbidden = mode === "authentic" ? chosenAuth.forbidden : chosenPar.forbidden;
    const mustBefore = mode === "authentic" ? undefined : chosenPar.mustBefore;
    const descAr = mode === "authentic" ? chosenAuth.descAr : chosenPar.descAr;
    const descEn = mode === "authentic" ? chosenAuth.descEn : chosenPar.descEn;

    const ans = countValidOrderings(n, forbidden, mustBefore);

    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [ans - 2, ans - 1, ans + 1, ans + 2, n === 3 ? 6 : 12],
      minAllowed: 1,
      maxAllowed: 24,
    });

    const ruleLines = forbidden.map(([pIdx, pos]) => `${names[pIdx]} ≠ المركز ${pos + 1}`);
    if (mustBefore) {
      ruleLines.push(`${names[mustBefore[0]]} قبل ${names[mustBefore[1]]}`);
    }

    return {
      scenarioId: mode,
      promptAr: `يدخل الأصدقاء (${names.join("، ")}) الغرفة واحداً تلو الآخر، بحيث ${descAr}. كم عدد الطرق المختلفة التي يمكنهم الدخول بها؟`,
      promptEn: `Friends (${names.join(", ")}) walk into a room one at a time so that ${descEn}. In how many different orders can they walk in?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `شروط ترتيب دخول الأصدقاء الـ ${n}`,
        preserveLtrCoordinates: true,
        data: {
          badgeAr: `عدد الأصدقاء = ${n}`,
          badgeEn: `${n} friends`,
          lines: ruleLines,
        },
      },
      options,
      correctOptionId,
      parameters: {
        mode,
        n,
        forbidden,
        mustBefore: mustBefore ?? null,
      },
      summaryAr: `بسرد الترتيبات الممكنة التي تحقّق جميع الشروط نجد أنّ عدد الطرق المختلفة يساوي ${ans}.`,
      summaryEn: `Listing all valid permutations satisfying every constraint gives exactly ${ans} orders.`,
      stepsAr: [
        `إجمالي الترتيبات الممكنة لـ ${n} أشخاصٍ دون شروط هو ${n === 3 ? "6" : "24"}.`,
        `نستبعد كلّ ترتيبٍ يخالف أحد الشروط المعطاة (${descAr}).`,
        `يتبقّى بالضبط ${ans} طرقٍ صحيحةٍ للدخول.`,
      ],
      stepsEn: [
        `Start from ${n === 3 ? 6 : 24} total permutations and filter by the constraints.`,
        `Exactly ${ans} valid orders remain.`,
      ],
      hintsAr: [
        "ابدأ بتحديد مَن يمكنه الدخول في المركز الأوّل.",
        "لكلّ اختيارٍ للمركز الأوّل، عدّ الترتيبات الصحيحة لبقية الأصدقاء.",
        "اجمع عدد الطرق الصالحة من جميع الحالات.",
      ],
      hintsEn: [
        "Split into cases by who enters first.",
        "Count valid completions for each case.",
        "Add up all valid cases.",
      ],
    };
  },
  solve(p) {
    return String(
      countValidOrderings(
        Number(p.n),
        p.forbidden as [number, number][],
        (p.mustBefore as [number, number] | null) ?? undefined
      )
    );
  },
});

/* ═══════════════════════════════════════════════════════════════════
   KSA-L2-T5-07
   Source: Kangaroo KSA 2023 Ecolier Q21 (Adam & Sara red & blue marbles)
   ═══════════════════════════════════════════════════════════════════ */
const KSA_L2_T5_07 = makeKangarooTemplate({
  templateId: "KSA-L2-T5-07",
  axis: "NUM",
  points: 5,
  build(rng) {
    const mode = rng.bool() ? "authentic" : "parallel";
    const presets = [
      { m: 9, R: 8, B: 10, k: 2 },   // Official 2023 Q21 -> Sara 6B 3R -> Adam 4B, 5R
      { m: 12, R: 10, B: 14, k: 2 }, // Sara 8B 4R -> Adam 6B, 6R
      { m: 15, R: 12, B: 18, k: 2 }, // Sara 10B 5R -> Adam 8B, 7R
      { m: 12, R: 11, B: 13, k: 3 }, // Sara 9B 3R -> Adam 4B, 8R
      { m: 16, R: 14, B: 18, k: 3 }, // Sara 12B 4R -> Adam 6B, 10R
    ];
    const p = rng.pick(presets);
    const saraRed = p.m / (p.k + 1);
    const saraBlue = p.k * saraRed;
    const adamBlue = p.B - saraBlue;
    const adamRed = p.R - saraRed;
    const ans = mode === "authentic" ? adamBlue : adamRed;

    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [
        mode === "authentic" ? saraBlue : saraRed,
        ans - 2,
        ans - 1,
        ans + 1,
        ans + 2,
      ],
      minAllowed: 1,
      maxAllowed: p.m,
    });

    const multWord = p.k === 2 ? "ضِعف" : "ثلاثة أمثال";

    return {
      scenarioId: mode,
      promptAr:
        mode === "authentic"
          ? `لدى كلٍّ من آدم وسارة ${p.m} كراتٍ زجاجيةٍ، وإجمالاً لديهما معاً ${p.R} كراتٍ حمراء و${p.B} كراتٍ زرقاء. إذا كان عدد الكرات الزرقاء لدى سارة يساوي ${multWord} عدد كراتها الحمراء، فكم كرةً زرقاء لدى آدم؟`
          : `لدى كلٍّ من آدم وسارة ${p.m} كراتٍ زجاجيةٍ، وإجمالاً لديهما ${p.R} كراتٍ حمراء و${p.B} كراتٍ زرقاء. إذا كان عدد الكرات الزرقاء لدى سارة يساوي ${multWord} عدد كراتها الحمراء، فكم كرةً حمراء لدى آدم؟`,
      promptEn:
        mode === "authentic"
          ? `Adam and Sara have ${p.m} marbles each. Together they have ${p.R} red and ${p.B} blue marbles. Sara has ${p.k} times as many blue marbles as red marbles. How many BLUE marbles does Adam have?`
          : `Adam and Sara have ${p.m} marbles each (${p.R} red and ${p.B} blue together). Sara has ${p.k} times as many blue marbles as red marbles. How many RED marbles does Adam have?`,
      visual: {
        component: "FunctionTable",
        rendererVersion: "1.0.0",
        ariaLabelAr: `ملخص كرات آدم وسارة الزجاجية`,
        preserveLtrCoordinates: true,
        data: {
          headers: ["الشخص", "الكرات الحمراء", "الكرات الزرقاء", "المجموع"],
          rows: [
            ["سارة", "حصة 1", `${p.k} حصص`, String(p.m)],
            ["آدم", mode === "parallel" ? "?" : "—", mode === "authentic" ? "?" : "—", String(p.m)],
            ["المجموع", String(p.R), String(p.B), String(2 * p.m)],
          ],
          captionAr: `زرقاء سارة = ${p.k} × حمراء سارة`,
          captionEn: `Sara's blue = ${p.k} × Sara's red`,
        },
      },
      options,
      correctOptionId,
      parameters: { mode, m: p.m, R: p.R, B: p.B, k: p.k },
      summaryAr: `لدى سارة ${saraRed} حمراء و${saraBlue} زرقاء، إذن لدى آدم ${adamBlue} زرقاء و${adamRed} حمراء.`,
      summaryEn: `Sara has ${saraRed} red and ${saraBlue} blue, so Adam has ${adamBlue} blue and ${adamRed} red.`,
      stepsAr: [
        `لدى سارة ${p.m} كرةً مقسّمةً إلى (1 + ${p.k} = ${p.k + 1}) حصصٍ متساويةٍ.`,
        `إذن كرات سارة الحمراء = ${p.m} ÷ ${p.k + 1} = ${saraRed}، وكراتها الزرقاء = ${p.k} × ${saraRed} = ${saraBlue}.`,
        mode === "authentic"
          ? `كرات آدم الزرقاء = ${p.B} − ${saraBlue} = ${adamBlue}.`
          : `كرات آدم الحمراء = ${p.R} − ${saraRed} = ${adamRed}.`,
      ],
      stepsEn: [
        `Sara's red = ${p.m} ÷ ${p.k + 1} = ${saraRed}; Sara's blue = ${saraBlue}.`,
        mode === "authentic"
          ? `Adam's blue = ${p.B} − ${saraBlue} = ${adamBlue}.`
          : `Adam's red = ${p.R} − ${saraRed} = ${adamRed}.`,
      ],
      hintsAr: [
        `ابدأ بسارة: معها ${p.m} كرةً، والزرقاء منها ${multWord} الحمراء.`,
        `اقسم ${p.m} على ${p.k + 1} لتعرف عدد كرات سارة الحمراء أوّلاً.`,
        mode === "authentic"
          ? `اطرح كرات سارة الزرقاء من إجمالي الكرات الزرقاء (${p.B}).`
          : `اطرح كرات سارة الحمراء من إجمالي الكرات الحمراء (${p.R}).`,
      ],
      hintsEn: [
        `Start by splitting Sara's ${p.m} marbles in ratio 1:${p.k}.`,
        `Divide ${p.m} by ${p.k + 1} to get Sara's red marbles.`,
        `Subtract Sara's count from the total of that color.`,
      ],
    };
  },
  solve(p) {
    const m = Number(p.m);
    const k = Number(p.k);
    const saraRed = m / (k + 1);
    const saraBlue = k * saraRed;
    return p.mode === "authentic"
      ? String(Number(p.B) - saraBlue)
      : String(Number(p.R) - saraRed);
  },
});

/* ═══════════════════════════════════════════════════════════════════
   KSA-L2-T5-08
   Source: Kangaroo KSA 2022 Ecolier Q18 (Football tournament impossible score)
   ═══════════════════════════════════════════════════════════════════ */
function achievableFootballScores(games: number): number[] {
  const s = new Set<number>();
  for (let w = 0; w <= games; w++) {
    for (let d = 0; d <= games - w; d++) {
      s.add(3 * w + d);
    }
  }
  return Array.from(s);
}

const KSA_L2_T5_08 = makeKangarooTemplate({
  templateId: "KSA-L2-T5-08",
  axis: "LOG",
  points: 5,
  build(rng) {
    const mode = rng.bool() ? "authentic" : "parallel";
    if (mode === "authentic") {
      const teamCounts = [3, 4, 5, 6, 7]; // 3 teams is Official 2022 Q18 -> 5 impossible
      const teams = rng.pick(teamCounts);
      const games = teams - 1;
      const impossible = 3 * games - 1;
      const validPool = achievableFootballScores(games).filter((v) => v > 0);
      const chosenValid = rng.sample(validPool, 4);
      const cands = [impossible, ...chosenValid];

      const { options, correctOptionId } = buildFiveChoiceOptions({
        rng,
        correct: {
          canonicalValue: String(impossible),
          labelAr: `${impossible} نقاط`,
          labelEn: `${impossible} points`,
        },
        distractors: chosenValid.map((v) => ({
          canonicalValue: String(v),
          labelAr: v === 1 ? "نقطة واحدة" : v === 2 ? "نقطتان" : v <= 10 ? `${v} نقاط` : `${v} نقطةً`,
          labelEn: v === 1 ? "1 point" : `${v} points`,
        })),
      });

      return {
        scenarioId: "authentic",
        promptAr: `شاركت ${teams} فرقِ كرة قدمٍ في بطولةٍ يتواجه فيها كلّ فريقين مرّةً واحدةً بالضبط. في كلّ مباراةٍ ينال الفائز 3 نقاطٍ، والخاسر 0 نقطةٍ، وفي حال التعادل ينال كلّ فريقٍ نقطةً واحدةً. أيّ عددٍ من النقاط التالية يستحيل على أيّ فريقٍ تحقيقه في نهاية البطولة؟`,
        promptEn: `${teams} football teams play each other once (Win = 3, Draw = 1, Loss = 0). Which total number of points is IMPOSSIBLE for any team to have at the end?`,
        visual: {
          component: "MathCard",
          rendererVersion: "1.0.0",
          ariaLabelAr: `قواعد نقاط بطولة كرة القدم بمشاركة ${teams} فرق`,
          preserveLtrCoordinates: true,
          data: {
            badgeAr: `${teams} فرق ← كلّ فريق يلعب ${games} مباريات`,
            badgeEn: `${teams} teams → ${games} games per team`,
            lines: ["فوز = 3  |  تعادل = 1  |  خسارة = 0", "ما المجموع المستحيل؟"],
          },
        },
        options,
        correctOptionId,
        parameters: { mode: "authentic", teams, cands },
        summaryAr: `كلّ فريقٍ يلعب ${games} مبارياتٍ فقط، فأكبر مجموع هو ${3 * games}، والذي يليه مباشرةً هو ${3 * games - 2} (بـ ${
          games - 1
        } فوز وتعادل)، لذا يستحيل الحصول على ${impossible} نقطةً.`,
        summaryEn: `With ${games} games, max score is ${3 * games} and next highest is ${3 * games - 2}, so ${impossible} is impossible.`,
        stepsAr: [
          `عدد المباريات التي يلعبها كلّ فريقٍ = ${teams} − 1 = ${games}.`,
          `إذا فاز الفريق بجميع مبارياته ينال ${3 * games} نقطةً.`,
          `إذا فاز بـ ${games - 1} مبارياتٍ وتعادل في واحدةٍ ينال ${3 * games - 2}، فلا توجد أيّ طريقةٍ لتحقيق ${impossible}.`,
        ],
        stepsEn: [
          `Each team plays ${games} games.`,
          `All wins gives ${3 * games}; (${games - 1} wins + 1 draw) gives ${3 * games - 2}, skipping ${impossible}.`,
        ],
        hintsAr: [
          `احسب أوّلاً كم مباراةً يلعبها الفريق الواحد من بين ${teams} فرقٍ.`,
          `ما أكبر عددٍ من النقاط يمكن للفريق جمعه؟ وما ثاني أكبر عددٍ ممكنٍ؟`,
          "ابحث عن الفجوة بين أكبر مجموعٍ وثاني أكبر مجموعٍ!",
        ],
        hintsEn: [
          `Each team plays ${games} games.`,
          `Compare the maximum score (${3 * games}) and the second highest (${3 * games - 2}).`,
          `Notice ${impossible} is skipped!`,
        ],
      };
    }

    // Parallel mode: max possible points if team did NOT win every game
    const teamCounts = [4, 5, 6, 7, 8];
    const teams = rng.pick(teamCounts);
    const games = teams - 1;
    const ans = 3 * (games - 1) + 1;

    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [3 * games, 3 * games - 1, ans - 1, ans - 2, ans - 3],
      minAllowed: 3,
      maxAllowed: 3 * games + 2,
    });

    return {
      scenarioId: "parallel",
      promptAr: `في بطولة كرة قدمٍ تضمّ ${teams} فرقٍ، يلعب كلّ فريقٍ ضدّ كلّ فريقٍ آخرَ مرّةً واحدةً (الفوز = 3 نقاطٍ، التعادل = نقطة واحدة، الخسارة = 0). ما أكبر عددٍ من النقاط يمكن لفريقٍ تحقيقه إذا عُلِم أنّه لم يفُز في جميع مبارياته؟`,
      promptEn: `In a ${teams}-team round-robin football tournament (Win = 3, Draw = 1, Loss = 0), what is the MAXIMUM points a team can score if it did NOT win every game?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `بطولة من ${teams} فرق لمعرفة أعلى مجموع نقاط دون الفوز الكامل`,
        preserveLtrCoordinates: true,
        data: {
          badgeAr: `${teams} فرق ← ${games} مباريات لكلّ فريق`,
          badgeEn: `${teams} teams → ${games} games each`,
          lines: ["فوز = 3  |  تعادل = 1  |  خسارة = 0", "أكبر مجموع مع تعادل/خسارة واحدة على الأقل = ؟"],
        },
      },
      options,
      correctOptionId,
      parameters: { mode: "parallel", teams },
      summaryAr: `أفضل حالةٍ دون الفوز الكامل هي الفوز في ${games - 1} مبارياتٍ والتعادل في مباراةٍ واحدةٍ، فيكون المجموع ${games - 1} × 3 + 1 = ${ans}.`,
      summaryEn: `Best non-perfect record is ${games - 1} wins + 1 draw = ${ans} points.`,
      stepsAr: [
        `يلعب الفريق ${games} مبارياتٍ.`,
        `لتحقيق أكبر مجموعٍ دون الفوز بالكلّ، يفوز بـ ${games - 1} مبارياتٍ ويتعادل في الأخيرة.`,
        `المجموع = (${games - 1} × 3) + 1 = ${ans}.`,
      ],
      stepsEn: [`(${games - 1} × 3) + 1 = ${ans} points.`],
      hintsAr: [
        `كم مباراةً يلعبها كلّ فريقٍ؟ (${games})`,
        "لكي تخسر أقلّ قدرٍ ممكنٍ من النقاط، هل الأفضل أن تتعادل في مباراةٍ أم تخسرها؟",
        `احسب نقاط ${games - 1} انتصاراتٍ وتعادلٍ واحدٍ.`,
      ],
      hintsEn: [
        `Each team plays ${games} games.`,
        "A single draw drops fewer points than a loss.",
        `Compute ${games - 1} wins + 1 draw.`,
      ],
    };
  },
  solve(p) {
    const games = Number(p.teams) - 1;
    if (p.mode === "authentic") {
      const valid = achievableFootballScores(games);
      const cands = p.cands as number[];
      return String(cands.find((c) => !valid.includes(c))!);
    }
    return String(3 * (games - 1) + 1);
  },
});

/* ═══════════════════════════════════════════════════════════════════
   KSA-L2-T5-09
   Source: Kangaroo KSA 2022 Ecolier Q21 (Ahmad square garden & Saleh rectangular garden)
   ═══════════════════════════════════════════════════════════════════ */
const KSA_L2_T5_09 = makeKangarooTemplate({
  templateId: "KSA-L2-T5-09",
  axis: "MEA",
  points: 5,
  build(rng) {
    const mode = rng.bool() ? "authentic" : "parallel";
    const presets = [
      { s: 5, L: 10, W: 5 }, // Official 2022 Q21 -> Psq=20, Prect=30, lcm=60 -> 3 laps
      { s: 6, L: 10, W: 6 }, // Psq=24, Prect=32, lcm=96 -> 4 laps
      { s: 4, L: 10, W: 2 }, // Psq=16, Prect=24, lcm=48 -> 3 laps
      { s: 5, L: 12, W: 8 }, // Psq=20, Prect=40, lcm=40 -> 2 laps
      { s: 3, L: 10, W: 5 }, // Psq=12, Prect=30, lcm=60 -> 5 laps
    ];
    const p = rng.pick(presets);
    const pSq = 4 * p.s;
    const pRect = 2 * (p.L + p.W);
    const dist = lcm(pSq, pRect);
    const ahmadLaps = dist / pSq;
    const salehLaps = dist / pRect;
    const ans = mode === "authentic" ? ahmadLaps : dist;

    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors:
        mode === "authentic"
          ? [1, 2, 3, 4, 5, salehLaps, ahmadLaps + 1]
          : [pSq, pRect, dist - pSq, dist + pSq, pSq + pRect],
      minAllowed: mode === "authentic" ? 1 : 20,
      maxAllowed: mode === "authentic" ? 8 : dist + 40,
      formatAr: mode === "authentic" ? (n) => String(n) : (n) => `${n} متراً`,
      formatEn: mode === "authentic" ? (n) => String(n) : (n) => `${n} m`,
    });

    return {
      scenarioId: mode,
      promptAr:
        mode === "authentic"
          ? `يبدأ أحمد وصالح المشي في اللحظة نفسها وبالسرعة نفسها من النقطة A. يمشي أحمد حول حديقةٍ مربّعةٍ طول ضلعها ${p.s} م، ويمشي صالح حول حديقةٍ مستطيلةٍ أبعادها ${p.L} م × ${p.W} م تلتقي مع المربّع عند النقطة A. ما أقلّ عددٍ من الدورات يجب أن يتمّها أحمد حول الحديقة المربّعة ليقابل صالحاً أوّل مرّةٍ عند النقطة A؟`
          : `يمشي أحمد حول حديقةٍ مربّعةٍ ضلعها ${p.s} م ويمشي صالح حول حديقةٍ مستطيلةٍ (${p.L} م × ${p.W} م) بدءاً من النقطة المشتركة A بالسرعة نفسها. ما أقصر مسافةٍ يمشيها كلّ منهما حتى يلتقيا مرّةً أخرى عند النقطة A؟`,
      promptEn:
        mode === "authentic"
          ? `Ahmad and Saleh start from point A at the same speed. Ahmad walks around a ${p.s} m square garden and Saleh around a ${p.L} m × ${p.W} m rectangular garden. What is the smallest number of laps Ahmad completes before they meet again at A?`
          : `Ahmad walks around a ${p.s} m square garden and Saleh around a ${p.L} m × ${p.W} m rectangle from shared corner A at equal speed. What distance does each walk until they first meet again at A?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `حديقة مربعة ضلعها ${p.s} م وحديقة مستطيلة ${p.L}×${p.W} م تشتركان في النقطة A`,
        preserveLtrCoordinates: true,
        data: {
          badgeAr: "نقطة الانطلاق المشتركة A (سرعة متساوية)",
          badgeEn: "Shared start A (equal speed)",
          lines: [
            `أحمد (مربّع): ${p.s} م × ${p.s} م`,
            `صالح (مستطيل): ${p.L} م × ${p.W} م`,
          ],
        },
      },
      options,
      correctOptionId,
      parameters: { mode, s: p.s, L: p.L, W: p.W },
      summaryAr: `محيط المربّع = ${pSq} م ومحيط المستطيل = ${pRect} م، والمضاعف المشترك الأصغر = ${dist} م ← يلتقيان بعد ${ahmadLaps} دوراتٍ لأحمد (و${salehLaps} لصالح).`,
      summaryEn: `Perimeters ${pSq} m and ${pRect} m have LCM ${dist} m → ${ahmadLaps} laps for Ahmad.`,
      stepsAr: [
        `محيط الحديقة المربّعة (دورة أحمد) = 4 × ${p.s} = ${pSq} م.`,
        `محيط الحديقة المستطيلة (دورة صالح) = 2 × (${p.L} + ${p.W}) = ${pRect} م.`,
        `أوّل مسافةٍ مشتركةٍ يعودان عندها معاً إلى A هي المضاعف المشترك الأصغر لـ ${pSq} و${pRect} = ${dist} م.`,
        mode === "authentic"
          ? `عدد دورات أحمد = ${dist} ÷ ${pSq} = ${ahmadLaps}.`
          : `إذن المسافة التي مشاها كلّ منهما = ${dist} متراً.`,
      ],
      stepsEn: [
        `Square perimeter = ${pSq} m; rectangle perimeter = ${pRect} m.`,
        `First meeting distance = LCM(${pSq}, ${pRect}) = ${dist} m (${ahmadLaps} square laps).`,
      ],
      hintsAr: [
        "احسب أوّلاً طول الدورة الواحدة (المحيط) لكلٍّ من أحمد وصالح.",
        "لأنّ سرعتهما متساوية، سيلتقيان عند A عندما تتساوى المسافة الكليّة التي قطعها كلّ منهما.",
        "ابحث عن أصغر مضاعفٍ مشتركٍ لمحيطي الحديقتين.",
      ],
      hintsEn: [
        "Find both perimeters first.",
        "Since their speeds match, they meet at A when total distances coincide.",
        "Take the LCM of the two perimeters.",
      ],
    };
  },
  solve(p) {
    const pSq = 4 * Number(p.s);
    const pRect = 2 * (Number(p.L) + Number(p.W));
    const dist = lcm(pSq, pRect);
    return p.mode === "authentic" ? String(dist / pSq) : String(dist);
  },
});

/* ═══════════════════════════════════════════════════════════════════
   KSA-L2-T5-10
   Source: Kangaroo KSA 2022 Ecolier Q24 (3×3 colored grid row sums)
   ═══════════════════════════════════════════════════════════════════ */
const KSA_L2_T5_10 = makeKangarooTemplate({
  templateId: "KSA-L2-T5-10",
  axis: "NUM",
  points: 5,
  build(rng) {
    const mode = rng.bool() ? "authentic" : "parallel";
    const presets = [
      { s1: 34, s2: 32, s3: 26 }, // Official 2022 Q24: a=6, b=14, c=12
      { s1: 29, s2: 27, s3: 25 }, // a=7, b=11, c=9
      { s1: 34, s2: 36, s3: 29 }, // a=8, b=13, c=15
      { s1: 29, s2: 27, s3: 22 }, // a=5, b=12, c=10
      { s1: 39, s2: 38, s3: 33 }, // a=9, b=15, c=14
    ];
    const p = rng.pick(presets);
    const aPlusB = (p.s1 + p.s3) / 3;
    const cVal = p.s2 - aPlusB;
    const bVal = p.s1 - aPlusB;
    const ans = mode === "authentic" ? cVal : bVal;

    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [ans - 4, ans - 2, ans + 2, ans + 4, aPlusB],
      minAllowed: 2,
      maxAllowed: 30,
    });

    return {
      scenarioId: mode,
      promptAr:
        mode === "authentic"
          ? `في الصفوف الثلاثة الموضّحة، تخبّئ الأشكال المتشابهة الأعداد نفسها، ومجموع كلّ صفٍّ مكتوبٌ على يمينه. ما العدد المخبّأ في الدائرة (●)؟`
          : `في الصفوف الثلاثة الموضّحة، تخبّئ الأشكال المتشابهة الأعداد نفسها، ومجموع كلّ صفٍّ مكتوبٌ على يمينه. ما العدد المخبّأ في النجمة (★)؟`,
      promptEn:
        mode === "authentic"
          ? `In the three rows shown, identical shapes hide identical numbers and each row's sum is given. Which number is hidden under the circle (●)?`
          : `In the three rows shown, identical shapes hide identical numbers. Which number is hidden under the star (★)?`,
      visual: {
        component: "ShapeEquation",
        rendererVersion: "1.0.0",
        ariaLabelAr: `ثلاث معادلات صفوف أشكال: المجاميع ${p.s1} و${p.s2} و${p.s3}`,
        preserveLtrCoordinates: true,
        data: {
          equations: [
            `■ + ★ + ★ = ${p.s1}`,
            `■ + ★ + ● = ${p.s2}`,
            `★ + ■ + ■ = ${p.s3}`,
          ],
          captionAr: mode === "authentic" ? "ما قيمة ● ؟" : "ما قيمة ★ ؟",
          captionEn: mode === "authentic" ? "Find ●" : "Find ★",
        },
      },
      options,
      correctOptionId,
      parameters: { mode, s1: p.s1, s2: p.s2, s3: p.s3 },
      summaryAr: `بجمع الصفّ الأوّل والثالث نجد 3(■ + ★) = ${p.s1 + p.s3}، إذن (■ + ★) = ${aPlusB}، ومنه ● = ${cVal} و★ = ${bVal}.`,
      summaryEn: `Row 1 + Row 3 = 3(■ + ★) = ${p.s1 + p.s3} → ■ + ★ = ${aPlusB} → ● = ${cVal}, ★ = ${bVal}.`,
      stepsAr: [
        `نجمع الصفّ الأوّل والثالث معاً: (■ + ★ + ★) + (★ + ■ + ■) = 3 مربّعات + 3 نجوم = ${p.s1} + ${p.s3} = ${p.s1 + p.s3}.`,
        `نقسم على 3 فنحصل على: ■ + ★ = ${p.s1 + p.s3} ÷ 3 = ${aPlusB}.`,
        mode === "authentic"
          ? `نعوّض في الصفّ الثاني: ● = ${p.s2} − ${aPlusB} = ${cVal}.`
          : `نعوّض في الصفّ الأوّل: ★ = ${p.s1} − ${aPlusB} = ${bVal}.`,
      ],
      stepsEn: [
        `Add rows 1 and 3: 3(■ + ★) = ${p.s1 + p.s3} → ■ + ★ = ${aPlusB}.`,
        mode === "authentic"
          ? `From row 2: ● = ${p.s2} − ${aPlusB} = ${cVal}.`
          : `From row 1: ★ = ${p.s1} − ${aPlusB} = ${bVal}.`,
      ],
      hintsAr: [
        "اجمع معادلة الصفّ الأوّل مع معادلة الصفّ الثالث.",
        "ستحصل على 3 مربّعات و3 نجوم؛ اقسم المجموع على 3 لتعرف قيمة (■ + ★).",
        mode === "authentic"
          ? "اطرح (■ + ★) من مجموع الصفّ الثاني لتجد ●."
          : "اطرح (■ + ★) من مجموع الصفّ الأوّل لتجد ★.",
      ],
      hintsEn: [
        "Add row 1 and row 3 together.",
        "Divide by 3 to find ■ + ★.",
        mode === "authentic" ? "Subtract from row 2 to get ●." : "Subtract from row 1 to get ★.",
      ],
    };
  },
  solve(p) {
    const s1 = Number(p.s1);
    const s2 = Number(p.s2);
    const s3 = Number(p.s3);
    const aPlusB = (s1 + s3) / 3;
    return p.mode === "authentic" ? String(s2 - aPlusB) : String(s1 - aPlusB);
  },
});

/* ═══════════════════════════════════════════════════════════════════
   KSA-L2-T5-11
   Source: Kangaroo KSA 2021 Ecolier Q21 (Box of cookies divisible by 2,3,4 & +6 by 7)
   ═══════════════════════════════════════════════════════════════════ */
const KSA_L2_T5_11 = makeKangarooTemplate({
  templateId: "KSA-L2-T5-11",
  axis: "NUM",
  points: 5,
  build(rng) {
    const mode = rng.bool() ? "authentic" : "parallel";
    const presets =
      mode === "authentic"
        ? [
            { step: 12, limit: 50, need: 6, divP: 7, divsAr: "طفلين أو ثلاثةٍ أو أربعةٍ", divsEn: "2, 3, or 4" },  // Official 2021 Q21 -> 36
            { step: 12, limit: 70, need: 6, divP: 11, divsAr: "طفلين أو ثلاثةٍ أو أربعةٍ", divsEn: "2, 3, or 4" }, // 60
            { step: 12, limit: 60, need: 3, divP: 9, divsAr: "طفلين أو ثلاثةٍ أو أربعةٍ", divsEn: "2, 3, or 4" },  // 24
            { step: 12, limit: 75, need: 4, divP: 10, divsAr: "طفلين أو ثلاثةٍ أو أربعةٍ", divsEn: "2, 3, or 4" }, // 36
            { step: 12, limit: 80, need: 4, divP: 13, divsAr: "طفلين أو ثلاثةٍ أو أربعةٍ", divsEn: "2, 3, or 4" }, // 48
          ]
        : [
            { step: 30, limit: 130, need: 1, divP: 7, divsAr: "طفلين أو ثلاثةٍ أو خمسةٍ", divsEn: "2, 3, or 5" },   // 90
            { step: 30, limit: 140, need: 3, divP: 11, divsAr: "طفلين أو ثلاثةٍ أو خمسةٍ", divsEn: "2, 3, or 5" },  // 30
            { step: 30, limit: 160, need: 5, divP: 13, divsAr: "طفلين أو ثلاثةٍ أو خمسةٍ", divsEn: "2, 3, or 5" },  // 60
            { step: 30, limit: 170, need: 1, divP: 11, divsAr: "طفلين أو ثلاثةٍ أو خمسةٍ", divsEn: "2, 3, or 5" },  // 120
            { step: 30, limit: 190, need: 4, divP: 7, divsAr: "طفلين أو ثلاثةٍ أو خمسةٍ", divsEn: "2, 3, or 5" },   // 150
          ];
    const p = rng.pick(presets);
    let ans = 0;
    for (let x = p.step; x < p.limit; x += p.step) {
      if ((x + p.need) % p.divP === 0) {
        ans = x;
        break;
      }
    }

    const mults: number[] = [];
    for (let x = p.step; x < p.limit; x += p.step) {
      if (x !== ans) mults.push(x);
    }

    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [...mults, ans + p.need, ans - p.need],
      minAllowed: p.step,
      maxAllowed: p.limit + p.step,
    });

    return {
      scenarioId: mode,
      promptAr: `يحتوي صندوقٌ على أقلّ من ${p.limit} قطعة بسكويتٍ، ويمكن تقسيمها بالتساوي على ${p.divsAr} أطفالٍ. لكن لا يمكن تقسيمها بالتساوي على ${p.divP} أطفالٍ لأننا سنحتاج إلى ${p.need} قطعٍ إضافيّةٍ. كم قطعة بسكويتٍ في الصندوق؟`,
      promptEn: `A box holds fewer than ${p.limit} cookies. They divide evenly among ${p.divsEn} children, but to divide evenly among ${p.divP} children we need ${p.need} more cookies. How many cookies are in the box?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `شروط عدد قطع البسكويت في الصندوق`,
        preserveLtrCoordinates: true,
        data: {
          badgeAr: `أقلّ من ${p.limit} قطعة`,
          badgeEn: `Fewer than ${p.limit} cookies`,
          lines: [
            `يقبل القسمة على ${p.divsEn}`,
            `(? + ${p.need}) يقبل القسمة على ${p.divP}`,
          ],
        },
      },
      options,
      correctOptionId,
      parameters: { mode, step: p.step, limit: p.limit, need: p.need, divP: p.divP },
      summaryAr: `المضاعفات الأصغر من ${p.limit} للعدد ${p.step} يقبل واحدٌ منها فقط القسمة على ${p.divP} عند إضافة ${p.need}، وهو ${ans}.`,
      summaryEn: `Among multiples of ${p.step} under ${p.limit}, only ${ans} satisfies (${ans} + ${p.need}) divisible by ${p.divP}.`,
      stepsAr: [
        `لأنّ العدد يقبل القسمة على (${p.divsEn})، فهو مضاعفٌ للمضاعف المشترك الأصغر = ${p.step}.`,
        `نكتب مضاعفات ${p.step} الأصغر من ${p.limit} ونضيف ${p.need} إلى كلٍّ منها.`,
        `العدد الوحيد الذي يقبل الناتج عنده القسمة على ${p.divP} هو ${ans} (لأنّ ${ans} + ${p.need} = ${ans + p.need}).`,
      ],
      stepsEn: [
        `The count must be a multiple of ${p.step} below ${p.limit}.`,
        `Adding ${p.need}, only ${ans} + ${p.need} = ${ans + p.need} is divisible by ${p.divP}.`,
      ],
      hintsAr: [
        `ما أصغر عددٍ يقبل القسمة على (${p.divsEn}) معاً؟ (${p.step})`,
        `اكتب مضاعفات ${p.step} الأصغر من ${p.limit}.`,
        `أضف ${p.need} إلى كلّ مضاعفٍ واختبر أيهما يقبل القسمة على ${p.divP}.`,
      ],
      hintsEn: [
        `Find the LCM of ${p.divsEn} (${p.step}).`,
        `List all multiples of ${p.step} below ${p.limit}.`,
        `Add ${p.need} and check divisibility by ${p.divP}.`,
      ],
    };
  },
  solve(p) {
    const step = Number(p.step);
    const limit = Number(p.limit);
    const need = Number(p.need);
    const divP = Number(p.divP);
    for (let x = step; x < limit; x += step) {
      if ((x + need) % divP === 0) return String(x);
    }
    return "0";
  },
});

/* ═══════════════════════════════════════════════════════════════════
   KSA-L2-T5-12
   Source: Kangaroo KSA 2021 Ecolier Q22 (5 boxes of apples & bananas)
   ═══════════════════════════════════════════════════════════════════ */
const KSA_L2_T5_12 = makeKangarooTemplate({
  templateId: "KSA-L2-T5-12",
  axis: "NUM",
  points: 5,
  build(rng) {
    const mode = rng.bool() ? "authentic" : "parallel";
    const presets = [
      { weights: [7, 5, 6, 2, 16], k: 3 },   // Official 2021 Q22: sum 36, apples 9 -> boxes 1 & 4
      { weights: [4, 7, 6, 11, 12], k: 3 },  // sum 40, apples 10 -> boxes 1 & 3
      { weights: [3, 8, 12, 9, 13], k: 2 },  // sum 45, apples 15 -> boxes 1 & 3
      { weights: [5, 6, 9, 10, 14], k: 3 },  // sum 44, apples 11 -> boxes 1 & 2
      { weights: [10, 15, 4, 14, 9], k: 3 }, // sum 52, apples 13 -> boxes 3 & 5
    ];
    const p = rng.pick(presets);
    const total = p.weights.reduce((a, b) => a + b, 0);
    const applesW = total / (p.k + 1);
    const bananasW = applesW * p.k;
    const pair = findUniqueBoxPair(p.weights, applesW);
    const multWord = p.k === 2 ? "ضِعف" : "ثلاثة أمثال";

    if (mode === "authentic") {
      const allPairs: [number, number][] = [];
      for (let i = 1; i <= 5; i++) {
        for (let j = i + 1; j <= 5; j++) {
          if (i !== pair[0] || j !== pair[1]) allPairs.push([i, j]);
        }
      }
      const bad = rng.sample(allPairs, 4);
      const canon = (pr: [number, number]) => `${pr[0]}, ${pr[1]}`;

      const { options, correctOptionId } = buildFiveChoiceOptions({
        rng,
        correct: {
          canonicalValue: canon(pair),
          labelAr: `الصندوقان ${pair[0]} و ${pair[1]}`,
          labelEn: `Boxes ${pair[0]} and ${pair[1]}`,
        },
        distractors: bad.map((b) => ({
          canonicalValue: canon(b),
          labelAr: `الصندوقان ${b[0]} و ${b[1]}`,
          labelEn: `Boxes ${b[0]} and ${b[1]}`,
        })),
      });

      return {
        scenarioId: "authentic",
        promptAr: `يحتوي كلّ صندوقٍ من الصناديق الخمسة المرقّمة (1 إلى 5) على موزٍ فقط أو تفّاحٍ فقط، وأوزانها بالترتيب (${p.weights.join(
          "، "
        )}) كجم. إذا كان الوزن الكليّ للموز يساوي ${multWord} الوزن الكليّ للتفّاح، فأيّ صندوقين يحتويان على تفّاح؟`,
        promptEn: `Each of 5 boxes (${p.weights.join(", ")} kg) contains either apples or bananas. The total weight of bananas is ${p.k} times the weight of apples. Which boxes contain apples?`,
        visual: {
          component: "NumberTiles",
          rendererVersion: "1.0.0",
          ariaLabelAr: `خمسة صناديق بأوزان ${p.weights.join(" و")} كجم`,
          preserveLtrCoordinates: true,
          data: {
            tiles: p.weights.map((w, i) => ({
              text: `#${i + 1}: ${w} kg`,
              tone: "amber" as const,
            })),
            captionAr: `وزن الموز = ${p.k} × وزن التفّاح`,
            captionEn: `Bananas = ${p.k} × Apples`,
          },
        },
        options,
        correctOptionId,
        parameters: { mode: "authentic", weights: p.weights, k: p.k },
        summaryAr: `مجموع الأوزان = ${total} كجم، إذن وزن التفّاح = ${total} ÷ ${p.k + 1} = ${applesW} كجم، ولا يتحقق ذلك إلا بالصندوقين ${pair[0]} و${pair[1]}.`,
        summaryEn: `Total = ${total} kg → apples = ${applesW} kg → uniquely boxes ${pair[0]} and ${pair[1]}.`,
        stepsAr: [
          `مجموع أوزان الصناديق الخمسة = ${p.weights.join(" + ")} = ${total} كجم.`,
          `بما أنّ الموز = ${p.k} × التفّاح، نقسم المجموع على ${p.k + 1}: وزن التفّاح = ${total} ÷ ${p.k + 1} = ${applesW} كجم.`,
          `نبحث عن الصناديق التي مجموعها ${applesW} كجم، فنجد الصندوقين ${pair[0]} (${p.weights[pair[0] - 1]} كجم) و${pair[1]} (${p.weights[pair[1] - 1]} كجم).`,
        ],
        stepsEn: [
          `Total weight = ${total} kg; apples = ${total} ÷ ${p.k + 1} = ${applesW} kg.`,
          `Unique boxes summing to ${applesW} kg: #${pair[0]} and #${pair[1]}.`,
        ],
        hintsAr: [
          "اجمع أوزان الصناديق الخمسة جميعها أوّلاً.",
          `اقسم الوزن الكليّ على ${p.k + 1} لتعرف الوزن الكليّ للتفّاح.`,
          "ابحث عن الصندوقين اللذين يساوي مجموع وزنيهما وزن التفّاح.",
        ],
        hintsEn: [
          "Sum all 5 box weights first.",
          `Divide by ${p.k + 1} to get the apples' total weight.`,
          "Find which two boxes add up to that weight.",
        ],
      };
    }

    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: bananasW,
      pedagogicalDistractors: [applesW, bananasW - 4, bananasW - 2, bananasW + 3, total],
      minAllowed: 10,
      maxAllowed: total + 5,
      formatAr: (n) => `${n} كجم`,
      formatEn: (n) => `${n} kg`,
    });

    return {
      scenarioId: "parallel",
      promptAr: `خمسة صناديقَ أوزانها (${p.weights.join("، ")}) كجم، يحتوي كلّ صندوقٍ على موزٍ أو تفّاحٍ فقط. إذا كان الوزن الكليّ للموز يساوي ${multWord} الوزن الكليّ للتفّاح، فكم كيلوغراماً يبلغ الوزن الكليّ للموز؟`,
      promptEn: `Five boxes weigh (${p.weights.join(", ")}) kg, each containing only apples or only bananas. The total weight of bananas is ${p.k} times that of apples. What is the total weight of all bananas?`,
      visual: {
        component: "NumberTiles",
        rendererVersion: "1.0.0",
        ariaLabelAr: `خمسة صناديق بأوزان ${p.weights.join(" و")} كجم`,
        preserveLtrCoordinates: true,
        data: {
          tiles: p.weights.map((w) => ({ text: `${w} kg`, tone: "emerald" as const })),
          captionAr: `وزن الموز = ${p.k} × وزن التفّاح • أوجد وزن الموز`,
          captionEn: `Bananas = ${p.k} × Apples • Find bananas weight`,
        },
      },
      options,
      correctOptionId,
      parameters: { mode: "parallel", weights: p.weights, k: p.k },
      summaryAr: `مجموع الأوزان = ${total} كجم ← وزن التفّاح = ${applesW} كجم، ووزن الموز = ${p.k} × ${applesW} = ${bananasW} كجم.`,
      summaryEn: `Total = ${total} kg → apples = ${applesW} kg → bananas = ${bananasW} kg.`,
      stepsAr: [
        `إجمالي الأوزان = ${total} كجم.`,
        `وزن التفّاح (حصّة واحدة من ${p.k + 1}) = ${total} ÷ ${p.k + 1} = ${applesW} كجم.`,
        `وزن الموز = ${p.k} × ${applesW} = ${bananasW} كجم.`,
      ],
      stepsEn: [`Total = ${total} kg → bananas = (${p.k}/${p.k + 1}) × ${total} = ${bananasW} kg.`],
      hintsAr: [
        "احسب مجموع أوزان الصناديق الخمسة كلّها.",
        `اقسم المجموع على ${p.k + 1} لإيجاد وزن التفّاح.`,
        `اضرب وزن التفّاح في ${p.k} لتحصل على وزن الموز.`,
      ],
      hintsEn: [
        "Add all 5 box weights.",
        `Divide by ${p.k + 1} for apples.`,
        `Multiply by ${p.k} for bananas.`,
      ],
    };
  },
  solve(p) {
    const weights = p.weights as number[];
    const k = Number(p.k);
    const total = weights.reduce((a, b) => a + b, 0);
    const applesW = total / (k + 1);
    if (p.mode === "authentic") {
      const pair = findUniqueBoxPair(weights, applesW);
      return `${pair[0]}, ${pair[1]}`;
    }
    return String(applesW * k);
  },
});

/* ═══════════════════════════════════════════════════════════════════
   KSA-L2-T5-13
   Source: Kangaroo KSA 2020 Ecolier Q22 (Summer Kangaroo camp teams of 5 or 6)
   ═══════════════════════════════════════════════════════════════════ */
const KSA_L2_T5_13 = makeKangarooTemplate({
  templateId: "KSA-L2-T5-13",
  axis: "NUM",
  points: 5,
  build(rng) {
    const mode = rng.bool() ? "authentic" : "parallel";
    const presets = [
      { a: 5, b: 6, total: 43 }, // Official 2020 Q22 -> unique k=8, bigTeams=3
      { a: 6, b: 7, total: 38 }, // unique k=6, bigTeams=2
      { a: 7, b: 8, total: 51 }, // unique k=7, bigTeams=2
      { a: 5, b: 6, total: 27 }, // unique k=5, bigTeams=2
      { a: 8, b: 9, total: 52 }, // unique k=6, bigTeams=4
    ];
    const p = rng.pick(presets);
    let k = 0;
    for (let t = 1; t <= 20; t++) {
      if (t * p.a <= p.total && p.total <= t * p.b) {
        k = t;
        break;
      }
    }
    const bigTeams = p.total - k * p.a;
    const ans = mode === "authentic" ? k : bigTeams;

    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors:
        mode === "authentic"
          ? [k - 2, k - 1, k + 1, k + 2, bigTeams]
          : [bigTeams - 1, bigTeams + 1, bigTeams + 2, k - bigTeams, k],
      minAllowed: 1,
      maxAllowed: 14,
    });

    return {
      scenarioId: mode,
      promptAr:
        mode === "authentic"
          ? `يشارك عددٌ من الفرق في معسكر الكانجارو الصيفي، ويتكوّن كلّ فريقٍ من ${p.a} أو ${p.b} أعضاءٍ. إذا كان إجمالي أعضاء جميع الفرق المشاركة يساوي ${p.total} عضواً، فكم عدد الفرق المشاركة؟`
          : `في معسكر الكانجارو الصيفي، يتكوّن كلّ فريقٍ من ${p.a} أو ${p.b} أعضاءٍ، ويبلغ مجموع الأعضاء جميعهم ${p.total} عضواً. كم فريقاً يتكوّن من ${p.b} أعضاءٍ بالضبط؟`,
      promptEn:
        mode === "authentic"
          ? `Several teams attend a summer Kangaroo camp. Each team has ${p.a} or ${p.b} members, and there are ${p.total} people in total. How many teams are at the camp?`
          : `Each team at Kangaroo camp has ${p.a} or ${p.b} members, totaling ${p.total} people. How many teams have exactly ${p.b} members?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `معسكر فيه ${p.total} عضواً مقسمين إلى فرق من ${p.a} أو ${p.b}`,
        preserveLtrCoordinates: true,
        data: {
          badgeAr: "معسكر الكانجارو الصيفي",
          badgeEn: "Summer Kangaroo Camp",
          lines: [
            `إجمالي الأعضاء = ${p.total}`,
            `حجم كلّ فريق: ${p.a} أو ${p.b} أعضاء`,
          ],
        },
      },
      options,
      correctOptionId,
      parameters: { mode, a: p.a, b: p.b, total: p.total },
      summaryAr: `العدد الوحيد الممكن للفرق هو ${k} (لأنّ ${k - 1}×${p.b}=${(k - 1) * p.b} < ${p.total} < ${(k + 1) * p.a}=${k + 1}×${p.a})، ومنها ${bigTeams} فرقٍ ذات ${p.b} أعضاءٍ.`,
      summaryEn: `Only ${k} teams fit (${(k - 1) * p.b} < ${p.total} < ${(k + 1) * p.a}), with ${bigTeams} teams of ${p.b}.`,
      stepsAr: [
        `لو كان عدد الفرق ${k - 1} أو أقلّ لكان أكبر مجموعٍ ممكنٍ = ${k - 1} × ${p.b} = ${(k - 1) * p.b} < ${p.total}.`,
        `ولو كان عدد الفرق ${k + 1} أو أكثر لكان أصغر مجموعٍ ممكنٍ = ${k + 1} × ${p.a} = ${(k + 1) * p.a} > ${p.total}.`,
        mode === "authentic"
          ? `إذن عدد الفرق المشاركة يجب أن يساوي ${k} بالضبط.`
          : `إذن عدد الفرق هو ${k}، وعدد الفرق ذات ${p.b} أعضاء = ${p.total} − (${k} × ${p.a}) = ${bigTeams}.`,
      ],
      stepsEn: [
        `Max for ${k - 1} teams is ${(k - 1) * p.b} < ${p.total}; min for ${k + 1} teams is ${(k + 1) * p.a} > ${p.total}.`,
        `Thus teams = ${k}${mode === "parallel" ? `, and teams of ${p.b} = ${p.total} − ${k * p.a} = ${bigTeams}.` : "."}`,
      ],
      hintsAr: [
        `احصر عدد الفرق: ما أكبر عددٍ من الأعضاء يمكن أن تكوّنه ${k - 1} فرقٍ؟`,
        `وما أصغر عددٍ من الأعضاء تكوّنه ${k + 1} فرقٍ؟`,
        mode === "authentic"
          ? "سيبقى عددٌ واحدٌ فقط من الفرق يقع بين الحدين!"
          : `بعد إيجاد عدد الفرق (${k})، احسب ${p.total} − (${k} × ${p.a}).`,
      ],
      hintsEn: [
        `Bound the number of teams using multiples of ${p.a} and ${p.b}.`,
        "Only one integer k satisfies k×a ≤ total ≤ k×b.",
        mode === "parallel" ? `Then subtract k×${p.a} from ${p.total}.` : "Verify with an exact split.",
      ],
    };
  },
  solve(p) {
    const a = Number(p.a);
    const b = Number(p.b);
    const total = Number(p.total);
    let k = 0;
    for (let t = 1; t <= 25; t++) {
      if (t * a <= total && total <= t * b) {
        k = t;
        break;
      }
    }
    return p.mode === "authentic" ? String(k) : String(total - k * a);
  },
});

/* ═══════════════════════════════════════════════════════════════════
   KSA-L2-T5-14
   Source: Kangaroo KSA 2025 Ecolier Q17 (6 ladybirds in 4 photos of 3)
   ═══════════════════════════════════════════════════════════════════ */
const KSA_L2_T5_14 = makeKangarooTemplate({
  templateId: "KSA-L2-T5-14",
  axis: "NUM",
  points: 5,
  build(rng) {
    const mode = rng.bool() ? "authentic" : "parallel";
    const authPresets = [
      { spots: [1, 2, 3, 4, 5, 6], photos: [[1, 4, 6], [2, 3, 5], [1, 3, 5]] }, // Official 2025 Q17 -> P4=[2,4,6]=12
      { spots: [1, 2, 3, 4, 5, 6], photos: [[2, 3, 6], [1, 2, 6], [3, 4, 5]] }, // P4=[1,4,5]=10
      { spots: [1, 2, 3, 4, 5, 6], photos: [[2, 4, 6], [1, 2, 6], [3, 4, 5]] }, // P4=[1,3,5]=9
      { spots: [1, 2, 3, 4, 5, 6], photos: [[1, 3, 6], [1, 4, 6], [2, 3, 5]] }, // P4=[2,4,5]=11
      { spots: [1, 2, 3, 4, 5, 6], photos: [[1, 3, 4], [1, 4, 6], [2, 3, 5]] }, // P4=[2,5,6]=13
    ];
    const parPresets = authPresets.map((pr) => ({
      spots: pr.spots.map((s) => s + 1), // 2..7 (sum 27, 2× = 54)
      photos: pr.photos.map((ph) => ph.map((s) => s + 1)),
    }));
    const p = rng.pick(mode === "authentic" ? authPresets : parPresets);
    const grandTotal = 2 * p.spots.reduce((a, b) => a + b, 0);
    const shownSum = p.photos.reduce(
      (s, ph) => s + ph.reduce((a, b) => a + b, 0),
      0
    );
    const ans = grandTotal - shownSum;

    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [ans - 2, ans - 1, ans + 1, ans + 2, grandTotal / 2],
      minAllowed: 6,
      maxAllowed: 30,
    });

    return {
      scenarioId: mode,
      promptAr: `توجد 6 خنافسَ منقّطةً بأعدادٍ مختلفةٍ من النقاط هي (${p.spots.join(
        "، "
      )}). التقطت إيمان 4 صورٍ لمجموعاتٍ من 3 خنافسَ بحيث ظهرت كلّ خنفساء العدد نفسه من المرّات في الصور الأربع. يوضّح الجدول نقاط الخنافس في الصور الثلاث الأولى. كم مجموع النقاط على الخنافس الثلاث في الصورة الرابعة؟`,
      promptEn: `6 ladybirds have ${p.spots.join(", ")} spots each. Eman took 4 photos of 3 ladybirds so each ladybird appeared the same number of times. Given the first 3 photos in the table, what is the total number of spots in the 4th photo?`,
      visual: {
        component: "FunctionTable",
        rendererVersion: "1.0.0",
        ariaLabelAr: "جدول نقاط الخنافس في الصور الثلاث الأولى والصورة الرابعة المجهولة",
        preserveLtrCoordinates: true,
        data: {
          headers: ["الصورة", "الخنفساء 1", "الخنفساء 2", "الخنفساء 3"],
          rows: [
            ["الصورة 1", ...p.photos[0].map(String)],
            ["الصورة 2", ...p.photos[1].map(String)],
            ["الصورة 3", ...p.photos[2].map(String)],
            ["الصورة 4", "?", "?", "?"],
          ],
          captionAr: `الخنافس الست: (${p.spots.join("، ")}) • كلّ خنفساء تظهر مرّتين`,
          captionEn: `6 ladybirds (${p.spots.join(", ")}) • each appears twice`,
        },
      },
      options,
      correctOptionId,
      parameters: { mode, spots: p.spots, photos: p.photos },
      summaryAr: `تظهر كلّ خنفساء مرّتين (4 × 3 ÷ 6 = 2)، فإجمالي النقاط في الصور الأربع = ${grandTotal}، وبما أنّ مجموع الصور الثلاث الأولى = ${shownSum}، فمجموع الصورة الرابعة = ${ans}.`,
      summaryEn: `Each ladybird appears twice → total across 4 photos = ${grandTotal}; first 3 sum to ${shownSum} → 4th photo = ${ans}.`,
      stepsAr: [
        `في 4 صورٍ × 3 خنافس = 12 ظهوراً لـ 6 خنافس، إذن كلّ خنفساء تظهر 12 ÷ 6 = مرّتين.`,
        `مجموع النقاط في الصور الأربع كلها = 2 × (${p.spots.join(" + ")}) = ${grandTotal}.`,
        `مجموع النقاط في الصور الثلاث الأولى = ${shownSum}.`,
        `إذن مجموع نقاط الصورة الرابعة = ${grandTotal} − ${shownSum} = ${ans}.`,
      ],
      stepsEn: [
        `Total spots across all 4 photos = 2 × ${grandTotal / 2} = ${grandTotal}.`,
        `Fourth photo sum = ${grandTotal} − ${shownSum} = ${ans}.`,
      ],
      hintsAr: [
        "احسب كم مرّةً تظهر كلّ خنفساء في الصور الأربع جميعها (12 ÷ 6 = 2).",
        "احسب المجموع الكلي للنقاط عبر جميع الصور الأربع.",
        "اطرح مجموع نقاط الصور الثلاث الأولى من المجموع الكلي.",
      ],
      hintsEn: [
        "Each of the 6 ladybirds appears 12 ÷ 6 = 2 times.",
        "Double the sum of the 6 ladybirds' spots.",
        "Subtract the spots visible in the first 3 photos.",
      ],
    };
  },
  solve(p) {
    const spots = p.spots as number[];
    const photos = p.photos as number[][];
    const grandTotal = 2 * spots.reduce((a, b) => a + b, 0);
    const shownSum = photos.reduce((s, ph) => s + ph.reduce((a, b) => a + b, 0), 0);
    return String(grandTotal - shownSum);
  },
});

/* ═══════════════════════════════════════════════════════════════════
   KSA-L2-T5-15
   Source: Kangaroo KSA 2025 Ecolier Q20 (Blank month calendar, sum of 2 shaded days)
   ═══════════════════════════════════════════════════════════════════ */
const DAYS_AR = ["الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت", "الأحد"];
const DAYS_EN = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

const KSA_L2_T5_15 = makeKangarooTemplate({
  templateId: "KSA-L2-T5-15",
  axis: "TIM",
  points: 5,
  build(rng) {
    const mode = rng.bool() ? "authentic" : "parallel";
    const presets = [
      { r1: 1, c1: 3, r2: 3, c2: 2, d0: 3 }, // Official 2025 Q20 -> dates 8 & 21, sum 29 -> Thursday (3)
      { r1: 1, c1: 2, r2: 3, c2: 4, d0: 0 }, // dates 10 & 26, sum 36 -> Monday (0)
      { r1: 1, c1: 4, r2: 3, c2: 1, d0: 1 }, // dates 11 & 22, sum 33 -> Tuesday (1)
      { r1: 1, c1: 5, r2: 2, c2: 3, d0: 2 }, // dates 11 & 16, sum 27 -> Wednesday (2)
      { r1: 1, c1: 6, r2: 3, c2: 5, d0: 6 }, // dates 8 & 21, sum 29 -> Sunday (6)
    ];
    const p = rng.pick(presets);
    const date1 = 7 * p.r1 + p.c1 - p.d0 + 1;
    const date2 = 7 * p.r2 + p.c2 - p.d0 + 1;
    const sumDates = date1 + date2;

    if (mode === "authentic") {
      const otherDays = [0, 1, 2, 3, 4, 5, 6].filter((d) => d !== p.d0);
      const chosenOther = rng.sample(otherDays, 4);

      const { options, correctOptionId } = buildFiveChoiceOptions({
        rng,
        correct: {
          canonicalValue: String(p.d0),
          labelAr: DAYS_AR[p.d0],
          labelEn: DAYS_EN[p.d0],
        },
        distractors: chosenOther.map((d) => ({
          canonicalValue: String(d),
          labelAr: DAYS_AR[d],
          labelEn: DAYS_EN[d],
        })),
      });

      return {
        scenarioId: "authentic",
        promptAr: `تُظهر الشبكة تقويماً لشهرٍ واحدٍ أُزيلت منه التواريخ، حيث تبدأ الأعمدة من اليسار بالترتيب (الاثنين، الثلاثاء، الأربعاء، الخميس، الجمعة، السبت، الأحد). إذا كان مجموع التاريخين في اليومين المظلّلين يساوي ${sumDates}، ففي أيّ يومٍ من أيّام الأسبوع يقع اليوم الأوّل من هذا الشهر؟`,
        promptEn: `The grid shows one month of a calendar (columns Mon to Sun left-to-right) with all dates erased. The sum of the two shaded dates is ${sumDates}. On what day of the week does the 1st of the month fall?`,
        visual: {
          component: "PaintGrid",
          rendererVersion: "1.0.0",
          ariaLabelAr: `تقويم شهري من 5 أسابيع و7 أعمدة مع تظليل يومين مجموع تاريخيهما ${sumDates}`,
          preserveLtrCoordinates: true,
          data: {
            rows: 5,
            cols: 7,
            shadedCells: [
              [p.r1, p.c1],
              [p.r2, p.c2],
            ],
            captionAr: `الأعمدة من اليسار: الاثنين → الأحد • مجموع اليومين المظلّلين = ${sumDates}`,
            captionEn: `Columns L→R: Mon → Sun • Sum of 2 shaded dates = ${sumDates}`,
          },
        },
        options,
        correctOptionId,
        parameters: { mode: "authentic", r1: p.r1, c1: p.c1, r2: p.r2, c2: p.c2, sumDates },
        summaryAr: `الفرق بين اليومين المظلّلين ثابت ويساوي ${date2 - date1} يوماً، وبما أنّ مجموعهما ${sumDates} فهما ${date1} و${date2}، وبالعدّ عكسياً نجد أنّ اليوم الأوّل هو يوم ${DAYS_AR[p.d0]}.`,
        summaryEn: `The two shaded dates differ by ${date2 - date1} and sum to ${sumDates}, so they are ${date1} and ${date2}, making the 1st a ${DAYS_EN[p.d0]}.`,
        stepsAr: [
          `نحسب عدد الأيّام بين الخليّتين المظلّلتين: (${p.r2} − ${p.r1}) × 7 + (${p.c2} − ${p.c1}) = ${date2 - date1} يوماً.`,
          `إذن اليوم الأوّل المظلّل = (${sumDates} − ${date2 - date1}) ÷ 2 = ${date1}، والثاني = ${date2}.`,
          `نعدّ عكسياً من التاريخ ${date1} (يوم ${DAYS_AR[p.c1]}) إلى اليوم 1 فنجد أنّه يوم ${DAYS_AR[p.d0]}.`,
        ],
        stepsEn: [
          `Gap between the two shaded cells = ${date2 - date1} days.`,
          `Dates are (${sumDates} − ${date2 - date1}) ÷ 2 = ${date1} and ${date2}.`,
          `Counting back from day ${date1} (${DAYS_EN[p.c1]}) to day 1 gives ${DAYS_EN[p.d0]}.`,
        ],
        hintsAr: [
          "احسب أوّلاً كم يوماً يفصل بين الخليّة المظلّلة الأولى والخليّة المظلّلة الثانية (كلّ صفٍّ يضيف 7 أيّام).",
          `لديك مجموع العددين (${sumDates}) والفرق بينهما (${date2 - date1})، فأوجد تاريخ اليوم الأوّل المظلّل.`,
          "بعد معرفة تاريخ اليوم المظلّل الأوّل، اطرح مضاعفات 7 أو عُدّ للخلف لتصل إلى اليوم 1.",
        ],
        hintsEn: [
          "Find the exact number of days between the two shaded cells.",
          `Use sum (${sumDates}) and difference (${date2 - date1}) to get the first date.`,
          "Count back to day 1 to find its weekday.",
        ],
      };
    }

    // Parallel mode: find the exact date of the FIRST (earlier) shaded cell
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: date1,
      pedagogicalDistractors: [date1 - 2, date1 - 1, date1 + 1, date1 + 2, date2],
      minAllowed: 3,
      maxAllowed: 25,
    });

    return {
      scenarioId: "parallel",
      promptAr: `تُظهر الشبكة تقويماً لشهرٍ واحدٍ أُزيلت منه التواريخ (الأعمدة من اليسار: الاثنين إلى الأحد). إذا كان مجموع التاريخين في اليومين المظلّلين يساوي ${sumDates}، فما تاريخ اليوم المظلّل الأوّل (الأعلى في التقويم)؟`,
      promptEn: `In this blank monthly calendar (Mon–Sun left-to-right), the sum of the two shaded dates is ${sumDates}. What is the date of the earlier (upper) shaded day?`,
      visual: {
        component: "PaintGrid",
        rendererVersion: "1.0.0",
        ariaLabelAr: `تقويم شهري بخليتين مظللتين مجموع تاريخيهما ${sumDates}`,
        preserveLtrCoordinates: true,
        data: {
          rows: 5,
          cols: 7,
          shadedCells: [
            [p.r1, p.c1],
            [p.r2, p.c2],
          ],
          captionAr: `مجموع التاريخين المظلّلين = ${sumDates} • ما تاريخ المظلّل الأعلى؟`,
          captionEn: `Sum of shaded dates = ${sumDates} • Find upper shaded date`,
        },
      },
      options,
      correctOptionId,
      parameters: { mode: "parallel", r1: p.r1, c1: p.c1, r2: p.r2, c2: p.c2, sumDates },
      summaryAr: `الفرق بين اليومين المظلّلين هو ${date2 - date1} يوماً ومجموعهما ${sumDates}، إذن تاريخ اليوم الأعلى = (${sumDates} − ${date2 - date1}) ÷ 2 = ${date1}.`,
      summaryEn: `Gap = ${date2 - date1} days and sum = ${sumDates} → earlier date = (${sumDates} − ${date2 - date1}) ÷ 2 = ${date1}.`,
      stepsAr: [
        `الفرق بين اليومين المظلّلين = (${p.r2} − ${p.r1}) × 7 + (${p.c2} − ${p.c1}) = ${date2 - date1} يوماً.`,
        `إذن التاريخ الأوّل = (${sumDates} − ${date2 - date1}) ÷ 2 = ${date1}.`,
      ],
      stepsEn: [
        `Difference = ${date2 - date1} days.`,
        `Earlier date = (${sumDates} − ${date2 - date1}) ÷ 2 = ${date1}.`,
      ],
      hintsAr: [
        "كلّ انتقالٍ صفّاً واحداً للأسفل يزيد التاريخ بمقدار 7 أيّام.",
        "احسب الفرق الدقيق بالأيّام بين الخليّة المظلّلة الأولى والثانية.",
        "استخدم المجموع والفرق لإيجاد التاريخ الأصغر: (المجموع − الفرق) ÷ 2.",
      ],
      hintsEn: [
        "Moving down 1 row adds 7 days.",
        "Find the exact day difference between the two shaded cells.",
        "Compute (sum − diff) ÷ 2.",
      ],
    };
  },
  solve(p) {
    const r1 = Number(p.r1);
    const c1 = Number(p.c1);
    const r2 = Number(p.r2);
    const c2 = Number(p.c2);
    const sumDates = Number(p.sumDates);
    const d0 = (7 * (r1 + r2) + c1 + c2 + 2 - sumDates) / 2;
    if (p.mode === "authentic") return String(d0);
    return String(7 * r1 + c1 - d0 + 1);
  },
});

export const KSA_L2_TIER5: readonly TemplateGeneratorModule[] = [
  KSA_L2_T5_01,
  KSA_L2_T5_02,
  KSA_L2_T5_03,
  KSA_L2_T5_04,
  KSA_L2_T5_05,
  KSA_L2_T5_06,
  KSA_L2_T5_07,
  KSA_L2_T5_08,
  KSA_L2_T5_09,
  KSA_L2_T5_10,
  KSA_L2_T5_11,
  KSA_L2_T5_12,
  KSA_L2_T5_13,
  KSA_L2_T5_14,
  KSA_L2_T5_15,
];
