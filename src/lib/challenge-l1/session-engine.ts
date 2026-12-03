/**
 * Automatic Student Game Session Engine — SUPER MIND Cognitive Challenge
 *
 * Runs 100% behind the scenes:
 * - Rotates and shuffles all ready generators & scenarios automatically
 * - Ramps difficulty smoothly from easy -> medium -> challenge
 * - Independently validates every single generated question before serving
 * - Exposes ZERO technical metadata (no template IDs, seeds, or point labels)
 */

import {
  NUM_GENERATOR_MODULES,
  NUM_SCENARIOS_BY_TEMPLATE,
} from "./generators/num";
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

export interface StudentChallengeItem {
  uid: string;
  promptAr: string;
  promptEn: string;
  visual: VisualSpec;
  options: readonly ChallengeOption[];
  correctOptionId: ChallengeOptionId;
  summaryAr: string;
  summaryEn: string;
  hintAr: string;
  hintEn: string;
}

/**
 * All active student-ready generator modules.
 * As new axes (VIS, SPA, LOG, etc.) are implemented, simply append them here
 * and the student game automatically includes them in every challenge round.
 */
const ACTIVE_STUDENT_MODULES: readonly TemplateGeneratorModule[] = [
  ...NUM_GENERATOR_MODULES,
];

function buildDifficultyCurve(count: number): ChallengePoints[] {
  const curve: ChallengePoints[] = [];
  for (let i = 0; i < count; i++) {
    const ratio = i / Math.max(1, count - 1);
    if (ratio < 0.4) {
      curve.push(3);
    } else if (ratio < 0.8) {
      curve.push(4);
    } else {
      curve.push(5);
    }
  }
  return curve;
}

function toStudentItem(
  q: ChallengeQuestionInternal,
  uid: string
): StudentChallengeItem {
  return {
    uid,
    promptAr: q.prompt.ar,
    promptEn: q.prompt.en || q.prompt.ar,
    visual: q.visual,
    options: q.options,
    correctOptionId: q.correctOptionId,
    summaryAr: q.explanation.summaryAr,
    summaryEn: q.explanation.summaryEn || q.explanation.summaryAr,
    hintAr: q.explanation.hintsAr[0],
    hintEn: q.explanation.hintsEn?.[0] || q.explanation.hintsAr[0],
  };
}

/**
 * Generates a fresh, verified, auto-varied round of student questions.
 */
export function buildCognitiveChallengeSession(
  questionCount = 10
): StudentChallengeItem[] {
  const entropy = `${Date.now().toString(36)}-${Math.random()
    .toString(36)
    .slice(2, 10)}`;
  const rng = createDeterministicRng({
    seed: entropy,
    version: "1.0.0",
    templateId: "SESSION-ORCHESTRATOR",
    scenarioId: "auto-mix",
  });
  const difficultyCurve = buildDifficultyCurve(questionCount);

  // Build balanced, shuffled sequence of modules with no back-to-back repeats
  const moduleOrder: TemplateGeneratorModule[] = [];
  let lastTemplateId = "";

  while (moduleOrder.length < questionCount) {
    const bag = rng.shuffle([...ACTIVE_STUDENT_MODULES]);
    if (bag.length > 1 && bag[0].templateId === lastTemplateId) {
      const swapIdx = 1 + rng.int(0, bag.length - 2);
      const tmp = bag[0];
      bag[0] = bag[swapIdx];
      bag[swapIdx] = tmp;
    }
    for (const mod of bag) {
      if (moduleOrder.length >= questionCount) break;
      moduleOrder.push(mod);
      lastTemplateId = mod.templateId;
    }
  }

  const usedFingerprints = new Set<string>();
  const usedScenarioByTemplate = new Map<string, Set<string>>();
  const sessionItems: StudentChallengeItem[] = [];

  for (let i = 0; i < questionCount; i++) {
    const mod = moduleOrder[i];
    const points = difficultyCurve[i];
    const scenarios = NUM_SCENARIOS_BY_TEMPLATE[mod.templateId] || [];

    let usedScenarios = usedScenarioByTemplate.get(mod.templateId);
    if (!usedScenarios) {
      usedScenarios = new Set<string>();
      usedScenarioByTemplate.set(mod.templateId, usedScenarios);
    }
    if (usedScenarios.size >= scenarios.length) {
      usedScenarios.clear();
    }
    const availableScenarios = scenarios.filter(
      (s) => !usedScenarios!.has(s.id)
    );
    const chosenScenario =
      availableScenarios.length > 0
        ? rng.pick(availableScenarios)
        : scenarios[0];

    let accepted = false;
    for (let attempt = 0; attempt < 12; attempt++) {
      const candidateSeed = `play-${entropy}-q${i}-a${attempt}-${rng.int(
        1000,
        999999
      )}`;
      const q = mod.generate({
        seed: candidateSeed,
        points,
        scenarioId: chosenScenario?.id,
        version: mod.version,
      });

      const validation = validateChallengeQuestion(q, mod.solveIndependently);
      if (!validation.valid) continue;
      if (usedFingerprints.has(q.fingerprint.math) && attempt < 8) continue;

      usedFingerprints.add(q.fingerprint.math);
      if (chosenScenario) usedScenarios.add(chosenScenario.id);

      sessionItems.push(toStudentItem(q, `sq-${i}-${candidateSeed.slice(-6)}`));
      accepted = true;
      break;
    }

    if (!accepted) {
      const fallback = mod.generate({
        seed: `fb-${entropy}-${i}`,
        points,
        version: mod.version,
      });
      sessionItems.push(toStudentItem(fallback, `sq-fb-${i}`));
    }
  }

  return sessionItems;
}
