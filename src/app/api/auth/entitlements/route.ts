import { NextRequest, NextResponse } from "next/server";
import {
  extractBearer,
  getSupabaseServerClients,
} from "@/lib/supabase/cloud-store-helper";
import {
  evaluateSubscription,
  unpackProfilePhoneColumn,
  type SubscriptionInfo,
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

export async function GET(request: NextRequest) {
  const token = extractBearer(request);
  if (!token) {
    return NextResponse.json(
      { authenticated: false, role: "guest", isVerifiedTrainer: false, isSubscribed: false },
      { status: 200, headers: { "Cache-Control": "no-store, max-age=0" } }
    );
  }

  const clients = getSupabaseServerClients(token);
  if (!clients || !clients.userClient) {
    return NextResponse.json(
      { authenticated: false, role: "guest", isVerifiedTrainer: false, isSubscribed: false },
      { status: 200, headers: { "Cache-Control": "no-store, max-age=0" } }
    );
  }

  try {
    const {
      data: { user },
      error: authErr,
    } = await clients.userClient.auth.getUser(token);

    if (authErr || !user) {
      return NextResponse.json(
        { authenticated: false, role: "guest", isVerifiedTrainer: false, isSubscribed: false },
        { status: 200, headers: { "Cache-Control": "no-store, max-age=0" } }
      );
    }

    const db = clients.db;
    const userEmail = normStr(user.email);

    const { data: prof } = await db
      .from("profiles")
      .select("id, name, email, role, phone, status")
      .eq("id", user.id)
      .maybeSingle();

    const profileEmail = normStr(prof?.email || user.email);
    const unpacked = unpackProfilePhoneColumn(prof?.phone);
    const cleanPhoneTail = normPhoneTail(unpacked.cleanPhone || prof?.phone);

    // 1. Strict server-authoritative Admin check (NEVER from phone JSON)
    const isAdmin =
      prof?.role === "admin" ||
      userEmail === ADMIN_EMAIL ||
      profileEmail === ADMIN_EMAIL;

    // 2. Authoritative Verified Trainer check across ALL admin-approval channels
    let isVerifiedTrainer =
      isAdmin ||
      prof?.role === "trainer" ||
      unpacked.meta?.role === "trainer" ||
      unpacked.meta?.isVerifiedTrainer === true;

    // 2a. Check admin_audit_logs latest role promotion/demotion for this user
    let explicitlyDemotedToStudent = false;
    if (!isAdmin) {
      try {
        const { data: roleLogs } = await db
          .from("admin_audit_logs")
          .select("details, created_at")
          .eq("target_type", "user")
          .eq("action", "update_user_role")
          .eq("target_id", user.id)
          .order("created_at", { ascending: false })
          .limit(1);

        const latest = roleLogs?.[0]?.details as Record<string, unknown> | undefined;
        if (latest?.new_role === "trainer") {
          isVerifiedTrainer = true;
        } else if (latest?.new_role === "student" && prof?.role !== "trainer") {
          explicitlyDemotedToStudent = true;
        }
      } catch {
        // Non-blocking if RLS restricts direct audit read without service key
      }
    }

    // 2b. Check active approved trainer_applications matched by email OR phone tail
    if (!isVerifiedTrainer && !explicitlyDemotedToStudent) {
      try {
        const { data: activeApps } = await db
          .from("trainer_applications")
          .select("id, email, phone, status")
          .eq("status", "active")
          .limit(300);

        if (Array.isArray(activeApps)) {
          const matched = activeApps.some((app) => {
            const appEmail = normStr(app.email);
            const appPhoneTail = normPhoneTail(
              unpackProfilePhoneColumn(app.phone).cleanPhone || app.phone
            );
            if (profileEmail && appEmail && appEmail === profileEmail) return true;
            if (cleanPhoneTail.length >= 8 && appPhoneTail === cleanPhoneTail) return true;
            return false;
          });
          if (matched) {
            isVerifiedTrainer = true;
          }
        }
      } catch {
        // Non-blocking fallback
      }
    }

    if (explicitlyDemotedToStudent && prof?.role !== "trainer") {
      isVerifiedTrainer = false;
    }

    const subscription: SubscriptionInfo | undefined = unpacked.meta?.sub;
    const subEval = evaluateSubscription(subscription);

    const role: "admin" | "trainer" | "student" = isAdmin
      ? "admin"
      : isVerifiedTrainer
      ? "trainer"
      : "student";

    const isSubscribed = Boolean(isAdmin || isVerifiedTrainer || subEval.isActive);

    return NextResponse.json(
      {
        authenticated: true,
        userId: user.id,
        role,
        isAdmin,
        isVerifiedTrainer,
        isSubscribed,
        subscription: subscription || null,
      },
      { status: 200, headers: { "Cache-Control": "no-store, max-age=0" } }
    );
  } catch (err) {
    console.warn("GET /api/auth/entitlements error:", err);
    return NextResponse.json(
      { authenticated: false, role: "student", isVerifiedTrainer: false, isSubscribed: false },
      { status: 200, headers: { "Cache-Control": "no-store, max-age=0" } }
    );
  }
}
