"use client";

import React, { useState, useEffect, useCallback } from "react";
import { Star, Sparkles, MessageSquareHeart } from "lucide-react";
import { useApp } from "@/context/AppContext";
import type { PlatformReview } from "@/lib/supabase/cloud-store-helper";

interface ReviewStats {
  avgRating: number;
  totalCount: number;
  breakdown: Record<number, number>;
}

export default function HomeRatingsSection() {
  const { language, playFx } = useApp();
  const isEn = language === "en";

  const [reviews, setReviews] = useState<PlatformReview[]>([]);
  const [stats, setStats] = useState<ReviewStats>({
    avgRating: 0,
    totalCount: 0,
    breakdown: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 },
  });

  const loadReviews = useCallback(async () => {
    try {
      const resp = await fetch("/api/reviews", { cache: "no-store" });
      if (resp.ok) {
        const data = (await resp.json()) as {
          reviews?: PlatformReview[];
          stats?: ReviewStats;
        };
        if (Array.isArray(data.reviews)) setReviews(data.reviews);
        if (data.stats) setStats(data.stats);
      }
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    loadReviews();
    const onNew = () => loadReviews();
    window.addEventListener("supermind:review-submitted", onNew);
    return () => window.removeEventListener("supermind:review-submitted", onNew);
  }, [loadReviews]);

  const openRatingModal = () => {
    playFx("pop");
    window.dispatchEvent(new Event("supermind:open-rating"));
  };

  return (
    <section className="py-10 sm:py-14">
      <div className="container mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 space-y-7">
        {/* Header + Score Overview */}
        <div className="clay-card p-6 sm:p-9 rounded-[2.2rem] bg-gradient-to-br from-[#FFFDF4] via-white to-[#F5F2FF] dark:from-[#231D3D] dark:via-[#1B1836] dark:to-[#181530] border-2 border-amber-300/70 dark:border-amber-500/40 shadow-xl">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-7 space-y-3 text-center lg:text-start">
              <div className="clay-pill inline-flex items-center gap-2 px-4 py-1 text-xs sm:text-sm font-black text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/50">
                <MessageSquareHeart className="w-4 h-4" />
                <span>
                  {isEn
                    ? "Community Reviews & Ratings"
                    : "تقييمات وآراء مجتمع العقل الخارق"}
                </span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-black text-[#1E1B3A] dark:text-white leading-tight">
                {isEn
                  ? "What Do Students, Parents & Trainers Say?"
                  : "ماذا يقول الطلاب وأولياء الأمور والمدربون عن المنصة؟"}
              </h2>
              <p className="text-xs sm:text-sm text-[#5E5985] dark:text-[#C5BFEE] leading-relaxed max-w-2xl mx-auto lg:mx-0">
                {isEn
                  ? "Your rating takes 5 seconds and helps us improve the learning experience for every champion."
                  : "تقييمك الصادق لا يستغرق سوى 5 ثوانٍ، ويساعدنا على تحسين الأدوات وإضافة المزيد من المناهج والبطولات للجميع."}
              </p>

              <div className="pt-2 flex flex-wrap items-center justify-center lg:justify-start gap-3">
                <button
                  type="button"
                  onClick={openRatingModal}
                  className="clay-btn-amber px-6 py-3.5 rounded-2xl font-black text-sm text-slate-950 inline-flex items-center gap-2 shadow-lg hover:scale-[1.03] active:scale-95 transition-all"
                >
                  <Star className="w-5 h-5 fill-slate-950" />
                  <span>
                    {isEn ? "Rate Platform (5 sec)" : "قيّم المنصة الآن (في 5 ثوانٍ) ⭐"}
                  </span>
                </button>
              </div>
            </div>

            {/* Live Stats Card */}
            <div className="lg:col-span-5">
              <div className="rounded-3xl bg-white/90 dark:bg-[#14122B]/80 border border-amber-200 dark:border-white/10 p-5 shadow-inner space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <div className="text-3xl sm:text-4xl font-black text-[#1E1B3A] dark:text-white font-mono">
                      {stats.totalCount > 0 ? stats.avgRating.toFixed(1) : "5.0"}
                      <span className="text-lg text-amber-500 mr-1">★</span>
                    </div>
                    <div className="text-xs font-bold text-slate-500 dark:text-slate-400">
                      {stats.totalCount > 0
                        ? `من أصل ${stats.totalCount} تقييم حقيقي`
                        : "كن أول من يضيف تقييمه للمنصة 🌟"}
                    </div>
                  </div>
                  <div className="flex items-center gap-1" dir="ltr">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <Star
                        key={n}
                        className="w-5 h-5 fill-amber-400 text-amber-500"
                      />
                    ))}
                  </div>
                </div>

                {/* 5..1 Distribution Bars */}
                <div className="space-y-1.5 pt-1">
                  {[5, 4, 3, 2, 1].map((s) => {
                    const count = stats.breakdown[s] || 0;
                    const pct =
                      stats.totalCount > 0
                        ? Math.round((count / stats.totalCount) * 100)
                        : s === 5
                        ? 100
                        : 0;
                    return (
                      <div key={s} className="flex items-center gap-2 text-[11px] font-bold">
                        <span className="w-7 text-slate-600 dark:text-slate-300 font-mono">
                          {s} ★
                        </span>
                        <div className="flex-1 h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                          <div
                            className="h-full rounded-full bg-gradient-to-l from-amber-400 to-amber-500 transition-all duration-500"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <span className="w-8 text-left text-slate-500 font-mono">
                          {count}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Latest Approved Reviews Grid */}
        {reviews.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
            {reviews.slice(0, 6).map((rev) => (
              <div
                key={rev.id}
                className="clay-card p-5 rounded-3xl bg-white dark:bg-[#1B1839] border border-brand-200/70 dark:border-white/10 flex flex-col justify-between gap-3"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-0.5" dir="ltr">
                      {[1, 2, 3, 4, 5].map((n) => (
                        <Star
                          key={n}
                          className={`w-4 h-4 ${
                            n <= rev.rating
                              ? "fill-amber-400 text-amber-500"
                              : "fill-slate-200 text-slate-300 dark:fill-slate-700"
                          }`}
                        />
                      ))}
                    </div>
                    <span className="px-2.5 py-0.5 rounded-full bg-brand-50 dark:bg-brand-900/50 text-brand-700 dark:text-brand-200 text-[10px] font-black">
                      {rev.reviewerRole}
                    </span>
                  </div>

                  {rev.comment && (
                    <p className="text-xs sm:text-sm text-[#3E3965] dark:text-[#DDD8F7] leading-relaxed">
                      “{rev.comment}”
                    </p>
                  )}

                  {rev.quickTags.length > 0 && (
                    <div className="flex flex-wrap gap-1 pt-1">
                      {rev.quickTags.slice(0, 3).map((t) => (
                        <span
                          key={t}
                          className="px-2 py-0.5 rounded-lg bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-200 text-[10px] font-bold"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="pt-2.5 border-t border-slate-100 dark:border-white/10 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 font-bold">
                  <span className="flex items-center gap-1 text-slate-800 dark:text-white font-black">
                    <Sparkles className="w-3 h-3 text-amber-500" />
                    <span>{rev.reviewerName}</span>
                  </span>
                  {rev.governorate && <span>📍 {rev.governorate}</span>}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
