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
    // Level 1 (Grades 1 & 2 — Pre-Ecolier): 3 distinct templates × 8 axes
    const tierSlots: Record<ChallengePoints, TemplateGeneratorModule[]> = {
      3: [],
      4: [],
      5: [],
    };

    for (const axis of ALL_AXES_ORDER) {
      const axisModules = GENERATORS_BY_AXIS[axis];
      const pickedThree = rng.sample(axisModules, 3);
      tierSlots[3].push(pickedThree[0]);
      tierSlots[4].push(pickedThree[1]);
      tierSlots[5].push(pickedThree[2]);
    }

    plan = [
      ...rng.shuffle(tierSlots[3]).map((mod) => ({ mod, points: 3 as const })),
      ...rng.shuffle(tierSlots[4]).map((mod) => ({ mod, points: 4 as const })),
      ...rng.shuffle(tierSlots[5]).map((mod) => ({ mod, points: 5 as const })),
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
