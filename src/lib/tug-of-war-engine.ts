/**
 * SUPER MIND TUG OF WAR — Rope Physics & Team State Calculator
 * Reuses DuelAnswerRecord & DuelSettings directly from duel-engine.ts.
 */

import type { DuelAnswerRecord } from "./duel-engine";

export type TugTieRule = "speed_advantage" | "both_points_no_move";

export interface TugRopeSnapshot {
  /** -100 = Team 2 (Left) wins, 0 = Center, +100 = Team 1 (Right) wins */
  ropePosition: number;
  team1Streak: number;
  team2Streak: number;
  lastEvent: {
    roundNumber: number;
    problemIndex: number;
    winnerSide: 1 | 2 | "tie" | "none";
    delta: number;
    isPowerPull: boolean;
  } | null;
}

/**
 * Deterministically computes authoritative rope position (-100..+100)
 * from graded answers on both server and client so they NEVER desync.
 */
export function computeTugRopeSnapshot(params: {
  answers: DuelAnswerRecord[];
  team1Id: string;
  team2Id: string | null;
  pullStrength: number; // e.g. 18 (range 8..35)
  tieRule: TugTieRule;
}): TugRopeSnapshot {
  const { answers, team1Id, team2Id, tieRule } = params;
  const basePull = Math.max(8, Math.min(35, Math.round(params.pullStrength || 18)));

  if (!team2Id || answers.length === 0) {
    return { ropePosition: 0, team1Streak: 0, team2Streak: 0, lastEvent: null };
  }

  // Group answers by (roundNumber, problemIndex) in chronological order
  const keyOrder: string[] = [];
  const byKey = new Map<string, { r: number; p: number; a1?: DuelAnswerRecord; a2?: DuelAnswerRecord }>();

  for (const ans of answers) {
    const k = `${ans.roundNumber}:${ans.problemIndex}`;
    let entry = byKey.get(k);
    if (!entry) {
      entry = { r: ans.roundNumber, p: ans.problemIndex };
      byKey.set(k, entry);
      keyOrder.push(k);
    }
    if (ans.userId === team1Id) entry.a1 = ans;
    else if (ans.userId === team2Id) entry.a2 = ans;
  }

  let rope = 0;
  let streak1 = 0;
  let streak2 = 0;
  let lastEvent: TugRopeSnapshot["lastEvent"] = null;

  for (const k of keyOrder) {
    const entry = byKey.get(k)!;
    // Only apply rope pull once BOTH teams have finished this problem
    if (!entry.a1 || !entry.a2) continue;

    const c1 = entry.a1.isCorrect;
    const c2 = entry.a2.isCorrect;

    streak1 = c1 ? streak1 + 1 : 0;
    streak2 = c2 ? streak2 + 1 : 0;

    const power1 = c1 && streak1 > 0 && streak1 % 3 === 0;
    const power2 = c2 && streak2 > 0 && streak2 % 3 === 0;

    let delta = 0;
    let winnerSide: 1 | 2 | "tie" | "none" = "none";
    let isPowerPull = false;

    if (c1 && !c2) {
      isPowerPull = power1;
      delta = Math.round(basePull * (power1 ? 1.65 : 1));
      winnerSide = 1;
    } else if (c2 && !c1) {
      isPowerPull = power2;
      delta = -Math.round(basePull * (power2 ? 1.65 : 1));
      winnerSide = 2;
    } else if (c1 && c2) {
      if (tieRule === "speed_advantage") {
        if (entry.a1.responseTimeMs < entry.a2.responseTimeMs) {
          isPowerPull = power1;
          delta = Math.round(basePull * (power1 ? 1.0 : 0.55));
          winnerSide = 1;
        } else if (entry.a2.responseTimeMs < entry.a1.responseTimeMs) {
          isPowerPull = power2;
          delta = -Math.round(basePull * (power2 ? 1.0 : 0.55));
          winnerSide = 2;
        } else {
          winnerSide = "tie";
        }
      } else {
        winnerSide = "tie";
      }
    }

    rope = Math.max(-100, Math.min(100, rope + delta));
    lastEvent = {
      roundNumber: entry.r,
      problemIndex: entry.p,
      winnerSide,
      delta,
      isPowerPull,
    };
  }

  return {
    ropePosition: rope,
    team1Streak: streak1,
    team2Streak: streak2,
    lastEvent,
  };
}
