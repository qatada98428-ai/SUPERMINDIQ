"use client";

/**
 * Lightweight Guest Solved-Question Counter & Non-Blocking Registration Nudge
 *
 * - Counts solved questions for unauthenticated guests across training modules.
 * - Every 10 solved questions (10, 20, 30, ...), dispatches a custom event
 *   `"supermind:guest-nudge"` so the UI can show a friendly, dismissible signup banner.
 * - Never blocks usage and is completely ignored for signed-in users.
 */

export const GUEST_NUDGE_INTERVAL = 10;
export const STORAGE_KEY_GUEST_SOLVED = "supermind_guest_solved_questions";

export function getGuestSolvedQuestionsCount(): number {
  if (typeof window === "undefined") return 0;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY_GUEST_SOLVED);
    const n = Number(raw || "0");
    return Number.isFinite(n) && n >= 0 ? Math.floor(n) : 0;
  } catch {
    return 0;
  }
}

export function recordGuestQuestionsSolved(delta: number = 1): number {
  if (typeof window === "undefined") return 0;
  const safeDelta = Math.max(1, Math.floor(delta || 1));
  try {
    const prev = getGuestSolvedQuestionsCount();
    const next = prev + safeDelta;
    window.localStorage.setItem(STORAGE_KEY_GUEST_SOLVED, String(next));

    const prevBucket = Math.floor(prev / GUEST_NUDGE_INTERVAL);
    const nextBucket = Math.floor(next / GUEST_NUDGE_INTERVAL);

    if (nextBucket > prevBucket) {
      window.dispatchEvent(
        new CustomEvent("supermind:guest-nudge", {
          detail: {
            totalSolved: next,
            milestone: nextBucket * GUEST_NUDGE_INTERVAL,
          },
        })
      );
    }

    return next;
  } catch {
    return 0;
  }
}
