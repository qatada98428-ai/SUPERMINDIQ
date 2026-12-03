/**
 * SUPER MIND CHALLENGE — Level 1
 * Shared Pure Helpers for Axis 01 (NUM — Numerical Reasoning)
 */

import {
  CHALLENGE_OPTION_IDS,
  type ChallengeDifficulty,
  type ChallengeOption,
  type ChallengeOptionId,
  type ChallengePoints,
} from "../../types";
import type { DeterministicRng } from "../../prng";

export function pointsToDifficulty(points: ChallengePoints): ChallengeDifficulty {
  if (points === 3) return "easy";
  if (points === 4) return "medium";
  return "hard";
}

/**
 * Selects 4 distinct distractor integers from prioritized pedagogical candidates,
 * falling back cleanly to nearby valid integers inside [minAllowed, maxAllowed],
 * then shuffles all 5 options uniformly across A..E.
 */
export function buildFiveNumericOptions(params: {
  rng: DeterministicRng;
  correct: number;
  pedagogicalDistractors: number[];
  minAllowed: number;
  maxAllowed: number;
  formatAr?: (n: number) => string;
  formatEn?: (n: number) => string;
}): {
  options: ChallengeOption[];
  correctOptionId: ChallengeOptionId;
} {
  const {
    rng,
    correct,
    pedagogicalDistractors,
    minAllowed,
    maxAllowed,
    formatAr = (n) => String(n),
    formatEn = (n) => String(n),
  } = params;

  const chosen = new Set<number>([correct]);

  for (const cand of pedagogicalDistractors) {
    if (chosen.size >= 5) break;
    if (
      Number.isInteger(cand) &&
      cand >= minAllowed &&
      cand <= maxAllowed &&
      cand !== correct
    ) {
      chosen.add(cand);
    }
  }

  // Deterministic nearby expansion if more distractors are needed
  let offset = 1;
  while (chosen.size < 5 && offset <= 50) {
    const candidates = rng.bool()
      ? [correct + offset, correct - offset]
      : [correct - offset, correct + offset];
    for (const c of candidates) {
      if (chosen.size >= 5) break;
      if (c >= minAllowed && c <= maxAllowed) {
        chosen.add(c);
      }
    }
    offset++;
  }

  if (chosen.size !== 5) {
    throw new Error(
      `buildFiveNumericOptions could not assemble 5 unique options for correct=${correct} in [${minAllowed}, ${maxAllowed}]`
    );
  }

  const shuffled = rng.shuffle(Array.from(chosen));
  const options: ChallengeOption[] = CHALLENGE_OPTION_IDS.map((id, idx) => {
    const val = shuffled[idx];
    return {
      id,
      labelAr: formatAr(val),
      labelEn: formatEn(val),
      canonicalValue: String(val),
    };
  });

  const correctOption = options.find((o) => o.canonicalValue === String(correct));
  if (!correctOption) {
    throw new Error("Correct option missing after shuffle");
  }

  return { options, correctOptionId: correctOption.id };
}

/**
 * Natural Arabic counted-noun helper for common Grade 1–2 concrete items.
 */
export function formatArCount(
  n: number,
  forms: { zero: string; one: string; two: string; few: string; many: string }
): string {
  if (n === 0) return forms.zero;
  if (n === 1) return forms.one;
  if (n === 2) return forms.two;
  if (n >= 3 && n <= 10) return `${n} ${forms.few}`;
  return `${n} ${forms.many}`;
}

export function formatEnCount(n: number, singular: string, plural: string): string {
  return n === 1 ? `1 ${singular}` : `${n} ${plural}`;
}

export interface ScenarioDescriptor {
  id: string;
  nameAr: string;
  nameEn: string;
}
