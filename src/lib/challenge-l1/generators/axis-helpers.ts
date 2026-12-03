/**
 * Shared compact builder helpers for all Level 1 Kangaroo generators (Axes 02–08).
 */

import {
  CHALLENGE_OPTION_IDS,
  type ChallengeAxisId,
  type ChallengeExplanation,
  type ChallengeOption,
  type ChallengeOptionId,
  type ChallengePoints,
  type ChallengeQuestionInternal,
  type ChallengeQuestionType,
  type IndependentSolverFn,
  type VisualSpec,
} from "../types";
import { computeQuestionFingerprints, type DeterministicRng } from "../prng";
import { pointsToDifficulty } from "./num/shared";

export interface LabeledChoiceCandidate {
  canonicalValue: string;
  labelAr: string;
  labelEn: string;
}

/**
 * Shuffles 5 unique labeled choices (1 correct + 4 distractors) across A..E.
 */
export function buildFiveLabeledOptions(params: {
  rng: DeterministicRng;
  correct: LabeledChoiceCandidate;
  distractors: LabeledChoiceCandidate[];
}): {
  options: ChallengeOption[];
  correctOptionId: ChallengeOptionId;
} {
  const seen = new Set<string>([params.correct.canonicalValue]);
  const pool: LabeledChoiceCandidate[] = [params.correct];

  for (const d of params.distractors) {
    if (pool.length >= 5) break;
    if (!seen.has(d.canonicalValue)) {
      seen.add(d.canonicalValue);
      pool.push(d);
    }
  }

  if (pool.length !== 5) {
    throw new Error(
      `buildFiveLabeledOptions requires 5 unique choices, got ${pool.length}`
    );
  }

  const shuffled = params.rng.shuffle(pool);
  const options: ChallengeOption[] = CHALLENGE_OPTION_IDS.map((id, idx) => ({
    id,
    labelAr: shuffled[idx].labelAr,
    labelEn: shuffled[idx].labelEn,
    canonicalValue: shuffled[idx].canonicalValue,
  }));

  const correctOption = options.find(
    (o) => o.canonicalValue === params.correct.canonicalValue
  );
  if (!correctOption) {
    throw new Error("Correct labeled option missing after shuffle");
  }

  return { options, correctOptionId: correctOption.id };
}

export function assembleQuestion(input: {
  templateId: string;
  scenarioId: string;
  axis: ChallengeAxisId;
  points: ChallengePoints;
  type?: ChallengeQuestionType;
  seed: string;
  version: string;
  promptAr: string;
  promptEn: string;
  parameters: Record<string, unknown>;
  visual: VisualSpec;
  options: ChallengeOption[];
  correctOptionId: ChallengeOptionId;
  explanation: ChallengeExplanation;
}): ChallengeQuestionInternal {
  const correctOpt = input.options.find((o) => o.id === input.correctOptionId);
  const canonicalAnswer = correctOpt ? correctOpt.canonicalValue : "";

  const fingerprint = computeQuestionFingerprints({
    templateId: input.templateId,
    scenarioId: input.scenarioId,
    points: input.points,
    mathParameters: input.parameters,
    canonicalAnswer,
    promptAr: input.promptAr,
    optionCanonicalOrder: input.options.map((o) => o.canonicalValue),
  });

  return {
    id: `${input.templateId}_${fingerprint.display.slice(2, 10)}`,
    templateId: input.templateId,
    scenarioId: input.scenarioId,
    level: 1,
    grades: [1, 2],
    axis: input.axis,
    difficulty: pointsToDifficulty(input.points),
    points: input.points,
    type: input.type || "visual-choice",
    prompt: { ar: input.promptAr, en: input.promptEn },
    parameters: input.parameters,
    visual: input.visual,
    options: input.options,
    correctOptionId: input.correctOptionId,
    explanation: input.explanation,
    seed: input.seed,
    version: input.version,
    fingerprint,
    status: "approved",
  };
}

/**
 * Helper to create a clean independent solver that computes the expected canonical value
 * directly from question.parameters and matches it against question.options.
 */
export function makeCanonicalSolver(
  deriveCanonical: (params: Record<string, unknown>) => string,
  notesLabel: string
): IndependentSolverFn {
  return (question) => {
    const expected = deriveCanonical(question.parameters);
    const matches = question.options
      .filter((o) => o.canonicalValue === expected)
      .map((o) => o.id);
    return {
      matchingOptionIds: matches,
      expectedCanonicalAnswer: expected,
      notes: `${notesLabel} => ${expected}`,
    };
  };
}
