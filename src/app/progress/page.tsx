"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  TrendingUp,
  Target,
  Clock,
  CheckCircle2,
  Award,
  Flame,
  Calendar,
  ArrowUpRight,
  Brain,
  Zap,
  Sparkles,
  UserPlus,
  Loader2,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import { useAuth } from "@/context/AuthContext";
import { getSupabaseClient } from "@/lib/supabase/client";
import {
  getExtendedProfile,
  getUserRealSessions,
  type RealTrainingSession,
} from "@/lib/platform-store";

interface CloudSummary {
  totalAnswers: number;
  correctAnswers: number;
  accuracyRate: number;
  bestScore: number;
  sessions: RealTrainingSession[];
}

export default function ProgressPage() {
  const { language } = useApp();
  const isEn = language === "en";
  const { user, profile, extendedProfile, isGuest, guestProgress } = useAuth();

  const [localSessions, setLocalSessions] = useState<RealTrainingSession[]>([]);
  const [cloudData, setCloudData] = useState<CloudSummary | null>(null);
  const [loadingCloud, setLoadingCloud] = useState(false);

  const activeUserId = user?.id || "guest-local";

  useEffect(() => {
    setLocalSessions(getUserRealSessions(activeUserId));
    if (!user) {
      setCloudData(null);
      return;
    }

    const supabase = getSupabaseClient();
    if (!supabase) return;

    let cancelled = false;
    setLoadingCloud(true);
    Promise.all([
      supabase
        .from("user_progress")
        .select("total_answers, correct_answers, accuracy_rate, best_score")
        .eq("user_id", user.id)
        .maybeSingle(),
      supabase
        .from("training_sessions")
        .select(
          "id, session_type, level, score, total_questions, correct_answers, wrong_answers, duration_seconds, created_at"
        )
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(40),
    ])
      .then(([progRes, sessRes]) => {
        if (cancelled) return;
        const rows = (sessRes.data || []) as Array<{
          id: string;
          session_type: string;
          level: string | null;
          score: number | null;
          total_questions: number | null;
          correct_answers: number | null;
          wrong_answers: number | null;
          duration_seconds: number | null;
          created_at: string;
        }>;
        const mappedSessions: RealTrainingSession[] = rows.map((r) => {
          const totalQ = Number(r.total_questions || 0);
          const correctQ = Number(r.correct_answers || 0);
          const dur = Number(r.duration_seconds || 0);
          const acc = totalQ > 0 ? Math.round((correctQ / totalQ) * 100) : 0;
          return {
            id: String(r.id),
            userId: user.id,
            type:
              (r.session_type as RealTrainingSession["type"]) || "abacus",
            title: String(r.session_type || "تدريب"),
            level: String(r.level || "المستوى 1"),
            totalQuestions: totalQ,
            correctAnswers: correctQ,
            accuracy: acc,
            score: Number(r.score || 0),
            durationSeconds: dur,
            createdAt: r.created_at,
          };
        });

        setCloudData({
          totalAnswers: Number(progRes.data?.total_answers || 0),
          correctAnswers: Number(progRes.data?.correct_answers || 0),
          accuracyRate: Number(progRes.data?.accuracy_rate || 0),
          bestScore: Number(progRes.data?.best_score || 0),
          sessions: mappedSessions,
        });
      })
      .finally(() => {
        if (!cancelled) setLoadingCloud(false);
      });

    return () => {
      cancelled = true;
    };
  }, [activeUserId, user]);

  const effectiveSessions = useMemo(() => {
    if (user && cloudData && cloudData.sessions.length > 0) {
      return cloudData.sessions;
    }
    return localSessions;
  }, [user, cloudData, localSessions]);

  const studentSummary = useMemo(() => {
    const ext =
      extendedProfile ||
      getExtendedProfile(activeUserId, {
        email: user?.email || profile?.email,
        name: profile?.name,
        role: (profile?.role as "student" | "trainer" | "admin") || "student",
      });

    const computeAvgSpeed = (list: RealTrainingSession[]) => {
      const valid = list.filter((s) => (s.totalQuestions || 0) > 0 && (s.durationSeconds || 0) > 0);
      if (valid.length === 0) return 0;
      const totalDur = valid.reduce((sum, s) => sum + (s.durationSeconds || 0), 0);
      const totalQ = valid.reduce((sum, s) => sum + (s.totalQuestions || 0), 0);
      return totalQ > 0 ? Number((totalDur / totalQ).toFixed(1)) : 0;
    };

    if (isGuest) {
      const totalQ = guestProgress.totalAnswers || 0;
      const correctQ = guestProgress.correctAnswers || 0;
      const acc = totalQ > 0 ? Math.round((correctQ / totalQ) * 100) : guestProgress.accuracyRate || 0;
      return {
        name: isEn ? "Guest Hero" : "بطل المنصة (تجريبي)",
        points: guestProgress.bestScore || 0,
        streakDays: 0,
        levelLabel: guestProgress.currentLevel || (isEn ? "Level 1" : "المستوى 1"),
        totalSolved: totalQ,
        accuracyRate: acc,
        avgSpeedSeconds: computeAvgSpeed(localSessions),
      };
    }

    const sessionsSolved = effectiveSessions.reduce(
      (sum, s) => sum + (s.totalQuestions || 0),
      0
    );
    const sessionsCorrect = effectiveSessions.reduce(
      (sum, s) => sum + (s.correctAnswers || 0),
      0
    );

    const totalSolved = Math.max(
      ext.totalQuestionsSolved || 0,
      cloudData?.totalAnswers || 0,
      sessionsSolved
    );
    const computedAcc =
      sessionsSolved > 0
        ? Math.round((sessionsCorrect / sessionsSolved) * 100)
        : cloudData?.accuracyRate || ext.accuracyRate || 0;

    return {
      name:
        ext.name ||
        profile?.name ||
        user?.email?.split("@")[0] ||
        (isEn ? "Student" : "طالب العقل الخارق"),
      points: Math.max(ext.points || 0, cloudData?.bestScore || 0),
      streakDays: ext.streakDays || 0,
      levelLabel:
        ext.currentLevel ||
        (isEn ? "Beginner" : "المستوى التأسيسي"),
      totalSolved,
      accuracyRate: computedAcc,
      avgSpeedSeconds: computeAvgSpeed(effectiveSessions),
    };
  }, [
    extendedProfile,
    activeUserId,
    user,
    profile,
    isGuest,
    guestProgress,
    localSessions,
    effectiveSessions,
    cloudData,
    isEn,
  ]);

  const weeklyProgress = useMemo(() => {
    const arDays = [
      "الأحد",
      "الإثنين",
      "الثلاثاء",
      "الأربعاء",
      "الخميس",
      "الجمعة",
      "السبت",
    ];
    const enDays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    const days: { day: string; problems: number }[] = [];
    const today = new Date();
    for (let offset = 6; offset >= 0; offset--) {
      const d = new Date(today);
      d.setDate(today.getDate() - offset);
      const isoPrefix = d.toISOString().slice(0, 10);
      const dayLabel = isEn ? enDays[d.getDay()] : arDays[d.getDay()];
      const count = effectiveSessions
        .filter((s) => String(s.createdAt || "").startsWith(isoPrefix))
        .reduce((sum, s) => sum + (s.totalQuestions || 0), 0);
      days.push({ day: dayLabel, problems: count });
    }
    return days;
  }, [effectiveSessions, isEn]);

  const maxWeeklyProblems = useMemo(
    () => Math.max(10, ...weeklyProgress.map((w) => w.problems)),
    [weeklyProgress]
  );

  const moduleBreakdown = useMemo(() => {
    const groups: Record<
      string,
      { labelAr: string; labelEn: string; href: string; count: number; correct: number }
    > = {
      abacus: {
        labelAr: "السوروبان التفاعلي",
        labelEn: "Interactive Abacus",
        href: "/mental-arithmetic/abacus",
        count: 0,
        correct: 0,
      },
      "flash-anzan": {
        labelAr: "تمارين فلاش أنزان",
        labelEn: "Flash Anzan",
        href: "/mental-arithmetic/flash-anzan",
        count: 0,
        correct: 0,
      },
      multiplication: {
        labelAr: "أسرار جدول الضرب",
        labelEn: "Multiplication Secrets",
        href: "/mental-arithmetic/multiplication",
        count: 0,
        correct: 0,
      },
      quiz: {
        labelAr: "القدرات العقلية والألعاب الذهنية",
        labelEn: "Cognitive & Brain Training",
        href: "/intelligence/cognitive-abilities",
        count: 0,
        correct: 0,
      },
      competition: {
        labelAr: "محاكي المسابقات",
        labelEn: "Competition Simulator",
        href: "/mental-arithmetic/competition",
        count: 0,
        correct: 0,
      },
    };

    for (const s of effectiveSessions) {
      const key =
        s.type in groups
          ? s.type
          : s.type === "balloon"
          ? "quiz"
          : "quiz";
      groups[key].count += s.totalQuestions || 0;
      groups[key].correct += s.correctAnswers || 0;
    }

    return Object.entries(groups).map(([key, g]) => ({
      key,
      name: isEn ? g.labelEn : g.labelAr,
      href: g.href,
      count: g.count,
      accuracy: g.count > 0 ? Math.round((g.correct / g.count) * 100) : 0,
    }));
  }, [effectiveSessions, isEn]);

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-12">
      {/* Guest Banner */}
      {isGuest && (
        <div className="p-4 sm:p-5 rounded-3xl bg-gradient-to-l from-amber-500/15 via-orange-500/10 to-transparent border border-amber-300/60 dark:border-amber-700/40 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="p-2.5 rounded-2xl bg-amber-500 text-white shrink-0">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <div className="font-black text-slate-900 dark:text-white text-sm">
                {isEn
                  ? "Guest Mode — Local Device Progress Only"
                  : "أنت تتصفح في وضع الضيف (بيانات هذا المتصفح فقط)"}
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                {isEn
                  ? "Create a free account to sync your real statistics and records across all devices."
                  : "أنشئ حساباً مجانياً لمزامنة تقدمك الفعلي وسجلك التدريبي عبر جميع الأجهزة."}
              </p>
            </div>
          </div>
          <Link
            href="/register"
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold shadow-xs shrink-0"
          >
            <UserPlus className="w-4 h-4" />
            <span>{isEn ? "Create Free Account" : "إنشاء حساب مجاني"}</span>
          </Link>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200/80 dark:border-slate-800 pb-6">
        <div>
          <div className="flex items-center gap-2 text-brand-600 dark:text-brand-400 font-bold text-sm mb-1">
            <TrendingUp className="w-4 h-4" />
            <span>{isEn ? "Live Performance Report" : "تقرير الأداء الحي"}</span>
            {loadingCloud && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
            {isEn
              ? `Progress Log: ${studentSummary.name}`
              : `سجل التقدم: ${studentSummary.name}`}
          </h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
            {isEn
              ? "Live accuracy, completed exercises, and weekly training velocity computed from your real sessions."
              : "إحصائيات حقيقية محسوبة مباشرة من جلساتك التدريبية المسجلة في المنصة."}
          </p>
        </div>

        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-sm font-bold shadow-sm transition-colors self-start sm:self-auto"
        >
          <span>{isEn ? "Open Student Dashboard" : "لوحة الطالب الرئيسية"}</span>
          <ArrowUpRight className="w-4 h-4" />
        </Link>
      </div>

      {/* Top Level KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 shadow-xs space-y-2">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold">
              {isEn ? "Total Questions Solved" : "إجمالي المسائل المحلولة"}
            </span>
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="text-3xl font-black text-slate-900 dark:text-white font-mono">
            {studentSummary.totalSolved}
          </div>
          <div className="text-xs text-slate-500 font-medium">
            {effectiveSessions.length}{" "}
            {isEn ? "recorded sessions" : "جلسة تدريبية مسجلة"}
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 shadow-xs space-y-2">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold">
              {isEn ? "Overall Accuracy" : "نسبة الدقة الإجمالية"}
            </span>
            <Target className="w-4 h-4 text-brand-500" />
          </div>
          <div className="text-3xl font-black text-slate-900 dark:text-white font-mono">
            {studentSummary.accuracyRate}%
          </div>
          <div className="text-xs text-brand-600 dark:text-brand-400 font-medium">
            {studentSummary.levelLabel}
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 shadow-xs space-y-2">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold">
              {isEn ? "Avg Response Speed" : "متوسط سرعة الاستجابة"}
            </span>
            <Clock className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-3xl font-black text-slate-900 dark:text-white font-mono">
            {studentSummary.avgSpeedSeconds > 0
              ? `${studentSummary.avgSpeedSeconds} ${isEn ? "sec" : "ث"}`
              : "—"}
          </div>
          <div className="text-xs text-slate-500">
            {isEn ? "Calculated from real timings" : "محسوبة من أوقات الحل الفعلية"}
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 shadow-xs space-y-2">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold">
              {isEn ? "Earned Points" : "النقاط المكتسبة"}
            </span>
            <Award className="w-4 h-4 text-indigo-500" />
          </div>
          <div className="text-3xl font-black text-indigo-600 dark:text-indigo-400 font-mono">
            {studentSummary.points}
          </div>
          <div className="flex items-center gap-1 text-xs text-amber-600 font-semibold">
            <Flame className="w-3.5 h-3.5 fill-amber-500" />
            <span>
              {studentSummary.streakDays} {isEn ? "days streak" : "أيام التزام"}
            </span>
          </div>
        </div>
      </div>

      {/* Main Charts & Skill Matrix */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Weekly Activity Chart */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 shadow-xs space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Calendar className="w-5 h-5 text-brand-500" />
              <span>{isEn ? "Last 7 Days Activity" : "النشاط الفعلي خلال آخر 7 أيام"}</span>
            </h2>
            <span className="text-xs text-slate-400">
              {isEn ? "Real questions/day" : "عدد المسائل/يوم"}
            </span>
          </div>

          <div className="flex items-end justify-between gap-2 h-48 pt-6 border-b border-slate-100 dark:border-slate-800 pb-2">
            {weeklyProgress.map((item, idx) => {
              const heightPct =
                item.problems > 0
                  ? Math.max(12, Math.round((item.problems / maxWeeklyProblems) * 100))
                  : 4;
              return (
                <div key={idx} className="flex flex-col items-center gap-2 flex-1">
                  <div className="w-full flex flex-col items-center justify-end h-32">
                    <span className="text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
                      {item.problems}
                    </span>
                    <div
                      className={`w-full max-w-[32px] rounded-t-xl transition-all duration-500 ${
                        item.problems > 0
                          ? "bg-gradient-to-t from-brand-600 to-brand-400"
                          : "bg-slate-200 dark:bg-slate-800"
                      }`}
                      style={{ height: `${heightPct}%` }}
                    />
                  </div>
                  <span className="text-xs font-medium text-slate-500">{item.day}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Module Breakdown */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 shadow-xs space-y-5">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Brain className="w-5 h-5 text-purple-500" />
            <span>{isEn ? "Training Modules Summary" : "ملخص أدائك حسب الأقسام"}</span>
          </h2>

          <div className="space-y-4">
            {moduleBreakdown.map((m) => (
              <div key={m.key} className="space-y-1.5">
                <div className="flex items-center justify-between text-sm">
                  <Link
                    href={m.href}
                    className="font-bold text-slate-800 dark:text-slate-200 hover:text-brand-600 transition-colors"
                  >
                    {m.name}
                  </Link>
                  <span className="font-mono text-xs font-bold text-slate-500 dark:text-slate-400">
                    {m.count} {isEn ? "Q" : "مسألة"} •{" "}
                    <span className="text-brand-600 dark:text-brand-400">
                      {m.accuracy}%
                    </span>
                  </span>
                </div>
                <div className="h-2.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-brand-500 to-indigo-500 rounded-full transition-all duration-500"
                    style={{ width: `${m.count > 0 ? Math.max(6, m.accuracy) : 0}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          {effectiveSessions.length === 0 && (
            <div className="p-4 rounded-2xl bg-brand-50 dark:bg-brand-950/30 border border-brand-200/70 dark:border-brand-800/50 flex items-center justify-between gap-3">
              <div className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-2">
                <Zap className="w-4 h-4 text-amber-500 shrink-0" />
                <span>
                  {isEn
                    ? "Start your first training session to populate live charts!"
                    : "ابدأ أول جلسة تدريبية لتظهر رسومك وإحصائياتك الفعلية هنا مباشرة."}
                </span>
              </div>
              <Link
                href="/mental-arithmetic"
                className="px-3 py-1.5 rounded-xl bg-brand-600 text-white text-xs font-bold shrink-0"
              >
                {isEn ? "Train Now" : "ابدأ الآن"}
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
