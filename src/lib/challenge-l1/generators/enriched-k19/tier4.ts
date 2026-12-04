/**
 * SUPER MIND CHALLENGE — Level 1 (Enriched Kangaroo 2019 Bank — 4-Point Medium Tier)
 * 8 Brand-New Dynamic Generators (Q9, Q10, Q11, Q12, Q13, Q14, Q15, Q16)
 *
 * - L1-K19-09: Gated corridor maze (5 numbered gates) → find unique 2-gate min-cut
 * - L1-K19-10: Paper fold (1 or 2 folds) + straight cut(s) → exact unfolded piece count
 * - L1-K19-11: 5 overlapping numbered cards → deduce complete top-to-bottom order
 * - L1-K19-12: Cat-to-Milk grid moving only Right/Down → count distinct routes (Pascal DP)
 * - L1-K19-13: Woven strips viewed from the BACK (mirror + over/under inversion, visual options)
 * - L1-K19-14: Five 4-cube 3D polycubes → which needs the LEAST paint (min surface area, visual options)
 * - L1-K19-15: Floor tiled with identical rectangular tiles → deduce room length
 * - L1-K19-16: Train journey start→end with 4 legs → find missing `?` leg duration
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

const K19_VERSION = "1.0.0";

/* ═══════════════════════════════════════════════════════════════════
   L1-K19-09 (Q9): Gated Corridor Maze — Unique 2-Gate Cut (BFS Verified)
   ═══════════════════════════════════════════════════════════════════ */
interface MazeEdgeSpec {
  from: string;
  to: string;
  gateNum?: number;
  curve?: number;
}

function canReachGoalWithoutGates(
  edges: MazeEdgeSpec[],
  blockedGates: Set<number>
): boolean {
  const adj = new Map<string, string[]>();
  for (const e of edges) {
    if (typeof e.gateNum === "number" && blockedGates.has(e.gateNum)) continue;
    if (!adj.has(e.from)) adj.set(e.from, []);
    if (!adj.has(e.to)) adj.set(e.to, []);
    adj.get(e.from)!.push(e.to);
    adj.get(e.to)!.push(e.from);
  }
  const visited = new Set<string>(["S"]);
  const queue = ["S"];
  while (queue.length > 0) {
    const cur = queue.shift()!;
    if (cur === "G") return true;
    for (const nxt of adj.get(cur) || []) {
      if (!visited.has(nxt)) {
        visited.add(nxt);
        queue.push(nxt);
      }
    }
  }
  return false;
}

function findAllValidTwoGateCuts(edges: MazeEdgeSpec[]): string[] {
  const cuts: string[] = [];
  for (let a = 1; a <= 5; a++) {
    for (let b = a + 1; b <= 5; b++) {
      if (!canReachGoalWithoutGates(edges, new Set([a, b]))) {
        cuts.push(`${a}-${b}`);
      }
    }
  }
  return cuts;
}

const MAZE_THEMES = [
  { id: "mouse-cheese", sAr: "الفأر", sEn: "Mouse", gAr: "الجبن", gEn: "Cheese" },
  { id: "rabbit-carrot", sAr: "الأرنب", sEn: "Rabbit", gAr: "الجزر", gEn: "Carrot" },
  { id: "cat-milk", sAr: "القطة", sEn: "Cat", gAr: "الحليب", gEn: "Milk" },
];

export const L1_K19_09_GATED_MAZE: TemplateGeneratorModule = {
  templateId: "L1-K19-09",
  axis: "PTH",
  version: K19_VERSION,
  supportedPoints: [4],
  scenarios: ["default"],
  generate(req): ChallengeQuestionInternal {
    const rng = createDeterministicRng({
      seed: req.seed,
      version: req.version ?? K19_VERSION,
      templateId: "L1-K19-09",
      scenarioId: req.scenarioId ?? "gated-maze",
    });

    const theme = rng.pick(MAZE_THEMES);
    const gatePerm = rng.shuffle([1, 2, 3, 4, 5]);
    const [gTopMain, gBotMain, gTopA, gTopB, gBotExtra] = gatePerm;
    const mirrorRight = rng.bool();

    const nodes = [
      { id: "S", x: 42, y: 92, labelAr: theme.sAr, labelEn: theme.sEn, kind: "start" as const },
      { id: "J1", x: 185, y: 46, kind: "junction" as const },
      { id: "J2", x: 185, y: 140, kind: "junction" as const },
      { id: "G", x: 338, y: 92, labelAr: theme.gAr, labelEn: theme.gEn, kind: "goal" as const },
    ];

    // Unique 2-gate min-cut topology:
    // If !mirrorRight:
    //   S -(gTopMain)-> J1 ; J1 -(gTopA)-> G ; J1 -(gTopB)-> G
    //   S -(gBotMain)-> J2 ; J2 -(gBotExtra)-> G ; J2 -(free)-> G
    // Mirror swaps which side holds the single bottleneck gate!
    const edges: MazeEdgeSpec[] = mirrorRight
      ? [
          { from: "S", to: "J1", gateNum: gTopA, curve: -24 },
          { from: "S", to: "J1", gateNum: gTopB, curve: 18 },
          { from: "J1", to: "G", gateNum: gTopMain, curve: -10 },
          { from: "S", to: "J2", gateNum: gBotExtra, curve: -14 },
          { from: "S", to: "J2", curve: 26 },
          { from: "J2", to: "G", gateNum: gBotMain, curve: 10 },
        ]
      : [
          { from: "S", to: "J1", gateNum: gTopMain, curve: -10 },
          { from: "J1", to: "G", gateNum: gTopA, curve: -24 },
          { from: "J1", to: "G", gateNum: gTopB, curve: 18 },
          { from: "S", to: "J2", gateNum: gBotMain, curve: 10 },
          { from: "J2", to: "G", gateNum: gBotExtra, curve: -14 },
          { from: "J2", to: "G", curve: 26 },
        ];

    const sortedCut = [gTopMain, gBotMain].sort((x, y) => x - y);
    const correctKey = `${sortedCut[0]}-${sortedCut[1]}`;

    // Pick 4 other 2-gate pairs that do NOT block all paths
    const allOtherPairs: [number, number][] = [];
    for (let a = 1; a <= 5; a++) {
      for (let b = a + 1; b <= 5; b++) {
        if (`${a}-${b}` !== correctKey) allOtherPairs.push([a, b]);
      }
    }
    const distractors = rng.sample(allOtherPairs, 4);
    const optionPairs = rng.shuffle([[sortedCut[0], sortedCut[1]] as [number, number], ...distractors]);

    const options: ChallengeOption[] = CHALLENGE_OPTION_IDS.map((id, idx) => {
      const [a, b] = optionPairs[idx];
      return {
        id,
        labelAr: `${a} و ${b}`,
        labelEn: `${a} and ${b}`,
        canonicalValue: `${a}-${b}`,
      };
    });

    const correctOpt = options.find((o) => o.canonicalValue === correctKey)!;
    const parameters = { edges, correctKey };
    const fingerprints = computeQuestionFingerprints({
      templateId: "L1-K19-09",
      scenarioId: theme.id,
      points: req.points,
      mathParameters: { gatePerm, mirrorRight },
      canonicalAnswer: String(theme.id),
      promptAr: JSON.stringify({ gatePerm, mirrorRight, theme: theme.id }),
      optionCanonicalOrder: options.map((o) => o.canonicalValue),
    });

    return {
      id: `q_l1_k19_09_${fingerprints.display.slice(0, 8)}`,
      templateId: "L1-K19-09",
      scenarioId: theme.id,
      axis: "PTH",
      level: 1,
      grades: [1, 2],
      points: req.points,
      difficulty: pointsToDifficulty(req.points),
      type: "single-choice",
      prompt: {
        ar: `أيُّ بوابتين فقط يجب إغلاقهما لمنع ${theme.sAr} تماماً من الوصول إلى ${theme.gAr}؟`,
        en: `Which two gates must be closed to completely block the ${theme.sEn} from reaching the ${theme.gEn}?`,
      },
      visual: {
        component: "GatedMaze",
        rendererVersion: "1.0.0",
        ariaLabelAr: `متاهة ممرات بها 5 بوابات مرقمة من 1 إلى 5 بين ${theme.sAr} و${theme.gAr}`,
        preserveLtrCoordinates: true,
        data: {
          nodes,
          edges,
          captionAr: "أغلق بوابتين فقط لإغلاق جميع الطرق",
          captionEn: "Close exactly 2 gates to block all paths",
        },
      },
      options,
      correctOptionId: correctOpt.id,
      parameters,
      explanation: {
        summaryAr: `إغلاق البوابتين ${sortedCut[0]} و ${sortedCut[1]} يسدّ الطريقين العلوي والسفلي معاً بالكامل.`,
        summaryEn: `Closing gates ${sortedCut[0]} and ${sortedCut[1]} seals both the upper and lower corridors completely.`,
        stepsAr: [
          `نلاحظ أن جميع المسارات العلوية تمرّ إجبارياً عبر البوابة ${gTopMain}.`,
          `وجميع المسارات السفلية تمرّ إجبارياً عبر البوابة ${gBotMain} (لأن الممر الآخر مفتوح دون بوابة!).`,
          `لذلك فإن إغلاق البوابتين (${sortedCut[0]} و ${sortedCut[1]}) يمنع الوصول تماماً.`,
        ],
        stepsEn: [
          `Every upper route must pass through gate ${gTopMain}.`,
          `Every lower route must pass through gate ${gBotMain} (since the other lower branch has a free path!).`,
          `Closing gates ${sortedCut[0]} and ${sortedCut[1]} blocks every possible path.`,
        ],
        hintsAr: [
          "ابحث عن الممر المفتوح الذي لا يحتوي على أي بوابة وتتبّع البوابة التي تتحكم به!",
          "المسار العلوي يتفرع إلى بوابتين، لكن هناك بوابة واحدة مشتركة تقع قبل التفرع.",
          "أغلق البوابة المشتركة للطريق العلوي + البوابة المشتركة للطريق السفلي.",
        ],
        hintsEn: [
          "Spot the open lane with no gate — which gate controls access to it?",
          "The upper path splits into two gates, but one bottleneck gate controls both.",
          "Close the bottleneck gate on the upper route and the bottleneck gate on the lower route.",
        ],
      },
      seed: req.seed,
      version: K19_VERSION,
      fingerprint: fingerprints,
      status: "approved",
    };
  },
  solveIndependently(q): IndependentSolverResult {
    const edges = q.parameters.edges as MazeEdgeSpec[];
    const cuts = findAllValidTwoGateCuts(edges);
    const cutSet = new Set(cuts);
    const matching = q.options
      .filter((o) => cutSet.has(o.canonicalValue))
      .map((o) => o.id);
    return {
      matchingOptionIds: matching,
      expectedCanonicalAnswer: cuts.length === 1 ? cuts[0] : "",
      notes: `BFS verified unique 2-gate min-cut: ${cuts.join(", ")}.`,
    };
  },
};

/* ═══════════════════════════════════════════════════════════════════
   L1-K19-10 (Q10): Paper Fold & Straight Cut → Unfolded Piece Count
   ═══════════════════════════════════════════════════════════════════ */
function solvePaperFoldPieces(
  folds: ("vertical" | "horizontal")[],
  cutDir: "horizontal" | "vertical",
  cutCount: 1 | 2
): number {
  const hasFoldAlongCutAxis = folds.includes(cutDir);
  // If folded perpendicular to cut lines, each straight cut creates 1 unfolded line -> cutCount + 1 strips.
  // If folded parallel to cut lines (1 fold along cut axis), each straight cut hits 2 unfolded lines -> 2*cutCount + 1 strips!
  if (hasFoldAlongCutAxis) {
    return 2 * cutCount + 1;
  }
  return cutCount + 1;
}

const FOLD_CONFIGS: {
  id: string;
  folds: ("vertical" | "horizontal")[];
  cutDir: "horizontal" | "vertical";
  cutCount: 1 | 2;
  descAr: string;
  descEn: string;
}[] = [
  {
    id: "v1-h1",
    folds: ["vertical"],
    cutDir: "horizontal",
    cutCount: 1,
    descAr: "طوت سارة ورقةً مربعةً مرةً واحدة عمودياً ثم قصّتها بقصّة أفقية مستقيمة في المنتصف",
    descEn: "Sara folded a square sheet once vertically, then made 1 straight horizontal cut across the middle",
  },
  {
    id: "v1-v1",
    folds: ["vertical"],
    cutDir: "vertical",
    cutCount: 1,
    descAr: "طوت سارة ورقةً مربعةً مرةً واحدة عمودياً ثم قصّتها بقصّة عمودية مستقيمة في المنتصف",
    descEn: "Sara folded a square sheet once vertically, then made 1 straight vertical cut through the middle",
  },
  {
    id: "h1-h1",
    folds: ["horizontal"],
    cutDir: "horizontal",
    cutCount: 1,
    descAr: "طوى خالد ورقةً مربعةً مرةً واحدة أفقياً ثم قصّها بقصّة أفقية مستقيمة في المنتصف",
    descEn: "Khaled folded a square sheet once horizontally, then made 1 straight horizontal cut through the middle",
  },
  {
    id: "vh2-h1",
    folds: ["vertical", "horizontal"],
    cutDir: "horizontal",
    cutCount: 1,
    descAr: "طوت ليلى ورقةً مربعةً مرتين (عمودياً ثم أفقياً) ثم قصّتها بقصّة أفقية مستقيمة في المنتصف",
    descEn: "Layla folded a square sheet twice (vertically then horizontally), then made 1 straight horizontal cut across the middle",
  },
  {
    id: "v1-v2",
    folds: ["vertical"],
    cutDir: "vertical",
    cutCount: 2,
    descAr: "طوى كريم ورقةً مربعةً مرةً واحدة عمودياً ثم قصّها بقصّتين عموديتين متوازيتين",
    descEn: "Karim folded a square sheet once vertically, then made 2 parallel vertical straight cuts",
  },
  {
    id: "vh2-v2",
    folds: ["vertical", "horizontal"],
    cutDir: "vertical",
    cutCount: 2,
    descAr: "طوت نور ورقةً مربعةً مرتين (عمودياً ثم أفقياً) ثم قصّتها بقصّتين عموديتين متوازيتين",
    descEn: "Nour folded a square sheet twice (vertically then horizontally), then made 2 parallel vertical straight cuts",
  },
];

export const L1_K19_10_PAPER_FOLD_CUT: TemplateGeneratorModule = {
  templateId: "L1-K19-10",
  axis: "VIS",
  version: K19_VERSION,
  supportedPoints: [4],
  scenarios: ["default"],
  generate(req): ChallengeQuestionInternal {
    const rng = createDeterministicRng({
      seed: req.seed,
      version: req.version ?? K19_VERSION,
      templateId: "L1-K19-10",
      scenarioId: req.scenarioId ?? "paper-fold-cut",
    });

    const cfg = rng.pick(FOLD_CONFIGS);
    const pieces = solvePaperFoldPieces(cfg.folds, cfg.cutDir, cfg.cutCount);

    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: pieces,
      pedagogicalDistractors: [2, 3, 4, 5, 6, 8],
      minAllowed: 1,
      maxAllowed: 8,
    });

    const parameters = {
      folds: cfg.folds,
      cutDir: cfg.cutDir,
      cutCount: cfg.cutCount,
      pieces,
    };

    const fingerprints = computeQuestionFingerprints({
      templateId: "L1-K19-10",
      scenarioId: cfg.id,
      points: req.points,
      mathParameters: { folds: cfg.folds, cutDir: cfg.cutDir, cutCount: cfg.cutCount },
      canonicalAnswer: String(cfg.id),
      promptAr: JSON.stringify({ cfgId: cfg.id }),
      optionCanonicalOrder: options.map((o) => o.canonicalValue),
    });

    return {
      id: `q_l1_k19_10_${fingerprints.display.slice(0, 8)}`,
      templateId: "L1-K19-10",
      scenarioId: cfg.id,
      axis: "VIS",
      level: 1,
      grades: [1, 2],
      points: req.points,
      difficulty: pointsToDifficulty(req.points),
      type: "single-choice",
      prompt: {
        ar: `${cfg.descAr} كما في الشكل. كم قطعةً منفصلةً ستحصل عليها عند فتح الورقة بالكامل؟`,
        en: `${cfg.descEn} as shown. How many separate pieces will there be after unfolding the paper?`,
      },
      visual: {
        component: "PaperFoldCut",
        rendererVersion: "1.0.0",
        ariaLabelAr: "رسم يوضح خطوات طي ورقة مربعة ثم قصها بالمقص",
        preserveLtrCoordinates: true,
        data: {
          folds: cfg.folds,
          cutDir: cfg.cutDir,
          cutCount: cfg.cutCount,
          captionAr: "تخيّل الورقة بعد فتحها بالكامل",
          captionEn: "Imagine unfolding the cut paper completely",
        },
      },
      options,
      correctOptionId,
      parameters,
      explanation: {
        summaryAr: `عند فتح الورقة نحصل على ${arCount(pieces, AR_NOUNS.piece, "acc")} منفصلة.`,
        summaryEn: `Unfolding the paper produces ${pieces} separate pieces.`,
        stepsAr: [
          "نتتبع أثر خط القصّ الأحمر عندما نفتح الطيات إلى الشكل المربع الأصلي.",
          cfg.folds.includes(cfg.cutDir)
            ? `لأن القصّ موازٍ لخط الطيّ، فإن كل قصّة تصنع خطّي قطع متوازيين عند الفتح (فيصبح المجموع ${2 * cfg.cutCount} خطوط قطع).`
            : `لأن القصّ عمودي على خط الطيّ، فإن كل قصّة تمرّ مستمرة عبر الورقة كاملةً (${cfg.cutCount === 1 ? "خط قطع واحد" : "خطّا قطع"}).`,
          `عدد القطع الناتجة = عدد خطوط القطع المتوازية + 1 = ${arCount(pieces, AR_NOUNS.piece)}.`,
        ],
        stepsEn: [
          "Trace where the red scissor cut lands once every fold is opened back into the square.",
          cfg.folds.includes(cfg.cutDir)
            ? `Because the cut runs parallel to a fold, each cut creates 2 parallel cut lines upon unfolding (${2 * cfg.cutCount} cut lines total).`
            : `Because the cut crosses the fold perpendicularly, it unfolds into ${cfg.cutCount} straight line(s) across the sheet.`,
          `Number of pieces = parallel cut lines + 1 = ${pieces}.`,
        ],
        hintsAr: [
          "انتبه: هل خط المقصّ موازٍ لخط الطيّ أم عمودي عليه؟",
          "القطعة التي تمر عبر حافة الطيّ تبقى قطعة واحدة عريضة بعد الفتح!",
          "تخيّل فتح الورقة وعدّ الشرائط المنفصلة الناتجة.",
        ],
        hintsEn: [
          "Check if the scissor line is parallel or perpendicular to the fold line.",
          "The part touching the folded crease unfolds into one wider connected strip!",
          "Count how many parallel cut lines appear across the unfolded square, then add 1.",
        ],
      },
      seed: req.seed,
      version: K19_VERSION,
      fingerprint: fingerprints,
      status: "approved",
    };
  },
  solveIndependently(q): IndependentSolverResult {
    const { folds, cutDir, cutCount } = q.parameters as {
      folds: ("vertical" | "horizontal")[];
      cutDir: "horizontal" | "vertical";
      cutCount: 1 | 2;
    };
    const ans = solvePaperFoldPieces(folds, cutDir, cutCount);
    const matching = q.options
      .filter((o) => o.canonicalValue === String(ans))
      .map((o) => o.id);
    return {
      matchingOptionIds: matching,
      expectedCanonicalAnswer: String(ans),
      notes: `Unfolded strip topology confirmed ${ans} pieces.`,
    };
  },
};

/* ═══════════════════════════════════════════════════════════════════
   L1-K19-11 (Q11): 5 Overlapping Cards → Complete Top-to-Bottom Order
   ═══════════════════════════════════════════════════════════════════ */
const CARD_FILLS = ["#7C5CFC", "#0EA5E9", "#10B981", "#F59E0B", "#F43F5E"];

// 3 pre-verified 5-card overlap layouts (ordered z=0 bottom .. z=4 top).
// Every z overlaps z+1 cleanly AND every card's top-left corner (x+18, y+22) stays 100% uncovered!
const LAYER_LAYOUTS: { x: number; y: number; w: number; h: number }[][] = [
  // Layout A: Zig-zag downward cascade
  [
    { x: 164, y: 12, w: 92, h: 66 },
    { x: 112, y: 48, w: 92, h: 66 },
    { x: 172, y: 82, w: 92, h: 66 },
    { x: 116, y: 116, w: 92, h: 66 },
    { x: 178, y: 122, w: 92, h: 66 },
  ],
  // Layout B: Staircase right-down
  [
    { x: 18, y: 14, w: 94, h: 70 },
    { x: 64, y: 40, w: 94, h: 70 },
    { x: 110, y: 66, w: 94, h: 70 },
    { x: 156, y: 92, w: 94, h: 70 },
    { x: 202, y: 116, w: 94, h: 70 },
  ],
  // Layout C: Right-stepping wave
  [
    { x: 20, y: 22, w: 90, h: 72 },
    { x: 66, y: 66, w: 90, h: 72 },
    { x: 112, y: 26, w: 90, h: 72 },
    { x: 158, y: 74, w: 90, h: 72 },
    { x: 204, y: 38, w: 90, h: 72 },
  ],
];

export const L1_K19_11_FIVE_LAYERS_ORDER: TemplateGeneratorModule = {
  templateId: "L1-K19-11",
  axis: "SPA",
  version: K19_VERSION,
  supportedPoints: [4],
  scenarios: ["default"],
  generate(req): ChallengeQuestionInternal {
    const rng = createDeterministicRng({
      seed: req.seed,
      version: req.version ?? K19_VERSION,
      templateId: "L1-K19-11",
      scenarioId: req.scenarioId ?? "five-layers-order",
    });

    const layout = rng.pick(LAYER_LAYOUTS);
    const colors = rng.shuffle([...CARD_FILLS]);
    // bottomToTop[0] is bottommost, bottomToTop[4] is topmost
    const bottomToTop = rng.shuffle(["1", "2", "3", "4", "5"]);
    const topToBottom = [...bottomToTop].reverse();
    const askTopToBottom = rng.bool();
    const correctSeq = askTopToBottom ? topToBottom : bottomToTop;
    const correctStr = correctSeq.join(" - ");

    const layers = bottomToTop.map((cardId, zIdx) => ({
      id: cardId,
      labelAr: cardId,
      labelEn: cardId,
      x: layout[zIdx].x,
      y: layout[zIdx].y,
      w: layout[zIdx].w,
      h: layout[zIdx].h,
      fill: colors[zIdx],
      textColor: "#FFFFFF",
    }));

    // Build 4 distinct pedagogical distractors (reversed order + adjacent swaps)
    const distractorSet = new Set<string>();
    const pushDist = (arr: string[]) => {
      const s = arr.join(" - ");
      if (s !== correctStr) distractorSet.add(s);
    };
    pushDist([...correctSeq].reverse());
    for (let i = 0; i < 4; i++) {
      const copy = [...correctSeq];
      [copy[i], copy[i + 1]] = [copy[i + 1], copy[i]];
      pushDist(copy);
    }
    const distractors = rng.sample(Array.from(distractorSet), 4);
    const allOpts = rng.shuffle([correctStr, ...distractors]);

    const options: ChallengeOption[] = CHALLENGE_OPTION_IDS.map((id, idx) => ({
      id,
      labelAr: allOpts[idx],
      labelEn: allOpts[idx],
      canonicalValue: allOpts[idx],
    }));
    const correctOpt = options.find((o) => o.canonicalValue === correctStr)!;

    const parameters = { bottomToTop, askTopToBottom, correctStr };
    const fingerprints = computeQuestionFingerprints({
      templateId: "L1-K19-11",
      scenarioId: askTopToBottom ? "top-to-bottom" : "bottom-to-top",
      points: req.points,
      mathParameters: { bottomToTop, askTopToBottom },
      canonicalAnswer: String(askTopToBottom ? "top-to-bottom" : "bottom-to-top"),
      promptAr: JSON.stringify({ bottomToTop, askTopToBottom, layoutIdx: LAYER_LAYOUTS.indexOf(layout) }),
      optionCanonicalOrder: options.map((o) => o.canonicalValue),
    });

    return {
      id: `q_l1_k19_11_${fingerprints.display.slice(0, 8)}`,
      templateId: "L1-K19-11",
      scenarioId: askTopToBottom ? "top-to-bottom" : "bottom-to-top",
      axis: "SPA",
      level: 1,
      grades: [1, 2],
      points: req.points,
      difficulty: pointsToDifficulty(req.points),
      type: "single-choice",
      prompt: {
        ar: askTopToBottom
          ? "وُضعت 5 بطاقاتٍ ملونةٍ فوق بعضها كما في الشكل. ما ترتيب البطاقات من الأعلى إلى الأسفل (ابدأ من اليسار)؟"
          : "وُضعت 5 بطاقاتٍ ملونةٍ فوق بعضها كما في الشكل. ما ترتيب البطاقات من الأسفل إلى الأعلى (ابدأ من اليسار)؟",
        en: askTopToBottom
          ? "Five colored cards were placed on top of one another. What is their exact order from TOP to BOTTOM?"
          : "Five colored cards were placed on top of one another. What is their exact order from BOTTOM to TOP?",
      },
      visual: {
        component: "LayerScene",
        rendererVersion: "1.0.0",
        ariaLabelAr: "خمس بطاقات ملونة مرقمة من 1 إلى 5 متداخلة فوق بعضها",
        preserveLtrCoordinates: true,
        data: {
          layers,
          captionAr: askTopToBottom ? "الترتيب المطلوب: الأعلى ← الأسفل" : "الترتيب المطلوب: الأسفل ← الأعلى",
          captionEn: askTopToBottom ? "Order: Top → Bottom" : "Order: Bottom → Top",
        },
      },
      options,
      correctOptionId: correctOpt.id,
      parameters,
      explanation: {
        summaryAr: `الترتيب الصحيح هو: ${correctStr}.`,
        summaryEn: `The exact order is: ${correctStr}.`,
        stepsAr: [
          `نبدأ بالبطاقة الظاهرة كاملةً دون أن يغطيها أي جزء من بطاقة أخرى، وهي البطاقة (${topToBottom[0]}) في الأعلى.`,
          `ثم نرفعها ذهنياً فنجد تحتها مباشرة البطاقة (${topToBottom[1]}) ثم (${topToBottom[2]}) ثم (${topToBottom[3]}) وأخيراً (${topToBottom[4]}) في الأسفل.`,
          `إذن الترتيب المطلوب هو: ${correctStr}.`,
        ],
        stepsEn: [
          `Spot the completely uncovered card first: card ${topToBottom[0]} is on top.`,
          `Peeling off one card at a time reveals ${topToBottom[1]}, then ${topToBottom[2]}, then ${topToBottom[3]}, down to ${topToBottom[4]} at the bottom.`,
          `So the requested order is ${correctStr}.`,
        ],
        hintsAr: [
          "ابحث أولاً عن البطاقة التي تظهر كاملةً دون أن يغطيها شيء — إنها في الأعلى!",
          "تتبّع كل بطاقة والبطاقة التي تغطي طرفها مباشرة.",
          "تأكد هل السؤال يطلب من الأعلى إلى الأسفل أم العكس!",
        ],
        hintsEn: [
          "Find the card with all 4 corners completely visible — it is on top!",
          "Follow which card overlaps the edge of the next card.",
          "Double-check whether the question asks top-to-bottom or bottom-to-top!",
        ],
      },
      seed: req.seed,
      version: K19_VERSION,
      fingerprint: fingerprints,
      status: "approved",
    };
  },
  solveIndependently(q): IndependentSolverResult {
    const { bottomToTop, askTopToBottom } = q.parameters as {
      bottomToTop: string[];
      askTopToBottom: boolean;
    };
    const expected = (askTopToBottom ? [...bottomToTop].reverse() : bottomToTop).join(" - ");
    const matching = q.options
      .filter((o) => o.canonicalValue === expected)
      .map((o) => o.id);
    return {
      matchingOptionIds: matching,
      expectedCanonicalAnswer: expected,
      notes: `Verified painter's z-order sequence: ${expected}.`,
    };
  },
};

/* ═══════════════════════════════════════════════════════════════════
   L1-K19-12 (Q12): Cat to Milk Grid — Count Distinct Right/Down Routes
   ═══════════════════════════════════════════════════════════════════ */
function countRightDownPaths(
  rows: number,
  cols: number,
  blocked: [number, number] | null
): number {
  const dp: number[][] = Array.from({ length: rows }, () => Array(cols).fill(0));
  dp[0][0] = 1;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (r === 0 && c === 0) continue;
      if (blocked && blocked[0] === r && blocked[1] === c) {
        dp[r][c] = 0;
        continue;
      }
      dp[r][c] = (r > 0 ? dp[r - 1][c] : 0) + (c > 0 ? dp[r][c - 1] : 0);
    }
  }
  return dp[rows - 1][cols - 1];
}

const GRID_ROUTE_PRESETS: {
  id: string;
  rows: number;
  cols: number;
  blocked: [number, number] | null;
}[] = [
  { id: "3x3-open", rows: 3, cols: 3, blocked: null }, // 6 routes
  { id: "3x4-open", rows: 3, cols: 4, blocked: null }, // 10 routes
  { id: "2x4-open", rows: 2, cols: 4, blocked: null }, // 4 routes
  { id: "3x4-blk1", rows: 3, cols: 4, blocked: [1, 1] }, // 4 routes
  { id: "3x4-blk2", rows: 3, cols: 4, blocked: [1, 2] }, // 4 routes
  { id: "3x4-blk3", rows: 3, cols: 4, blocked: [0, 2] }, // 7 routes
  { id: "3x3-blk", rows: 3, cols: 3, blocked: [1, 0] }, // 3 routes
];

const ROUTE_ACTORS = [
  { id: "cat", sAr: "قطة", sDefAr: "القطة", verbAr: "تسلكه", sEn: "Cat", gAr: "حليب", gDefAr: "الحليب", gEn: "Milk" },
  { id: "bee", sAr: "نحلة", sDefAr: "النحلة", verbAr: "تسلكه", sEn: "Bee", gAr: "زهرة", gDefAr: "الزهرة", gEn: "Flower" },
  { id: "bunny", sAr: "أرنب", sDefAr: "الأرنب", verbAr: "يسلكه", sEn: "Bunny", gAr: "جزر", gDefAr: "الجزر", gEn: "Carrot" },
];

export const L1_K19_12_GRID_ROUTES: TemplateGeneratorModule = {
  templateId: "L1-K19-12",
  axis: "PTH",
  version: K19_VERSION,
  supportedPoints: [4],
  scenarios: ["default"],
  generate(req): ChallengeQuestionInternal {
    const rng = createDeterministicRng({
      seed: req.seed,
      version: req.version ?? K19_VERSION,
      templateId: "L1-K19-12",
      scenarioId: req.scenarioId ?? "grid-routes",
    });

    const preset = rng.pick(GRID_ROUTE_PRESETS);
    const actor = rng.pick(ROUTE_ACTORS);
    const routeCount = countRightDownPaths(preset.rows, preset.cols, preset.blocked);

    const cells = [];
    for (let r = 0; r < preset.rows; r++) {
      for (let c = 0; c < preset.cols; c++) {
        if (r === 0 && c === 0) {
          cells.push({ text: actor.sAr, bg: "#DCFCE7", textColor: "#166534", highlight: true });
        } else if (r === preset.rows - 1 && c === preset.cols - 1) {
          cells.push({ text: actor.gAr, bg: "#FEF3C7", textColor: "#92400E", highlight: true });
        } else if (preset.blocked && preset.blocked[0] === r && preset.blocked[1] === c) {
          cells.push({ text: "✖", bg: "#1E293B", textColor: "#F87171" });
        } else {
          cells.push({ text: "", bg: "#FFFFFF" });
        }
      }
    }

    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: routeCount,
      pedagogicalDistractors: [routeCount - 1, routeCount + 1, routeCount + 2, routeCount - 2],
      minAllowed: 2,
      maxAllowed: 14,
    });

    const parameters = {
      rows: preset.rows,
      cols: preset.cols,
      blocked: preset.blocked,
      routeCount,
    };
    const fingerprints = computeQuestionFingerprints({
      templateId: "L1-K19-12",
      scenarioId: `${preset.id}-${actor.id}`,
      points: req.points,
      mathParameters: { rows: preset.rows, cols: preset.cols, blocked: preset.blocked },
      canonicalAnswer: String(`${preset.id}-${actor.id}`),
      promptAr: JSON.stringify({ preset: preset.id, actor: actor.id }),
      optionCanonicalOrder: options.map((o) => o.canonicalValue),
    });

    return {
      id: `q_l1_k19_12_${fingerprints.display.slice(0, 8)}`,
      templateId: "L1-K19-12",
      scenarioId: `${preset.id}-${actor.id}`,
      axis: "PTH",
      level: 1,
      grades: [1, 2],
      points: req.points,
      difficulty: pointsToDifficulty(req.points),
      type: "single-choice",
      prompt: {
        ar: preset.blocked
          ? `كم طريقاً مختلفاً يمكن أن ${actor.verbAr} ${actor.sDefAr} للوصول إلى ${actor.gDefAr} إذا كان مسموحاً بالحركة يميناً (→) أو لأسفل (↓) فقط دون المرور بالمربع المغلق (✖)؟`
          : `كم طريقاً مختلفاً يمكن أن ${actor.verbAr} ${actor.sDefAr} للوصول إلى ${actor.gDefAr} إذا كان مسموحاً بالحركة يميناً (→) أو لأسفل (↓) فقط؟`,
        en: preset.blocked
          ? `How many different paths can the ${actor.sEn} take to reach the ${actor.gEn} moving ONLY Right (→) or Down (↓) while avoiding the blocked cell (✖)?`
          : `How many different paths can the ${actor.sEn} take to reach the ${actor.gEn} moving ONLY Right (→) or Down (↓)?`,
      },
      visual: {
        component: "NumberGrid",
        rendererVersion: "1.0.0",
        ariaLabelAr: `شبكة ${preset.rows} في ${preset.cols} لحساب عدد المسارات من ${actor.sDefAr} إلى ${actor.gDefAr}`,
        preserveLtrCoordinates: true,
        data: {
          rows: preset.rows,
          cols: preset.cols,
          cells,
          captionAr: "الحركة المسموحة: يميناً (→) أو لأسفل (↓) فقط",
          captionEn: "Allowed moves: Right (→) or Down (↓) only",
        },
      },
      options,
      correctOptionId,
      parameters,
      explanation: {
        summaryAr: `يوجد بالضبط ${arCount(routeCount, AR_NOUNS.route)} مختلفة للوصول إلى الهدف.`,
        summaryEn: `There are exactly ${routeCount} distinct routes to the goal.`,
        stepsAr: [
          "نكتب في كل مربع عدد الطرق التي توصلنا إليه (البداية = 1).",
          "في كل مربع جديد، نجمع عدد طرق المربع الذي فوقه + المربع الذي على يساره.",
          `نصل في النهاية إلى المجموع ${arCount(routeCount, AR_NOUNS.route)} مختلفة.`,
        ],
        stepsEn: [
          "Write the number of ways to enter each square, starting with 1 at the top-left.",
          "For every other open cell, add the number from the cell above plus the cell to the left.",
          `The bottom-right goal cell equals ${routeCount} routes.`,
        ],
        hintsAr: [
          "عدّ الطرق التي تبدأ بالتحرك يميناً أولاً، ثم الطرق التي تبدأ بالتحرك لأسفل أولاً.",
          "جرّب كتابة رقم صغير في كل مربع يمثل عدد الطرق للوصول إليه!",
          "المربع الذي فيه (✖) لا يمكن الدخول إليه، فنعتبر طرقه صفراً.",
        ],
        hintsEn: [
          "Count paths starting Right first, then paths starting Down first.",
          "Try writing the number of ways to reach each square by adding top + left!",
          "A blocked (✖) square has 0 ways to pass through it.",
        ],
      },
      seed: req.seed,
      version: K19_VERSION,
      fingerprint: fingerprints,
      status: "approved",
    };
  },
  solveIndependently(q): IndependentSolverResult {
    const { rows, cols, blocked } = q.parameters as {
      rows: number;
      cols: number;
      blocked: [number, number] | null;
    };
    const ans = countRightDownPaths(rows, cols, blocked);
    const matching = q.options
      .filter((o) => o.canonicalValue === String(ans))
      .map((o) => o.id);
    return {
      matchingOptionIds: matching,
      expectedCanonicalAnswer: String(ans),
      notes: `Pascal DP confirmed ${ans} Right/Down paths on ${rows}×${cols} grid.`,
    };
  },
};

/* ═══════════════════════════════════════════════════════════════════
   L1-K19-13 (Q13): Woven Strips Back View (Mirror + Over/Under Invert)
   ═══════════════════════════════════════════════════════════════════ */
type WeaveMat = [[boolean, boolean], [boolean, boolean]];

function encodeWeave(m: WeaveMat): string {
  return `${m[0][0] ? 1 : 0}${m[0][1] ? 1 : 0}${m[1][0] ? 1 : 0}${m[1][1] ? 1 : 0}`;
}

function decodeWeave(code: string): WeaveMat {
  return [
    [code[0] === "1", code[1] === "1"],
    [code[2] === "1", code[3] === "1"],
  ];
}

function computeBackView(front: WeaveMat): WeaveMat {
  // Flip horizontally (left <-> right) AND invert over/under!
  return [
    [!front[0][1], !front[0][0]],
    [!front[1][1], !front[1][0]],
  ];
}

const WEAVE_THEMES = [
  { id: "red-gray", vc: "#EF4444", hc: "#E2E8F0", ar: "الأحمر", en: "red" },
  { id: "purple-silver", vc: "#7C5CFC", hc: "#E2E8F0", ar: "البنفسجي", en: "purple" },
  { id: "teal-sand", vc: "#10B981", hc: "#FEF3C7", ar: "الأخضر", en: "green" },
];

// Asymmetric weave patterns so front, back, pure-mirror, pure-invert are all distinct!
const ASYMMETRIC_FRONT_CODES = ["1000", "0100", "0010", "0001", "1110", "1101", "1011", "0111", "1001", "0110"];

export const L1_K19_13_WOVEN_BACK_VIEW: TemplateGeneratorModule = {
  templateId: "L1-K19-13",
  axis: "VIS",
  version: K19_VERSION,
  supportedPoints: [4],
  scenarios: ["default"],
  generate(req): ChallengeQuestionInternal {
    const rng = createDeterministicRng({
      seed: req.seed,
      version: req.version ?? K19_VERSION,
      templateId: "L1-K19-13",
      scenarioId: req.scenarioId ?? "woven-back-view",
    });

    const theme = rng.pick(WEAVE_THEMES);
    const frontCode = rng.pick(ASYMMETRIC_FRONT_CODES);
    const front = decodeWeave(frontCode);
    const back = computeBackView(front);
    const backCode = encodeWeave(back);

    // Pedagogical distractors: front unchanged, inverted-without-mirror, mirrored-without-invert, + other distinct weaves
    const pureInvert: WeaveMat = [
      [!front[0][0], !front[0][1]],
      [!front[1][0], !front[1][1]],
    ];
    const pureMirror: WeaveMat = [
      [front[0][1], front[0][0]],
      [front[1][1], front[1][0]],
    ];

    const distSet = new Set<string>();
    for (const cand of [frontCode, encodeWeave(pureInvert), encodeWeave(pureMirror)]) {
      if (cand !== backCode) distSet.add(cand);
    }
    const allCodes = Array.from({ length: 16 }, (_, n) => n.toString(2).padStart(4, "0"));
    for (const c of rng.shuffle(allCodes)) {
      if (distSet.size >= 4) break;
      if (c !== backCode && c !== "0000" && c !== "1111") distSet.add(c);
    }

    const optionCodes = rng.shuffle([backCode, ...Array.from(distSet).slice(0, 4)]);
    const options: ChallengeOption[] = CHALLENGE_OPTION_IDS.map((id, idx) => {
      const code = optionCodes[idx];
      return {
        id,
        labelAr: `الشكل ${id}`,
        labelEn: `Figure ${id}`,
        canonicalValue: code,
        visual: {
          component: "WovenStrips",
          rendererVersion: "1.0.0",
          ariaLabelAr: `نسج شرائط الخيار ${id}`,
          preserveLtrCoordinates: true,
          data: {
            vertOnTop: decodeWeave(code),
            vertColor: theme.vc,
            horizColor: theme.hc,
            compact: true,
          },
        },
      };
    });

    const correctOpt = options.find((o) => o.canonicalValue === backCode)!;
    const parameters = { frontCode, backCode };
    const fingerprints = computeQuestionFingerprints({
      templateId: "L1-K19-13",
      scenarioId: theme.id,
      points: req.points,
      mathParameters: { frontCode, optionCodes },
      canonicalAnswer: String(theme.id),
      promptAr: JSON.stringify({ frontCode, optionCodes, theme: theme.id }),
      optionCanonicalOrder: options.map((o) => o.canonicalValue),
    });

    return {
      id: `q_l1_k19_13_${fingerprints.display.slice(0, 8)}`,
      templateId: "L1-K19-13",
      scenarioId: theme.id,
      axis: "VIS",
      level: 1,
      grades: [1, 2],
      points: req.points,
      difficulty: pointsToDifficulty(req.points),
      type: "single-choice",
      prompt: {
        ar: "شُبكت أربعة شرائط معاً كما يظهر من الأمام في الصورة. كيف سيبدو هذا الشكل تماماً إذا نظرنا إليه من الخلف؟",
        en: "Four strips are woven together as seen from the FRONT. How will the weave look when viewed from the BACK?",
      },
      visual: {
        component: "WovenStrips",
        rendererVersion: "1.0.0",
        ariaLabelAr: "أربعة شرائط متقاطعة ومنسوجة تظهر من الجهة الأمامية",
        preserveLtrCoordinates: true,
        data: {
          vertOnTop: front,
          vertColor: theme.vc,
          horizColor: theme.hc,
        },
      },
      options,
      correctOptionId: correctOpt.id,
      parameters,
      explanation: {
        summaryAr: `من الخلف ينعكس اليمين مع اليسار، وكل شريط كان فوق الآخر يصبح تحته — الإجابة الصحيحة هي (${correctOpt.id}).`,
        summaryEn: `From the back, left and right swap AND every over-crossing becomes an under-crossing — matching (${correctOpt.id}).`,
        stepsAr: [
          "عند النظر من الخلف يتبدّل العمود الأيسر مع العمود الأيمن.",
          "وفي كل تقاطع: الشريط الذي كان في الأمام يصبح الآن في الخلف (مخفياً تحت الآخر).",
          `بتطبيق القاعدتين على التقاطعات الأربعة يطابق الشكل (${correctOpt.id}) تماماً.`,
        ],
        stepsEn: [
          "Looking from behind swaps the left column with the right column.",
          "At every crossing, the strip that was on top in front goes underneath in the back.",
          `Applying both rules to all 4 crossings gives figure (${correctOpt.id}).`,
        ],
        hintsAr: [
          "إذا كان الشريط العمودي يغطي الأفقي من الأمام، فماذا نرى من الخلف؟ نرى الأفقي فوقه!",
          "لا تنسَ أن الجهة اليمنى من الأمام تصبح الجهة اليسرى عند النظر من الخلف.",
          "افحص التقاطع العلوي الأيمن في الأمام، ثم ابحث عن عكسه في العلوي الأيسر بالخيارات.",
        ],
        hintsEn: [
          "If the vertical strip is on top in front, the horizontal strip is on top from behind!",
          "Remember that right in front becomes left from the back.",
          "Check the top-right crossing in front, then look for its opposite at top-left in the options.",
        ],
      },
      seed: req.seed,
      version: K19_VERSION,
      fingerprint: fingerprints,
      status: "approved",
    };
  },
  solveIndependently(q): IndependentSolverResult {
    const front = decodeWeave(q.parameters.frontCode as string);
    const backCode = encodeWeave(computeBackView(front));
    const matching = q.options
      .filter((o) => o.canonicalValue === backCode)
      .map((o) => o.id);
    return {
      matchingOptionIds: matching,
      expectedCanonicalAnswer: backCode,
      notes: `Verified horizontal-mirror + over/under inversion -> ${backCode}.`,
    };
  },
};

/* ═══════════════════════════════════════════════════════════════════
   L1-K19-14 (Q14): Five 4-Cube Solids — Least Paint (Min Surface Area)
   ═══════════════════════════════════════════════════════════════════ */
interface VoxelPt {
  x: number;
  y: number;
  z: number;
}

function computeVoxelSurfaceArea(voxels: VoxelPt[]): number {
  const occupied = new Set(voxels.map((v) => `${v.x},${v.y},${v.z}`));
  const dirs = [
    [1, 0, 0],
    [-1, 0, 0],
    [0, 1, 0],
    [0, -1, 0],
    [0, 0, 1],
    [0, 0, -1],
  ];
  let faces = 0;
  for (const v of voxels) {
    for (const [dx, dy, dz] of dirs) {
      if (!occupied.has(`${v.x + dx},${v.y + dy},${v.z + dz}`)) faces++;
    }
  }
  return faces;
}

const COMPACT_2X2_VARIANTS: { id: string; voxels: VoxelPt[] }[] = [
  // Flat 2×2 (16 faces)
  {
    id: "sq-flat",
    voxels: [
      { x: 0, y: 0, z: 0 },
      { x: 1, y: 0, z: 0 },
      { x: 0, y: 1, z: 0 },
      { x: 1, y: 1, z: 0 },
    ],
  },
  // Vertical 2×2 wall (16 faces)
  {
    id: "sq-wall",
    voxels: [
      { x: 0, y: 0, z: 0 },
      { x: 1, y: 0, z: 0 },
      { x: 0, y: 0, z: 1 },
      { x: 1, y: 0, z: 1 },
    ],
  },
];

// Every tree-like 4-cube solid has strictly 18 exposed faces!
const TREE_4CUBE_DISTRACTORS: { id: string; voxels: VoxelPt[] }[] = [
  {
    id: "bar-x",
    voxels: [
      { x: 0, y: 0, z: 0 },
      { x: 1, y: 0, z: 0 },
      { x: 2, y: 0, z: 0 },
      { x: 3, y: 0, z: 0 },
    ],
  },
  {
    id: "L-shape",
    voxels: [
      { x: 0, y: 0, z: 0 },
      { x: 1, y: 0, z: 0 },
      { x: 2, y: 0, z: 0 },
      { x: 2, y: 0, z: 1 },
    ],
  },
  {
    id: "T-shape",
    voxels: [
      { x: 0, y: 0, z: 0 },
      { x: 1, y: 0, z: 0 },
      { x: 2, y: 0, z: 0 },
      { x: 1, y: 0, z: 1 },
    ],
  },
  {
    id: "Z-shape",
    voxels: [
      { x: 0, y: 0, z: 0 },
      { x: 1, y: 0, z: 0 },
      { x: 1, y: 1, z: 0 },
      { x: 2, y: 1, z: 0 },
    ],
  },
  {
    id: "tower-L",
    voxels: [
      { x: 0, y: 0, z: 0 },
      { x: 1, y: 0, z: 0 },
      { x: 0, y: 1, z: 0 },
      { x: 0, y: 0, z: 1 },
    ],
  },
];

const VOXEL_COLORS = ["purple", "amber", "emerald", "sky", "rose"] as const;

export const L1_K19_14_LEAST_PAINT_CUBES: TemplateGeneratorModule = {
  templateId: "L1-K19-14",
  axis: "SPA",
  version: K19_VERSION,
  supportedPoints: [4],
  scenarios: ["default"],
  generate(req): ChallengeQuestionInternal {
    const rng = createDeterministicRng({
      seed: req.seed,
      version: req.version ?? K19_VERSION,
      templateId: "L1-K19-14",
      scenarioId: req.scenarioId ?? "least-paint-cubes",
    });

    const color = rng.pick(VOXEL_COLORS);
    const compactShape = rng.pick(COMPACT_2X2_VARIANTS);
    const chosenDistractors = rng.sample(TREE_4CUBE_DISTRACTORS, 4);
    const allShapes = rng.shuffle([compactShape, ...chosenDistractors]);

    const options: ChallengeOption[] = CHALLENGE_OPTION_IDS.map((id, idx) => {
      const sh = allShapes[idx];
      return {
        id,
        labelAr: `المجسم ${id}`,
        labelEn: `Solid ${id}`,
        canonicalValue: sh.id,
        visual: {
          component: "VoxelScene",
          rendererVersion: "1.0.0",
          ariaLabelAr: `مجسم ثلاثي الأبعاد من 4 مكعبات للخيار ${id}`,
          preserveLtrCoordinates: true,
          data: {
            voxels: sh.voxels.map((v) => ({ ...v, color })),
          },
        },
      };
    });

    const correctOpt = options.find((o) => o.canonicalValue === compactShape.id)!;
    const optionVoxels = Object.fromEntries(allShapes.map((s) => [s.id, s.voxels]));
    const parameters = { optionVoxels, correctId: compactShape.id };

    const fingerprints = computeQuestionFingerprints({
      templateId: "L1-K19-14",
      scenarioId: compactShape.id,
      points: req.points,
      mathParameters: { order: allShapes.map((s) => s.id) },
      canonicalAnswer: String(compactShape.id),
      promptAr: JSON.stringify({ order: allShapes.map((s) => s.id), color }),
      optionCanonicalOrder: options.map((o) => o.canonicalValue),
    });

    return {
      id: `q_l1_k19_14_${fingerprints.display.slice(0, 8)}`,
      templateId: "L1-K19-14",
      scenarioId: compactShape.id,
      axis: "SPA",
      level: 1,
      grades: [1, 2],
      points: req.points,
      difficulty: pointsToDifficulty(req.points),
      type: "single-choice",
      prompt: {
        ar: "صُنعت خمسةُ مجسماتٍ مختلفةٍ باستخدام 4 مكعبات متماثلة في كل مجسم. أيُّ مجسمٍ يحتاج إلى أقلِّ كميةٍ من الدهان لتلوين سطحه الخارجي بالكامل (بما في ذلك الأسفل)؟",
        en: "Five different 3D shapes are glued together from 4 identical cubes each. Which shape needs the LEAST paint to cover its entire outside surface (including the bottom)?",
      },
      visual: {
        component: "VoxelScene",
        rendererVersion: "1.0.0",
        ariaLabelAr: "مكعب واحد يوضح أن المكعبات الملتصقة تخفي الأوجه المتلاصقة عن الدهان",
        preserveLtrCoordinates: true,
        data: {
          voxels: [{ x: 0, y: 0, z: 0, color }],
          captionAr: "كلما التصقت وجوه أكثر معاً، قلّت الوجوه الظاهرة للدهان!",
          captionEn: "More glued faces touching = fewer outside faces to paint!",
        },
      },
      options,
      correctOptionId: correctOpt.id,
      parameters,
      explanation: {
        summaryAr: `المجسم (${correctOpt.id}) المربّع (2×2) له 4 مواضع التصاق بين مكعباته، فيبقى 16 وجهاً ظاهراً فقط للدهان (أقل من 18 في بقية المجسمات).`,
        summaryEn: `The compact 2×2 block (${correctOpt.id}) has 4 internal glued joints, leaving only 16 outside faces to paint (vs 18 for all other shapes).`,
        stepsAr: [
          "للمكعبات الأربعة منفصلةً: 4 × 6 = 24 وجهاً.",
          "في المجسمات الأربعة الممتدة توجد 3 مواضع التصاق فقط (تُخفي 6 أوجه)، فيتبقى 24 − 6 = 18 وجهاً للدهان.",
          `أما في المجسم المربع (${correctOpt.id}) فتوجد 4 مواضع التصاق (تُخفي 8 أوجه)، فيتبقى 24 − 8 = 16 وجهاً فقط — وهو الأقل!`,
        ],
        stepsEn: [
          "Four separate cubes have 4 × 6 = 24 faces.",
          "Each of the other four shapes has only 3 glued joints (hiding 6 faces), leaving 18 faces to paint.",
          `The compact 2×2 block (${correctOpt.id}) has 4 glued joints (hiding 8 faces), leaving only 16 faces — the least paint!`,
        ],
        hintsAr: [
          "كلما كان المجسم متراصّاً أكثر، قلّت الأوجه المكشوفة للهواء والدهان.",
          "عدّ مواضع الالتصاق بين كل مكعبين متجاورين في كل شكل.",
          "الشكل الذي يتكوّن من 4 مكعبات متراصة في مربع (2×2) يخفي أكبر عدد من الأوجه الداخلية!",
        ],
        hintsEn: [
          "A more compact shape hides more faces inside, needing less paint.",
          "Count how many pairs of touching cubes are glued together in each shape.",
          "The compact 2×2 block has 4 glued joints instead of 3!",
        ],
      },
      seed: req.seed,
      version: K19_VERSION,
      fingerprint: fingerprints,
      status: "approved",
    };
  },
  solveIndependently(q): IndependentSolverResult {
    const optionVoxels = q.parameters.optionVoxels as Record<string, VoxelPt[]>;
    const areas = q.options.map((o) => ({
      id: o.id,
      area: computeVoxelSurfaceArea(optionVoxels[o.canonicalValue]),
    }));
    const minArea = Math.min(...areas.map((a) => a.area));
    const matching = areas.filter((a) => a.area === minArea).map((a) => a.id);
    return {
      matchingOptionIds: matching,
      expectedCanonicalAnswer: matching[0] ? q.options.find((o) => o.id === matching[0])!.canonicalValue : "",
      notes: `3D surface-area solver found unique min = ${minArea} faces.`,
    };
  },
};

/* ═══════════════════════════════════════════════════════════════════
   L1-K19-15 (Q15): Floor Tiling — Deduce Room Length from Tile Width
   ═══════════════════════════════════════════════════════════════════ */
const FLOOR_BLOCK_LAYOUTS: {
  id: string;
  ratioK: number;
  blocks: ("V" | "H")[];
}[] = [
  { id: "k2-vvvh", ratioK: 2, blocks: ["V", "V", "H", "V", "H"] }, // 3 + 4 = 7w
  { id: "k2-vhvh", ratioK: 2, blocks: ["V", "H", "V", "H"] }, // 2 + 4 = 6w
  { id: "k3-vhv", ratioK: 3, blocks: ["V", "V", "H", "V"] }, // 3 + 3 = 6w
  { id: "k3-hhv", ratioK: 3, blocks: ["V", "H", "H"] }, // 1 + 6 = 7w
  { id: "k3-vhvh", ratioK: 3, blocks: ["V", "H", "V", "H"] }, // 2 + 6 = 8w
  { id: "k2-hhv", ratioK: 2, blocks: ["V", "H", "H", "H"] }, // 1 + 6 = 7w
];

export const L1_K19_15_FLOOR_TILING: TemplateGeneratorModule = {
  templateId: "L1-K19-15",
  axis: "MEA",
  version: K19_VERSION,
  supportedPoints: [4],
  scenarios: ["default"],
  generate(req): ChallengeQuestionInternal {
    const rng = createDeterministicRng({
      seed: req.seed,
      version: req.version ?? K19_VERSION,
      templateId: "L1-K19-15",
      scenarioId: req.scenarioId ?? "floor-tiling",
    });

    const preset = rng.pick(FLOOR_BLOCK_LAYOUTS);
    const tileWidthM = rng.pick([1, 2]);
    const vCount = preset.blocks.filter((b) => b === "V").length;
    const hCount = preset.blocks.filter((b) => b === "H").length;
    const tileLengthM = preset.ratioK * tileWidthM;
    const roomLengthM = (vCount + hCount * preset.ratioK) * tileWidthM;

    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: roomLengthM,
      pedagogicalDistractors: [
        roomLengthM - tileWidthM,
        roomLengthM + tileWidthM,
        roomLengthM + 2 * tileWidthM,
        (vCount + hCount) * tileWidthM,
      ],
      minAllowed: 3,
      maxAllowed: 25,
      formatAr: (n) => `${n} م`,
      formatEn: (n) => `${n} m`,
    });

    const parameters = {
      ratioK: preset.ratioK,
      tileWidthM,
      blocks: preset.blocks,
      roomLengthM,
    };

    const fingerprints = computeQuestionFingerprints({
      templateId: "L1-K19-15",
      scenarioId: preset.id,
      points: req.points,
      mathParameters: { ratioK: preset.ratioK, tileWidthM, blocks: preset.blocks },
      canonicalAnswer: String(preset.id),
      promptAr: JSON.stringify({ preset: preset.id, tileWidthM }),
      optionCanonicalOrder: options.map((o) => o.canonicalValue),
    });

    return {
      id: `q_l1_k19_15_${fingerprints.display.slice(0, 8)}`,
      templateId: "L1-K19-15",
      scenarioId: preset.id,
      axis: "MEA",
      level: 1,
      grades: [1, 2],
      points: req.points,
      difficulty: pointsToDifficulty(req.points),
      type: "single-choice",
      prompt: {
        ar: `بُلّطت أرضيةُ غرفةٍ ببلاطاتٍ مستطيلةٍ متطابقة تماماً، عرض كل بلاطة ${tileWidthM} متر كما في الشكل. ما طول الغرفة الكلي؟`,
        en: `A room floor is tiled with identical rectangular tiles, each ${tileWidthM} m wide as shown. What is the total length of the room?`,
      },
      visual: {
        component: "FloorTiling",
        rendererVersion: "1.0.0",
        ariaLabelAr: `أرضية مبلطة ببلاطات مستطيلة متطابقة عرض الواحدة ${tileWidthM} متر`,
        preserveLtrCoordinates: true,
        data: {
          ratioK: preset.ratioK,
          tileWidthM,
          blocks: preset.blocks,
        },
      },
      options,
      correctOptionId,
      parameters,
      explanation: {
        summaryAr: `طول البلاطة الواحدة يساوي ${tileLengthM} م، وبالتالي طول الغرفة الكلي = ${roomLengthM} م.`,
        summaryEn: `Each tile is ${tileLengthM} m long, so the total room length is ${roomLengthM} m.`,
        stepsAr: [
          `نلاحظ عمودياً أن ارتفاع بلاطة واحدة واقفة يساوي مجموع عرض ${preset.ratioK} بلاطات نائمة.`,
          `إذن طول البلاطة الواحدة = ${preset.ratioK} × ${tileWidthM} = ${tileLengthM} م.`,
          `على امتداد الغرفة لدينا ${vCount} عرضاً (${vCount * tileWidthM} م) و ${hCount} طولاً (${hCount * tileLengthM} م)، فالمجموع = ${roomLengthM} م.`,
        ],
        stepsEn: [
          `Vertically, 1 standing tile matches the height of ${preset.ratioK} stacked horizontal tiles.`,
          `So the length of one tile is ${preset.ratioK} × ${tileWidthM} = ${tileLengthM} m.`,
          `Across the floor we have ${vCount} widths (${vCount * tileWidthM} m) + ${hCount} lengths (${hCount * tileLengthM} m) = ${roomLengthM} m.`,
        ],
        hintsAr: [
          "اكتشف أولاً كم يساوي طول البلاطة الواحدة بمقارنة البلاطة الواقفة مع البلاطات المرصوصة فوق بعضها!",
          `تتطابق ${preset.ratioK} بلاطات أفقية فوق بعضها مع طول بلاطة واحدة عمودية.`,
          "اجمع أطوال وعروض البلاطات على امتداد الحافة السفلية للغرفة.",
        ],
        hintsEn: [
          "First find the length of one tile by comparing a standing tile to the stacked horizontal tiles!",
          `${preset.ratioK} stacked horizontal tiles equal the length of 1 standing tile.`,
          "Add up the widths and lengths along the bottom edge of the floor.",
        ],
      },
      seed: req.seed,
      version: K19_VERSION,
      fingerprint: fingerprints,
      status: "approved",
    };
  },
  solveIndependently(q): IndependentSolverResult {
    const { ratioK, tileWidthM, blocks } = q.parameters as {
      ratioK: number;
      tileWidthM: number;
      blocks: ("V" | "H")[];
    };
    const total = blocks.reduce(
      (sum, b) => sum + (b === "V" ? tileWidthM : ratioK * tileWidthM),
      0
    );
    const matching = q.options
      .filter((o) => o.canonicalValue === String(total))
      .map((o) => o.id);
    return {
      matchingOptionIds: matching,
      expectedCanonicalAnswer: String(total),
      notes: `Verified room length = ${total} m.`,
    };
  },
};

/* ═══════════════════════════════════════════════════════════════════
   L1-K19-16 (Q16): Train Journey Timeline — Find Missing Leg Duration
   ═══════════════════════════════════════════════════════════════════ */
const JOURNEY_ROUTES = [
  { id: "r1", sAr: "محطة النور", sEn: "Nour Station", eAr: "محطة الواحة", eEn: "Oasis Station" },
  { id: "r2", sAr: "مدينة النخيل", sEn: "Palm City", eAr: "ميناء البحر", eEn: "Sea Port" },
  { id: "r3", sAr: "قرية الجبل", sEn: "Hill Village", eAr: "حديقة القمر", eEn: "Moon Park" },
];

function formatHourAr(h: number): string {
  if (h < 12) return `${h}:00 صباحاً`;
  if (h === 12) return `12:00 ظهراً`;
  return `${h - 12}:00 مساءً`;
}

function formatHourEn(h: number): string {
  if (h < 12) return `${h}:00 AM`;
  if (h === 12) return `12:00 PM`;
  return `${h - 12}:00 PM`;
}

export const L1_K19_16_TRAIN_JOURNEY: TemplateGeneratorModule = {
  templateId: "L1-K19-16",
  axis: "TIM",
  version: K19_VERSION,
  supportedPoints: [4],
  scenarios: ["default"],
  generate(req): ChallengeQuestionInternal {
    const rng = createDeterministicRng({
      seed: req.seed,
      version: req.version ?? K19_VERSION,
      templateId: "L1-K19-16",
      scenarioId: req.scenarioId ?? "train-journey",
    });

    const route = rng.pick(JOURNEY_ROUTES);
    const startHour = rng.int(7, 10); // 7 AM .. 10 AM
    const l0 = rng.int(1, 3);
    const l1 = rng.int(1, 3);
    const l2 = rng.int(2, 4);
    const l3 = rng.int(2, 5);
    const allLegs = [l0, l1, l2, l3];
    const totalHours = l0 + l1 + l2 + l3;
    const endHour = startHour + totalHours;

    const hiddenIdx = rng.int(0, 3);
    const missingHours = allLegs[hiddenIdx];
    const displayLegs: (number | null)[] = allLegs.map((v, i) =>
      i === hiddenIdx ? null : v
    );
    const knownSum = totalHours - missingHours;

    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: missingHours,
      pedagogicalDistractors: [missingHours - 1, missingHours + 1, missingHours + 2, totalHours - knownSum + 3],
      minAllowed: 1,
      maxAllowed: 8,
      formatAr: (n) => arCount(n, AR_NOUNS.hour),
      formatEn: (n) => (n === 1 ? "1 hour" : `${n} hours`),
    });

    const parameters = { startHour, endHour, displayLegs, missingHours };
    const fingerprints = computeQuestionFingerprints({
      templateId: "L1-K19-16",
      scenarioId: route.id,
      points: req.points,
      mathParameters: { startHour, endHour, displayLegs },
      canonicalAnswer: String(route.id),
      promptAr: JSON.stringify({ startHour, endHour, displayLegs, route: route.id }),
      optionCanonicalOrder: options.map((o) => o.canonicalValue),
    });

    return {
      id: `q_l1_k19_16_${fingerprints.display.slice(0, 8)}`,
      templateId: "L1-K19-16",
      scenarioId: route.id,
      axis: "TIM",
      level: 1,
      grades: [1, 2],
      points: req.points,
      difficulty: pointsToDifficulty(req.points),
      type: "single-choice",
      prompt: {
        ar: `انطلق القطار من ${route.sAr} الساعة ${formatHourAr(startHour)}، ووصل إلى ${route.eAr} الساعة ${formatHourAr(endHour)} في اليوم نفسه. كم ساعةً استغرقت المرحلة المجهولة (؟)؟`,
        en: `A train left ${route.sEn} at ${formatHourEn(startHour)} and arrived at ${route.eEn} at ${formatHourEn(endHour)} the same day. How many hours did the unknown (?) segment take?`,
      },
      visual: {
        component: "JourneyTimeline",
        rendererVersion: "1.0.0",
        ariaLabelAr: `خط رحلة قطار من الساعة ${startHour} إلى الساعة ${endHour} مقسم إلى أربع مراحل`,
        preserveLtrCoordinates: true,
        data: {
          startTimeAr: formatHourAr(startHour),
          startTimeEn: formatHourEn(startHour),
          endTimeAr: formatHourAr(endHour),
          endTimeEn: formatHourEn(endHour),
          startCityAr: route.sAr,
          startCityEn: route.sEn,
          endCityAr: route.eAr,
          endCityEn: route.eEn,
          legs: displayLegs,
        },
      },
      options,
      correctOptionId,
      parameters,
      explanation: {
        summaryAr: `مدة الرحلة الكلية ${arCount(totalHours, AR_NOUNS.hour)}، ومجموع المراحل المعلومة ${arCount(knownSum, AR_NOUNS.hour)}، إذن المرحلة المجهولة = ${arCount(missingHours, AR_NOUNS.hour)}.`,
        summaryEn: `The full trip takes ${totalHours} hours and the known segments total ${knownSum} hours, so the missing segment is ${missingHours} hours.`,
        stepsAr: [
          `نحسب مدة الرحلة الكلية من ${formatHourAr(startHour)} إلى ${formatHourAr(endHour)} = ${arCount(totalHours, AR_NOUNS.hour)}.`,
          `نجمع مدد المراحل الثلاث المعلومة = ${arCount(knownSum, AR_NOUNS.hour)}.`,
          `نطرح: ${totalHours} − ${knownSum} = ${arCount(missingHours, AR_NOUNS.hour)}.`,
        ],
        stepsEn: [
          `Total trip duration from ${formatHourEn(startHour)} to ${formatHourEn(endHour)} is ${totalHours} hours.`,
          `Sum of the 3 given segments = ${knownSum} hours.`,
          `Subtract: ${totalHours} − ${knownSum} = ${missingHours} hours.`,
        ],
        hintsAr: [
          "احسب أولاً كم ساعةً استغرقت الرحلة كلها من البداية حتى النهاية.",
          "اجمع الساعات المكتوبة فوق المراحل الثلاث المعلومة.",
          "اطرح مجموع المراحل المعلومة من زمن الرحلة الكلي!",
        ],
        hintsEn: [
          "First find the total hours from departure time to arrival time.",
          "Add up the 3 labeled segment durations.",
          "Subtract that sum from the total journey time!",
        ],
      },
      seed: req.seed,
      version: K19_VERSION,
      fingerprint: fingerprints,
      status: "approved",
    };
  },
  solveIndependently(q): IndependentSolverResult {
    const { startHour, endHour, displayLegs } = q.parameters as {
      startHour: number;
      endHour: number;
      displayLegs: (number | null)[];
    };
    const total = endHour - startHour;
    const known = displayLegs.reduce<number>((s, v) => s + (v ?? 0), 0);
    const ans = total - known;
    const matching = q.options
      .filter((o) => o.canonicalValue === String(ans))
      .map((o) => o.id);
    return {
      matchingOptionIds: matching,
      expectedCanonicalAnswer: String(ans),
      notes: `Verified (${endHour} - ${startHour}) - ${known} = ${ans} hours.`,
    };
  },
};

export const L1_K19_TIER4: readonly TemplateGeneratorModule[] = [
  L1_K19_09_GATED_MAZE,
  L1_K19_10_PAPER_FOLD_CUT,
  L1_K19_11_FIVE_LAYERS_ORDER,
  L1_K19_12_GRID_ROUTES,
  L1_K19_13_WOVEN_BACK_VIEW,
  L1_K19_14_LEAST_PAINT_CUBES,
  L1_K19_15_FLOOR_TILING,
  L1_K19_16_TRAIN_JOURNEY,
];
