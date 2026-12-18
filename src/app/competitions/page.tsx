"use client";

import React, { useState, useEffect, useCallback, useMemo } from "react";
import Link from "next/link";
import {
  Trophy,
  Calendar,
  MapPin,
  Users,
  Gift,
  ShieldCheck,
  Sparkles,
  CheckCircle2,
  X,
  Send,
  Zap,
  Brain,
  ArrowLeft,
  Clock,
  GraduationCap,
  Award,
  Copy,
  Check,
  Loader2,
  User,
  Phone,
  Building2,
  Settings,
  UserPlus,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import { useAuth } from "@/context/AuthContext";
import {
  COUNTRIES_WITH_GOVERNORATES,
  getExtendedProfile,
  getVerifiedTrainersForDirectory,
  fetchApprovedDirectoryFromCloud,
  type ExtendedUserProfile,
} from "@/lib/platform-store";
import { getSupabaseClient } from "@/lib/supabase/client";
import {
  DEFAULT_COMPETITION_TRACKS,
  type AnnouncedCompetition,
  type CompetitionRegistration,
} from "@/lib/supabase/cloud-store-helper";
import StudentLevelSelector, {
  isKnownStudentLevel,
} from "@/components/ui/StudentLevelSelector";

function buildTrackCompetition(id: string, title: string): AnnouncedCompetition {
  const now = new Date().toISOString();
  return {
    id,
    title,
    description:
      "سجّل بياناتك الآن للمشاركة في البطولات والمسابقات القادمة، وستصل معلوماتك مباشرةً إلى إدارة المنصة واللجنة المنظمة.",
    category: "المسابقات العامة",
    mode: "أونلاين / حضوري",
    location: "عبر منصة SUPER MIND / المراكز المعتمدة",
    eventDate: "",
    targetGrades: "جميع الفئات والأعمار",
    prizes: "شهادات مشاركة وكؤوس وجوائز للمتفوقين",
    registrationOpen: true,
    isActive: true,
    createdAt: now,
    updatedAt: now,
  };
}

const GRADE_OPTIONS = [
  "الروضة / التمهيدي",
  "الأول الابتدائي",
  "الثاني الابتدائي",
  "الثالث الابتدائي",
  "الرابع الابتدائي",
  "الخامس الابتدائي",
  "السادس الابتدائي",
  "الأول المتوسط",
  "الثاني المتوسط",
  "الثالث المتوسط",
  "الرابع الإعدادي",
  "الخامس الإعدادي",
  "السادس الإعدادي",
  "فئة المدربين / المفتوحة",
];

export default function CompetitionsHubPage() {
  const { language, playFx } = useApp();
  const { user, profile, role } = useAuth();
  const isEn = language === "en";

  const [announced, setAnnounced] = useState<AnnouncedCompetition[]>([]);
  const [loading, setLoading] = useState(true);

  // Registration modal state
  const [selectedComp, setSelectedComp] = useState<AnnouncedCompetition | null>(
    null
  );
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [age, setAge] = useState("");
  const [gradeLevel, setGradeLevel] = useState(GRADE_OPTIONS[2]);
  const [studentLevel, setStudentLevel] = useState("");
  const [country, setCountry] = useState("العراق");
  const [governorate, setGovernorate] = useState("الأنبار");
  const [schoolOrCenter, setSchoolOrCenter] = useState("");
  const [availableTrainers, setAvailableTrainers] = useState<ExtendedUserProfile[]>([]);
  const [trainerChoice, setTrainerChoice] = useState("");
  const [trainerName, setTrainerName] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [regError, setRegError] = useState<string | null>(null);
  const [ticket, setTicket] = useState<{
    registration: CompetitionRegistration;
    duplicate?: boolean;
  } | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);

  const loadAnnounced = useCallback(async () => {
    setLoading(true);
    try {
      const resp = await fetch("/api/announced-competitions", {
        cache: "no-store",
      });
      if (resp.ok) {
        const data = (await resp.json()) as {
          competitions?: AnnouncedCompetition[];
        };
        setAnnounced(Array.isArray(data.competitions) ? data.competitions : []);
      }
    } catch {
      // keep empty on network error
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAnnounced();
    setAvailableTrainers(getVerifiedTrainersForDirectory());
    fetchApprovedDirectoryFromCloud().then(({ trainers }) => {
      if (trainers && trainers.length > 0) {
        setAvailableTrainers(trainers);
      }
    });
  }, [loadAnnounced]);

  const openRegistration = (comp: AnnouncedCompetition) => {
    playFx("modal_open");
    setSelectedComp(comp);
    setRegError(null);
    setTicket(null);
    if (user?.id) {
      const ext = getExtendedProfile(user.id);
      if (ext?.name && ext.name !== "مستخدم جديد") setFullName(ext.name);
      if (ext?.phone) setPhone(ext.phone);
      if (ext?.country && COUNTRIES_WITH_GOVERNORATES[ext.country]) {
        setCountry(ext.country);
      }
      if (ext?.governorate) setGovernorate(ext.governorate);
      if (ext?.trainerName) {
        const matched = availableTrainers.find(
          (t) =>
            t.id === ext.trainerId ||
            t.name === ext.trainerName ||
            (ext.trainerName?.includes("قتادة") && t.id === "trainer-qatada")
        );
        if (matched) {
          setTrainerChoice(matched.id);
          setTrainerName(
            matched.id === "trainer-qatada"
              ? `المشرف العام: ${matched.name}`
              : matched.name
          );
        } else {
          setTrainerChoice("custom");
          setTrainerName(ext.trainerName);
        }
      }
      if (isKnownStudentLevel(ext?.currentLevel)) {
        setStudentLevel(ext.currentLevel);
      }
    } else if (profile?.name && profile.name !== "مستخدم جديد") {
      setFullName(profile.name);
    }
  };

  const handleSubmitReg = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedComp) return;
    setRegError(null);

    if (fullName.trim().length < 3) {
      setRegError("يرجى كتابة الاسم الثلاثي الكامل للمتسابق.");
      return;
    }
    const cleanDigits = phone
      .replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)))
      .replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)))
      .replace(/[^0-9]/g, "");
    if (cleanDigits.length < 8) {
      setRegError("يرجى إدخال رقم هاتف / واتساب صحيح للتواصل وتأكيد المشاركة.");
      return;
    }
    if (!isKnownStudentLevel(studentLevel)) {
      setRegError(
        "يرجى تحديد مستوى الطالب (اختيار مرتبة أو قاعدة واحدة على الأقل)."
      );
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

      const resp = await fetch("/api/announced-competitions/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          competitionId: selectedComp.id,
          fullName: fullName.trim(),
          phone: phone.trim(),
          age: age ? Number(age) : null,
          gradeLevel,
          studentLevel,
          country,
          governorate,
          schoolOrCenter: schoolOrCenter.trim(),
          trainerName: trainerName.trim(),
          notes: notes.trim(),
        }),
      });
      const data = (await resp.json()) as {
        ok?: boolean;
        duplicate?: boolean;
        registration?: CompetitionRegistration;
        error?: string;
      };
      if (!resp.ok || !data.ok || !data.registration) {
        setRegError(data.error || "تعذر إتمام التسجيل، يرجى المحاولة مجدداً.");
        playFx("wrong");
        return;
      }

      playFx("fanfare");
      setTicket({
        registration: data.registration,
        duplicate: data.duplicate,
      });
      loadAnnounced();
    } catch {
      setRegError("حدث خطأ في الاتصال بالخادم، حاول مرة أخرى.");
      playFx("wrong");
    } finally {
      setSubmitting(false);
    }
  };

  const permanentCompetitions = [
    {
      href: "/mental-arithmetic/competition",
      icon: Zap,
      badge: isEn ? "Solo Speed" : "مسابقة فردية سريعة ⚡",
      title: isEn
        ? "Mental Arithmetic Speed Championship"
        : "مسابقة السرعة الفردية في الحساب الذهني",
      description: isEn
        ? "Simulate real national & international Soroban & Flash Anzan tournaments with customizable timing, multi-digit levels, and instant accuracy scoring."
        : "محاكي البطولات الرسمية للحساب الذهني والفلاش أنزان؛ اختبر سرعتك ودقتك مع توقيت تنازلي حقيقي ومستويات متعددة من الآحاد حتى المئات وقواعد المكملات.",
      specs: [
        "تحكم كامل بعدد الأسئلة وسرعة العرض والوقت",
        "احتساب فوري لنسبة الدقة ومتوسط سرعة الاستجابة",
        "مناسبة لتأهيل الأبطال قبل البطولات الحضورية",
      ],
      cta: "دخول مسابقة السرعة",
      trackId: "mental_arithmetic_champ",
      gradient:
        "from-amber-50 via-white to-orange-50 dark:from-[#2B2014] dark:via-[#1C1838] dark:to-[#291B12] border-amber-300/80 dark:border-amber-700/50",
      btnClass: "clay-btn-amber text-slate-950",
    },
    {
      href: "/mental-arithmetic/teams-battle",
      icon: Users,
      badge: isEn ? "Live Classroom Arena" : "تحدي جماعي مباشر 🤝",
      title: isEn
        ? "Teams Battle Arena (Head-to-Head)"
        : "حلبة تحدي الفرق المباشر (Team Battle)",
      description: isEn
        ? "Split classrooms or academies into two competing teams on a shared screen or projector with live buzzer points and celebration effects."
        : "بيئة تنافسية حماسية لقاعات التدريب والشاشات الذكية والمدارس، حيث يتنافس فريقان وجهاً لوجه على الإجابة الأسرع بنقاط تفاعلية مباشرة.",
      specs: [
        "شاشة مزدوجة تفاعلية لفريقين (البطل أ vs البطل ب)",
        "مؤثرات صوتية وبصرية تفاعلية وتشجيعية",
        "مثالية للفعاليات المدرسية والأكاديميات والبطولات الصفية",
      ],
      cta: "بدء تحدي الفرق",
      trackId: "teams_battle_champ",
      gradient:
        "from-indigo-50 via-white to-purple-50 dark:from-[#1D1C42] dark:via-[#181634] dark:to-[#251A48] border-brand-300/80 dark:border-brand-700/50",
      btnClass: "clay-btn-purple text-white",
    },
    {
      href: "/intelligence/cognitive-abilities",
      icon: Brain,
      badge: isEn ? "6 Official Levels" : "أولمبياد 6 مستويات دراسية 🧠",
      title: isEn
        ? "Kangaroo International Math Olympiad (Levels 1–6)"
        : "أولمبياد الكانجارو وتنمية القدرات (6 مستويات)",
      description: isEn
        ? "Comprehensive Kangaroo training covering Grades 1 to 12 with official problem banks, dynamic visuals, 3/4/5-point tiers, and step-by-step explanations."
        : "بنك تدريبي ضخم يضم مئات القوالب الرسمية المتجددة لجميع الصفوف من الأول الابتدائي حتى السادس الإعدادي وفق نظام النقاط الرسمي (3 و4 و5 نقاط) مع شرح تفصيلي.",
      specs: [
        "مستوى 1 و2: 24 سؤالاً (96 نقطة) • مستوى 3 إلى 6: 30 سؤالاً (120 نقطة)",
        "وضع الاختبار الموقوت + وضع التدريب الحر مع التلميحات",
        "رسومات هندسية ومنطقية تفاعلية متجددة في كل محاولة",
      ],
      cta: "دخول أولمبياد القدرات",
      trackId: "kangaroo_olympiad",
      gradient:
        "from-emerald-50 via-white to-teal-50 dark:from-[#132B26] dark:via-[#181B36] dark:to-[#112622] border-emerald-300/80 dark:border-emerald-700/50",
      btnClass: "clay-btn-purple !from-emerald-600 !to-teal-700 text-white",
    },
    {
      href: "/dashboard",
      icon: Award,
      badge: isEn ? "Leaderboard & Assignments" : "التحديات ولوحة الشرف 🏅",
      title: isEn
        ? "Official Portal Challenges & Homework"
        : "مسابقات البوابة الرسمية ولوحة الشرف",
      description: isEn
        ? "Participate in scheduled digital competitions published by SUPER MIND administration & verified coaches directly inside your student dashboard."
        : "شارك في الاختبارات والمسابقات الإلكترونية الموجهة من إدارة المنصة ومدربك المعتمد مع تسجيل الترتيب الرسمي في لوحة المتصدرين.",
      specs: [
        "تنبيهات فورية داخل الحساب عند إطلاق أي تحدٍ جديد",
        "حفظ تلقائي للدرجة والزمن في سجل الطالب ولوحة الشرف",
        "عرض تفصيلي لنتيجة كل سؤال وإمكانية المراجعة",
      ],
      cta: "افتح بوابة الطالب",
      trackId: "general_competitions",
      gradient:
        "from-sky-50 via-white to-blue-50 dark:from-[#13233C] dark:via-[#181A36] dark:to-[#101F35] border-sky-300/80 dark:border-sky-700/50",
      btnClass: "clay-btn-purple !from-sky-600 !to-blue-700 text-white",
    },
  ];

  const availableTrackChoices = useMemo(() => {
    const map = new Map<string, AnnouncedCompetition>();
    announced
      .filter((c) => c.registrationOpen && c.isActive)
      .forEach((c) => map.set(c.id, c));
    Object.values(DEFAULT_COMPETITION_TRACKS).forEach((t) => {
      if (!map.has(t.id)) {
        map.set(t.id, buildTrackCompetition(t.id, t.title));
      }
    });
    return Array.from(map.values());
  }, [announced]);

  const primaryQuickComp =
    announced.find((c) => c.registrationOpen && c.isActive) ||
    buildTrackCompetition(
      DEFAULT_COMPETITION_TRACKS.general_competitions.id,
      DEFAULT_COMPETITION_TRACKS.general_competitions.title
    );

  const govOptions =
    COUNTRIES_WITH_GOVERNORATES[country] || ["مدينة أخرى"];

  return (
    <div
      className="min-h-screen bg-[#F7F5FE] dark:bg-[#100F24] pb-24 pt-6 sm:pt-10 px-4 sm:px-6 lg:px-8"
      dir="rtl"
    >
      <div className="max-w-7xl mx-auto space-y-10">
        {/* Hero Banner */}
        <section className="clay-banner-lavender relative overflow-hidden p-6 sm:p-10 text-white rounded-[2.5rem] shadow-2xl">
          <div className="absolute -top-20 -left-20 w-72 h-72 rounded-full bg-amber-300/20 blur-3xl pointer-events-none" />
          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-3.5 max-w-3xl">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/20 border border-white/30 text-amber-300 text-xs sm:text-sm font-black shadow-sm">
                <Trophy className="w-4 h-4" />
                <span>
                  {isEn
                    ? "SUPER MIND Official Competitions Hub"
                    : "قسم المسابقات والبطولات الرسمية • SUPER MIND"}
                </span>
              </div>

              <h1 className="text-2xl sm:text-4xl lg:text-5xl font-black leading-tight">
                {isEn
                  ? "Competitions, Championships & Registration"
                  : "المسابقات والبطولات التنافسية والتسجيل الرسمي"}
              </h1>

              <p className="text-sm sm:text-base text-white/90 leading-relaxed max-w-2xl">
                {isEn
                  ? "Explore active competition arenas, check full event rules, and register directly whenever a new championship is announced."
                  : "تعرّف على جميع المسابقات المتاحة في منصة العقل الخارق، وسجّل اسمك ومعلوماتك مباشرةً في البطولات الرسمية المُعلَن عنها حضورياً أو أونلاين."}
              </p>
            </div>

            <div className="flex flex-col sm:flex-row lg:flex-col gap-3 shrink-0">
              <button
                type="button"
                onClick={() => openRegistration(primaryQuickComp)}
                className="clay-btn-amber px-6 py-4 rounded-2xl text-sm sm:text-base font-black text-slate-950 inline-flex items-center justify-center gap-2.5 shadow-xl transition-transform active:scale-95"
              >
                <UserPlus className="w-5 h-5" />
                <span>
                  {isEn
                    ? "Register for Competitions"
                    : "📝 سجّل للمشاركة في المسابقات الآن"}
                </span>
              </button>

              {(role === "admin" || role === "trainer") && (
                <Link
                  href="/mental-arithmetic/competition-timer"
                  onClick={() => playFx("pop")}
                  className="px-4 py-3 rounded-2xl bg-white/15 hover:bg-white/25 border border-white/30 text-white text-xs font-black inline-flex items-center justify-center gap-2 transition-colors"
                >
                  <Clock className="w-4 h-4" />
                  <span>⏱️ مؤقت المسابقة المباشر والترتيب</span>
                </Link>
              )}

              {role === "admin" && (
                <Link
                  href="/admin?tab=competitions"
                  onClick={() => playFx("pop")}
                  className="px-4 py-3 rounded-2xl bg-white/15 hover:bg-white/25 border border-white/30 text-white text-xs font-black inline-flex items-center justify-center gap-2 transition-colors"
                >
                  <Settings className="w-4 h-4" />
                  <span>إدارة الإعلانات والمسجلين (الأدمن)</span>
                </Link>
              )}
            </div>
          </div>
        </section>

        {/* SECTION 1: ANNOUNCED COMPETITIONS & PUBLIC REGISTRATION */}
        <section className="space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-black text-amber-600 dark:text-amber-400 mb-1">
                <Sparkles className="w-4 h-4" />
                <span>التسجيل المباشر للبطولات</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-[#1E1B3A] dark:text-white">
                📢 التسجيل في المسابقات والبطولات الرسمية
              </h2>
            </div>

            <span className="clay-pill px-4 py-1.5 text-xs font-black text-emerald-700 dark:text-emerald-300 self-start sm:self-auto">
              {loading
                ? "جاري التحقق من الإعلانات..."
                : announced.length > 0
                ? `${announced.length} مسابقة مُعلنة للتسجيل`
                : "التسجيل مفتوح للطلبة الآن ✅"}
            </span>
          </div>

          {loading ? (
            <div className="clay-card p-10 text-center flex flex-col items-center gap-3 text-slate-500">
              <Loader2 className="w-7 h-7 animate-spin text-brand-600" />
              <span className="text-sm font-bold">
                جاري تحميل تفاصيل المسابقات المعلنة...
              </span>
            </div>
          ) : announced.length === 0 ? (
            <div className="clay-card p-6 sm:p-9 rounded-[2rem] bg-gradient-to-br from-amber-50/90 via-white to-brand-50/70 dark:from-[#241E46] dark:via-[#1B1839] dark:to-[#1F1A3F] border-2 border-amber-400/70 dark:border-amber-500/40 shadow-xl space-y-6">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
                <div className="flex items-start gap-4">
                  <div className="w-14 h-14 rounded-2xl bg-amber-100 dark:bg-amber-950/70 text-amber-600 dark:text-amber-300 flex items-center justify-center shrink-0 shadow-sm">
                    <UserPlus className="w-7 h-7" />
                  </div>
                  <div className="space-y-1.5">
                    <span className="inline-flex items-center gap-1.5 text-xs font-black px-3 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>متاح للتسجيل الإلكتروني المباشر</span>
                    </span>
                    <h3 className="text-lg sm:text-2xl font-black text-[#1E1B3A] dark:text-white">
                      التسجيل للمشاركة في مسابقات وبطولات SUPER MIND مفتوح الآن!
                    </h3>
                    <p className="text-xs sm:text-sm text-[#5E5985] dark:text-[#BEB9E2] max-w-2xl leading-relaxed">
                      يمكن للطلبة تسجيل أسمائهم ومعلوماتهم مباشرةً للمشاركة في المسابقات والبطولات القادمة، أو اختيار المسار التنافسي المفضّل أدناه ليصل تسجيلك فوراً إلى إدارة المنصة.
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => openRegistration(primaryQuickComp)}
                  className="clay-btn-amber px-6 py-4 rounded-2xl text-sm sm:text-base font-black text-slate-950 inline-flex items-center justify-center gap-2 shrink-0 shadow-lg transition-transform active:scale-95"
                >
                  <UserPlus className="w-5 h-5" />
                  <span>سجّل اسمك ومعلوماتك الآن</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2 border-t border-amber-200/70 dark:border-white/10">
                {Object.values(DEFAULT_COMPETITION_TRACKS).map((track) => (
                  <button
                    key={track.id}
                    type="button"
                    onClick={() =>
                      openRegistration(
                        buildTrackCompetition(track.id, track.title)
                      )
                    }
                    className="p-3.5 rounded-2xl bg-white/90 dark:bg-slate-900/70 hover:bg-amber-50 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-amber-400 text-right transition-all flex items-center justify-between gap-2 group shadow-sm"
                  >
                    <span className="text-xs font-black text-[#1E1B3A] dark:text-white leading-snug">
                      {track.title}
                    </span>
                    <span className="text-[11px] font-black text-brand-600 dark:text-amber-300 shrink-0 group-hover:translate-x-[-2px] transition-transform">
                      سجّل ←
                    </span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {announced.map((comp) => (
                <div
                  key={comp.id}
                  className="clay-card p-6 sm:p-7 rounded-[2rem] bg-white dark:bg-[#1B1839] border-2 border-amber-400/70 dark:border-amber-500/50 shadow-xl flex flex-col justify-between gap-5"
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <span className="px-3 py-1 rounded-full bg-brand-100 dark:bg-brand-900/60 text-brand-800 dark:text-brand-200 text-xs font-black">
                        {comp.category}
                      </span>

                      <span
                        className={`px-3 py-1 rounded-full text-xs font-black inline-flex items-center gap-1.5 ${
                          comp.registrationOpen
                            ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300"
                            : "bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300"
                        }`}
                      >
                        <span
                          className={`w-2 h-2 rounded-full ${
                            comp.registrationOpen
                              ? "bg-emerald-500 animate-pulse"
                              : "bg-slate-500"
                          }`}
                        />
                        {comp.registrationOpen
                          ? "التسجيل مفتوح الآن ✅"
                          : "التسجيل مغلق 🔒"}
                      </span>
                    </div>

                    <div>
                      <h3 className="text-xl sm:text-2xl font-black text-[#1E1B3A] dark:text-white leading-snug">
                        {comp.title}
                      </h3>
                      {comp.description && (
                        <p className="text-xs sm:text-sm text-[#5E5985] dark:text-[#C5BFEE] mt-2 leading-relaxed">
                          {comp.description}
                        </p>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs font-bold">
                      {comp.eventDate && (
                        <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200/70 dark:border-white/10 flex items-center gap-2">
                          <Calendar className="w-4 h-4 text-brand-600 shrink-0" />
                          <span>الموعد: {comp.eventDate}</span>
                        </div>
                      )}
                      {comp.registrationDeadline && (
                        <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200/70 dark:border-white/10 flex items-center gap-2">
                          <Clock className="w-4 h-4 text-rose-500 shrink-0" />
                          <span>آخر موعد للتسجيل: {comp.registrationDeadline}</span>
                        </div>
                      )}
                      <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200/70 dark:border-white/10 flex items-center gap-2">
                        <MapPin className="w-4 h-4 text-emerald-600 shrink-0" />
                        <span>
                          {comp.mode}
                          {comp.location ? ` — ${comp.location}` : ""}
                        </span>
                      </div>
                      {comp.targetGrades && (
                        <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200/70 dark:border-white/10 flex items-center gap-2">
                          <GraduationCap className="w-4 h-4 text-amber-600 shrink-0" />
                          <span>الفئات: {comp.targetGrades}</span>
                        </div>
                      )}
                    </div>

                    {comp.prizes && (
                      <div className="p-3.5 rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/50 text-xs font-bold text-amber-900 dark:text-amber-200 flex items-start gap-2">
                        <Gift className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                        <span>الجوائز والمزايا: {comp.prizes}</span>
                      </div>
                    )}

                    {comp.rules && (
                      <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-white/5 border border-slate-200/70 dark:border-white/10 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                        <strong className="text-slate-900 dark:text-white">
                          شروط وتعليمات المسابقة:
                        </strong>{" "}
                        {comp.rules}
                      </div>
                    )}
                  </div>

                  <div className="pt-3 border-t border-slate-200/70 dark:border-white/10 flex items-center justify-between gap-3 flex-wrap">
                    <span className="text-xs font-extrabold text-slate-500 dark:text-slate-400">
                      👥 عدد المسجلين حتى الآن:{" "}
                      <strong className="text-brand-600 dark:text-brand-300 font-mono">
                        {comp.registrationsCount ?? 0}
                      </strong>
                    </span>

                    {comp.registrationOpen ? (
                      <button
                        type="button"
                        onClick={() => openRegistration(comp)}
                        className="clay-btn-purple px-6 py-3 rounded-2xl text-xs sm:text-sm font-black inline-flex items-center gap-2 shadow-lg hover:scale-[1.02] active:scale-95 transition-all"
                      >
                        <Send className="w-4 h-4" />
                        <span>سجّل الآن في المسابقة</span>
                      </button>
                    ) : (
                      <span className="px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-500 text-xs font-black">
                        تم إغلاق التسجيل لهذه البطولة
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* SECTION 2: DETAILS OF EXISTING PLATFORM COMPETITIONS */}
        <section className="space-y-5 pt-2">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-black text-brand-600 dark:text-brand-300 mb-1">
              <Trophy className="w-4 h-4" />
              <span>ساحات التنافس والتدريب المتاحة يومياً</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-[#1E1B3A] dark:text-white">
              🏆 تفاصيل المسابقات الدائمة في المنصة
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {permanentCompetitions.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.href}
                  className={`clay-card p-6 sm:p-7 rounded-[2rem] border-2 bg-gradient-to-br ${item.gradient} flex flex-col justify-between gap-5 shadow-lg hover:-translate-y-1 transition-all`}
                >
                  <div className="space-y-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="w-12 h-12 rounded-2xl bg-white dark:bg-white/10 shadow-sm border border-black/5 dark:border-white/15 flex items-center justify-center text-brand-600 dark:text-brand-300">
                        <Icon className="w-6 h-6" />
                      </span>
                      <span className="clay-pill px-3 py-1 text-xs font-black text-[#1E1B3A] dark:text-white">
                        {item.badge}
                      </span>
                    </div>

                    <h3 className="text-lg sm:text-xl font-black text-[#1E1B3A] dark:text-white">
                      {item.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-[#554E82] dark:text-[#CFC9F5] leading-relaxed">
                      {item.description}
                    </p>

                    <ul className="space-y-2 pt-1">
                      {item.specs.map((sp, i) => (
                        <li
                          key={i}
                          className="flex items-start gap-2 text-xs font-bold text-[#3B3561] dark:text-[#E5E1FA]"
                        >
                          <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                          <span>{sp}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-2.5">
                    <Link
                      href={item.href}
                      onClick={() => playFx("pop")}
                      className={`${item.btnClass} flex-1 py-3.5 px-5 rounded-2xl text-xs sm:text-sm font-black inline-flex items-center justify-between shadow-md`}
                    >
                      <span>{item.cta}</span>
                      <ArrowLeft className="w-4 h-4" />
                    </Link>

                    <button
                      type="button"
                      onClick={() => {
                        const track =
                          DEFAULT_COMPETITION_TRACKS[item.trackId] ||
                          DEFAULT_COMPETITION_TRACKS.general_competitions;
                        openRegistration(
                          buildTrackCompetition(track.id, track.title)
                        );
                      }}
                      className="py-3.5 px-4 rounded-2xl bg-white/90 hover:bg-white dark:bg-slate-900/80 dark:hover:bg-slate-900 border-2 border-brand-300 dark:border-brand-700 text-[#1E1B3A] dark:text-white text-xs font-black inline-flex items-center justify-center gap-1.5 shadow-sm transition-all shrink-0"
                    >
                      <UserPlus className="w-4 h-4 text-brand-600 dark:text-amber-300" />
                      <span>سجّل للمشاركة</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

      </div>

      {/* REGISTRATION MODAL */}
      {selectedComp && (
        <div
          className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-sm overflow-y-auto"
          onClick={() => setSelectedComp(null)}
        >
          <div
            className="w-full max-w-xl bg-white dark:bg-[#1B1839] rounded-[2rem] border-2 border-brand-500/40 shadow-2xl overflow-hidden my-6"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="bg-gradient-to-l from-brand-700 via-indigo-700 to-purple-800 text-white p-5 sm:p-6 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-11 h-11 rounded-2xl bg-white/15 border border-white/25 flex items-center justify-center shrink-0">
                  <Trophy className="w-6 h-6 text-amber-300" />
                </div>
                <div className="min-w-0">
                  <div className="text-[11px] font-bold text-amber-200">
                    نموذج التسجيل الرسمي في المسابقة
                  </div>
                  <h3 className="text-base sm:text-lg font-black truncate">
                    {selectedComp.title}
                  </h3>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSelectedComp(null)}
                className="w-9 h-9 rounded-xl bg-white/15 hover:bg-white/25 flex items-center justify-center shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {ticket ? (
              <div className="p-6 sm:p-8 text-center space-y-5">
                <div className="w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-950/70 text-emerald-600 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-10 h-10" />
                </div>

                <div className="space-y-1.5">
                  <h4 className="text-xl font-black text-slate-900 dark:text-white">
                    {ticket.duplicate
                      ? "تم العثور على تسجيلك السابق بنجاح!"
                      : "تم تسجيلك في المسابقة بنجاح! 🎉"}
                  </h4>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                    وصلت بياناتك الآن إلى إدارة المسابقة في منصة العقل الخارق. احتفظ برقم التذكرة أدناه للمراجعة.
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-brand-50 dark:bg-brand-950/50 border-2 border-brand-200 dark:border-brand-800 space-y-2">
                  <div className="text-xs font-bold text-slate-500 dark:text-slate-400">
                    رقم تذكرة المشاركة:
                  </div>
                  <div className="flex items-center justify-center gap-2">
                    <span className="text-2xl font-black font-mono text-brand-700 dark:text-brand-300 tracking-wider">
                      {ticket.registration.registrationCode}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard.writeText(
                          ticket.registration.registrationCode
                        );
                        setCopiedCode(true);
                        setTimeout(() => setCopiedCode(false), 2000);
                      }}
                      className="p-1.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-200"
                      title="نسخ رمز التذكرة"
                    >
                      {copiedCode ? (
                        <Check className="w-4 h-4 text-emerald-600" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                  {(ticket.registration.fullName || fullName.trim()) && (
                    <div className="text-xs text-slate-600 dark:text-slate-300 font-bold">
                      المتسابق: {ticket.registration.fullName || fullName.trim()}
                      {ticket.registration.governorate ? ` • ${ticket.registration.governorate}` : ""}
                    </div>
                  )}
                  {ticket.registration.studentLevel && (
                    <div className="text-xs text-brand-700 dark:text-amber-300 font-black">
                      المستوى: {ticket.registration.studentLevel}
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedComp(null)}
                  className="clay-btn-purple w-full py-3 rounded-2xl font-black text-sm"
                >
                  حسناً، إغلاق
                </button>
              </div>
            ) : (
              <form
                onSubmit={handleSubmitReg}
                className="p-5 sm:p-6 space-y-4 max-h-[78vh] overflow-y-auto"
              >
                {regError && (
                  <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-xs font-bold text-rose-700 dark:text-rose-300">
                    {regError}
                  </div>
                )}

                <div className="space-y-1.5">
                  <label className="text-xs font-black text-slate-700 dark:text-slate-200 block">
                    المسابقة / المسار المطلوب المشاركة فيه <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={selectedComp.id}
                    onChange={(e) => {
                      const next = availableTrackChoices.find(
                        (c) => c.id === e.target.value
                      );
                      if (next) setSelectedComp(next);
                    }}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-bold text-slate-900 dark:text-white focus:ring-2 focus:ring-brand-500 focus:outline-none"
                  >
                    {availableTrackChoices.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.title}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-black text-slate-700 dark:text-slate-200 block">
                    الاسم الثلاثي الكامل للمتسابق <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="مثال: علي حيدر محمد"
                      className="w-full pr-10 pl-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-bold text-slate-900 dark:text-white focus:ring-2 focus:ring-brand-500 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <label className="text-xs font-black text-slate-700 dark:text-slate-200 block">
                      رقم الهاتف (واتساب) <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <Phone className="w-4 h-4 text-emerald-500 absolute right-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="tel"
                        required
                        dir="ltr"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="0780XXXXXXX"
                        className="w-full pr-10 pl-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-mono text-right text-slate-900 dark:text-white focus:ring-2 focus:ring-brand-500 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-black text-slate-700 dark:text-slate-200 block">
                      العمر (بالسنوات)
                    </label>
                    <input
                      type="number"
                      min={4}
                      max={60}
                      value={age}
                      onChange={(e) => setAge(e.target.value)}
                      placeholder="مثال: 10"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-bold text-slate-900 dark:text-white focus:ring-2 focus:ring-brand-500 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="space-y-1.5">
                    <label className="text-xs font-black text-slate-700 dark:text-slate-200 block">
                      الصف / الفئة الدراسية
                    </label>
                    <select
                      value={gradeLevel}
                      onChange={(e) => setGradeLevel(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs sm:text-sm font-bold text-slate-900 dark:text-white focus:ring-2 focus:ring-brand-500 focus:outline-none"
                    >
                      {GRADE_OPTIONS.map((g) => (
                        <option key={g} value={g}>
                          {g}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-black text-slate-700 dark:text-slate-200 block">
                      الدولة
                    </label>
                    <select
                      value={country}
                      onChange={(e) => {
                        const c = e.target.value;
                        setCountry(c);
                        const list = COUNTRIES_WITH_GOVERNORATES[c] || ["مدينة أخرى"];
                        setGovernorate(c === "العراق" ? "الأنبار" : list[0]);
                      }}
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs sm:text-sm font-bold text-slate-900 dark:text-white focus:ring-2 focus:ring-brand-500 focus:outline-none"
                    >
                      {Object.keys(COUNTRIES_WITH_GOVERNORATES).map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-black text-slate-700 dark:text-slate-200 block">
                      المحافظة / المدينة
                    </label>
                    <select
                      value={governorate}
                      onChange={(e) => setGovernorate(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs sm:text-sm font-bold text-slate-900 dark:text-white focus:ring-2 focus:ring-brand-500 focus:outline-none"
                    >
                      {govOptions.map((g) => (
                        <option key={g} value={g}>
                          {g}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <StudentLevelSelector
                  value={studentLevel}
                  onChange={setStudentLevel}
                  required
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <label className="text-xs font-black text-slate-700 dark:text-slate-200 block">
                      المدرسة / المركز التدريبي (اختياري)
                    </label>
                    <div className="relative">
                      <Building2 className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={schoolOrCenter}
                        onChange={(e) => setSchoolOrCenter(e.target.value)}
                        placeholder="اسم المدرسة أو الأكاديمية"
                        className="w-full pr-10 pl-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-bold text-slate-900 dark:text-white focus:ring-2 focus:ring-brand-500 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-black text-slate-700 dark:text-slate-200 block">
                      المدرب المشرف (اختياري)
                    </label>
                    <select
                      value={trainerChoice}
                      onChange={(e) => {
                        const val = e.target.value;
                        setTrainerChoice(val);
                        if (!val) {
                          setTrainerName("");
                        } else if (val === "self") {
                          setTrainerName("تدريب ذاتي / بدون مدرب");
                        } else if (val === "custom") {
                          setTrainerName("");
                        } else {
                          const tr = availableTrainers.find((t) => t.id === val);
                          setTrainerName(
                            tr
                              ? tr.id === "trainer-qatada"
                                ? `المشرف العام: ${tr.name}`
                                : tr.name
                              : ""
                          );
                        }
                      }}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs sm:text-sm font-bold text-slate-900 dark:text-white focus:ring-2 focus:ring-brand-500 focus:outline-none"
                    >
                      <option value="">— اختر المدرب المشرف —</option>
                      {availableTrainers.map((tr) => (
                        <option key={tr.id} value={tr.id}>
                          {tr.id === "trainer-qatada"
                            ? `المشرف العام: ${tr.name} (${tr.governorate || "الأنبار"})`
                            : `${tr.name} (${tr.governorate || "العراق"})`}
                        </option>
                      ))}
                      <option value="self">تدريب ذاتي / بدون مدرب</option>
                      <option value="custom">مدرب آخر (اكتب اسمه يدوياً)...</option>
                    </select>

                    {trainerChoice === "custom" && (
                      <input
                        type="text"
                        value={trainerName}
                        onChange={(e) => setTrainerName(e.target.value)}
                        placeholder="اكتب اسم المدرب المشرف هنا..."
                        className="w-full px-3.5 py-2.5 mt-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-bold text-slate-900 dark:text-white focus:ring-2 focus:ring-brand-500 focus:outline-none"
                      />
                    )}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-black text-slate-700 dark:text-slate-200 block">
                    ملاحظات إضافية أو المستوى المطلوب (اختياري)
                  </label>
                  <textarea
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="أي ملاحظات أو مستوى محدد ترغب بالتسجيل فيه..."
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-brand-500 focus:outline-none resize-none"
                  />
                </div>

                <div className="flex items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                  <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span>
                    تصل بياناتك بسرية تامة لإدارة المسابقة فقط للتواصل وتنظيم المشاركة.
                  </span>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="clay-btn-purple w-full py-3.5 rounded-2xl text-sm font-black flex items-center justify-center gap-2 shadow-lg disabled:opacity-60"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>جاري تثبيت التسجيل...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      <span>تأكيد التسجيل في المسابقة</span>
                    </>
                  )}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
