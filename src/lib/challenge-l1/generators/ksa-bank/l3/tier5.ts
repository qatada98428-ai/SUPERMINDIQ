/**
 * SUPER MIND CHALLENGE — Level 3 (Benjamin — Grades 5 & 6 / الخامس والسادس الابتدائي)
 * Official Kangaroo KSA (2020–2025) Bank — Tier 5 (Hard / 5 Points)
 * 15 Distinct Templates: KSA-L3-T5-01 .. KSA-L3-T5-15
 * Each template preserves authentic Kangaroo KSA Arabic wording with >= 5 numeric variants
 * PLUS >= 5 parallel-idea variants (>= 10 genuinely distinct verified questions per template).
 */

import type { TemplateGeneratorModule } from "../../../types";
import {
  buildFiveChoiceOptions,
  buildFiveNumericOptions,
  makeKangarooTemplate,
} from "../../upper-factory";
import { AR_NOUNS, arCount } from "../../../arabic-grammar";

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

function gcdAll(nums: readonly number[]): number {
  return nums.reduce((acc, v) => gcd(acc, v), nums[0]);
}

function countDistinctSubsetSums(diffs: readonly number[]): number {
  const sums = new Set<number>([0]);
  for (let i = 0; i < diffs.length; i++) {
    const d = diffs[i];
    const current = Array.from(sums);
    for (let j = 0; j < current.length; j++) {
      sums.add(current[j] + d);
    }
  }
  return sums.size;
}

function countBouquets(total: number, p1: number, p2: number, p3: number): number {
  let ways = 0;
  for (let z = 0; z * p3 <= total; z++) {
    for (let y = 0; z * p3 + y * p2 <= total; y++) {
      const rem = total - z * p3 - y * p2;
      if (rem % p1 === 0) ways++;
    }
  }
  return ways;
}

function pyramidGluePoints(layers: number): number {
  let total = 0;
  for (let k = 1; k <= layers; k++) {
    total += 2 * k * (k - 1);
  }
  for (let k = 1; k < layers; k++) {
    total += 4 * k * k;
  }
  return total;
}

// Source: Kangaroo KSA 2024 Benjamin Q22
const KSA_L3_T5_01 = makeKangarooTemplate({
  templateId: "KSA-L3-T5-01",
  axis: "MEA",
  points: 5,
  build(rng) {
    const mode = rng.pick(["official", "parallel"] as const);
    // Four touching rectangles:
    // Top-left: width=topW, height=a => A1 = topW * a
    // Bottom-left: width=c, height=b => A2 = c * b, with a + b = totalH
    // Right: width=d, height=e => A3 = d * e, with c + d = totalW
    // Shaded center: width g = c - topW, height f = e - b
    const cfg = rng.pick([
      { topW: 5, a: 9, b: 4, c: 10, d: 6, e: 8 },  // official 2024 Q22: A1=45, A2=40, A3=48, totalH=13, totalW=16 => g=5, f=4 => area=20!
      { topW: 4, a: 8, b: 5, c: 9, d: 6, e: 9 },   // A1=32, A2=45, A3=54, H=13, W=15 => g=5, f=4 => area=20, perim=18
      { topW: 6, a: 7, b: 4, c: 11, d: 5, e: 8 },  // A1=42, A2=44, A3=40, H=11, W=16 => g=5, f=4 => area=20, perim=18
      { topW: 5, a: 8, b: 3, c: 12, d: 4, e: 9 },  // A1=40, A2=36, A3=36, H=11, W=16 => g=7, f=6 => area=42, perim=26
      { topW: 4, a: 9, b: 5, c: 10, d: 7, e: 8 },  // A1=36, A2=50, A3=56, H=14, W=17 => g=6, f=3 => area=18, perim=18
      { topW: 6, a: 8, b: 5, c: 10, d: 6, e: 9 },  // A1=48, A2=50, A3=54, H=13, W=16 => g=4, f=4 => area=16, perim=16
      { topW: 5, a: 7, b: 4, c: 11, d: 5, e: 10 }, // A1=35, A2=44, A3=50, H=11, W=16 => g=6, f=6 => area=36, perim=24
    ]);
    const A1 = cfg.topW * cfg.a;
    const totalH = cfg.a + cfg.b;
    const A2 = cfg.c * cfg.b;
    const totalW = cfg.c + cfg.d;
    const A3 = cfg.d * cfg.e;
    const g = cfg.c - cfg.topW;
    const f = cfg.e - cfg.b;

    if (mode === "official") {
      const ans = f * g;
      const { options, correctOptionId } = buildFiveNumericOptions({
        rng,
        correct: ans,
        pedagogicalDistractors: [ans - 4, ans - 2, ans + 2, ans + 4, 2 * (f + g)],
        minAllowed: 8,
        maxAllowed: 60,
        formatAr: (n) => `${n} سم²`,
        formatEn: (n) => `${n} cm²`,
      });
      return {
        scenarioId: "official_four_rects_2024q22",
        promptAr: `أربعة مستطيلات متلاصقة: المستطيل العلوي الأيسر عرضه ${cfg.topW} سم ومساحته ${A1} سم²، والمستطيل السفلي الأيسر يقع تحته مباشرةً ومساحته ${A2} سم² ليبلغ الارتفاع الأيسر الكلي ${totalH} سم. ويلاصق السفليَّ من اليمين مستطيل ثالث مساحته ${A3} سم² ليبلغ العرض السفلي الكلي ${totalW} سم. ويقع المستطيل المظلّل الرابع في الفجوة بين المستطيلين العلوي والأيمن وفوق السفلي تماماً. ما مساحة المستطيل المظلّل بالسنتيمتر المربع؟`,
        promptEn: `Four touching rectangles: top-left has width ${cfg.topW} cm and area ${A1} cm²; bottom-left sits directly below it with area ${A2} cm² (combined left height ${totalH} cm); right rectangle sits beside bottom-left with area ${A3} cm² (combined bottom width ${totalW} cm). A shaded rectangle fills the corner above bottom-left, right of top-left, up to the top of the right rectangle. What is the shaded area in cm²?`,
        visual: {
          component: "FunctionTable",
          rendererVersion: "1.0.0",
          ariaLabelAr: `معطيات المستطيلات الأربعة المتلاصقة لإيجاد مساحة المستطيل المظلل`,
          preserveLtrCoordinates: true,
          data: {
            headers: ["المستطيل", "المعطيات"],
            rows: [
              ["العلوي الأيسر", `العرض ${cfg.topW} سم ، المساحة ${A1} سم²`],
              ["السفلي الأيسر", `المساحة ${A2} سم² (الارتفاع الأيسر الكلي ${totalH} سم)`],
              ["الأيمن", `المساحة ${A3} سم² (العرض السفلي الكلي ${totalW} سم)`],
              ["المظلّل (في الوسط)", "المساحة = ؟ سم²"],
            ],
            captionAr: "استنتج الأبعاد بالتسلسل واحداً تلو الآخر",
            captionEn: "Deduce side lengths step by step",
          },
        },
        options,
        correctOptionId,
        parameters: { mode, topW: cfg.topW, totalH, totalW, A1, A2, A3 },
        summaryAr: `بالتدرّج نجد أبعاد المستطيل المظلّل: عرضه ${g} سم وارتفاعه ${f} سم، فتكون مساحته ${g} × ${f} = ${ans} سم².`,
        summaryEn: `Step-by-step deduction gives shaded width ${g} cm and height ${f} cm → area = ${ans} cm².`,
        stepsAr: [
          `ارتفاع العلوي الأيسر = ${A1} ÷ ${cfg.topW} = ${cfg.a} سم، فيكون ارتفاع السفلي الأيسر = ${totalH} − ${cfg.a} = ${cfg.b} سم.`,
          `عرض السفلي الأيسر = ${A2} ÷ ${cfg.b} = ${cfg.c} سم، فيكون عرض الأيمن = ${totalW} − ${cfg.c} = ${cfg.d} سم.`,
          `ارتفاع الأيمن = ${A3} ÷ ${cfg.d} = ${cfg.e} سم، فيكون ارتفاع المظلّل = ${cfg.e} − ${cfg.b} = ${f} سم.`,
          `عرض المظلّل = ${cfg.c} − ${cfg.topW} = ${g} سم، إذن المساحة = ${g} × ${f} = ${ans} سم².`,
        ],
        stepsEn: [
          `Top-left height = ${A1}/${cfg.topW} = ${cfg.a} → bottom-left height = ${totalH} - ${cfg.a} = ${cfg.b}.`,
          `Bottom-left width = ${A2}/${cfg.b} = ${cfg.c} → right width = ${totalW} - ${cfg.c} = ${cfg.d}.`,
          `Right height = ${A3}/${cfg.d} = ${cfg.e} → shaded height = ${cfg.e} - ${cfg.b} = ${f}, width = ${cfg.c} - ${cfg.topW} = ${g}.`,
          `Shaded area = ${g} × ${f} = ${ans} cm².`,
        ],
        hintsAr: [
          `ابدأ بالمستطيل العلوي الأيسر: اقسم ${A1} على ${cfg.topW} لتجد ارتفاعه.`,
          `اطرح ذلك من ${totalH} لتجد ارتفاع السفلي الأيسر، ثم اقسم ${A2} عليه.`,
          `واصل الخطوة نفسها نحو المستطيل الأيمن لتحدد أبعاد المظلّل.`,
        ],
        hintsEn: [
          `Start with top-left: ${A1} ÷ ${cfg.topW} = ${cfg.a}.`,
          `Subtract from ${totalH} to get bottom-left height, then divide ${A2}.`,
          `Work across to the right rectangle to find the shaded dimensions.`,
        ],
      };
    }

    // Parallel: Ask for PERIMETER of the shaded center rectangle!
    const ans = 2 * (f + g);
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [f * g, f + g, ans - 2, ans + 2, ans + 4],
      minAllowed: 8,
      maxAllowed: 50,
      formatAr: (n) => `${n} سم`,
      formatEn: (n) => `${n} cm`,
    });
    return {
      scenarioId: "parallel_four_rects_perim",
      promptAr: `أربعة مستطيلات متلاصقة: المستطيل العلوي الأيسر عرضه ${cfg.topW} سم ومساحته ${A1} سم²، والسفلي الأيسر تحته مساحته ${A2} سم² (الارتفاع الأيسر الكلي ${totalH} سم)، والأيمن بجانبه مساحته ${A3} سم² (العرض السفلي الكلي ${totalW} سم). والمستطيل المظلّل الرابع يملأ الركن بين العلوي والأيمن فوق السفلي. ما محيط المستطيل المظلّل بالسنتيمتر؟`,
      promptEn: `In the same 4-rectangle arrangement (top-left: width ${cfg.topW} cm, area ${A1} cm²; bottom-left: area ${A2} cm², left height ${totalH} cm; right: area ${A3} cm², bottom width ${totalW} cm), what is the PERIMETER of the shaded center rectangle in cm?`,
      visual: {
        component: "FunctionTable",
        rendererVersion: "1.0.0",
        ariaLabelAr: "حساب محيط المستطيل المظلل الأوسط من أربع مستطيلات متلاصقة",
        preserveLtrCoordinates: true,
        data: {
          headers: ["المستطيل", "المعطيات"],
          rows: [
            ["العلوي الأيسر", `عرض ${cfg.topW} سم ، مساحة ${A1} سم²`],
            ["السفلي الأيسر", `مساحة ${A2} سم² ، الارتفاع الكلي ${totalH} سم`],
            ["الأيمن", `مساحة ${A3} سم² ، العرض الكلي ${totalW} سم`],
            ["المظلّل", "المحيط = ؟ سم"],
          ],
        },
      },
      options,
      correctOptionId,
      parameters: { mode, topW: cfg.topW, totalH, totalW, A1, A2, A3 },
      summaryAr: `عرض المظلّل = ${g} سم وارتفاعه = ${f} سم، فيكون محيطه = 2 × (${g} + ${f}) = ${ans} سم.`,
      summaryEn: `Shaded width = ${g} cm, height = ${f} cm → perimeter = 2 × (${g} + ${f}) = ${ans} cm.`,
      stepsAr: [
        `ارتفاع العلوي = ${cfg.a} سم، فارتفاع السفلي = ${cfg.b} سم وعرضه = ${cfg.c} سم.`,
        `عرض الأيمن = ${cfg.d} سم وارتفاعه = ${cfg.e} سم.`,
        `أبعاد المظلّل: العرض = ${g} سم والارتفاع = ${f} سم، والمحيط = 2 × (${g} + ${f}) = ${ans} سم.`,
      ],
      stepsEn: [
        `Deduce dimensions step by step: shaded width = ${g} cm, height = ${f} cm.`,
        `Perimeter = 2 × (${g} + ${f}) = ${ans} cm.`,
      ],
      hintsAr: [
        `استخرج أبعاد المستطيلات الثلاثة بالترتيب.`,
        `أوجد عرض المستطيل المظلّل (${g} سم) وارتفاعه (${f} سم).`,
        `المحيط = 2 × (الطول + العرض).`,
      ],
      hintsEn: [
        `Find the dimensions of all three outer rectangles.`,
        `Subtract to get shaded width (${g}) and height (${f}).`,
        `Perimeter = 2 × (width + height).`,
      ],
    };
  },
  solve(p) {
    const a = Number(p.A1) / Number(p.topW);
    const b = Number(p.totalH) - a;
    const c = Number(p.A2) / b;
    const d = Number(p.totalW) - c;
    const e = Number(p.A3) / d;
    const f = e - b;
    const g = c - Number(p.topW);
    return p.mode === "official" ? String(f * g) : String(2 * (f + g));
  },
});

// Source: Kangaroo KSA 2024 Benjamin Q26
const KSA_L3_T5_02 = makeKangarooTemplate({
  templateId: "KSA-L3-T5-02",
  axis: "SPA",
  points: 5,
  build(rng) {
    const mode = rng.pick(["official", "parallel"] as const);
    if (mode === "official") {
      // Numbers base..base+7 on 8 cube vertices, equal face sum F = 2*(2*base + 7).
      // High anchor: u = base+7, v = base+6 on right face, u and w = base+5 on bottom face.
      // Right face remaining two sum to F - (2*base+13) = 2*base+1 => MUST be {base, base+1}.
      // Bottom face remaining two sum to F - (2*base+12) = 2*base+2 => MUST be {base, base+2}.
      // Shared bottom-right vertex = base => question mark vertex = base + 2!
      const base = rng.pick([1, 2, 3, 4, 5, 6]); // base=1 is official 2024 Q26 (1..8, given 6,7,8 => ?=3)!
      const topNum = base + 7;
      const u = base + 7;
      const v = base + 6;
      const w = base + 5;
      const faceSum = 2 * (2 * base + 7);
      const ans = base + 2;
      const { options, correctOptionId } = buildFiveNumericOptions({
        rng,
        correct: ans,
        pedagogicalDistractors: [base, base + 1, base + 3, base + 4],
        minAllowed: base,
        maxAllowed: base + 4,
      });
      return {
        scenarioId: "official_cube_vertices_2024q26",
        promptAr: `تريد مريم وضع الأعداد الصحيحة من ${base} إلى ${topNum} على رؤوس مكعب (عدد مختلف عند كل رأس من الرؤوس الثمانية)، بحيث يكون مجموع الأعداد الأربعة حول كل وجه متساوياً. وضعت العدد ${u} في الزاوية السفلى الأمامية، والعدد ${v} في الوجه الأيمن (مع ${u})، والعدد ${w} في الوجه السفلي (مع ${u}). ما العدد الذي يجب وضعه في الرأس الرابع المتبقي من الوجه السفلي (غير المشترك مع الوجه الأيمن)؟`,
        promptEn: `Mariam writes the integers ${base} to ${topNum} on the 8 vertices of a cube so that every face has the same 4-vertex sum. The right face contains ${u} and ${v}, and the bottom face contains ${u} and ${w} (sharing an edge with the right face). What number must go on the bottom-face vertex NOT on the right face?`,
        visual: {
          component: "CubeNetView",
          rendererVersion: "1.0.0",
          ariaLabelAr: `مخطط مكعب لوضع الأعداد من ${base} إلى ${topNum} على رؤوسه بمجموع متساو لكل وجه`,
          preserveLtrCoordinates: true,
          data: {
            faces: [
              { c: 1, r: 0, label: String(v), fill: "#FEF3C7" },
              { c: 0, r: 1, label: "?", fill: "#FFE4E6" },
              { c: 1, r: 1, label: String(u), fill: "#DDD6FE" },
              { c: 2, r: 1, label: String(w), fill: "#A7F3D0" },
              { c: 3, r: 1, label: "●", fill: "#EEF2FF" },
              { c: 1, r: 2, label: "●", fill: "#EEF2FF" },
            ],
            captionAr: `الأعداد ${base}..${topNum} — مجموع كل وجه = ${faceSum}`,
            captionEn: `Numbers ${base}..${topNum} — each face sums to ${faceSum}`,
          },
        },
        options,
        correctOptionId,
        parameters: { mode, base, u, v, w },
        summaryAr: `مجموع كل وجه = ${faceSum}؛ الوجه الأيمن يحتاج زوجاً مجموعه ${2 * base + 1} وهو {${base}، ${base + 1}}، والوجه السفلي يحتاج زوجاً مجموعه ${2 * base + 2} وهو {${base}، ${base + 2}}؛ فالعدد المشترك ${base} والمطلوب ${ans}.`,
        summaryEn: `Each face sums to ${faceSum}. Right face needs {${base}, ${base + 1}}, bottom face needs {${base}, ${base + 2}}. Shared vertex = ${base}, so "?" = ${ans}.`,
        stepsAr: [
          `مجموع جميع الأعداد من ${base} إلى ${topNum} يساوي ${2 * faceSum}، ولأن الوجهين المتقابلين يضمان الرؤوس الثمانية كلها، فإن مجموع كل وجه = ${faceSum}.`,
          `في الوجه الأيمن: ${u} + ${v} = ${u + v}، فيتبقى ${faceSum - u - v}، ولا يُكوّنه من الأعداد المتاحة سوى {${base}، ${base + 1}}.`,
          `في الوجه السفلي: ${u} + ${w} = ${u + w}، فيتبقى ${faceSum - u - w}، ولا يُكوّنه سوى {${base}، ${base + 2}}.`,
          `إذن الرأس المشترك بين الوجهين هو ${base}، ويكون الرأس المطلوب = ${ans}.`,
        ],
        stepsEn: [
          `Sum of all 8 numbers = ${2 * faceSum}, so each face sum = ${faceSum}.`,
          `Right face needs ${faceSum - u - v} = ${base} + ${base + 1}.`,
          `Bottom face needs ${faceSum - u - w} = ${base} + ${base + 2}.`,
          `Common vertex is ${base}, so the remaining bottom vertex is ${ans}.`,
        ],
        hintsAr: [
          `اقسم مجموع الأعداد الثمانية على 2 لتجد مجموع كل وجه (${faceSum}).`,
          `احسب كم ينقص الوجه الأيمن (${u} + ${v}) وكم ينقص الوجه السفلي (${u} + ${w}).`,
          `ابحث عن العدد المشترك بين الزوجين الناقصين!`,
        ],
        hintsEn: [
          `Half the total of all 8 numbers is the sum of each face (${faceSum}).`,
          `Find the missing pair sums for the right face and bottom face.`,
          `The shared vertex is the common number between those two pairs.`,
        ],
      };
    }

    // Parallel: Low-anchor dual! Given u = base, v = base+1 (right face) and w = base+2 (bottom face)
    // Right face remaining two sum to 2*base + 13 => MUST be {base+6, base+7}.
    // Bottom face remaining two sum to 2*base + 12 => MUST be {base+5, base+7}.
    // Shared vertex = base+7 => requested vertex = base + 5!
    const base = rng.pick([1, 2, 3, 4, 5, 6]);
    const topNum = base + 7;
    const u = base;
    const v = base + 1;
    const w = base + 2;
    const faceSum = 2 * (2 * base + 7);
    const ans = base + 5;
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [base + 3, base + 4, base + 6, base + 7],
      minAllowed: base + 3,
      maxAllowed: topNum,
    });
    return {
      scenarioId: "parallel_cube_low_anchor",
      promptAr: `تُكتب الأعداد الصحيحة من ${base} إلى ${topNum} على رؤوس مكعب بحيث يتساوى مجموع الأعداد الأربعة على كل وجه. يضم الوجه الأيمن العددين ${u} و${v}، ويضم الوجه السفلي (المجاور للأيمن) العددين ${u} و${w}. ما العدد الذي يجب وضعه في الرأس المتبقي من الوجه السفلي وغير الواقع على الوجه الأيمن؟`,
      promptEn: `The integers ${base} to ${topNum} are placed on a cube's 8 vertices with equal face sums. The right face contains ${u} and ${v}, and the adjacent bottom face contains ${u} and ${w}. What number goes on the remaining bottom vertex not on the right face?`,
      visual: {
        component: "CubeNetView",
        rendererVersion: "1.0.0",
        ariaLabelAr: `توزيع الأعداد من ${base} إلى ${topNum} على رؤوس مكعب`,
        preserveLtrCoordinates: true,
        data: {
          faces: [
            { c: 1, r: 0, label: String(v), fill: "#FEF3C7" },
            { c: 0, r: 1, label: "?", fill: "#FFE4E6" },
            { c: 1, r: 1, label: String(u), fill: "#DDD6FE" },
            { c: 2, r: 1, label: String(w), fill: "#A7F3D0" },
            { c: 3, r: 1, label: "●", fill: "#EEF2FF" },
            { c: 1, r: 2, label: "●", fill: "#EEF2FF" },
          ],
          captionAr: `مجموع كل وجه = ${faceSum}`,
          captionEn: `Each face sum = ${faceSum}`,
        },
      },
      options,
      correctOptionId,
      parameters: { mode, base, u, v, w },
      summaryAr: `مجموع كل وجه = ${faceSum}؛ ينقص الوجه الأيمن {${base + 6}، ${base + 7}} وينقص السفلي {${base + 5}، ${base + 7}}، فالمشترك ${base + 7} والمطلوب ${ans}.`,
      summaryEn: `Right face needs {${base + 6}, ${base + 7}}, bottom face needs {${base + 5}, ${base + 7}} → answer = ${ans}.`,
      stepsAr: [
        `مجموع كل وجه = نصف مجموع الأعداد الثمانية = ${faceSum}.`,
        `الوجه الأيمن يحتاج ${faceSum - u - v}، وهو مجموع {${base + 6}، ${base + 7}} فقط.`,
        `الوجه السفلي يحتاج ${faceSum - u - w}، وهو مجموع {${base + 5}، ${base + 7}} فقط.`,
        `إذن الرأس المشترك ${base + 7}، والرأس المطلوب = ${ans}.`,
      ],
      stepsEn: [
        `Each face sums to ${faceSum}.`,
        `Right missing pair = {${base + 6}, ${base + 7}}; bottom missing pair = {${base + 5}, ${base + 7}}.`,
        `Shared vertex = ${base + 7} → target vertex = ${ans}.`,
      ],
      hintsAr: [
        `أوجد أولاً مجموع كل وجه (${faceSum}).`,
        `احسب المجموع الناقص للوجه الأيمن والوجه السفلي.`,
        `استبعد الرأس المشترك لتجد الرأس المطلوب.`,
      ],
      hintsEn: [
        `Compute the common face sum (${faceSum}).`,
        `Find the unique pair of available numbers summing to each remainder.`,
        `The non-shared number in the bottom pair is the answer.`,
      ],
    };
  },
  solve(p) {
    const base = Number(p.base);
    const faceSum = 2 * (2 * base + 7);
    const remRight = faceSum - Number(p.u) - Number(p.v);
    const remBottom = faceSum - Number(p.u) - Number(p.w);
    const avail: number[] = [];
    for (let x = base; x <= base + 7; x++) {
      if (x !== Number(p.u) && x !== Number(p.v) && x !== Number(p.w)) avail.push(x);
    }
    const rightPairs: [number, number][] = [];
    const botPairs: [number, number][] = [];
    for (let i = 0; i < avail.length; i++) {
      for (let j = i + 1; j < avail.length; j++) {
        if (avail[i] + avail[j] === remRight) rightPairs.push([avail[i], avail[j]]);
        if (avail[i] + avail[j] === remBottom) botPairs.push([avail[i], avail[j]]);
      }
    }
    const rSet = new Set<number>(rightPairs[0]);
    const bPair = botPairs[0];
    return rSet.has(bPair[0]) ? String(bPair[1]) : String(bPair[0]);
  },
});

// Source: Kangaroo KSA 2024 Benjamin Q27
const KSA_L3_T5_03 = makeKangarooTemplate({
  templateId: "KSA-L3-T5-03",
  axis: "NUM",
  points: 5,
  build(rng) {
    const mode = rng.pick(["official", "parallel"] as const);
    if (mode === "official") {
      const cfg = rng.pick([
        { q: 20, r: 12 }, // official 2024 Q27: 13*20 + 12 = 272!
        { q: 15, r: 10 }, // 11*15 + 10 = 175
        { q: 18, r: 9 },  // 10*18 + 9 = 189
        { q: 25, r: 11 }, // 12*25 + 11 = 311
        { q: 16, r: 13 }, // 14*16 + 13 = 237
        { q: 24, r: 14 }, // 15*24 + 14 = 374
      ]);
      const minKids = cfg.r + 1;
      const ans = minKids * cfg.q + cfg.r;
      const { options, correctOptionId } = buildFiveNumericOptions({
        rng,
        correct: ans,
        pedagogicalDistractors: [cfg.r * cfg.q + cfg.r, (minKids + 1) * cfg.q + cfg.r, cfg.q * 2 + cfg.r, ans - cfg.q, ans + cfg.q],
        minAllowed: 40,
        maxAllowed: 500,
      });
      return {
        scenarioId: "official_grandma_candies_2024q27",
        promptAr: `لدى الجدة بعض قطع الحلوى، قرّرت تقسيمها بالتساوي على أحفادها بحيث تضع أكبر عدد ممكن من القطع في كل كيس. وعندما انتهت لاحظت أن كل كيس يحتوي على ${cfg.q} قطعة حلوى، وبقي معها ${cfg.r} قطعة. ما أقل عدد ممكن من قطع الحلوى كان لدى الجدة؟`,
        promptEn: `A grandmother divides her candies equally into bags for her grandchildren, putting the largest possible equal number in each bag. Each bag ends up with ${cfg.q} candies and ${cfg.r} candies are left over. What is the smallest possible number of candies she could have had?`,
        visual: {
          component: "MathCard",
          rendererVersion: "1.0.0",
          ariaLabelAr: `قسمة الحلوى بحيث نصيب كل حفيد ${cfg.q} والباقي ${cfg.r}`,
          preserveLtrCoordinates: true,
          data: {
            badgeAr: "شرط الباقي في القسمة الإقليدية",
            badgeEn: "Division Remainder Bound",
            lines: [`Total = N × ${cfg.q} + ${cfg.r}`, `Remainder ${cfg.r} < N  ⇒  min N = ?`],
          },
        },
        options,
        correctOptionId,
        parameters: { mode, q: cfg.q, r: cfg.r },
        summaryAr: `لأن الباقي ${cfg.r} لا يكفي لإعطاء قطعة إضافية لكل حفيد، فلا بد أن يكون عدد الأحفاد أكبر من ${cfg.r}، أي على الأقل ${minKids}، فيكون أقل مجموع = ${minKids} × ${cfg.q} + ${cfg.r} = ${ans}.`,
        summaryEn: `Since ${cfg.r} candies remain, there must be at least ${minKids} grandchildren → ${minKids} × ${cfg.q} + ${cfg.r} = ${ans}.`,
        stepsAr: [
          `بما أن الجدة وضعت أكبر عدد ممكن في كل كيس وتبقى ${cfg.r} قطعة، فإن عدد الأحفاد > ${cfg.r}.`,
          `أصغر عدد ممكن من الأحفاد هو ${cfg.r} + 1 = ${minKids} حفيداً.`,
          `أقل عدد ممكن من الحلوى = ${minKids} × ${cfg.q} + ${cfg.r} = ${ans} قطعة.`,
        ],
        stepsEn: [
          `The divisor (number of grandchildren) must strictly exceed the remainder ${cfg.r}.`,
          `Smallest possible number of grandchildren = ${minKids}.`,
          `Smallest total = ${minKids} × ${cfg.q} + ${cfg.r} = ${ans}.`,
        ],
        hintsAr: [
          `لو كان عدد الأحفاد ${cfg.r} أو أقل، لكانت الجدة قادرةً على توزيع قطعة إضافية على كل منهم!`,
          `إذن ما أصغر عدد ممكن للأحفاد؟ (${minKids}).`,
          `احسب ${minKids} × ${cfg.q} + ${cfg.r}.`,
        ],
        hintsEn: [
          `If there were ${cfg.r} or fewer grandchildren, she could give each 1 more candy!`,
          `So the minimum number of grandchildren is ${minKids}.`,
          `Compute ${minKids} × ${cfg.q} + ${cfg.r}.`,
        ],
      };
    }

    const cfg = rng.pick([
      { q: 12, r: 8 },  // min students = 9 => 9*12 + 8 = 116 Dinars
      { q: 15, r: 7 },  // min = 8 => 127 Dinars
      { q: 14, r: 9 },  // min = 10 => 149 Dinars
      { q: 20, r: 6 },  // min = 7 => 146 Dinars
      { q: 18, r: 11 }, // min = 12 => 227 Dinars
      { q: 10, r: 13 }, // min = 14 => 153 Dinars
    ]);
    const minStudents = cfg.r + 1;
    const ans = minStudents * cfg.q + cfg.r;
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [cfg.r * cfg.q + cfg.r, (minStudents + 1) * cfg.q + cfg.r, ans - cfg.r, ans + cfg.q, ans - cfg.q],
      minAllowed: 50,
      maxAllowed: 320,
      formatAr: (n) => arCount(n, AR_NOUNS.dinar),
      formatEn: (n) => `${n} Dinars`,
    });
    return {
      scenarioId: "parallel_dinar_remainder",
      promptAr: `وزّع معلّم مبلغاً من الدنانير بالتساوي على طلاب صفّه بحيث يحصل كل طالب على أكبر عدد صحيح ممكن من الدنانير. حصل كل طالب على ${arCount(cfg.q, AR_NOUNS.dinar)} وبقي مع المعلّم ${arCount(cfg.r, AR_NOUNS.dinar)} لا تكفي لتوزيع دينار إضافي على كل طالب. ما أقل مبلغ ممكن كان مع المعلّم؟`,
      promptEn: `A teacher shares a sum of Dinars equally among his students, giving each the largest possible integer number of Dinars. Each gets ${cfg.q} Dinars and ${cfg.r} Dinars remain. What is the smallest possible total amount of Dinars?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `توزيع دنانير بالتساوي بحيث نصيب كل طالب ${cfg.q} والباقي ${cfg.r}`,
        preserveLtrCoordinates: true,
        data: {
          badgeAr: "أصغر مقسوم ممكن",
          badgeEn: "Smallest Possible Dividend",
          lines: [`Each student = ${cfg.q} Dinars`, `Leftover = ${cfg.r} Dinars (< students)`, `Min total = ? Dinars`],
        },
      },
      options,
      correctOptionId,
      parameters: { mode, q: cfg.q, r: cfg.r },
      summaryAr: `عدد الطلاب أكبر من الباقي ${cfg.r}، أي لا يقل عن ${minStudents}، فيكون أقل مبلغ ممكن = ${minStudents} × ${cfg.q} + ${cfg.r} = ${arCount(ans, AR_NOUNS.dinar)}.`,
      summaryEn: `Number of students ≥ ${minStudents}, so minimum total = ${minStudents} × ${cfg.q} + ${cfg.r} = ${ans} Dinars.`,
      stepsAr: [
        `يجب أن يكون عدد الطلاب أكبر من الباقي (${cfg.r})، فأصغر عدد للطلاب هو ${minStudents}.`,
        `أقل مبلغ = ${minStudents} × ${cfg.q} + ${cfg.r} = ${ans} ديناراً.`,
      ],
      stepsEn: [
        `Students > ${cfg.r} → minimum students = ${minStudents}.`,
        `Minimum Dinars = ${minStudents} × ${cfg.q} + ${cfg.r} = ${ans}.`,
      ],
      hintsAr: [
        `الباقي دائماً أصغر من المقسوم عليه (عدد الطلاب).`,
        `أصغر عدد ممكن للطلاب هو ${minStudents}.`,
        `اضرب ${minStudents} في ${cfg.q} وأضف ${cfg.r}.`,
      ],
      hintsEn: [
        `The remainder ${cfg.r} must be strictly less than the number of students.`,
        `Minimum students = ${minStudents}.`,
        `Calculate ${minStudents} × ${cfg.q} + ${cfg.r}.`,
      ],
    };
  },
  solve(p) {
    const q = Number(p.q);
    const r = Number(p.r);
    return String((r + 1) * q + r);
  },
});

// Source: Kangaroo KSA 2024 Benjamin Q28
const KSA_L3_T5_04 = makeKangarooTemplate({
  templateId: "KSA-L3-T5-04",
  axis: "NUM",
  points: 5,
  build(rng) {
    const mode = rng.pick(["official", "parallel"] as const);
    if (mode === "official") {
      const cfg = rng.pick([
        { a: 12, b: 16 }, // official 2024 Q28: gcd=4 => 12+16-4 = 24 pieces!
        { a: 10, b: 15 }, // gcd=5 => 20 pieces
        { a: 12, b: 18 }, // gcd=6 => 24 pieces
        { a: 14, b: 21 }, // gcd=7 => 28 pieces
        { a: 15, b: 20 }, // gcd=5 => 30 pieces
        { a: 16, b: 24 }, // gcd=8 => 32 pieces
      ]);
      const g = gcd(cfg.a, cfg.b);
      const ans = cfg.a + cfg.b - g;
      const { options, correctOptionId } = buildFiveNumericOptions({
        rng,
        correct: ans,
        pedagogicalDistractors: [cfg.a + cfg.b, ans - 1, ans + 1, ans + g - 1, ans - 2],
        minAllowed: 12,
        maxAllowed: 50,
      });
      return {
        scenarioId: "official_rope_cuts_2024q28",
        promptAr: `يخطط حسان لقص حبل إلى ${cfg.a} قطعة متساوية فوضع علامات القصّ على الحبل، ويخطط محمد لقصّ الحبل نفسه إلى ${cfg.b} قطعة متساوية فوضع علاماته أيضاً. بعد ذلك قصّت ميار الحبل عند جميع العلامات التي حدّدها الاثنان. كم عدد القطع التي حصلت عليها ميار؟`,
        promptEn: `Hassan marks a rope to cut it into ${cfg.a} equal pieces, and Muhammad marks the same rope to cut it into ${cfg.b} equal pieces. Mayar then cuts the rope at every marked point. How many pieces does Mayar get?`,
        visual: {
          component: "CoinTrack",
          rendererVersion: "1.0.0",
          ariaLabelAr: `حبل مقسم بعلامات كل 1 على ${cfg.a} وكل 1 على ${cfg.b}`,
          preserveLtrCoordinates: true,
          data: {
            maxNum: 12,
            markers: [
              { pos: 3, label: "●" },
              { pos: 6, label: "●" },
              { pos: 9, label: "●" },
            ],
            ruleLineAr: `علامات كل 1/${cfg.a} مع علامات كل 1/${cfg.b} (القاسم المشترك الأكبر = ${g})`,
            ruleLineEn: `Marks every 1/${cfg.a} and 1/${cfg.b}`,
          },
        },
        options,
        correctOptionId,
        parameters: { mode, a: cfg.a, b: cfg.b },
        summaryAr: `يضع حسان ${cfg.a - 1} علامة ويضع محمد ${cfg.b - 1} علامة وتنطبق ${g - 1} علامة مشتركة؛ فيكون عدد العلامات ${ans - 1} وعدد القطع ${ans}.`,
        summaryEn: `Marks: (${cfg.a - 1}) + (${cfg.b - 1}) - (${g - 1}) = ${ans - 1} cuts → ${ans} pieces.`,
        stepsAr: [
          `عدد علامات حسان = ${cfg.a} − 1 = ${cfg.a - 1}، وعدد علامات محمد = ${cfg.b} − 1 = ${cfg.b - 1}.`,
          `القاسم المشترك الأكبر للعددين ${cfg.a} و${cfg.b} هو ${g}، لذا تنطبق علاماتهما في ${g} − 1 = ${g - 1} مواضع مشتركة.`,
          `عدد العلامات المختلفة = ${cfg.a - 1} + ${cfg.b - 1} − ${g - 1} = ${ans - 1} علامة.`,
          `عدد القطع الناتجة = عدد العلامات + 1 = ${ans} قطعة.`,
        ],
        stepsEn: [
          `Hassan makes ${cfg.a - 1} marks; Muhammad makes ${cfg.b - 1} marks.`,
          `Since gcd(${cfg.a}, ${cfg.b}) = ${g}, they overlap at ${g - 1} interior points.`,
          `Distinct cuts = ${cfg.a - 1} + ${cfg.b - 1} - ${g - 1} = ${ans - 1} → ${ans} pieces.`,
        ],
        hintsAr: [
          `لتقسيم حبل إلى ${cfg.a} قطع نضع ${cfg.a - 1} علامة داخلية.`,
          `احسب عدد العلامات المشتركة بين 1/${cfg.a} و1/${cfg.b} باستخدام القاسم المشترك الأكبر.`,
          `لا تنسَ أن عدد القطع يساوي عدد القصّات المختلفة + 1.`,
        ],
        hintsEn: [
          `Cutting into ${cfg.a} pieces uses ${cfg.a - 1} marks.`,
          `Overlap count is gcd(${cfg.a}, ${cfg.b}) - 1.`,
          `Pieces = distinct cuts + 1.`,
        ],
      };
    }

    const cfg = rng.pick([
      { a: 12, b: 20 }, // gcd=4 => marks = 11+19-3 = 27
      { a: 15, b: 25 }, // gcd=5 => marks = 14+24-4 = 34
      { a: 9, b: 15 },  // gcd=3 => marks = 8+14-2 = 20
      { a: 12, b: 15 }, // gcd=3 => marks = 11+14-2 = 23
      { a: 18, b: 24 }, // gcd=6 => marks = 17+23-5 = 35
      { a: 8, b: 12 },  // gcd=4 => marks = 7+11-3 = 15
    ]);
    const g = gcd(cfg.a, cfg.b);
    const ans = cfg.a + cfg.b - g - 1;
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [ans + 1, cfg.a + cfg.b - 2, ans - 1, ans + g, ans - 2],
      minAllowed: 10,
      maxAllowed: 50,
    });
    return {
      scenarioId: "parallel_track_flags_marks",
      promptAr: `على مضمار مستقيم (دون احتساب نقطتَي البداية والنهاية)، وضع المدرب الأول أعلاماً تقسم المضمار إلى ${cfg.a} أقسام متساوية، ووضع المدرب الثاني أعلاماً تقسمه إلى ${cfg.b} أقسام متساوية. إذا تَطابقت بعض المواضع نضع فيها علماً واحداً فقط، فكم علماً مختلفاً سيُوضع داخل المضمار؟`,
      promptEn: `Along a straight track (excluding start and finish), Coach 1 places flags dividing the track into ${cfg.a} equal parts and Coach 2 places flags dividing it into ${cfg.b} equal parts. Where positions coincide, only one flag is placed. How many distinct interior flags are placed?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `أعلام داخلية على مضمار مقسم إلى ${cfg.a} و${cfg.b} أقسام`,
        preserveLtrCoordinates: true,
        data: {
          badgeAr: "مبدأ التضمين والاستبعاد على المضمار",
          badgeEn: "Inclusion-Exclusion on a Track",
          lines: [`Coach 1: ${cfg.a - 1} flags`, `Coach 2: ${cfg.b - 1} flags`, `Overlap = gcd(${cfg.a}, ${cfg.b}) − 1`],
        },
      },
      options,
      correctOptionId,
      parameters: { mode, a: cfg.a, b: cfg.b },
      summaryAr: `عدد الأعلام الداخلية المختلفة = (${cfg.a - 1}) + (${cfg.b - 1}) − (${g - 1}) = ${ans} علماً.`,
      summaryEn: `Distinct interior flags = (${cfg.a - 1}) + (${cfg.b - 1}) - (${g - 1}) = ${ans}.`,
      stepsAr: [
        `المدرب الأول يضع ${cfg.a - 1} علماً، والثاني يضع ${cfg.b - 1} علماً.`,
        `عدد المواضع المشتركة = ق.م.أ(${cfg.a}، ${cfg.b}) − 1 = ${g - 1}.`,
        `إجمالي الأعلام المختلفة = ${cfg.a - 1} + ${cfg.b - 1} − ${g - 1} = ${ans}.`,
      ],
      stepsEn: [
        `Coach 1 places ${cfg.a - 1} flags; Coach 2 places ${cfg.b - 1} flags.`,
        `Coinciding positions = gcd(${cfg.a}, ${cfg.b}) - 1 = ${g - 1}.`,
        `Total distinct flags = ${ans}.`,
      ],
      hintsAr: [
        `عدد الفواصل الداخلية لتقسيم مسار إلى ن قسماً هو ن − 1.`,
        `اطرح المواضع المشتركة حتى لا تُعدّ مرتين.`,
        `القاسم المشترك الأكبر يحدد عدد المواضع المشتركة.`,
      ],
      hintsEn: [
        `Dividing into n sections uses n - 1 interior flags.`,
        `Subtract overlapping flags (gcd - 1) so they aren't double-counted.`,
        `Compute (${cfg.a - 1}) + (${cfg.b - 1}) - (${g - 1}).`,
      ],
    };
  },
  solve(p) {
    const a = Number(p.a);
    const b = Number(p.b);
    const g = gcd(a, b);
    return p.mode === "official" ? String(a + b - g) : String(a + b - g - 1);
  },
});

// Source: Kangaroo KSA 2024 Benjamin Q30
const KSA_L3_T5_05 = makeKangarooTemplate({
  templateId: "KSA-L3-T5-05",
  axis: "NUM",
  points: 5,
  build(rng) {
    const mode = rng.pick(["official", "parallel"] as const);
    // Append digit d (1..8) to right of 3-digit N: new = 10*N + d, increase K = 9*N + d.
    // Because 1 <= d <= 8, K % 9 = d UNIQUELY, and N = (K - d) / 9 UNIQUELY!
    const cfg = rng.pick([
      { N: 224, d: 8 }, // official 2024 Q30: K = 2024, d = 8!
      { N: 225, d: 1 }, // K = 2026, d = 1
      { N: 347, d: 5 }, // K = 3128, d = 5
      { N: 412, d: 7 }, // K = 3715, d = 7
      { N: 283, d: 4 }, // K = 2551, d = 4
      { N: 516, d: 3 }, // K = 4647, d = 3
      { N: 319, d: 6 }, // K = 2877, d = 6
    ]);
    const K = 9 * cfg.N + cfg.d;

    if (mode === "official") {
      const ans = cfg.d;
      const { options, correctOptionId } = buildFiveNumericOptions({
        rng,
        correct: ans,
        pedagogicalDistractors: [ans - 2, ans - 1, ans + 1, ans + 2, 9 - ans],
        minAllowed: 1,
        maxAllowed: 9,
      });
      return {
        scenarioId: "official_append_digit_2024q30",
        promptAr: `كتبت يارا عدداً من ثلاث منازل على السبورة، ثم قام بندر بإضافة رقم واحد إلى يمين عدد يارا وقال: "انظروا! لقد زاد العدد بمقدار ${K}". ما الرقم الذي أضافه بندر؟`,
        promptEn: `Yara writes a 3-digit number on the whiteboard. Bandar writes a fourth digit to the right of it and says: "Look! The number increased by ${K}." What digit did Bandar write?`,
        visual: {
          component: "EatenCards",
          rendererVersion: "1.0.0",
          ariaLabelAr: `إضافة رقم إلى يمين عدد من ثلاث منازل زادت العدد بمقدار ${K}`,
          preserveLtrCoordinates: true,
          data: {
            cards: ["abc?", "−abc"],
            totalLabel: String(K),
            captionAr: `العدد الجديد − العدد الأصلي = ${K}`,
            captionEn: `abcd − abc = ${K}`,
          },
        },
        options,
        correctOptionId,
        parameters: { mode, K },
        summaryAr: `إضافة رقم (د) يمين العدد (ن) تجعل الزيادة = 10ن + د − ن = 9ن + د = ${K}، فباقي قسمة ${K} على 9 هو الرقم المضاف = ${ans}.`,
        summaryEn: `10N + d - N = 9N + d = ${K}, so d = ${K} mod 9 = ${ans}.`,
        stepsAr: [
          `نفرض العدد الأصلي ن والرقم المضاف د؛ فيصبح العدد الجديد 10ن + د.`,
          `مقدار الزيادة = (10ن + د) − ن = 9ن + د = ${K}.`,
          `بقسمة ${K} على 9 نجد الناتج ${cfg.N} والباقي ${ans}، إذن الرقم الذي أضافه بندر هو ${ans}.`,
        ],
        stepsEn: [
          `Appending digit d turns N into 10N + d, an increase of 9N + d = ${K}.`,
          `Dividing ${K} by 9 gives quotient ${cfg.N} and remainder ${ans}, so d = ${ans}.`,
        ],
        hintsAr: [
          `إضافة رقم د إلى يمين عدد ن يعني ضرب ن في 10 ثم جمع د.`,
          `إذن الزيادة تساوي 9 × ن + د.`,
          `أوجد باقي قسمة ${K} على 9!`,
        ],
        hintsEn: [
          `Writing d to the right of N yields 10N + d.`,
          `The increase is 9N + d = ${K}.`,
          `Find the remainder of ${K} divided by 9.`,
        ],
      };
    }

    // Parallel: Find the SUM OF DIGITS of Yara's original 3-digit number N!
    const digitSumN = String(cfg.N).split("").reduce((s, ch) => s + Number(ch), 0);
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: digitSumN,
      pedagogicalDistractors: [digitSumN - 2, digitSumN - 1, digitSumN + 1, digitSumN + 2, digitSumN + cfg.d],
      minAllowed: 3,
      maxAllowed: 27,
    });
    return {
      scenarioId: "parallel_original_digit_sum",
      promptAr: `كتبت يارا عدداً من ثلاث منازل على السبورة، ثم أضاف بندر رقماً إلى يمينه فزاد العدد بمقدار ${K}. ما مجموع أرقام العدد الأصلي الذي كتبته يارا؟`,
      promptEn: `Yara writes a 3-digit number on the board. Bandar appends a digit to its right, increasing the number by ${K}. What is the sum of the digits of Yara's original 3-digit number?`,
      visual: {
        component: "EatenCards",
        rendererVersion: "1.0.0",
        ariaLabelAr: `معادلة 9 أضعاف العدد الأصلي زائد الرقم المضاف تساوي ${K}`,
        preserveLtrCoordinates: true,
        data: {
          cards: ["9×(???)", "+?"],
          totalLabel: String(K),
          captionAr: "أوجد العدد الأصلي أولاً ثم اجمع أرقامه الثلاثة",
          captionEn: "Find original N first, then sum its 3 digits",
        },
      },
      options,
      correctOptionId,
      parameters: { mode, K },
      summaryAr: `بقسمة ${K} على 9 نحصل على خارج القسمة ${cfg.N} (والباقي ${cfg.d})، ومجموع أرقام ${cfg.N} هو ${digitSumN}.`,
      summaryEn: `${K} ÷ 9 = ${cfg.N} remainder ${cfg.d}, so N = ${cfg.N} and its digit sum is ${digitSumN}.`,
      stepsAr: [
        `الزيادة تساوي 9 × ن + د = ${K} حيث د بين 1 و8.`,
        `بقسمة ${K} على 9 نجد العدد الأصلي ن = ${cfg.N} والرقم المضاف د = ${cfg.d}.`,
        `مجموع أرقام ${cfg.N} = ${String(cfg.N).split("").join(" + ")} = ${digitSumN}.`,
      ],
      stepsEn: [
        `9N + d = ${K} → N = floor(${K} / 9) = ${cfg.N}.`,
        `Digit sum of ${cfg.N} = ${digitSumN}.`,
      ],
      hintsAr: [
        `الزيادة تساوي 9 × العدد الأصلي + الرقم المضاف.`,
        `اقسم ${K} على 9 وخذ خارج القسمة الصحيح لتحصل على العدد الأصلي.`,
        `اجمع أرقام ذلك العدد الثلاثة.`,
      ],
      hintsEn: [
        `Use 9N + d = ${K}.`,
        `Integer-divide ${K} by 9 to recover N.`,
        `Add the three digits of N.`,
      ],
    };
  },
  solve(p) {
    const K = Number(p.K);
    const d = K % 9;
    if (p.mode === "official") return String(d);
    const N = Math.floor(K / 9);
    return String(String(N).split("").reduce((s, ch) => s + Number(ch), 0));
  },
});

// Source: Kangaroo KSA 2023 Benjamin Q24
const KSA_L3_T5_06 = makeKangarooTemplate({
  templateId: "KSA-L3-T5-06",
  axis: "MEA",
  points: 5,
  build(rng) {
    const mode = rng.pick(["official", "parallel"] as const);
    if (mode === "official") {
      // 4 stakes (including both ends) creating 3 intervals d1, d2, d3 => g = gcd(d1,d2,d3), added = L/g - 3
      const cfg = rng.pick([
        { gaps: [24, 30, 66] }, // official 2023 Q24: L=120, g=6 => 120/6 - 3 = 17!
        { gaps: [18, 27, 45] }, // L=90, g=9 => 10 - 3 = 7
        { gaps: [20, 35, 45] }, // L=100, g=5 => 20 - 3 = 17
        { gaps: [16, 24, 56] }, // L=96, g=8 => 12 - 3 = 9
        { gaps: [28, 42, 70] }, // L=140, g=14 => 10 - 3 = 7
        { gaps: [15, 25, 40] }, // L=80, g=5 => 16 - 3 = 13
      ]);
      const L = cfg.gaps.reduce((s, x) => s + x, 0);
      const g = gcdAll(cfg.gaps);
      const ans = L / g - 3;
      const { options, correctOptionId } = buildFiveNumericOptions({
        rng,
        correct: ans,
        pedagogicalDistractors: [ans + 1, ans + 3, ans - 2, ans + 4, L / g],
        minAllowed: 4,
        maxAllowed: 40,
      });
      return {
        scenarioId: "official_stakes_gcd_2023q24",
        promptAr: `وُضعت أربعة أوتاد على مسار مستقيم طوله ${L} متراً (وتدان عند الطرفين ووتدان داخليان) فكانت المسافات المتتالية بين الأوتاد هي ${cfg.gaps[0]} م، و${cfg.gaps[1]} م، و${cfg.gaps[2]} م. ما أقل عدد من الأوتاد يجب إضافتها لكي ينقسم المسار كله إلى أقسام متساوية الطول؟`,
        promptEn: `Four stakes are placed along a ${L} m track (at both ends and two interior points), creating consecutive gaps of ${cfg.gaps[0]} m, ${cfg.gaps[1]} m, and ${cfg.gaps[2]} m. What is the smallest number of additional stakes needed to divide the track into equal-length sections?`,
        visual: {
          component: "CoinTrack",
          rendererVersion: "1.0.0",
          ariaLabelAr: `مسار طوله ${L} متراً عليه أربعة أوتاد بمسافات ${cfg.gaps.join(" و")}`,
          preserveLtrCoordinates: true,
          data: {
            maxNum: 12,
            markers: [
              { pos: 1, label: "1" },
              { pos: 4, label: "2" },
              { pos: 7, label: "3" },
              { pos: 12, label: "4" },
            ],
            ruleLineAr: `المسافات الحالية: ${cfg.gaps.join(" م ، ")} م (المجموع = ${L} م)`,
            ruleLineEn: `Current gaps: ${cfg.gaps.join(" m, ")} m (Total = ${L} m)`,
          },
        },
        options,
        correctOptionId,
        parameters: { mode, gaps: cfg.gaps },
        summaryAr: `أكبر طول مشترك للقسم الواحد هو ق.م.أ(${cfg.gaps.join("، ")}) = ${g} م؛ فيلزم ${L / g + 1} وتداً، وبعد طرح الأوتاد الـ 4 الموجودة نحتاج إضافة ${ans} وتداً.`,
        summaryEn: `gcd(${cfg.gaps.join(", ")}) = ${g} m → total stakes = ${L}/${g} + 1 = ${L / g + 1}, so add ${ans}.`,
        stepsAr: [
          `لتقليل عدد الأوتاد المضافة، نختار أكبر طول ممكن للقسم الواحد، وهو القاسم المشترك الأكبر للأعداد (${cfg.gaps.join("، ")}) ويساوي ${g} م.`,
          `عدد الأقسام المتساوية = ${L} ÷ ${g} = ${L / g} قسماً، فتحتاج إلى ${L / g} + 1 = ${L / g + 1} وتداً إجمالاً.`,
          `بما أنه يوجد 4 أوتاد مسبقاً، فإن أقل عدد يُضاف هو ${L / g + 1} − 4 = ${ans} وتداً.`,
        ],
        stepsEn: [
          `Largest equal section length = gcd(${cfg.gaps.join(", ")}) = ${g} m.`,
          `Total stakes needed = ${L} ÷ ${g} + 1 = ${L / g + 1}.`,
          `Additional stakes = ${L / g + 1} - 4 = ${ans}.`,
        ],
        hintsAr: [
          `يجب أن يقسم طول القسم الواحد كل المسافات الثلاث (${cfg.gaps.join("، ")}) دون باقٍ.`,
          `أوجد القاسم المشترك الأكبر لها (${g}).`,
          `تذكّر أن عدد الأوتاد الكلي = (الطول الكلي ÷ ${g}) + 1، ثم اطرح 4!`,
        ],
        hintsEn: [
          `The equal section length must divide ${cfg.gaps.join(", ")}.`,
          `Find their greatest common divisor (${g}).`,
          `Total stakes = (${L} / ${g}) + 1, then subtract the 4 existing stakes.`,
        ],
      };
    }

    // Parallel: 5 trees (4 gaps) along a garden path
    const cfg = rng.pick([
      { gaps: [12, 18, 24, 30] }, // L=84, g=6 => 14 - 4 = 10
      { gaps: [15, 20, 25, 35] }, // L=95, g=5 => 19 - 4 = 15
      { gaps: [16, 24, 32, 40] }, // L=112, g=8 => 14 - 4 = 10
      { gaps: [14, 21, 28, 35] }, // L=98, g=7 => 14 - 4 = 10
      { gaps: [12, 16, 28, 36] }, // L=92, g=4 => 23 - 4 = 19
      { gaps: [18, 27, 36, 45] }, // L=126, g=9 => 14 - 4 = 10
    ]);
    const L = cfg.gaps.reduce((s, x) => s + x, 0);
    const g = gcdAll(cfg.gaps);
    const ans = L / g - 4;
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [ans + 1, ans + 4, ans - 1, ans - 2, L / g],
      minAllowed: 5,
      maxAllowed: 30,
    });
    return {
      scenarioId: "parallel_five_trees_gcd",
      promptAr: `تقف خمس أشجار على صفٍّ مستقيم بمسافات متتالية قدرها ${cfg.gaps.join(" م، ")} م. يريد البستاني غرس أقل عدد ممكن من الأشجار الإضافية بينها حتى تصبح المسافة بين كل شجرتين متتاليتين متساوية تماماً. كم شجرة إضافية يحتاج لغرسها؟`,
      promptEn: `Five trees stand in a straight line with consecutive gaps of ${cfg.gaps.join(" m, ")} m. A gardener wants to plant the fewest additional trees so that all consecutive gaps become equal. How many new trees must he plant?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `خمس أشجار بمسافات ${cfg.gaps.join(" و")} متراً`,
        preserveLtrCoordinates: true,
        data: {
          badgeAr: "غرس أشجار على مسافات متساوية",
          badgeEn: "Equal-Spacing Tree Planting",
          lines: [`5 Existing Trees → 4 Gaps: ${cfg.gaps.join(", ")} m`, `Total length = ${L} m`, `Min new trees = ?`],
        },
      },
      options,
      correctOptionId,
      parameters: { mode, gaps: cfg.gaps },
      summaryAr: `ق.م.أ(${cfg.gaps.join("، ")}) = ${g} م، فنحتاج ${L / g + 1} شجرة إجمالاً، وبوجود 5 أشجار نغرس ${ans} شجرة إضافية.`,
      summaryEn: `gcd = ${g} m → total trees = ${L}/${g} + 1 = ${L / g + 1}, minus 5 existing = ${ans}.`,
      stepsAr: [
        `أكبر مسافة متساوية ممكنة = ق.م.أ(${cfg.gaps.join("، ")}) = ${g} م.`,
        `إجمالي الأشجار = (${L} ÷ ${g}) + 1 = ${L / g + 1} شجرة.`,
        `الأشجار المضافة = ${L / g + 1} − 5 = ${ans}.`,
      ],
      stepsEn: [
        `Max equal gap = gcd = ${g} m.`,
        `Total trees = ${L} ÷ ${g} + 1 = ${L / g + 1}; new trees = ${ans}.`,
      ],
      hintsAr: [
        `ابحث عن القاسم المشترك الأكبر للمسافات الأربع.`,
        `احسب العدد الكلي للأشجار: (المسافة الكلية ÷ القاسم) + 1.`,
        `اطرح الأشجار الخمس الموجودة مسبقاً.`,
      ],
      hintsEn: [
        `Find the GCD of the 4 gaps.`,
        `Compute (total length ÷ GCD) + 1.`,
        `Subtract the 5 existing trees.`,
      ],
    };
  },
  solve(p) {
    const gaps = p.gaps as number[];
    const L = gaps.reduce((s, x) => s + x, 0);
    const g = gcdAll(gaps);
    return String(L / g - gaps.length);
  },
});

// Source: Kangaroo KSA 2023 Benjamin Q26
const KSA_L3_T5_07 = makeKangarooTemplate({
  templateId: "KSA-L3-T5-07",
  axis: "COM",
  points: 5,
  build(rng) {
    const mode = rng.pick(["official", "parallel"] as const);
    if (mode === "official") {
      const cfg = rng.pick([
        { fronts: [1, 2, 3], diff: 3 },       // official 2023 Q26: (1/4, 2/5, 3/6) => 4 distinct sums!
        { fronts: [1, 2, 3, 4], diff: 4 },    // 5 distinct sums
        { fronts: [2, 3, 4, 5, 6], diff: 5 }, // 6 distinct sums
        { fronts: [1, 3, 5], diff: 2 },       // 4 distinct sums
        { fronts: [2, 4, 6, 8], diff: 3 },    // 5 distinct sums
        { fronts: [1, 2, 3, 4, 5, 6], diff: 4 }, // 7 distinct sums
      ]);
      const backs = cfg.fronts.map((f) => f + cfg.diff);
      const ans = cfg.fronts.length + 1;
      const { options, correctOptionId } = buildFiveNumericOptions({
        rng,
        correct: ans,
        pedagogicalDistractors: [cfg.fronts.length, Math.pow(2, cfg.fronts.length), ans + 1, ans + 2, ans - 1],
        minAllowed: 2,
        maxAllowed: 20,
      });
      return {
        scenarioId: "official_double_sided_cards_2023q26",
        promptAr: `مع باسم ${cfg.fronts.length} بطاقات مرقّمة على الوجهين: الأعداد على الوجوه الأمامية هي (${cfg.fronts.join("، ")})، وعلى كل وجه خلفي عدد يزيد بمقدار ${cfg.diff} على الوجه الأمامي أي (${backs.join("، ")}) على التوالي. يضع باسم البطاقات عشوائياً على الطاولة ثم يجمع الأعداد الظاهرة. كم ناتج جمع مختلفاً يمكنه الحصول عليه؟`,
        promptEn: `Bassem has ${cfg.fronts.length} double-sided cards with fronts (${cfg.fronts.join(", ")}) and backs (${backs.join(", ")}) respectively. He places all cards randomly on a table and sums the visible numbers. How many different sums can he get?`,
        visual: {
          component: "FlipCardSheet",
          rendererVersion: "1.0.0",
          ariaLabelAr: `بطاقات ذات وجهين أمامي وخلفي بفرق ثابت ${cfg.diff}`,
          preserveLtrCoordinates: true,
          data: {
            front: [String(cfg.fronts[0]), String(cfg.fronts[1]), String(cfg.fronts[2]), String(cfg.fronts[3] ?? "…")],
            back: [String(backs[0]), String(backs[1]), String(backs[2]), String(backs[3] ?? "…")],
            rowCards: cfg.fronts.slice(0, 4).map((f) => ({ text: String(f), dark: false })),
            captionAr: `كل قلب لبطاقة يزيد المجموع بمقدار ${cfg.diff}`,
            captionEn: `Flipping any card increases the sum by ${cfg.diff}`,
          },
        },
        options,
        correctOptionId,
        parameters: { mode, diffs: cfg.fronts.map(() => cfg.diff) },
        summaryAr: `أصغر مجموع هو مجموع الوجوه الأمامية، وقلب أي بطاقة يزيد المجموع دائماً بمقدار ${cfg.diff}؛ إذن يمكن قلب 0 أو 1 أو ... أو ${cfg.fronts.length} بطاقات، مما يعطي ${ans} نواتج مختلفة.`,
        summaryEn: `Flipping k cards (for k = 0..${cfg.fronts.length}) adds k × ${cfg.diff}, yielding strictly ${ans} distinct sums.`,
        stepsAr: [
          `الفرق بين الوجه الخلفي والأمامي لكل بطاقة متساوٍ ويساوي ${cfg.diff}.`,
          `إذن يعتمد المجموع فقط على عدد البطاقات المقلوبة (من 0 إلى ${cfg.fronts.length}).`,
          `عدد النواتج المختلفة = ${cfg.fronts.length} + 1 = ${ans}.`,
        ],
        stepsEn: [
          `Every card adds the exact same amount (+${cfg.diff}) when flipped.`,
          `We can flip 0, 1, ..., or ${cfg.fronts.length} cards → ${ans} different sums.`,
        ],
        hintsAr: [
          `احسب الفرق بين الخلف والأمام في كل بطاقة.`,
          `هل يهم أيّ بطاقة قلبتها، أم فقط كم بطاقة قلبت؟`,
          `كم اختياراً لعدد البطاقات المقلوبة من 0 حتى ${cfg.fronts.length}؟`,
        ],
        hintsEn: [
          `Compare back minus front on each card.`,
          `Since all differences equal ${cfg.diff}, only the count of flipped cards matters.`,
          `Count integers from 0 to ${cfg.fronts.length} inclusive.`,
        ],
      };
    }

    // Parallel: 3 cards with DISTINCT or mixed differences => exact distinct subset sums!
    const cfg = rng.pick([
      { fronts: [1, 2, 3], diffs: [1, 2, 4] }, // 0,1,2,3,4,5,6,7 => 8 sums!
      { fronts: [1, 2, 3], diffs: [1, 2, 3] }, // 0,1,2,3,4,5,6 => 7 sums!
      { fronts: [2, 3, 4], diffs: [2, 2, 5] }, // 0,2,4,5,7,9 => 6 sums!
      { fronts: [1, 3, 5], diffs: [1, 1, 2] }, // 0,1,2,3,4 => 5 sums!
      { fronts: [2, 4, 6], diffs: [1, 3, 5] }, // 0,1,3,4,5,6,8,9 => 8 sums!
      { fronts: [1, 2, 5], diffs: [2, 3, 5] }, // 0,2,3,5,7,8,10 => 7 sums!
    ]);
    const backs = cfg.fronts.map((f, i) => f + cfg.diffs[i]);
    const ans = countDistinctSubsetSums(cfg.diffs);
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [4, 5, 6, 7, 8, 9],
      minAllowed: 3,
      maxAllowed: 10,
    });
    return {
      scenarioId: "parallel_varied_flip_sums",
      promptAr: `مع باسم 3 بطاقات مرقّمة على الوجهين: الأولى عليها (${cfg.fronts[0]} و${backs[0]})، والثانية عليها (${cfg.fronts[1]} و${backs[1]})، والثالثة عليها (${cfg.fronts[2]} و${backs[2]}). يضع البطاقات الثلاث على الطاولة ويجمع الأعداد الظاهرة. كم مجموعاً مختلفاً يمكن الحصول عليه؟`,
      promptEn: `Bassem has 3 two-sided cards: (${cfg.fronts[0]}/${backs[0]}), (${cfg.fronts[1]}/${backs[1]}), and (${cfg.fronts[2]}/${backs[2]}). He places all three on a table and adds the visible numbers. How many different sums can he get?`,
      visual: {
        component: "FunctionTable",
        rendererVersion: "1.0.0",
        ariaLabelAr: "جدول الأعداد على الوجهين الأمامي والخلفي لثلاث بطاقات",
        preserveLtrCoordinates: true,
        data: {
          headers: ["البطاقة", "الأمام", "الخلف", "الفرق"],
          rows: [
            ["1", String(cfg.fronts[0]), String(backs[0]), `+${cfg.diffs[0]}`],
            ["2", String(cfg.fronts[1]), String(backs[1]), `+${cfg.diffs[1]}`],
            ["3", String(cfg.fronts[2]), String(backs[2]), `+${cfg.diffs[2]}`],
          ],
          captionAr: "كم ناتج جمع مختلفاً من قلب أي عدد من البطاقات؟",
          captionEn: "How many distinct sums from all 8 flip combinations?",
        },
      },
      options,
      correctOptionId,
      parameters: { mode, diffs: cfg.diffs },
      summaryAr: `بتجربة حالات القلب الـ 8 (إضافة أي مجموعة جزئية من الفروق ${cfg.diffs.join("، ")}) وحذف التكرار نحصل على ${ans} نواتج مختلفة.`,
      summaryEn: `Evaluating all 8 flip combinations using differences (${cfg.diffs.join(", ")}) yields ${ans} distinct sums.`,
      stepsAr: [
        `توجد 2³ = 8 طرق لوضع البطاقات الثلاث.`,
        `الفروق عند قلب كل بطاقة هي: +${cfg.diffs[0]}، +${cfg.diffs[1]}، +${cfg.diffs[2]}.`,
        `بجمع كل التوليفات وحذف المجاميع المتساوية نجد ${ans} مجاميع مختلفة.`,
      ],
      stepsEn: [
        `There are 2³ = 8 ways to orient the 3 cards.`,
        `Flip increments are ${cfg.diffs.join(", ")}.`,
        `Counting distinct subset sums gives ${ans}.`,
      ],
      hintsAr: [
        `أصغر مجموع هو ${cfg.fronts[0] + cfg.fronts[1] + cfg.fronts[2]} (بدون قلب أي بطاقة).`,
        `احسب الزيادة التي تنتج عن قلب كل بطاقة أو بطاقتين أو الثلاث معاً.`,
        `انتبه لعدم عدّ أي مجموع متكرر مرتين!`,
      ],
      hintsEn: [
        `Start from the minimum sum (all front sides up).`,
        `List the 8 possible subset sums of (${cfg.diffs.join(", ")}).`,
        `Count how many unique totals appear.`,
      ],
    };
  },
  solve(p) {
    return String(countDistinctSubsetSums(p.diffs as number[]));
  },
});

// Source: Kangaroo KSA 2023 Benjamin Q27
const KSA_L3_T5_08 = makeKangarooTemplate({
  templateId: "KSA-L3-T5-08",
  axis: "NUM",
  points: 5,
  build(rng) {
    const mode = rng.pick(["official", "parallel"] as const);
    if (mode === "official") {
      // Barter values in terms of caps (1 unit):
      // Official 2023 Q27: 2 shirts = 3 caps (shirt=1.5), 3 skirts = 8 shirts (skirt=4), 2 shoes = 5 skirts (shoe=10)
      const cfg = rng.pick([
        {
          descAr: "يباع الحذاءان بسعر 5 تنانير، و3 تنانير بسعر 8 قمصان، وقميصان بسعر 3 قبعات",
          descEn: "2 shoes = 5 skirts, 3 skirts = 8 shirts, 2 shirts = 3 caps",
          vals: { shoe: 10, skirt: 4, shirt: 1.5, cap: 1 },
          bestIdx: 2,
          choices: [
            { ar: "حذاء و5 تنانير", en: "1 shoe & 5 skirts", score: 30 },
            { ar: "حذاء و3 تنانير وقبعة", en: "1 shoe, 3 skirts & 1 cap", score: 23 },
            { ar: "8 تنانير و6 قمصان", en: "8 skirts & 6 shirts", score: 41 },
            { ar: "37 قبعة", en: "37 caps", score: 37 },
            { ar: "3 تنانير و3 قبعات", en: "3 skirts & 3 caps", score: 15 },
          ],
        },
        {
          descAr: "يباع الحذاءان بسعر 6 تنانير، وتنورتان بسعر 6 قمصان، وقميصان بسعر 4 قبعات",
          descEn: "2 shoes = 6 skirts, 2 skirts = 6 shirts, 2 shirts = 4 caps",
          vals: { shoe: 18, skirt: 6, shirt: 2, cap: 1 },
          bestIdx: 0,
          choices: [
            { ar: "حذاءان و3 تنانير", en: "2 shoes & 3 skirts", score: 54 },
            { ar: "حذاء و4 تنانير و3 قمصان", en: "1 shoe, 4 skirts & 3 shirts", score: 48 },
            { ar: "7 تنانير و4 قمصان", en: "7 skirts & 4 shirts", score: 50 },
            { ar: "49 قبعة", en: "49 caps", score: 49 },
            { ar: "حذاء و5 تنانير", en: "1 shoe & 5 skirts", score: 48 },
          ],
        },
        {
          descAr: "يباع الحذاء بسعر 3 تنانير، وتنورتان بسعر 5 قمصان، وقميص بسعر قبعتين",
          descEn: "1 shoe = 3 skirts, 2 skirts = 5 shirts, 1 shirt = 2 caps",
          vals: { shoe: 15, skirt: 5, shirt: 2, cap: 1 },
          bestIdx: 3,
          choices: [
            { ar: "حذاءان و3 قمصان", en: "2 shoes & 3 shirts", score: 36 },
            { ar: "6 تنانير و4 قمصان", en: "6 skirts & 4 shirts", score: 38 },
            { ar: "حذاء و4 تنانير وقبعتان", en: "1 shoe, 4 skirts & 2 caps", score: 37 },
            { ar: "حذاءان وتنورتان", en: "2 shoes & 2 skirts", score: 40 },
            { ar: "35 قبعة", en: "35 caps", score: 35 },
          ],
        },
        {
          descAr: "يباع الحذاءان بسعر 4 تنانير، وتنورتان بسعر 6 قمصان، وقميص بسعر 3 قبعات",
          descEn: "2 shoes = 4 skirts, 2 skirts = 6 shirts, 1 shirt = 3 caps",
          vals: { shoe: 18, skirt: 9, shirt: 3, cap: 1 },
          bestIdx: 1,
          choices: [
            { ar: "حذاء و3 تنانير", en: "1 shoe & 3 skirts", score: 45 },
            { ar: "حذاءان و5 قمصان", en: "2 shoes & 5 shirts", score: 51 },
            { ar: "4 تنانير و4 قمصان", en: "4 skirts & 4 shirts", score: 48 },
            { ar: "47 قبعة", en: "47 caps", score: 47 },
            { ar: "حذاء و2 تنورتان و3 قمصان", en: "1 shoe, 2 skirts & 3 shirts", score: 45 },
          ],
        },
        {
          descAr: "يباع الحذاء بسعر 4 تنانير، و3 تنانير بسعر 6 قمصان، وقميصان بسعر 5 قبعات",
          descEn: "1 shoe = 4 skirts, 3 skirts = 6 shirts, 2 shirts = 5 caps",
          vals: { shoe: 20, skirt: 5, shirt: 2.5, cap: 1 },
          bestIdx: 4,
          choices: [
            { ar: "حذاء و3 تنانير", en: "1 shoe & 3 skirts", score: 35 },
            { ar: "6 تنانير و4 قمصان", en: "6 skirts & 4 shirts", score: 40 },
            { ar: "حذاء و6 قمصان", en: "1 shoe & 6 shirts", score: 35 },
            { ar: "41 قبعة", en: "41 caps", score: 41 },
            { ar: "حذاءان وتنورة واحدة", en: "2 shoes & 1 skirt", score: 45 },
          ],
        },
      ]);
      const bestChoice = cfg.choices[cfg.bestIdx];
      const { options, correctOptionId } = buildFiveChoiceOptions({
        rng,
        correct: {
          canonicalValue: String(bestChoice.score),
          labelAr: bestChoice.ar,
          labelEn: bestChoice.en,
        },
        distractors: cfg.choices
          .filter((_, i) => i !== cfg.bestIdx)
          .map((c, idx) => ({
            canonicalValue: `${c.score}_${idx}`,
            labelAr: c.ar,
            labelEn: c.en,
          })),
      });
      return {
        scenarioId: "official_barter_shop_2023q27",
        promptAr: `في متجر للملابس: ${cfg.descAr}. أيّ المجموعات التالية هي الأعلى سعراً؟`,
        promptEn: `In a shop: ${cfg.descEn}. Which of the following collections is the most valuable?`,
        visual: {
          component: "BalancePairs",
          rendererVersion: "1.0.0",
          ariaLabelAr: "مقارنة أسعار الملابس بتحويلها جميعاً إلى وحدة القبعات",
          preserveLtrCoordinates: true,
          data: {
            scales: [
              { items: ["rect"], weightLabel: "Shoe" },
              { items: ["tri"], weightLabel: "Skirt" },
              { items: ["circ"], weightLabel: "Shirt" },
            ],
            captionAr: "حوّل كل قطعة إلى ما يعادلها من القبعات ثم قارن",
            captionEn: "Convert every item into equivalent caps to compare",
          },
        },
        options,
        correctOptionId,
        parameters: { mode, scores: options.map((o) => Number(o.canonicalValue.split("_")[0])), canons: options.map((o) => o.canonicalValue) },
        summaryAr: `بتحويل جميع القطع إلى ما يعادلها من القبعات نجد أن المجموعة الأعلى سعراً هي (${bestChoice.ar}) بقيمة تعادل ${bestChoice.score} قبعة.`,
        summaryEn: `Converting everything into caps, (${bestChoice.en}) is highest at ${bestChoice.score} caps.`,
        stepsAr: [
          `نعبّر عن سعر القميص ثم التنورة ثم الحذاء بدلالة سعر القبعة الواحدة.`,
          `سعر الحذاء = ${cfg.vals.shoe}، التنورة = ${cfg.vals.skirt}، القميص = ${cfg.vals.shirt} قبعات.`,
          `بالتعويض في الخيارات الخمسة نجد أن أعلى مجموع هو ${bestChoice.score} قبعة للخيار (${bestChoice.ar}).`,
        ],
        stepsEn: [
          `Express each item in caps: shoe = ${cfg.vals.shoe}, skirt = ${cfg.vals.skirt}, shirt = ${cfg.vals.shirt}.`,
          `Evaluating all 5 choices gives max ${bestChoice.score} caps for (${bestChoice.en}).`,
        ],
        hintsAr: [
          `اختر القبعة كوحدة قياس واحدة (سعر القبعة = 1).`,
          `احسب كم قبعة تساوي كلّ من القميص والتنورة والحذاء بالترتيب.`,
          `احسب قيمة كل خيار بالقبعات واختر الأكبر.`,
        ],
        hintsEn: [
          `Set 1 cap = 1 unit.`,
          `Find the value of 1 shirt, 1 skirt, and 1 shoe in caps.`,
          `Evaluate each option and pick the largest.`,
        ],
      };
    }

    // Parallel: Exact price in Dinars from 3 linked ratios!
    const cfg = rng.pick([
      { capPrice: 4, sPerC: 2, kPerS: 3, hPerK: 2, nH: 1, nK: 2, nS: 1 }, // shirt=8, skirt=24, shoe=48 => 48+48+8 = 104 Dinars
      { capPrice: 3, sPerC: 2, kPerS: 2, hPerK: 3, nH: 1, nK: 3, nS: 2 }, // shirt=6, skirt=12, shoe=36 => 36+36+12 = 84 Dinars
      { capPrice: 5, sPerC: 2, kPerS: 2, hPerK: 2, nH: 2, nK: 1, nS: 3 }, // shirt=10, skirt=20, shoe=40 => 80+20+30 = 130 Dinars
      { capPrice: 2, sPerC: 3, kPerS: 2, hPerK: 3, nH: 1, nK: 2, nS: 2 }, // shirt=6, skirt=12, shoe=36 => 36+24+12 = 72 Dinars
      { capPrice: 6, sPerC: 2, kPerS: 2, hPerK: 2, nH: 1, nK: 2, nS: 1 }, // shirt=12, skirt=24, shoe=48 => 48+48+12 = 108 Dinars
      { capPrice: 4, sPerC: 3, kPerS: 2, hPerK: 2, nH: 1, nK: 1, nS: 2 }, // shirt=12, skirt=24, shoe=48 => 48+24+24 = 96 Dinars
    ]);
    const shirt = cfg.capPrice * cfg.sPerC;
    const skirt = shirt * cfg.kPerS;
    const shoe = skirt * cfg.hPerK;
    const ans = cfg.nH * shoe + cfg.nK * skirt + cfg.nS * shirt;
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [ans - shirt, ans + shirt, ans - skirt, ans + skirt, ans + cfg.capPrice],
      minAllowed: 30,
      maxAllowed: 200,
      formatAr: (n) => arCount(n, AR_NOUNS.dinar),
      formatEn: (n) => `${n} Dinars`,
    });
    return {
      scenarioId: "parallel_barter_dinars",
      promptAr: `في متجر ملابس: سعر القبعة ${arCount(cfg.capPrice, AR_NOUNS.dinar)}، وسعر القميص يساوي سعر ${cfg.sPerC} قبعات، وسعر التنورة يساوي سعر ${cfg.kPerS} قمصان، وسعر الحذاء يساوي سعر ${cfg.hPerK} تنانير. كم ديناراً ثمن ${cfg.nH} حذاء و${cfg.nK} تنورة و${cfg.nS} قميص معاً؟`,
      promptEn: `In a shop, 1 cap costs ${cfg.capPrice} Dinars, 1 shirt = ${cfg.sPerC} caps, 1 skirt = ${cfg.kPerS} shirts, and 1 shoe = ${cfg.hPerK} skirts. What is the total cost in Dinars of ${cfg.nH} shoe(s), ${cfg.nK} skirt(s), and ${cfg.nS} shirt(s)?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: "سلسلة أسعار مترابطة بالدينار",
        preserveLtrCoordinates: true,
        data: {
          badgeAr: "سلسلة النسب السعرية بالدينار",
          badgeEn: "Chained Price Ratios",
          lines: [
            `1 Cap = ${cfg.capPrice} Dinars`,
            `1 Shirt = ${cfg.sPerC} Caps | 1 Skirt = ${cfg.kPerS} Shirts | 1 Shoe = ${cfg.hPerK} Skirts`,
            `Find: ${cfg.nH} Shoe + ${cfg.nK} Skirt + ${cfg.nS} Shirt`,
          ],
        },
      },
      options,
      correctOptionId,
      parameters: { mode, ...cfg },
      summaryAr: `القميص = ${shirt} ديناراً، والتنورة = ${skirt} ديناراً، والحذاء = ${shoe} ديناراً؛ فيكون المجموع = ${arCount(ans, AR_NOUNS.dinar)}.`,
      summaryEn: `Shirt = ${shirt}, skirt = ${skirt}, shoe = ${shoe} → total = ${ans} Dinars.`,
      stepsAr: [
        `القميص = ${cfg.sPerC} × ${cfg.capPrice} = ${shirt} ديناراً.`,
        `التنورة = ${cfg.kPerS} × ${shirt} = ${skirt} ديناراً، والحذاء = ${cfg.hPerK} × ${skirt} = ${shoe} ديناراً.`,
        `المجموع = ${cfg.nH}×${shoe} + ${cfg.nK}×${skirt} + ${cfg.nS}×${shirt} = ${ans} ديناراً.`,
      ],
      stepsEn: [
        `Shirt = ${shirt}, skirt = ${skirt}, shoe = ${shoe} Dinars.`,
        `Total = ${cfg.nH}×${shoe} + ${cfg.nK}×${skirt} + ${cfg.nS}×${shirt} = ${ans} Dinars.`,
      ],
      hintsAr: [
        `احسب سعر القميص أولاً ثم التنورة ثم الحذاء.`,
        `اضرب سعر كل صنف في عدده المطلوب.`,
        `اجمع القيم الثلاث معاً.`,
      ],
      hintsEn: [
        `Find shirt, then skirt, then shoe prices in Dinars.`,
        `Multiply each price by its quantity.`,
        `Add all three amounts.`,
      ],
    };
  },
  solve(p) {
    if (p.mode === "official") {
      const scores = p.scores as number[];
      const canons = p.canons as string[];
      let bestI = 0;
      for (let i = 1; i < scores.length; i++) {
        if (scores[i] > scores[bestI]) bestI = i;
      }
      return canons[bestI];
    }
    const shirt = Number(p.capPrice) * Number(p.sPerC);
    const skirt = shirt * Number(p.kPerS);
    const shoe = skirt * Number(p.hPerK);
    return String(Number(p.nH) * shoe + Number(p.nK) * skirt + Number(p.nS) * shirt);
  },
});

// Source: Kangaroo KSA 2023 Benjamin Q28
const KSA_L3_T5_09 = makeKangarooTemplate({
  templateId: "KSA-L3-T5-09",
  axis: "LOG",
  points: 5,
  build(rng) {
    const mode = rng.pick(["official", "parallel"] as const);
    if (mode === "official") {
      // Misere Nim: take 1..maxTake, LAST TAKES LOSES => losing positions are 1 + k*(maxTake+1).
      // Ask: how many stones must Sami LEAVE to guarantee winning?
      const cfg = rng.pick([
        { maxTake: 5, pile: 10 }, // official 2023 Q28: leave 7!
        { maxTake: 4, pile: 9 },  // losing 1, 6 => leave 6!
        { maxTake: 3, pile: 8 },  // losing 1, 5 => leave 5!
        { maxTake: 5, pile: 11 }, // losing 1, 7 => leave 7!
        { maxTake: 4, pile: 14 }, // losing 1, 6, 11 => leave 11!
        { maxTake: 6, pile: 12 }, // losing 1, 8 => leave 8!
      ]);
      const step = cfg.maxTake + 1;
      const ans = 1 + Math.floor((cfg.pile - 2) / step) * step;
      const { options, correctOptionId } = buildFiveNumericOptions({
        rng,
        correct: ans,
        pedagogicalDistractors: [ans - 2, ans - 1, ans + 1, ans + 2],
        minAllowed: 1,
        maxAllowed: cfg.pile - 1,
      });
      return {
        scenarioId: "official_misere_nim_2023q28",
        promptAr: `يلعب سامي ورائد لعبة يتناوبان فيها أخذ من 1 إلى ${cfg.maxTake} أحجار من كومة أحجار، ومن يسحب الحجر الأخير في دوره يخسر. تبقّى في الكومة الآن ${cfg.pile} أحجار وحان دور سامي. كم حجراً يجب أن يتركه سامي لرائد حتى يضمن فوزه بالتأكيد؟`,
        promptEn: `Sami and Raid take turns removing 1 to ${cfg.maxTake} stones from a pile. Whoever takes the LAST stone loses. Currently ${cfg.pile} stones remain and it is Sami's turn. How many stones should Sami LEAVE for Raid to guarantee a win?`,
        visual: {
          component: "NumberTiles",
          rendererVersion: "1.0.0",
          ariaLabelAr: `كومة من ${cfg.pile} أحجار في لعبة سحب 1 إلى ${cfg.maxTake} ومن يأخذ الأخير يخسر`,
          preserveLtrCoordinates: true,
          data: {
            tiles: [
              { text: `الكومة: ${cfg.pile}`, tone: "purple" },
              { text: `السحب: 1..${cfg.maxTake}`, tone: "amber" },
              { text: "الأخير يخسر", tone: "rose" },
            ],
            captionAr: "كم حجراً يترك سامي لرائد ليضمن الفوز؟",
            captionEn: "How many stones must Sami leave to guarantee a win?",
          },
        },
        options,
        correctOptionId,
        parameters: { mode, maxTake: cfg.maxTake, pile: cfg.pile },
        summaryAr: `المواضع الخاسرة هي 1، ${1 + step}، ${1 + 2 * step}...؛ فبترك ${ans} أحجار لرائد، مهما سحب رائد (س) يسحب سامي (${step} − س) حتى يترك له حجراً واحداً أخيراً.`,
        summaryEn: `Losing positions are 1 mod ${step}. Leaving ${ans} lets Sami pair every move to ${step} until 1 stone remains.`,
        stepsAr: [
          `من يُترك له حجر واحد (1) يخسر حتماً.`,
          `الموضع الخاسر السابق هو 1 + (${cfg.maxTake} + 1) = ${1 + step}، ثم ${1 + 2 * step}...`,
          `أقرب موضع خاسر أقل من ${cfg.pile} هو ${ans}، فيسحب سامي ${cfg.pile - ans} أحجار ويترك ${ans} لرائد.`,
        ],
        stepsEn: [
          `1 stone is a losing position; so is every 1 + k×${step}.`,
          `The losing position reachable from ${cfg.pile} is ${ans} (Sami takes ${cfg.pile - ans}).`,
        ],
        hintsAr: [
          `إذا تركت لخصمك حجراً واحداً فستفوز فوراً!`,
          `ما العدد الذي إذا تركته لخصمك، ستتمكن بعد سحبه من ترك حجر واحد له؟ (1 + ${cfg.maxTake} + 1 = ${1 + step}).`,
          `اختر أكبر عدد من النمط (1، ${1 + step}، ${1 + 2 * step}...) أقل من ${cfg.pile}.`,
        ],
        hintsEn: [
          `Leaving 1 stone wins immediately.`,
          `Leaving 1 + ${step} = ${1 + step} forces your opponent into a trap.`,
          `Find the largest (1 + k×${step}) below ${cfg.pile}.`,
        ],
      };
    }

    // Parallel: Normal-play Nim (LAST STONE WINS => losing positions are multiples of maxTake+1; ask how many to TAKE!)
    const cfg = rng.pick([
      { maxTake: 4, pile: 18 }, // step=5, take 3 (leave 15)
      { maxTake: 5, pile: 22 }, // step=6, take 4 (leave 18)
      { maxTake: 3, pile: 15 }, // step=4, take 3 (leave 12)
      { maxTake: 5, pile: 17 }, // step=6, take 5 (leave 12)
      { maxTake: 4, pile: 22 }, // step=5, take 2 (leave 20)
      { maxTake: 6, pile: 25 }, // step=7, take 4 (leave 21)
    ]);
    const step = cfg.maxTake + 1;
    const ans = cfg.pile % step;
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [1, 2, 3, 4, 5, 6],
      minAllowed: 1,
      maxAllowed: Math.max(5, cfg.maxTake),
    });
    return {
      scenarioId: "parallel_normal_nim_take",
      promptAr: `يلعب سامي ورائد لعبة يتناوبان فيها أخذ من 1 إلى ${cfg.maxTake} أحجار من كومة فيها ${cfg.pile} حجراً، ومن يأخذ الحجر الأخير يفوز. إذا بدأ سامي اللعب، فكم حجراً يجب أن يأخذ في دوره الأول ليضمن الفوز؟`,
      promptEn: `Sami and Raid alternate taking 1 to ${cfg.maxTake} stones from a pile of ${cfg.pile} stones. Whoever takes the LAST stone WINS. How many stones must Sami TAKE on his first turn to guarantee victory?`,
      visual: {
        component: "NumberTiles",
        rendererVersion: "1.0.0",
        ariaLabelAr: `كومة من ${cfg.pile} حجراً مع قاعدة آخر حجر يفوز`,
        preserveLtrCoordinates: true,
        data: {
          tiles: [
            { text: `الكومة: ${cfg.pile}`, tone: "emerald" },
            { text: `السحب: 1..${cfg.maxTake}`, tone: "amber" },
            { text: "الأخير يفوز", tone: "purple" },
          ],
          captionAr: "كم حجراً يأخذ سامي في دوره الأول؟",
          captionEn: "How many stones must Sami take first?",
        },
      },
      options,
      correctOptionId,
      parameters: { mode, maxTake: cfg.maxTake, pile: cfg.pile },
      summaryAr: `المواضع الخاسرة للخصم هي مضاعفات ${step}؛ لذا يأخذ سامي باقي قسمة ${cfg.pile} على ${step} وهو ${ans} أحجار ليترك ${cfg.pile - ans}.`,
      summaryEn: `Leave a multiple of ${step}: Sami must take ${cfg.pile} mod ${step} = ${ans} stones.`,
      stepsAr: [
        `لكل سحب (س) من الخصم، يردّ سامي بسحب (${step} − س) بحيث ينقص المجموع ${step} كل جولة.`,
        `لذلك يجب أن يترك سامي للخصم مضاعفاً للعدد ${step} (وهو ${cfg.pile - ans}).`,
        `عدد الأحجار التي يأخذها سامي = ${cfg.pile} − ${cfg.pile - ans} = ${ans}.`,
      ],
      stepsEn: [
        `Target multiples of ${step} = ${cfg.maxTake} + 1.`,
        `Sami takes ${cfg.pile} mod ${step} = ${ans}, leaving ${cfg.pile - ans}.`,
      ],
      hintsAr: [
        `إذا بقي ${step} أحجار وكان الدور على خصمك، ستفوز حتماً لأنك تكمل سحبه إلى ${step}!`,
        `إذن يجب أن تترك لخصمك مضاعفاً للعدد ${step}.`,
        `احسب باقي قسمة ${cfg.pile} على ${step}.`,
      ],
      hintsEn: [
        `Leaving ${step} stones guarantees a win because you always complete your opponent's move to ${step}.`,
        `Leave a multiple of ${step}.`,
        `Compute ${cfg.pile} mod ${step}.`,
      ],
    };
  },
  solve(p) {
    const step = Number(p.maxTake) + 1;
    const pile = Number(p.pile);
    if (p.mode === "official") {
      return String(1 + Math.floor((pile - 2) / step) * step);
    }
    return String(pile % step);
  },
});

// Source: Kangaroo KSA 2022 Benjamin Q21
const KSA_L3_T5_10 = makeKangarooTemplate({
  templateId: "KSA-L3-T5-10",
  axis: "MEA",
  points: 5,
  build(rng) {
    const mode = rng.pick(["official", "parallel"] as const);
    if (mode === "official") {
      const cfg = rng.pick([
        { n1: 2, h1: 18, n2: 8, h2: 42, n3: 6 },  // official 2022 Q21: step=4 => 18+16 = 34 cm!
        { n1: 2, h1: 15, n2: 7, h2: 35, n3: 5 },  // step=4 => 27 cm
        { n1: 3, h1: 20, n2: 9, h2: 38, n3: 7 },  // step=3 => 32 cm
        { n1: 2, h1: 22, n2: 10, h2: 62, n3: 6 }, // step=5 => 42 cm
        { n1: 3, h1: 24, n2: 8, h2: 44, n3: 6 },  // step=4 => 36 cm
        { n1: 2, h1: 16, n2: 6, h2: 36, n3: 9 },  // step=5 => 51 cm
      ]);
      const step = (cfg.h2 - cfg.h1) / (cfg.n2 - cfg.n1);
      const ans = cfg.h1 + (cfg.n3 - cfg.n1) * step;
      const { options, correctOptionId } = buildFiveNumericOptions({
        rng,
        correct: ans,
        pedagogicalDistractors: [ans - step, ans + step, ans - 2 * step, ans + 2 * step, Math.round((cfg.h2 * cfg.n3) / cfg.n2)],
        minAllowed: 14,
        maxAllowed: 80,
        formatAr: (n) => `${n} سم`,
        formatEn: (n) => `${n} cm`,
      });
      return {
        scenarioId: "official_stacked_glasses_2022q21",
        promptAr: `تُكدّس أكواب زجاجية متطابقة فوق بعضها بعضاً. إذا كان ارتفاع مجموعة من ${cfg.n2} أكواب يساوي ${cfg.h2} سم، وارتفاع مجموعة من ${cfg.n1} أكواب يساوي ${cfg.h1} سم، فكم سيبلغ ارتفاع مجموعة من ${cfg.n3} أكواب؟`,
        promptEn: `Identical glasses are stacked inside one another. A stack of ${cfg.n2} glasses is ${cfg.h2} cm tall and a stack of ${cfg.n1} glasses is ${cfg.h1} cm tall. How tall is a stack of ${cfg.n3} glasses?`,
        visual: {
          component: "FunctionTable",
          rendererVersion: "1.0.0",
          ariaLabelAr: `جدول ارتفاع الأكواب المكدسة لـ ${cfg.n1} و${cfg.n2} و${cfg.n3} أكواب`,
          preserveLtrCoordinates: true,
          data: {
            headers: ["عدد الأكواب", "الارتفاع (سم)"],
            rows: [
              [String(cfg.n1), `${cfg.h1} سم`],
              [String(cfg.n3), "?"],
              [String(cfg.n2), `${cfg.h2} سم`],
            ],
            captionAr: "كل كوب إضافي يزيد الارتفاع بمقدار ثابت",
            captionEn: "Each extra glass adds a constant rim height",
          },
        },
        options,
        correctOptionId,
        parameters: { mode, n1: cfg.n1, h1: cfg.h1, n2: cfg.n2, h2: cfg.h2, n3: cfg.n3 },
        summaryAr: `الفرق ${cfg.h2 - cfg.h1} سم يعادل ${cfg.n2 - cfg.n1} أكواب إضافية، أي ${step} سم لكل كوب؛ فيكون ارتفاع ${cfg.n3} أكواب = ${cfg.h1} + (${cfg.n3 - cfg.n1}) × ${step} = ${ans} سم.`,
        summaryEn: `Each added glass adds (${cfg.h2} - ${cfg.h1}) / (${cfg.n2} - ${cfg.n1}) = ${step} cm → height of ${cfg.n3} = ${ans} cm.`,
        stepsAr: [
          `الفرق في الارتفاع = ${cfg.h2} − ${cfg.h1} = ${cfg.h2 - cfg.h1} سم مقابل ${cfg.n2} − ${cfg.n1} = ${cfg.n2 - cfg.n1} أكواب إضافية.`,
          `ارتفاع الجزء البارز لكل كوب إضافي = ${cfg.h2 - cfg.h1} ÷ ${cfg.n2 - cfg.n1} = ${step} سم.`,
          `ارتفاع ${cfg.n3} أكواب = ${cfg.h1} + (${cfg.n3} − ${cfg.n1}) × ${step} = ${ans} سم.`,
        ],
        stepsEn: [
          `Added height per glass = (${cfg.h2} - ${cfg.h1}) ÷ (${cfg.n2} - ${cfg.n1}) = ${step} cm.`,
          `Height for ${cfg.n3} glasses = ${cfg.h1} + (${cfg.n3} - ${cfg.n1}) × ${step} = ${ans} cm.`,
        ],
        hintsAr: [
          `الزيادة في الارتفاع بين المجموعتين سببها ${cfg.n2 - cfg.n1} أكواب إضافية.`,
          `اقسم فرق الارتفاعين على فرق عدد الأكواب لتجد ارتفاع الحافة البارزة للكوب الواحد.`,
          `انطلق من ارتفاع ${cfg.n1} أكواب وأضف الزيادة المناسبة لتصل إلى ${cfg.n3}.`,
        ],
        hintsEn: [
          `Subtract the two heights and divide by the difference in glass counts (${cfg.n2 - cfg.n1}).`,
          `That gives the exposed rim height per added glass (${step} cm).`,
          `Add (${cfg.n3 - cfg.n1}) rims to ${cfg.h1} cm.`,
        ],
      };
    }

    // Parallel: Find height of ONE SINGLE bucket given two stacked heights!
    const cfg = rng.pick([
      { base: 20, step: 4, n1: 3, n2: 8 }, // h1=28, h2=48 => single = 20
      { base: 24, step: 5, n1: 4, n2: 9 }, // h1=39, h2=64 => single = 24
      { base: 18, step: 3, n1: 4, n2: 10 }, // h1=27, h2=45 => single = 18
      { base: 25, step: 6, n1: 3, n2: 7 }, // h1=37, h2=61 => single = 25
      { base: 30, step: 5, n1: 5, n2: 11 }, // h1=50, h2=80 => single = 30
      { base: 16, step: 4, n1: 5, n2: 9 }, // h1=32, h2=48 => single = 16
    ]);
    const h1 = cfg.base + (cfg.n1 - 1) * cfg.step;
    const h2 = cfg.base + (cfg.n2 - 1) * cfg.step;
    const ans = cfg.base;
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [ans - cfg.step, ans + cfg.step, ans - 2, ans + 2, cfg.step],
      minAllowed: 8,
      maxAllowed: 50,
      formatAr: (n) => `${n} سم`,
      formatEn: (n) => `${n} cm`,
    });
    return {
      scenarioId: "parallel_single_bucket_height",
      promptAr: `تُرصّ دلاء متطابقة داخل بعضها بعضاً. إذا كان ارتفاع ${cfg.n1} دلاء متداخلة يساوي ${h1} سم، وارتفاع ${cfg.n2} دلاء متداخلة يساوي ${h2} سم، فما ارتفاع الدلو الواحد منفرداً بالسنتيمتر؟`,
      promptEn: `Identical buckets are nested inside each other. A stack of ${cfg.n1} buckets is ${h1} cm tall and a stack of ${cfg.n2} buckets is ${h2} cm tall. What is the height of ONE single bucket in cm?`,
      visual: {
        component: "FunctionTable",
        rendererVersion: "1.0.0",
        ariaLabelAr: `حساب ارتفاع دلو واحد من ارتفاع ${cfg.n1} و${cfg.n2} دلاء متداخلة`,
        preserveLtrCoordinates: true,
        data: {
          headers: ["عدد الدلاء", "الارتفاع (سم)"],
          rows: [
            ["1 دلو", "?"],
            [`${cfg.n1} دلاء`, `${h1} سم`],
            [`${cfg.n2} دلاء`, `${h2} سم`],
          ],
        },
      },
      options,
      correctOptionId,
      parameters: { mode, n1: cfg.n1, h1, n2: cfg.n2, h2 },
      summaryAr: `كل دلو إضافي يزيد ${cfg.step} سم، فبطرح ${cfg.n1 - 1} حواف من ${h1} سم نجد ارتفاع الدلو الواحد = ${ans} سم.`,
      summaryEn: `Each added bucket adds ${cfg.step} cm, so 1 bucket = ${h1} - (${cfg.n1 - 1})×${cfg.step} = ${ans} cm.`,
      stepsAr: [
        `ارتفاع الحافة البارزة للدلو الإضافي = (${h2} − ${h1}) ÷ (${cfg.n2} − ${cfg.n1}) = ${cfg.step} سم.`,
        `المجموعة الأولى فيها دلو واحد + ${cfg.n1 - 1} حواف إضافية.`,
        `ارتفاع الدلو الواحد = ${h1} − ${cfg.n1 - 1} × ${cfg.step} = ${ans} سم.`,
      ],
      stepsEn: [
        `Rim per extra bucket = (${h2} - ${h1}) ÷ (${cfg.n2} - ${cfg.n1}) = ${cfg.step} cm.`,
        `Single bucket height = ${h1} - ${cfg.n1 - 1} × ${cfg.step} = ${ans} cm.`,
      ],
      hintsAr: [
        `احسب أولاً الزيادة في الارتفاع لكل دلو إضافي.`,
        `كم دلواً إضافياً فوق الدلو الأول في مجموعة الـ ${cfg.n1} دلاء؟ (${cfg.n1 - 1}).`,
        `اطرح (${cfg.n1 - 1} × الزيادة) من ${h1}.`,
      ],
      hintsEn: [
        `Find the added height per bucket first.`,
        `A stack of ${cfg.n1} has 1 full bucket plus ${cfg.n1 - 1} rims.`,
        `Subtract ${cfg.n1 - 1} rims from ${h1}.`,
      ],
    };
  },
  solve(p) {
    const n1 = Number(p.n1);
    const h1 = Number(p.h1);
    const n2 = Number(p.n2);
    const h2 = Number(p.h2);
    const step = (h2 - h1) / (n2 - n1);
    if (p.mode === "official") {
      return String(h1 + (Number(p.n3) - n1) * step);
    }
    return String(h1 - (n1 - 1) * step);
  },
});

// Source: Kangaroo KSA 2022 Benjamin Q28
const KSA_L3_T5_11 = makeKangarooTemplate({
  templateId: "KSA-L3-T5-11",
  axis: "LOG",
  points: 5,
  build(rng) {
    const mode = rng.pick(["official", "parallel"] as const);
    // 4 villages A(0), B(d), C(2d), D(3d) along a straight road with populations [pA, pB, pC, pD]
    // Total travel distance for position x: sum_i pop[i] * |pos[i] - x|
    if (mode === "official") {
      const cfg = rng.pick([
        { d: 10, pops: [10, 20, 30, 40], best: "C" }, // official 2022 Q28 => C (800 km)!
        { d: 10, pops: [40, 30, 20, 10], best: "B" }, // B (800 km)
        { d: 10, pops: [10, 15, 20, 55], best: "D" }, // D (10*30+15*20+20*10=800; C=10*20+15*10+55*10=900) => D!
        { d: 10, pops: [50, 20, 15, 10], best: "A" }, // A (20*10+15*20+10*30=800; B=50*10+15*10+10*20=850) => A!
        { d: 5, pops: [15, 35, 25, 10], best: "B" },  // total=85, median at 43 => B (15+35=50 >= 43)!
        { d: 10, pops: [15, 20, 40, 25], best: "C" }, // total=100, median 50.5 => C (15+20+40=75)!
      ]);
      const locSpecs = [
        { key: "A", pos: 0, ar: "في القرية A", en: "in village A" },
        { key: "B", pos: cfg.d, ar: "في القرية B", en: "in village B" },
        { key: "MID", pos: 1.5 * cfg.d, ar: "في منتصف المسافة بين B و C", en: "midway between B and C" },
        { key: "C", pos: 2 * cfg.d, ar: "في القرية C", en: "in village C" },
        { key: "D", pos: 3 * cfg.d, ar: "في القرية D", en: "in village D" },
      ];
      const bestLoc = locSpecs.find((l) => l.key === cfg.best)!;
      const { options, correctOptionId } = buildFiveChoiceOptions({
        rng,
        correct: { canonicalValue: bestLoc.key, labelAr: bestLoc.ar, labelEn: bestLoc.en },
        distractors: locSpecs
          .filter((l) => l.key !== cfg.best)
          .map((l) => ({ canonicalValue: l.key, labelAr: l.ar, labelEn: l.en })),
      });
      return {
        scenarioId: "official_school_location_2022q28",
        promptAr: `تقع القرى A وB وC وD على طريق مستقيم بهذا الترتيب، والمسافة بين كل قريتين متجاورتين تساوي ${cfg.d} كم. يوجد ${cfg.pops[0]} طالباً في A، و${cfg.pops[1]} طالباً في B، و${cfg.pops[2]} طالباً في C، و${cfg.pops[3]} طالباً في D. أين يجب بناء المدرسة ليكون مجموع المسافات التي يقطعها جميع الطلاب للوصول إليها أقل ما يمكن؟`,
        promptEn: `Four villages A, B, C, D lie along a straight road ${cfg.d} km apart in order. They have ${cfg.pops[0]}, ${cfg.pops[1]}, ${cfg.pops[2]}, and ${cfg.pops[3]} students respectively. Where should a school be built to minimize the total distance walked by all students?`,
        visual: {
          component: "FunctionTable",
          rendererVersion: "1.0.0",
          ariaLabelAr: `أعداد الطلاب في القرى الأربع المتباعدة بمقدار ${cfg.d} كم`,
          preserveLtrCoordinates: true,
          data: {
            headers: ["A", "B", "C", "D"],
            rows: [cfg.pops.map((n) => `${n} طالب`)],
            captionAr: `المسافة بين كل قريتين متجاورتين = ${cfg.d} كم`,
            captionEn: `Distance between adjacent villages = ${cfg.d} km`,
          },
        },
        options,
        correctOptionId,
        parameters: { mode, d: cfg.d, pops: cfg.pops },
        summaryAr: `بحساب مجموع المسافات عند كل موقع (أو باستخدام الوسيط الموزون لأعداد الطلاب) نجد أن أقل مسافة كلية تتحقق ${bestLoc.ar}.`,
        summaryEn: `Evaluating total travel distance at each site (weighted median) shows the minimum is ${bestLoc.en}.`,
        stepsAr: [
          `نحسب إجمالي المسافة لكل موقع بضرب عدد طلاب كل قرية في بُعدها عن المدرسة.`,
          `أو نحدد القرية التي يقع عندها الوسيط العددي للطلاب (الموقع الذي لا يزيد عدد الطلاب على أيٍّ من جانبيه عن النصف).`,
          `بالمقارنة يتبين أن الموقع الأمثل هو ${bestLoc.ar}.`,
        ],
        stepsEn: [
          `Compute total distance = Σ (students × distance) for each candidate site.`,
          `The weighted median village minimizes total distance → ${bestLoc.en}.`,
        ],
        hintsAr: [
          `احسب المسافة الكلية عند A وعند B وعند C وعند D وقارن بينها.`,
          `إذا نقلت المدرسة نحو جهة فيها طلاب أكثر، تقلّ المسافة الكلية!`,
          `توقف عند القرية التي يقع فيها منتصف عدد الطلاب (الوسيط).`,
        ],
        hintsEn: [
          `Calculate total student-km at A, B, C, and D.`,
          `Moving toward the heavier side always reduces total distance.`,
          `The optimal spot is the weighted median.`,
        ],
      };
    }

    // Parallel: Ask for the EXACT MINIMUM TOTAL DISTANCE in km!
    const cfg = rng.pick([
      { d: 10, pops: [10, 20, 30, 40] }, // min at C: 10*20 + 20*10 + 40*10 = 800 km
      { d: 5, pops: [10, 20, 30, 40] },  // 400 km
      { d: 10, pops: [15, 25, 30, 20] }, // total=90, med=45 -> C: 15*20+25*10+20*10 = 750 km; at B: 15*10+30*10+20*20=850
      { d: 6, pops: [10, 30, 20, 15] },  // total=75, med=38 -> B: 10*6+20*6+15*12 = 360 km
      { d: 8, pops: [20, 25, 35, 10] },  // total=90, med=45 -> B: 20*8+35*8+10*16 = 600; C: 20*16+25*8+10*8=600 -> tie OK, min is unique!
      { d: 10, pops: [5, 15, 25, 35] },  // total=80, med=40 -> C: 5*20+15*10+35*10 = 600 km
    ]);
    const distAt = (idx: number) =>
      cfg.pops.reduce((s, pop, i) => s + pop * Math.abs(i - idx) * cfg.d, 0);
    const allDists = [0, 1, 2, 3].map(distAt);
    const ans = Math.min(...allDists);
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [ans + 100, ans + 200, ans - 50, Math.max(...allDists), ans + cfg.d * 10],
      minAllowed: 100,
      maxAllowed: 2000,
      formatAr: (n) => `${n} كم`,
      formatEn: (n) => `${n} km`,
    });
    return {
      scenarioId: "parallel_min_total_distance",
      promptAr: `تقع أربع قرى A وB وC وD على طريق مستقيم بمسافة ${cfg.d} كم بين كل قريتين متجاورتين، ويقطنها على الترتيب ${cfg.pops.join("، ")} طالباً. إذا بُنيت مدرسة في أفضل موقع ممكن على الطريق، فما أقل مجموع ممكن للمسافات التي يقطعها جميع الطلاب معاً للذهاب إلى المدرسة؟`,
      promptEn: `Four villages A, B, C, D lie along a road ${cfg.d} km apart with ${cfg.pops.join(", ")} students respectively. If a school is built at the optimal location, what is the minimum possible total distance (in km) travelled by all students?`,
      visual: {
        component: "FunctionTable",
        rendererVersion: "1.0.0",
        ariaLabelAr: `حساب أقل مجموع مسافات للطلاب في أربع قرى متباعدة بمقدار ${cfg.d} كم`,
        preserveLtrCoordinates: true,
        data: {
          headers: ["A", "B", "C", "D"],
          rows: [cfg.pops.map((n) => `${n}`)],
          captionAr: `التباعد = ${cfg.d} كم — المطلوب أقل مجموع مسافات`,
          captionEn: `Spacing = ${cfg.d} km — find minimum total distance`,
        },
      },
      options,
      correctOptionId,
      parameters: { mode, d: cfg.d, pops: cfg.pops },
      summaryAr: `بحساب مجموع المسافات عند كل قرية نجد أن القيم هي (${allDists.join("، ")}) كم، فأقل مجموع ممكن هو ${ans} كم.`,
      summaryEn: `Evaluating all four sites gives (${allDists.join(", ")}) km; minimum is ${ans} km.`,
      stepsAr: [
        `نحسب إجمالي المسافات عند كل قرية: A=${allDists[0]}، B=${allDists[1]}، C=${allDists[2]}، D=${allDists[3]} كم.`,
        `أصغر قيمة ممكنة هي ${ans} كم.`,
      ],
      stepsEn: [
        `Total distances at A, B, C, D are ${allDists.join(", ")} km.`,
        `Minimum = ${ans} km.`,
      ],
      hintsAr: [
        `الموقع الأمثل يقع دائماً عند إحدى القرى الأربع.`,
        `احسب مجموع المسافات عند B وعند C أولاً.`,
        `اختر أصغر مجموع من القيم الأربع.`,
      ],
      hintsEn: [
        `The optimal location is always at one of the four villages.`,
        `Compute the total student-km at B and C first.`,
        `Pick the smallest total.`,
      ],
    };
  },
  solve(p) {
    const d = Number(p.d);
    const pops = p.pops as number[];
    const keys = ["A", "B", "C", "D"];
    const dists = [0, 1, 2, 3].map((idx) =>
      pops.reduce((s, pop, i) => s + pop * Math.abs(i - idx) * d, 0)
    );
    let minVal = dists[0];
    let bestI = 0;
    for (let i = 1; i < dists.length; i++) {
      if (dists[i] < minVal) {
        minVal = dists[i];
        bestI = i;
      }
    }
    return p.mode === "official" ? keys[bestI] : String(minVal);
  },
});

// Source: Kangaroo KSA 2022 Benjamin Q30
const KSA_L3_T5_12 = makeKangarooTemplate({
  templateId: "KSA-L3-T5-12",
  axis: "LOG",
  points: 5,
  build(rng) {
    const mode = rng.pick(["official", "parallel"] as const);
    if (mode === "official") {
      // N multiple of 3: Hat wearers always tell truth; non-hat can lie/tell truth.
      // All say: "At least one of my two neighbours is NOT wearing a hat." => no 3 consecutive H => max H = 2N/3!
      const N = rng.pick([18, 24, 30, 36, 42, 48]); // 30 is official 2022 Q30 => 20!
      const ans = (2 * N) / 3;
      const { options, correctOptionId } = buildFiveNumericOptions({
        rng,
        correct: ans,
        pedagogicalDistractors: [N / 3, N / 2, N - N / 6, N / 6, ans - 2],
        minAllowed: 3,
        maxAllowed: N - 2,
      });
      return {
        scenarioId: "official_hat_table_2022q30",
        promptAr: `يجلس ${N} شخصاً حول طاولة دائرية يرتدي بعضهم قبعات. كل من يرتدي قبعة صادق دائماً، ومن لا يرتدي قبعة قد يصدق وقد يكذب. قال كل واحد من الحضور: "يوجد بجواري شخص واحد على الأقل لا يرتدي قبعة". ما أكبر عدد ممكن للأشخاص الذين يرتدون قبعات؟`,
        promptEn: `${N} people sit around a circular table; some wear hats. Hat-wearers always tell the truth, while others may lie or tell the truth. Everyone says: "At least one of my two neighbours is not wearing a hat." What is the largest possible number of people wearing a hat?`,
        visual: {
          component: "CirclePass",
          rendererVersion: "1.0.0",
          ariaLabelAr: `طاولة دائرية يجلس حولها ${N} شخصاً بنمط دوري من ثلاث مقاعد`,
          preserveLtrCoordinates: true,
          data: {
            count: 9,
            step: 3,
            startPlayer: 1,
            captionAr: `${N} شخصاً حول طاولة دائرية — النمط الأمثل: (قبعة، قبعة، بدون قبعة)`,
            captionEn: `${N} people in a circle — no 3 hat-wearers in a row`,
          },
        },
        options,
        correctOptionId,
        parameters: { mode, N },
        summaryAr: `لا يمكن أن يجلس 3 أشخاص يرتدون قبعات متجاورين (وإلا كذب الأوسط)، فالنمط الأعظمي (H, H, N) يعطي ثلثي العدد = ${ans}.`,
        summaryEn: `No 3 consecutive hat-wearers can sit together (the middle one would lie), so the max pattern H-H-N gives 2/3 × ${N} = ${ans}.`,
        stepsAr: [
          `لو جلس ثلاثة أشخاص يرتدون قبعات متجاورين (H-H-H)، لكان الشخص الأوسط محاطاً بقبعتين فتكون عبارته كاذبة، وهذا يناقض صدقه!`,
          `إذن في كل 3 مقاعد متتالية يوجد شخصان على الأكثر يرتديان قبعة (النمط H-H-N متكرراً).`,
          `أكبر عدد ممكن لمن يرتدون قبعات = (2/3) × ${N} = ${ans} شخصاً.`,
        ],
        stepsEn: [
          `Three adjacent hat-wearers (H-H-H) is impossible since the middle one must tell the truth.`,
          `Repeating blocks of (H, H, N) achieve the maximum: 2/3 of ${N} = ${ans}.`,
        ],
        hintsAr: [
          `هل يمكن أن يجلس ثلاثة أشخاص بقبعات بجانب بعضهم بعضاً؟`,
          `لاحظ أن من لا يرتدي قبعة يمكنه الكذب، فيجوز أن يجلس بين شخصين بقبعتين (H-N-H)!`,
          `كرّر النمط (قبعة، قبعة، بدون) حول الطاولة كلها.`,
        ],
        hintsEn: [
          `Can three hat-wearers sit consecutively? Check what the middle one says!`,
          `A non-hat-wearer CAN lie, so H-N-H is totally valid.`,
          `Repeat H-H-N around all ${N} seats.`,
        ],
      };
    }

    // Parallel: Everyone says "BOTH of my neighbours are NOT wearing a hat." => no 2 adjacent H => max H = N/2!
    const N = rng.pick([16, 20, 24, 28, 32, 36]);
    const ans = N / 2;
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [ans - 2, ans + 2, Math.floor((2 * N) / 3), Math.floor(N / 4), N - 2],
      minAllowed: 4,
      maxAllowed: N - 2,
    });
    return {
      scenarioId: "parallel_both_neighbours_no_hat",
      promptAr: `يجلس ${N} شخصاً حول طاولة دائرية؛ كل من يرتدي قبعة صادق دائماً، ومن لا يرتدي قبعة قد يصدق أو يكذب. قال كل شخص: "كِلا الجارين الجالسين بجواري لا يرتديان قبعة". ما أكبر عدد ممكن للأشخاص الذين يرتدون قبعات؟`,
      promptEn: `${N} people sit around a circular table. Hat-wearers always tell the truth; others may lie or tell the truth. Everyone says: "BOTH of my neighbours are NOT wearing a hat." What is the largest possible number of hat-wearers?`,
      visual: {
        component: "CirclePass",
        rendererVersion: "1.0.0",
        ariaLabelAr: `طاولة دائرية يجلس حولها ${N} شخصاً لا يجاور فيها صاحب قبعة مثيله`,
        preserveLtrCoordinates: true,
        data: {
          count: 8,
          step: 2,
          startPlayer: 1,
          captionAr: `${N} شخصاً حول طاولة — لا يمكن تجاور قبعتين (H-N-H-N...)`,
          captionEn: `${N} people — no two hat-wearers may sit adjacent`,
        },
      },
      options,
      correctOptionId,
      parameters: { mode, N },
      summaryAr: `بما أن كل صاحب قبعة يجب أن يكون جاراه بلا قبعة، فلا يجوز تجاور قبعتين؛ فالنمط الأعظمي المتناوب (H-N-H-N) يعطي نصف العدد = ${ans}.`,
      summaryEn: `No two hat-wearers can sit next to each other, so alternating H-N gives max ${N}/2 = ${ans}.`,
      stepsAr: [
        `إذا ارتدى شخصان متجاوران قبعتين، كذب كلّ منهما، وهذا مستحيل!`,
        `إذن يجب أن يفصل بين كل قبعتين شخص واحد على الأقل بدون قبعة.`,
        `النمط المتناوب (H-N-H-N...) يحقق أكبر عدد ممكن وهو ${N} ÷ 2 = ${ans}.`,
      ],
      stepsEn: [
        `Two adjacent hat-wearers contradict each other's truthful statement.`,
        `Alternating H-N around ${N} seats yields max ${N} ÷ 2 = ${ans}.`,
      ],
      hintsAr: [
        `هل يمكن لشخصين يرتديان قبعتين أن يجلسا متجاورين؟`,
        `لا! إذن النمط الأفضل هو التناوب: قبعة، بدون، قبعة، بدون...`,
        `اقسم ${N} على 2.`,
      ],
      hintsEn: [
        `Can two hat-wearers ever sit side by side?`,
        `No — alternate hat and no-hat around the table.`,
        `Divide ${N} by 2.`,
      ],
    };
  },
  solve(p) {
    const N = Number(p.N);
    return p.mode === "official" ? String((2 * N) / 3) : String(N / 2);
  },
});

// Source: Kangaroo KSA 2021 Benjamin Q26 & Kangaroo KSA 2021 Benjamin Q28
const KSA_L3_T5_13 = makeKangarooTemplate({
  templateId: "KSA-L3-T5-13",
  axis: "LOG",
  points: 5,
  build(rng) {
    const mode = rng.pick(["official", "parallel"] as const);
    if (mode === "official") {
      // 2021 Q26: Three pirates, each tells 1 truth & 1 lie about (coins, diamonds):
      // P1: (wrongC, trueD), P2: (trueC, wrongD1), P3: (trueC, wrongD2) -> total = trueC + trueD!
      const cfg = rng.pick([
        { trueC: 7, trueD: 6, wrongC: 8, wrongD1: 4, wrongD2: 7 },  // official 2021 Q26 => 13!
        { trueC: 9, trueD: 5, wrongC: 6, wrongD1: 3, wrongD2: 8 },  // 14
        { trueC: 8, trueD: 7, wrongC: 5, wrongD1: 4, wrongD2: 9 },  // 15
        { trueC: 6, trueD: 8, wrongC: 9, wrongD1: 5, wrongD2: 6 },  // 14
        { trueC: 10, trueD: 7, wrongC: 8, wrongD1: 4, wrongD2: 9 }, // 17
        { trueC: 5, trueD: 7, wrongC: 8, wrongD1: 3, wrongD2: 6 },  // 12
      ]);
      const ans = cfg.trueC + cfg.trueD;
      const claims = rng.shuffle([
        [cfg.wrongC, cfg.trueD],
        [cfg.trueC, cfg.wrongD1],
        [cfg.trueC, cfg.wrongD2],
      ]);
      const { options, correctOptionId } = buildFiveNumericOptions({
        rng,
        correct: ans,
        pedagogicalDistractors: [ans - 2, ans - 1, ans + 1, ans + 2, cfg.wrongC + cfg.trueD],
        minAllowed: 8,
        maxAllowed: 25,
      });
      return {
        scenarioId: "official_three_pirates_2021q26",
        promptAr: `سُئل ثلاثة قراصنة عن عدد قطع الذهب والألماس التي يملكها صديقهم، فأجاب كلّ منهم إجابةً صحيحةً عن أحد السؤالين وإجابةً خاطئةً عن السؤال الآخر: الأول قال (${claims[0][0]} قطع ذهبية و${claims[0][1]} ألماسات)، والثاني قال (${claims[1][0]} قطع ذهبية و${claims[1][1]} ألماسات)، والثالث قال (${claims[2][0]} قطع ذهبية و${claims[2][1]} ألماسات). كم مجموع القطع الذهبية والألماس التي يملكها صديقهم؟`,
        promptEn: `Three pirates were asked how many gold coins and diamonds their friend has. Each told the truth about one and lied about the other: (1) ${claims[0][0]} coins & ${claims[0][1]} diamonds, (2) ${claims[1][0]} coins & ${claims[1][1]} diamonds, (3) ${claims[2][0]} coins & ${claims[2][1]} diamonds. What is the true total of coins and diamonds?`,
        visual: {
          component: "FunctionTable",
          rendererVersion: "1.0.0",
          ariaLabelAr: "إجابات القراصنة الثلاثة حول عدد القطع الذهبية والألماس",
          preserveLtrCoordinates: true,
          data: {
            headers: ["القرصان", "الذهب", "الألماس"],
            rows: [
              ["(1)", String(claims[0][0]), String(claims[0][1])],
              ["(2)", String(claims[1][0]), String(claims[1][1])],
              ["(3)", String(claims[2][0]), String(claims[2][1])],
            ],
            captionAr: "كل قرصان صدق في معلومة واحدة وكذب في الأخرى",
            captionEn: "Each pirate gave 1 truth and 1 lie",
          },
        },
        options,
        correctOptionId,
        parameters: { mode, claims },
        summaryAr: `القرصانان اللذان اتفقا على ${cfg.trueC} قطع ذهبية لا يمكن أن يكذبا فيها معاً (وإلا تصادمت أعداد الألماس)، إذن الذهب = ${cfg.trueC}، ويكون الثالث صادقاً في الألماس (${cfg.trueD})، والمجموع = ${ans}.`,
        summaryEn: `The two pirates agreeing on ${cfg.trueC} coins must be truthful about coins; the third must be truthful about diamonds (${cfg.trueD}) → total = ${ans}.`,
        stepsAr: [
          `لو كذب القرصانان اللذان قالا "${cfg.trueC} قطع ذهبية"، لوجب أن يصدقا معاً في الألماس، لكنهما ذكرا عددين مختلفين للألماس (تناقض!).`,
          `إذن عدد القطع الذهبية الحقيقي هو ${cfg.trueC}.`,
          `وبذلك يكون القرصان الذي قال "${cfg.wrongC} قطع ذهبية" كاذباً في الذهب وصادقاً في الألماس (${cfg.trueD}).`,
          `المجموع الكلي = ${cfg.trueC} + ${cfg.trueD} = ${ans}.`,
        ],
        stepsEn: [
          `The two pirates who both claimed ${cfg.trueC} coins cannot both be lying about coins, or their differing diamond claims would both have to be true.`,
          `Hence true coins = ${cfg.trueC}, forcing the third pirate's diamond count (${cfg.trueD}) to be true.`,
          `Total = ${cfg.trueC} + ${cfg.trueD} = ${ans}.`,
        ],
        hintsAr: [
          `انظر إلى القرصانين اللذين ذكرا العدد نفسه للذهب (${cfg.trueC}).`,
          `ماذا يحدث لو افترضنا أنهما كذبا في عدد الذهب؟`,
          `بعد معرفة عدد الذهب الحقيقي، انظر إلى القرصان الثالث لتعرف عدد الألماس!`,
        ],
        hintsEn: [
          `Focus on the two pirates who agree on the number of gold coins.`,
          `Test what happens if their coin claim were false.`,
          `Once coins are fixed, read the diamond count from the remaining pirate.`,
        ],
      };
    }

    // Parallel: Kangaroo KSA 2021 Benjamin Q28 (n×n×n odd cube with red diagonals on all 6 faces => 12n - 22 unit cubes!)
    const n = rng.pick([3, 5, 7, 9, 11]); // n=7 is official 2021 Q28 => 12*7 - 22 = 62!
    const perFace = 2 * n - 1;
    const ans = 6 * perFace - 16; // = 12n - 22
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [6 * perFace, ans - 8, ans + 8, ans - 16, ans + 16],
      minAllowed: 8,
      maxAllowed: 140,
    });
    return {
      scenarioId: "parallel_cube_diagonals_2021q28",
      promptAr: `مكعب كبير طول حرفه ${n} سم. رُسم قطران باللون الأحمر على كلّ وجه من أوجهه الستة، ثم قُسّم المكعب إلى مكعبات صغيرة طول حرف كلّ منها 1 سم. كم عدد المكعبات الصغيرة التي رُسم عليها خط أحمر واحد على الأقل؟`,
      promptEn: `A large ${n} cm × ${n} cm × ${n} cm cube has both diagonals drawn in red on each of its 6 faces, then is cut into 1 cm unit cubes. How many unit cubes have at least one red line drawn on them?`,
      visual: {
        component: "PaintGrid",
        rendererVersion: "1.0.0",
        ariaLabelAr: `وجه مكعب طول حرفه ${n} سم مرسوم عليه القطران باللون الأحمر`,
        preserveLtrCoordinates: true,
        data: {
          rows: Math.min(7, n),
          cols: Math.min(7, n),
          shadedCells: Array.from({ length: Math.min(7, n) }, (_, i) => [
            [i, i] as [number, number],
            [i, Math.min(7, n) - 1 - i] as [number, number],
          ]).reduce((acc, pair) => acc.concat(pair), []),
          captionAr: `مكعب ${n}×${n}×${n} — على كل وجه قطران (${perFace} مكعباً للوجه الواحد)`,
          captionEn: `${n}×${n}×${n} cube — both diagonals on each of 6 faces`,
        },
      },
      options,
      correctOptionId,
      parameters: { mode, n },
      summaryAr: `على كل وجه يمرّ القطران بـ (2×${n} − 1) = ${perFace} مكعباً، وفي الأوجه الستة 6 × ${perFace} = ${6 * perFace}، وبحذف التكرار عند الأركان الـ 8 (كل ركن عُدّ 3 مرات أي مرتين زائدتين) نحصل على ${6 * perFace} − 16 = ${ans} مكعباً.`,
      summaryEn: `Each face has 2(${n}) - 1 = ${perFace} diagonal squares. Across 6 faces: 6×${perFace} - 2×8 corners = ${ans} cubes.`,
      stepsAr: [
        `على كل وجه (${n}×${n} حيث ${n} فردي) يمر القطران بـ ${n} + ${n} − 1 = ${perFace} مربعاً (لأن المركز مشترك بين القطرين).`,
        `بضربها في الأوجه الستة نحصل على 6 × ${perFace} = ${6 * perFace}.`,
        `كل مكعب ركني من الأركان الثمانية يظهر على 3 أوجه، لذا تمّ عدّه مرتين زائدتين: نطرح 8 × 2 = 16.`,
        `العدد الحقيقي للمكعبات = ${6 * perFace} − 16 = ${ans} مكعباً.`,
      ],
      stepsEn: [
        `Per face (${n} odd): ${n} + ${n} - 1 = ${perFace} marked squares.`,
        `6 faces give ${6 * perFace}, but each of the 8 corners was counted 3 times (2 extra).`,
        `Total = ${6 * perFace} - 16 = ${ans} unit cubes.`,
      ],
      hintsAr: [
        `كم مربعاً يمرّ به القطران على وجه واحد مقاسه ${n}×${n}؟ (انتبه للمربع الأوسط المشترك!).`,
        `اضرب الناتج في 6 أوجه.`,
        `لا تنسَ أن كل ركن من أركان المكعب الـ 8 عُدّ 3 مرات، فاطرح 16!`,
      ],
      hintsEn: [
        `Count marked squares on 1 face: ${n} + ${n} - 1 = ${perFace}.`,
        `Multiply by 6 faces.`,
        `Subtract 2 × 8 = 16 for the triple-counted corner cubes.`,
      ],
    };
  },
  solve(p) {
    if (p.mode === "official") {
      const claims = p.claims as [number, number][];
      // Find unique (c, d) such that each claim matches strictly 1 of c or d
      const coinSet = Array.from(new Set(claims.map((cl) => cl[0])));
      const diamSet = Array.from(new Set(claims.map((cl) => cl[1])));
      for (let i = 0; i < coinSet.length; i++) {
        for (let j = 0; j < diamSet.length; j++) {
          const c = coinSet[i];
          const d = diamSet[j];
          const ok = claims.every(([cc, dd]) => (cc === c) !== (dd === d));
          if (ok) return String(c + d);
        }
      }
      return "-1";
    }
    const n = Number(p.n);
    return String(6 * (2 * n - 1) - 16);
  },
});

// Source: Kangaroo KSA 2020 Benjamin Q27 & Kangaroo KSA 2020 Benjamin Q29
const KSA_L3_T5_14 = makeKangarooTemplate({
  templateId: "KSA-L3-T5-14",
  axis: "NUM",
  points: 5,
  build(rng) {
    const mode = rng.pick(["official", "parallel"] as const);
    if (mode === "official") {
      // 2020 Q27: Chess tournament of T games; won 1/2, lost 1/3, drew d (which is 1/6 of played -> played = 6*d)
      // Also support won 1/2, lost 1/4, drew d (1/4 of played -> played = 4*d)!
      const cfg = rng.pick([
        { T: 15, f1: 2, f2: 3, drew: 2 }, // official 2020 Q27: played=12, remaining=3!
        { T: 20, f1: 2, f2: 3, drew: 3 }, // played=18, remaining=2
        { T: 22, f1: 2, f2: 3, drew: 3 }, // played=18, remaining=4
        { T: 25, f1: 2, f2: 4, drew: 5 }, // 1/2+1/4=3/4 => drew=1/4 => played=20, remaining=5
        { T: 30, f1: 2, f2: 3, drew: 4 }, // played=24, remaining=6
        { T: 24, f1: 2, f2: 4, drew: 4 }, // played=16, remaining=8
      ]);
      // Fraction drawn = 1 - 1/f1 - 1/f2 = (f1*f2 - f1 - f2) / (f1*f2)
      const numRem = cfg.f1 * cfg.f2 - cfg.f1 - cfg.f2;
      const denRem = cfg.f1 * cfg.f2;
      const played = (cfg.drew * denRem) / numRem;
      const ans = cfg.T - played;
      const fracName = (d: number) => (d === 2 ? "نصفها" : d === 3 ? "ثلثها" : "ربعها");
      const { options, correctOptionId } = buildFiveNumericOptions({
        rng,
        correct: ans,
        pedagogicalDistractors: [ans - 1, ans + 1, ans + 2, ans + 3, played],
        minAllowed: 1,
        maxAllowed: cfg.T - 1,
      });
      return {
        scenarioId: "official_chess_fractions_2020q27",
        promptAr: `في بطولة للشطرنج، كان على أحمد أن يلعب ${cfg.T} مباراة. في وقت معيّن خلال البطولة كان قد لعب عدداً من المباريات؛ فاز في ${fracName(cfg.f1)}، وخسر في ${fracName(cfg.f2)}، وتعادل في ${cfg.drew} مباريات. كم عدد المباريات المتبقية له في البطولة بعد ذلك الوقت؟`,
        promptEn: `Ahmed has to play ${cfg.T} games in a chess tournament. At some point, he has won 1/${cfg.f1} of the games he has played, lost 1/${cfg.f2} of them, and drawn ${cfg.drew} games. How many games does he still have left to play?`,
        visual: {
          component: "MathCard",
          rendererVersion: "1.0.0",
          ariaLabelAr: `كسور مباريات الشطرنج الملعوبة والمتبقية من ${cfg.T} مباراة`,
          preserveLtrCoordinates: true,
          data: {
            badgeAr: "الكسور والمباريات المتبقية",
            badgeEn: "Fractions of Played Games",
            lines: [
              `Total tournament = ${cfg.T} games`,
              `Played: Won 1/${cfg.f1} , Lost 1/${cfg.f2} , Drew ${cfg.drew}`,
              `Remaining = ${cfg.T} − Played = ?`,
            ],
          },
        },
        options,
        correctOptionId,
        parameters: { mode, T: cfg.T, f1: cfg.f1, f2: cfg.f2, drew: cfg.drew },
        summaryAr: `مجموع الفوز والخسارة = 1/${cfg.f1} + 1/${cfg.f2} = ${denRem - numRem}/${denRem}، فنسبة التعادل ${numRem}/${denRem} وتساوي ${cfg.drew}، إذن لعب ${played} وتبقى له ${ans}.`,
        summaryEn: `Draws represent ${numRem}/${denRem} of played games → played = ${played}, left = ${cfg.T} - ${played} = ${ans}.`,
        stepsAr: [
          `نسبة الفوز والخسارة معاً = 1/${cfg.f1} + 1/${cfg.f2} = ${denRem - numRem}/${denRem}.`,
          `إذن نسبة التعادل = 1 − ${denRem - numRem}/${denRem} = ${numRem}/${denRem} من المباريات التي لعبها.`,
          `بما أنه تعادل في ${cfg.drew}، فإن عدد المباريات التي لعبها = ${played} مباراة.`,
          `عدد المباريات المتبقية = ${cfg.T} − ${played} = ${ans} مباريات.`,
        ],
        stepsEn: [
          `Won + Lost = 1/${cfg.f1} + 1/${cfg.f2} = ${denRem - numRem}/${denRem}, so Draws = ${numRem}/${denRem}.`,
          `Played games = ${cfg.drew} × ${denRem} ÷ ${numRem} = ${played}.`,
          `Remaining = ${cfg.T} - ${played} = ${ans}.`,
        ],
        hintsAr: [
          `اجمع الكسرين 1/${cfg.f1} + 1/${cfg.f2} لتعرف نسبة المباريات التي لم تنتهِ بالتعادل.`,
          `اطرح الناتج من 1 لتعرف الكسر الذي يمثّله عدد التعادلات (${cfg.drew}).`,
          `احسب عدد المباريات الملعوبة ثم اطرحه من ${cfg.T}.`,
        ],
        hintsEn: [
          `Add 1/${cfg.f1} + 1/${cfg.f2} to find the non-draw fraction.`,
          `Subtract from 1 to find what fraction ${cfg.drew} draws represent.`,
          `Find total played games, then subtract from ${cfg.T}.`,
        ],
      };
    }

    // Parallel: Kangaroo KSA 2020 Benjamin Q29 (Square pyramid of balls of L layers => glue contact points!)
    const layersPicked = rng.pick([2, 3, 4, 5, 6]); // L=3 is official 2020 Q29 => 36!
    const ans = pyramidGluePoints(layersPicked);
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [ans - 8, ans - 4, ans + 4, ans + 8, ans - 12],
      minAllowed: 4,
      maxAllowed: 420,
    });
    return {
      scenarioId: "parallel_ball_pyramid_glue_2020q29",
      promptAr: `بنى داود هرماً مربع القاعدة من الكرات المتطابقة يتكوّن من ${layersPicked} طبقات: الطبقة السفلى (${layersPicked}×${layersPicked} كرة)، ثم (${layersPicked - 1}×${layersPicked - 1} كرة)، وهكذا حتى كرة واحدة في القمة. وُضع صمغ عند كل نقطة تماسّ بين أيّ كرتين متلامستين (داخل كل طبقة وبين الطبقات المتجاورة). كم عدد نقاط الصمغ الإجمالي؟`,
      promptEn: `David builds a square pyramid of identical balls with ${layersPicked} layers (${layersPicked}×${layersPicked} at the base down to 1×1 at the top). Glue is placed at every contact point between two touching balls. How many glue points are there in total?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `هرم من الكرات مكون من ${layersPicked} طبقات مربعة`,
        preserveLtrCoordinates: true,
        data: {
          badgeAr: "نقاط التماسّ في هرم الكرات",
          badgeEn: "Contact Points in a Ball Pyramid",
          lines: [
            `Layers: ${Array.from({ length: layersPicked }, (_, i) => `${layersPicked - i}×${layersPicked - i}`).join(" → ")}`,
            `Within k×k layer: 2k(k−1)`,
            `Between layer k and (k+1): 4k²`,
          ],
        },
      },
      options,
      correctOptionId,
      parameters: { mode, layers: layersPicked },
      summaryAr: `بجمع نقاط التماسّ داخل كل طبقة (2ك(ك−1)) ونقاط التماسّ بين كل طبقتين متجاورتين (4ك²) عبر الطبقات الـ ${layersPicked} نجد ${ans} نقطة صمغ.`,
      summaryEn: `Summing in-layer contacts 2k(k-1) and inter-layer contacts 4k² across ${layersPicked} layers gives ${ans}.`,
      stepsAr: [
        `داخل كل طبقة مربعة ك×ك يوجد 2×ك×(ك−1) نقطة تماسّ أفقية ورأسية.`,
        `كل كرة في الطبقة ك×ك تستند إلى 4 كرات تحتها في الطبقة (ك+1)×(ك+1)، فتضيف 4ك² نقطة تماسّ.`,
        `بجمع جميع الطبقات حتى ك = ${layersPicked} نحصل على ${ans} نقطة صمغ.`,
      ],
      stepsEn: [
        `Within a k×k layer there are 2k(k-1) horizontal contact points.`,
        `Each ball in layer k rests on 4 balls below, giving 4k² inter-layer contacts.`,
        `Total across ${layersPicked} layers = ${ans}.`,
      ],
      hintsAr: [
        `عدّ أولاً نقاط التماسّ داخل كل طبقة على حدة (في 2×2 توجد 4، وفي 3×3 توجد 12...).`,
        `ثم عدّ نقاط التماسّ بين كل طبقتين متجاورتين (كل كرة علوية تلمس 4 كرات أسفلها).`,
        `اجمع جميع النقاط معاً.`,
      ],
      hintsEn: [
        `Count horizontal contacts inside each layer: 2k(k-1).`,
        `Count vertical contacts between adjacent layers: 4k².`,
        `Sum both totals.`,
      ],
    };
  },
  solve(p) {
    if (p.mode === "official") {
      const f1 = Number(p.f1);
      const f2 = Number(p.f2);
      const drew = Number(p.drew);
      const played = (drew * f1 * f2) / (f1 * f2 - f1 - f2);
      return String(Number(p.T) - played);
    }
    return String(pyramidGluePoints(Number(p.layers)));
  },
});

// Source: Kangaroo KSA 2025 Benjamin Q29 & Kangaroo KSA 2025 Benjamin Q30
const KSA_L3_T5_15 = makeKangarooTemplate({
  templateId: "KSA-L3-T5-15",
  axis: "COM",
  points: 5,
  build(rng) {
    const mode = rng.pick(["official", "parallel"] as const);
    if (mode === "official") {
      // 2025 Q29: Sara has k times as many chocolates as Layla (Layla=x, Sara=k*x).
      // Sara gives 1/m of hers (k*x/m) to Layla.
      // New diff = (k*x - k*x/m) - (x + k*x/m) = x * (k - 1 - 2k/m) = dNow.
      // Original diff = (k - 1) * x!
      const cfg = rng.pick([
        { k: 3, m: 4, x: 12 }, // official 2025 Q29: dNow = 6, origDiff = 24!
        { k: 3, m: 4, x: 16 }, // dNow = 8, origDiff = 32
        { k: 3, m: 4, x: 20 }, // dNow = 10, origDiff = 40
        { k: 4, m: 5, x: 10 }, // newDiff = 10*(3 - 8/5) = 14, origDiff = 30
        { k: 3, m: 5, x: 15 }, // newDiff = 15*(2 - 6/5) = 12, origDiff = 30
        { k: 5, m: 6, x: 12 }, // newDiff = 12*(4 - 10/6) = 28, origDiff = 48
      ]);
      const dNow = Math.round(cfg.x * (cfg.k - 1 - (2 * cfg.k) / cfg.m));
      const origDiff = (cfg.k - 1) * cfg.x;
      const fracNameAr = cfg.m === 4 ? "ربع" : cfg.m === 5 ? "خُمس" : "سُدس";
      const { options, correctOptionId } = buildFiveNumericOptions({
        rng,
        correct: origDiff,
        pedagogicalDistractors: [origDiff - 4, origDiff + 3, origDiff + 6, origDiff + 12, cfg.k * cfg.x],
        minAllowed: 12,
        maxAllowed: 70,
      });
      return {
        scenarioId: "official_chocolates_transfer_2025q29",
        promptAr: `في البداية كان لدى سارة من قطع الشوكولاتة ${cfg.k} أمثال ما لدى ليلى. ثم أعطت سارة ${fracNameAr} الشوكولاتة التي كانت لديها إلى ليلى، فأصبح الآن لدى سارة ${dNow} قطع زيادة عمّا مع ليلى. بكم قطعة شوكولاتة كانت سارة تزيد على ليلى في البداية؟`,
        promptEn: `Originally, Sara had ${cfg.k} times as many chocolates as Layla. Sara then gave 1/${cfg.m} of her chocolates to Layla. Now Sara has ${dNow} more chocolates than Layla. How many more chocolates than Layla did Sara have originally?`,
        visual: {
          component: "MathCard",
          rendererVersion: "1.0.0",
          ariaLabelAr: `انتقال 1 على ${cfg.m} من شوكولاتة سارة إلى ليلى`,
          preserveLtrCoordinates: true,
          data: {
            badgeAr: "الفرق قبل التبادل وبعده",
            badgeEn: "Before & After Transfer",
            lines: [
              `Start: Sara = ${cfg.k}x , Layla = x`,
              `Sara gives (1/${cfg.m}) of hers to Layla`,
              `After: Sara − Layla = ${dNow}  ⇒  (${cfg.k - 1}x) = ?`,
            ],
          },
        },
        options,
        correctOptionId,
        parameters: { mode, k: cfg.k, m: cfg.m, dNow },
        summaryAr: `إذا كان مع ليلى ${cfg.m} أجزاء فمع سارة ${cfg.k * cfg.m} جزءاً؛ وبعد إعطاء ${cfg.k} أجزاء يصبح الفرق ${cfg.k * cfg.m - cfg.m - 2 * cfg.k} أجزاء = ${dNow}، فيكون الفرق الأصلي (${(cfg.k - 1) * cfg.m} جزءاً) = ${origDiff}.`,
        summaryEn: `Let Layla = ${cfg.m} parts, Sara = ${cfg.k * cfg.m} parts. Transferring ${cfg.k} parts reduces the gap to ${cfg.k * cfg.m - cfg.m - 2 * cfg.k} parts = ${dNow}, so original gap = ${origDiff}.`,
        stepsAr: [
          `نفرض أن مع ليلى ${cfg.m} وحدات (حتى يسهل أخذ 1/${cfg.m})، فيكون مع سارة ${cfg.k * cfg.m} وحدة والفرق الأصلي = ${(cfg.k - 1) * cfg.m} وحدة.`,
          `أعطت سارة 1/${cfg.m} ما معها أي ${cfg.k} وحدات إلى ليلى، فتصبح سارة ${cfg.k * cfg.m - cfg.k} وليلى ${cfg.m + cfg.k}.`,
          `الفرق الجديد = ${cfg.k * cfg.m - cfg.m - 2 * cfg.k} وحدات = ${dNow} قطعة، إذن الوحدة = ${dNow / (cfg.k * cfg.m - cfg.m - 2 * cfg.k)}.`,
          `الفرق الأصلي = ${(cfg.k - 1) * cfg.m} × ${dNow / (cfg.k * cfg.m - cfg.m - 2 * cfg.k)} = ${origDiff} قطعة.`,
        ],
        stepsEn: [
          `Set Layla = ${cfg.m} units, Sara = ${cfg.k * cfg.m} units (original gap = ${(cfg.k - 1) * cfg.m} units).`,
          `After giving ${cfg.k} units, gap becomes ${cfg.k * cfg.m - cfg.m - 2 * cfg.k} units = ${dNow}.`,
          `Original gap = ${origDiff} chocolates.`,
        ],
        hintsAr: [
          `استعمل نموذج الأجزاء: افترض أن ما مع ليلى هو ${cfg.m} أجزاء لتتجنب الكسور.`,
          `احسب كم جزءاً يبقى مع سارة وكم يصبح مع ليلى بعد الإعطاء.`,
          `قارن الفرق الجديد بالأجزاء مع العدد ${dNow} ثم أوجد الفرق الأصلي.`,
        ],
        hintsEn: [
          `Model Layla's share as ${cfg.m} units so 1/${cfg.m} of Sara's share is a whole number of units.`,
          `Subtract the new unit counts and set equal to ${dNow}.`,
          `Scale back to the original difference.`,
        ],
      };
    }

    // Parallel: Kangaroo KSA 2025 Benjamin Q30 (Flower bouquets priced p1, p2, p3 Dinars totaling exactly T Dinars!)
    const cfg = rng.pick([
      { p1: 3, p2: 4, p3: 5, total: 23 }, // official 2025 Q30 => 7 bouquets!
      { p1: 3, p2: 4, p3: 5, total: 20 }, // z=0:(4,2),(0,5)=2; z=1:(5,0),(1,3)=2; z=2:(2,1)=1; z=3:no; z=4:(0,0)=1 => 6
      { p1: 3, p2: 4, p3: 5, total: 25 }, // 8 ways
      { p1: 2, p2: 3, p3: 5, total: 15 }, // z=0:3; z=1:2; z=2:1; z=3:1 => 7
      { p1: 2, p2: 5, p3: 7, total: 21 }, // z=0:2; z=1:2; z=2:1; z=3:1 => 6
      { p1: 3, p2: 5, p3: 6, total: 24 }, // 6 ways
    ]);
    const ans = countBouquets(cfg.total, cfg.p1, cfg.p2, cfg.p3);
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [ans - 2, ans - 1, ans + 1, ans + 2, ans + 3],
      minAllowed: 2,
      maxAllowed: 15,
    });
    return {
      scenarioId: "parallel_flower_bouquets_2025q30",
      promptAr: `ترغب عبير في شراء باقة من الزهور، حيث تتوافر ثلاثة أنواع من الزهور أسعارها ${arCount(cfg.p1, AR_NOUNS.dinar)} و${arCount(cfg.p2, AR_NOUNS.dinar)} و${arCount(cfg.p3, AR_NOUNS.dinar)} على التوالي. بكم طريقة مختلفة يمكنها تكوين باقة سعرها الإجمالي ${arCount(cfg.total, AR_NOUNS.dinar)} بالضبط؟`,
      promptEn: `Abeer wants to buy a bouquet of flowers from three types priced at ${cfg.p1}, ${cfg.p2}, and ${cfg.p3} Dinars. How many different bouquets with a total cost of exactly ${cfg.total} Dinars can she buy?`,
      visual: {
        component: "NumberTiles",
        rendererVersion: "1.0.0",
        ariaLabelAr: `أسعار ثلاث زهور ${cfg.p1} و${cfg.p2} و${cfg.p3} ديناراً والمطلوب مجموع ${cfg.total}`,
        preserveLtrCoordinates: true,
        data: {
          tiles: [
            { text: `🌷 ${cfg.p1}`, tone: "amber" },
            { text: `🌹 ${cfg.p2}`, tone: "rose" },
            { text: `🌺 ${cfg.p3}`, tone: "purple" },
            { text: `= ${cfg.total}`, tone: "emerald" },
          ],
          captionAr: `كم باقة مختلفة مجموع سعرها ${arCount(cfg.total, AR_NOUNS.dinar)}؟`,
          captionEn: `How many bouquets cost exactly ${cfg.total} Dinars?`,
        },
      },
      options,
      correctOptionId,
      parameters: { mode, p1: cfg.p1, p2: cfg.p2, p3: cfg.p3, total: cfg.total },
      summaryAr: `بحصر جميع الحلول الصحيحة غير السالبة للمعادلة ${cfg.p1}س + ${cfg.p2}ص + ${cfg.p3}ع = ${cfg.total} حسب قيم ع نجد ${ans} باقات مختلفة.`,
      summaryEn: `Counting all non-negative integer solutions to ${cfg.p1}x + ${cfg.p2}y + ${cfg.p3}z = ${cfg.total} gives ${ans} bouquets.`,
      stepsAr: [
        `نجرّب عدد الزهور الأغلى (بسعر ${cfg.p3} دنانير): ع = 0، 1، 2، ... حتى لا نتجاوز ${cfg.total}.`,
        `لكل قيمة لـ ع نحسب كم زوجاً غير سالب (س، ص) يحقق ${cfg.p1}س + ${cfg.p2}ص = ${cfg.total} − ${cfg.p3}ع.`,
        `بجمع الحلول في جميع الحالات نحصل على ${ans} باقات مختلفة.`,
      ],
      stepsEn: [
        `Casework on the count z of the most expensive flower (${cfg.p3} Dinars).`,
        `For each z, count non-negative solutions to ${cfg.p1}x + ${cfg.p2}y = ${cfg.total} - ${cfg.p3}z.`,
        `Total distinct bouquets = ${ans}.`,
      ],
      hintsAr: [
        `نظّم العدّ حسب عدد الزهور الأغلى (ذات السعر ${cfg.p3}).`,
        `يمكن أن يكون عدد أي نوع صفراً (لا يشترط استخدام الأنواع الثلاثة كلها).`,
        `عدّ الحلول لكل حالة بدقة ثم اجمعها.`,
      ],
      hintsEn: [
        `Organize by the count of the ${cfg.p3}-Dinar flower (0, 1, 2, ...).`,
        `Zero of a flower type is allowed!`,
        `Sum the valid pairs for every case.`,
      ],
    };
  },
  solve(p) {
    if (p.mode === "official") {
      const k = Number(p.k);
      const m = Number(p.m);
      const dNow = Number(p.dNow);
      const x = dNow / (k - 1 - (2 * k) / m);
      return String(Math.round((k - 1) * x));
    }
    return String(countBouquets(Number(p.total), Number(p.p1), Number(p.p2), Number(p.p3)));
  },
});

export const KSA_L3_TIER5: readonly TemplateGeneratorModule[] = [
  KSA_L3_T5_01,
  KSA_L3_T5_02,
  KSA_L3_T5_03,
  KSA_L3_T5_04,
  KSA_L3_T5_05,
  KSA_L3_T5_06,
  KSA_L3_T5_07,
  KSA_L3_T5_08,
  KSA_L3_T5_09,
  KSA_L3_T5_10,
  KSA_L3_T5_11,
  KSA_L3_T5_12,
  KSA_L3_T5_13,
  KSA_L3_T5_14,
  KSA_L3_T5_15,
] as const;
