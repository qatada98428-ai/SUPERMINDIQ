"use client";

import React, { useState, useEffect, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  School,
  Building2,
  BookOpen,
  MessageCircle,
  ShieldCheck,
  MapPin,
  Award,
  Plus,
  RefreshCw,
} from "lucide-react";
import {
  SCHOOLS_DIRECTORY,
  SchoolProfile,
} from "@/lib/constants";
import { useApp } from "@/context/AppContext";
import { useAuth } from "@/context/AuthContext";
import {
  ApprovedSchoolDirectoryEntry,
  fetchApprovedDirectoryFromCloud,
} from "@/lib/platform-store";
import DirectoryApplicationModal from "@/components/directory/DirectoryApplicationModal";

export default function SchoolsDirectoryPage() {
  const { playFx } = useApp();
  const { user, profile } = useAuth();
  const [cloudSchools, setCloudSchools] = useState<ApprovedSchoolDirectoryEntry[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);

  const loadSchools = useCallback(async () => {
    setRefreshing(true);
    try {
      const { schools } = await fetchApprovedDirectoryFromCloud();
      setCloudSchools(schools || []);
    } finally {
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadSchools();
    const onUpdated = () => loadSchools();
    const onFocus = () => loadSchools();
    window.addEventListener("supermind:directory-updated", onUpdated);
    window.addEventListener("focus", onFocus);
    return () => {
      window.removeEventListener("supermind:directory-updated", onUpdated);
      window.removeEventListener("focus", onFocus);
    };
  }, [loadSchools]);

  const realStaticSchools = SCHOOLS_DIRECTORY.filter((s) => !s.isPlaceholder);
  const totalSchoolsCount = realStaticSchools.length + cloudSchools.length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-10">
      {/* Compact Header Banner */}
      <section className="clay-banner-mint relative overflow-hidden text-[#0F2F2E] p-6 sm:p-9">
        <div className="absolute -top-16 -right-16 w-96 h-96 bg-white/30 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-16 -left-16 w-96 h-96 bg-amber-300/20 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="max-w-2xl space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-white/85 text-[#0F766E] text-xs font-black shadow-sm">
                <School className="w-3.5 h-3.5 text-[#0F766E]" />
                <span>المؤسسات والمدارس التي تعتمد برنامج العقل الخارق رسمياً</span>
              </div>
              <span className="px-3 py-1 rounded-full bg-emerald-600 text-white text-xs font-black">
                🏫 {totalSchoolsCount} مؤسسة معتمدة
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-[#0F2F2E] leading-tight">
              المدارس والمؤسسات التي تعتمد برنامج العقل الخارق
            </h1>

            <p className="text-[#114542] text-xs sm:text-sm font-medium leading-relaxed">
              المدارس الأهلية المعتمدة التي تتبنى رسمياً مناهج وحقائب برنامج العقل الخارق وتدريس السوروبان والفلاش أنزان بإشراف وتأليف الأستاذ قتادة كريم.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0 self-start lg:self-center">
            <button
              type="button"
              onClick={() => loadSchools()}
              disabled={refreshing}
              title="تحديث القائمة"
              className="p-2.5 rounded-xl bg-white/75 hover:bg-white text-[#0F2F2E] border border-emerald-200 transition-colors"
            >
              <RefreshCw className={`w-4 h-4 ${refreshing ? "animate-spin" : ""}`} />
            </button>
            <Link
              href="/trainers"
              className="px-4 py-2.5 rounded-xl bg-white/85 hover:bg-white text-[#0F2F2E] font-bold text-xs flex items-center gap-1.5 border border-emerald-200"
            >
              <Award className="w-4 h-4 text-amber-500" />
              <span>الاعتمادات والمدربون</span>
            </Link>
            <button
              type="button"
              onClick={() => {
                playFx("pop");
                setModalOpen(true);
              }}
              className="px-4 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-black text-xs shadow-md flex items-center gap-1.5 transition-transform active:scale-95"
            >
              <Plus className="w-4 h-4" />
              <span>طلب اعتماد مدرسة</span>
            </button>
          </div>
        </div>
      </section>

      {/* Accredited Partner Schools Grid (Real Accredited Schools Only) */}
      <section className="space-y-6">
        <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3.5">
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
            المؤسسات المعتمدة ونسخ المناهج الرسمية
          </h2>
          <span className="text-xs text-emerald-600 dark:text-emerald-400 font-bold">
            ● {totalSchoolsCount} شركاء منهج معتمدون
          </span>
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
                      <img src={cs.logoUrl} alt={cs.name} className="w-full h-full object-cover" />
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

          {realStaticSchools.map((school: SchoolProfile) => {

            const directWhatsapp = `https://wa.me/${school.whatsapp.replace(/[^0-9]/g, "")}?text=${encodeURIComponent(
              `مرحباً إدارة ${school.name}، أود الاستفسار عن منهاج العقل الخارق المعتمد لديكم.`
            )}`;

            return (
              <div
                key={school.id}
                className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-xl hover:shadow-2xl transition-all duration-300 hover:-translate-y-1 flex flex-col justify-between space-y-5"
              >
                <div className="space-y-4">
                  {/* The Official Book Cover Photo / School Emblem Proudly Displayed in Front of School */}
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

                  {/* School Info */}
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

      {/* Subtle Bottom Accreditation Invitation Strip */}
      <section className="rounded-3xl bg-slate-50 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 p-5 sm:p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <ShieldCheck className="w-6 h-6 text-emerald-600 shrink-0 mt-0.5" />
          <div className="space-y-0.5">
            <div className="text-sm sm:text-base font-black text-slate-900 dark:text-white">
              هل تمثل إدارة مدرسة أو مركزاً تعليمياً وترغب باعتماد منهاج العقل الخارق؟
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              قدّم بيانات مدرستك خلال دقيقة واحدة، وفور المراجعة والاعتماد تظهر رسمياً في الدليل للجميع.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            playFx("pop");
            setModalOpen(true);
          }}
          className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs flex items-center gap-1.5 shadow-xs shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>طلب اعتماد مدرسة</span>
        </button>
      </section>

      <DirectoryApplicationModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        defaultType="school"
        defaultName={profile?.name || ""}
        defaultEmail={user?.email || profile?.email || ""}
        defaultPhone={profile?.phone || ""}
      />
    </div>
  );
}
