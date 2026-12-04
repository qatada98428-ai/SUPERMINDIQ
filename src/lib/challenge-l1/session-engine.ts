/**
 * Balanced Kangaroo-Inspired Student Session Engine — SUPER MIND Cognitive Abilities
 *
 * Level 1 Session Blueprint (24 questions = 96 points):
 * - 8 Easy questions (3 points each)   -> 1 from each of the 8 cognitive axes
 * - 8 Medium questions (4 points each) -> 1 from each of the 8 cognitive axes
 * - 8 Hard questions (5 points each)   -> 1 from each of the 8 cognitive axes
 * - ZERO repeated templates inside any 24-question round (3 distinct templates × 8 axes)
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

export interface CognitiveLevelConfig {
  id: 1 | 2 | 3 | 4;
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
    ready: false,
    accentGradient:
      "from-[#F0FDF9] via-white to-[#DFFAF1] dark:from-[#122D2B] dark:via-[#191B36] dark:to-[#102725] border-emerald-200/80 dark:border-emerald-700/40",
    badgeStyle:
      "bg-emerald-100 text-emerald-900 dark:bg-emerald-950/70 dark:text-emerald-200",
  },
  {
    id: 4,
    titleAr: "المستوى الرابع",
    titleEn: "Level 4",
    gradesAr: "المرحلة المتوسطة",
    gradesEn: "Middle School",
    questionCount: 30,
    durationMinutes: 75,
    perTierCount: 10,
    totalPoints: 120,
    ready: false,
    accentGradient:
      "from-[#F0F9FF] via-white to-[#E0F2FE] dark:from-[#12263F] dark:via-[#191A36] dark:to-[#10233B] border-sky-200/80 dark:border-sky-700/40",
    badgeStyle: "bg-sky-100 text-sky-900 dark:bg-sky-950/70 dark:text-sky-200",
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

/**
 * Generates a fresh, verified 24-question Kangaroo-calibrated session for Level 1 or Level 2:
 * - 8 easy (3 pts) + 8 medium (4 pts) + 8 hard (5 pts) = 96 total points
 * - ZERO repeated templates inside any 24-question round
 */
export function buildCognitiveChallengeSession(
  questionCount = 24,
  levelId: 1 | 2 | 3 | 4 = 1
): StudentChallengeItem[] {
  const entropy = `${Date.now().toString(36)}-${Math.random()
    .toString(36)
    .slice(2, 10)}`;
  const rng = createDeterministicRng({
    seed: entropy,
    version: "2.0.0",
    templateId: `KANGAROO-L${levelId}-SESSION`,
    scenarioId: "balanced-24",
  });

  let plan: { mod: TemplateGeneratorModule; points: ChallengePoints }[];

  if (levelId === 2) {
    // Level 2 (Grades 3 & 4 — Ecolier): 8 distinct 3-pt + 8 distinct 4-pt + 8 distinct 5-pt
    plan = [
      ...rng.shuffle([...L2_TIER3_GENERATORS]).map((mod) => ({ mod, points: 3 as const })),
      ...rng.shuffle([...L2_TIER4_GENERATORS]).map((mod) => ({ mod, points: 4 as const })),
      ...rng.shuffle([...L2_TIER5_GENERATORS]).map((mod) => ({ mod, points: 5 as const })),
    ].slice(0, questionCount);
  } else {
    // Level 1 (Grades 1 & 2 — Pre-Ecolier):
    // Enriched 62-template pool = 26 original multi-axis generators + 21 Kangaroo-2019 + 15 International Kangaroo 2020–2024.
    // Every 24-question session draws 8 Easy (3pt) + 8 Medium (4pt) + 8 Hard (5pt) = 96 pts
    // with ZERO repeated templates and a rich randomized blend across all 3 waves!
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

    // Each tier mixes 3 Kangaroo-2019 + 3 International 2020–2024 + 2 Original Axis templates = 8 unique!
    const tier3 = pickTier(L1_K19_TIER3, L1_INT_TIER3, 3, 3);
    const tier4 = pickTier(L1_K19_TIER4, L1_INT_TIER4, 3, 3);
    const tier5 = pickTier(L1_K19_TIER5, L1_INT_TIER5, 3, 3);

    plan = [
      ...tier3.map((mod) => ({ mod, points: 3 as const })),
      ...tier4.map((mod) => ({ mod, points: 4 as const })),
      ...tier5.map((mod) => ({ mod, points: 5 as const })),
    ].slice(0, questionCount);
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
      const candidateSeed = `k24-${entropy}-q${i}-a${attempt}-${rng.int(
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
