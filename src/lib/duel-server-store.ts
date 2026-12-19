import crypto from "crypto";
import type { SupabaseClient } from "@supabase/supabase-js";
import { isMissingTableError } from "@/lib/supabase/cloud-store-helper";
import {
  calculateDuelScore,
  DuelAnswerRecord,
  DuelMatchPublicState,
  DuelMatchStatus,
  DuelProblemServer,
  DuelSettings,
  generateMatchProblems,
  generateRoomCode,
  generateSingleDuelProblem,
  getProblemFlashDurationMs,
  sanitizeDuelSettings,
  toClientProblems,
} from "@/lib/duel-engine";
import { computeTugRopeSnapshot } from "@/lib/tug-of-war-engine";

export interface DuelMatchInternal {
  id: string;
  roomCode: string;
  status: DuelMatchStatus;
  hostId: string;
  guestId: string | null;
  hostName: string;
  hostAvatar: string | null;
  hostLevel: string;
  guestName: string | null;
  guestAvatar: string | null;
  guestLevel: string | null;
  hostReady: boolean;
  guestReady: boolean;
  settings: DuelSettings;
  seed: string;
  questions: DuelProblemServer[];
  currentRound: number;
  currentProblem: number;
  roundStartedAt: string | null;
  hostScore: number;
  guestScore: number;
  hostRoundsWon: number;
  guestRoundsWon: number;
  winnerId: string | null;
  isTiebreaker: boolean;
  hostLastSeen: string;
  guestLastSeen: string | null;
  createdAt: string;
  updatedAt: string;
  answers: DuelAnswerRecord[];
}

interface MemoryDuelStore {
  matches: Map<string, DuelMatchInternal>;
  byCode: Map<string, string>;
}

declare global {
  // eslint-disable-next-line no-var
  var __supermindDuelStore: MemoryDuelStore | undefined;
}

function getMemStore(): MemoryDuelStore {
  if (!globalThis.__supermindDuelStore) {
    globalThis.__supermindDuelStore = {
      matches: new Map<string, DuelMatchInternal>(),
      byCode: new Map<string, string>(),
    };
  }
  return globalThis.__supermindDuelStore;
}

function rowToInternal(
  row: Record<string, unknown>,
  answers: DuelAnswerRecord[]
): DuelMatchInternal {
  return {
    id: String(row.id),
    roomCode: String(row.room_code),
    status: (row.status as DuelMatchStatus) || "waiting",
    hostId: String(row.host_id),
    guestId: row.guest_id ? String(row.guest_id) : null,
    hostName: String(row.host_name || "لاعب 1"),
    hostAvatar: row.host_avatar ? String(row.host_avatar) : null,
    hostLevel: String(row.host_level || "المستوى التأسيسي"),
    guestName: row.guest_name ? String(row.guest_name) : null,
    guestAvatar: row.guest_avatar ? String(row.guest_avatar) : null,
    guestLevel: row.guest_level ? String(row.guest_level) : null,
    hostReady: Boolean(row.host_ready),
    guestReady: Boolean(row.guest_ready),
    settings: sanitizeDuelSettings((row.settings || {}) as Partial<DuelSettings>),
    seed: String(row.seed || ""),
    questions: Array.isArray(row.questions) ? (row.questions as DuelProblemServer[]) : [],
    currentRound: Number(row.current_round || 1),
    currentProblem: Number(row.current_problem || 1),
    roundStartedAt: row.round_started_at ? String(row.round_started_at) : null,
    hostScore: Number(row.host_score || 0),
    guestScore: Number(row.guest_score || 0),
    hostRoundsWon: Number(row.host_rounds_won || 0),
    guestRoundsWon: Number(row.guest_rounds_won || 0),
    winnerId: row.winner_id ? String(row.winner_id) : null,
    isTiebreaker: Boolean(row.is_tiebreaker),
    hostLastSeen: String(row.host_last_seen || row.created_at || new Date().toISOString()),
    guestLastSeen: row.guest_last_seen ? String(row.guest_last_seen) : null,
    createdAt: String(row.created_at || new Date().toISOString()),
    updatedAt: String(row.updated_at || new Date().toISOString()),
    answers,
  };
}

function mapAnswerRow(row: Record<string, unknown>): DuelAnswerRecord {
  return {
    userId: String(row.user_id),
    roundNumber: Number(row.round_number),
    problemIndex: Number(row.problem_index),
    submittedAnswer:
      row.submitted_answer === null || row.submitted_answer === undefined
        ? null
        : Number(row.submitted_answer),
    isCorrect: Boolean(row.is_correct),
    responseTimeMs: Number(row.response_time_ms || 0),
    basePoints: Number(row.base_points || 0),
    speedBonus: Number(row.speed_bonus || 0),
    totalPoints: Number(row.total_points || 0),
    createdAt: String(row.created_at || new Date().toISOString()),
  };
}

export function serializeMatchForClient(match: DuelMatchInternal): DuelMatchPublicState {
  return {
    id: match.id,
    roomCode: match.roomCode,
    status: match.status,
    host: {
      id: match.hostId,
      name: match.hostName,
      avatarUrl: match.hostAvatar,
      level: match.hostLevel,
      ready: match.hostReady,
      score: match.hostScore,
      roundsWon: match.hostRoundsWon,
      lastSeen: match.hostLastSeen,
    },
    guest: match.guestId
      ? {
          id: match.guestId,
          name: match.guestName || "لاعب 2",
          avatarUrl: match.guestAvatar,
          level: match.guestLevel || "المستوى التأسيسي",
          ready: match.guestReady,
          score: match.guestScore,
          roundsWon: match.guestRoundsWon,
          lastSeen: match.guestLastSeen,
        }
      : null,
    settings: match.settings,
    currentRound: match.currentRound,
    currentProblem: match.currentProblem,
    roundStartedAt: match.roundStartedAt,
    isTiebreaker: match.isTiebreaker,
    winnerId: match.winnerId,
    problems: toClientProblems(
      match.questions,
      match.status,
      match.currentRound,
      match.currentProblem
    ),
    answers: match.answers,
    createdAt: match.createdAt,
    updatedAt: match.updatedAt,
    serverNow: new Date().toISOString(),
  };
}

export async function loadMatchByIdOrCode(
  db: SupabaseClient,
  opts: { matchId?: string | null; roomCode?: string | null }
): Promise<{ match: DuelMatchInternal | null; storage: "supabase" | "memory" }> {
  const cleanCode = opts.roomCode ? opts.roomCode.trim().toUpperCase() : null;
  const cleanId = opts.matchId ? opts.matchId.trim() : null;

  try {
    let query = db.from("duel_matches").select("*");
    if (cleanId) {
      query = query.eq("id", cleanId);
    } else if (cleanCode) {
      query = query.eq("room_code", cleanCode);
    } else {
      return { match: null, storage: "supabase" };
    }

    const { data: row, error } = await query.maybeSingle();
    if (error) {
      if (isMissingTableError(error)) {
        const mem = getMemStore();
        const resolvedId = cleanId || (cleanCode ? mem.byCode.get(cleanCode) : undefined);
        return { match: resolvedId ? mem.matches.get(resolvedId) || null : null, storage: "memory" };
      }
      throw error;
    }

    if (!row) {
      // Also check memory fallback just in case
      const mem = getMemStore();
      const resolvedId = cleanId || (cleanCode ? mem.byCode.get(cleanCode) : undefined);
      if (resolvedId && mem.matches.has(resolvedId)) {
        return { match: mem.matches.get(resolvedId)!, storage: "memory" };
      }
      return { match: null, storage: "supabase" };
    }

    const { data: ansRows } = await db
      .from("duel_answers")
      .select("*")
      .eq("match_id", row.id)
      .order("created_at", { ascending: true });

    const answers = Array.isArray(ansRows)
      ? ansRows.map((a) => mapAnswerRow(a as Record<string, unknown>))
      : [];

    return { match: rowToInternal(row as Record<string, unknown>, answers), storage: "supabase" };
  } catch (err) {
    console.warn("loadMatchByIdOrCode fallback:", err);
    const mem = getMemStore();
    const resolvedId = cleanId || (cleanCode ? mem.byCode.get(cleanCode) : undefined);
    return { match: resolvedId ? mem.matches.get(resolvedId) || null : null, storage: "memory" };
  }
}

export async function listLobbyMatches(
  db: SupabaseClient,
  userId: string
): Promise<{
  openMatches: DuelMatchPublicState[];
  myActiveMatches: DuelMatchPublicState[];
  myHistory: DuelMatchPublicState[];
  storage: "supabase" | "memory";
}> {
  try {
    const [{ data: openRows, error: openErr }, { data: myRows, error: myErr }] = await Promise.all([
      db
        .from("duel_matches")
        .select("*")
        .eq("status", "waiting")
        .is("guest_id", null)
        .order("created_at", { ascending: false })
        .limit(20),
      db
        .from("duel_matches")
        .select("*")
        .or(`host_id.eq.${userId},guest_id.eq.${userId}`)
        .order("updated_at", { ascending: false })
        .limit(20),
    ]);

    if (openErr && isMissingTableError(openErr)) {
      return listLobbyFromMemory(userId);
    }
    if (myErr && isMissingTableError(myErr)) {
      return listLobbyFromMemory(userId);
    }

    const openMatches = (openRows || []).map((r) =>
      serializeMatchForClient(rowToInternal(r as Record<string, unknown>, []))
    );
    const myAll = (myRows || []).map((r) =>
      serializeMatchForClient(rowToInternal(r as Record<string, unknown>, []))
    );

    const myActiveMatches = myAll.filter((m) =>
      ["waiting", "ready", "in_progress", "tiebreaker"].includes(m.status)
    );
    const myHistory = myAll.filter((m) => m.status === "completed").slice(0, 10);

    return { openMatches, myActiveMatches, myHistory, storage: "supabase" };
  } catch {
    return listLobbyFromMemory(userId);
  }
}

function listLobbyFromMemory(userId: string) {
  const mem = getMemStore();
  const all = Array.from(mem.matches.values()).sort(
    (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
  );

  const openMatches = all
    .filter((m) => m.status === "waiting" && !m.guestId)
    .slice(0, 20)
    .map(serializeMatchForClient);

  const myAll = all.filter((m) => m.hostId === userId || m.guestId === userId);
  const myActiveMatches = myAll
    .filter((m) => ["waiting", "ready", "in_progress", "tiebreaker"].includes(m.status))
    .map(serializeMatchForClient);
  const myHistory = myAll
    .filter((m) => m.status === "completed")
    .slice(0, 10)
    .map(serializeMatchForClient);

  return { openMatches, myActiveMatches, myHistory, storage: "memory" as const };
}

export async function createDuelMatch(
  db: SupabaseClient,
  params: {
    hostId: string;
    hostName: string;
    hostAvatar?: string | null;
    hostLevel?: string | null;
    settings?: Partial<DuelSettings>;
  }
): Promise<{ match: DuelMatchInternal; storage: "supabase" | "memory" }> {
  const settings = sanitizeDuelSettings(params.settings);
  const id = crypto.randomUUID();
  const roomCode = generateRoomCode();
  const seed = crypto.randomBytes(12).toString("hex");
  const questions = generateMatchProblems(settings, seed);
  const now = new Date().toISOString();

  const internal: DuelMatchInternal = {
    id,
    roomCode,
    status: "waiting",
    hostId: params.hostId,
    guestId: null,
    hostName: params.hostName || "لاعب 1",
    hostAvatar: params.hostAvatar || null,
    hostLevel: params.hostLevel || "المستوى التأسيسي",
    guestName: null,
    guestAvatar: null,
    guestLevel: null,
    hostReady: false,
    guestReady: false,
    settings,
    seed,
    questions,
    currentRound: 1,
    currentProblem: 1,
    roundStartedAt: null,
    hostScore: 0,
    guestScore: 0,
    hostRoundsWon: 0,
    guestRoundsWon: 0,
    winnerId: null,
    isTiebreaker: false,
    hostLastSeen: now,
    guestLastSeen: null,
    createdAt: now,
    updatedAt: now,
    answers: [],
  };

  try {
    const { data, error } = await db
      .from("duel_matches")
      .insert({
        id: internal.id,
        room_code: internal.roomCode,
        status: internal.status,
        host_id: internal.hostId,
        host_name: internal.hostName,
        host_avatar: internal.hostAvatar,
        host_level: internal.hostLevel,
        host_ready: false,
        guest_ready: false,
        settings: internal.settings,
        seed: internal.seed,
        questions: internal.questions,
        current_round: 1,
        current_problem: 1,
        host_score: 0,
        guest_score: 0,
        host_rounds_won: 0,
        guest_rounds_won: 0,
        is_tiebreaker: false,
        host_last_seen: now,
      })
      .select("*")
      .single();

    if (error) {
      if (isMissingTableError(error)) {
        const mem = getMemStore();
        mem.matches.set(internal.id, internal);
        mem.byCode.set(internal.roomCode, internal.id);
        return { match: internal, storage: "memory" };
      }
      throw error;
    }

    return {
      match: rowToInternal(data as Record<string, unknown>, []),
      storage: "supabase",
    };
  } catch (err) {
    console.warn("createDuelMatch fallback to memory:", err);
    const mem = getMemStore();
    mem.matches.set(internal.id, internal);
    mem.byCode.set(internal.roomCode, internal.id);
    return { match: internal, storage: "memory" };
  }
}

export async function persistMatchUpdate(
  db: SupabaseClient,
  match: DuelMatchInternal,
  storage: "supabase" | "memory"
): Promise<DuelMatchInternal> {
  match.updatedAt = new Date().toISOString();

  if (storage === "memory") {
    const mem = getMemStore();
    mem.matches.set(match.id, match);
    mem.byCode.set(match.roomCode, match.id);
    return match;
  }

  const { error } = await db
    .from("duel_matches")
    .update({
      status: match.status,
      guest_id: match.guestId,
      guest_name: match.guestName,
      guest_avatar: match.guestAvatar,
      guest_level: match.guestLevel,
      host_ready: match.hostReady,
      guest_ready: match.guestReady,
      questions: match.questions,
      current_round: match.currentRound,
      current_problem: match.currentProblem,
      round_started_at: match.roundStartedAt,
      host_score: match.hostScore,
      guest_score: match.guestScore,
      host_rounds_won: match.hostRoundsWon,
      guest_rounds_won: match.guestRoundsWon,
      winner_id: match.winnerId,
      is_tiebreaker: match.isTiebreaker,
      host_last_seen: match.hostLastSeen,
      guest_last_seen: match.guestLastSeen,
      updated_at: match.updatedAt,
    })
    .eq("id", match.id);

  if (error && isMissingTableError(error)) {
    const mem = getMemStore();
    mem.matches.set(match.id, match);
    mem.byCode.set(match.roomCode, match.id);
  }
  return match;
}

export async function insertAnswerRecord(
  db: SupabaseClient,
  match: DuelMatchInternal,
  record: DuelAnswerRecord,
  storage: "supabase" | "memory"
): Promise<{ inserted: boolean; existing?: DuelAnswerRecord }> {
  const dup = match.answers.find(
    (a) =>
      a.userId === record.userId &&
      a.roundNumber === record.roundNumber &&
      a.problemIndex === record.problemIndex
  );
  if (dup) {
    return { inserted: false, existing: dup };
  }

  if (storage === "supabase") {
    const { error } = await db.from("duel_answers").insert({
      match_id: match.id,
      user_id: record.userId,
      round_number: record.roundNumber,
      problem_index: record.problemIndex,
      submitted_answer: record.submittedAnswer,
      is_correct: record.isCorrect,
      response_time_ms: record.responseTimeMs,
      base_points: record.basePoints,
      speed_bonus: record.speedBonus,
      total_points: record.totalPoints,
    });

    if (error) {
      // 23505 = unique_violation (duplicate submission prevented by DB constraint)
      if (String(error.code) === "23505") {
        return { inserted: false };
      }
      if (!isMissingTableError(error)) {
        console.warn("duel_answers insert warning:", error);
      }
    }
  }

  match.answers.push(record);
  return { inserted: true };
}

/**
 * Recomputes authoritative scores, fastest-correct bonus (+25), rounds won,
 * and advances round / triggers tiebreaker / completes match when both players
 * have answered the current problem (or after timeout).
 */
export async function resolveProblemAndAdvance(
  db: SupabaseClient,
  match: DuelMatchInternal,
  storage: "supabase" | "memory",
  forceTimeoutResolution = false
): Promise<DuelMatchInternal> {
  if (!match.guestId) return match;
  if (match.status !== "in_progress" && match.status !== "tiebreaker") return match;

  const r = match.currentRound;
  const p = match.currentProblem;

  const hostAns = match.answers.find(
    (a) => a.userId === match.hostId && a.roundNumber === r && a.problemIndex === p
  );
  const guestAns = match.answers.find(
    (a) => a.userId === match.guestId && a.roundNumber === r && a.problemIndex === p
  );

  // If forcing timeout resolution, insert timeout (null/wrong) record for whichever player hasn't answered
  if (forceTimeoutResolution && (!hostAns || !guestAns)) {
    const prob = match.questions.find((q) => q.roundNumber === r && q.problemIndex === p);
    const startMs = match.roundStartedAt ? new Date(match.roundStartedAt).getTime() : 0;
    const flashMs = prob ? getProblemFlashDurationMs(prob, match.settings.prepSeconds) : 0;
    const deadlineMs = startMs + flashMs + match.settings.answerTimeoutSeconds * 1000;

    if (Date.now() < deadlineMs - 1000) {
      // Not actually timed out yet
      return match;
    }

    const nowIso = new Date().toISOString();
    const timeoutMs = match.settings.answerTimeoutSeconds * 1000;

    if (!hostAns) {
      const timeoutRec: DuelAnswerRecord = {
        userId: match.hostId,
        roundNumber: r,
        problemIndex: p,
        submittedAnswer: null,
        isCorrect: false,
        responseTimeMs: timeoutMs,
        basePoints: 0,
        speedBonus: 0,
        totalPoints: 0,
        createdAt: nowIso,
      };
      await insertAnswerRecord(db, match, timeoutRec, storage);
      if (
        !match.answers.some(
          (a) => a.userId === match.hostId && a.roundNumber === r && a.problemIndex === p
        )
      ) {
        match.answers.push(timeoutRec);
      }
    }
    if (!guestAns) {
      const timeoutRec: DuelAnswerRecord = {
        userId: match.guestId,
        roundNumber: r,
        problemIndex: p,
        submittedAnswer: null,
        isCorrect: false,
        responseTimeMs: timeoutMs,
        basePoints: 0,
        speedBonus: 0,
        totalPoints: 0,
        createdAt: nowIso,
      };
      await insertAnswerRecord(db, match, timeoutRec, storage);
      if (
        !match.answers.some(
          (a) => a.userId === match.guestId && a.roundNumber === r && a.problemIndex === p
        )
      ) {
        match.answers.push(timeoutRec);
      }
    }
  }

  const finalHostAns = match.answers.find(
    (a) => a.userId === match.hostId && a.roundNumber === r && a.problemIndex === p
  );
  const finalGuestAns = match.answers.find(
    (a) => a.userId === match.guestId && a.roundNumber === r && a.problemIndex === p
  );

  // Wait until BOTH players have answered this problem
  if (!finalHostAns || !finalGuestAns) {
    return persistMatchUpdate(db, match, storage);
  }

  // Award +25 Fastest-Correct Duel Bonus when BOTH answered correctly (fair speed reward)
  if (finalHostAns.isCorrect && finalGuestAns.isCorrect) {
    const FASTEST_DUEL_BONUS = 25;
    if (finalHostAns.responseTimeMs < finalGuestAns.responseTimeMs) {
      const expected = finalHostAns.basePoints + finalHostAns.speedBonus + FASTEST_DUEL_BONUS;
      if (finalHostAns.totalPoints < expected) {
        finalHostAns.speedBonus += FASTEST_DUEL_BONUS;
        finalHostAns.totalPoints = expected;
      }
    } else if (finalGuestAns.responseTimeMs < finalHostAns.responseTimeMs) {
      const expected = finalGuestAns.basePoints + finalGuestAns.speedBonus + FASTEST_DUEL_BONUS;
      if (finalGuestAns.totalPoints < expected) {
        finalGuestAns.speedBonus += FASTEST_DUEL_BONUS;
        finalGuestAns.totalPoints = expected;
      }
    }
  }

  // Recompute authoritative totals from all answers
  match.hostScore = match.answers
    .filter((a) => a.userId === match.hostId)
    .reduce((sum, a) => sum + a.totalPoints, 0);
  match.guestScore = match.answers
    .filter((a) => a.userId === match.guestId)
    .reduce((sum, a) => sum + a.totalPoints, 0);

  // Recompute rounds won across completed standard rounds
  let hRounds = 0;
  let gRounds = 0;
  for (let rn = 1; rn <= match.settings.roundsCount; rn++) {
    const roundHostAns = match.answers.filter(
      (a) => a.userId === match.hostId && a.roundNumber === rn
    );
    const roundGuestAns = match.answers.filter(
      (a) => a.userId === match.guestId && a.roundNumber === rn
    );
    if (
      roundHostAns.length >= match.settings.problemsPerRound &&
      roundGuestAns.length >= match.settings.problemsPerRound
    ) {
      const hSum = roundHostAns.reduce((s, a) => s + a.totalPoints, 0);
      const gSum = roundGuestAns.reduce((s, a) => s + a.totalPoints, 0);
      if (hSum > gSum) hRounds++;
      else if (gSum > hSum) gRounds++;
    }
  }
  match.hostRoundsWon = hRounds;
  match.guestRoundsWon = gRounds;

  // Brief 2.2s pause between problems so both players see the round feedback before next countdown
  const nextStartIso = new Date(Date.now() + 2200).toISOString();

  // Tug-of-War Early Victory Check: If rope reaches ±100 win zone, crown winner immediately on server!
  if (match.settings.gameType === "tug_of_war") {
    const tugSnap = computeTugRopeSnapshot({
      answers: match.answers,
      team1Id: match.hostId,
      team2Id: match.guestId,
      pullStrength: match.settings.pullStrength ?? 18,
      tieRule: match.settings.tieRule ?? "speed_advantage",
    });
    if (Math.abs(tugSnap.ropePosition) >= 100) {
      match.status = "completed";
      match.winnerId = tugSnap.ropePosition >= 100 ? match.hostId : match.guestId;
      await recordCompletedDuelToTrainingSessions(db, match);
      return persistMatchUpdate(db, match, storage);
    }
  }

  // Case A: We are in a Tiebreaker Round!
  if (match.isTiebreaker) {
    if (finalHostAns.totalPoints !== finalGuestAns.totalPoints) {
      match.status = "completed";
      match.winnerId =
        finalHostAns.totalPoints > finalGuestAns.totalPoints ? match.hostId : match.guestId;
      await recordCompletedDuelToTrainingSessions(db, match);
      return persistMatchUpdate(db, match, storage);
    }
    // Still tied even in tiebreaker! Generate another sudden-death tiebreaker problem
    const nextTbRound = match.currentRound + 1;
    const tbProblem = generateSingleDuelProblem(match.settings, match.seed, nextTbRound, 1, true);
    match.questions.push(tbProblem);
    match.currentRound = nextTbRound;
    match.currentProblem = 1;
    match.roundStartedAt = nextStartIso;
    return persistMatchUpdate(db, match, storage);
  }

  // Case B: More problems left in current round
  if (p < match.settings.problemsPerRound) {
    match.currentProblem = p + 1;
    match.roundStartedAt = nextStartIso;
    return persistMatchUpdate(db, match, storage);
  }

  // Case C: More standard rounds left
  if (r < match.settings.roundsCount) {
    match.currentRound = r + 1;
    match.currentProblem = 1;
    match.roundStartedAt = nextStartIso;
    return persistMatchUpdate(db, match, storage);
  }

  // Case D: Final standard problem completed -> Evaluate winner or trigger Tiebreaker!
  const hostMetric =
    match.settings.winCondition === "rounds" ? match.hostRoundsWon : match.hostScore;
  const guestMetric =
    match.settings.winCondition === "rounds" ? match.guestRoundsWon : match.guestScore;

  if (hostMetric === guestMetric) {
    // TIE! Trigger Sudden-Death Tiebreaker Round
    const tbRound = match.settings.roundsCount + 1;
    const tbProblem = generateSingleDuelProblem(match.settings, match.seed, tbRound, 1, true);
    match.questions.push(tbProblem);
    match.isTiebreaker = true;
    match.status = "tiebreaker";
    match.currentRound = tbRound;
    match.currentProblem = 1;
    match.roundStartedAt = nextStartIso;
    return persistMatchUpdate(db, match, storage);
  }

  match.status = "completed";
  match.winnerId = hostMetric > guestMetric ? match.hostId : match.guestId;
  await recordCompletedDuelToTrainingSessions(db, match);
  return persistMatchUpdate(db, match, storage);
}

export function gradeSubmittedAnswer(
  match: DuelMatchInternal,
  userId: string,
  roundNumber: number,
  problemIndex: number,
  submittedAnswer: number | null,
  clientResponseTimeMs?: number
): DuelAnswerRecord | null {
  const prob = match.questions.find(
    (q) => q.roundNumber === roundNumber && q.problemIndex === problemIndex
  );
  if (!prob) return null;

  // Compute server-verified response time bounded reasonably against clock skew
  const startMs = match.roundStartedAt ? new Date(match.roundStartedAt).getTime() : Date.now();
  const flashMs = getProblemFlashDurationMs(prob, match.settings.prepSeconds);
  const answerWindowOpenMs = startMs + flashMs;
  const serverElapsedMs = Math.max(150, Date.now() - answerWindowOpenMs);
  const maxAllowedMs = match.settings.answerTimeoutSeconds * 1000;

  const responseTimeMs =
    typeof clientResponseTimeMs === "number" &&
    Number.isFinite(clientResponseTimeMs) &&
    clientResponseTimeMs >= 100 &&
    Math.abs(clientResponseTimeMs - serverElapsedMs) <= 4500
      ? Math.min(maxAllowedMs, Math.round(clientResponseTimeMs))
      : Math.min(maxAllowedMs, Math.round(serverElapsedMs));

  const isCorrect =
    submittedAnswer !== null &&
    Number.isFinite(submittedAnswer) &&
    Number(submittedAnswer) === Number(prob.correctAnswer);

  const scored = calculateDuelScore({
    isCorrect,
    responseTimeMs,
    answerTimeoutSeconds: match.settings.answerTimeoutSeconds,
    difficulty: match.settings.difficulty,
  });

  return {
    userId,
    roundNumber,
    problemIndex,
    submittedAnswer:
      submittedAnswer !== null && Number.isFinite(submittedAnswer)
        ? Number(submittedAnswer)
        : null,
    isCorrect,
    responseTimeMs,
    basePoints: scored.basePoints,
    speedBonus: scored.speedBonus,
    totalPoints: scored.totalPoints,
    createdAt: new Date().toISOString(),
  };
}

async function recordCompletedDuelToTrainingSessions(
  db: SupabaseClient,
  match: DuelMatchInternal
): Promise<void> {
  try {
    const players = [match.hostId, match.guestId].filter(Boolean) as string[];
    const rows = players.map((uid) => {
      const pAns = match.answers.filter((a) => a.userId === uid);
      const total = pAns.length;
      const correct = pAns.filter((a) => a.isCorrect).length;
      const wrong = total - correct;
      const accuracy = total > 0 ? Math.round((correct / total) * 100) : 0;
      const totalDurationSec = Math.max(
        1,
        Math.round(pAns.reduce((s, a) => s + a.responseTimeMs, 0) / 1000)
      );
      return {
        user_id: uid,
        session_type: "flash_anzan",
        score: uid === match.hostId ? match.hostScore : match.guestScore,
        correct_answers: correct,
        wrong_answers: wrong,
        accuracy,
        duration_seconds: totalDurationSec,
        level_name: `SUPER MIND DUEL (${match.settings.difficulty})`,
      };
    });
    if (rows.length > 0) {
      await db.from("training_sessions").insert(rows);
    }
  } catch {
    // Non-blocking if RLS or schema differs
  }
}
