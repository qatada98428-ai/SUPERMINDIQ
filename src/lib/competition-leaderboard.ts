/**
 * SUPER MIND — Competition Winners Ranking & Formatting Engine
 * Shared by Live Competition Timer Studio, Trainer Results, and Admin Competitions Center.
 */

import type { AssignmentSubmission } from "./platform-store";

export type LeaderboardRankingMode = "official" | "net_score";

export interface CompetitionRankEntryInput {
  id: string;
  studentName: string;
  governorate?: string;
  notes?: string;
  totalQuestions: number;
  correctAnswers: number;
  wrongAnswers: number;
  unansweredCount: number;
  durationMs: number;
  statusLabel?: string;
  isRankedEligible?: boolean;
  attemptNumber?: number;
  totalAttempts?: number;
  completedAt?: string;
}

export interface RankedCompetitionEntry extends CompetitionRankEntryInput {
  rank: number; // 1-based sequential rank (0 if not yet ranked/waiting)
  accuracy: number; // 0..100 percentage of correct / totalQuestions
  netScore: number; // correctAnswers - wrongAnswers
  formattedTime: string; // e.g. "01:42.35" or "01:42"
  rankBadgeText: string; // "🥇 المركز الأول", "🥈 المركز الثاني", "🥉 المركز الثالث", "#4"
}

export function formatDurationTimer(
  ms: number,
  options?: { includeCentiseconds?: boolean }
): string {
  const safeMs = Math.max(0, Math.round(ms));
  const totalSeconds = Math.floor(safeMs / 1000);
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  const base = `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  if (!options?.includeCentiseconds) return base;
  const centi = Math.floor((safeMs % 1000) / 10);
  return `${base}.${String(centi).padStart(2, "0")}`;
}

export function getRankBadgeLabel(rank: number): string {
  if (rank === 1) return "🥇 المركز الأول";
  if (rank === 2) return "🥈 المركز الثاني";
  if (rank === 3) return "🥉 المركز الثالث";
  if (rank > 3) return `#${rank}`;
  return "قيد المنافسة";
}

export function rankCompetitionEntries(
  entries: CompetitionRankEntryInput[],
  mode: LeaderboardRankingMode = "official",
  options?: { includeCentiseconds?: boolean }
): RankedCompetitionEntry[] {
  const enriched = entries.map((item) => {
    const totalQ = Math.max(1, item.totalQuestions || 1);
    const correct = Math.max(0, item.correctAnswers || 0);
    const wrong = Math.max(0, item.wrongAnswers || 0);
    const unanswered = Math.max(0, item.unansweredCount || 0);
    const eligible = item.isRankedEligible !== false;
    const accuracy = Math.round((correct / totalQ) * 100);
    const netScore = correct - wrong;

    return {
      ...item,
      totalQuestions: totalQ,
      correctAnswers: correct,
      wrongAnswers: wrong,
      unansweredCount: unanswered,
      isRankedEligible: eligible,
      accuracy,
      netScore,
      formattedTime: formatDurationTimer(item.durationMs, {
        includeCentiseconds: options?.includeCentiseconds,
      }),
    };
  });

  const sorted = [...enriched].sort((a, b) => {
    // 1. Eligible / finished / graded entries come before waiting entries
    if (a.isRankedEligible !== b.isRankedEligible) {
      return a.isRankedEligible ? -1 : 1;
    }

    // 2. Primary score criterion
    if (mode === "net_score") {
      if (b.netScore !== a.netScore) return b.netScore - a.netScore;
      if (b.correctAnswers !== a.correctAnswers) return b.correctAnswers - a.correctAnswers;
    } else {
      if (b.correctAnswers !== a.correctAnswers) return b.correctAnswers - a.correctAnswers;
    }

    // 3. Fastest finish time (only compare meaningful times > 0, otherwise push 0 after timed)
    const aTime = a.durationMs > 0 ? a.durationMs : Number.MAX_SAFE_INTEGER;
    const bTime = b.durationMs > 0 ? b.durationMs : Number.MAX_SAFE_INTEGER;
    if (aTime !== bTime) return aTime - bTime;

    // 4. Fewest wrong answers
    if (a.wrongAnswers !== b.wrongAnswers) return a.wrongAnswers - b.wrongAnswers;

    // 5. Earliest completion timestamp
    if (a.completedAt && b.completedAt && a.completedAt !== b.completedAt) {
      return a.completedAt.localeCompare(b.completedAt);
    }

    return a.studentName.localeCompare(b.studentName, "ar");
  });

  let rankCursor = 0;
  return sorted.map((item) => {
    const rank = item.isRankedEligible ? ++rankCursor : 0;
    return {
      ...item,
      rank,
      rankBadgeText: getRankBadgeLabel(rank),
    };
  });
}

/**
 * Converts cloud/platform AssignmentSubmission records into ranked leaderboard entries.
 */
export function rankAssignmentSubmissions(
  submissions: AssignmentSubmission[],
  mode: LeaderboardRankingMode = "official"
): RankedCompetitionEntry[] {
  const inputs: CompetitionRankEntryInput[] = submissions.map((s, idx) => {
    const totalQ = Math.max(1, s.totalQuestions || 1);
    const correct = Math.max(0, s.correctAnswers || 0);
    const wrong =
      typeof s.wrongAnswers === "number"
        ? Math.max(0, s.wrongAnswers)
        : Math.max(0, totalQ - correct - (s.unansweredCount || 0));
    const unanswered =
      typeof s.unansweredCount === "number"
        ? Math.max(0, s.unansweredCount)
        : Math.max(0, totalQ - correct - wrong);

    return {
      id: `${s.studentId}-${idx}`,
      studentName: s.studentName || "بطل العقل الخارق",
      governorate: s.governorate || "",
      totalQuestions: totalQ,
      correctAnswers: correct,
      wrongAnswers: wrong,
      unansweredCount: unanswered,
      durationMs: Math.max(0, Math.round((s.durationSeconds || 0) * 1000)),
      statusLabel: "مكتمل",
      isRankedEligible: true,
      attemptNumber: Math.max(1, s.attemptNumber || s.attempts?.length || 1),
      totalAttempts: Math.max(1, s.totalAttempts || s.attempts?.length || 1),
      completedAt: s.completedAt,
    };
  });

  return rankCompetitionEntries(inputs, mode, { includeCentiseconds: false });
}
