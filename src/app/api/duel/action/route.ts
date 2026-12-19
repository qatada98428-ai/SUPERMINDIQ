import { NextRequest, NextResponse } from "next/server";
import {
  extractBearer,
  getSupabaseServerClients,
  resolveServerCaller,
} from "@/lib/supabase/cloud-store-helper";
import {
  gradeSubmittedAnswer,
  insertAnswerRecord,
  loadMatchByIdOrCode,
  persistMatchUpdate,
  resolveProblemAndAdvance,
  serializeMatchForClient,
} from "@/lib/duel-server-store";

export const dynamic = "force-dynamic";

type DuelActionType =
  | "join"
  | "ready"
  | "answer"
  | "timeout_advance"
  | "heartbeat"
  | "leave";

export async function POST(request: NextRequest) {
  const token = extractBearer(request);
  if (!token) {
    return NextResponse.json({ error: "يجب تسجيل الدخول أولاً" }, { status: 401 });
  }

  const clients = getSupabaseServerClients(token);
  if (!clients) {
    return NextResponse.json({ error: "Supabase not configured" }, { status: 503 });
  }

  const caller = await resolveServerCaller(request, clients);
  if (!caller.userId) {
    return NextResponse.json({ error: "يجب تسجيل الدخول أولاً" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as {
      action: DuelActionType;
      matchId?: string;
      roomCode?: string;
      playerName?: string;
      playerAvatar?: string | null;
      playerLevel?: string | null;
      playerCharacterId?: string | null;
      ready?: boolean;
      roundNumber?: number;
      problemIndex?: number;
      answer?: number | string | null;
      responseTimeMs?: number;
    };

    const { match, storage } = await loadMatchByIdOrCode(clients.db, {
      matchId: body.matchId,
      roomCode: body.roomCode,
    });

    if (!match) {
      return NextResponse.json(
        { error: "المبارزة غير موجودة أو انتهت صلاحيتها" },
        { status: 404 }
      );
    }

    const uid = caller.userId;
    const nowIso = new Date().toISOString();

    // 1. JOIN MATCH
    if (body.action === "join") {
      if (match.status === "cancelled" || match.status === "completed") {
        return NextResponse.json(
          { error: "هذه المبارزة قد انتهت بالفعل" },
          { status: 409 }
        );
      }

      if (match.hostId === uid || match.guestId === uid) {
        if (match.hostId === uid) match.hostLastSeen = nowIso;
        if (match.guestId === uid) match.guestLastSeen = nowIso;
        await persistMatchUpdate(clients.db, match, storage);
        return NextResponse.json({ match: serializeMatchForClient(match) });
      }

      if (match.guestId && match.guestId !== uid) {
        return NextResponse.json(
          { error: "الغرفة مكتملة بلاعبين بالفعل" },
          { status: 409 }
        );
      }

      match.guestId = uid;
      match.guestName = caller.name || body.playerName || "بطل التحدي";
      match.guestAvatar = body.playerAvatar || null;
      match.guestLevel = body.playerLevel || "المستوى التأسيسي";
      if (body.playerCharacterId) {
        match.settings.guestCharacterId = body.playerCharacterId;
      }
      match.guestReady = false;
      match.guestLastSeen = nowIso;
      match.status = "ready";

      await persistMatchUpdate(clients.db, match, storage);
      return NextResponse.json({ match: serializeMatchForClient(match) });
    }

    // All remaining actions require caller to be a participant
    const isHost = match.hostId === uid;
    const isGuest = match.guestId === uid;
    if (!isHost && !isGuest) {
      return NextResponse.json(
        { error: "لست مشاركاً في هذه المبارزة" },
        { status: 403 }
      );
    }

    if (isHost) match.hostLastSeen = nowIso;
    if (isGuest) match.guestLastSeen = nowIso;

    // 2. READY TOGGLE (Strictly prevents match start until BOTH players are ready!)
    if (body.action === "ready") {
      if (match.status !== "waiting" && match.status !== "ready") {
        return NextResponse.json({ match: serializeMatchForClient(match) });
      }

      const nextReady = typeof body.ready === "boolean" ? body.ready : true;
      if (isHost) match.hostReady = nextReady;
      if (isGuest) match.guestReady = nextReady;

      if (match.guestId && match.hostReady && match.guestReady) {
        match.status = "in_progress";
        match.currentRound = 1;
        match.currentProblem = 1;
        // Start countdown 1.2s from now so both players sync cleanly
        match.roundStartedAt = new Date(Date.now() + 1200).toISOString();
      }

      await persistMatchUpdate(clients.db, match, storage);
      return NextResponse.json({ match: serializeMatchForClient(match) });
    }

    // 3. SUBMIT ANSWER (Server-side grading + strict anti-duplicate check)
    if (body.action === "answer") {
      if (match.status !== "in_progress" && match.status !== "tiebreaker") {
        return NextResponse.json(
          { error: "المبارزة ليست قيد اللعب حالياً", match: serializeMatchForClient(match) },
          { status: 409 }
        );
      }

      const r = Number(body.roundNumber ?? match.currentRound);
      const p = Number(body.problemIndex ?? match.currentProblem);

      if (r !== match.currentRound || p !== match.currentProblem) {
        return NextResponse.json(
          { error: "تم الانتقال بالفعل إلى المسألة التالية", match: serializeMatchForClient(match) },
          { status: 409 }
        );
      }

      const parsedAnswer =
        body.answer === null || body.answer === undefined || String(body.answer).trim() === ""
          ? null
          : Number(body.answer);

      const graded = gradeSubmittedAnswer(
        match,
        uid,
        r,
        p,
        parsedAnswer !== null && Number.isFinite(parsedAnswer) ? parsedAnswer : null,
        body.responseTimeMs
      );

      if (!graded) {
        return NextResponse.json({ error: "المسألة غير صالحة" }, { status: 400 });
      }

      const { inserted, existing } = await insertAnswerRecord(clients.db, match, graded, storage);
      if (!inserted) {
        return NextResponse.json(
          {
            duplicate: true,
            graded: existing || graded,
            match: serializeMatchForClient(match),
          },
          { status: 200 }
        );
      }

      const updated = await resolveProblemAndAdvance(clients.db, match, storage, false);
      return NextResponse.json(
        {
          duplicate: false,
          graded,
          match: serializeMatchForClient(updated),
        },
        { status: 200 }
      );
    }

    // 4. TIMEOUT ADVANCE (Handles opponent disconnect / timeout cleanly)
    if (body.action === "timeout_advance") {
      const updated = await resolveProblemAndAdvance(clients.db, match, storage, true);
      return NextResponse.json({ match: serializeMatchForClient(updated) });
    }

    // 5. HEARTBEAT
    if (body.action === "heartbeat") {
      await persistMatchUpdate(clients.db, match, storage);
      return NextResponse.json({ match: serializeMatchForClient(match) });
    }

    // 6. LEAVE / CANCEL / FORFEIT
    if (body.action === "leave") {
      if (match.status === "waiting" || match.status === "ready") {
        if (isHost) {
          match.status = "cancelled";
        } else if (isGuest) {
          match.guestId = null;
          match.guestName = null;
          match.guestAvatar = null;
          match.guestLevel = null;
          match.guestReady = false;
          match.hostReady = false;
          match.status = "waiting";
        }
      } else if (match.status === "in_progress" || match.status === "tiebreaker") {
        // Leaving mid-match awards victory to the remaining player
        match.status = "completed";
        match.winnerId = isHost ? match.guestId : match.hostId;
      }

      await persistMatchUpdate(clients.db, match, storage);
      return NextResponse.json({ match: serializeMatchForClient(match) });
    }

    return NextResponse.json({ error: "إجراء غير معروف" }, { status: 400 });
  } catch (err) {
    console.error("POST /api/duel/action error:", err);
    return NextResponse.json(
      { error: "حدث خطأ في خادم المبارزة" },
      { status: 500 }
    );
  }
}
