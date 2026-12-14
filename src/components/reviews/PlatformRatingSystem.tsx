"use client";

import React, { useState, useEffect, useCallback } from "react";
import { usePathname } from "next/navigation";
import { Star, X, Send, CheckCircle2, Sparkles, Loader2, MessageCircle } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { useAuth } from "@/context/AuthContext";
import { getSupabaseClient } from "@/lib/supabase/client";
import { getWhatsAppLink } from "@/lib/constants";
import {
  COUNTRIES_WITH_GOVERNORATES,
  getExtendedProfile,
} from "@/lib/platform-store";
import { triggerClayCelebration } from "@/lib/celebrations";
import {
  isRatingPromptEligible,
  markUserCompletedRating,
  snoozeRatingPromptForOneHour,
  STORAGE_KEY_USER_RATED,
} from "@/lib/rating-trigger";
import type { ReviewerRole } from "@/lib/supabase/cloud-store-helper";

const RATING_LABELS: Record<number, { emoji: string; ar: string }> = {
  1: { emoji: "😕", ar: "يحتاج تحسيناً" },
  2: { emoji: "🙂", ar: "مقبول" },
  3: { emoji: "😊", ar: "جيد" },
  4: { emoji: "😄", ar: "ممتاز جداً" },
  5: { emoji: "🤩", ar: "خارق ومُذهل!" },
};

const QUICK_TAGS = [
  "🧮 المعداد التفاعلي رائع",
  "⚡ فلاش أنزان ممتاز",
  "🎨 تصميم مريح وسهل",
  "🧠 أسئلة الكانجارو مفيدة",
  "🏆 المسابقات حماسية",
  "👨‍🏫 مفيد للمدربين والمدارس",
];

const ROLES: ReviewerRole[] = ["طالب", "ولي أمر", "مدرب"];

export default function PlatformRatingSystem() {
  const { playFx } = useApp();
  const { user, profile, role } = useAuth();
  const pathname = usePathname();

  const [isOpen, setIsOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [hasRatedBefore, setHasRatedBefore] = useState(false);
  const [avgStats, setAvgStats] = useState<{ avg: number; count: number }>({
    avg: 0,
    count: 0,
  });

  // Form state
  const [rating, setRating] = useState<number>(5);
  const [hoveredStar, setHoveredStar] = useState<number>(0);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [reviewerName, setReviewerName] = useState("");
  const [reviewerRole, setReviewerRole] = useState<ReviewerRole>("طالب");
  const [governorate, setGovernorate] = useState("الأنبار");
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submittedOk, setSubmittedOk] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const loadSummary = useCallback(async () => {
    try {
      const resp = await fetch("/api/reviews", { cache: "no-store" });
      if (resp.ok) {
        const data = (await resp.json()) as {
          stats?: { avgRating?: number; totalCount?: number };
        };
        if (data.stats) {
          setAvgStats({
            avg: data.stats.avgRating || 0,
            count: data.stats.totalCount || 0,
          });
        }
      }
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    try {
      setHasRatedBefore(localStorage.getItem(STORAGE_KEY_USER_RATED) === "true");
    } catch {}
    setMounted(true);
    loadSummary();

    const onOpen = () => {
      setSubmittedOk(false);
      setErrorMsg(null);
      setIsOpen(true);
      playFx("modal_open");
    };
    let autoTimer: ReturnType<typeof setTimeout> | null = null;
    const onSessionCompleted = () => {
      if (!isRatingPromptEligible()) return;
      if (autoTimer) clearTimeout(autoTimer);
      autoTimer = setTimeout(() => {
        if (!isRatingPromptEligible()) return;
        setSubmittedOk(false);
        setErrorMsg(null);
        setIsOpen(true);
        playFx("modal_open");
      }, 750);
    };

    window.addEventListener("supermind:open-rating", onOpen);
    window.addEventListener("supermind:session-completed", onSessionCompleted);
    return () => {
      if (autoTimer) clearTimeout(autoTimer);
      window.removeEventListener("supermind:open-rating", onOpen);
      window.removeEventListener("supermind:session-completed", onSessionCompleted);
    };
  }, [loadSummary, playFx]);

  // Pre-fill authenticated profile when opening
  useEffect(() => {
    if (!isOpen) return;
    if (user?.id) {
      const ext = getExtendedProfile(user.id);
      if (ext?.name && ext.name !== "مستخدم جديد") {
        setReviewerName(ext.name);
      } else if (profile?.name) {
        setReviewerName(profile.name);
      }
      if (ext?.governorate) setGovernorate(ext.governorate);
      if (role === "trainer") setReviewerRole("مدرب");
    }
  }, [isOpen, user?.id, profile?.name, role]);

  const hiddenPrefixes = [
    "/mental-arithmetic/",
    "/intelligence/quiz",
    "/learn",
    "/admin",
    "/login",
    "/register",
  ];
  const hideFloatingBtn = hiddenPrefixes.some((p) => pathname.startsWith(p));

  const toggleTag = (tag: string) => {
    playFx("toggle");
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (rating < 1 || rating > 5) {
      setErrorMsg("يرجى اختيار التقييم بالنجوم أولاً.");
      return;
    }

    setSubmitting(true);
    playFx("click");
    try {
      let token: string | null = null;
      try {
        const sb = getSupabaseClient();
        if (sb) {
          const { data: sessionData } = await sb.auth.getSession();
          token = sessionData.session?.access_token ?? null;
        }
      } catch {}

      const resp = await fetch("/api/reviews", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          rating,
          reviewerName: reviewerName.trim() || "بطل العقل الخارق",
          reviewerRole,
          governorate,
          quickTags: selectedTags,
          comment: comment.trim(),
        }),
      });
      const data = (await resp.json()) as { ok?: boolean; error?: string };
      if (!resp.ok || !data.ok) {
        setErrorMsg(data.error || "تعذر إرسال التقييم، حاول مرة أخرى.");
        playFx("wrong");
        return;
      }

      markUserCompletedRating();
      setHasRatedBefore(true);
      setSubmittedOk(true);
      if (rating >= 4) {
        triggerClayCelebration("small");
      }
      playFx("fanfare");
      loadSummary();
      window.dispatchEvent(new Event("supermind:review-submitted"));
    } catch {
      setErrorMsg("تعذر الاتصال بالخادم، يرجى المحاولة لاحقاً.");
      playFx("wrong");
    } finally {
      setSubmitting(false);
    }
  };

  const handleSkipOrDismiss = useCallback(() => {
    if (!submittedOk && !hasRatedBefore) {
      snoozeRatingPromptForOneHour();
    }
    setIsOpen(false);
  }, [submittedOk, hasRatedBefore]);

  const displayStar = hoveredStar || rating;
  const activeRatingInfo = RATING_LABELS[displayStar] || RATING_LABELS[5];

  return (
    <>
      {/* Floating Rating Trigger Button (hides permanently once user submits; never required on entry) */}
      {mounted && !hideFloatingBtn && !hasRatedBefore && (
        <div className="fixed bottom-5 right-5 z-40">
          <button
            type="button"
            onClick={() => {
              setSubmittedOk(false);
              setErrorMsg(null);
              playFx("modal_open");
              setIsOpen(true);
            }}
            aria-label="تقييم منصة العقل الخارق"
            className="group flex items-center gap-2 bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-slate-950 font-black py-2.5 px-3.5 sm:px-4 rounded-full shadow-lg hover:shadow-xl border-2 border-white/80 transition-all duration-200 hover:-translate-y-0.5 active:scale-95"
          >
            <Star className="w-4 h-4 sm:w-5 sm:h-5 fill-slate-950 text-slate-950 group-hover:rotate-12 transition-transform" />
            <span className="text-xs sm:text-sm whitespace-nowrap">
              قيّم المنصة
            </span>
            {avgStats.count > 0 && (
              <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-full bg-slate-950/10 text-[11px] font-mono">
                {avgStats.avg}★
              </span>
            )}
          </button>
        </div>
      )}

      {/* 5-Second Interactive Rating Modal */}
      {isOpen && (
        <div
          className="fixed inset-0 z-[130] flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-sm overflow-y-auto"
          onClick={handleSkipOrDismiss}
        >
          <div
            dir="rtl"
            className="w-full max-w-lg bg-white dark:bg-[#1B1839] rounded-[2.2rem] border-2 border-amber-400/60 shadow-2xl overflow-hidden my-6"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="bg-gradient-to-l from-amber-500 via-amber-400 to-yellow-400 text-slate-950 p-5 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-slate-950/10 border border-slate-950/15 flex items-center justify-center">
                  <Sparkles className="w-6 h-6 text-slate-950" />
                </div>
                <div>
                  <h3 className="text-lg font-black">قيّم تجربتك في العقل الخارق</h3>
                  <p className="text-xs font-bold text-slate-800">
                    رأيك يدعم استمرار المنصة ويساعدنا على التطوير في 5 ثوانٍ!
                    {avgStats.count > 0 && (
                      <span className="ms-1.5 inline-block px-2 py-0.5 rounded-full bg-slate-950/15 font-mono text-[10px]">
                        {avgStats.avg.toFixed(1)}★ ({avgStats.count} مشاركة)
                      </span>
                    )}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleSkipOrDismiss}
                className="w-8 h-8 rounded-xl bg-slate-950/10 hover:bg-slate-950/20 flex items-center justify-center"
                aria-label="تخطي وإغلاق نافذة التقييم"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {submittedOk ? (
              <div className="p-7 text-center space-y-4">
                <div className="w-16 h-16 mx-auto rounded-full bg-emerald-100 dark:bg-emerald-950/70 text-emerald-600 flex items-center justify-center">
                  <CheckCircle2 className="w-10 h-10" />
                </div>
                <h4 className="text-xl font-black text-slate-900 dark:text-white">
                  شكراً جزيلاً على تقييمك الرائع! 🌟
                </h4>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  وصل تقييمك مباشرةً إلى إدارة منصة العقل الخارق، وسيظهر في الواجهة الرئيسية للمنصة فور المراجعة والاعتماد.
                </p>
                <div className="space-y-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() => setIsOpen(false)}
                    className="clay-btn-purple w-full py-3 rounded-2xl font-black text-sm"
                  >
                    متابعة التعلّم 🚀
                  </button>
                  <a
                    href={getWhatsAppLink(
                      `مرحباً إدارة منصة العقل الخارق، أرسلت تقييماً للمنصة (${rating} نجوم) باسم ${reviewerName.trim() || "مستخدم"} (${reviewerRole})${comment.trim() ? `: "${comment.trim()}"` : ""}`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-2.5 px-4 rounded-2xl bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/40 dark:hover:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 text-xs font-black inline-flex items-center justify-center gap-2 transition-colors"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>إرسال نسخة من التقييم عبر واتساب (اختياري)</span>
                  </a>
                </div>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                className="p-5 sm:p-6 space-y-4 max-h-[80vh] overflow-y-auto"
              >
                {errorMsg && (
                  <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-xs font-bold text-rose-700 dark:text-rose-300">
                    {errorMsg}
                  </div>
                )}

                {/* Step 1: Large Interactive Stars */}
                <div className="p-4 rounded-2xl bg-amber-50/70 dark:bg-amber-950/20 border border-amber-200/80 dark:border-amber-800/40 text-center space-y-2.5">
                  <div className="flex items-center justify-center gap-2" dir="ltr">
                    {[1, 2, 3, 4, 5].map((star) => {
                      const active = star <= displayStar;
                      return (
                        <button
                          key={star}
                          type="button"
                          onMouseEnter={() => setHoveredStar(star)}
                          onMouseLeave={() => setHoveredStar(0)}
                          onClick={() => {
                            setRating(star);
                            playFx("pop");
                          }}
                          className="p-1 transition-transform hover:scale-125 active:scale-95 focus:outline-none"
                          aria-label={`${star} نجوم`}
                        >
                          <Star
                            className={`w-9 h-9 sm:w-10 sm:h-10 transition-colors ${
                              active
                                ? "fill-amber-400 text-amber-500 drop-shadow-sm"
                                : "fill-slate-200 text-slate-300 dark:fill-slate-700 dark:text-slate-600"
                            }`}
                          />
                        </button>
                      );
                    })}
                  </div>
                  <div className="text-sm font-black text-amber-900 dark:text-amber-200">
                    <span className="text-lg ml-1.5">{activeRatingInfo.emoji}</span>
                    <span>{activeRatingInfo.ar} ({displayStar} / 5)</span>
                  </div>
                </div>

                {/* Step 2: 1-Tap Quick Tags */}
                <div className="space-y-2">
                  <div className="text-xs font-black text-slate-700 dark:text-slate-200">
                    أكثر ما أعجبك (اختياري بنقرة واحدة):
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {QUICK_TAGS.map((tag) => {
                      const active = selectedTags.includes(tag);
                      return (
                        <button
                          key={tag}
                          type="button"
                          onClick={() => toggleTag(tag)}
                          className={`px-3 py-1.5 rounded-full text-[11px] font-bold transition-all ${
                            active
                              ? "bg-brand-600 text-white shadow-sm scale-[1.02]"
                              : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-brand-50 dark:hover:bg-slate-700"
                          }`}
                        >
                          {tag}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Step 3: Name, Role & Governorate */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <div className="space-y-1 sm:col-span-2">
                    <label className="text-[11px] font-black text-slate-600 dark:text-slate-300 block">
                      صفة المُقيّم *
                    </label>
                    <div className="grid grid-cols-3 gap-1.5">
                      {ROLES.map((r) => (
                        <button
                          key={r}
                          type="button"
                          onClick={() => {
                            playFx("toggle");
                            setReviewerRole(r);
                          }}
                          className={`py-2 px-2 rounded-xl text-xs font-black border transition-all ${
                            reviewerRole === r
                              ? "bg-brand-600 text-white border-brand-600 shadow-xs"
                              : "bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700"
                          }`}
                        >
                          {r}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-black text-slate-600 dark:text-slate-300 block">
                      الاسم (اختياري)
                    </label>
                    <input
                      type="text"
                      value={reviewerName}
                      onChange={(e) => setReviewerName(e.target.value)}
                      placeholder={reviewerRole === "طالب" ? "اسم أول أو لقب" : "الاسم"}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold text-slate-900 dark:text-white focus:ring-2 focus:ring-brand-500 focus:outline-none"
                    />
                  </div>
                </div>

                {reviewerRole !== "طالب" && (
                  <div className="space-y-1">
                    <label className="text-[11px] font-black text-slate-600 dark:text-slate-300 block">
                      المحافظة (اختياري)
                    </label>
                    <select
                      value={governorate}
                      onChange={(e) => setGovernorate(e.target.value)}
                      className="w-full px-2.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold text-slate-900 dark:text-white focus:ring-2 focus:ring-brand-500 focus:outline-none"
                    >
                      {COUNTRIES_WITH_GOVERNORATES["العراق"].map((g) => (
                        <option key={g} value={g}>
                          {g}
                        </option>
                      ))}
                      <option value="خارج العراق">خارج العراق</option>
                    </select>
                  </div>
                )}

                <div className="space-y-1">
                  <label className="text-[11px] font-black text-slate-600 dark:text-slate-300 block">
                    تعليق أو اقتراح (اختياري)
                  </label>
                  <textarea
                    rows={2}
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="شاركنا تجربتك مع المنصة أو اقتراحاً لتحسينها..."
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:ring-2 focus:ring-brand-500 focus:outline-none resize-none"
                  />
                </div>

                <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-relaxed">
                  🔒 التقييم اختياري وتتم مراجعته من الإدارة قبل النشر. حرصاً على خصوصية الأطفال، لا تُنشر أي بيانات شخصية أو أسماء كاملة للطلاب.
                </p>

                <div className="flex items-center gap-2.5">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="clay-btn-purple flex-1 py-3.5 rounded-2xl font-black text-sm flex items-center justify-center gap-2 shadow-lg disabled:opacity-60"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>جاري الإرسال...</span>
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4" />
                        <span>إرسال التقييم الآن ⭐</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={handleSkipOrDismiss}
                    className="px-4 py-3.5 rounded-2xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 font-bold text-xs shrink-0 transition-colors"
                  >
                    تخطي الآن
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}
