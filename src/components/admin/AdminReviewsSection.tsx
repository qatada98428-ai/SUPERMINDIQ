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

  const toggleVisibility = async (rev: PlatformReview) => {
    const nextStatus = rev.status === "approved" ? "hidden" : "approved";
    const token = await getToken();
    const resp = await fetch("/api/reviews", {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({ id: rev.id, status: nextStatus }),
    });
    if (resp.ok) {
      onAudioFx?.("click");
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
        r.status === "approved" ? "ظاهر" : "مخفي",
        new Date(r.createdAt).toLocaleString("ar-IQ"),
      ]),
    });
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 space-y-5 shadow-sm">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
            <Star className="w-5 h-5 fill-amber-400 text-amber-500" />
            <span>تقييمات وآراء مستخدمي المنصة ({reviews.length})</span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            المتوسط العام المعتمد: <strong className="text-amber-600 font-mono">{avgRating} / 5</strong> من أصل <strong>{totalCount}</strong> تقييم ظاهر.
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

      {reviews.length === 0 ? (
        <div className="p-8 rounded-2xl bg-slate-50 dark:bg-slate-800/50 text-center text-xs font-bold text-slate-400">
          لا توجد تقييمات مرسلة حتى الآن.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {reviews.map((rev) => (
            <div
              key={rev.id}
              className={`p-4 rounded-2xl border flex flex-col justify-between gap-3 ${
                rev.status === "hidden"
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
                      className={`px-2 py-0.5 rounded-full text-[10px] font-black ${
                        rev.status === "approved"
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-slate-300 text-slate-700"
                      }`}
                    >
                      {rev.status === "approved" ? "ظاهر" : "مخفي"}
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
                  <button
                    type="button"
                    onClick={() => toggleVisibility(rev)}
                    className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-bold flex items-center gap-1"
                  >
                    {rev.status === "approved" ? (
                      <>
                        <EyeOff className="w-3.5 h-3.5" />
                        <span>إخفاء</span>
                      </>
                    ) : (
                      <>
                        <Eye className="w-3.5 h-3.5" />
                        <span>إظهار</span>
                      </>
                    )}
                  </button>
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
