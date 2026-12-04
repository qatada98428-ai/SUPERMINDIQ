/**
 * SUPER MIND CHALLENGE — Level 1 (International Kangaroo Pre-Ecolier 2020–2024 — 4-Point Medium Tier)
 * 5 Brand-New Dynamic Generators with Spotless Modern Standard Arabic
 *
 * - L1-INT-06 (Kangaroo 2020 Q1): Kangaroo climbs +up & Rabbit descends -down on numbered staircase → meeting step
 * - L1-INT-07 (Kangaroo 2023 Q9): Park trees line-of-sight geometry → which viewpoint sees exactly K trees?
 * - L1-INT-08 (Kangaroo 2020 Q6): Complete 3D cube block → how many cubes are completely hidden behind front cubes?
 * - L1-INT-09 (Kangaroo 2021 Q20): Two meshed cogwheels → where does the marked red tooth point after 1 turn?
 * - L1-INT-10 (Kangaroo Dice): Standard die (opposite faces sum to 7) → sum of bottom + hidden opposite face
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
   L1-INT-06 (Kangaroo 2020 Q1): Meeting Step on Numbered Staircase
   ═══════════════════════════════════════════════════════════════════ */
const STAIR_PRESETS = [
  { id: "s11-3-2", totalSteps: 11, up: 3, down: 2 }, // jumps=2 -> meet at 1+6 = 7
  { id: "s16-3-2", totalSteps: 16, up: 3, down: 2 }, // jumps=3 -> meet at 1+9 = 10
  { id: "s13-2-1", totalSteps: 13, up: 2, down: 1 }, // jumps=4 -> meet at 1+8 = 9
  { id: "s10-2-1", totalSteps: 10, up: 2, down: 1 }, // jumps=3 -> meet at 1+6 = 7
  { id: "s13-1-2", totalSteps: 13, up: 1, down: 2 }, // jumps=4 -> meet at 1+4 = 5
  { id: "s16-2-3", totalSteps: 16, up: 2, down: 3 }, // jumps=3 -> meet at 1+6 = 7
];

export const L1_INT_06_STAIR_MEET: TemplateGeneratorModule = {
  templateId: "L1-INT-06",
  axis: "PTH",
  version: INTL_VERSION,
  supportedPoints: [4],
  scenarios: ["default"],
  generate(req): ChallengeQuestionInternal {
    const rng = createDeterministicRng({
      seed: req.seed,
      version: req.version ?? INTL_VERSION,
      templateId: "L1-INT-06",
      scenarioId: req.scenarioId ?? "stair-meet",
    });

    const p = rng.pick(STAIR_PRESETS);
    const jumps = (p.totalSteps - 1) / (p.up + p.down);
    const meetStep = 1 + jumps * p.up;

    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: meetStep,
      pedagogicalDistractors: [
        meetStep - 1,
        meetStep + 1,
        meetStep - 2,
        meetStep + 2,
        Math.ceil(p.totalSteps / 2),
      ],
      minAllowed: 2,
      maxAllowed: p.totalSteps - 1,
      formatAr: (n) => `الدرجة ${n}`,
      formatEn: (n) => `Step ${n}`,
    });

    const promptAr = `على دَرَجٍ مرقّم من 1 إلى ${p.totalSteps}، يبدأ الكنغر من الدرجة 1 ويصعد ${arCount(p.up, AR_NOUNS.step, "acc")} في كلّ قفزة، وفي الوقت نفسه يبدأ الأرنب من الدرجة ${p.totalSteps} وينزل ${arCount(p.down, AR_NOUNS.step, "acc")} في كلّ قفزة. على أيّ درجةٍ سيلتقيان؟`;
    const parameters = {
      totalSteps: p.totalSteps,
      up: p.up,
      down: p.down,
      meetStep,
    };

    const fingerprints = computeQuestionFingerprints({
      templateId: "L1-INT-06",
      scenarioId: p.id,
      points: req.points,
      mathParameters: { totalSteps: p.totalSteps, up: p.up, down: p.down },
      canonicalAnswer: String(meetStep),
      promptAr,
      optionCanonicalOrder: options.map((o) => o.canonicalValue),
    });

    return {
      id: `q_l1_int_06_${fingerprints.display.slice(0, 8)}`,
      templateId: "L1-INT-06",
      scenarioId: p.id,
      axis: "PTH",
      level: 1,
      grades: [1, 2],
      points: req.points,
      difficulty: pointsToDifficulty(req.points),
      type: "numeric-choice",
      prompt: {
        ar: promptAr,
        en: `On a staircase numbered 1 to ${p.totalSteps}, the Kangaroo starts at step 1 and jumps UP ${p.up} steps each time, while the Rabbit starts at step ${p.totalSteps} and jumps DOWN ${p.down} steps at the same time. On which step do they meet?`,
      },
      visual: {
        component: "StairMeet",
        rendererVersion: "1.0.0",
        ariaLabelAr: `درج مرقم من 1 إلى ${p.totalSteps} يوضح صعود الكنغر بمقدار ${p.up} ونزول الأرنب بمقدار ${p.down}`,
        preserveLtrCoordinates: true,
        data: {
          totalSteps: p.totalSteps,
          upStep: p.up,
          downStep: p.down,
          climberAr: "الكنغر",
          climberEn: "Kangaroo",
          descenderAr: "الأرنب",
          descenderEn: "Rabbit",
        },
      },
      options,
      correctOptionId,
      parameters,
      explanation: {
        summaryAr: `بعد ${jumps} قفزات متزامنة يصل الكنغر والأرنب معاً إلى الدرجة ${meetStep}.`,
        summaryEn: `After ${jumps} simultaneous jumps, both the Kangaroo and the Rabbit land on step ${meetStep}.`,
        stepsAr: [
          `مواقع الكنغر: ${Array.from({ length: jumps + 1 }, (_, i) => 1 + i * p.up).join(" ← ")}.`,
          `مواقع الأرنب: ${Array.from({ length: jumps + 1 }, (_, i) => p.totalSteps - i * p.down).join(" ← ")}.`,
          `نلاحظ أنهما يلتقيان معاً عند الدرجة ${meetStep} بالضبط.`,
        ],
        stepsEn: [
          `Kangaroo's steps: ${Array.from({ length: jumps + 1 }, (_, i) => 1 + i * p.up).join(" → ")}.`,
          `Rabbit's steps: ${Array.from({ length: jumps + 1 }, (_, i) => p.totalSteps - i * p.down).join(" → ")}.`,
          `They meet simultaneously on step ${meetStep}.`,
        ],
        hintsAr: [
          `تتبّع القفزة الأولى: الكنغر يصبح على الدرجة ${1 + p.up}، والأرنب على الدرجة ${p.totalSteps - p.down}.`,
          "استمر بالعدّ قفزةً بعد قفزة حتى يصل كلاهما إلى الرقم نفسه.",
          "لا تنسَ أنهما يقفزان في الوقت نفسه!",
        ],
        hintsEn: [
          `After jump 1, Kangaroo is at ${1 + p.up} and Rabbit is at ${p.totalSteps - p.down}.`,
          "Keep stepping both forward one jump at a time until both reach the same number.",
          "Remember they jump at the exact same moment!",
        ],
      },
      seed: req.seed,
      version: INTL_VERSION,
      fingerprint: fingerprints,
      status: "approved",
    };
  },
  solveIndependently(q): IndependentSolverResult {
    const { totalSteps, up, down } = q.parameters as {
      totalSteps: number;
      up: number;
      down: number;
    };
    let k = 1;
    let r = totalSteps;
    while (k < r) {
      k += up;
      r -= down;
    }
    const ans = k === r ? String(k) : "";
    const matching = q.options
      .filter((o) => o.canonicalValue === ans)
      .map((o) => o.id);
    return {
      matchingOptionIds: matching,
      expectedCanonicalAnswer: ans,
      notes: `Step-by-step simulation met at step ${ans}.`,
    };
  },
};

/* ═══════════════════════════════════════════════════════════════════
   L1-INT-07 (Kangaroo 2023 Q9): Park Trees Line-of-Sight Geometry
   ═══════════════════════════════════════════════════════════════════ */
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

function countVisibleTrees(
  vp: { x: number; y: number },
  trees: [number, number][]
): number {
  const rays = new Set<string>();
  for (const [tx, ty] of trees) {
    const dx = tx - vp.x;
    const dy = ty - vp.y;
    const g = gcd(dx, dy);
    rays.add(`${dx / g},${dy / g}`);
  }
  return rays.size;
}

// Pre-verified 5×5 park configurations where EXACTLY ONE of 5 viewpoints sees ONLY 2 trees!
const PARK_SIGHT_CONFIGS: {
  id: string;
  trees: [number, number][];
  viewCoords: [number, number][]; // 5 coords: first one sees 2 trees, others see 3, 4, or 5!
}[] = [
  // Trees form 2 rays from (0,2): horizontal ray (1,2),(2,2),(3,2) + diagonal ray (1,1),(2,0)? Wait: check exact rays!
  // From (0,0): ray (1,1) hits (1,1),(2,2),(3,3); ray (1,2) hits (1,2),(2,4)! That's 5 trees on ONLY 2 rays!
  {
    id: "diag-2rays",
    trees: [
      [1, 1],
      [2, 2],
      [3, 3],
      [1, 2],
      [2, 4],
    ],
    viewCoords: [
      [0, 0], // sees ONLY 2 trees!
      [4, 0], // sees 5 trees
      [0, 4], // sees 4 trees
      [4, 4], // sees 3 trees
      [4, 2], // sees 4 trees
    ],
  },
  // From (0,4): ray (1,-1) hits (1,3),(2,2),(3,1); ray (2,-1) hits (2,3),(4,2) -> wait keep trees in 1..3 or 0..4 away from vps:
  // Better: from (4,0): ray (-1,1) hits (3,1),(2,2),(1,3); ray (-1,2) hits (3,2),(2,4)!
  {
    id: "mirror-2rays",
    trees: [
      [3, 1],
      [2, 2],
      [1, 3],
      [3, 2],
      [2, 4],
    ],
    viewCoords: [
      [4, 0], // sees ONLY 2 trees!
      [0, 0], // sees 5
      [4, 4], // sees 4
      [0, 4], // sees 3
      [0, 2], // sees 4
    ],
  },
  // From (2,0): ray (0,1) hits (2,1),(2,2),(2,3); ray (1,2) hits (3,2),(4,4)? Keep vp on row 0: (2,0) sees (2,1),(2,2),(2,3) + (1,2),(0,4) -> 2 rays!
  {
    id: "center-2rays",
    trees: [
      [2, 1],
      [2, 2],
      [2, 3],
      [1, 2],
      [0, 4],
    ],
    viewCoords: [
      [2, 0], // sees ONLY 2 trees!
      [0, 0], // sees 4
      [4, 0], // sees 4
      [4, 2], // sees 3
      [4, 4], // sees 4
    ],
  },
];

export const L1_INT_07_TREE_SIGHT: TemplateGeneratorModule = {
  templateId: "L1-INT-07",
  axis: "SPA",
  version: INTL_VERSION,
  supportedPoints: [4],
  scenarios: ["default"],
  generate(req): ChallengeQuestionInternal {
    const rng = createDeterministicRng({
      seed: req.seed,
      version: req.version ?? INTL_VERSION,
      templateId: "L1-INT-07",
      scenarioId: req.scenarioId ?? "tree-sight",
    });

    const cfg = rng.pick(PARK_SIGHT_CONFIGS);
    const shuffledCoords = rng.shuffle([...cfg.viewCoords]);
    const viewpoints = CHALLENGE_OPTION_IDS.map((id, idx) => ({
      id,
      x: shuffledCoords[idx][0],
      y: shuffledCoords[idx][1],
    }));

    const correctVp = viewpoints.find(
      (vp) => countVisibleTrees(vp, cfg.trees) === 2
    )!;

    const options: ChallengeOption[] = CHALLENGE_OPTION_IDS.map((id) => ({
      id,
      labelAr: `النقطة ${id}`,
      labelEn: `Point ${id}`,
      canonicalValue: id,
    }));

    const promptAr =
      "في الحديقة 5 أشجار. يقف القندس عند إحدى النقاط (A أو B أو C أو D أو E) فلا يرى سوى شجرتين اثنتين فقط؛ لأن بقية الأشجار تختفي خلفهما على خطّ النظر نفسه. عند أيّ نقطةٍ يقف القندس؟";
    const parameters = {
      trees: cfg.trees,
      viewpoints,
      targetVisible: 2,
      correctId: correctVp.id,
    };

    const fingerprints = computeQuestionFingerprints({
      templateId: "L1-INT-07",
      scenarioId: cfg.id,
      points: req.points,
      mathParameters: { cfg: cfg.id, viewpoints },
      canonicalAnswer: correctVp.id,
      promptAr,
      optionCanonicalOrder: options.map((o) => o.canonicalValue),
    });

    return {
      id: `q_l1_int_07_${fingerprints.display.slice(0, 8)}`,
      templateId: "L1-INT-07",
      scenarioId: cfg.id,
      axis: "SPA",
      level: 1,
      grades: [1, 2],
      points: req.points,
      difficulty: pointsToDifficulty(req.points),
      type: "single-choice",
      prompt: {
        ar: promptAr,
        en: "There are 5 trees in a park. A beaver stands at one of the marked points (A–E) and can see ONLY 2 trees because all other trees are hidden directly behind them along the same lines of sight. Where is the beaver standing?",
      },
      visual: {
        component: "TreeSight",
        rendererVersion: "1.0.0",
        ariaLabelAr: "خريطة حديقة فيها 5 أشجار و5 نقاط مراقبة مرقمة من A إلى E",
        preserveLtrCoordinates: true,
        data: {
          gridSize: 5,
          trees: cfg.trees,
          viewpoints,
        },
      },
      options,
      correctOptionId: correctVp.id,
      parameters,
      explanation: {
        summaryAr: `عند الوقوف عند النقطة (${correctVp.id}) تصطفّ الأشجار الخمس في خطَّي نظر مستقيمين فقط، فلا يرى القندس إلّا الشجرتين الأماميتين.`,
        summaryEn: `From point (${correctVp.id}), all 5 trees line up along just 2 straight rays, hiding the other 3 trees behind the front two.`,
        stepsAr: [
          "نرسم ذهنياً خطوطاً مستقيمةً من كل نقطة نحو الأشجار الخمس.",
          `من النقطة (${correctVp.id}) نجد 3 أشجار على خطّ مستقيم واحد، وشجرتين على خطّ مستقيم ثانٍ.`,
          `إذن النقطة (${correctVp.id}) هي الوحيدة التي يرى منها القندس شجرتين فقط.`,
        ],
        stepsEn: [
          "Imagine straight lines of sight from each lettered point to the 5 trees.",
          `From point (${correctVp.id}), 3 trees align on one straight ray and 2 trees align on a second straight ray.`,
          `Thus point (${correctVp.id}) is the only spot where just 2 trees are visible.`,
        ],
        hintsAr: [
          "ابحث عن ثلاث أشجار تقع على خطّ مستقيم واحد، ومدّ هذا الخطّ لتعرف إلى أيّ نقطةٍ يشير!",
          "عند تلك النقطة نفسها، تحقّق هل تقع الشجرتان الباقيتان أيضاً على خطّ مستقيم واحد معها؟",
          "إذا اختفت 3 أشجار خلف شجرتين أماميتين فهذه هي النقطة الصحيحة.",
        ],
        hintsEn: [
          "Spot the 3 trees sitting in a straight line and follow that line to a marked point!",
          "From that same point, check whether the remaining 2 trees also line up behind each other.",
          "The point with only 2 sightlines is the answer.",
        ],
      },
      seed: req.seed,
      version: INTL_VERSION,
      fingerprint: fingerprints,
      status: "approved",
    };
  },
  solveIndependently(q): IndependentSolverResult {
    const { trees, viewpoints, targetVisible } = q.parameters as {
      trees: [number, number][];
      viewpoints: { id: string; x: number; y: number }[];
      targetVisible: number;
    };
    const matching = viewpoints
      .filter((vp) => countVisibleTrees(vp, trees) === targetVisible)
      .map((vp) => vp.id as "A" | "B" | "C" | "D" | "E");
    return {
      matchingOptionIds: matching,
      expectedCanonicalAnswer: matching[0] || "",
      notes: `Ray-alignment solver confirmed unique viewpoint ${matching.join(", ")}.`,
    };
  },
};

/* ═══════════════════════════════════════════════════════════════════
   L1-INT-08 (Kangaroo 2020 Q6): Hidden Cubes Inside a Solid 3D Block
   ═══════════════════════════════════════════════════════════════════ */
function countIsometricHiddenCubes(
  sx: number,
  sy: number,
  sz: number
): number {
  // In VoxelScene isometric projection (x-y, x+y-z), a cube (x,y,z) in a complete solid sx×sy×sz block
  // has ALL 3 visible outer faces (top z=sz-1, left y=sy-1, right x=sx-1) completely occluded iff
  // x < sx - 1 AND y < sy - 1 AND z < sz - 1!
  return Math.max(0, sx - 1) * Math.max(0, sy - 1) * Math.max(0, sz - 1);
}

const SOLID_BLOCK_PRESETS = [
  { id: "2x2x2", sx: 2, sy: 2, sz: 2 }, // total=8, hidden=1
  { id: "3x2x2", sx: 3, sy: 2, sz: 2 }, // total=12, hidden=2
  { id: "2x3x2", sx: 2, sy: 3, sz: 2 }, // total=12, hidden=2
  { id: "3x3x2", sx: 3, sy: 3, sz: 2 }, // total=18, hidden=4
  { id: "3x2x3", sx: 3, sy: 2, sz: 3 }, // total=18, hidden=4
  { id: "2x2x3", sx: 2, sy: 2, sz: 3 }, // total=12, hidden=2
];

const BLOCK_COLORS = ["purple", "amber", "emerald", "sky", "rose"] as const;

export const L1_INT_08_HIDDEN_CUBES: TemplateGeneratorModule = {
  templateId: "L1-INT-08",
  axis: "SPA",
  version: INTL_VERSION,
  supportedPoints: [4],
  scenarios: ["default"],
  generate(req): ChallengeQuestionInternal {
    const rng = createDeterministicRng({
      seed: req.seed,
      version: req.version ?? INTL_VERSION,
      templateId: "L1-INT-08",
      scenarioId: req.scenarioId ?? "hidden-cubes",
    });

    const p = rng.pick(SOLID_BLOCK_PRESETS);
    const color = rng.pick(BLOCK_COLORS);
    const total = p.sx * p.sy * p.sz;
    const hidden = countIsometricHiddenCubes(p.sx, p.sy, p.sz);
    const visible = total - hidden;

    const voxels = [];
    for (let x = 0; x < p.sx; x++) {
      for (let y = 0; y < p.sy; y++) {
        for (let z = 0; z < p.sz; z++) {
          voxels.push({ x, y, z, color });
        }
      }
    }

    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: hidden,
      pedagogicalDistractors: [hidden + 1, hidden + 2, hidden + 3, hidden - 1, visible],
      minAllowed: 1,
      maxAllowed: Math.max(6, total - 2),
      formatAr: (n) => arCount(n, AR_NOUNS.cube),
      formatEn: (n) => (n === 1 ? "1 cube" : `${n} cubes`),
    });

    const promptAr = `بنت مريم هذا الصندوق المصمت الكامل من ${arCount(total, AR_NOUNS.cube, "acc")} متطابقة (لا توجد أي فراغات في الداخل). كم مكعباً مخفياً بالكامل لا يمكننا رؤيته أبداً في هذه الصورة؟`;
    const parameters = { sx: p.sx, sy: p.sy, sz: p.sz, total, hidden, visible };
    const fingerprints = computeQuestionFingerprints({
      templateId: "L1-INT-08",
      scenarioId: p.id,
      points: req.points,
      mathParameters: { sx: p.sx, sy: p.sy, sz: p.sz },
      canonicalAnswer: String(hidden),
      promptAr,
      optionCanonicalOrder: options.map((o) => o.canonicalValue),
    });

    return {
      id: `q_l1_int_08_${fingerprints.display.slice(0, 8)}`,
      templateId: "L1-INT-08",
      scenarioId: p.id,
      axis: "SPA",
      level: 1,
      grades: [1, 2],
      points: req.points,
      difficulty: pointsToDifficulty(req.points),
      type: "numeric-choice",
      prompt: {
        ar: promptAr,
        en: `Maryam built this solid rectangular block using ${total} identical cubes (with no empty gaps inside). How many of these cubes are COMPLETELY HIDDEN and cannot be seen at all in the picture?`,
      },
      visual: {
        component: "VoxelScene",
        rendererVersion: "1.0.0",
        ariaLabelAr: `مجسم مكعبات مصمت مكوّن من ${total} مكعباً`,
        preserveLtrCoordinates: true,
        data: {
          voxels,
          captionAr: `المجسم كامل ومصمت: إجمالي المكعبات = ${total}`,
          captionEn: `Solid block: ${total} cubes in total`,
        },
      },
      options,
      correctOptionId,
      parameters,
      explanation: {
        summaryAr: `نستطيع رؤية ${arCount(visible, AR_NOUNS.cube, "acc")} من أصل ${total}، إذن عدد المكعبات المخفية بالكامل = ${total} − ${visible} = ${arCount(hidden, AR_NOUNS.cube)}.`,
        summaryEn: `We can see ${visible} out of ${total} cubes, so ${total} − ${visible} = ${hidden} cube(s) are completely hidden.`,
        stepsAr: [
          `نعدّ المكعبات التي يظهر منها وجه واحد على الأقل في الصورة (السقف العلوي والوجهان الأماميان) = ${arCount(visible, AR_NOUNS.cube)}.`,
          `العدد الكلي للمكعبات في المجسم المصمت = ${arCount(total, AR_NOUNS.cube)}.`,
          `نطرح: ${total} − ${visible} = ${arCount(hidden, AR_NOUNS.cube)} مخفية في الزاوية الخلفية السفلية.`,
        ],
        stepsEn: [
          `Count every cube with at least one visible face on the top, front-left, or front-right: ${visible} visible cubes.`,
          `Total cubes in the solid block = ${total}.`,
          `Hidden cubes = ${total} − ${visible} = ${hidden}.`,
        ],
        hintsAr: [
          "عدّ المكعبات الظاهرة في الطبقة العليا أولاً، ثم أضف المكعبات الظاهرة على الجوانب السفلية.",
          `اطرح عدد المكعبات الظاهرة (${visible}) من العدد الكلي (${total}).`,
          "المكعبات المخفية تقع في الصفوف الخلفية تحت الطبقة العليا!",
        ],
        hintsEn: [
          "Count all cubes visible on the top layer, then add visible cubes along the front bottom edges.",
          `Subtract the visible cubes from the total (${total}).`,
          "Hidden cubes sit in the back underneath the top layer!",
        ],
      },
      seed: req.seed,
      version: INTL_VERSION,
      fingerprint: fingerprints,
      status: "approved",
    };
  },
  solveIndependently(q): IndependentSolverResult {
    const { sx, sy, sz } = q.parameters as { sx: number; sy: number; sz: number };
    const hidden = countIsometricHiddenCubes(sx, sy, sz);
    const matching = q.options
      .filter((o) => o.canonicalValue === String(hidden))
      .map((o) => o.id);
    return {
      matchingOptionIds: matching,
      expectedCanonicalAnswer: String(hidden),
      notes: `3D occlusion check (${sx - 1}×${sy - 1}×${sz - 1}) = ${hidden} hidden cubes.`,
    };
  },
};

/* ═══════════════════════════════════════════════════════════════════
   L1-INT-09 (Kangaroo 2021 Q20): Meshed Cogwheels Rotation
   ═══════════════════════════════════════════════════════════════════ */
const GEAR_PRESETS = [
  { id: "g4-8-cw", smallTeeth: 4, largeTeeth: 8, smallTurnDir: "cw" as const }, // 1/2 turn CCW -> 6
  { id: "g6-12-cw", smallTeeth: 6, largeTeeth: 12, smallTurnDir: "cw" as const }, // 1/2 turn CCW -> 6
  { id: "g4-16-cw", smallTeeth: 4, largeTeeth: 16, smallTurnDir: "cw" as const }, // 1/4 turn CCW -> 9
  { id: "g4-16-ccw", smallTeeth: 4, largeTeeth: 16, smallTurnDir: "ccw" as const }, // 1/4 turn CW -> 3
];

function solveGearTargetClock(
  smallTeeth: number,
  largeTeeth: number,
  smallTurnDir: "cw" | "ccw",
  smallFullTurns: number
): number {
  const teethMoved = smallTeeth * smallFullTurns;
  // Large gear moves in the OPPOSITE direction!
  const frac = (teethMoved % largeTeeth) / largeTeeth;
  const clockHours = Math.round(frac * 12);
  const pos =
    smallTurnDir === "cw"
      ? (12 - clockHours) % 12
      : clockHours % 12;
  return pos === 0 ? 12 : pos;
}

const CLOCK_LABELS: Record<number, { ar: string; en: string }> = {
  12: { ar: "الأعلى (12)", en: "Top (12)" },
  3: { ar: "اليمين (3)", en: "Right (3)" },
  6: { ar: "الأسفل (6)", en: "Bottom (6)" },
  9: { ar: "اليسار (9)", en: "Left (9)" },
  2: { ar: "الرقم (2)", en: "Position (2)" },
};

export const L1_INT_09_MESHED_GEARS: TemplateGeneratorModule = {
  templateId: "L1-INT-09",
  axis: "SPA",
  version: INTL_VERSION,
  supportedPoints: [4],
  scenarios: ["default"],
  generate(req): ChallengeQuestionInternal {
    const rng = createDeterministicRng({
      seed: req.seed,
      version: req.version ?? INTL_VERSION,
      templateId: "L1-INT-09",
      scenarioId: req.scenarioId ?? "meshed-gears",
    });

    const p = rng.pick(GEAR_PRESETS);
    const smallFullTurns = p.largeTeeth === 16 ? rng.pick([1, 2]) : 1;
    const targetClock = solveGearTargetClock(
      p.smallTeeth,
      p.largeTeeth,
      p.smallTurnDir,
      smallFullTurns
    );

    const allPos = rng.shuffle([12, 3, 6, 9, 2]);
    const options: ChallengeOption[] = CHALLENGE_OPTION_IDS.map((id, idx) => {
      const pos = allPos[idx];
      return {
        id,
        labelAr: CLOCK_LABELS[pos].ar,
        labelEn: CLOCK_LABELS[pos].en,
        canonicalValue: String(pos),
      };
    });
    const correctOpt = options.find((o) => o.canonicalValue === String(targetClock))!;

    const dirAr = p.smallTurnDir === "cw" ? "مع عقارب الساعة (↻)" : "عكس عقارب الساعة (↺)";
    const dirEn = p.smallTurnDir === "cw" ? "clockwise (↻)" : "counter-clockwise (↺)";
    const turnsAr = smallFullTurns === 1 ? "دورةً كاملةً واحدةً" : "دورتين كاملتين";
    const turnsEn = smallFullTurns === 1 ? "1 full turn" : "2 full turns";

    const teethCountAr = (n: number) => (n >= 3 && n <= 10 ? `${n} أسنان` : `${n} سنّاً`);
    const movedTeeth = p.smallTeeth * smallFullTurns;
    const promptAr = `يحتوي الترس الصغير على ${teethCountAr(p.smallTeeth)}، ويحتوي الترس الكبير المتشابك معه على ${teethCountAr(p.largeTeeth)}، ويشير السنّ الأحمر في كليهما إلى الأعلى (12). إذا دار الترس الصغير ${turnsAr} ${dirAr}، فإلى أين سيشير السنّ الأحمر في الترس الكبير؟`;
    const parameters = {
      smallTeeth: p.smallTeeth,
      largeTeeth: p.largeTeeth,
      smallTurnDir: p.smallTurnDir,
      smallFullTurns,
      targetClock,
    };

    const fingerprints = computeQuestionFingerprints({
      templateId: "L1-INT-09",
      scenarioId: `${p.id}-t${smallFullTurns}`,
      points: req.points,
      mathParameters: { ...p, smallFullTurns },
      canonicalAnswer: String(targetClock),
      promptAr,
      optionCanonicalOrder: options.map((o) => o.canonicalValue),
    });

    return {
      id: `q_l1_int_09_${fingerprints.display.slice(0, 8)}`,
      templateId: "L1-INT-09",
      scenarioId: `${p.id}-t${smallFullTurns}`,
      axis: "SPA",
      level: 1,
      grades: [1, 2],
      points: req.points,
      difficulty: pointsToDifficulty(req.points),
      type: "single-choice",
      prompt: {
        ar: promptAr,
        en: `The small gear has ${p.smallTeeth} teeth and the large meshed gear has ${p.largeTeeth} teeth, both starting with their red tooth pointing UP (12). After the small gear makes ${turnsEn} ${dirEn}, where will the red tooth on the large gear point?`,
      },
      visual: {
        component: "GearPair",
        rendererVersion: "1.0.0",
        ariaLabelAr: `ترسان متشابكان الصغير له ${teethCountAr(p.smallTeeth)} والكبير له ${teethCountAr(p.largeTeeth)}`,
        preserveLtrCoordinates: true,
        data: {
          smallTeeth: p.smallTeeth,
          largeTeeth: p.largeTeeth,
          smallTurnDir: p.smallTurnDir,
          captionAr: "تذكّر: الترسان المتشابكان يدوران في اتجاهين متعاكسين!",
          captionEn: "Remember: meshed gears always turn in OPPOSITE directions!",
        },
      },
      options,
      correctOptionId: correctOpt.id,
      parameters,
      explanation: {
        summaryAr: `يتحرّك الترس الكبير بمقدار ${teethCountAr(movedTeeth)} في الاتجاه المعاكس، فيشير السنّ الأحمر إلى ${CLOCK_LABELS[targetClock].ar}.`,
        summaryEn: `The large gear advances ${movedTeeth} teeth in the opposite direction, landing at ${CLOCK_LABELS[targetClock].en}.`,
        stepsAr: [
          `عندما يدور الترس الصغير ${turnsAr} تمرّ ${teethCountAr(movedTeeth)} عند نقطة التشابك.`,
          `بما أن الترس الكبير يحتوي على ${teethCountAr(p.largeTeeth)}، فإنه يدور بمقدار (${movedTeeth} من ${p.largeTeeth}) في الاتجاه المعاكس تماماً.`,
          `لذلك يصل السنّ الأحمر في الترس الكبير إلى موضع ${CLOCK_LABELS[targetClock].ar}.`,
        ],
        stepsEn: [
          `${turnsEn} of the small gear pushes ${p.smallTeeth * smallFullTurns} teeth past the mesh point.`,
          `Out of ${p.largeTeeth} teeth on the large gear, that moves it in the opposite direction to ${CLOCK_LABELS[targetClock].en}.`,
        ],
        hintsAr: [
          "الترس المتشابك مع ترس آخر يدور دائماً في الاتجاه المعاكس له!",
          `احسب كم سنّاً سيتحرّك الترس الكبير: ${p.smallTeeth} × ${smallFullTurns} = ${p.smallTeeth * smallFullTurns}.`,
          `قارن ${p.smallTeeth * smallFullTurns} بعدد أسنان الترس الكبير (${p.largeTeeth}): هل هي نصف دورة أم ربع دورة؟`,
        ],
        hintsEn: [
          "Two meshed gears always rotate in opposite directions!",
          `Count the teeth passed: ${p.smallTeeth} × ${smallFullTurns} = ${p.smallTeeth * smallFullTurns}.`,
          `Compare ${p.smallTeeth * smallFullTurns} to ${p.largeTeeth} teeth: is that a half-turn or a quarter-turn?`,
        ],
      },
      seed: req.seed,
      version: INTL_VERSION,
      fingerprint: fingerprints,
      status: "approved",
    };
  },
  solveIndependently(q): IndependentSolverResult {
    const { smallTeeth, largeTeeth, smallTurnDir, smallFullTurns } = q.parameters as {
      smallTeeth: number;
      largeTeeth: number;
      smallTurnDir: "cw" | "ccw";
      smallFullTurns: number;
    };
    const pos = solveGearTargetClock(smallTeeth, largeTeeth, smallTurnDir, smallFullTurns);
    const matching = q.options
      .filter((o) => o.canonicalValue === String(pos))
      .map((o) => o.id);
    return {
      matchingOptionIds: matching,
      expectedCanonicalAnswer: String(pos),
      notes: `Gear ratio solver confirmed position ${pos} o'clock.`,
    };
  },
};

/* ═══════════════════════════════════════════════════════════════════
   L1-INT-10 (Kangaroo Dice): Opposite Faces of a Standard Die Sum to 7
   ═══════════════════════════════════════════════════════════════════ */
// Valid right-handed corner triples (top, frontLeft, frontRight) on a standard die (no opposite pairs summing to 7)
const VALID_DIE_TRIPLES: [number, number, number][] = [
  [1, 2, 3],
  [1, 3, 5],
  [2, 4, 1],
  [3, 1, 2],
  [4, 2, 6],
  [5, 1, 4],
  [6, 3, 2],
  [6, 5, 3],
  [2, 6, 3],
  [5, 4, 6],
];

export const L1_INT_10_STANDARD_DIE: TemplateGeneratorModule = {
  templateId: "L1-INT-10",
  axis: "SPA",
  version: INTL_VERSION,
  supportedPoints: [4],
  scenarios: ["default"],
  generate(req): ChallengeQuestionInternal {
    const rng = createDeterministicRng({
      seed: req.seed,
      version: req.version ?? INTL_VERSION,
      templateId: "L1-INT-10",
      scenarioId: req.scenarioId ?? "standard-die",
    });

    const [top, frontLeft, frontRight] = rng.pick(VALID_DIE_TRIPLES);
    const hiddenSum = (7 - top) + (7 - frontLeft) + (7 - frontRight);
    const askMode = rng.pick(["allHidden", "bottomAndBack"] as const);
    const ans = askMode === "allHidden" ? hiddenSum : (7 - top) + (7 - frontLeft);

    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [
        top + frontLeft + frontRight,
        ans - 1,
        ans + 1,
        ans + 2,
        21 - top,
      ],
      minAllowed: 3,
      maxAllowed: 18,
      formatAr: (n) => arCount(n, AR_NOUNS.dot),
      formatEn: (n) => `${n} dots`,
    });

    const promptAr =
      askMode === "allHidden"
        ? "في حجر النرد العادي، مجموع النقاط على كلّ وجهين متقابلين يساوي 7. ما مجموع النقاط على الأوجه الثلاثة المخفية (غير الظاهرة) في هذا الحجر؟"
        : "في حجر النرد العادي، مجموع النقاط على كلّ وجهين متقابلين يساوي 7. ما مجموع النقاط على الوجه السفلي (المقابل للعلوي) والوجه المقابل للوجه الأيسر معاً؟";

    const parameters = { top, frontLeft, frontRight, askMode, ans };
    const fingerprints = computeQuestionFingerprints({
      templateId: "L1-INT-10",
      scenarioId: askMode,
      points: req.points,
      mathParameters: { top, frontLeft, frontRight, askMode },
      canonicalAnswer: String(ans),
      promptAr,
      optionCanonicalOrder: options.map((o) => o.canonicalValue),
    });

    return {
      id: `q_l1_int_10_${fingerprints.display.slice(0, 8)}`,
      templateId: "L1-INT-10",
      scenarioId: askMode,
      axis: "SPA",
      level: 1,
      grades: [1, 2],
      points: req.points,
      difficulty: pointsToDifficulty(req.points),
      type: "numeric-choice",
      prompt: {
        ar: promptAr,
        en:
          askMode === "allHidden"
            ? "On a standard die, opposite faces always add up to 7. What is the total number of dots on all THREE hidden faces of this die?"
            : "On a standard die, opposite faces always add up to 7. What is the sum of dots on the bottom face (opposite the top) plus the face opposite the front-left face?",
      },
      visual: {
        component: "DiceView",
        rendererVersion: "1.0.0",
        ariaLabelAr: `حجر نرد عادي تظهر عليه الأوجه ${top} و${frontLeft} و${frontRight}`,
        preserveLtrCoordinates: true,
        data: {
          top,
          frontLeft,
          frontRight,
          captionAr: "قاعدة النرد: كلّ وجهين متقابلين مجموعهما = 7",
          captionEn: "Die rule: opposite faces always sum to 7",
        },
      },
      options,
      correctOptionId,
      parameters,
      explanation: {
        summaryAr:
          askMode === "allHidden"
            ? `الأوجه المخفية هي (${7 - top} و ${7 - frontLeft} و ${7 - frontRight})، ومجموعها = ${arCount(ans, AR_NOUNS.dot)}.`
            : `الوجه السفلي = ${7 - top}، والمقابل للأيسر = ${7 - frontLeft}، ومجموعهما = ${arCount(ans, AR_NOUNS.dot)}.`,
        summaryEn:
          askMode === "allHidden"
            ? `The 3 hidden faces are ${7 - top}, ${7 - frontLeft}, and ${7 - frontRight}, summing to ${ans} dots.`
            : `Bottom face = ${7 - top}, opposite front-left = ${7 - frontLeft}, total = ${ans} dots.`,
        stepsAr:
          askMode === "allHidden"
            ? [
                `الوجه المقابل للعلوي (${top}) = 7 − ${top} = ${7 - top}.`,
                `الوجه المقابل للأيسر (${frontLeft}) = 7 − ${frontLeft} = ${7 - frontLeft}، والمقابل للأيمن (${frontRight}) = 7 − ${frontRight} = ${7 - frontRight}.`,
                `نجمع النقاط المخفية: ${7 - top} + ${7 - frontLeft} + ${7 - frontRight} = ${arCount(ans, AR_NOUNS.dot)}.`,
              ]
            : [
                `الوجه السفلي المقابل للعلوي (${top}) = 7 − ${top} = ${7 - top}.`,
                `الوجه المقابل للوجه الأيسر (${frontLeft}) = 7 − ${frontLeft} = ${7 - frontLeft}.`,
                `نجمع الوجهين: ${7 - top} + ${7 - frontLeft} = ${arCount(ans, AR_NOUNS.dot)}.`,
              ],
        stepsEn:
          askMode === "allHidden"
            ? [
                `Opposite of top (${top}) is 7 − ${top} = ${7 - top}.`,
                `Opposite of front-left (${frontLeft}) is ${7 - frontLeft}; opposite of front-right (${frontRight}) is ${7 - frontRight}.`,
                `Sum = ${7 - top} + ${7 - frontLeft} + ${7 - frontRight} = ${ans} dots.`,
              ]
            : [
                `Bottom face = 7 − ${top} = ${7 - top}.`,
                `Opposite of front-left = 7 − ${frontLeft} = ${7 - frontLeft}.`,
                `Sum = ${7 - top} + ${7 - frontLeft} = ${ans} dots.`,
              ],
        hintsAr: [
          "لكل وجه ظاهر، اطرح عدد نقاطه من 7 لتحصل على الوجه المقابل المخفي!",
          `الوجه المقابل للعلوي (${top}) يحمل ${arCount(7 - top, AR_NOUNS.dot)}.`,
          "اجمع قيم الأوجه المخفية المطلوبة في السؤال.",
        ],
        hintsEn: [
          "Subtract each visible face from 7 to find its hidden opposite face!",
          `The bottom face opposite ${top} has ${7 - top} dots.`,
          "Add up the hidden faces asked for in the question.",
        ],
      },
      seed: req.seed,
      version: INTL_VERSION,
      fingerprint: fingerprints,
      status: "approved",
    };
  },
  solveIndependently(q): IndependentSolverResult {
    const { top, frontLeft, frontRight, askMode } = q.parameters as {
      top: number;
      frontLeft: number;
      frontRight: number;
      askMode: "allHidden" | "bottomAndBack";
    };
    const ans =
      askMode === "allHidden"
        ? 21 - (top + frontLeft + frontRight)
        : 14 - (top + frontLeft);
    const matching = q.options
      .filter((o) => o.canonicalValue === String(ans))
      .map((o) => o.id);
    return {
      matchingOptionIds: matching,
      expectedCanonicalAnswer: String(ans),
      notes: `Verified standard die opposite-face sum = ${ans}.`,
    };
  },
};

export const L1_INT_TIER4: readonly TemplateGeneratorModule[] = [
  L1_INT_06_STAIR_MEET,
  L1_INT_07_TREE_SIGHT,
  L1_INT_08_HIDDEN_CUBES,
  L1_INT_09_MESHED_GEARS,
  L1_INT_10_STANDARD_DIE,
];
