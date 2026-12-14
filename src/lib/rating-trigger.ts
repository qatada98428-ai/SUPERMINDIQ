/**
 * Client-side Training Session Counter & Rating Auto-Prompt Trigger
 *
 * Policy rules:
 * - Never block usage or require rating on entry.
 * - Offer non-blocking rating modal after 3 completed training sessions.
 * - Never repeat once rated (`supermind_user_rated === "true"`).
 * - If user skips, snooze for 1 hour (`60 * 60 * 1000` ms) before offering again.
 */

export const RATING_REQUIRED_SESSIONS = 3;
export const RATING_SNOOZE_MS = 60 * 60 * 1000;

export const STORAGE_KEY_USER_RATED = "supermind_user_rated";
export const STORAGE_KEY_COMPLETED_SESSIONS = "supermind_completed_sessions_count";
export const STORAGE_KEY_RATING_SNOOZE_UNTIL = "supermind_rating_snoozed_until";

export function getCompletedTrainingSessionsCount(): number {
  if (typeof window === "undefined") return 0;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY_COMPLETED_SESSIONS);
    const n = Number(raw || "0");
    return Number.isFinite(n) && n >= 0 ? Math.floor(n) : 0;
  } catch {
    return 0;
  }
}

export function isRatingPromptEligible(): boolean {
  if (typeof window === "undefined") return false;
  try {
    if (window.localStorage.getItem(STORAGE_KEY_USER_RATED) === "true") {
      return false;
    }
    if (getCompletedTrainingSessionsCount() < RATING_REQUIRED_SESSIONS) {
      return false;
    }
    const snoozeRaw = window.localStorage.getItem(STORAGE_KEY_RATING_SNOOZE_UNTIL);
    if (snoozeRaw) {
      const snoozeUntil = Number(snoozeRaw);
      if (Number.isFinite(snoozeUntil) && Date.now() < snoozeUntil) {
        return false;
      }
    }
    return true;
  } catch {
    return false;
  }
}

export function snoozeRatingPromptForOneHour(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      STORAGE_KEY_RATING_SNOOZE_UNTIL,
      String(Date.now() + RATING_SNOOZE_MS)
    );
  } catch {
    // ignore
  }
}

export function markUserCompletedRating(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY_USER_RATED, "true");
    window.localStorage.removeItem(STORAGE_KEY_RATING_SNOOZE_UNTIL);
  } catch {
    // ignore
  }
}

export function recordCompletedTrainingSession(): number {
  if (typeof window === "undefined") return 0;
  try {
    const next = getCompletedTrainingSessionsCount() + 1;
    window.localStorage.setItem(STORAGE_KEY_COMPLETED_SESSIONS, String(next));
    window.dispatchEvent(
      new CustomEvent("supermind:session-completed", {
        detail: { count: next },
      })
    );
    return next;
  } catch {
    return 0;
  }
}
