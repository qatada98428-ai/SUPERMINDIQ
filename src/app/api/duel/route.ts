import { NextRequest, NextResponse } from "next/server";
import {
  extractBearer,
  getSupabaseServerClients,
  resolveServerCaller,
} from "@/lib/supabase/cloud-store-helper";
import {
  createDuelMatch,
  listLobbyMatches,
  loadMatchByIdOrCode,
  serializeMatchForClient,
} from "@/lib/duel-server-store";
import type { DuelSettings } from "@/lib/duel-engine";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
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

  const { searchParams } = new URL(request.url);
  const matchId = searchParams.get("matchId");
  const roomCode = searchParams.get("roomCode");

  if (matchId || roomCode) {
    const { match, storage } = await loadMatchByIdOrCode(clients.db, {
      matchId,
      roomCode,
    });
    if (!match) {
      return NextResponse.json(
        { error: "لم يتم العثور على المبارزة المطلوبة" },
        { status: 404 }
      );
    }
    return NextResponse.json(
      { match: serializeMatchForClient(match), storage },
      { status: 200, headers: { "Cache-Control": "no-store, max-age=0" } }
    );
  }

  const lobby = await listLobbyMatches(clients.db, caller.userId);
  return NextResponse.json(
    { ...lobby, serverNow: new Date().toISOString() },
    { status: 200, headers: { "Cache-Control": "no-store, max-age=0" } }
  );
}

export async function POST(request: NextRequest) {
  const token = extractBearer(request);
  if (!token) {
    return NextResponse.json({ error: "يجب تسجيل الدخول لإنشاء مبارزة" }, { status: 401 });
  }

  const clients = getSupabaseServerClients(token);
  if (!clients) {
    return NextResponse.json({ error: "Supabase not configured" }, { status: 503 });
  }

  const caller = await resolveServerCaller(request, clients);
  if (!caller.userId) {
    return NextResponse.json({ error: "يجب تسجيل الدخول لإنشاء مبارزة" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as {
      settings?: Partial<DuelSettings>;
      hostName?: string;
      hostAvatar?: string | null;
      hostLevel?: string | null;
    };

    const { match, storage } = await createDuelMatch(clients.db, {
      hostId: caller.userId,
      hostName: caller.name || body.hostName || "بطل العقل الخارق",
      hostAvatar: body.hostAvatar || null,
      hostLevel: body.hostLevel || "المستوى التأسيسي",
      settings: body.settings,
    });

    return NextResponse.json(
      { match: serializeMatchForClient(match), storage },
      { status: 201, headers: { "Cache-Control": "no-store, max-age=0" } }
    );
  } catch (err) {
    console.error("POST /api/duel error:", err);
    return NextResponse.json(
      { error: "تعذر إنشاء المبارزة، يرجى المحاولة مرة أخرى" },
      { status: 500 }
    );
  }
}
