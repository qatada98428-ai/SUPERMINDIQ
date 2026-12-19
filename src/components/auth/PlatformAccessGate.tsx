"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Lock,
  LogIn,
  UserPlus,
  CheckCircle2,
  User,
  Calendar,
  Phone,
  Globe,
  MapPin,
  School,
  Mail,
  Sparkles,
  Loader2,
  GraduationCap,
  Zap,
  Calculator,
  AlertCircle,
  ShieldCheck,
  Construction,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import {
  COUNTRIES_WITH_GOVERNORATES,
  ExtendedUserProfile,
  getExtendedProfile,
  isUserProfileComplete,
  isValidBirthDate,
  isValidPhoneNumber,
  saveExtendedProfile,
  syncExtendedProfileFromSupabase,
  unpackProfilePhoneColumn,
} from "@/lib/platform-store";
import { checkModuleAccess, isLocalAdminAutoEnabled, ProgramModuleId } from "@/lib/module-access";

const ADMIN_EMAIL = "qatada98@gmail.com";

/**
 * Public marketing, legal, auth, and directory routes always accessible without login.
 */
const PUBLIC_EXACT_OR_PREFIX_PATHS = [
  "/",
  "/login",
  "/register",
  "/about",
  "/curriculum",
  "/subscriptions",
  "/pro-trainer",
  "/trainers",
  "/schools",
  "/contact",
  "/privacy",
  "/terms",
  "/support",
  "/supporters",
  "/competitions",
];

/**
 * The 3 training modules that remain open for guests WITHOUT login:
 * 1. Learn (/learn, /mental-arithmetic/learn)
 * 2. Free Abacus (/mental-arithmetic/abacus)
 * 3. Flash Anzan (/mental-arithmetic/flash-anzan)
 */
const GUEST_OPEN_TRAINING_PATHS = [
  "/learn",
  "/mental-arithmetic/learn",
  "/mental-arithmetic/abacus",
  "/mental-arithmetic/flash-anzan",
];

/**
 * Incomplete modules locked for non-admin users (including Rubik's Cube).
 */
const INCOMPLETE_MODULE_PREFIXES: Array<{ prefix: string; moduleId: ProgramModuleId; label: string }> = [
  { prefix: "/rubiks-cube", moduleId: "rubiks-cube", label: "قسم مكعب روبيك" },
  { prefix: "/brain-games", moduleId: "brain-games", label: "قسم ألعاب العقل" },
  { prefix: "/kids-coding", moduleId: "kids-coding", label: "قسم برمجة الأطفال" },
];

function isPublicOrGuestAllowedPath(pathname: string): boolean {
  const clean = pathname.replace(/\/+$/, "") || "/";
  if (clean === "/mental-arithmetic") return true;

  for (const p of PUBLIC_EXACT_OR_PREFIX_PATHS) {
    if (p === "/") {
      if (clean === "/") return true;
    } else if (clean === p || clean.startsWith(`${p}/`)) {
      return true;
    }
  }

  for (const p of GUEST_OPEN_TRAINING_PATHS) {
    if (clean === p || clean.startsWith(`${p}/`)) {
      return true;
    }
  }

  return false;
}

function getIncompleteModuleForPath(pathname: string) {
  const clean = pathname.replace(/\/+$/, "") || "/";
  return INCOMPLETE_MODULE_PREFIXES.find(
    (m) => clean === m.prefix || clean.startsWith(`${m.prefix}/`)
  );
}

export default function PlatformAccessGate({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname() || "/";
  const router = useRouter();
  const {
    user,
    profile,
    extendedProfile,
    role,
    isLoading: authLoading,
  } = useAuth();

  const [syncedProfile, setSyncedProfile] = useState<ExtendedUserProfile | null>(null);
  const [checkingCloudProfile, setCheckingCloudProfile] = useState(false);

  // Profile completion form state
  const [name, setName] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [phone, setPhone] = useState("");
  const [country, setCountry] = useState("العراق");
  const [governorate, setGovernorate] = useState("الأنبار");
  const [trainerOrSchool, setTrainerOrSchool] = useState("");
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const isAdmin = useMemo(() => {
    const emailLower = (user?.email || profile?.email || "").toLowerCase();
    return (
      role === "admin" ||
      profile?.role === "admin" ||
      emailLower === ADMIN_EMAIL ||
      isLocalAdminAutoEnabled()
    );
  }, [role, profile?.role, profile?.email, user?.email]);

  const effectiveProfile = useMemo<ExtendedUserProfile | null>(() => {
    if (!user?.id) return null;
    if (syncedProfile && syncedProfile.id === user.id) return syncedProfile;
    if (extendedProfile && extendedProfile.id === user.id) return extendedProfile;
    return getExtendedProfile(user.id, {
      email: user.email || profile?.email,
      name: profile?.name,
      role: (profile?.role as "student" | "trainer" | "admin") || "student",
      phone: profile?.phone,
      avatarUrl: profile?.avatar_url,
    });
  }, [user?.id, user?.email, syncedProfile, extendedProfile, profile]);

  const profileComplete = useMemo(() => {
    if (isAdmin) return true;
    return isUserProfileComplete(effectiveProfile);
  }, [isAdmin, effectiveProfile]);

  const isGuestAllowed = isPublicOrGuestAllowedPath(pathname);
  const incompleteModule = getIncompleteModuleForPath(pathname);

  // Sync profile from Supabase if logged in and local profile appears incomplete
  useEffect(() => {
    let active = true;
    if (!user?.id || isAdmin || isGuestAllowed || profileComplete) {
      setCheckingCloudProfile(false);
      return;
    }

    setCheckingCloudProfile(true);
    syncExtendedProfileFromSupabase(user.id)
      .then((fresh) => {
        if (!active) return;
        if (fresh) setSyncedProfile(fresh);
      })
      .finally(() => {
        if (active) setCheckingCloudProfile(false);
      });

    return () => {
      active = false;
    };
  }, [user?.id, isAdmin, isGuestAllowed, profileComplete]);

  // Listen for external profile updates
  useEffect(() => {
    if (!user?.id) return;
    const onUpdated = () => {
      setSyncedProfile(getExtendedProfile(user.id));
    };
    window.addEventListener("supermind:profile-updated", onUpdated);
    return () => window.removeEventListener("supermind:profile-updated", onUpdated);
  }, [user?.id]);

  // Pre-fill profile completion form whenever effectiveProfile changes
  useEffect(() => {
    if (!effectiveProfile) return;
    const cleanPhone = unpackProfilePhoneColumn(effectiveProfile.phone).cleanPhone;
    setName((prev) =>
      prev ||
      (effectiveProfile.name && effectiveProfile.name !== "بطل العقل الخارق"
        ? effectiveProfile.name
        : "")
    );
    setBirthDate((prev) => prev || effectiveProfile.birthDate || "");
    setPhone((prev) => prev || cleanPhone || "");
    const nextCountry =
      effectiveProfile.country && COUNTRIES_WITH_GOVERNORATES[effectiveProfile.country]
        ? effectiveProfile.country
        : "العراق";
    setCountry(nextCountry);
    const govList = COUNTRIES_WITH_GOVERNORATES[nextCountry] || ["مدينة أخرى"];
    setGovernorate(
      effectiveProfile.governorate && govList.includes(effectiveProfile.governorate)
        ? effectiveProfile.governorate
        : effectiveProfile.governorate || govList[0]
    );
    setTrainerOrSchool(
      (prev) =>
        prev ||
        effectiveProfile.trainerName ||
        effectiveProfile.centerOrSchool ||
        ""
    );
  }, [effectiveProfile]);

  const navigateWithReturn = (target: "/login" | "/register") => {
    if (typeof window !== "undefined") {
      try {
        sessionStorage.setItem(
          "supermind_post_login_redirect",
          `${window.location.pathname}${window.location.search}`
        );
      } catch {}
    }
    router.push(target);
  };

  // 1. Always allow public pages and the 3 guest-open training sections
  if (isGuestAllowed) {
    return <>{children}</>;
  }

  // 2. Lock incomplete modules (e.g. Rubik's Cube, Brain Games, Kids Coding) for everyone except Admin
  if (incompleteModule) {
    const access = checkModuleAccess(
      incompleteModule.moduleId,
      isAdmin ? "admin" : role,
      user?.email || profile?.email
    );
    if (!access.isAccessible) {
      return (
        <div dir="rtl" className="max-w-2xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
          <div className="clay-card p-6 sm:p-10 text-center space-y-5 border-2 border-slate-200 dark:border-slate-700">
            <div className="w-16 h-16 mx-auto rounded-2xl bg-amber-100 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center">
              <Construction className="w-8 h-8" />
            </div>
            <div className="space-y-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 text-xs font-black">
                قريباً في التحديث القادم 🔒
              </span>
              <h1 className="text-2xl font-black text-slate-900 dark:text-white">
                {incompleteModule.label} قيد التطوير حالياً
              </h1>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed max-w-md mx-auto">
                نعمل حالياً على استكمال هذا القسم بأعلى جودة تدريبية وتفاعلية، وسيُفتح تلقائياً لجميع الطلاب فور اكتماله.
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <Link
                href="/mental-arithmetic"
                className="px-5 py-2.5 rounded-2xl bg-brand-600 hover:bg-brand-700 text-white text-sm font-black shadow-md transition-all"
              >
                استكشف الأقسام المتاحة الآن
              </Link>
              <Link
                href="/"
                className="px-5 py-2.5 rounded-2xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-sm font-bold transition-all"
              >
                العودة للرئيسية
              </Link>
            </div>
          </div>
        </div>
      );
    }
  }

  // 3. Wait cleanly while auth session or cloud profile is loading
  if (authLoading || checkingCloudProfile) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3 p-6">
        <Loader2 className="w-8 h-8 animate-spin text-brand-600" />
        <p className="text-sm font-black text-slate-600 dark:text-slate-300">
          جاري التحقق من الحساب وبيانات المنصة...
        </p>
      </div>
    );
  }

  // 4. Guest user visiting a registered-only section -> Friendly Login/Register Gate
  if (!user) {
    return (
      <div dir="rtl" className="max-w-3xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
        <div className="rounded-[2rem] bg-white dark:bg-slate-900 border-2 border-brand-400/50 shadow-2xl overflow-hidden">
          <div className="p-6 sm:p-8 bg-gradient-to-br from-brand-700 via-indigo-700 to-purple-800 text-white space-y-3">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/15 text-xs font-black">
              <Lock className="w-3.5 h-3.5" />
              <span>مفتوح مجاناً فور تسجيل الحساب</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black leading-snug">
              سجّل حسابك مجاناً لفتح جميع أقسام المنصة
            </h1>
            <p className="text-sm text-indigo-100 leading-relaxed max-w-2xl">
              تتيح لك منصة <strong>SUPER MIND</strong> تجربة قسم التعلم والمعداد الحر وفلاش أنزان بدون تسجيل، وعند إنشاء حسابك المجاني وتثبيت بياناتك تفتح لك فوراً بقية الأقسام التعليمية مجاناً مع حفظ تقدمك ونقاطك.
            </p>
          </div>

          <div className="p-6 sm:p-8 space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => navigateWithReturn("/register")}
                className="w-full py-3.5 px-5 rounded-2xl bg-brand-600 hover:bg-brand-700 text-white font-black text-sm shadow-lg shadow-brand-500/25 transition-all flex items-center justify-center gap-2"
              >
                <UserPlus className="w-4 h-4" />
                <span>إنشاء حساب مجاني الآن</span>
              </button>

              <button
                type="button"
                onClick={() => navigateWithReturn("/login")}
                className="w-full py-3.5 px-5 rounded-2xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-900 dark:text-white font-black text-sm transition-all flex items-center justify-center gap-2"
              >
                <LogIn className="w-4 h-4 text-brand-600 dark:text-brand-400" />
                <span>لدي حساب — تسجيل الدخول</span>
              </button>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/70 space-y-3">
              <div className="text-xs font-black text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-amber-500" />
                <span>أو جرّب الأقسام المفتوحة للزوار بدون تسجيل:</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <Link
                  href="/learn"
                  className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-brand-500 text-xs font-extrabold text-slate-800 dark:text-slate-100 transition-colors"
                >
                  <GraduationCap className="w-4 h-4 text-brand-600 shrink-0" />
                  <span>قسم التعلم</span>
                </Link>
                <Link
                  href="/mental-arithmetic/abacus"
                  className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-brand-500 text-xs font-extrabold text-slate-800 dark:text-slate-100 transition-colors"
                >
                  <Calculator className="w-4 h-4 text-indigo-600 shrink-0" />
                  <span>المعداد الحر</span>
                </Link>
                <Link
                  href="/mental-arithmetic/flash-anzan"
                  className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-amber-500 text-xs font-extrabold text-slate-800 dark:text-slate-100 transition-colors"
                >
                  <Zap className="w-4 h-4 text-amber-500 shrink-0" />
                  <span>فلاش أنزان</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 5. Logged-in user with incomplete profile -> One-time Profile Completion Form
  if (!profileComplete && effectiveProfile) {
    const governoratesList = COUNTRIES_WITH_GOVERNORATES[country] || ["مدينة أخرى"];
    const maxBirthYear = new Date().getFullYear() - 3;
    const maxBirthDateStr = `${maxBirthYear}-12-31`;

    const handleCountrySelect = (nextCountry: string) => {
      setCountry(nextCountry);
      const list = COUNTRIES_WITH_GOVERNORATES[nextCountry] || ["مدينة أخرى"];
      setGovernorate(list[0]);
    };

    const handleSaveProfile = async (e: React.FormEvent) => {
      e.preventDefault();
      setFormError(null);

      if (!name.trim() || name.trim().length < 3) {
        setFormError("يرجى إدخال الاسم الكامل (ثلاثة أحرف على الأقل).");
        return;
      }
      if (!isValidBirthDate(birthDate)) {
        setFormError("يرجى تحديد تاريخ الميلاد الصحيح.");
        return;
      }
      if (!isValidPhoneNumber(phone)) {
        setFormError("يرجى إدخال رقم هاتف صحيح (يحتوي على واتساب للتواصل).");
        return;
      }
      if (!country.trim() || !governorate.trim()) {
        setFormError("يرجى اختيار الدولة والمحافظة.");
        return;
      }

      setSaving(true);
      try {
        const cleanTrainerOrSchool = trainerOrSchool.trim();
        const updated = await saveExtendedProfile({
          ...effectiveProfile,
          name: name.trim(),
          email: user.email || effectiveProfile.email,
          birthDate: birthDate.trim(),
          phone: phone.trim(),
          country: country.trim(),
          governorate: governorate.trim(),
          trainerName:
            effectiveProfile.role === "trainer"
              ? effectiveProfile.trainerName
              : cleanTrainerOrSchool || effectiveProfile.trainerName,
          centerOrSchool: cleanTrainerOrSchool || effectiveProfile.centerOrSchool,
          profileCompleted: true,
        });
        setSyncedProfile(updated);
      } catch {
        setFormError("حدث خطأ أثناء حفظ البيانات. يرجى المحاولة مرة أخرى.");
      } finally {
        setSaving(false);
      }
    };

    return (
      <div dir="rtl" className="max-w-2xl mx-auto px-4 sm:px-6 py-10 sm:py-12">
        <div className="rounded-[2rem] bg-white dark:bg-slate-900 border-2 border-brand-400/50 shadow-2xl overflow-hidden">
          <div className="p-6 sm:p-7 bg-gradient-to-br from-brand-700 via-indigo-700 to-purple-800 text-white space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 text-xs font-black">
              <ShieldCheck className="w-4 h-4" />
              <span>تثبيت بيانات الحساب — لمرة واحدة فقط</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black">
              أكمل بياناتك لفتح جميع أقسام المنصة
            </h1>
            <p className="text-xs sm:text-sm text-indigo-100 leading-relaxed">
              تُحفظ هذه البيانات لمرة واحدة فقط لتخصيص مستواك التدريبي وتوثيق نتائجك وشهاداتك في المنصة.
            </p>
            {user.email && (
              <div className="inline-flex items-center gap-2 mt-1 px-3 py-1.5 rounded-xl bg-black/20 text-xs font-bold text-indigo-100">
                <Mail className="w-3.5 h-3.5 text-amber-300" />
                <span>البريد المسجّل:</span>
                <span dir="ltr" className="font-mono text-white">
                  {user.email}
                </span>
              </div>
            )}
          </div>

          <form onSubmit={handleSaveProfile} className="p-6 sm:p-7 space-y-4">
            {formError && (
              <div className="p-3.5 rounded-2xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900 text-xs font-bold text-rose-700 dark:text-rose-300 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1">
                  <User className="w-3.5 h-3.5 text-brand-600" />
                  <span>الاسم الكامل</span>
                  <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="مثال: علي حيدر الزبيدي"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm focus:ring-2 focus:ring-brand-500 focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-indigo-600" />
                  <span>تاريخ الميلاد</span>
                  <span className="text-rose-500">*</span>
                </label>
                <input
                  type="date"
                  required
                  min="1935-01-01"
                  max={maxBirthDateStr}
                  value={birthDate}
                  onChange={(e) => setBirthDate(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm focus:ring-2 focus:ring-brand-500 focus:outline-none"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1">
                <Phone className="w-3.5 h-3.5 text-emerald-500" />
                <span>رقم الهاتف (واتساب)</span>
                <span className="text-rose-500">*</span>
              </label>
              <input
                type="tel"
                required
                dir="ltr"
                placeholder="0780XXXXXXX"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-mono text-right focus:ring-2 focus:ring-brand-500 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1">
                  <Globe className="w-3.5 h-3.5 text-brand-600" />
                  <span>الدولة</span>
                  <span className="text-rose-500">*</span>
                </label>
                <select
                  value={country}
                  onChange={(e) => handleCountrySelect(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-bold text-slate-900 dark:text-white focus:ring-2 focus:ring-brand-500 focus:outline-none"
                >
                  {Object.keys(COUNTRIES_WITH_GOVERNORATES).map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-rose-500" />
                  <span>المحافظة / المدينة</span>
                  <span className="text-rose-500">*</span>
                </label>
                <select
                  value={governorate}
                  onChange={(e) => setGovernorate(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-bold text-slate-900 dark:text-white focus:ring-2 focus:ring-brand-500 focus:outline-none"
                >
                  {governoratesList.map((gov) => (
                    <option key={gov} value={gov}>
                      {gov}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1">
                <School className="w-3.5 h-3.5 text-amber-500" />
                <span>اسم المدرب أو المدرسة (اختياري)</span>
              </label>
              <input
                type="text"
                placeholder="مثال: الأستاذ قتادة كريم أو مدرسة التميز الابتدائية"
                value={trainerOrSchool}
                onChange={(e) => setTrainerOrSchool(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm focus:ring-2 focus:ring-brand-500 focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={saving}
              className="w-full py-3.5 rounded-2xl bg-brand-600 hover:bg-brand-700 text-white font-black text-sm shadow-lg shadow-brand-500/25 transition-all flex items-center justify-center gap-2 disabled:opacity-70 mt-2"
            >
              {saving ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>جاري تثبيت البيانات...</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  <span>تثبيت البيانات وفتح المنصة الآن</span>
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    );
  }

  // 6. Authenticated with complete profile (or Admin) -> Render page normally!
  return <>{children}</>;
}
