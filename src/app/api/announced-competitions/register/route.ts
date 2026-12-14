import { NextRequest, NextResponse } from "next/server";
import { SupabaseClient } from "@supabase/supabase-js";
import { enforceRateLimit } from "@/lib/rate-limit";
import {
  ADMIN_EMAIL,
  CompetitionRegistration,
  DEFAULT_COMPETITION_TRACKS,
  extractBearer,
  getSupabaseServerClients,
  isMissingTableError,
  readAnnouncedCompetitions,
  resolveAuditActorUuid,
  resolveServerCaller,
} from "@/lib/supabase/cloud-store-helper";

export const dynamic = "force-dynamic";

const REG_ACTION_UPSERT = "comp_reg_upsert";
const REG_ACTION_DELETE = "comp_reg_delete";

function normPhoneTail(raw?: string | null): string {
  return String(raw || "")
    .replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)))
    .replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)))
    .replace(/[^0-9]/g, "")
    .slice(-9);
}

function mapRegRow(row: Record<string, unknown>): CompetitionRegistration {
  return {
    id: String(row.id),
    competitionId: String(row.competition_id || ""),
    userId: row.user_id ? String(row.user_id) : null,
    fullName: String(row.full_name || ""),
    phone: String(row.phone || ""),
    age: typeof row.age === "number" ? row.age : row.age ? Number(row.age) : null,
    gradeLevel: row.grade_level ? String(row.grade_level) : undefined,
    studentLevel: row.student_level ? String(row.student_level) : undefined,
    governorate: row.governorate ? String(row.governorate) : undefined,
    country: String(row.country || "العراق"),
    schoolOrCenter: row.school_or_center ? String(row.school_or_center) : undefined,
    trainerName: row.trainer_name ? String(row.trainer_name) : undefined,
    notes: row.notes ? String(row.notes) : undefined,
    status: (row.status as CompetitionRegistration["status"]) || "pending",
    registrationCode: String(row.registration_code || ""),
    createdAt: String(row.created_at || new Date().toISOString()),
  };
}

async function readAllRegistrations(db: SupabaseClient): Promise<{
  items: CompetitionRegistration[];
  storage: "competition_registrations" | "audit_store";
  error?: string;
}> {
  const { data: rows, error } = await db
    .from("competition_registrations")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(2000);

  if (!error && rows) {
    return {
      items: rows.map((r) => mapRegRow(r as Record<string, unknown>)),
      storage: "competition_registrations",
    };
  }

  if (!isMissingTableError(error)) {
    return {
      items: [],
      storage: "competition_registrations",
      error: error?.message,
    };
  }

  const { data: logs, error: logErr } = await db
    .from("admin_audit_logs")
    .select("action, target_id, details, created_at")
    .eq("target_type", "settings")
    .in("action", [REG_ACTION_UPSERT, REG_ACTION_DELETE])
    .order("created_at", { ascending: true })
    .limit(5000);

  if (logErr) {
    return { items: [], storage: "audit_store", error: logErr.message };
  }

  const regMap = new Map<string, CompetitionRegistration>();
  for (const row of logs || []) {
    const id = String(row.target_id || "");
    if (!id) continue;
    if (row.action === REG_ACTION_DELETE) {
      regMap.delete(id);
    } else if (row.action === REG_ACTION_UPSERT && row.details && typeof row.details === "object") {
      regMap.set(id, { ...(row.details as CompetitionRegistration), id });
    }
  }

  const items = Array.from(regMap.values()).sort((a, b) =>
    String(b.createdAt).localeCompare(String(a.createdAt))
  );
  return { items, storage: "audit_store" };
}

async function saveRegistration(
  db: SupabaseClient,
  reg: CompetitionRegistration,
  actorId: string | null,
  actorEmail: string | null,
  isCreate = false
): Promise<{ ok: boolean; error?: string }> {
  const baseRow = {
    id: reg.id,
    competition_id: reg.competitionId,
    user_id: reg.userId || null,
    full_name: reg.fullName,
    phone: reg.phone,
    age: reg.age ?? null,
    grade_level: reg.gradeLevel || null,
    governorate: reg.governorate || null,
    country: reg.country || "العراق",
    school_or_center: reg.schoolOrCenter || null,
    trainer_name: reg.trainerName || null,
    notes: reg.notes || null,
    status: reg.status,
    registration_code: reg.registrationCode,
    created_at: reg.createdAt,
  };

  let error: { code?: string; message?: string } | null = null;
  if (isCreate) {
    const ins = await db.from("competition_registrations").insert([
      {
        ...baseRow,
        student_level: reg.studentLevel || null,
      },
    ]);
    error = ins.error;
    if (error && String(error.message || "").toLowerCase().includes("student_level")) {
      const retry = await db.from("competition_registrations").insert([baseRow]);
      error = retry.error;
    }
  } else {
    const upd = await db
      .from("competition_registrations")
      .update({ status: reg.status })
      .eq("id", reg.id);
    error = upd.error;
  }

  if (!error) return { ok: true };
  if (!isMissingTableError(error)) {
    return { ok: false, error: error.message };
  }

  const adminUuid = await resolveAuditActorUuid(db, actorId);
  if (!adminUuid) {
    return { ok: false, error: "لا يتوفر حساب مرجعي لحفظ التسجيل" };
  }

  const { error: logErr } = await db.from("admin_audit_logs").insert([
    {
      admin_id: adminUuid,
      admin_email: actorEmail || ADMIN_EMAIL,
      action: REG_ACTION_UPSERT,
      target_type: "settings",
      target_id: reg.id,
      details: reg,
    },
  ]);

  if (logErr) return { ok: false, error: logErr.message };
  return { ok: true };
}

// GET /api/announced-competitions/register — Admin only: list all registrations
export async function GET(request: NextRequest) {
  const token = extractBearer(request);
  const clients = getSupabaseServerClients(token);
  if (!clients) {
    return NextResponse.json({ registrations: [], source: "local" }, { status: 200 });
  }

  try {
    const caller = await resolveServerCaller(request, clients);
    if (caller.role !== "admin") {
      return NextResponse.json(
        { error: "صلاحية عرض المسجلين خاصة بالإدارة فقط" },
        { status: 403 }
      );
    }

    const [regRes, compRes] = await Promise.all([
      readAllRegistrations(clients.db),
      readAnnouncedCompetitions(clients.db),
    ]);

    if (regRes.error) {
      return NextResponse.json(
        { registrations: [], source: "cloud_error", error: regRes.error },
        { status: 200 }
      );
    }

    const titleByComp = new Map<string, string>();
    for (const track of Object.values(DEFAULT_COMPETITION_TRACKS)) {
      titleByComp.set(track.id, track.title);
    }
    for (const c of compRes.items) titleByComp.set(c.id, c.title);

    const competitionId = request.nextUrl.searchParams.get("competitionId")?.trim();
    const list = regRes.items
      .filter((r) => !competitionId || competitionId === "all" || r.competitionId === competitionId)
      .map((r) => ({
        ...r,
        competitionTitle: r.competitionTitle || titleByComp.get(r.competitionId) || r.competitionId,
      }));

    return NextResponse.json(
      { registrations: list, source: "cloud", storage: regRes.storage },
      { status: 200, headers: { "Cache-Control": "no-store, max-age=0" } }
    );
  } catch (err) {
    console.warn("GET /api/announced-competitions/register error:", err);
    return NextResponse.json({ registrations: [], source: "error" }, { status: 200 });
  }
}

// POST /api/announced-competitions/register — Public registration submission
export async function POST(request: NextRequest) {
  const limited = enforceRateLimit(request, {
    namespace: "comp_register_post",
    limit: 10,
    windowMs: 300_000,
  });
  if (limited) return limited;

  const token = extractBearer(request);
  const clients = getSupabaseServerClients(token);
  if (!clients) {
    return NextResponse.json({ ok: true, source: "local" }, { status: 200 });
  }

  try {
    const caller = await resolveServerCaller(request, clients);
    const body = (await request.json()) as Partial<CompetitionRegistration>;

    const competitionId = String(body.competitionId || "").trim();
    const fullName = String(body.fullName || "").trim();
    const rawPhone = String(body.phone || "").trim();
    const cleanPhone = rawPhone
      .replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)))
      .replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)));
    const phoneDigits = cleanPhone.replace(/[^0-9]/g, "");

    if (!competitionId || fullName.length < 3 || phoneDigits.length < 8) {
      return NextResponse.json(
        { error: "يرجى إدخال الاسم الكامل ورقم هاتف صحيح والموافقة على بيانات المسابقة." },
        { status: 400 }
      );
    }

    const [compRes, regRes] = await Promise.all([
      readAnnouncedCompetitions(clients.db),
      readAllRegistrations(clients.db),
    ]);

    const defaultTrack = DEFAULT_COMPETITION_TRACKS[competitionId];
    const announcedComp = compRes.items.find((c) => c.id === competitionId);

    if (!defaultTrack && (!announcedComp || !announcedComp.isActive)) {
      return NextResponse.json(
        { error: "هذه المسابقة غير متاحة حالياً." },
        { status: 404 }
      );
    }
    if (announcedComp && !announcedComp.registrationOpen) {
      return NextResponse.json(
        { error: "تم إغلاق باب التسجيل لهذه المسابقة." },
        { status: 400 }
      );
    }

    const resolvedCompTitle = announcedComp?.title || defaultTrack?.title || competitionId;

    // If dedicated SQL table is active and caller has write privileges, optionally ensure default track row
    if (
      defaultTrack &&
      compRes.storage === "announced_competitions" &&
      !announcedComp &&
      (clients.hasServiceKey || caller.role === "admin")
    ) {
      await clients.db.from("announced_competitions").upsert([
        {
          id: defaultTrack.id,
          title: defaultTrack.title,
          category: "التسجيل العام",
          mode: "حضوري / أونلاين",
          registration_open: true,
          is_active: true,
        },
      ]);
    }

    const tail = normPhoneTail(cleanPhone);
    const duplicate = regRes.items.find(
      (r) => r.competitionId === competitionId && normPhoneTail(r.phone) === tail
    );
    if (duplicate) {
      return NextResponse.json(
        {
          ok: true,
          duplicate: true,
          registration: {
            id: duplicate.id,
            competitionId: duplicate.competitionId,
            competitionTitle: duplicate.competitionTitle,
            status: duplicate.status,
            registrationCode: duplicate.registrationCode,
            createdAt: duplicate.createdAt,
          },
          message: "هذا الرقم مسجل مسبقاً في نفس المسابقة!",
        },
        { status: 200 }
      );
    }

    const codeNum = Math.floor(1000 + Math.random() * 9000);
    const reg: CompetitionRegistration = {
      id: crypto.randomUUID(),
      competitionId,
      competitionTitle: resolvedCompTitle,
      userId: caller.userId,
      fullName,
      phone: cleanPhone,
      age: body.age ? Number(body.age) : null,
      gradeLevel: body.gradeLevel?.trim() || "",
      studentLevel: body.studentLevel?.trim() || "",
      governorate: body.governorate?.trim() || "الأنبار",
      country: body.country?.trim() || "العراق",
      schoolOrCenter: body.schoolOrCenter?.trim() || "",
      trainerName: body.trainerName?.trim() || "",
      notes: body.notes?.trim() || "",
      status: "pending",
      registrationCode: `SM-C-${codeNum}`,
      createdAt: new Date().toISOString(),
    };

    const saved = await saveRegistration(clients.db, reg, caller.userId, caller.email, true);
    if (!saved.ok) {
      if (saved.error) console.warn("POST /api/announced-competitions/register error:", saved.error);
      return NextResponse.json(
        { error: "تعذر إتمام التسجيل حالياً، حاول مرة أخرى." },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { ok: true, registration: reg, source: "cloud" },
      { status: 200 }
    );
  } catch (err) {
    console.warn("POST /api/announced-competitions/register error:", err);
    return NextResponse.json({ error: "خطأ أثناء تسجيل المشاركة" }, { status: 500 });
  }
}

// PATCH /api/announced-competitions/register — Admin updates registration status
export async function PATCH(request: NextRequest) {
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

    const body = (await request.json()) as {
      id?: string;
      status?: CompetitionRegistration["status"];
    };
    const id = body.id?.trim();
    if (!id || !body.status || !["pending", "approved", "rejected"].includes(body.status)) {
      return NextResponse.json({ error: "بيانات التحديث غير صحيحة" }, { status: 400 });
    }

    const regRes = await readAllRegistrations(clients.db);
    const existing = regRes.items.find((r) => r.id === id);
    if (!existing) {
      return NextResponse.json({ error: "السجل غير موجود" }, { status: 404 });
    }

    const updated: CompetitionRegistration = { ...existing, status: body.status };
    const saved = await saveRegistration(clients.db, updated, caller.userId, caller.email);
    if (!saved.ok) {
      return NextResponse.json({ error: saved.error || "تعذر التحديث" }, { status: 500 });
    }

    return NextResponse.json({ ok: true, registration: updated }, { status: 200 });
  } catch (err) {
    console.warn("PATCH /api/announced-competitions/register error:", err);
    return NextResponse.json({ error: "خطأ داخلي" }, { status: 500 });
  }
}

// DELETE /api/announced-competitions/register?id=... — Admin removes registration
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
      return NextResponse.json({ error: "معرّف التسجيل مطلوب" }, { status: 400 });
    }

    const { error } = await clients.db
      .from("competition_registrations")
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
        action: REG_ACTION_DELETE,
        target_type: "settings",
        target_id: id,
        details: { id, deleted: true },
      },
    ]);
    if (logErr) return NextResponse.json({ error: logErr.message }, { status: 500 });
    return NextResponse.json({ ok: true, deletedId: id }, { status: 200 });
  } catch (err) {
    console.warn("DELETE /api/announced-competitions/register error:", err);
    return NextResponse.json({ error: "خطأ داخلي" }, { status: 500 });
  }
}
