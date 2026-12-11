"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  Star,
  RefreshCw,
  Download,
  Eye,
  EyeOff,
  Trash2,
  Sparkles,
  CheckCircle2,
  Clock,
} from "lucide-react";
import { getSupabaseClient } from "@/lib/supabase/client";
import { downloadExcelXlsx } from "@/lib/excel-export";
import type { PlatformReview } from "@/lib/supabase/cloud-store-helper";

interface AdminReviewsSectionProps {
  onAudioFx?: (fx: "click" | "fanfare") => void;
}

export default function AdminReviewsSection({
  onAudioFx,
}: AdminReviewsSectionProps) {
  const [reviews, setReviews] = useState<PlatformReview[]>([]);
  const [avgRating, setAvgRating] = useState(0);
  const [totalCount, setTotalCount] = useState(0);
  const [statusFilter, setStatusFilter] = useState<"all" | "pending" | "approved" | "hidden">("all");
  const [loading, setLoading] = useState(false);

  const getToken = async (): Promise<string | null> => {
    const sb = getSupabaseClient();
    if (!sb) return null;
    const { data } = await sb.auth.getSession();
    return data.session?.access_token ?? null;
  };

  const loadReviews = useCallback(async () => {
    setLoading(true);
    try {
      const token = await getToken();
      const resp = await fetch("/api/reviews?includeHidden=1", {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        cache: "no-store",
      });
      if (resp.ok) {
        const data = (await resp.json()) as {
          reviews?: PlatformReview[];
          stats?: { avgRating?: number; totalCount?: number };
        };
        setReviews(Array.isArray(data.reviews) ? data.reviews : []);
        setAvgRating(data.stats?.avgRating || 0);
        setTotalCount(data.stats?.totalCount || 0);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadReviews();
  }, [loadReviews]);

  const setReviewStatus = async (
    revId: string,
    nextStatus: "approved" | "hidden"
  ) => {
    const token = await getToken();
    const resp = await fetch("/api/reviews", {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({ id: revId, status: nextStatus }),
    });
    if (resp.ok) {
      onAudioFx?.(nextStatus === "approved" ? "fanfare" : "click");
      loadReviews();
    }
  };

  const handleDelete = async (id: string) => {
    const token = await getToken();
    const resp = await fetch(`/api/reviews?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
    if (resp.ok) {
      onAudioFx?.("click");
      loadReviews();
    }
  };

  const handleExportExcel = () => {
    onAudioFx?.("fanfare");
    downloadExcelXlsx({
      sheetName: "تقييمات المنصة",
      fileName: `تقييمات_منصة_العقل_الخارق_${new Date().toISOString().slice(0, 10)}.xlsx`,
      rtl: true,
      columns: [
        { header: "التسلسل", width: 10 },
        { header: "الاسم", width: 24 },
        { header: "الصفة", width: 16 },
        { header: "المحافظة", width: 18 },
        { header: "التقييم (من 5)", width: 14 },
        { header: "الوسوم المختارة", width: 32 },
        { header: "التعليق", width: 40 },
        { header: "الحالة", width: 14 },
        { header: "التاريخ", width: 22 },
      ],
      rows: reviews.map((r, i) => [
        i + 1,
        r.reviewerName,
        r.reviewerRole,
        r.governorate || "",
        r.rating,
        r.quickTags.join(" | "),
        r.comment || "",
        r.status === "approved"
          ? "منشور"
          : r.status === "pending"
          ? "بانتظار الموافقة"
          : "مخفي",
        new Date(r.createdAt).toLocaleString("ar-IQ"),
      ]),
    });
  };

  const pendingCount = reviews.filter((r) => r.status === "pending").length;
  const approvedCount = reviews.filter((r) => r.status === "approved").length;
  const hiddenCount = reviews.filter((r) => r.status === "hidden").length;
  const visibleReviews =
    statusFilter === "all"
      ? reviews
      : reviews.filter((r) => r.status === statusFilter);

  return (
    <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 space-y-5 shadow-sm">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2 flex-wrap">
            <Star className="w-5 h-5 fill-amber-400 text-amber-500" />
            <span>تقييمات وآراء مستخدمي المنصة ({reviews.length})</span>
            {pendingCount > 0 && (
              <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 dark:bg-amber-950/70 dark:text-amber-200 text-xs font-black">
                ⏳ {pendingCount} بانتظار الموافقة
              </span>
            )}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            المتوسط العام المنشور: <strong className="text-amber-600 font-mono">{avgRating} / 5</strong> من أصل <strong>{totalCount}</strong> تقييم معتمد في الصفحة الرئيسية.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={loadReviews}
            disabled={loading}
            className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 text-xs font-black flex items-center gap-1.5"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
            <span>تحديث</span>
          </button>

          <button
            type="button"
            disabled={reviews.length === 0}
            onClick={handleExportExcel}
            className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-xs font-black flex items-center gap-1.5 shadow-sm"
          >
            <Download className="w-4 h-4" />
            <span>تصدير Excel (.xlsx)</span>
          </button>
        </div>
      </div>

      {/* Filter tabs */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            { id: "all", label: `الكل (${reviews.length})` },
            { id: "pending", label: `⏳ بانتظار الموافقة (${pendingCount})` },
            { id: "approved", label: `✅ منشور (${approvedCount})` },
            { id: "hidden", label: `🙈 مخفي (${hiddenCount})` },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setStatusFilter(tab.id)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-black transition-all ${
              statusFilter === tab.id
                ? "bg-brand-600 text-white shadow-sm"
                : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {visibleReviews.length === 0 ? (
        <div className="p-8 rounded-2xl bg-slate-50 dark:bg-slate-800/50 text-center text-xs font-bold text-slate-400">
          لا توجد تقييمات في هذا القسم حالياً.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {visibleReviews.map((rev) => (
            <div
              key={rev.id}
              className={`p-4 rounded-2xl border flex flex-col justify-between gap-3 ${
                rev.status === "pending"
                  ? "bg-amber-50/70 dark:bg-amber-950/20 border-amber-300 dark:border-amber-700"
                  : rev.status === "hidden"
                  ? "bg-slate-100/70 dark:bg-slate-800/40 border-slate-300 dark:border-slate-700 opacity-75"
                  : "bg-slate-50 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700"
              }`}
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1" dir="ltr">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <Star
                        key={n}
                        className={`w-4 h-4 ${
                          n <= rev.rating
                            ? "fill-amber-400 text-amber-500"
                            : "fill-slate-200 text-slate-300"
                        }`}
                      />
                    ))}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="px-2 py-0.5 rounded-full bg-brand-100 text-brand-800 dark:bg-brand-900/60 dark:text-brand-200 text-[10px] font-black">
                      {rev.reviewerRole}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-black inline-flex items-center gap-1 ${
                        rev.status === "approved"
                          ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300"
                          : rev.status === "pending"
                          ? "bg-amber-100 text-amber-900 dark:bg-amber-950/70 dark:text-amber-300"
                          : "bg-slate-300 text-slate-700"
                      }`}
                    >
                      {rev.status === "approved" ? (
                        <>✅ منشور</>
                      ) : rev.status === "pending" ? (
                        <>
                          <Clock className="w-3 h-3" /> بانتظار الموافقة
                        </>
                      ) : (
                        <>مخفي</>
                      )}
                    </span>
                  </div>
                </div>

                <div className="text-xs font-black text-slate-900 dark:text-white flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                  <span>{rev.reviewerName}</span>
                  {rev.governorate && (
                    <span className="text-slate-400 font-bold">• {rev.governorate}</span>
                  )}
                </div>

                {rev.comment && (
                  <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                    “{rev.comment}”
                  </p>
                )}

                {rev.quickTags.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {rev.quickTags.map((t) => (
                      <span
                        key={t}
                        className="px-2 py-0.5 rounded-md bg-amber-100/70 dark:bg-amber-950/40 text-amber-900 dark:text-amber-200 text-[10px] font-bold"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="pt-2 border-t border-slate-200/70 dark:border-slate-700 flex items-center justify-between text-[11px]">
                <span className="text-slate-400 font-mono">
                  {new Date(rev.createdAt).toLocaleDateString("ar-IQ")}
                </span>
                <div className="flex items-center gap-1.5">
                  {rev.status !== "approved" ? (
                    <button
                      type="button"
                      onClick={() => setReviewStatus(rev.id, "approved")}
                      className="px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-black flex items-center gap-1 shadow-sm"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>موافقة ونشر</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setReviewStatus(rev.id, "hidden")}
                      className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-bold flex items-center gap-1"
                    >
                      <EyeOff className="w-3.5 h-3.5" />
                      <span>إخفاء</span>
                    </button>
                  )}
                  {rev.status === "pending" && (
                    <button
                      type="button"
                      onClick={() => setReviewStatus(rev.id, "hidden")}
                      className="px-2 py-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 font-bold flex items-center gap-1"
                      title="إخفاء دون نشر"
                    >
                      <Eye className="w-3.5 h-3.5 opacity-60" />
                      <span>إخفاء</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => handleDelete(rev.id)}
                    className="p-1.5 rounded-lg bg-rose-100 hover:bg-rose-200 text-rose-700"
                    title="حذف"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
