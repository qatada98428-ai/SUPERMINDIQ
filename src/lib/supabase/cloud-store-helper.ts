import { NextRequest } from "next/server";
import { createClient, SupabaseClient } from "@supabase/supabase-js";

export const ADMIN_EMAIL = "qatada98@gmail.com";

export function extractBearer(req: NextRequest): string | null {
  const auth = req.headers.get("authorization");
  if (!auth) return null;
  const m = auth.match(/^Bearer\s+(.+)$/i);
  return m ? m[1].trim() : null;
}

export function isMissingTableError(
  err: { code?: string; message?: string } | null
): boolean {
  if (!err) return false;
  const code = String(err.code || "");
  const msg = String(err.message || "").toLowerCase();
  return (
    code === "42P01" ||
    code === "PGRST205" ||
    msg.includes("does not exist") ||
    msg.includes("could not find the table")
  );
}

export function getSupabaseServerClients(token?: string | null): {
  db: SupabaseClient;
  userClient: SupabaseClient | null;
  hasServiceKey: boolean;
} | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!url || !anonKey) return null;

  const db = createClient(url, serviceKey || anonKey, {
    global:
      !serviceKey && token
        ? { headers: { Authorization: `Bearer ${token}` } }
        : undefined,
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const userClient = token
    ? createClient(url, anonKey, {
        global: { headers: { Authorization: `Bearer ${token}` } },
        auth: { persistSession: false, autoRefreshToken: false },
      })
    : null;

  return { db, userClient, hasServiceKey: Boolean(serviceKey) };
}

export async function resolveServerCaller(
  req: NextRequest,
  clients: { db: SupabaseClient; userClient: SupabaseClient | null }
): Promise<{
  userId: string | null;
  email: string | null;
  name: string | null;
  role: "admin" | "trainer" | "student" | "guest";
}> {
  const token = extractBearer(req);
  if (!token || !clients.userClient) {
    return { userId: null, email: null, name: null, role: "guest" };
  }
  const {
    data: { user },
    error,
  } = await clients.userClient.auth.getUser(token);
  if (error || !user) {
    return { userId: null, email: null, name: null, role: "guest" };
  }

  const { data: prof } = await clients.db
    .from("profiles")
    .select("id, role, name, email")
    .eq("id", user.id)
    .maybeSingle();

  const role: "admin" | "trainer" | "student" =
    prof?.role === "admin" || user.email?.toLowerCase() === ADMIN_EMAIL
      ? "admin"
      : prof?.role === "trainer"
      ? "trainer"
      : "student";

  return {
    userId: user.id,
    email: prof?.email || user.email || null,
    name: prof?.name || null,
    role,
  };
}

export async function resolveAuditActorUuid(
  db: SupabaseClient,
  userId: string | null
): Promise<string | null> {
  if (userId && /^[0-9a-f-]{36}$/i.test(userId)) return userId;
  const { data } = await db
    .from("profiles")
    .select("id")
    .eq("role", "admin")
    .limit(1)
    .maybeSingle();
  return data?.id ? String(data.id) : null;
}

export interface AnnouncedCompetition {
  id: string;
  title: string;
  description?: string;
  category: string;
  mode: string;
  location?: string;
  targetGrades?: string;
  eventDate?: string;
  registrationDeadline?: string;
  prizes?: string;
  rules?: string;
  registrationOpen: boolean;
  isActive: boolean;
  createdAt: string;
  updatedAt?: string;
  registrationsCount?: number;
}

export interface CompetitionRegistration {
  id: string;
  competitionId: string;
  competitionTitle?: string;
  userId?: string | null;
  fullName: string;
  phone: string;
  age?: number | null;
  gradeLevel?: string;
  studentLevel?: string;
  governorate?: string;
  country: string;
  schoolOrCenter?: string;
  trainerName?: string;
  notes?: string;
  status: "pending" | "approved" | "rejected";
  registrationCode: string;
  createdAt: string;
}

export type ReviewerRole =
  | "طالب"
  | "ولي أمر"
  | "مدرب"
  | "مؤسسة تعليمية"
  | "زائر";

export interface PlatformReview {
  id: string;
  userId?: string | null;
  reviewerName: string;
  reviewerRole: ReviewerRole;
  governorate?: string;
  rating: number;
  quickTags: string[];
  comment?: string;
  status: "pending" | "approved" | "hidden";
  isFeatured: boolean;
  createdAt: string;
}

export const DEFAULT_COMPETITION_TRACKS: Record<string, { id: string; title: string }> = {
  general_competitions: {
    id: "general_competitions",
    title: "التسجيل العام في المسابقات والبطولات القادمة",
  },
  mental_arithmetic_champ: {
    id: "mental_arithmetic_champ",
    title: "مسابقة الحساب الذهني والسوروبان والفلاش أنزان",
  },
  kangaroo_olympiad: {
    id: "kangaroo_olympiad",
    title: "أولمبياد الكانجارو وتنمية القدرات العقلية",
  },
  teams_battle_champ: {
    id: "teams_battle_champ",
    title: "بطولة تحدي الفرق الجماعية المباشر",
  },
};

const COMP_ACTION_UPSERT = "announced_comp_upsert";
const COMP_ACTION_DELETE = "announced_comp_delete";
const REG_ACTION_UPSERT = "comp_reg_upsert";
const REG_ACTION_DELETE = "comp_reg_delete";

function mapAnnouncedRow(row: Record<string, unknown>): AnnouncedCompetition {
  return {
    id: String(row.id),
    title: String(row.title || ""),
    description: row.description ? String(row.description) : undefined,
    category: String(row.category || "حساب ذهني وسوروبان"),
    mode: String(row.mode || "أونلاين / حضوري"),
    location: row.location ? String(row.location) : undefined,
    targetGrades: row.target_grades ? String(row.target_grades) : undefined,
    eventDate: row.event_date ? String(row.event_date) : undefined,
    registrationDeadline: row.registration_deadline
      ? String(row.registration_deadline)
      : undefined,
    prizes: row.prizes ? String(row.prizes) : undefined,
    rules: row.rules ? String(row.rules) : undefined,
    registrationOpen: row.registration_open !== false,
    isActive: row.is_active !== false,
    createdAt: String(row.created_at || new Date().toISOString()),
    updatedAt: row.updated_at ? String(row.updated_at) : undefined,
  };
}

export async function readAnnouncedCompetitions(db: SupabaseClient): Promise<{
  items: AnnouncedCompetition[];
  storage: "announced_competitions" | "audit_store";
  error?: string;
}> {
  const { data: rows, error } = await db
    .from("announced_competitions")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(100);

  if (!error && rows) {
    const { data: regRows } = await db
      .from("competition_registrations")
      .select("competition_id");
    const counts = new Map<string, number>();
    for (const r of regRows || []) {
      const cid = String((r as Record<string, unknown>).competition_id || "");
      if (cid) counts.set(cid, (counts.get(cid) || 0) + 1);
    }
    return {
      items: rows.map((r) => {
        const mapped = mapAnnouncedRow(r as Record<string, unknown>);
        mapped.registrationsCount = counts.get(mapped.id) || 0;
        return mapped;
      }),
      storage: "announced_competitions",
    };
  }

  if (!isMissingTableError(error)) {
    return { items: [], storage: "announced_competitions", error: error?.message };
  }

  const { data: logs, error: logErr } = await db
    .from("admin_audit_logs")
    .select("action, target_id, details, created_at")
    .eq("target_type", "settings")
    .in("action", [COMP_ACTION_UPSERT, COMP_ACTION_DELETE, REG_ACTION_UPSERT, REG_ACTION_DELETE])
    .order("created_at", { ascending: true })
    .limit(2000);

  if (logErr) {
    return { items: [], storage: "audit_store", error: logErr.message };
  }

  const compMap = new Map<string, AnnouncedCompetition>();
  const activeRegCompMap = new Map<string, string>();

  for (const row of logs || []) {
    const id = String(row.target_id || "");
    if (!id) continue;
    if (row.action === COMP_ACTION_DELETE) {
      compMap.delete(id);
    } else if (row.action === COMP_ACTION_UPSERT && row.details && typeof row.details === "object") {
      compMap.set(id, { ...(row.details as AnnouncedCompetition), id });
    } else if (row.action === REG_ACTION_DELETE) {
      activeRegCompMap.delete(id);
    } else if (row.action === REG_ACTION_UPSERT && row.details && typeof row.details === "object") {
      const det = row.details as { competitionId?: string };
      if (det.competitionId) activeRegCompMap.set(id, det.competitionId);
    }
  }

  const counts = new Map<string, number>();
  for (const cid of Array.from(activeRegCompMap.values())) {
    counts.set(cid, (counts.get(cid) || 0) + 1);
  }

  const items = Array.from(compMap.values())
    .map((c) => ({ ...c, registrationsCount: counts.get(c.id) || 0 }))
    .sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));

  return { items, storage: "audit_store" };
}
