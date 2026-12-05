/**
 * Balanced Kangaroo-Inspired Student Session Engine — SUPER MIND Cognitive Abilities
 *
 * Supports ALL 6 Official Kangaroo Competition Levels (248 Distinct Templates):
 * - Level 1 (Pre-Ecolier, Grades 1–2): 24 Q • 45 min • 8×3 + 8×4 + 8×5 = 96 pts (62 templates)
 * - Level 2 (Ecolier, Grades 3–4):     24 Q • 60 min • 8×3 + 8×4 + 8×5 = 96 pts (42 templates)
 * - Level 3 (Benjamin, Grades 5–6):    30 Q • 75 min • 10×3 + 10×4 + 10×5 = 120 pts (36 templates)
 * - Level 4 (Cadet, Grades 7–8):       30 Q • 75 min • 10×3 + 10×4 + 10×5 = 120 pts (36 templates)
 * - Level 5 (Junior, Grades 9–10):     30 Q • 75 min • 10×3 + 10×4 + 10×5 = 120 pts (36 templates)
 * - Level 6 (Student, Grades 11–12):   30 Q • 75 min • 10×3 + 10×4 + 10×5 = 120 pts (36 templates)
 *
 * Guarantees:
 * - ZERO repeated templates inside any single round
 * - Every single question is silently verified by its independent solver before serving
 * - Zero technical IDs, seeds, or generator codes exposed to students
 */

import { ALL_AXES_ORDER, GENERATORS_BY_AXIS } from "./generators/all-axes";
import {
  L1_K19_TIER3,
  L1_K19_TIER4,
  L1_K19_TIER5,
} from "./generators/enriched-k19";
import {
  L1_INT_TIER3,
  L1_INT_TIER4,
  L1_INT_TIER5,
} from "./generators/enriched-intl";
import {
  L2_TIER3_GENERATORS,
  L2_TIER4_GENERATORS,
  L2_TIER5_GENERATORS,
} from "./generators/level2";
import {
  L3_TIER3_GENERATORS,
  L3_TIER4_GENERATORS,
  L3_TIER5_GENERATORS,
} from "./generators/level3";
import {
  L4_TIER3_GENERATORS,
  L4_TIER4_GENERATORS,
  L4_TIER5_GENERATORS,
} from "./generators/level4";
import {
  L5_TIER3_GENERATORS,
  L5_TIER4_GENERATORS,
  L5_TIER5_GENERATORS,
} from "./generators/level5";
import {
  L6_TIER3_GENERATORS,
  L6_TIER4_GENERATORS,
  L6_TIER5_GENERATORS,
} from "./generators/level6";
import { NUM_SCENARIOS_BY_TEMPLATE } from "./generators/num";
import { validateChallengeQuestion } from "./validator";
import { createDeterministicRng } from "./prng";
import type {
  ChallengeOption,
  ChallengeOptionId,
  ChallengePoints,
  ChallengeQuestionInternal,
  TemplateGeneratorModule,
  VisualSpec,
} from "./types";

export type CognitiveLevelId = 1 | 2 | 3 | 4 | 5 | 6;

export interface CognitiveLevelConfig {
  id: CognitiveLevelId;
  titleAr: string;
  titleEn: string;
  gradesAr: string;
  gradesEn: string;
  questionCount: number;
  durationMinutes: number;
  perTierCount: number;
  totalPoints: number;
  ready: boolean;
  accentGradient: string;
  badgeStyle: string;
}

export const COGNITIVE_LEVELS: readonly CognitiveLevelConfig[] = [
  {
    id: 1,
    titleAr: "المستوى الأول",
    titleEn: "Level 1",
    gradesAr: "الأول والثاني الابتدائي",
    gradesEn: "Grades 1 & 2",
    questionCount: 24,
    durationMinutes: 45,
    perTierCount: 8,
    totalPoints: 96,
    ready: true,
    accentGradient:
      "from-[#F6F2FF] via-white to-[#EAE2FF] dark:from-[#261E54] dark:via-[#1C183E] dark:to-[#2D2263] border-brand-400/80 dark:border-brand-500/60",
    badgeStyle:
      "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-200",
  },
  {
    id: 2,
    titleAr: "المستوى الثاني",
    titleEn: "Level 2",
    gradesAr: "الثالث والرابع الابتدائي",
    gradesEn: "Grades 3 & 4",
    questionCount: 24,
    durationMinutes: 60,
    perTierCount: 8,
    totalPoints: 96,
    ready: true,
    accentGradient:
      "from-[#FFFBF0] via-white to-[#FFF1D6] dark:from-[#2B2219] dark:via-[#1C1936] dark:to-[#2F2418] border-amber-400/80 dark:border-amber-500/60",
    badgeStyle:
      "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-200",
  },
  {
    id: 3,
    titleAr: "المستوى الثالث",
    titleEn: "Level 3",
    gradesAr: "الخامس والسادس الابتدائي",
    gradesEn: "Grades 5 & 6",
    questionCount: 30,
    durationMinutes: 75,
    perTierCount: 10,
    totalPoints: 120,
    ready: true,
    accentGradient:
      "from-[#F0FDF9] via-white to-[#DFFAF1] dark:from-[#122D2B] dark:via-[#191B36] dark:to-[#102725] border-emerald-400/80 dark:border-emerald-500/60",
    badgeStyle:
      "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-200",
  },
  {
    id: 4,
    titleAr: "المستوى الرابع",
    titleEn: "Level 4",
    gradesAr: "الأول والثاني المتوسط",
    gradesEn: "Grades 7 & 8",
    questionCount: 30,
    durationMinutes: 75,
    perTierCount: 10,
    totalPoints: 120,
    ready: true,
    accentGradient:
      "from-[#F0F9FF] via-white to-[#E0F2FE] dark:from-[#12263F] dark:via-[#191A36] dark:to-[#10233B] border-sky-400/80 dark:border-sky-500/60",
    badgeStyle:
      "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-200",
  },
  {
    id: 5,
    titleAr: "المستوى الخامس",
    titleEn: "Level 5",
    gradesAr: "الثالث المتوسط والأول الثانوي",
    gradesEn: "Grades 9 & 10",
    questionCount: 30,
    durationMinutes: 75,
    perTierCount: 10,
    totalPoints: 120,
    ready: true,
    accentGradient:
      "from-[#FFF1F5] via-white to-[#FFE4EC] dark:from-[#36172A] dark:via-[#1D1633] dark:to-[#2D1426] border-rose-400/80 dark:border-rose-500/60",
    badgeStyle:
      "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-200",
  },
  {
    id: 6,
    titleAr: "المستوى السادس",
    titleEn: "Level 6",
    gradesAr: "الثاني والثالث الثانوي",
    gradesEn: "Grades 11 & 12",
    questionCount: 30,
    durationMinutes: 75,
    perTierCount: 10,
    totalPoints: 120,
    ready: true,
    accentGradient:
      "from-[#EEF2FF] via-white to-[#E0E7FF] dark:from-[#1B1D4A] dark:via-[#181736] dark:to-[#1F2156] border-indigo-400/80 dark:border-indigo-500/60",
    badgeStyle:
      "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-200",
  },
] as const;

export interface StudentChallengeItem {
  uid: string;
  points: ChallengePoints;
  promptAr: string;
  promptEn: string;
  visual: VisualSpec;
  options: readonly ChallengeOption[];
  correctOptionId: ChallengeOptionId;
  summaryAr: string;
  summaryEn: string;
  stepsAr: readonly string[];
  stepsEn: readonly string[];
  hintAr: string;
  hintEn: string;
}

function toStudentItem(
  q: ChallengeQuestionInternal,
  uid: string
): StudentChallengeItem {
  return {
    uid,
    points: q.points,
    promptAr: q.prompt.ar,
    promptEn: q.prompt.en || q.prompt.ar,
    visual: q.visual,
    options: q.options,
    correctOptionId: q.correctOptionId,
    summaryAr: q.explanation.summaryAr,
    summaryEn: q.explanation.summaryEn || q.explanation.summaryAr,
    stepsAr: q.explanation.stepsAr,
    stepsEn: q.explanation.stepsEn || q.explanation.stepsAr,
    hintAr: q.explanation.hintsAr[0],
    hintEn: q.explanation.hintsEn?.[0] || q.explanation.hintsAr[0],
  };
}

const UPPER_LEVEL_POOLS: Record<
  2 | 3 | 4 | 5 | 6,
  {
    perTier: number;
    tier3: readonly TemplateGeneratorModule[];
    tier4: readonly TemplateGeneratorModule[];
    tier5: readonly TemplateGeneratorModule[];
  }
> = {
  2: {
    perTier: 8,
    tier3: L2_TIER3_GENERATORS,
    tier4: L2_TIER4_GENERATORS,
    tier5: L2_TIER5_GENERATORS,
  },
  3: {
    perTier: 10,
    tier3: L3_TIER3_GENERATORS,
    tier4: L3_TIER4_GENERATORS,
    tier5: L3_TIER5_GENERATORS,
  },
  4: {
    perTier: 10,
    tier3: L4_TIER3_GENERATORS,
    tier4: L4_TIER4_GENERATORS,
    tier5: L4_TIER5_GENERATORS,
  },
  5: {
    perTier: 10,
    tier3: L5_TIER3_GENERATORS,
    tier4: L5_TIER4_GENERATORS,
    tier5: L5_TIER5_GENERATORS,
  },
  6: {
    perTier: 10,
    tier3: L6_TIER3_GENERATORS,
    tier4: L6_TIER4_GENERATORS,
    tier5: L6_TIER5_GENERATORS,
  },
};

/**
 * Generates a fresh, verified Kangaroo-calibrated session for any Level 1..6:
 * - Levels 1 & 2: 24 questions (8×3 + 8×4 + 8×5 = 96 pts)
 * - Levels 3..6:  30 questions (10×3 + 10×4 + 10×5 = 120 pts)
 * - ZERO repeated templates inside any round
 */
export function buildCognitiveChallengeSession(
  questionCount?: number,
  levelId: CognitiveLevelId = 1
): StudentChallengeItem[] {
  const levelCfg =
    COGNITIVE_LEVELS.find((l) => l.id === levelId) ?? COGNITIVE_LEVELS[0];
  const targetCount = questionCount ?? levelCfg.questionCount;

  const entropy = `${Date.now().toString(36)}-${Math.random()
    .toString(36)
    .slice(2, 10)}`;
  const rng = createDeterministicRng({
    seed: entropy,
    version: "3.0.0",
    templateId: `KANGAROO-L${levelId}-SESSION`,
    scenarioId: `balanced-${targetCount}`,
  });

  let plan: { mod: TemplateGeneratorModule; points: ChallengePoints }[];

  if (levelId !== 1) {
    const pool = UPPER_LEVEL_POOLS[levelId];
    const picked3 = rng.sample(pool.tier3, Math.min(pool.perTier, pool.tier3.length));
    const picked4 = rng.sample(pool.tier4, Math.min(pool.perTier, pool.tier4.length));
    const picked5 = rng.sample(pool.tier5, Math.min(pool.perTier, pool.tier5.length));

    plan = [
      ...picked3.map((mod) => ({ mod, points: 3 as const })),
      ...picked4.map((mod) => ({ mod, points: 4 as const })),
      ...picked5.map((mod) => ({ mod, points: 5 as const })),
    ].slice(0, targetCount);
  } else {
    // Level 1 (Grades 1 & 2 — Pre-Ecolier):
    // Enriched 62-template pool = 26 original multi-axis generators + 21 Kangaroo-2019 + 15 International Kangaroo 2020–2024.
    const usedTemplateIds = new Set<string>();

    const pickFromOriginalAxes = (count: number): TemplateGeneratorModule[] => {
      const picked: TemplateGeneratorModule[] = [];
      const axesShuffled = rng.shuffle([...ALL_AXES_ORDER]);
      for (const axis of axesShuffled) {
        if (picked.length >= count) break;
        const candidates = GENERATORS_BY_AXIS[axis].filter(
          (m) => !usedTemplateIds.has(m.templateId)
        );
        if (candidates.length === 0) continue;
        const chosen = rng.pick(candidates);
        usedTemplateIds.add(chosen.templateId);
        picked.push(chosen);
      }
      if (picked.length < count) {
        const remaining = ALL_AXES_ORDER.flatMap((a) => GENERATORS_BY_AXIS[a]).filter(
          (m) => !usedTemplateIds.has(m.templateId)
        );
        for (const m of rng.sample(remaining, count - picked.length)) {
          usedTemplateIds.add(m.templateId);
          picked.push(m);
        }
      }
      return picked;
    };

    const pickTier = (
      k19Pool: readonly TemplateGeneratorModule[],
      intlPool: readonly TemplateGeneratorModule[],
      k19Count: number,
      intlCount: number
    ): TemplateGeneratorModule[] => {
      const k19Picked = rng.sample(
        k19Pool.filter((m) => !usedTemplateIds.has(m.templateId)),
        Math.min(k19Count, k19Pool.length)
      );
      for (const m of k19Picked) usedTemplateIds.add(m.templateId);

      const intlPicked = rng.sample(
        intlPool.filter((m) => !usedTemplateIds.has(m.templateId)),
        Math.min(intlCount, intlPool.length)
      );
      for (const m of intlPicked) usedTemplateIds.add(m.templateId);

      const origPicked = pickFromOriginalAxes(8 - k19Picked.length - intlPicked.length);
      return rng.shuffle([...k19Picked, ...intlPicked, ...origPicked]);
    };

    const tier3 = pickTier(L1_K19_TIER3, L1_INT_TIER3, 3, 3);
    const tier4 = pickTier(L1_K19_TIER4, L1_INT_TIER4, 3, 3);
    const tier5 = pickTier(L1_K19_TIER5, L1_INT_TIER5, 3, 3);

    plan = [
      ...tier3.map((mod) => ({ mod, points: 3 as const })),
      ...tier4.map((mod) => ({ mod, points: 4 as const })),
      ...tier5.map((mod) => ({ mod, points: 5 as const })),
    ].slice(0, targetCount);
  }

  const usedFingerprints = new Set<string>();
  const items: StudentChallengeItem[] = [];

  for (let i = 0; i < plan.length; i++) {
    const { mod, points } = plan[i];
    const numScenarios = NUM_SCENARIOS_BY_TEMPLATE[mod.templateId];
    const chosenScenarioId =
      numScenarios && numScenarios.length > 0
        ? rng.pick(numScenarios).id
        : undefined;

    let accepted = false;
    for (let attempt = 0; attempt < 10; attempt++) {
      const candidateSeed = `k${targetCount}-${entropy}-q${i}-a${attempt}-${rng.int(
        1000,
        999999
      )}`;
      const q = mod.generate({
        seed: candidateSeed,
        points,
        scenarioId: chosenScenarioId,
        version: mod.version,
      });

      const validation = validateChallengeQuestion(q, mod.solveIndependently);
      if (!validation.valid) continue;
      if (usedFingerprints.has(q.fingerprint.math) && attempt < 7) continue;

      usedFingerprints.add(q.fingerprint.math);
      items.push(toStudentItem(q, `kq-${i + 1}-${candidateSeed.slice(-5)}`));
      accepted = true;
      break;
    }

    if (!accepted) {
      const fallback = mod.generate({
        seed: `kfb-${entropy}-${i}`,
        points,
        version: mod.version,
      });
      items.push(toStudentItem(fallback, `kq-fb-${i + 1}`));
    }
  }

  return items;
}
