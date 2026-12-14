import { NextRequest, NextResponse } from "next/server";
import { SupabaseClient } from "@supabase/supabase-js";
import { enforceRateLimit } from "@/lib/rate-limit";
import {
  ADMIN_EMAIL,
  PlatformReview,
  ReviewerRole,
  extractBearer,
  getSupabaseServerClients,
  isMissingTableError,
  resolveAuditActorUuid,
  resolveServerCaller,
} from "@/lib/supabase/cloud-store-helper";

export const dynamic = "force-dynamic";

const REVIEW_UPSERT = "platform_review_upsert";
const REVIEW_DELETE = "platform_review_delete";
const VALID_ROLES: ReviewerRole[] = ["طالب", "ولي أمر", "مدرب", "مؤسسة تعليمية", "زائر"];

function sanitizePublicReviewerName(name: string, role: ReviewerRole): string {
  const clean = name.trim();
  if (!clean) return role === "طالب" ? "بطل العقل الخارق" : "مشارك في المنصة";
  if (role === "طالب") {
    // Protect children's full names on public endpoints
    const parts = clean.split(/\s+/).filter(Boolean);
    if (parts.length > 1) {
      return `${parts[0]} ${parts[1].charAt(0)}.`;
    }
  }
  return clean;
}

function mapReviewRow(row: Record<string, unknown>): PlatformReview {
  const roleStr = String(row.reviewer_role || "طالب") as ReviewerRole;
  return {
    id: String(row.id),
    userId: row.user_id ? String(row.user_id) : null,
    reviewerName: String(row.reviewer_name || "زائر المنصة"),
    reviewerRole: VALID_ROLES.includes(roleStr) ? roleStr : "طالب",
    governorate: row.governorate ? String(row.governorate) : undefined,
    rating: Math.max(1, Math.min(5, Number(row.rating || 5))),
    quickTags: Array.isArray(row.quick_tags)
      ? (row.quick_tags as string[]).map(String)
      : [],
    comment: row.comment ? String(row.comment) : undefined,
    status:
      row.status === "hidden"
        ? "hidden"
        : row.status === "pending"
        ? "pending"
        : "approved",
    isFeatured: Boolean(row.is_featured),
    createdAt: String(row.created_at || new Date().toISOString()),
  };
}

async function readAllReviews(db: SupabaseClient): Promise<{
  reviews: PlatformReview[];
  storage: "platform_reviews" | "audit_store";
  error?: string;
}> {
  const { data: rows, error } = await db
    .from("platform_reviews")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(1000);

  if (!error && rows) {
    return {
      reviews: rows.map((r) => mapReviewRow(r as Record<string, unknown>)),
      storage: "platform_reviews",
    };
  }

  if (!isMissingTableError(error)) {
    return { reviews: [], storage: "platform_reviews", error: error?.message };
  }

  const { data: logs, error: logErr } = await db
    .from("admin_audit_logs")
    .select("action, target_id, details, created_at")
    .eq("target_type", "settings")
    .in("action", [REVIEW_UPSERT, REVIEW_DELETE])
    .order("created_at", { ascending: true })
    .limit(3000);

  if (logErr) {
    return { reviews: [], storage: "audit_store", error: logErr.message };
  }

  const map = new Map<string, PlatformReview>();
  for (const row of logs || []) {
    const id = String(row.target_id || "");
    if (!id) continue;
    if (row.action === REVIEW_DELETE) {
      map.delete(id);
    } else if (row.action === REVIEW_UPSERT && row.details && typeof row.details === "object") {
      map.set(id, { ...(row.details as PlatformReview), id });
    }
  }

  const reviews = Array.from(map.values()).sort((a, b) =>
    String(b.createdAt).localeCompare(String(a.createdAt))
  );
  return { reviews, storage: "audit_store" };
}

async function upsertReview(
  db: SupabaseClient,
  rev: PlatformReview,
  actorId: string | null,
  actorEmail: string | null,
  isCreate = false
): Promise<{ ok: boolean; error?: string }> {
  const row = {
    id: rev.id,
    user_id: rev.userId || null,
    reviewer_name: rev.reviewerName,
    reviewer_role: rev.reviewerRole,
    governorate: rev.governorate || null,
    rating: rev.rating,
    quick_tags: rev.quickTags,
    comment: rev.comment || null,
    status: rev.status,
    is_featured: rev.isFeatured,
    created_at: rev.createdAt,
  };

  const { error } = isCreate
    ? await db.from("platform_reviews").insert([row])
    : await db
        .from("platform_reviews")
        .update({ status: rev.status, is_featured: rev.isFeatured })
        .eq("id", rev.id);

  if (!error) return { ok: true };
  if (!isMissingTableError(error)) {
    return { ok: false, error: error.message };
  }

  const adminUuid = await resolveAuditActorUuid(db, actorId);
  if (!adminUuid) {
    return { ok: false, error: "تعذر الوصول لسجل الحفظ" };
  }

  const { error: logErr } = await db.from("admin_audit_logs").insert([
    {
      admin_id: adminUuid,
      admin_email: actorEmail || ADMIN_EMAIL,
      action: REVIEW_UPSERT,
      target_type: "settings",
      target_id: rev.id,
      details: rev,
    },
  ]);

  if (logErr) return { ok: false, error: logErr.message };
  return { ok: true };
}

export async function GET(request: NextRequest) {
  const token = extractBearer(request);
  const clients = getSupabaseServerClients(token);
  if (!clients) {
    return NextResponse.json(
      {
        reviews: [],
        stats: { avgRating: 0, totalCount: 0, breakdown: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 } },
        source: "local",
      },
      { status: 200, headers: { "Cache-Control": "no-store, max-age=0" } }
    );
  }

  try {
    const caller = await resolveServerCaller(request, clients);
    const includeHidden =
      request.nextUrl.searchParams.get("includeHidden") === "1" &&
      caller.role === "admin";

    const res = await readAllReviews(clients.db);
    if (res.error) {
      return NextResponse.json(
        {
          reviews: [],
          stats: { avgRating: 0, totalCount: 0, breakdown: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 } },
          source: "cloud_error",
          error: res.error,
        },
        { status: 200 }
      );
    }

    const approved = res.reviews.filter((r) => r.status === "approved");
    const pendingCount = res.reviews.filter((r) => r.status === "pending").length;
    const breakdown: Record<number, number> = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    let sum = 0;
    for (const r of approved) {
      sum += r.rating;
      breakdown[r.rating] = (breakdown[r.rating] || 0) + 1;
    }
    const avgRating =
      approved.length > 0 ? Math.round((sum / approved.length) * 10) / 10 : 0;

    return NextResponse.json(
      {
        reviews: includeHidden
          ? res.reviews
          : approved.map((safe) => ({
              id: safe.id,
              userId: null,
              reviewerName: sanitizePublicReviewerName(
                safe.reviewerName,
                safe.reviewerRole
              ),
              reviewerRole: safe.reviewerRole,
              governorate:
                safe.reviewerRole === "طالب" ? undefined : safe.governorate,
              rating: safe.rating,
              quickTags: safe.quickTags,
              comment: safe.comment,
              status: safe.status,
              isFeatured: safe.isFeatured,
              createdAt: safe.createdAt,
            })),
        stats: {
          avgRating,
          totalCount: approved.length,
          pendingCount: includeHidden ? pendingCount : 0,
          breakdown,
        },
        source: "cloud",
      },
      { status: 200, headers: { "Cache-Control": "no-store, max-age=0" } }
    );
  } catch (err) {
    console.warn("GET /api/reviews error:", err);
    return NextResponse.json(
      {
        reviews: [],
        stats: { avgRating: 0, totalCount: 0, breakdown: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 } },
        source: "error",
      },
      { status: 200 }
    );
  }
}

export async function POST(request: NextRequest) {
  const limited = enforceRateLimit(request, {
    namespace: "reviews_post",
    limit: 8,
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
    const body = (await request.json()) as Partial<PlatformReview>;

    const rating = Math.round(Number(body.rating || 0));
    if (!Number.isFinite(rating) || rating < 1 || rating > 5) {
      return NextResponse.json(
        { error: "يرجى اختيار عدد النجوم من 1 إلى 5" },
        { status: 400 }
      );
    }

    const roleRaw = String(body.reviewerRole || "طالب") as ReviewerRole;
    const reviewerRole: ReviewerRole = VALID_ROLES.includes(roleRaw) ? roleRaw : "طالب";
    const reviewerName =
      String(body.reviewerName || "").trim() || caller.name || "بطل العقل الخارق";

    const review: PlatformReview = {
      id: crypto.randomUUID(),
      userId: caller.userId,
      reviewerName: reviewerName.slice(0, 80),
      reviewerRole,
      governorate: body.governorate?.trim().slice(0, 60) || "",
      rating,
      quickTags: Array.isArray(body.quickTags)
        ? body.quickTags.map((t) => String(t).slice(0, 60)).slice(0, 6)
        : [],
      comment: body.comment?.trim().slice(0, 500) || "",
      status: "pending",
      isFeatured: false,
      createdAt: new Date().toISOString(),
    };

    const saved = await upsertReview(clients.db, review, caller.userId, caller.email, true);
    if (!saved.ok) {
      if (saved.error) console.warn("POST /api/reviews save error:", saved.error);
      return NextResponse.json(
        { error: "تعذر حفظ التقييم حالياً، يرجى المحاولة لاحقاً." },
        { status: 500 }
      );
    }

    return NextResponse.json({ ok: true, review, source: "cloud" }, { status: 200 });
  } catch (err) {
    console.warn("POST /api/reviews error:", err);
    return NextResponse.json({ error: "خطأ داخلي أثناء حفظ التقييم" }, { status: 500 });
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
      return NextResponse.json({ error: "غير مصرح" }, { status: 403 });
    }

    const body = (await request.json()) as {
      id?: string;
      status?: "pending" | "approved" | "hidden";
      isFeatured?: boolean;
    };
    const id = body.id?.trim();
    if (!id) {
      return NextResponse.json({ error: "معرّف التقييم مطلوب" }, { status: 400 });
    }

    const res = await readAllReviews(clients.db);
    const existing = res.reviews.find((r) => r.id === id);
    if (!existing) {
      return NextResponse.json({ error: "التقييم غير موجود" }, { status: 404 });
    }

    const updated: PlatformReview = {
      ...existing,
      ...(body.status ? { status: body.status } : {}),
      ...(typeof body.isFeatured === "boolean" ? { isFeatured: body.isFeatured } : {}),
    };

    const saved = await upsertReview(clients.db, updated, caller.userId, caller.email);
    if (!saved.ok) {
      if (saved.error) console.warn("PATCH /api/reviews save error:", saved.error);
      return NextResponse.json({ error: "تعذر تحديث التقييم" }, { status: 500 });
    }

    return NextResponse.json({ ok: true, review: updated }, { status: 200 });
  } catch (err) {
    console.warn("PATCH /api/reviews error:", err);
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
      return NextResponse.json({ error: "معرّف التقييم مطلوب" }, { status: 400 });
    }

    const { error } = await clients.db
      .from("platform_reviews")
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
        action: REVIEW_DELETE,
        target_type: "settings",
        target_id: id,
        details: { id, deleted: true },
      },
    ]);
    if (logErr) return NextResponse.json({ error: logErr.message }, { status: 500 });
    return NextResponse.json({ ok: true, deletedId: id }, { status: 200 });
  } catch (err) {
    console.warn("DELETE /api/reviews error:", err);
    return NextResponse.json({ error: "خطأ داخلي" }, { status: 500 });
  }
}
