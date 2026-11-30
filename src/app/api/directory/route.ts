import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import {
  unpackProfilePhoneColumn,
  getUserMembershipCode,
  type ExtendedUserProfile,
  type ApprovedSchoolDirectoryEntry,
} from "@/lib/platform-store";

export const dynamic = "force-dynamic";

const ADMIN_EMAIL = "qatada98@gmail.com";

function normPhoneTail(raw?: string | null): string {
  return String(raw || "")
    .replace(/[^0-9]/g, "")
    .slice(-9);
}

function normStr(raw?: string | null): string {
  return String(raw || "").trim().toLowerCase();
}

export async function GET() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();

  if (!url || !anonKey) {
    return NextResponse.json(
      { trainers: [], schools: [], source: "local" },
      { status: 200, headers: { "Cache-Control": "no-store, max-age=0" } }
    );
  }

  try {
    const db = createClient(url, serviceKey || anonKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    const [
      { data: tApps },
      { data: sApps },
      profilesRes,
      auditRes,
    ] = await Promise.all([
      db
        .from("trainer_applications")
        .select("*")
        .eq("status", "active")
        .order("created_at", { ascending: false }),
      db
        .from("school_applications")
        .select("*")
        .eq("status", "active")
        .order("created_at", { ascending: false }),
      serviceKey
        ? db
            .from("profiles")
            .select("id, name, email, role, phone, avatar_url, status, created_at, last_activity")
            .neq("status", "suspended")
            .order("created_at", { ascending: false })
        : Promise.resolve({ data: null }),
      serviceKey
        ? db
            .from("admin_audit_logs")
            .select("target_id, action, details, created_at")
            .eq("target_type", "user")
            .eq("action", "update_user_role")
            .order("created_at", { ascending: false })
            .limit(300)
        : Promise.resolve({ data: null }),
    ]);

    const trainers: ExtendedUserProfile[] = [];
    const seenEmails = new Set<string>();
    const seenPhones = new Set<string>();
    const seenNames = new Set<string>();

    const registerKey = (email?: string | null, phone?: string | null, name?: string | null) => {
      const em = normStr(email);
      const ph = normPhoneTail(phone);
      const nm = normStr(name);
      if (em) seenEmails.add(em);
      if (ph.length >= 8) seenPhones.add(ph);
      if (nm) seenNames.add(nm);
    };

    const isAlreadySeen = (email?: string | null, phone?: string | null, name?: string | null) => {
      const em = normStr(email);
      const ph = normPhoneTail(phone);
      const nm = normStr(name);
      return Boolean(
        (em && seenEmails.has(em)) ||
          (ph.length >= 8 && seenPhones.has(ph)) ||
          (nm && seenNames.has(nm))
      );
    };

    // Reserve Master Coach identity (already featured as lead profile card)
    registerKey(ADMIN_EMAIL, "07806086016", "الأستاذ قتادة كريم");

    // 1. All approved directory trainer cards from public.trainer_applications
    for (const app of tApps || []) {
      const cleanPh = unpackProfilePhoneColumn(app.phone).cleanPhone || String(app.phone || "");
      const appName = String(app.name || "").trim();
      if (!appName || isAlreadySeen(app.email, cleanPh, appName)) continue;

      registerKey(app.email, cleanPh, appName);
      trainers.push({
        id: `cloud_tr_${app.id}`,
        memberCode: getUserMembershipCode(String(app.id)),
        email: "",
        name: appName,
        role: "trainer",
        phone: cleanPh,
        country: String(app.country || "العراق"),
        governorate: String(app.governorate || "العراق"),
        avatarUrl: app.photo_url || undefined,
        trainerTitle: "مدرب حساب ذهني وسوروبان معتمد",
        bio: String(app.bio || ""),
        isVerifiedTrainer: true,
        showInDirectory: true,
        subscription: {
          plan: "yearly_100k",
          planLabel: "مدرب معتمد في الدليل",
          priceIqd: Number(app.annual_fee_iqd || 25000),
          status: "active",
        },
        totalExercises: 0,
        totalQuestionsSolved: 0,
        correctAnswers: 0,
        wrongAnswers: 0,
        accuracyRate: 100,
        points: 0,
        streakDays: 1,
        currentLevel: "مدرب معتمد",
        lastActivity: String(app.updated_at || app.created_at || new Date().toISOString()),
        createdAt: String(app.created_at || new Date().toISOString()),
      });
    }

    // 2. All promoted / verified trainers from public.profiles (when service role key is available)
    const auditLogs = (auditRes?.data || []) as Array<{
      target_id: string;
      details?: Record<string, unknown> | null;
    }>;
    const latestRoleByUser = new Map<string, string>();
    for (const l of auditLogs) {
      if (l.target_id && !latestRoleByUser.has(l.target_id)) {
        const r = l.details?.new_role;
        if (typeof r === "string") latestRoleByUser.set(l.target_id, r);
      }
    }

    const profileRows = (profilesRes?.data || []) as Array<{
      id: string;
      name?: string | null;
      email?: string | null;
      role?: string | null;
      phone?: string | null;
      avatar_url?: string | null;
      created_at?: string | null;
      last_activity?: string | null;
    }>;

    for (const p of profileRows) {
      if (normStr(p.email) === ADMIN_EMAIL || p.role === "admin") continue;
      const unpacked = unpackProfilePhoneColumn(p.phone);
      const logRole = latestRoleByUser.get(p.id);
      const isTrainerAccount =
        p.role === "trainer" ||
        logRole === "trainer" ||
        unpacked.meta?.role === "trainer" ||
        unpacked.meta?.isVerifiedTrainer === true;

      if (!isTrainerAccount) continue;
      if (unpacked.meta?.showInDirectory === false) continue;

      const cleanPh = unpacked.cleanPhone || "";
      const pName = String(p.name || "").trim();
      if (!pName || pName === "مستخدم جديد" || isAlreadySeen(p.email, cleanPh, pName)) continue;

      registerKey(p.email, cleanPh, pName);
      trainers.push({
        id: p.id,
        memberCode: unpacked.meta?.memberCode || getUserMembershipCode(p.id),
        email: "",
        name: pName,
        role: "trainer",
        phone: cleanPh,
        country: unpacked.country || "العراق",
        governorate: unpacked.governorate || "العراق",
        avatarUrl: p.avatar_url || undefined,
        trainerTitle: "مدرب حساب ذهني وسوروبان معتمد",
        bio: "مدرب معتمد في منصة برنامج العقل الخارق لتدريب السوروبان والحساب الذهني.",
        isVerifiedTrainer: true,
        showInDirectory: true,
        subscription: unpacked.meta?.sub || {
          plan: "yearly_100k",
          planLabel: "مدرب معتمد في المنصة",
          priceIqd: 0,
          status: "active",
        },
        totalExercises: 0,
        totalQuestionsSolved: 0,
        correctAnswers: 0,
        wrongAnswers: 0,
        accuracyRate: 100,
        points: 0,
        streakDays: 1,
        currentLevel: "مدرب معتمد",
        lastActivity: String(p.last_activity || p.created_at || new Date().toISOString()),
        createdAt: String(p.created_at || new Date().toISOString()),
      });
    }

    // 3. All approved schools from public.school_applications
    const schools: ApprovedSchoolDirectoryEntry[] = (sApps || []).map((s) => ({
      id: String(s.id),
      name: String(s.name || ""),
      phone: unpackProfilePhoneColumn(s.phone).cleanPhone || String(s.phone || ""),
      country: String(s.country || "العراق"),
      governorate: String(s.governorate || ""),
      address: String(s.address || `${s.country || "العراق"} — ${s.governorate || ""}`),
      curriculumStage: String(s.curriculum_stage || "المستوى التمهيدي والمستوى الأول"),
      bio: String(s.bio || ""),
      logoUrl: s.book_cover_url || s.logo_url || null,
    }));

    return NextResponse.json(
      { trainers, schools, source: "cloud" },
      { status: 200, headers: { "Cache-Control": "no-store, max-age=0" } }
    );
  } catch (err) {
    console.warn("GET /api/directory error:", err);
    return NextResponse.json(
      { trainers: [], schools: [], source: "error" },
      { status: 200, headers: { "Cache-Control": "no-store, max-age=0" } }
    );
  }
}
