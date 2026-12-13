import { NextRequest, NextResponse } from "next/server";
import { verifyAdminOnServer } from "@/lib/traffic-analytics-server";
import {
  extractBearer,
  getSupabaseServerClients,
} from "@/lib/supabase/cloud-store-helper";

export const dynamic = "force-dynamic";

export async function PATCH(request: NextRequest) {
  const auth = await verifyAdminOnServer(request);
  if (!auth.authorized) {
    return NextResponse.json(
      { error: auth.error || "Forbidden" },
      { status: auth.status }
    );
  }

  const token = extractBearer(request);
  const clients = getSupabaseServerClients(token);
  if (!clients) {
    return NextResponse.json({ ok: true, source: "local" }, { status: 200 });
  }

  try {
    const body = (await request.json()) as {
      action?: "update_role" | "update_phone";
      targetUserId?: string;
      newRole?: "student" | "trainer";
      packedPhone?: string | null;
    };

    const targetUserId = String(body.targetUserId || "").trim();
    if (!targetUserId) {
      return NextResponse.json({ error: "targetUserId مطلوب" }, { status: 400 });
    }

    if (body.action === "update_role") {
      if (body.newRole !== "student" && body.newRole !== "trainer") {
        return NextResponse.json({ error: "الدور المطلوب غير صالح" }, { status: 400 });
      }
      if (!clients.hasServiceKey) {
        return NextResponse.json(
          {
            ok: false,
            requiresServiceKey: true,
            error: "تحديث profiles.role يتطلب SUPABASE_SERVICE_ROLE_KEY في الخادم",
          },
          { status: 200 }
        );
      }

      const { error } = await clients.db
        .from("profiles")
        .update({ role: body.newRole })
        .eq("id", targetUserId)
        .neq("role", "admin");

      if (error) {
        return NextResponse.json({ error: "تعذر تحديث الدور في قاعدة البيانات" }, { status: 500 });
      }
      return NextResponse.json({ ok: true, dbUpdated: true }, { status: 200 });
    }

    if (body.action === "update_phone") {
      const { error } = await clients.db
        .from("profiles")
        .update({ phone: body.packedPhone || null })
        .eq("id", targetUserId);

      if (error) {
        return NextResponse.json({ error: "تعذر حفظ بيانات الهاتف في قاعدة البيانات" }, { status: 500 });
      }
      return NextResponse.json({ ok: true }, { status: 200 });
    }

    return NextResponse.json({ error: "إجراء غير مدعوم" }, { status: 400 });
  } catch (err) {
    console.warn("PATCH /api/admin/users error:", err);
    return NextResponse.json({ error: "خطأ داخلي في الخادم" }, { status: 500 });
  }
}
