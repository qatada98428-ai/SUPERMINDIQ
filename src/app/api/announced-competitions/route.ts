import { NextRequest, NextResponse } from "next/server";
import { SupabaseClient } from "@supabase/supabase-js";
import {
  ADMIN_EMAIL,
  AnnouncedCompetition,
  extractBearer,
  getSupabaseServerClients,
  isMissingTableError,
  readAnnouncedCompetitions,
  resolveAuditActorUuid,
  resolveServerCaller,
} from "@/lib/supabase/cloud-store-helper";

export const dynamic = "force-dynamic";

const ACTION_UPSERT = "announced_comp_upsert";
const ACTION_DELETE = "announced_comp_delete";

async function upsertCompetition(
  db: SupabaseClient,
  item: AnnouncedCompetition,
  actorId: string | null,
  actorEmail: string | null
): Promise<{ ok: boolean; storage: string; error?: string }> {
  const { error } = await db.from("announced_competitions").upsert([
    {
      id: item.id,
      title: item.title,
      description: item.description || null,
      category: item.category,
      mode: item.mode,
      location: item.location || null,
      target_grades: item.targetGrades || null,
      event_date: item.eventDate || null,
      registration_deadline: item.registrationDeadline || null,
      prizes: item.prizes || null,
      rules: item.rules || null,
      registration_open: item.registrationOpen,
      is_active: item.isActive,
      created_at: item.createdAt,
      updated_at: new Date().toISOString(),
    },
  ]);

  if (!error) return { ok: true, storage: "announced_competitions" };
  if (!isMissingTableError(error)) {
    return { ok: false, storage: "announced_competitions", error: error.message };
  }

  const adminUuid = await resolveAuditActorUuid(db, actorId);
  if (!adminUuid) {
    return { ok: false, storage: "audit_store", error: "Missing admin profile UUID" };
  }

  const clean = { ...item };
  delete clean.registrationsCount;

  const { error: logErr } = await db.from("admin_audit_logs").insert([
    {
      admin_id: adminUuid,
      admin_email: actorEmail || ADMIN_EMAIL,
      action: ACTION_UPSERT,
      target_type: "settings",
      target_id: item.id,
      details: clean,
    },
  ]);

  if (logErr) return { ok: false, storage: "audit_store", error: logErr.message };
  return { ok: true, storage: "audit_store" };
}

export async function GET(request: NextRequest) {
  const token = extractBearer(request);
  const clients = getSupabaseServerClients(token);
  if (!clients) {
    return NextResponse.json(
      { competitions: [], source: "local" },
      { status: 200, headers: { "Cache-Control": "no-store, max-age=0" } }
    );
  }

  try {
    const caller = await resolveServerCaller(request, clients);
    const includeInactive =
      request.nextUrl.searchParams.get("includeInactive") === "1" &&
      caller.role === "admin";

    const res = await readAnnouncedCompetitions(clients.db);
    if (res.error) {
      return NextResponse.json(
        { competitions: [], source: "cloud_error", error: res.error },
        { status: 200 }
      );
    }

    const items = includeInactive
      ? res.items
      : res.items.filter((c) => c.isActive !== false);

    return NextResponse.json(
      { competitions: items, source: "cloud", storage: res.storage },
      { status: 200, headers: { "Cache-Control": "no-store, max-age=0" } }
    );
  } catch (err) {
    console.warn("GET /api/announced-competitions error:", err);
    return NextResponse.json({ competitions: [], source: "error" }, { status: 200 });
  }
}

export async function POST(request: NextRequest) {
  const token = extractBearer(request);
  const clients = getSupabaseServerClients(token);
  if (!clients) {
    return NextResponse.json({ ok: true, source: "local" }, { status: 200 });
  }

  try {
    const caller = await resolveServerCaller(request, clients);
    if (caller.role !== "admin") {
      return NextResponse.json(
        { error: "هذه الصلاحية خاصة بإدارة المنصة فقط" },
        { status: 403 }
      );
    }

    const body = (await request.json()) as { competition?: Partial<AnnouncedCompetition> };
    const inc = body?.competition;
    if (!inc?.title?.trim()) {
      return NextResponse.json(
        { error: "يرجى إدخال عنوان المسابقة" },
        { status: 400 }
      );
    }

    const now = new Date().toISOString();
    const item: AnnouncedCompetition = {
      id: inc.id?.trim() || `comp_${Date.now()}`,
      title: inc.title.trim(),
      description: inc.description?.trim() || "",
      category: inc.category?.trim() || "حساب ذهني وسوروبان",
      mode: inc.mode?.trim() || "أونلاين / حضوري",
      location: inc.location?.trim() || "",
      targetGrades: inc.targetGrades?.trim() || "جميع المراحل",
      eventDate: inc.eventDate?.trim() || "",
      registrationDeadline: inc.registrationDeadline?.trim() || "",
      prizes: inc.prizes?.trim() || "",
      rules: inc.rules?.trim() || "",
      registrationOpen: inc.registrationOpen !== false,
      isActive: inc.isActive !== false,
      createdAt: inc.createdAt || now,
      updatedAt: now,
    };

    const res = await upsertCompetition(clients.db, item, caller.userId, caller.email);
    if (!res.ok) {
      return NextResponse.json(
        { error: res.error || "تعذر حفظ إعلان المسابقة" },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { ok: true, competition: item, source: "cloud", storage: res.storage },
      { status: 200 }
    );
  } catch (err) {
    console.warn("POST /api/announced-competitions error:", err);
    return NextResponse.json({ error: "خطأ داخلي" }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  const token = extractBearer(request);
  const clients = getSupabaseServerClients(token);
  if (!clients) {
    return NextResponse.json({ ok: true, source: "local" }, { status: 200 });
  }

  try {
    const caller = await resolveServerCaller(request, clients);
    if (caller.role !== "admin") {
      return NextResponse.json(
        { error: "هذه الصلاحية خاصة بإدارة المنصة فقط" },
        { status: 403 }
      );
    }

    const body = (await request.json()) as {
      id?: string;
      patch?: Partial<AnnouncedCompetition>;
    };
    const id = body.id?.trim();
    if (!id) {
      return NextResponse.json({ error: "معرّف المسابقة مطلوب" }, { status: 400 });
    }

    const readRes = await readAnnouncedCompetitions(clients.db);
    const existing = readRes.items.find((c) => c.id === id);
    if (!existing) {
      return NextResponse.json({ error: "المسابقة غير موجودة" }, { status: 404 });
    }

    const p = body.patch || {};
    const merged: AnnouncedCompetition = {
      ...existing,
      ...(p.title !== undefined ? { title: String(p.title).trim() } : {}),
      ...(p.description !== undefined ? { description: p.description } : {}),
      ...(p.category !== undefined ? { category: p.category } : {}),
      ...(p.mode !== undefined ? { mode: p.mode } : {}),
      ...(p.location !== undefined ? { location: p.location } : {}),
      ...(p.targetGrades !== undefined ? { targetGrades: p.targetGrades } : {}),
      ...(p.eventDate !== undefined ? { eventDate: p.eventDate } : {}),
      ...(p.registrationDeadline !== undefined ? { registrationDeadline: p.registrationDeadline } : {}),
      ...(p.prizes !== undefined ? { prizes: p.prizes } : {}),
      ...(p.rules !== undefined ? { rules: p.rules } : {}),
      ...(p.registrationOpen !== undefined ? { registrationOpen: Boolean(p.registrationOpen) } : {}),
      ...(p.isActive !== undefined ? { isActive: Boolean(p.isActive) } : {}),
      id: existing.id,
      createdAt: existing.createdAt,
      updatedAt: new Date().toISOString(),
    };

    const res = await upsertCompetition(clients.db, merged, caller.userId, caller.email);
    if (!res.ok) {
      return NextResponse.json({ error: res.error || "تعذر التحديث" }, { status: 500 });
    }

    return NextResponse.json({ ok: true, competition: merged }, { status: 200 });
  } catch (err) {
    console.warn("PATCH /api/announced-competitions error:", err);
    return NextResponse.json({ error: "خطأ داخلي" }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  const token = extractBearer(request);
  const clients = getSupabaseServerClients(token);
  if (!clients) {
    return NextResponse.json({ ok: true, source: "local" }, { status: 200 });
  }

  try {
    const caller = await resolveServerCaller(request, clients);
    if (caller.role !== "admin") {
      return NextResponse.json({ error: "غير مصرح" }, { status: 403 });
    }

    const id = request.nextUrl.searchParams.get("id")?.trim();
    if (!id) {
      return NextResponse.json({ error: "معرّف المسابقة مطلوب" }, { status: 400 });
    }

    const { error } = await clients.db
      .from("announced_competitions")
      .delete()
      .eq("id", id);

    if (!error) {
      return NextResponse.json({ ok: true, deletedId: id }, { status: 200 });
    }
    if (!isMissingTableError(error)) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    const adminUuid = await resolveAuditActorUuid(clients.db, caller.userId);
    if (!adminUuid) {
      return NextResponse.json({ error: "Missing admin UUID" }, { status: 500 });
    }

    const { error: logErr } = await clients.db.from("admin_audit_logs").insert([
      {
        admin_id: adminUuid,
        admin_email: caller.email || ADMIN_EMAIL,
        action: ACTION_DELETE,
        target_type: "settings",
        target_id: id,
        details: { id, deleted: true },
      },
    ]);
    if (logErr) return NextResponse.json({ error: logErr.message }, { status: 500 });
    return NextResponse.json({ ok: true, deletedId: id }, { status: 200 });
  } catch (err) {
    console.warn("DELETE /api/announced-competitions error:", err);
    return NextResponse.json({ error: "خطأ داخلي" }, { status: 500 });
  }
}
