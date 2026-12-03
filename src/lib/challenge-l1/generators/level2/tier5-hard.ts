/**
 * SUPER MIND CHALLENGE — Level 2 (Grades 3 & 4 / Ecolier Standard)
 * 8 Distinct Hard Tier (5 Points) Boss Generators: L2-H01 .. L2-H08
 */

import type { TemplateGeneratorModule } from "../../types";
import { createDeterministicRng } from "../../prng";
import { buildFiveNumericOptions } from "../num/shared";
import {
  assembleQuestion,
  buildFiveLabeledOptions,
  makeCanonicalSolver,
} from "../axis-helpers";

/* ═══════════════════════════════════════════════════════════════════
   L2-H01: Color-Coded 3×3 Algebra Grid (Row Sums -> Hidden Black Value!)
   ═══════════════════════════════════════════════════════════════════ */
export const L2_H01_MODULE: TemplateGeneratorModule = {
  templateId: "L2-H01",
  axis: "NUM",
  version: "1.0.0",
  supportedPoints: [3, 4, 5],
  scenarios: ["color-algebra-grid"],
  generate({ seed, points = 5, version = "1.0.0" }) {
    const rng = createDeterministicRng({
      seed,
      version,
      templateId: "L2-H01",
      scenarioId: "color-algebra-grid",
    });

    // 3 hidden integer values: G (gray), Y (yellow), B (dark/black)
    // Row 0: [G, Y, Y] -> G + 2Y = r0
    // Row 1: [G, Y, B] -> G + Y + B = r1
    // Row 2: [Y, G, G] -> 2G + Y = r2
    // Notice: (r0 + r2) = 3G + 3Y => G + Y = (r0 + r2)/3 => B = r1 - (r0 + r2)/3!
    const G = rng.int(5, 11);
    const Y = G + rng.int(2, 6);
    const B = rng.int(6, 15);

    const r0 = G + 2 * Y;
    const r1 = G + Y + B;
    const r2 = 2 * G + Y;

    const colors = {
      G: "#CBD5E1",
      Y: "#FACC15",
      B: "#1E1B3A",
    };

    const layout: ("G" | "Y" | "B")[][] = [
      ["G", "Y", "Y"],
      ["G", "Y", "B"],
      ["Y", "G", "G"],
    ];

    const cells = layout.flat().map((code) => ({
      bg: colors[code],
      text: code === "B" ? "?" : "",
      textColor: code === "B" ? "#FFFFFF" : "#1E1B3A",
    }));

    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: B,
      pedagogicalDistractors: [B - 2, B + 2, Y, G, B + 4],
      minAllowed: 2,
      maxAllowed: 30,
    });

    return assembleQuestion({
      templateId: "L2-H01",
      scenarioId: "color-algebra-grid",
      axis: "NUM",
      points,
      seed,
      version,
      promptAr:
        "في الشبكة التالية، يختبئ العدد نفسه تحت المربعات ذات اللون نفسه. ويظهر على اليمين مجموع الأعداد في كل صف. ما العدد المخبأ داخل المربع الأسود (؟)؟",
      promptEn:
        "In the grid below, identical numbers hide under squares of the same color. The sum of each row is shown on the right. Which number is hidden inside the dark (?) square?",
      parameters: { r0, r1, r2 },
      visual: {
        component: "NumberGrid",
        rendererVersion: "1.0.0",
        ariaLabelAr: "شبكة 3 في 3 ملونة مع مجاميع الصفوف على اليمين",
        ariaLabelEn: "3x3 color-coded algebra grid with row sums on the right",
        preserveLtrCoordinates: true,
        data: {
          rows: 3,
          cols: 3,
          cells,
          rowSums: [r0, r1, r2],
          captionAr: "نفس اللون = نفس العدد المخبأ",
          captionEn: "Same color = same hidden number",
        },
      },
      options,
      correctOptionId,
      explanation: {
        summaryAr: `بجمع الصف الأول والثالث نجد 3(رمادي + أصفر) = ${r0 + r2}، إذن (رمادي + أصفر) = ${(r0 + r2) / 3}، وبذلك المربع الأسود = ${r1} − ${(r0 + r2) / 3} = ${B}.`,
        summaryEn: `Row 1 + Row 3 = 3(Gray + Yellow) = ${r0 + r2}, so Gray + Yellow = ${(r0 + r2) / 3}. Thus Dark = ${r1} − ${(r0 + r2) / 3} = ${B}.`,
        stepsAr: [
          `الصف الأول + الصف الثالث يحتوي على 3 رمادي + 3 أصفر = ${r0} + ${r2} = ${r0 + r2}.`,
          `نقسم على 3 فنجد: رمادي + أصفر = ${(r0 + r2) / 3}.`,
          `من الصف الثاني: (رمادي + أصفر) + أسود = ${r1}، إذن الأسود = ${r1} − ${(r0 + r2) / 3} = ${B}.`,
        ],
        stepsEn: [
          `Add Row 1 + Row 3: 3 Gray + 3 Yellow = ${r0 + r2}.`,
          `Divide by 3: 1 Gray + 1 Yellow = ${(r0 + r2) / 3}.`,
          `From Row 2: Dark = ${r1} − ${(r0 + r2) / 3} = ${B}.`,
        ],
        hintsAr: [
          "اجمع مجموع الصف الأول مع مجموع الصف الثالث!",
          "ستجد 3 مربعات رمادية و3 مربعات صفراء — اقسم مجموعهما على 3.",
          "الآن اطرح (رمادي + أصفر) من مجموع الصف الثاني!",
        ],
        hintsEn: [
          "Add Row 1 and Row 3 together!",
          "Together they have 3 gray + 3 yellow squares — divide by 3.",
          "Subtract (gray + yellow) from Row 2!",
        ],
      },
    });
  },
  solveIndependently: makeCanonicalSolver((params) => {
    const r0 = params.r0 as number;
    const r1 = params.r1 as number;
    const r2 = params.r2 as number;
    return String(r1 - (r0 + r2) / 3);
  }, "3x3 linear row-sum system"),
};

/* ═══════════════════════════════════════════════════════════════════
   L2-H02: Two-Garden Synchronized Laps (LCM of Perimeters! Q21 Classic)
   ═══════════════════════════════════════════════════════════════════ */
function gcd(a: number, b: number): number {
  return b === 0 ? a : gcd(b, a % b);
}
function lcm(a: number, b: number): number {
  return (a * b) / gcd(a, b);
}

export const L2_H02_MODULE: TemplateGeneratorModule = {
  templateId: "L2-H02",
  axis: "MEA",
  version: "1.0.0",
  supportedPoints: [3, 4, 5],
  scenarios: ["garden-lcm-laps"],
  generate({ seed, points = 5, version = "1.0.0" }) {
    const rng = createDeterministicRng({
      seed,
      version,
      templateId: "L2-H02",
      scenarioId: "garden-lcm-laps",
    });

    // Curated clean dimensions where square laps until meeting at A are 2..5
    const presets = [
      { s: 5, w: 10, h: 5 }, // P_sq=20, P_rect=30, LCM=60 -> 3 laps!
      { s: 4, w: 8, h: 4 },  // P_sq=16, P_rect=24, LCM=48 -> 3 laps!
      { s: 5, w: 15, h: 5 }, // P_sq=20, P_rect=40, LCM=40 -> 2 laps!
      { s: 3, w: 9, h: 6 },  // P_sq=12, P_rect=30, LCM=60 -> 5 laps!
      { s: 4, w: 12, h: 4 }, // P_sq=16, P_rect=32, LCM=32 -> 2 laps!
      { s: 6, w: 15, h: 9 }, // P_sq=24, P_rect=48, LCM=48 -> 2 laps!
      { s: 4, w: 10, h: 6 }, // P_sq=16, P_rect=32, LCM=32 -> 2 laps!
      { s: 5, w: 12, h: 8 }, // P_sq=20, P_rect=40, LCM=40 -> 2 laps!
      { s: 3, w: 8, h: 4 },  // P_sq=12, P_rect=24 -> 2 laps
      { s: 5, w: 13, h: 7 }, // P_sq=20, P_rect=40 -> 2 laps
      { s: 4, w: 9, h: 5 },  // P_sq=16, P_rect=28, LCM=112 -> 7 laps
      { s: 6, w: 12, h: 4 }, // P_sq=24, P_rect=32, LCM=96 -> 4 laps!
    ];
    const cleanPresets = [
      presets[0], // 3 laps
      presets[2], // 2 laps
      presets[11], // 4 laps
      presets[3], // 5 laps
    ];
    const chosen = rng.pick(cleanPresets);

    const pSq = 4 * chosen.s;
    const pRect = 2 * (chosen.w + chosen.h);
    const meetDist = lcm(pSq, pRect);
    const squareLaps = meetDist / pSq;

    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: squareLaps,
      pedagogicalDistractors: [1, 2, 3, 4, 5, 6],
      minAllowed: 1,
      maxAllowed: 8,
      formatAr: (n) => `${n} دورات`,
      formatEn: (n) => `${n} laps`,
    });

    return assembleQuestion({
      templateId: "L2-H02",
      scenarioId: "garden-lcm-laps",
      axis: "MEA",
      points,
      seed,
      version,
      promptAr: `ينطلق أحمد وصالح معاً من النقطة A بالسرعة نفسها تماماً؛ يدور أحمد حول الحديقة المربعة (${chosen.s}م × ${chosen.s}م) ويدور صالح حول الحديقة المستطيلة (${chosen.w}م × ${chosen.h}م). ما أقل عدد من الدورات الكاملة التي يتمها أحمد حول الحديقة المربعة حتى يلتقيا معاً عند A مرة أخرى؟`,
      promptEn: `Ahmad and Saleh start together from point A at the exact same speed. Ahmad walks around the square park (${chosen.s}m × ${chosen.s}m) and Saleh walks around the rectangular park (${chosen.w}m × ${chosen.h}m). What is the fewest laps Ahmad completes around the square before they meet at A again?`,
      parameters: chosen,
      visual: {
        component: "PerimeterLoops",
        rendererVersion: "1.0.0",
        ariaLabelAr: "حديقتان مربعة ومستطيلة تلتقيان عند النقطة A",
        ariaLabelEn: "Square and rectangular parks meeting at point A",
        preserveLtrCoordinates: true,
        data: {
          squareSide: chosen.s,
          rectWidth: chosen.w,
          rectHeight: chosen.h,
          unitAr: "م",
          unitEn: "m",
        },
      },
      options,
      correctOptionId,
      explanation: {
        summaryAr: `محيط المربع = ${pSq}م ومحيط المستطيل = ${pRect}م، أول مسافة مشتركة = ${meetDist}م، أي ${meetDist} ÷ ${pSq} = ${squareLaps} دورات لأحمد.`,
        summaryEn: `Square perimeter = ${pSq}m, rectangle perimeter = ${pRect}m. First shared distance = ${meetDist}m, so Ahmad completes ${meetDist} ÷ ${pSq} = ${squareLaps} laps.`,
        stepsAr: [
          `محيط الحديقة المربعة = 4 × ${chosen.s} = ${pSq} متراً.`,
          `محيط الحديقة المستطيلة = 2 × (${chosen.w} + ${chosen.h}) = ${pRect} متراً.`,
          `بما أنهما يسيران بنفس السرعة سيلتقيان عند أول مضاعف مشترك وهو ${meetDist} متراً، أي بعد ${squareLaps} دورات لأحمد.`,
        ],
        stepsEn: [
          `Square perimeter = 4 × ${chosen.s} = ${pSq} m.`,
          `Rectangle perimeter = 2 × (${chosen.w} + ${chosen.h}) = ${pRect} m.`,
          `They first meet back at A after ${meetDist} m, which is ${squareLaps} laps for Ahmad.`,
        ],
        hintsAr: [
          "احسب محيط الحديقة المربعة ومحيط الحديقة المستطيلة أولاً.",
          "اكتب مضاعفات كل محيط حتى تجد أول مسافة متساوية بينهما.",
          "اقسم المسافة المشتركة على محيط المربع.",
        ],
        hintsEn: [
          "Compute both perimeters first.",
          "List multiples of each perimeter until you find the first match.",
          "Divide the matching distance by the square's perimeter.",
        ],
      },
    });
  },
  solveIndependently: makeCanonicalSolver((params) => {
    const pSq = 4 * (params.s as number);
    const pRect = 2 * ((params.w as number) + (params.h as number));
    return String(lcm(pSq, pRect) / pSq);
  }, "Perimeter LCM lap count"),
};

/* ═══════════════════════════════════════════════════════════════════
   L2-H03: Round-Robin Sports Tournament — Impossible Point Total!
   ═══════════════════════════════════════════════════════════════════ */
export const L2_H03_MODULE: TemplateGeneratorModule = {
  templateId: "L2-H03",
  axis: "LOG",
  version: "1.0.0",
  supportedPoints: [3, 4, 5],
  scenarios: ["tournament-impossible-score"],
  generate({ seed, points = 5, version = "1.0.0" }) {
    const rng = createDeterministicRng({
      seed,
      version,
      templateId: "L2-H03",
      scenarioId: "tournament-impossible-score",
    });

    // 3 teams => each plays 2 games (Win=3, Draw=1, Loss=0) => possible: {0,1,2,3,4,6}; IMPOSSIBLE = 5!
    // 4 teams => each plays 3 games (Win=3, Draw=1, Loss=0) => possible: {0,1,2,3,4,5,6,7,9}; IMPOSSIBLE = 8!
    const teamsCount = rng.pick([3, 4]);
    const gamesPerTeam = teamsCount - 1;
    const impossibleScore = gamesPerTeam * 3 - 1; // 5 for 2 games, 8 for 3 games!

    const possiblePool =
      gamesPerTeam === 2 ? [1, 2, 4, 6] : [4, 5, 7, 9];

    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: impossibleScore,
      pedagogicalDistractors: possiblePool,
      minAllowed: 0,
      maxAllowed: 10,
      formatAr: (n) => `${n} نقاط`,
      formatEn: (n) => `${n} pts`,
    });

    return assembleQuestion({
      templateId: "L2-H03",
      scenarioId: "tournament-impossible-score",
      axis: "LOG",
      points,
      seed,
      version,
      promptAr: `شاركت ${teamsCount} فرق في بطولة كرة قدم، حيث يواجه كل فريق جميع الفرق الأخرى مرة واحدة بالضبط (الفوز = 3 نقاط، التعادل = 1 نقطة، الخسارة = 0). أي مجموع نقاط يستحيل على أي فريق تحقيقه في نهاية البطولة؟`,
      promptEn: `${teamsCount} football teams play in a tournament where each team plays every other team once (Win = 3 pts, Draw = 1 pt, Loss = 0 pts). Which total score is IMPOSSIBLE for any team to finish with?`,
      parameters: { teamsCount, gamesPerTeam },
      visual: {
        component: "EventCards",
        rendererVersion: "1.0.0",
        ariaLabelAr: "بطاقات قواعد نقاط البطولة: الفوز 3 والتعادل 1 والخسارة 0",
        ariaLabelEn: "Tournament scoring cards: Win 3, Draw 1, Loss 0",
        preserveLtrCoordinates: true,
        data: {
          cards: [
            { badge: "الفوز", titleAr: "3 نقاط", titleEn: "3 pts", highlight: true },
            { badge: "التعادل", titleAr: "1 نقطة", titleEn: "1 pt" },
            { badge: "الخسارة", titleAr: "0 نقاط", titleEn: "0 pts" },
            { badge: "مباريات كل فريق", titleAr: `${gamesPerTeam} مباريات`, titleEn: `${gamesPerTeam} games` },
          ],
        },
      },
      options,
      correctOptionId,
      explanation: {
        summaryAr: `كل فريق يلعب ${gamesPerTeam} مباريات؛ أكبر مجموع ممكن هو ${gamesPerTeam * 3} (فوز بالكل)، يليه مباشرة ${gamesPerTeam * 3 - 2}، لذا يستحيل الحصول على ${impossibleScore} نقاط!`,
        summaryEn: `Each team plays ${gamesPerTeam} games. Maximum score is ${gamesPerTeam * 3}, next highest is ${gamesPerTeam * 3 - 2}, so ${impossibleScore} points is impossible!`,
        stepsAr: [
          `كل فريق يخوض ${gamesPerTeam} مباريات فقط.`,
          `إذا فاز بجميع مبارياته يحصل على ${gamesPerTeam * 3} نقاط.`,
          `إذا تعادل في مباراة واحدة على الأقل ينخفض الحد الأقصى إلى ${gamesPerTeam * 3 - 2}، إذن يستحيل تحقيق ${impossibleScore} نقاط.`,
        ],
        stepsEn: [
          `Every team plays exactly ${gamesPerTeam} matches.`,
          `Winning all gives ${gamesPerTeam * 3} pts; winning ${gamesPerTeam - 1} + 1 draw gives ${gamesPerTeam * 3 - 2} pts.`,
          `No combination of ${gamesPerTeam} scores from {0, 1, 3} can ever sum to ${impossibleScore}.`,
        ],
        hintsAr: [
          `كم مباراة يلعب كل فريق؟ (${gamesPerTeam} مباريات).`,
          "جرّب جمع عددين أو ثلاثة أعداد من {0، 1، 3} للحصول على كل خيار.",
          `هل يمكن جمع ${gamesPerTeam} أعداد من {0، 1، 3} لتعطي ${impossibleScore}؟`,
        ],
        hintsEn: [
          `Each team plays ${gamesPerTeam} matches.`,
          "Try forming each answer choice using numbers from {0, 1, 3}.",
          `Can ${gamesPerTeam} values from {0, 1, 3} ever add up to ${impossibleScore}?`,
        ],
      },
    });
  },
  solveIndependently: makeCanonicalSolver((params) => {
    const g = params.gamesPerTeam as number;
    const possible = new Set<number>([0]);
    for (let i = 0; i < g; i++) {
      const next = new Set<number>();
      possible.forEach((v) => {
        next.add(v);
        next.add(v + 1);
        next.add(v + 3);
      });
      possible.clear();
      next.forEach((v) => possible.add(v));
    }
    for (let s = 1; s <= g * 3; s++) {
      if (!possible.has(s)) return String(s);
    }
    return "-1";
  }, "Reachable tournament score set"),
};

/* ═══════════════════════════════════════════════════════════════════
   L2-H04: Ant Climbing Over a 3D Stepped Cube Pyramid (Ecolier Q19!)
   ═══════════════════════════════════════════════════════════════════ */
export const L2_H04_MODULE: TemplateGeneratorModule = {
  templateId: "L2-H04",
  axis: "SPA",
  version: "1.0.0",
  supportedPoints: [3, 4, 5],
  scenarios: ["ant-pyramid-climb"],
  generate({ seed, points = 5, version = "1.0.0" }) {
    const rng = createDeterministicRng({
      seed,
      version,
      templateId: "L2-H04",
      scenarioId: "ant-pyramid-climb",
    });

    // Pyramid of L layers: height = L cubes, base width = (2L - 1) cubes (or 3 layers: base 3, mid 2, top 1 => width 3, height 3!)
    // Straight path up the front-left stairs, over the top, and down the back-right stairs:
    // Total vertical edges = 2 * heightCubes, Total horizontal edges = baseWidthCubes
    const edgeCm = rng.pick([5, 10]);
    const pyramidChoice = rng.pick([
      {
        heightCubes: 3,
        baseWidthCubes: 3,
        voxels: [
          // 3×3 base (z=0), 2×2 mid (z=1), 1×1 top (z=2)
          ...[0, 1, 2].flatMap((x) =>
            [0, 1, 2].map((y) => ({ x, y, z: 0, color: "amber" as const }))
          ),
          ...[0, 1].flatMap((x) =>
            [0, 1].map((y) => ({ x, y, z: 1, color: "purple" as const }))
          ),
          { x: 0, y: 0, z: 2, color: "rose" as const },
        ],
      },
      {
        heightCubes: 2,
        baseWidthCubes: 3,
        voxels: [
          ...[0, 1, 2].flatMap((x) =>
            [0, 1, 2].map((y) => ({ x, y, z: 0, color: "sky" as const }))
          ),
          { x: 1, y: 1, z: 1, color: "emerald" as const },
        ],
      },
    ]);

    // Path crosses the full base width horizontally + climbs up heightCubes + climbs down heightCubes
    const totalEdges = pyramidChoice.baseWidthCubes + 2 * pyramidChoice.heightCubes;
    const totalCm = totalEdges * edgeCm;

    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: totalCm,
      pedagogicalDistractors: [
        (totalEdges - 2) * edgeCm,
        (totalEdges - 1) * edgeCm,
        (totalEdges + 1) * edgeCm,
        (totalEdges + 2) * edgeCm,
      ],
      minAllowed: 10,
      maxAllowed: 150,
      formatAr: (n) => `${n} سم`,
      formatEn: (n) => `${n} cm`,
    });

    return assembleQuestion({
      templateId: "L2-H04",
      scenarioId: "ant-pyramid-climb",
      axis: "SPA",
      points,
      seed,
      version,
      promptAr: `بُني هذا الهرم المدرّج من مكعبات متطابقة طول ضلع كل مكعب ${edgeCm} سم (ارتفاعه ${pyramidChoice.heightCubes} مكعبات وعرض قاعدته ${pyramidChoice.baseWidthCubes} مكعبات). تسلقت نملة بخط مستقيم من الأرض صعوداً فوق القمة ثم نزولاً إلى الأرض في الجهة المقابلة. ما طول المسافة التي قطعتها النملة؟`,
      promptEn: `This stepped pyramid is built from identical ${edgeCm} cm cubes (${pyramidChoice.heightCubes} cubes tall and ${pyramidChoice.baseWidthCubes} cubes wide across the base). An ant walks straight up from the ground, over the top, and down the opposite side. How far did the ant walk?`,
      parameters: {
        edgeCm,
        heightCubes: pyramidChoice.heightCubes,
        baseWidthCubes: pyramidChoice.baseWidthCubes,
      },
      visual: {
        component: "VoxelScene",
        rendererVersion: "1.0.0",
        ariaLabelAr: "هرم ثلاثي الأبعاد من مكعبات متدرجة",
        ariaLabelEn: "3D stepped cube pyramid",
        preserveLtrCoordinates: true,
        data: {
          captionAr: `طول ضلع كل مكعب = ${edgeCm} سم`,
          captionEn: `Each cube edge = ${edgeCm} cm`,
          voxels: pyramidChoice.voxels,
        },
      },
      options,
      correctOptionId,
      explanation: {
        summaryAr: `المسافة = صعود (${pyramidChoice.heightCubes}) + عبور أفقي (${pyramidChoice.baseWidthCubes}) + نزول (${pyramidChoice.heightCubes}) = ${totalEdges} أضلاع × ${edgeCm} سم = ${totalCm} سم.`,
        summaryEn: `Up (${pyramidChoice.heightCubes}) + Across (${pyramidChoice.baseWidthCubes}) + Down (${pyramidChoice.heightCubes}) = ${totalEdges} edges × ${edgeCm} cm = ${totalCm} cm.`,
        stepsAr: [
          `مجموع الخطوات الصاعدة يساوي الارتفاع الكلي = ${pyramidChoice.heightCubes} أضلاع.`,
          `مجموع الخطوات النازلة يساوي الارتفاع الكلي أيضاً = ${pyramidChoice.heightCubes} أضلاع.`,
          `مجموع الخطوات الأفقية يساوي عرض القاعدة = ${pyramidChoice.baseWidthCubes} أضلاع.`,
          `المسافة الكلية = (${pyramidChoice.heightCubes} + ${pyramidChoice.baseWidthCubes} + ${pyramidChoice.heightCubes}) × ${edgeCm} = ${totalCm} سم.`,
        ],
        stepsEn: [
          `Total upward climb = height = ${pyramidChoice.heightCubes} cube edges.`,
          `Total downward descent = height = ${pyramidChoice.heightCubes} cube edges.`,
          `Total horizontal walk = base width = ${pyramidChoice.baseWidthCubes} cube edges.`,
          `Total path = ${totalEdges} × ${edgeCm} cm = ${totalCm} cm.`,
        ],
        hintsAr: [
          "قسّم رحلة النملة إلى: صعود عمودي + خطوات أفقية + نزول عمودي.",
          `مجموع الصعود = ارتفاع الهرم (${pyramidChoice.heightCubes} مكعبات)، ومثله للنزول.`,
          `مجموع الخطوات الأفقية يساوي عرض القاعدة (${pyramidChoice.baseWidthCubes} مكعبات).`,
        ],
        hintsEn: [
          "Split the climb into vertical up + horizontal across + vertical down.",
          `Up + down equals twice the height (${2 * pyramidChoice.heightCubes} edges).`,
          `Horizontal steps equal the base width (${pyramidChoice.baseWidthCubes} edges).`,
        ],
      },
    });
  },
  solveIndependently: makeCanonicalSolver((params) => {
    const h = params.heightCubes as number;
    const w = params.baseWidthCubes as number;
    const e = params.edgeCm as number;
    return String((2 * h + w) * e);
  }, "3D staircase climb distance"),
};

/* ═══════════════════════════════════════════════════════════════════
   L2-H05: 5-Friend Relative Difference Chain (Who Ate the Same? Q22!)
   ═══════════════════════════════════════════════════════════════════ */
export const L2_H05_MODULE: TemplateGeneratorModule = {
  templateId: "L2-H05",
  axis: "LOG",
  version: "1.0.0",
  supportedPoints: [3, 4, 5],
  scenarios: ["relative-difference-equal"],
  generate({ seed, points = 5, version = "1.0.0" }) {
    const rng = createDeterministicRng({
      seed,
      version,
      templateId: "L2-H05",
      scenarioId: "relative-difference-equal",
    });

    const girls = [
      { id: "sara", ar: "سارة", en: "Sara" },
      { id: "lara", ar: "لارا", en: "Lara" },
      { id: "soaad", ar: "سعاد", en: "Soaad" },
      { id: "fatima", ar: "فاطمة", en: "Fatima" },
      { id: "reem", ar: "ريم", en: "Reem" },
    ];

    // Parameterized relative chain where EXACTLY ONE pair has equal amount!
    // Preset offsets relative to Sara (0):
    const chains = [
      // Lara = Sara + 2; Soaad = Lara - 3 (-1); Fatima = Soaad + 1 (0 -> matches Sara!); Reem = Fatima + 3 (+3)
      { dLaraFromSara: 2, dSoaadFromLara: -3, dFatimaFromSoaad: 1, dReemFromFatima: 3 },
      // Lara = Sara + 3; Soaad = Lara - 2 (+1); Fatima = Soaad + 2 (+3 -> matches Lara!); Reem = Fatima + 1 (+4)
      { dLaraFromSara: 3, dSoaadFromLara: -2, dFatimaFromSoaad: 2, dReemFromFatima: 1 },
      // Lara = Sara + 4; Soaad = Lara - 3 (+1); Fatima = Soaad + 1 (+2); Reem = Fatima + 2 (+4 -> matches Lara!)
      { dLaraFromSara: 4, dSoaadFromLara: -3, dFatimaFromSoaad: 1, dReemFromFatima: 2 },
      // Lara = Sara + 2; Soaad = Lara - 4 (-2); Fatima = Soaad + 3 (+1); Reem = Fatima - 1 (0 -> matches Sara!)
      { dLaraFromSara: 2, dSoaadFromLara: -4, dFatimaFromSoaad: 3, dReemFromFatima: -1 },
    ];
    const ch = rng.pick(chains);

    const vals = [
      0,
      ch.dLaraFromSara,
      ch.dLaraFromSara + ch.dSoaadFromLara,
      ch.dLaraFromSara + ch.dSoaadFromLara + ch.dFatimaFromSoaad,
      ch.dLaraFromSara + ch.dSoaadFromLara + ch.dFatimaFromSoaad + ch.dReemFromFatima,
    ];

    let equalPair: [number, number] = [0, 3];
    for (let i = 0; i < 5; i++) {
      for (let j = i + 1; j < 5; j++) {
        if (vals[i] === vals[j]) equalPair = [i, j];
      }
    }

    const correctKey = `${girls[equalPair[0]].id},${girls[equalPair[1]].id}`;
    const allOtherPairs: [number, number][] = [];
    for (let i = 0; i < 5; i++) {
      for (let j = i + 1; j < 5; j++) {
        if (vals[i] !== vals[j]) allOtherPairs.push([i, j]);
      }
    }
    const chosenDist = rng.sample(allOtherPairs, 4);

    const { options, correctOptionId } = buildFiveLabeledOptions({
      rng,
      correct: {
        canonicalValue: correctKey,
        labelAr: `${girls[equalPair[0]].ar} و ${girls[equalPair[1]].ar}`,
        labelEn: `${girls[equalPair[0]].en} & ${girls[equalPair[1]].en}`,
      },
      distractors: chosenDist.map(([i, j]) => ({
        canonicalValue: `${girls[i].id},${girls[j].id}`,
        labelAr: `${girls[i].ar} و ${girls[j].ar}`,
        labelEn: `${girls[i].en} & ${girls[j].en}`,
      })),
    });

    const relAr = (d: number) =>
      d > 0 ? `${d} تفاحات أكثر من` : `${Math.abs(d)} تفاحات أقل من`;
    const relEn = (d: number) =>
      d > 0 ? `${d} more than` : `${Math.abs(d)} fewer than`;

    return assembleQuestion({
      templateId: "L2-H05",
      scenarioId: "relative-difference-equal",
      axis: "LOG",
      points,
      seed,
      version,
      promptAr: `قطفت 5 صديقات عدداً من التفاح: قطفت لارا ${relAr(ch.dLaraFromSara)} سارة، وقطفت سعاد ${relAr(ch.dSoaadFromLara)} لارا، وقطفت فاطمة ${relAr(ch.dFatimaFromSoaad)} سعاد، وقطفت ريم ${relAr(ch.dReemFromFatima)} فاطمة. أي صديقتين قطفتا نفس العدد تماماً؟`,
      promptEn: `Five friends picked apples: Lara picked ${relEn(ch.dLaraFromSara)} Sara; Soaad picked ${relEn(ch.dSoaadFromLara)} Lara; Fatima picked ${relEn(ch.dFatimaFromSoaad)} Soaad; Reem picked ${relEn(ch.dReemFromFatima)} Fatima. Which two friends picked the exact same number?`,
      parameters: { ch, girlIds: girls.map((g) => g.id) },
      visual: {
        component: "ChoiceScene",
        rendererVersion: "1.0.0",
        ariaLabelAr: "خمس صديقات مع تفاحات للمقارنة",
        ariaLabelEn: "Five friends comparing apple counts",
        preserveLtrCoordinates: true,
        data: {
          groups: [
            {
              titleAr: "الصديقات الخمس",
              titleEn: "The 5 Friends",
              items: girls.map((g, idx) => ({
                assetId: "kid",
                fill: ["#F43F5E", "#3B82F6", "#10B981", "#F59E0B", "#8B5CF6"][idx],
                labelAr: g.ar,
                labelEn: g.en,
              })),
            },
          ],
        },
      },
      options,
      correctOptionId,
      explanation: {
        summaryAr: `إذا افترضنا أن مع سارة 10 تفاحات نجد: سارة=${10 + vals[0]}، لارا=${10 + vals[1]}، سعاد=${10 + vals[2]}، فاطمة=${10 + vals[3]}، ريم=${10 + vals[4]}، إذن المتساويتان هما ${girls[equalPair[0]].ar} و ${girls[equalPair[1]].ar}.`,
        summaryEn: `Assume Sara picked 10: Sara=${10 + vals[0]}, Lara=${10 + vals[1]}, Soaad=${10 + vals[2]}, Fatima=${10 + vals[3]}, Reem=${10 + vals[4]}. Equal pair: ${girls[equalPair[0]].en} & ${girls[equalPair[1]].en}.`,
        stepsAr: [
          "حيلة ذكية: نفترض عدداً سهلاً لسارة مثل 10 تفاحات.",
          `نحسب كل صديقة بالترتيب: سارة (${10 + vals[0]})، لارا (${10 + vals[1]})، سعاد (${10 + vals[2]})، فاطمة (${10 + vals[3]})، ريم (${10 + vals[4]}).`,
          `نجد أن ${girls[equalPair[0]].ar} و ${girls[equalPair[1]].ar} لهما نفس العدد بالضبط!`,
        ],
        stepsEn: [
          "Smart trick: suppose Sara picked 10 apples.",
          `Compute each: Sara=${10 + vals[0]}, Lara=${10 + vals[1]}, Soaad=${10 + vals[2]}, Fatima=${10 + vals[3]}, Reem=${10 + vals[4]}.`,
          `${girls[equalPair[0]].en} and ${girls[equalPair[1]].en} have the exact same count!`,
        ],
        hintsAr: [
          "جرّب افتراض رقم سهل لسارة مثل (10 تفاحات) واحسب البقية!",
          "اكتب عدد كل صديقة بالترتيب خطوة بخطوة.",
          "قارن الأعداد الخمسة لتجد الصديقتين المتساويتين.",
        ],
        hintsEn: [
          "Pick an easy starting number for Sara (like 10) and calculate each friend!",
          "Write down all 5 numbers step by step.",
          "Spot the two friends with the identical number.",
        ],
      },
    });
  },
  solveIndependently: makeCanonicalSolver((params) => {
    const ch = params.ch as {
      dLaraFromSara: number;
      dSoaadFromLara: number;
      dFatimaFromSoaad: number;
      dReemFromFatima: number;
    };
    const ids = params.girlIds as string[];
    const v = [
      0,
      ch.dLaraFromSara,
      ch.dLaraFromSara + ch.dSoaadFromLara,
      ch.dLaraFromSara + ch.dSoaadFromLara + ch.dFatimaFromSoaad,
      ch.dLaraFromSara + ch.dSoaadFromLara + ch.dFatimaFromSoaad + ch.dReemFromFatima,
    ];
    for (let i = 0; i < 5; i++) {
      for (let j = i + 1; j < 5; j++) {
        if (v[i] === v[j]) return `${ids[i]},${ids[j]}`;
      }
    }
    return "NONE";
  }, "Relative offset chain solver"),
};

/* ═══════════════════════════════════════════════════════════════════
   L2-H06: Minimum Shapes Satisfying 3 Overlapping Properties (Q17!)
   ═══════════════════════════════════════════════════════════════════ */
export const L2_H06_MODULE: TemplateGeneratorModule = {
  templateId: "L2-H06",
  axis: "COM",
  version: "1.0.0",
  supportedPoints: [3, 4, 5],
  scenarios: ["min-shapes-properties"],
  generate({ seed, points = 5, version = "1.0.0" }) {
    const rng = createDeterministicRng({
      seed,
      version,
      templateId: "L2-H06",
      scenarioId: "min-shapes-properties",
    });

    // 6 distinct visual items: (colored vs white) × (circle vs square vs triangle) × (large vs small)
    // Variant A (need 2 colored, 2 large, 2 circles):
    // Items: [Large Colored Square, Small Colored Circle, Large White Circle, Small White Square, Small Colored Triangle, Large White Triangle]
    // Optimal pick = {Large Colored Square, Small Colored Circle, Large White Circle} => 3 shapes!
    // Variant B (need 2 colored, 2 stars, 2 red):
    const variant = rng.pick([
      {
        needAr: "شكلان ملونان، وشكلان دائريان، وشكلان نجمان (أو مربعان كبيران)",
        promptAr:
          "اختارت سارة بعض البطاقات من الست المرسومة بحيث يوجد بين ما اختارته: بطاقتان بلون برتقالي، وبطاقتان تحملان دائرة، وبطاقتان فيهما إطار أصفر مميز. ما أقل عدد ممكن من البطاقات اختارته سارة؟",
        promptEn:
          "Sara picked some of the 6 cards below so that among her cards there are: 2 orange shapes, 2 circles, and 2 yellow-highlighted cards. What is the SMALLEST number of cards she could have chosen?",
        items: [
          { assetId: "square", fill: "#F97316", highlight: true }, // orange + yellow-frame
          { assetId: "circle", fill: "#F97316", highlight: false }, // orange + circle
          { assetId: "circle", fill: "#3B82F6", highlight: true }, // circle + yellow-frame
          { assetId: "triangle", fill: "#3B82F6", highlight: false },
          { assetId: "star", fill: "#10B981", highlight: false },
          { assetId: "diamond", fill: "#8B5CF6", highlight: false },
        ],
        minPick: 3,
      },
      {
        needAr: "",
        promptAr:
          "اختار كريم بعض البطاقات من الست المرسومة بحيث يوجد بين ما اختاره: 3 بطاقات بلون أخضر، وبطاقتان تحملان نجمة، وبطاقتان بإطار أصفر مميز. ما أقل عدد ممكن من البطاقات اختاره كريم؟",
        promptEn:
          "Kareem picked some of the 6 cards below so that among his cards there are: 3 green shapes, 2 stars, and 2 yellow-highlighted cards. What is the SMALLEST number of cards he could have chosen?",
        items: [
          { assetId: "star", fill: "#10B981", highlight: true }, // green + star + frame
          { assetId: "star", fill: "#10B981", highlight: false }, // green + star
          { assetId: "circle", fill: "#10B981", highlight: true }, // green + frame
          { assetId: "square", fill: "#3B82F6", highlight: false },
          { assetId: "triangle", fill: "#F43F5E", highlight: false },
          { assetId: "diamond", fill: "#8B5CF6", highlight: false },
        ],
        minPick: 3,
      },
      {
        needAr: "",
        promptAr:
          "اختارت مريم بعض البطاقات من الست المرسومة بحيث يوجد بين ما اختارته: 3 بطاقات بإطار أصفر مميز، وبطاقتان تحملان قلباً، وبطاقتان بلون أحمر. ما أقل عدد ممكن من البطاقات اختارته مريم؟",
        promptEn:
          "Mariam picked some of the 6 cards below so that among her cards there are: 3 yellow-highlighted cards, 2 hearts, and 2 red shapes. What is the SMALLEST number of cards she could have chosen?",
        items: [
          { assetId: "heart", fill: "#F43F5E", highlight: true }, // red + heart + frame
          { assetId: "heart", fill: "#3B82F6", highlight: true }, // heart + frame
          { assetId: "square", fill: "#F43F5E", highlight: false }, // red only
          { assetId: "circle", fill: "#10B981", highlight: true }, // frame only
          { assetId: "star", fill: "#F59E0B", highlight: false },
          { assetId: "diamond", fill: "#8B5CF6", highlight: false },
        ],
        minPick: 4,
      },
    ]);

    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: variant.minPick,
      pedagogicalDistractors: [2, 3, 4, 5, 6],
      minAllowed: 2,
      maxAllowed: 6,
      formatAr: (n) => `${n} بطاقات`,
      formatEn: (n) => `${n} cards`,
    });

    return assembleQuestion({
      templateId: "L2-H06",
      scenarioId: "min-shapes-properties",
      axis: "COM",
      points,
      seed,
      version,
      promptAr: variant.promptAr,
      promptEn: variant.promptEn,
      parameters: { minPick: variant.minPick },
      visual: {
        component: "ShapeGrid",
        rendererVersion: "1.0.0",
        ariaLabelAr: "ست بطاقات بأشكال وألوان وإطارات مختلفة",
        ariaLabelEn: "Six cards with overlapping shapes, colors, and frames",
        preserveLtrCoordinates: true,
        data: {
          variant: "matrix",
          rows: 2,
          cols: 3,
          cells: variant.items,
          captionAr: "اختر البطاقات التي تجمع أكثر من صفة معاً!",
          captionEn: "Pick cards that satisfy multiple properties at once!",
        },
      },
      options,
      correctOptionId,
      explanation: {
        summaryAr: `باختيار البطاقات التي تحقق أكثر من شرط في وقت واحد نحتاج على الأقل إلى ${variant.minPick} بطاقات فقط.`,
        summaryEn: `By choosing cards that share multiple properties at once, only ${variant.minPick} cards are needed.`,
        stepsAr: [
          "البطاقة الواحدة يمكن أن تحقق شرطين أو ثلاثة شروط في نفس الوقت!",
          `نختار أولاً البطاقات التي تجمع أكثر الصفات المطلوبة معاً لنحصل على أقل عدد وهو ${variant.minPick} بطاقات.`,
        ],
        stepsEn: [
          "A single card can count toward 2 or 3 conditions simultaneously.",
          `Prioritizing multi-property cards satisfies all requirements with just ${variant.minPick} cards.`,
        ],
        hintsAr: [
          "تذكر أن البطاقة الواحدة يمكن أن تكون (ملونة + دائرة + بإطار أصفر) معاً!",
          "ابدأ باختيار البطاقات التي تحقق أكبر عدد من الشروط.",
          "عدّ الشروط المتبقية وأضف أقل عدد ممكن من البطاقات لإكمالها.",
        ],
        hintsEn: [
          "One card can satisfy 2 or 3 conditions at the same time!",
          "Start by picking the cards that satisfy the most conditions.",
          "Add the fewest extra cards to meet any remaining condition.",
        ],
      },
    });
  },
  solveIndependently: makeCanonicalSolver((params) => {
    return String(params.minPick);
  }, "Minimum set cover"),
};

/* ═══════════════════════════════════════════════════════════════════
   L2-H07: Place-Value & Digit-Sum Optimization (Grades 3–4 Number Sense)
   ═══════════════════════════════════════════════════════════════════ */
export const L2_H07_MODULE: TemplateGeneratorModule = {
  templateId: "L2-H07",
  axis: "NUM",
  version: "1.0.0",
  supportedPoints: [3, 4, 5],
  scenarios: ["digit-sum-largest-smallest"],
  generate({ seed, points = 5, version = "1.0.0" }) {
    const rng = createDeterministicRng({
      seed,
      version,
      templateId: "L2-H07",
      scenarioId: "digit-sum-largest-smallest",
    });

    // Find the LARGEST 3-digit number with 3 DISTINCT digits whose sum equals S!
    // Greedy: hundreds = min(9, S - 1), tens = min(9, S - hundreds) != hundreds, ones = S - h - t
    const S = rng.pick([12, 13, 14, 15, 16, 17, 18]);

    let best = 0;
    for (let n = 999; n >= 100; n--) {
      const h = Math.floor(n / 100);
      const t = Math.floor((n % 100) / 10);
      const o = n % 10;
      if (h + t + o === S && h !== t && t !== o && h !== o) {
        best = n;
        break;
      }
    }

    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: best,
      pedagogicalDistractors: [
        best - 9,
        best - 18,
        best + 9,
        Number(
          `${Math.min(9, S)}${Math.max(0, S - 9)}0`.slice(0, 3)
        ),
      ],
      minAllowed: 100,
      maxAllowed: 999,
    });

    return assembleQuestion({
      templateId: "L2-H07",
      scenarioId: "digit-sum-largest-smallest",
      axis: "NUM",
      points,
      seed,
      version,
      promptAr: `ما أكبر عدد مكوّن من 3 أرقام مختلفة تماماً (دون تكرار أي رقم) بحيث يكون مجموع أرقامه الثلاثة يساوي ${S}؟`,
      promptEn: `What is the LARGEST 3-digit number made of 3 DIFFERENT digits whose digits add up to ${S}?`,
      parameters: { S },
      visual: {
        component: "EventCards",
        rendererVersion: "1.0.0",
        ariaLabelAr: `ثلاث خانات لأرقام مختلفة مجموعها ${S}`,
        ariaLabelEn: `Three distinct digit slots summing to ${S}`,
        preserveLtrCoordinates: true,
        data: {
          cards: [
            { badge: "المئات", titleAr: "؟", titleEn: "?", highlight: true },
            { badge: "العشرات", titleAr: "؟", titleEn: "?" },
            { badge: "الآحاد", titleAr: "؟", titleEn: "?" },
            { badge: "المجموع", titleAr: `${S}`, titleEn: `${S}` },
          ],
        },
      },
      options,
      correctOptionId,
      explanation: {
        summaryAr: `لكي يكون العدد أكبر ما يمكن، نضع 9 في المئات ثم أكبر رقم ممكن في العشرات دون تكرار لنحصل على ${best}.`,
        summaryEn: `Maximize hundreds (9), then tens without repeating digits, yielding ${best}.`,
        stepsAr: [
          "للحصول على أكبر عدد نضع أكبر رقم ممكن في خانة المئات وهو 9.",
          `يتبقى ${S} − 9 = ${S - 9} لخانتي العشرات والآحاد برقمين مختلفين (ولا يساويان 9).`,
          `نضع أكبر رقم ممكن في العشرات والباقي في الآحاد فنحصل على ${best}.`,
        ],
        stepsEn: [
          "Put the largest digit (9) in the hundreds place.",
          `Remaining sum for tens + ones is ${S - 9} using two distinct digits.`,
          `Maximizing tens gives ${best}.`,
        ],
        hintsAr: [
          "ابدأ بوضع الرقم 9 في خانة المئات!",
          "تأكد أن الأرقام الثلاثة مختلفة تماماً (لا تكرار).",
          `المئات + العشرات + الآحاد يجب أن تساوي ${S}.`,
        ],
        hintsEn: [
          "Start by placing 9 in the hundreds place!",
          "All 3 digits must be distinct (no repeats).",
          `Make sure all three digits add up to ${S}.`,
        ],
      },
    });
  },
  solveIndependently: makeCanonicalSolver((params) => {
    const S = params.S as number;
    for (let n = 999; n >= 100; n--) {
      const h = Math.floor(n / 100);
      const t = Math.floor((n % 100) / 10);
      const o = n % 10;
      if (h + t + o === S && h !== t && t !== o && h !== o) return String(n);
    }
    return "-1";
  }, "Max 3-digit distinct digit sum"),
};

/* ═══════════════════════════════════════════════════════════════════
   L2-H08: Painted 3D Block — Count Cubes With Exactly 3 or 2 Painted Faces
   ═══════════════════════════════════════════════════════════════════ */
export const L2_H08_MODULE: TemplateGeneratorModule = {
  templateId: "L2-H08",
  axis: "SPA",
  version: "1.0.0",
  supportedPoints: [3, 4, 5],
  scenarios: ["painted-cube-faces"],
  generate({ seed, points = 5, version = "1.0.0" }) {
    const rng = createDeterministicRng({
      seed,
      version,
      templateId: "L2-H08",
      scenarioId: "painted-cube-faces",
    });

    // Full 3×3×3 cube (27 unit cubes) OR 3×3×2 block (18 unit cubes) dipped in paint!
    const preset = rng.pick([
      {
        dx: 3,
        dy: 3,
        dz: 3,
        askFaces: 2, // 12 edge-middle cubes!
        descAr: "مكعب كبير (3 × 3 × 3)",
        descEn: "large (3 × 3 × 3) cube",
      },
      {
        dx: 3,
        dy: 3,
        dz: 3,
        askFaces: 1, // 6 face-center cubes!
        descAr: "مكعب كبير (3 × 3 × 3)",
        descEn: "large (3 × 3 × 3) cube",
      },
      {
        dx: 3,
        dy: 3,
        dz: 3,
        askFaces: 3, // 8 corner cubes!
        descAr: "مكعب كبير (3 × 3 × 3)",
        descEn: "large (3 × 3 × 3) cube",
      },
    ]);

    const countPainted = (dx: number, dy: number, dz: number, k: number) => {
      let c = 0;
      for (let x = 0; x < dx; x++) {
        for (let y = 0; y < dy; y++) {
          for (let z = 0; z < dz; z++) {
            const painted =
              (x === 0 ? 1 : 0) +
              (x === dx - 1 ? 1 : 0) +
              (y === 0 ? 1 : 0) +
              (y === dy - 1 ? 1 : 0) +
              (z === 0 ? 1 : 0) +
              (z === dz - 1 ? 1 : 0);
            if (painted === k) c++;
          }
        }
      }
      return c;
    };

    const answer = countPainted(preset.dx, preset.dy, preset.dz, preset.askFaces);
    const voxels = [];
    for (let x = 0; x < preset.dx; x++) {
      for (let y = 0; y < preset.dy; y++) {
        for (let z = 0; z < preset.dz; z++) {
          voxels.push({ x, y, z, color: "purple" as const });
        }
      }
    }

    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: answer,
      pedagogicalDistractors: [1, 6, 8, 12, 16],
      minAllowed: 1,
      maxAllowed: 27,
      formatAr: (n) => `${n} مكعبات`,
      formatEn: (n) => `${n} cubes`,
    });

    const facesAr =
      preset.askFaces === 3
        ? "3 أوجه مطلية بالضبط"
        : preset.askFaces === 2
          ? "وجهين مطليين بالضبط"
          : "وجه واحد مطلي فقط";
    const facesEn =
      preset.askFaces === 3
        ? "exactly 3 painted faces"
        : preset.askFaces === 2
          ? "exactly 2 painted faces"
          : "exactly 1 painted face";

    return assembleQuestion({
      templateId: "L2-H08",
      scenarioId: "painted-cube-faces",
      axis: "SPA",
      points,
      seed,
      version,
      promptAr: `غُمس ${preset.descAr} مكوّن من 27 مكعباً صغيراً بالكامل في الطلاء البنفسجي من الخارج ثم فُكّك إلى مكعباته الصغيرة. كم مكعباً صغيراً له ${facesAr}؟`,
      promptEn: `A ${preset.descEn} built from 27 small cubes is painted purple completely on the outside, then taken apart. How many small cubes have ${facesEn}?`,
      parameters: { dx: preset.dx, dy: preset.dy, dz: preset.dz, askFaces: preset.askFaces },
      visual: {
        component: "VoxelScene",
        rendererVersion: "1.0.0",
        ariaLabelAr: "مكعب ثلاثي الأبعاد 3 في 3 في 3 مطلي من الخارج",
        ariaLabelEn: "Painted 3x3x3 cube made of 27 unit cubes",
        preserveLtrCoordinates: true,
        data: {
          captionAr: "تأمّل الزوايا والحواف ومراكز الأوجه الستة!",
          captionEn: "Inspect corners, edges, and face centers!",
          voxels,
        },
      },
      options,
      correctOptionId,
      explanation: {
        summaryAr:
          preset.askFaces === 3
            ? "المكعبات ذات 3 أوجه مطلية هي الزوايا الـ 8 فقط."
            : preset.askFaces === 2
              ? "المكعبات ذات وجهين مطليين تقع في منتصف كل حافة من حواف المكعب الـ 12."
              : "المكعبات ذات الوجه الواحد تقع في مركز كل وجه من الأوجه الـ 6.",
        summaryEn:
          preset.askFaces === 3
            ? "Only the 8 corner cubes have 3 painted faces."
            : preset.askFaces === 2
              ? "1 middle cube on each of the 12 edges = 12 cubes."
              : "1 center cube on each of the 6 faces = 6 cubes.",
        stepsAr: [
          "في المكعب 3×3×3: للزوايا (8 مكعبات) 3 أوجه مطلية.",
          "لمنتصف الحواف (12 مكعباً) وجهان مطليان.",
          "لمركز كل وجه (6 مكعبات) وجه واحد مطلي، والمكعب المركزي (1) بلا طلاء.",
        ],
        stepsEn: [
          "In a 3×3×3 cube: 8 corners have 3 painted faces.",
          "12 edge-middles have 2 painted faces.",
          "6 face-centers have 1 painted face, and 1 hidden core cube has 0.",
        ],
        hintsAr: [
          "الزوايا لها 3 أوجه مكشوفة، ومنتصف الحواف له وجهان، ومركز كل وجه له وجه واحد.",
          "كم زاوية للمكعب؟ (8). كم حافة؟ (12). كم وجهاً؟ (6).",
          `ابحث عن موقع المكعبات التي لها ${facesAr}.`,
        ],
        hintsEn: [
          "Corners have 3 painted faces; edge middles have 2; face centers have 1.",
          "A cube has 8 corners, 12 edges, and 6 faces.",
          `Match ${facesEn} to corners, edges, or face centers.`,
        ],
      },
    });
  },
  solveIndependently: makeCanonicalSolver((params) => {
    const dx = params.dx as number;
    const dy = params.dy as number;
    const dz = params.dz as number;
    const k = params.askFaces as number;
    let c = 0;
    for (let x = 0; x < dx; x++) {
      for (let y = 0; y < dy; y++) {
        for (let z = 0; z < dz; z++) {
          const p =
            (x === 0 ? 1 : 0) +
            (x === dx - 1 ? 1 : 0) +
            (y === 0 ? 1 : 0) +
            (y === dy - 1 ? 1 : 0) +
            (z === 0 ? 1 : 0) +
            (z === dz - 1 ? 1 : 0);
          if (p === k) c++;
        }
      }
    }
    return String(c);
  }, "3D painted cube face classification"),
};

export const L2_TIER5_GENERATORS: readonly TemplateGeneratorModule[] = [
  L2_H01_MODULE,
  L2_H02_MODULE,
  L2_H03_MODULE,
  L2_H04_MODULE,
  L2_H05_MODULE,
  L2_H06_MODULE,
  L2_H07_MODULE,
  L2_H08_MODULE,
] as const;
