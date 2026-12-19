"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  School,
  Award,
  MessageCircle,
  ShieldCheck,
  UserPlus,
  BookOpen,
  MapPin,
  Building2,
  Trophy,
  Plus,
  RefreshCw,
} from "lucide-react";
import {
  TRAINERS_DIRECTORY,
  SCHOOLS_DIRECTORY,
  TrainerProfile,
  SchoolProfile,
} from "@/lib/constants";
import { useApp } from "@/context/AppContext";
import { useAuth } from "@/context/AuthContext";
import {
  ExtendedUserProfile,
  ApprovedSchoolDirectoryEntry,
  getVerifiedTrainersForDirectory,
  fetchApprovedDirectoryFromCloud,
} from "@/lib/platform-store";
import DirectoryApplicationModal from "@/components/directory/DirectoryApplicationModal";

export default function AccreditationsAndPartnersPage() {
  const { language, playFx } = useApp();
  const { user, profile } = useAuth();
  const isEn = language === "en";

  const [activeTab, setActiveTab] = useState<"all" | "trainers" | "schools">("all");
  const [dynamicTrainers, setDynamicTrainers] = useState<ExtendedUserProfile[]>([]);
  const [cloudSchools, setCloudSchools] = useState<ApprovedSchoolDirectoryEntry[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [dirModalOpen, setDirModalOpen] = useState(false);
  const [dirModalType, setDirModalType] = useState<"trainer" | "school">("trainer");

  const loadDirectory = useCallback(async () => {
    setRefreshing(true);
    try {
      const { trainers, schools } = await fetchApprovedDirectoryFromCloud();
      setDynamicTrainers(trainers || []);
      setCloudSchools(schools || []);
    } finally {
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    setDynamicTrainers(getVerifiedTrainersForDirectory());
    loadDirectory();

    const onUpdated = () => loadDirectory();
    const onFocus = () => loadDirectory();
    const onVisibility = () => {
      if (document.visibilityState === "visible") loadDirectory();
    };

    window.addEventListener("supermind:directory-updated", onUpdated);
    window.addEventListener("focus", onFocus);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.removeEventListener("supermind:directory-updated", onUpdated);
      window.removeEventListener("focus", onFocus);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [loadDirectory]);

  const openApplyModal = (type: "trainer" | "school") => {
    playFx("click");
    setDirModalType(type);
    setDirModalOpen(true);
  };

  // Real certified coaches & schools only (zero placeholder cards cluttering the directory)
  const featuredStaticTrainers = TRAINERS_DIRECTORY.filter((t) => Boolean(t.avatar));
  const approvedCloudTrainers = dynamicTrainers.filter((dt) => dt.id !== "trainer-qatada");
  const featuredStaticSchools = SCHOOLS_DIRECTORY.filter((s) => !s.isPlaceholder);

  const totalTrainersCount = featuredStaticTrainers.length + approvedCloudTrainers.length;
  const totalSchoolsCount = featuredStaticSchools.length + cloudSchools.length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-10">
      {/* Compact Prestigious Header Banner — Certified Trainers & Schools Take Center Stage */}
      <section className="clay-banner-lavender relative overflow-hidden text-white p-6 sm:p-9">
        <div className="absolute -top-20 -right-16 w-80 h-80 bg-white/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-20 -left-16 w-80 h-80 bg-amber-300/15 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-3 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-white/15 backdrop-blur-md border border-white/25 text-white text-xs font-bold shadow-sm">
                <Award className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                <span>
                  {isEn ? "Accreditations & Partnerships" : "الاعتمادات الرسمية والشركاء المعتمدون"}
                </span>
              </div>
              <span className="px-3 py-1 rounded-full bg-amber-400/20 border border-amber-300/40 text-amber-200 text-xs font-black">
                🏅 {totalTrainersCount} مدرب معتمد
              </span>
              <span className="px-3 py-1 rounded-full bg-emerald-400/20 border border-emerald-300/40 text-emerald-200 text-xs font-black">
                🏫 {totalSchoolsCount} مؤسسة معتمدة
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-white leading-tight tracking-tight">
              {isEn ? (
                <>
                  Accreditations &amp;{" "}
                  <span className="text-amber-200">Partner Institutions</span>
                </>
              ) : (
                <>
                  <span className="text-amber-200">الاعتمادات</span> والمؤسسات التي تعتمد برنامجنا
                </>
              )}
            </h1>

            <p className="text-indigo-50/90 text-xs sm:text-sm leading-relaxed">
              {isEn
                ? "The live verified directory of SUPER MIND master coaches and accredited partner schools."
                : "الدليل الرسمي المباشر للمدربين المعتمدين والمدارس والمؤسسات الأهلية التي تعتمد مناهج برنامج العقل الخارق بإشراف الأستاذ قتادة كريم."}
            </p>
          </div>

          {/* Compact Non-Intrusive Apply Pill & Live Refresh */}
          <div className="flex flex-wrap items-center gap-2 shrink-0 self-start lg:self-center">
            <Link
              href="/pro-trainer"
              onClick={() => playFx("pop")}
              className="px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 text-white font-black text-xs shadow-sm transition-colors"
            >
              🎓 برنامج المدرب المحترف
            </Link>
            <button
              type="button"
              onClick={() => loadDirectory()}
              disabled={refreshing}
              title="تحديث القائمة"
              className="p-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white transition-colors disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 ${refreshing ? "animate-spin" : ""}`} />
            </button>
            <button
              type="button"
              onClick={() => openApplyModal(activeTab === "schools" ? "school" : "trainer")}
              className="px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs shadow-lg flex items-center gap-1.5 transition-transform active:scale-95"
            >
              <Plus className="w-4 h-4" />
              <span>{isEn ? "Request Accreditation" : "طلب اعتماد وإدراج"}</span>
            </button>
          </div>
        </div>
      </section>

      {/* Compact Minimalist Section Tabs Switcher */}
      <div className="flex flex-wrap items-center justify-center gap-2 max-w-xl mx-auto">
        <button
          onClick={() => {
            setActiveTab("all");
            playFx("click");
          }}
          className={`flex-1 py-2.5 rounded-xl text-xs sm:text-sm font-black transition-all ${
            activeTab === "all"
              ? "bg-white dark:bg-slate-800 text-brand-600 dark:text-brand-300 shadow-sm"
              : "text-slate-600 dark:text-slate-400 hover:text-slate-900"
          }`}
        >
          {isEn ? "All" : `الكل (${totalTrainersCount + totalSchoolsCount})`}
        </button>

        <button
          onClick={() => {
            setActiveTab("trainers");
            playFx("click");
          }}
          className={`flex-1 py-2.5 rounded-xl text-xs sm:text-sm font-black transition-all flex items-center justify-center gap-1.5 ${
            activeTab === "trainers"
              ? "bg-brand-600 text-white shadow-sm"
              : "text-slate-600 dark:text-slate-400 hover:text-slate-900"
          }`}
        >
          <Award className="w-3.5 h-3.5" />
          <span>{isEn ? "Coaches" : `المدربون المعتمدون (${totalTrainersCount})`}</span>
        </button>

        <button
          onClick={() => {
            setActiveTab("schools");
            playFx("click");
          }}
          className={`flex-1 py-2.5 rounded-xl text-xs sm:text-sm font-black transition-all flex items-center justify-center gap-1.5 ${
            activeTab === "schools"
              ? "bg-emerald-600 text-white shadow-sm"
              : "text-slate-600 dark:text-slate-400 hover:text-slate-900"
          }`}
        >
          <School className="w-3.5 h-3.5" />
          <span>{isEn ? "Schools" : `المدارس المعتمدة (${totalSchoolsCount})`}</span>
        </button>
      </div>

      {/* SECTION 1: CERTIFIED TRAINERS DIRECTORY */}
      {(activeTab === "all" || activeTab === "trainers") && (
        <section className="space-y-6">
          <div className="flex items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-3.5">
            <div className="flex items-center gap-2.5">
              <span className="p-1.5 rounded-lg bg-brand-50 dark:bg-brand-950 text-brand-600 dark:text-brand-400">
                <Award className="w-5 h-5" />
              </span>
              <div>
                <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
                  {isEn ? "Accredited Coaches Directory" : "قسم المدربين المعتمدين"}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {isEn
                    ? "Verified trainers actively accredited by the SUPER MIND Program."
                    : `قائمة المدربين المعتمدين والموثقين رسمياً في منصة العقل الخارق (${totalTrainersCount} مدرب معتمد).`}
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Lead Master Coach Profile First (الأستاذ قتادة كريم) */}
            {featuredStaticTrainers.map((trainer: TrainerProfile) => (
              <div
                key={trainer.id}
                className="bg-white dark:bg-slate-900 rounded-3xl p-6 border-2 border-amber-400 shadow-xl flex flex-col justify-between space-y-5 ring-4 ring-amber-400/10"
              >
                <div className="space-y-4">
                  {/* Executive Full-Portrait Showcase Frame (Zero Head Cropping!) */}
                  <div className="relative w-full h-56 sm:h-64 rounded-2xl overflow-hidden bg-gradient-to-b from-amber-50/90 via-white to-indigo-50/60 dark:from-[#26204A] dark:via-[#1E1A3E] dark:to-[#161332] border-2 border-amber-300/80 dark:border-amber-500/40 shadow-inner">
                    <Image
                      src={trainer.avatar}
                      alt={trainer.name}
                      fill
                      sizes="(max-width: 768px) 100vw, 420px"
                      className="object-contain object-bottom pt-2"
                    />
                    <span className="absolute top-3 right-3 text-[11px] font-black px-3 py-1 rounded-full bg-amber-400 text-slate-950 shadow-md">
                      المشرف العام 👑
                    </span>
                  </div>

                  <div className="space-y-1">
                    <h3 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white">
                      {trainer.name}
                    </h3>
                    <p className="text-xs sm:text-sm text-brand-600 dark:text-brand-400 font-bold">
                      {trainer.title}
                    </p>
                    <div className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-400 font-semibold">
                      <MapPin className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                      <span>
                        {trainer.country} — {trainer.governorate}
                      </span>
                    </div>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {trainer.bio}
                  </p>
                  {trainer.levelsTaught && trainer.levelsTaught.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {trainer.levelsTaught.map((lvl, i) => (
                        <span
                          key={i}
                          className="text-[10px] font-bold px-2.5 py-1 rounded-lg bg-amber-50 dark:bg-amber-950/60 text-amber-900 dark:text-amber-300 border border-amber-200 dark:border-amber-800/60"
                        >
                          {lvl}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
                <div className="pt-2">
                  <a
                    href={`https://wa.me/${trainer.whatsapp.replace(/[^0-9]/g, "")}?text=${encodeURIComponent("مرحباً أستاذ قتادة كريم، أود الاستفسار عن برامج الحساب الذهني.")}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => playFx("click")}
                    className="w-full py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-400 hover:from-amber-400 hover:to-yellow-300 text-slate-950 font-black text-xs transition-all flex items-center justify-center gap-2 shadow-sm"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>اضغط للتواصل مع {trainer.name}</span>
                  </a>
                </div>
              </div>
            ))}

            {/* All Live Approved Trainers from Cloud Directory */}
            {approvedCloudTrainers.map((dt) => (
              <div
                key={dt.id}
                className="bg-white dark:bg-slate-900 rounded-3xl p-6 border-2 border-emerald-500/70 shadow-xl flex flex-col justify-between space-y-5 hover:-translate-y-0.5 transition-all"
              >
                <div className="space-y-4">
                  <div className="flex items-start gap-4">
                    <div className="w-16 h-16 rounded-2xl overflow-hidden shrink-0 border-2 border-emerald-400 bg-slate-800 flex items-center justify-center text-white font-black text-xl">
                      {dt.avatarUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={dt.avatarUrl}
                          alt={dt.name}
                          className="w-full h-full object-cover object-top"
                        />
                      ) : (
                        dt.name.charAt(0)
                      )}
                    </div>
                    <div className="space-y-1">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <h3 className="text-base sm:text-lg font-black text-slate-900 dark:text-white">
                          {dt.name}
                        </h3>
                        <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-emerald-500 text-slate-950">
                          مدرب موثق ✅
                        </span>
                      </div>
                      <p className="text-xs text-brand-600 dark:text-brand-400 font-bold">
                        {dt.trainerTitle || "مدرب حساب ذهني معتمد"}
                      </p>
                      <div className="flex items-center gap-1.5 text-[11px] text-slate-600 dark:text-slate-400 font-semibold">
                        <MapPin className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                        <span>
                          {dt.country} — {dt.governorate}
                        </span>
                      </div>
                    </div>
                  </div>

                  {dt.bio && (
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      {dt.bio}
                    </p>
                  )}

                  {dt.achievements && dt.achievements.length > 0 && (
                    <div className="space-y-1.5 pt-2 border-t border-slate-100 dark:border-slate-800">
                      <span className="text-[11px] font-bold text-amber-600 dark:text-amber-400 flex items-center gap-1">
                        <Trophy className="w-3.5 h-3.5" />
                        <span>إنجازات وكؤوس المدرب وطلابه:</span>
                      </span>
                      <div className="space-y-1">
                        {dt.achievements.slice(0, 3).map((ach) => (
                          <div
                            key={ach.id}
                            className="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-amber-50 dark:bg-amber-950/50 text-amber-900 dark:text-amber-200 border border-amber-200/70 dark:border-amber-800/60"
                          >
                            🏆 {ach.title} ({ach.year})
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {dt.phone && (
                  <div className="pt-2">
                    <a
                      href={`https://wa.me/${dt.phone.replace(/[^0-9]/g, "")}?text=${encodeURIComponent(
                        `مرحباً ${dt.name}، أود الاستفسار عن دورات الحساب الذهني.`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs transition-all flex items-center justify-center gap-2 shadow-sm"
                    >
                      <MessageCircle className="w-4 h-4" />
                      <span>اضغط للتواصل مع {dt.name}</span>
                    </a>
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* SECTION 2: ACCREDITED PARTNER SCHOOLS & INSTITUTIONS */}
      {(activeTab === "all" || activeTab === "schools") && (
        <section className="space-y-6 pt-2">
          <div className="flex items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-3.5">
            <div className="flex items-center gap-2.5">
              <span className="p-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400">
                <School className="w-5 h-5" />
              </span>
              <div>
                <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
                  {isEn ? "Partner Schools & Educational Institutions" : "المدارس والمؤسسات التي تعتمد برنامج العقل الخارق"}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {isEn
                    ? "Real accredited partner schools adopting official SUPER MIND curriculum editions."
                    : `المدارس والمؤسسات المعتمدة رسمياً مع صور أغلفة كتب المناهج الخاصة بها (${totalSchoolsCount} مؤسسة معتمدة).`}
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {cloudSchools.map((cs) => {
              const csWhatsapp = cs.phone
                ? `https://wa.me/${cs.phone.replace(/[^0-9]/g, "")}?text=${encodeURIComponent(
                    `مرحباً إدارة ${cs.name}، أود الاستفسار عن منهاج العقل الخارق المعتمد لديكم.`
                  )}`
                : null;
              return (
                <div
                  key={cs.id}
                  className="bg-white dark:bg-slate-900 rounded-3xl p-6 border-2 border-emerald-500/70 shadow-xl flex flex-col justify-between space-y-5 hover:-translate-y-0.5 transition-all"
                >
                  <div className="space-y-4">
                    <div className="relative w-full aspect-[3/4] rounded-2xl overflow-hidden bg-slate-100 dark:bg-slate-800 border-2 border-emerald-400/70 flex items-center justify-center">
                      {cs.logoUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={cs.logoUrl}
                          alt={cs.name}
                          className="w-full h-full object-cover object-top"
                        />
                      ) : (
                        <Building2 className="w-14 h-14 text-emerald-500" />
                      )}
                    </div>
                    <div className="space-y-1.5">
                      <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-emerald-500 text-slate-950">
                        مدرسة / مركز معتمد ✅
                      </span>
                      <h3 className="text-base sm:text-lg font-black text-slate-900 dark:text-white leading-snug">
                        {cs.name}
                      </h3>
                      <div className="text-xs font-bold text-brand-600 dark:text-brand-400">
                        {cs.curriculumStage}
                      </div>
                      <div className="flex items-center gap-1.5 text-[11px] text-slate-600 dark:text-slate-400 font-semibold">
                        <MapPin className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                        <span>{cs.address}</span>
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed pt-1">
                        {cs.bio}
                      </p>
                    </div>
                  </div>
                  {csWhatsapp && (
                    <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
                      <a
                        href={csWhatsapp}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition-all flex items-center justify-center gap-1.5 shadow-sm"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        <span>اضغط للتواصل مع {cs.name}</span>
                      </a>
                    </div>
                  )}
                </div>
              );
            })}

            {featuredStaticSchools.map((school: SchoolProfile) => {
              const directWhatsapp = `https://wa.me/${school.whatsapp.replace(/[^0-9]/g, "")}?text=${encodeURIComponent(
                `مرحباً إدارة ${school.name}، أود الاستفسار عن منهاج العقل الخارق المعتمد لديكم.`
              )}`;

              return (
                <div
                  key={school.id}
                  className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-xl hover:shadow-2xl transition-all duration-300 hover:-translate-y-1 flex flex-col justify-between space-y-5"
                >
                  <div className="space-y-4">
                    <div
                      className={`relative w-full aspect-[3/4] rounded-2xl overflow-hidden ${
                        school.id === "sch-irtiqaa" ? "bg-white" : "bg-slate-950"
                      } border-2 border-amber-400/80 shadow-md group`}
                    >
                      <Image
                        src={school.bookCoverImage}
                        alt={`شعار ومنهاج ${school.name}`}
                        fill
                        className={`${
                          school.id === "sch-irtiqaa"
                            ? "object-contain p-4"
                            : "object-cover object-top"
                        } transform transition-transform duration-500 group-hover:scale-103`}
                      />
                      <div className="absolute top-3 right-3 bg-slate-950/85 backdrop-blur-sm px-2.5 py-1 rounded-full text-[10px] font-black text-amber-300 border border-amber-400/50 flex items-center gap-1 shadow-md">
                        <BookOpen className="w-3 h-3 text-amber-400" />
                        <span>{school.id === "sch-irtiqaa" ? "شعار ومؤسسة معتمدة" : "كتاب المنهاج المعتمد"}</span>
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 border border-emerald-300">
                          {school.status}
                        </span>
                      </div>

                      <h3 className="text-base sm:text-lg font-black text-slate-900 dark:text-white leading-snug">
                        {school.name}
                      </h3>

                      <div className="text-xs font-bold text-brand-600 dark:text-brand-400">
                        {school.curriculumStage}
                      </div>

                      <div className="flex items-center gap-1.5 text-[11px] text-slate-600 dark:text-slate-400 font-semibold">
                        <MapPin className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                        <span>{school.address}</span>
                      </div>

                      <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed pt-1">
                        {school.bio}
                      </p>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
                    <a
                      href={directWhatsapp}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => playFx("click")}
                      className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition-all flex items-center justify-center gap-1.5 shadow-sm"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>اضغط للتواصل مع {school.name}</span>
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Subtle Bottom Accreditation Invitation Strip (Below all certified coaches & schools) */}
      <section className="rounded-3xl bg-slate-50 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 p-5 sm:p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <ShieldCheck className="w-6 h-6 text-brand-600 dark:text-amber-400 shrink-0 mt-0.5" />
          <div className="space-y-0.5">
            <h3 className="text-sm sm:text-base font-black text-slate-900 dark:text-white">
              هل أنت مدرب معتمد أو إدارة مدرسة وترغب بالانضمام إلى دليل العقل الخارق؟
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              قدّم طلبك بسهولة خلال دقيقة واحدة، وبعد المراجعة والاعتماد تظهر بطاقتك الرسمية للجميع مباشرة.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => openApplyModal("trainer")}
            className="px-4 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-black text-xs flex items-center gap-1.5 shadow-xs transition-transform active:scale-95"
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>طلب اعتماد مدرب</span>
          </button>
          <button
            type="button"
            onClick={() => openApplyModal("school")}
            className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs flex items-center gap-1.5 shadow-xs transition-transform active:scale-95"
          >
            <Building2 className="w-3.5 h-3.5" />
            <span>طلب اعتماد مدرسة</span>
          </button>
        </div>
      </section>

      <DirectoryApplicationModal
        isOpen={dirModalOpen}
        onClose={() => setDirModalOpen(false)}
        defaultType={dirModalType}
        defaultName={profile?.name || ""}
        defaultEmail={user?.email || profile?.email || ""}
        defaultPhone={profile?.phone || ""}
      />
    </div>
  );
}
