/**
 * SUPER MIND CHALLENGE — Level 1 (Enriched Kangaroo 2019 Bank — 3-Point Easy Tier)
 * 6 Brand-New Dynamic Generators (Q2, Q4, Q5, Q6, Q7, Q8)
 *
 * - L1-K19-02: Circular 12-bead necklace → find matching 3-bead arc (visual options)
 * - L1-K19-04: 3×3 symbol grid → find valid 1×2 domino cutout (visual options)
 * - L1-K19-05: Children in a queue → count strictly between A (from front) and B (from back)
 * - L1-K19-06: Scattered rotated numbered socks → count complete matching pairs
 * - L1-K19-07: Overlapping Circle + Rectangle + Triangle with flowers → count target Boolean region
 * - L1-K19-08: Paired prices (2A = 2x, 2B = 2y) → deduce price of 1A + 1B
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
   L1-K19-02 (Q2): Circular Bead Necklace — Find Valid 3-Bead Arc
   ═══════════════════════════════════════════════════════════════════ */
const NECKLACE_PALETTES = [
  {
    id: "classic",
    colors: ["dark", "white", "gray"] as const,
    namesAr: { dark: "أسود", white: "أبيض", gray: "رمادي" } as Record<string, string>,
    namesEn: { dark: "black", white: "white", gray: "gray" } as Record<string, string>,
  },
  {
    id: "royal",
    colors: ["purple", "white", "amber"] as const,
    namesAr: { purple: "بنفسجي", white: "أبيض", amber: "ذهبي" } as Record<string, string>,
    namesEn: { purple: "purple", white: "white", amber: "gold" } as Record<string, string>,
  },
  {
    id: "garden",
    colors: ["teal", "white", "rose"] as const,
    namesAr: { teal: "أخضر", white: "أبيض", rose: "وردي" } as Record<string, string>,
    namesEn: { teal: "teal", white: "white", rose: "pink" } as Record<string, string>,
  },
];

function extractAllRingArcs3(ring: string[]): Set<string> {
  const n = ring.length;
  const set = new Set<string>();
  for (let i = 0; i < n; i++) {
    const a = ring[i];
    const b = ring[(i + 1) % n];
    const c = ring[(i + 2) % n];
    set.add(`${a}-${b}-${c}`);
    set.add(`${c}-${b}-${a}`);
  }
  return set;
}

export const L1_K19_02_NECKLACE: TemplateGeneratorModule = {
  templateId: "L1-K19-02",
  axis: "VIS",
  version: K19_VERSION,
  supportedPoints: [3],
  scenarios: ["default"],
  generate(req): ChallengeQuestionInternal {
    const rng = createDeterministicRng({
      seed: req.seed,
      version: req.version ?? K19_VERSION,
      templateId: "L1-K19-02",
      scenarioId: req.scenarioId ?? "necklace-arc",
    });

    const pal = rng.pick(NECKLACE_PALETTES);
    const [c0, c1, c2] = pal.colors;

    // Build a varied 12-bead ring that leaves >= 6 absent 3-bead triples
    let ring: string[] = [];
    let validArcs = new Set<string>();
    let absentTriples: string[][] = [];

    for (let tries = 0; tries < 25; tries++) {
      // Structured cluster patterns produce authentic Kangaroo rings with clear absent arcs
      const baseTemplates: number[][] = [
        [0, 0, 1, 2, 2, 1, 0, 0, 1, 2, 1, 1],
        [0, 1, 1, 2, 2, 0, 0, 1, 2, 2, 0, 1],
        [2, 2, 0, 1, 1, 0, 2, 2, 1, 0, 0, 1],
        [0, 0, 2, 1, 1, 2, 2, 0, 1, 0, 0, 2],
      ];
      const base = [...rng.pick(baseTemplates)];
      const rot = rng.int(0, 11);
      const perm = rng.shuffle([c0, c1, c2]);
      ring = Array.from({ length: 12 }, (_, i) => perm[base[(i + rot) % 12]]);
      validArcs = extractAllRingArcs3(ring);

      absentTriples = [];
      for (const a of pal.colors) {
        for (const b of pal.colors) {
          for (const c of pal.colors) {
            const key = `${a}-${b}-${c}`;
            const rev = `${c}-${b}-${a}`;
            if (!validArcs.has(key) && !validArcs.has(rev)) {
              absentTriples.push([a, b, c]);
            }
          }
        }
      }
      if (absentTriples.length >= 6) break;
    }

    // Pick 1 non-monochrome valid arc from the ring
    const validCandidates: string[][] = [];
    for (let i = 0; i < ring.length; i++) {
      const triple = [ring[i], ring[(i + 1) % 12], ring[(i + 2) % 12]];
      if (new Set(triple).size >= 2) {
        validCandidates.push(triple);
      }
    }
    const correctArc = rng.pick(validCandidates);
    const correctKey = correctArc.join("-");

    // Pick 4 distinct absent triples (deduping reverses so visual distractors look distinct)
    const shuffledAbsent = rng.shuffle(absentTriples);
    const distractors: string[][] = [];
    const seenDist = new Set<string>();
    for (const tri of shuffledAbsent) {
      if (distractors.length >= 4) break;
      const k1 = tri.join("-");
      const k2 = [...tri].reverse().join("-");
      if (seenDist.has(k1) || seenDist.has(k2)) continue;
      seenDist.add(k1);
      distractors.push(tri);
    }

    const allArcs = rng.shuffle([correctArc, ...distractors]);
    const options: ChallengeOption[] = CHALLENGE_OPTION_IDS.map((id, idx) => {
      const arc = allArcs[idx];
      const arDesc = arc.map((c) => pal.namesAr[c]).join(" - ");
      const enDesc = arc.map((c) => pal.namesEn[c]).join(" - ");
      return {
        id,
        labelAr: arDesc,
        labelEn: enDesc,
        canonicalValue: arc.join("-"),
        visual: {
          component: "BeadNecklace",
          rendererVersion: "1.0.0",
          ariaLabelAr: `سلسلة من 3 خرزات: ${arDesc}`,
          preserveLtrCoordinates: true,
          data: { mode: "arc", beads: arc },
        },
      };
    });

    const correctOpt = options.find((o) => o.canonicalValue === correctKey)!;
    const parameters = { ring, correctKey };
    const fingerprints = computeQuestionFingerprints({
      templateId: "L1-K19-02",
      scenarioId: pal.id,
      points: req.points,
      mathParameters: { ring, options: options.map((o) => o.canonicalValue) },
      canonicalAnswer: String(pal.id),
      promptAr: JSON.stringify({ ring, options: options.map((o) => o.canonicalValue), pal: pal.id }),
      optionCanonicalOrder: options.map((o) => o.canonicalValue),
    });

    return {
      id: `q_l1_k19_02_${fingerprints.display.slice(0, 8)}`,
      templateId: "L1-K19-02",
      scenarioId: pal.id,
      axis: "VIS",
      level: 1,
      grades: [1, 2],
      points: req.points,
      difficulty: pointsToDifficulty(req.points),
      type: "single-choice",
      prompt: {
        ar: "أيُّ جزءٍ من الخرزات التالية موجودٌ فعلاً في هذا العِقد الدائري؟",
        en: "Which piece of three beads actually appears on this circular necklace?",
      },
      visual: {
        component: "BeadNecklace",
        rendererVersion: "1.0.0",
        ariaLabelAr: `عقد دائري مكون من 12 خرزة ملونة`,
        preserveLtrCoordinates: true,
        data: { mode: "ring", beads: ring },
      },
      options,
      correctOptionId: correctOpt.id,
      parameters,
      explanation: {
        summaryAr: `المجموعة (${correctOpt.labelAr}) تظهر متجاورةً في العقد الدائري.`,
        summaryEn: `The triplet (${correctOpt.labelEn}) appears consecutively on the necklace.`,
        stepsAr: [
          "نتتبع الخرزات الثلاث المتجاورة حول العقد في كلا الاتجاهين.",
          `نجد التسلسل (${correctOpt.labelAr}) موجوداً تماماً في العقد.`,
          "أما بقية الخيارات فلا تظهر بهذه الألوان المتجاورة أبداً في العقد.",
        ],
        stepsEn: [
          "Trace every group of 3 neighboring beads around the necklace in both directions.",
          `The sequence (${correctOpt.labelEn}) matches 3 adjacent beads on the ring.`,
          "None of the other four triplets appear consecutively anywhere on the necklace.",
        ],
        hintsAr: [
          "انظر إلى كل ثلاث خرزات متجاورة على العقد.",
          "تذكّر أن العقد يمكن قراءته مع عقارب الساعة أو عكسها.",
          "قارن لون الخرزة الوسطى مع جارتيها في كل خيار.",
        ],
        hintsEn: [
          "Check every group of three adjacent beads around the ring.",
          "Remember you can read a necklace clockwise or counter-clockwise.",
          "Match the middle bead and its two neighbors against each option.",
        ],
      },
      seed: req.seed,
      version: K19_VERSION,
      fingerprint: fingerprints,
      status: "approved",
    };
  },
  solveIndependently(q): IndependentSolverResult {
    const ring = q.parameters.ring as string[];
    const validArcs = extractAllRingArcs3(ring);
    const matching = q.options
      .filter((o) => validArcs.has(o.canonicalValue))
      .map((o) => o.id);
    return {
      matchingOptionIds: matching,
      expectedCanonicalAnswer: matching[0] ? q.options.find((o) => o.id === matching[0])!.canonicalValue : "",
      notes: `Verified ${validArcs.size} valid 3-bead arcs on 12-bead ring.`,
    };
  },
};

/* ═══════════════════════════════════════════════════════════════════
   L1-K19-04 (Q4): 3×3 Symbol Grid → Valid 1×2 Domino Cutout
   ═══════════════════════════════════════════════════════════════════ */
const GRID_SYMBOL_SETS = [
  [
    { id: "star", fill: "#F59E0B", ar: "نجمة", en: "Star" },
    { id: "heart", fill: "#F43F5E", ar: "قلب", en: "Heart" },
    { id: "diamond", fill: "#10B981", ar: "معين", en: "Diamond" },
    { id: "flower", fill: "#EC4899", ar: "زهرة", en: "Flower" },
    { id: "apple", fill: "#EF4444", ar: "تفاحة", en: "Apple" },
  ],
  [
    { id: "cat", fill: "#F59E0B", ar: "قطة", en: "Cat" },
    { id: "duck", fill: "#EAB308", ar: "بطة", en: "Duck" },
    { id: "bee", fill: "#D97706", ar: "نحلة", en: "Bee" },
    { id: "tree", fill: "#16A34A", ar: "شجرة", en: "Tree" },
    { id: "house", fill: "#3B82F6", ar: "بيت", en: "House" },
  ],
];

function canonicalPair(a: string, b: string): string {
  return a <= b ? `${a}|${b}` : `${b}|${a}`;
}

function getAdjacentGridPairs(grid: string[]): Set<string> {
  const pairs = new Set<string>();
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      const cur = grid[r * 3 + c];
      if (c + 1 < 3) pairs.add(canonicalPair(cur, grid[r * 3 + c + 1]));
      if (r + 1 < 3) pairs.add(canonicalPair(cur, grid[(r + 1) * 3 + c]));
    }
  }
  return pairs;
}

export const L1_K19_04_GRID_CUTOUT: TemplateGeneratorModule = {
  templateId: "L1-K19-04",
  axis: "VIS",
  version: K19_VERSION,
  supportedPoints: [3],
  scenarios: ["default"],
  generate(req): ChallengeQuestionInternal {
    const rng = createDeterministicRng({
      seed: req.seed,
      version: req.version ?? K19_VERSION,
      templateId: "L1-K19-04",
      scenarioId: req.scenarioId ?? "grid-cutout",
    });

    const symSet = rng.pick(GRID_SYMBOL_SETS);
    const byId = new Map(symSet.map((s) => [s.id, s]));
    const symIds = symSet.map((s) => s.id);

    // Construct a 3×3 grid where >= 5 unordered symbol pairs NEVER touch orthogonally
    let grid: string[] = [];
    let validPairs = new Set<string>();
    let invalidPairs: [string, string][] = [];

    for (let tries = 0; tries < 40; tries++) {
      // Structured low-edge-diversity 3×3 templates (only 4–7 distinct adjacent unordered pairs out of 15!)
      const patterns = [
        [0, 0, 1, 2, 0, 1, 2, 3, 4],
        [0, 1, 1, 0, 2, 3, 4, 2, 3],
        [0, 2, 2, 0, 1, 3, 4, 1, 4],
        [1, 1, 0, 2, 3, 0, 2, 4, 4],
      ];
      const pat = rng.pick(patterns);
      const perm = rng.shuffle([...symIds]);
      grid = pat.map((idx) => perm[idx]);
      validPairs = getAdjacentGridPairs(grid);

      invalidPairs = [];
      for (let i = 0; i < symIds.length; i++) {
        for (let j = i; j < symIds.length; j++) {
          const p = canonicalPair(symIds[i], symIds[j]);
          if (!validPairs.has(p)) {
            invalidPairs.push([symIds[i], symIds[j]]);
          }
        }
      }
      if (invalidPairs.length >= 4 && validPairs.size >= 4) break;
    }

    // Choose 1 distinct-symbol valid adjacent pair as correct
    const validList: [string, string][] = [];
    for (const k of Array.from(validPairs)) {
      const [a, b] = k.split("|");
      if (a !== b) validList.push([a, b]);
    }
    const correctPair = rng.pick(validList);
    const chosenInvalid = rng.sample(invalidPairs, 4);

    // Display each option as a crisp 1×2 domino
    const allOptionsRaw = rng.shuffle([correctPair, ...chosenInvalid]).map(([a, b]) =>
      rng.bool() ? ([a, b] as [string, string]) : ([b, a] as [string, string])
    );

    const options: ChallengeOption[] = CHALLENGE_OPTION_IDS.map((id, idx) => {
      const [a, b] = allOptionsRaw[idx];
      const sA = byId.get(a)!;
      const sB = byId.get(b)!;
      return {
        id,
        labelAr: `${sA.ar} و ${sB.ar}`,
        labelEn: `${sA.en} & ${sB.en}`,
        canonicalValue: canonicalPair(a, b),
        visual: {
          component: "ShapeGrid",
          rendererVersion: "1.0.0",
          ariaLabelAr: `قطعة من مربعين تحتوي ${sA.ar} و ${sB.ar}`,
          preserveLtrCoordinates: true,
          data: {
            variant: "matrix",
            rows: 1,
            cols: 2,
            cells: [
              { assetId: sA.id, fill: sA.fill },
              { assetId: sB.id, fill: sB.fill },
            ],
          },
        },
      };
    });

    const correctCanonical = canonicalPair(correctPair[0], correctPair[1]);
    const correctOpt = options.find((o) => o.canonicalValue === correctCanonical)!;

    const fingerprints = computeQuestionFingerprints({
      templateId: "L1-K19-04",
      scenarioId: "grid-cutout",
      points: req.points,
      mathParameters: { grid, opts: options.map((o) => o.canonicalValue) },
      canonicalAnswer: String("grid-cutout"),
      promptAr: JSON.stringify({ grid, opts: options.map((o) => o.canonicalValue) }),
      optionCanonicalOrder: options.map((o) => o.canonicalValue),
    });

    return {
      id: `q_l1_k19_04_${fingerprints.display.slice(0, 8)}`,
      templateId: "L1-K19-04",
      scenarioId: "grid-cutout",
      axis: "VIS",
      level: 1,
      grades: [1, 2],
      points: req.points,
      difficulty: pointsToDifficulty(req.points),
      type: "single-choice",
      prompt: {
        ar: "قصَصنا قطعةً مكوّنةً من مربعَين متجاورَين من هذه الشبكة (يمكن تدويرها). أيُّ قطعةٍ من الخيارات يمكن أن تكون هي؟",
        en: "We cut out a 2-square piece of adjacent tiles from this grid (it may be rotated). Which piece could it be?",
      },
      visual: {
        component: "ShapeGrid",
        rendererVersion: "1.0.0",
        ariaLabelAr: "شبكة 3 في 3 تحتوي رموزاً متنوعة",
        preserveLtrCoordinates: true,
        data: {
          variant: "matrix",
          rows: 3,
          cols: 3,
          cells: grid.map((id) => {
            const s = byId.get(id)!;
            return { assetId: s.id, fill: s.fill };
          }),
        },
      },
      options,
      correctOptionId: correctOpt.id,
      parameters: { grid, correctCanonical },
      explanation: {
        summaryAr: `الرمزان (${correctOpt.labelAr}) متجاوران مباشرةً في الشبكة.`,
        summaryEn: `The pair (${correctOpt.labelEn}) sits directly side-by-side in the grid.`,
        stepsAr: [
          "نبحث في الشبكة عن مربعين متجاورين أفقياً أو عمودياً يطابقان أحد الخيارات.",
          `نجد (${correctOpt.labelAr}) متجاورَين تماماً في الشبكة.`,
          "بقية الخيارات رموزها غير متجاورة في أي صف أو عمود.",
        ],
        stepsEn: [
          "Check every horizontal and vertical neighboring pair in the 3×3 grid.",
          `Only (${correctOpt.labelEn}) appears as two touching squares.`,
          "None of the other pairs touch horizontally or vertically.",
        ],
        hintsAr: [
          "ابحث عن كل مربعين يشتركان في ضلع واحد (أفقياً أو عمودياً).",
          "تذكّر أن تدوير القطعة لا يغيّر الرمزين المتجاورين.",
          "استبعد أي خيار رموزه متباعدة في الشبكة.",
        ],
        hintsEn: [
          "Look at squares that share a side horizontally or vertically.",
          "Rotating a 2-square piece keeps the same two neighbors together.",
          "Rule out any pair that never touches in the grid.",
        ],
      },
      seed: req.seed,
      version: K19_VERSION,
      fingerprint: fingerprints,
      status: "approved",
    };
  },
  solveIndependently(q): IndependentSolverResult {
    const grid = q.parameters.grid as string[];
    const valid = getAdjacentGridPairs(grid);
    const matching = q.options
      .filter((o) => valid.has(o.canonicalValue))
      .map((o) => o.id);
    return {
      matchingOptionIds: matching,
      expectedCanonicalAnswer: matching[0] ? q.options.find((o) => o.id === matching[0])!.canonicalValue : "",
      notes: `Verified ${valid.size} unique adjacent pairs in 3×3 grid.`,
    };
  },
};

/* ═══════════════════════════════════════════════════════════════════
   L1-K19-05 (Q5): Children Standing in a Line — How Many Between?
   ═══════════════════════════════════════════════════════════════════ */
const QUEUE_PAIRS = [
  { aAr: "سالم", aEn: "Salem", bAr: "نور", bEn: "Nour" },
  { aAr: "أحمد", aEn: "Ahmad", bAr: "ليلى", bEn: "Layla" },
  { aAr: "كريم", aEn: "Karim", bAr: "سارة", bEn: "Sara" },
  { aAr: "زيد", aEn: "Zaid", bAr: "مريم", bEn: "Maryam" },
];

const ORDINALS_AR = ["", "الأول", "الثاني", "الثالث", "الرابع"];
const ORDINALS_EN = ["", "1st", "2nd", "3rd", "4th"];

export const L1_K19_05_QUEUE_BETWEEN: TemplateGeneratorModule = {
  templateId: "L1-K19-05",
  axis: "TIM",
  version: K19_VERSION,
  supportedPoints: [3],
  scenarios: ["default"],
  generate(req): ChallengeQuestionInternal {
    const rng = createDeterministicRng({
      seed: req.seed,
      version: req.version ?? K19_VERSION,
      templateId: "L1-K19-05",
      scenarioId: req.scenarioId ?? "queue-between",
    });

    const pair = rng.pick(QUEUE_PAIRS);
    const total = rng.int(8, 12);
    const frontPos = rng.int(1, 3); // 1-based from front
    const backPos = rng.int(1, 3); // 1-based from back
    const between = total - frontPos - backPos;

    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: between,
      pedagogicalDistractors: [between + 1, between - 1, between + 2, total - frontPos],
      minAllowed: 1,
      maxAllowed: total - 1,
    });

    // Illustrative visual showing the front/back positions cleanly without giving away the answer directly
    const members = [
      { assetId: "kid", fill: "#94A3B8", nameAr: "الأمام", nameEn: "Front" },
      { assetId: "boy-mascot", fill: "#6344F5", nameAr: `${pair.aAr} (${ORDINALS_AR[frontPos]})`, nameEn: `${pair.aEn} (${ORDINALS_EN[frontPos]})`, highlight: true },
      { assetId: "kid", fill: "#CBD5E1", nameAr: "؟ طفل", nameEn: "? kids" },
      { assetId: "girl-mascot", fill: "#EC4899", nameAr: `${pair.bAr} (${ORDINALS_AR[backPos]} من الخلف)`, nameEn: `${pair.bEn} (${ORDINALS_EN[backPos]} from back)`, highlight: true },
      { assetId: "kid", fill: "#94A3B8", nameAr: "الخلف", nameEn: "Back" },
    ];

    const parameters = { total, frontPos, backPos, between };
    const fingerprints = computeQuestionFingerprints({
      templateId: "L1-K19-05",
      scenarioId: pair.aEn,
      points: req.points,
      mathParameters: { total, frontPos, backPos },
      canonicalAnswer: String(pair.aEn),
      promptAr: JSON.stringify({ total, frontPos, backPos, pair: pair.aEn }),
      optionCanonicalOrder: options.map((o) => o.canonicalValue),
    });

    return {
      id: `q_l1_k19_05_${fingerprints.display.slice(0, 8)}`,
      templateId: "L1-K19-05",
      scenarioId: pair.aEn,
      axis: "TIM",
      level: 1,
      grades: [1, 2],
      points: req.points,
      difficulty: pointsToDifficulty(req.points),
      type: "single-choice",
      prompt: {
        ar: `يقف ${arCount(total, AR_NOUNS.child)} في طابورٍ واحد. يقف ${pair.aAr} في المركز ${ORDINALS_AR[frontPos]} من الأمام، وتقف ${pair.bAr} في المركز ${ORDINALS_AR[backPos]} من الخلف. كم طفلاً يقف بين ${pair.aAr} و${pair.bAr}؟`,
        en: `${total} children stand in a line. ${pair.aEn} is ${ORDINALS_EN[frontPos]} from the front, and ${pair.bEn} is ${ORDINALS_EN[backPos]} from the back. How many children stand between ${pair.aEn} and ${pair.bEn}?`,
      },
      visual: {
        component: "QueueScene",
        rendererVersion: "1.0.0",
        ariaLabelAr: `طابور يضم ${arCount(total, AR_NOUNS.child, "acc")} يوضح موقع ${pair.aAr} وموقع ${pair.bAr}`,
        preserveLtrCoordinates: true,
        data: {
          members,
          frontLabelAr: `إجمالي الطابور: ${arCount(total, AR_NOUNS.child)}`,
          frontLabelEn: `Total in line: ${total} children`,
        },
      },
      options,
      correctOptionId,
      parameters,
      explanation: {
        summaryAr: `عدد الأطفال بينهما هو ${total} − ${frontPos} − ${backPos} = ${arCount(between, AR_NOUNS.child)}.`,
        summaryEn: `There are ${total} − ${frontPos} − ${backPos} = ${between} children between them.`,
        stepsAr: [
          `من الأمام حتى ${pair.aAr} يوجد ${frontPos} ${frontPos === 1 ? "طفل" : "أطفال"} (بما فيهم ${pair.aAr}).`,
          `من الخلف حتى ${pair.bAr} يوجد ${backPos} ${backPos === 1 ? "طفل" : "أطفال"} (بما فيهم ${pair.bAr}).`,
          `نطرحهم من المجموع الكلي: ${total} − ${frontPos} − ${backPos} = ${between}.`,
        ],
        stepsEn: [
          `Counting from the front up to ${pair.aEn} uses ${frontPos} spot(s).`,
          `Counting from the back up to ${pair.bEn} uses ${backPos} spot(s).`,
          `Subtract both from ${total}: ${total} − ${frontPos} − ${backPos} = ${between}.`,
        ],
        hintsAr: [
          `لا تحسب ${pair.aAr} ولا ${pair.bAr} ضمن الأطفال الذين بينهما.`,
          `اجمع عدد الأطفال حتى ${pair.aAr} من الأمام وعددهم حتى ${pair.bAr} من الخلف.`,
          `اطرح المجموع (${frontPos + backPos}) من العدد الكلي (${total}).`,
        ],
        hintsEn: [
          `Do not include ${pair.aEn} or ${pair.bEn} when counting children between them.`,
          `Add ${frontPos} from the front and ${backPos} from the back.`,
          `Subtract ${frontPos + backPos} from the total of ${total}.`,
        ],
      },
      seed: req.seed,
      version: K19_VERSION,
      fingerprint: fingerprints,
      status: "approved",
    };
  },
  solveIndependently(q): IndependentSolverResult {
    const { total, frontPos, backPos } = q.parameters as {
      total: number;
      frontPos: number;
      backPos: number;
    };
    const ans = total - frontPos - backPos;
    const matching = q.options
      .filter((o) => o.canonicalValue === String(ans))
      .map((o) => o.id);
    return {
      matchingOptionIds: matching,
      expectedCanonicalAnswer: String(ans),
      notes: `Verified ${total} - ${frontPos} - ${backPos} = ${ans}.`,
    };
  },
};

/* ═══════════════════════════════════════════════════════════════════
   L1-K19-06 (Q6): Scattered Numbered Socks — Count Complete Pairs
   ═══════════════════════════════════════════════════════════════════ */
const SOCK_COLORS = ["#7C5CFC", "#0EA5E9", "#F59E0B", "#10B981", "#EC4899", "#EF4444", "#14B8A6"];

export const L1_K19_06_SOCK_PAIRS: TemplateGeneratorModule = {
  templateId: "L1-K19-06",
  axis: "NUM",
  version: K19_VERSION,
  supportedPoints: [3],
  scenarios: ["default"],
  generate(req): ChallengeQuestionInternal {
    const rng = createDeterministicRng({
      seed: req.seed,
      version: req.version ?? K19_VERSION,
      templateId: "L1-K19-06",
      scenarioId: req.scenarioId ?? "sock-pairs",
    });

    const targetPairs = rng.int(3, 5);
    const numPool = rng.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]);
    const sockNumbers: number[] = [];

    // Add targetPairs matching pairs (allowing 1 number to have 2 pairs occasionally!)
    const useQuad = rng.bool() && targetPairs >= 4;
    let pairsAdded = 0;
    let ptr = 0;

    if (useQuad) {
      const n = numPool[ptr++];
      sockNumbers.push(n, n, n, n);
      pairsAdded += 2;
    }

    while (pairsAdded < targetPairs) {
      const n = numPool[ptr++];
      sockNumbers.push(n, n);
      pairsAdded += 1;
    }

    // Add 2 or 3 leftover singletons (either a brand new number OR a 3rd odd copy of an existing pair!)
    const leftovers = rng.int(2, 3);
    for (let i = 0; i < leftovers; i++) {
      if (i === 0 && rng.bool()) {
        // Make one paired number appear 3 times (traps kids who count every occurrence instead of pairs!)
        sockNumbers.push(numPool[0]);
      } else {
        sockNumbers.push(numPool[ptr++]);
      }
    }

    const shuffledSocks = rng.shuffle(sockNumbers);
    const colorForNum = new Map<number, string>();
    let cIdx = 0;
    for (const n of shuffledSocks) {
      if (!colorForNum.has(n)) {
        colorForNum.set(n, SOCK_COLORS[cIdx % SOCK_COLORS.length]);
        cIdx++;
      }
    }

    const visualItems = shuffledSocks.map((num) => ({
      num,
      rot: rng.int(-28, 28),
      fill: colorForNum.get(num)!,
    }));

    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: targetPairs,
      pedagogicalDistractors: [targetPairs - 1, targetPairs + 1, targetPairs + 2, Math.floor(shuffledSocks.length / 2)],
      minAllowed: 1,
      maxAllowed: 8,
    });

    const parameters = { sockNumbers: shuffledSocks, targetPairs };
    const fingerprints = computeQuestionFingerprints({
      templateId: "L1-K19-06",
      scenarioId: "sock-pairs",
      points: req.points,
      mathParameters: { sorted: [...shuffledSocks].sort((a, b) => a - b) },
      canonicalAnswer: String("sock-pairs"),
      promptAr: JSON.stringify({ sockNumbers: shuffledSocks }),
      optionCanonicalOrder: options.map((o) => o.canonicalValue),
    });

    return {
      id: `q_l1_k19_06_${fingerprints.display.slice(0, 8)}`,
      templateId: "L1-K19-06",
      scenarioId: "sock-pairs",
      axis: "NUM",
      level: 1,
      grades: [1, 2],
      points: req.points,
      difficulty: pointsToDifficulty(req.points),
      type: "single-choice",
      prompt: {
        ar: "كم زوجاً كاملاً من الجوارب المتطابقة (التي تحمل الرقم نفسه) يمكن تكوينه من هذه الجوارب؟",
        en: "How many complete matching pairs of socks (carrying the same number) can be made?",
      },
      visual: {
        component: "ScatteredPairs",
        rendererVersion: "1.0.0",
        ariaLabelAr: `${arCount(shuffledSocks.length, AR_NOUNS.sock)} مبعثرة تحمل أرقاماً`,
        preserveLtrCoordinates: true,
        data: {
          items: visualItems,
          captionAr: "كل جوربين بالرقم نفسه يشكّلان زوجاً واحداً",
          captionEn: "Every 2 socks with the same number make 1 pair",
        },
      },
      options,
      correctOptionId,
      parameters,
      explanation: {
        summaryAr: `يمكن تكوين ${arCount(targetPairs, AR_NOUNS.pair, "acc")} كاملة فقط، وتبقى الجوارب الفردية دون زوج.`,
        summaryEn: `You can form exactly ${targetPairs} matching pairs; leftover single socks do not form a pair.`,
        stepsAr: [
          "نجمع الجوارب التي تحمل الرقم نفسه معاً.",
          "كل جوربين متطابقين يشكّلان زوجاً واحداً (فإذا وُجدت 3 جوارب بنفس الرقم فهي تصنع زوجاً واحداً ويبقى واحد).",
          `مجموع الأزواج الكاملة هو ${targetPairs}.`,
        ],
        stepsEn: [
          "Group all socks that share the same number.",
          "Every 2 identical socks make 1 pair (3 identical socks make 1 pair with 1 left over).",
          `Total complete pairs = ${targetPairs}.`,
        ],
        hintsAr: [
          "ابدأ بأصغر رقم واجمع كل جوربين يحملانه معاً.",
          "انتبه: الجورب الثالث من الرقم نفسه لا يكوّن زوجاً جديداً وحده!",
          "عدّ الأزواج الكاملة وليس عدد الجوارب كلها.",
        ],
        hintsEn: [
          "Start with the smallest number and pair up matching socks.",
          "Watch out: a 3rd sock of the same number cannot make a second pair alone!",
          "Count complete pairs, not individual socks.",
        ],
      },
      seed: req.seed,
      version: K19_VERSION,
      fingerprint: fingerprints,
      status: "approved",
    };
  },
  solveIndependently(q): IndependentSolverResult {
    const nums = q.parameters.sockNumbers as number[];
    const freq = new Map<number, number>();
    for (const n of nums) freq.set(n, (freq.get(n) ?? 0) + 1);
    let pairs = 0;
    for (const c of Array.from(freq.values())) pairs += Math.floor(c / 2);
    const matching = q.options
      .filter((o) => o.canonicalValue === String(pairs))
      .map((o) => o.id);
    return {
      matchingOptionIds: matching,
      expectedCanonicalAnswer: String(pairs),
      notes: `Verified pair count = ${pairs} from ${nums.length} socks.`,
    };
  },
};

/* ═══════════════════════════════════════════════════════════════════
   L1-K19-07 (Q7): Overlapping Shapes with Flowers (Venn Region Count)
   ═══════════════════════════════════════════════════════════════════ */
// Safe well-spaced interior points for OverlapRegionScene:
// Circle: (160,82) r=68 | Rect: x[112..208] y[42..190] | Tri: (160,82)-(292,164)-(28,164)
const REGION_ANCHORS = {
  rectCircOutTri: [
    { x: 132, y: 60 },
    { x: 160, y: 58 },
    { x: 188, y: 60 },
    { x: 130, y: 78 },
    { x: 190, y: 78 },
  ],
  rectCircInTri: [
    { x: 146, y: 112 },
    { x: 174, y: 112 },
    { x: 160, y: 130 },
  ],
  rectOutCircInTri: [
    { x: 126, y: 150 },
    { x: 194, y: 150 },
  ],
  rectOutCircOutTri: [
    { x: 132, y: 176 },
    { x: 160, y: 176 },
    { x: 188, y: 176 },
  ],
  circOnly: [
    { x: 160, y: 28 },
    { x: 102, y: 68 },
    { x: 218, y: 68 },
  ],
  triOnly: [
    { x: 64, y: 152 },
    { x: 92, y: 148 },
    { x: 228, y: 148 },
    { x: 256, y: 152 },
  ],
};

function pointInCircle(x: number, y: number): boolean {
  return (x - 160) * (x - 160) + (y - 82) * (y - 82) < 68 * 68;
}
function pointInRect(x: number, y: number): boolean {
  return x > 112 && x < 208 && y > 42 && y < 190;
}
function pointInTriangle(x: number, y: number): boolean {
  // Vertices A(160,82), B(292,164), C(28,164)
  if (y <= 82 || y >= 164) return false;
  const frac = (y - 82) / (164 - 82);
  const halfSpan = frac * 132;
  return x > 160 - halfSpan && x < 160 + halfSpan;
}

const REGION_QUERIES = [
  {
    id: "rect_not_tri",
    ar: "داخل المستطيل الأخضر وخارج المثلث الأزرق",
    en: "inside the green rectangle and outside the blue triangle",
    test: (x: number, y: number) => pointInRect(x, y) && !pointInTriangle(x, y),
  },
  {
    id: "circ_and_rect",
    ar: "داخل الدائرة الحمراء وداخل المستطيل الأخضر معاً",
    en: "inside BOTH the red circle and the green rectangle",
    test: (x: number, y: number) => pointInCircle(x, y) && pointInRect(x, y),
  },
  {
    id: "tri_not_rect",
    ar: "داخل المثلث الأزرق وخارج المستطيل الأخضر",
    en: "inside the blue triangle and outside the green rectangle",
    test: (x: number, y: number) => pointInTriangle(x, y) && !pointInRect(x, y),
  },
  {
    id: "circ_not_tri",
    ar: "داخل الدائرة الحمراء وخارج المثلث الأزرق",
    en: "inside the red circle and outside the blue triangle",
    test: (x: number, y: number) => pointInCircle(x, y) && !pointInTriangle(x, y),
  },
];

const FLOWER_COLORS = ["#EC4899", "#F97316", "#8B5CF6", "#06B6D4"];

export const L1_K19_07_OVERLAP_FLOWERS: TemplateGeneratorModule = {
  templateId: "L1-K19-07",
  axis: "SPA",
  version: K19_VERSION,
  supportedPoints: [3],
  scenarios: ["default"],
  generate(req): ChallengeQuestionInternal {
    const rng = createDeterministicRng({
      seed: req.seed,
      version: req.version ?? K19_VERSION,
      templateId: "L1-K19-07",
      scenarioId: req.scenarioId ?? "overlap-flowers",
    });

    const query = rng.pick(REGION_QUERIES);
    const chosenCoords = [
      ...rng.sample(REGION_ANCHORS.rectCircOutTri, rng.int(2, 4)),
      ...rng.sample(REGION_ANCHORS.rectCircInTri, rng.int(1, 3)),
      ...rng.sample(REGION_ANCHORS.rectOutCircInTri, rng.int(1, 2)),
      ...rng.sample(REGION_ANCHORS.rectOutCircOutTri, rng.int(1, 3)),
      ...rng.sample(REGION_ANCHORS.circOnly, rng.int(1, 3)),
      ...rng.sample(REGION_ANCHORS.triOnly, rng.int(2, 4)),
    ];

    const flowers = chosenCoords.map((pt) => ({
      x: pt.x,
      y: pt.y,
      color: rng.pick(FLOWER_COLORS),
    }));

    const correctCount = flowers.filter((f) => query.test(f.x, f.y)).length;
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: correctCount,
      pedagogicalDistractors: [correctCount - 1, correctCount + 1, correctCount + 2, correctCount - 2],
      minAllowed: 1,
      maxAllowed: flowers.length,
    });

    const parameters = { flowers, queryId: query.id, correctCount };
    const fingerprints = computeQuestionFingerprints({
      templateId: "L1-K19-07",
      scenarioId: query.id,
      points: req.points,
      mathParameters: { queryId: query.id, count: correctCount, total: flowers.length },
      canonicalAnswer: String(query.id),
      promptAr: JSON.stringify({ queryId: query.id, flowers }),
      optionCanonicalOrder: options.map((o) => o.canonicalValue),
    });

    return {
      id: `q_l1_k19_07_${fingerprints.display.slice(0, 8)}`,
      templateId: "L1-K19-07",
      scenarioId: query.id,
      axis: "SPA",
      level: 1,
      grades: [1, 2],
      points: req.points,
      difficulty: pointsToDifficulty(req.points),
      type: "single-choice",
      prompt: {
        ar: `كم زهرةً تقع ${query.ar}؟`,
        en: `How many flowers lie ${query.en}?`,
      },
      visual: {
        component: "OverlapRegion",
        rendererVersion: "1.0.0",
        ariaLabelAr: `أشكال هندسية متداخلة (دائرة ومستطيل ومثلث) تحتوي ${arCount(flowers.length, AR_NOUNS.flower, "acc")}`,
        preserveLtrCoordinates: true,
        data: {
          flowers,
          captionAr: "دائرة حمراء • مستطيل أخضر • مثلث أزرق",
          captionEn: "Red Circle • Green Rectangle • Blue Triangle",
        },
      },
      options,
      correctOptionId,
      parameters,
      explanation: {
        summaryAr: `بفحص حدود الأشكال بعناية نجد ${arCount(correctCount, AR_NOUNS.flower, "acc")} تحقق الشرط المطلوب.`,
        summaryEn: `Checking the shape boundaries carefully gives ${correctCount} matching flowers.`,
        stepsAr: [
          "نتتبع حدود الشكل الأول بعيننا أولاً ونحصر الزهور الموجودة داخله.",
          "نطبق الشرط الثاني لاستبعاد أو تضمين الزهور المشتركة.",
          `العدد الصحيح هو ${arCount(correctCount, AR_NOUNS.flower)}.`,
        ],
        stepsEn: [
          "Trace the boundary of the first shape and spot all flowers inside it.",
          "Apply the second condition to include or exclude the overlapping zone.",
          `Counting them carefully gives ${correctCount} flowers.`,
        ],
        hintsAr: [
          "تتبّع لون حدود كل شكل هندسي بدقة قبل العدّ.",
          "انتبه للمنطقة المتقاطعة بين الأشكال!",
          "عدّ الزهور واحدة تلو الأخرى دون تكرار.",
        ],
        hintsEn: [
          "Follow the colored border of each shape carefully before counting.",
          "Pay special attention to where the shapes overlap!",
          "Count each qualifying flower once.",
        ],
      },
      seed: req.seed,
      version: K19_VERSION,
      fingerprint: fingerprints,
      status: "approved",
    };
  },
  solveIndependently(q): IndependentSolverResult {
    const flowers = q.parameters.flowers as { x: number; y: number }[];
    const queryId = q.parameters.queryId as string;
    const query = REGION_QUERIES.find((r) => r.id === queryId)!;
    const count = flowers.filter((f) => query.test(f.x, f.y)).length;
    const matching = q.options
      .filter((o) => o.canonicalValue === String(count))
      .map((o) => o.id);
    return {
      matchingOptionIds: matching,
      expectedCanonicalAnswer: String(count),
      notes: `Geometric point-in-shape solver confirmed ${count} flowers for ${queryId}.`,
    };
  },
};

/* ═══════════════════════════════════════════════════════════════════
   L1-K19-08 (Q8): Paired Item Prices (2A = 2x, 2B = 2y → A + B)
   ═══════════════════════════════════════════════════════════════════ */
const PRICE_THEMES = [
  {
    id: "fruits",
    aAsset: "apple",
    aFill: "#E11D48",
    aAr: "تفاحة",
    aDualAr: "تفاحتين",
    aEn: "apple",
    bAsset: "pear",
    bFill: "#10B981",
    bAr: "كمثرى",
    bDualAr: "حبتي كمثرى",
    bEn: "pear",
  },
  {
    id: "treats",
    aAsset: "ice-cream",
    aFill: "#EC4899",
    aAr: "مثلجات",
    aDualAr: "حبتي مثلجات",
    aEn: "ice cream",
    bAsset: "juice-glass",
    bFill: "#F59E0B",
    bAr: "كوب عصير",
    bDualAr: "كوبي عصير",
    bEn: "juice glass",
  },
  {
    id: "toys",
    aAsset: "toy-car",
    aFill: "#3B82F6",
    aAr: "سيارة لعبة",
    aDualAr: "سيارتين لعبتين",
    aEn: "toy car",
    bAsset: "ball",
    bFill: "#EF4444",
    bAr: "كرة",
    bDualAr: "كرتين",
    bEn: "ball",
  },
];

export const L1_K19_08_PAIRED_PRICES: TemplateGeneratorModule = {
  templateId: "L1-K19-08",
  axis: "NUM",
  version: K19_VERSION,
  supportedPoints: [3],
  scenarios: ["default"],
  generate(req): ChallengeQuestionInternal {
    const rng = createDeterministicRng({
      seed: req.seed,
      version: req.version ?? K19_VERSION,
      templateId: "L1-K19-08",
      scenarioId: req.scenarioId ?? "paired-prices",
    });

    const theme = rng.pick(PRICE_THEMES);
    const pA = rng.int(2, 8);
    let pB = rng.int(2, 9);
    while (pB === pA) pB = rng.int(2, 9);

    const twoA = pA * 2;
    const twoB = pB * 2;
    const ans = pA + pB;

    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [twoA + twoB, ans - 1, ans + 1, ans + 2],
      minAllowed: 3,
      maxAllowed: 36,
      formatAr: (n) => arCount(n, AR_NOUNS.dinar),
      formatEn: (n) => (n === 1 ? "1 coin" : `${n} coins`),
    });

    const parameters = { twoA, twoB, pA, pB, ans };
    const fingerprints = computeQuestionFingerprints({
      templateId: "L1-K19-08",
      scenarioId: theme.id,
      points: req.points,
      mathParameters: { twoA, twoB },
      canonicalAnswer: String(theme.id),
      promptAr: JSON.stringify({ twoA, twoB, theme: theme.id }),
      optionCanonicalOrder: options.map((o) => o.canonicalValue),
    });

    return {
      id: `q_l1_k19_08_${fingerprints.display.slice(0, 8)}`,
      templateId: "L1-K19-08",
      scenarioId: theme.id,
      axis: "NUM",
      level: 1,
      grades: [1, 2],
      points: req.points,
      difficulty: pointsToDifficulty(req.points),
      type: "single-choice",
      prompt: {
        ar: `إذا كان ثمن ${theme.aDualAr} هو ${arCount(twoA, AR_NOUNS.dinar)}، وثمن ${theme.bDualAr} هو ${arCount(twoB, AR_NOUNS.dinar)}، فكم ثمن ${theme.aAr} واحدة و${theme.bAr} واحدة معاً؟`,
        en: `If 2 ${theme.aEn}s cost ${twoA} coins and 2 ${theme.bEn}s cost ${twoB} coins, how much do 1 ${theme.aEn} and 1 ${theme.bEn} cost together?`,
      },
      visual: {
        component: "ChoiceScene",
        rendererVersion: "1.0.0",
        ariaLabelAr: `ثمن قطعتين من النوع الأول ${twoA} وقطعتين من النوع الثاني ${twoB}`,
        preserveLtrCoordinates: true,
        data: {
          groups: [
            {
              titleAr: `= ${arCount(twoA, AR_NOUNS.dinar)}`,
              titleEn: `= ${twoA} coins`,
              items: [
                { assetId: theme.aAsset, fill: theme.aFill },
                { assetId: theme.aAsset, fill: theme.aFill },
              ],
            },
            {
              titleAr: `= ${arCount(twoB, AR_NOUNS.dinar)}`,
              titleEn: `= ${twoB} coins`,
              items: [
                { assetId: theme.bAsset, fill: theme.bFill },
                { assetId: theme.bAsset, fill: theme.bFill },
              ],
            },
            {
              titleAr: "= ؟",
              titleEn: "= ?",
              items: [
                { assetId: theme.aAsset, fill: theme.aFill },
                { assetId: theme.bAsset, fill: theme.bFill },
              ],
            },
          ],
        },
      },
      options,
      correctOptionId,
      parameters,
      explanation: {
        summaryAr: `ثمن الواحدة من الأولى ${pA} ومن الثانية ${pB}، فالمجموع ${pA} + ${pB} = ${arCount(ans, AR_NOUNS.dinar)}.`,
        summaryEn: `One of each costs ${pA} and ${pB}, so together they cost ${pA} + ${pB} = ${ans} coins.`,
        stepsAr: [
          `نصف ${twoA} هو ${pA} (ثمن ${theme.aAr} واحدة).`,
          `نصف ${twoB} هو ${pB} (ثمن ${theme.bAr} واحدة).`,
          `نجمع الثمنين معاً: ${pA} + ${pB} = ${arCount(ans, AR_NOUNS.dinar)}.`,
        ],
        stepsEn: [
          `Half of ${twoA} is ${pA} (cost of 1 ${theme.aEn}).`,
          `Half of ${twoB} is ${pB} (cost of 1 ${theme.bEn}).`,
          `Add them together: ${pA} + ${pB} = ${ans} coins.`,
        ],
        hintsAr: [
          "أوجد ثمن القطعة الواحدة بأخذ نصف السعر.",
          `ما نصف ${twoA}؟ وما نصف ${twoB}؟`,
          "اجمع السعرين المنفردين لتحصل على المطلوب.",
        ],
        hintsEn: [
          "Find the price of a single item by taking half.",
          `What is half of ${twoA}? What is half of ${twoB}?`,
          "Add the two single prices together.",
        ],
      },
      seed: req.seed,
      version: K19_VERSION,
      fingerprint: fingerprints,
      status: "approved",
    };
  },
  solveIndependently(q): IndependentSolverResult {
    const { twoA, twoB } = q.parameters as { twoA: number; twoB: number };
    const ans = twoA / 2 + twoB / 2;
    const matching = q.options
      .filter((o) => o.canonicalValue === String(ans))
      .map((o) => o.id);
    return {
      matchingOptionIds: matching,
      expectedCanonicalAnswer: String(ans),
      notes: `Verified (${twoA}/2) + (${twoB}/2) = ${ans}.`,
    };
  },
};

export const L1_K19_TIER3: readonly TemplateGeneratorModule[] = [
  L1_K19_02_NECKLACE,
  L1_K19_04_GRID_CUTOUT,
  L1_K19_05_QUEUE_BETWEEN,
  L1_K19_06_SOCK_PAIRS,
  L1_K19_07_OVERLAP_FLOWERS,
  L1_K19_08_PAIRED_PRICES,
];
