"use client";

import React from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Crown,
  Building2,
  GraduationCap,
  MessageCircle,
  Sparkles,
  BookOpen,
  ShieldCheck,
  Truck,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import { getWhatsAppLink } from "@/lib/constants";
import { SUBSCRIPTION_PLANS } from "@/lib/platform-store";

export default function SubscriptionsPage() {
  const { language } = useApp();
  const isEn = language === "en";

  const studentPlans = SUBSCRIPTION_PLANS.student;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-14">
      {/* Header */}
      <div className="text-center max-w-3xl mx-auto space-y-4">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 text-xs font-black border border-amber-200 dark:border-amber-800/50">
          <Crown className="w-4 h-4 text-amber-500" />
          <span>
            {isEn
              ? "Official SUPER MIND Plans & Curriculum Packages"
              : "باقات الاشتراك والمناهج الرسمية في منصة العقل الخارق"}
          </span>
        </div>

        <h1 className="text-3xl sm:text-5xl font-black text-slate-900 dark:text-white leading-tight">
          {isEn
            ? "Flexible Plans for Students, Coaches & Schools"
            : "خطط مرنة للطلاب، المدربين، والمدارس"}
        </h1>

        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
          {isEn
            ? "All currently open learning tools remain 100% free during our open-access phase. Student packages below unlock official full-access subscriptions and printed physical curriculum kits."
            : "جميع الأقسام والأدوات المفتوحة حالياً متاحة مجاناً بالكامل للجميع دون أي قيود. كما نوفر الباقات الرسمية المعتمدة لاشتراكات الطلاب والنسخ المطبوعة من المناهج والحقائب التدريبية."}
        </p>
      </div>

      {/* Free Access Assurance Banner */}
      <div className="rounded-3xl bg-gradient-to-l from-emerald-50 via-teal-50/70 to-white dark:from-emerald-950/40 dark:via-slate-900 dark:to-slate-900 border border-emerald-200 dark:border-emerald-800/50 p-5 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="p-2.5 rounded-2xl bg-emerald-600 text-white shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-sm sm:text-base font-black text-slate-900 dark:text-white">
              {isEn
                ? "Open Access Policy Active"
                : "جميع أقسام التدريب المفتوحة متاحة مجاناً للجميع"}
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5 leading-relaxed">
              {isEn
                ? "No section is locked currently; future plan reviews will only take effect after explicit Administration approval."
                : "نحافظ على مجانية الأدوات التدريبية المفتوحة لجميع أبنائنا الطلبة، ولا يتم تفعيل أي قيد إضافي إلا بقرار رسمي من الإدارة."}
            </p>
          </div>
        </div>
        <Link
          href="/mental-arithmetic"
          className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black shrink-0"
        >
          {isEn ? "Start Free Training" : "ابدأ التدريب مجاناً"}
        </Link>
      </div>

      {/* Section 1: Students Plans Table & Cards */}
      <section className="space-y-7">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-brand-100 dark:bg-brand-950/60 text-brand-700 dark:text-brand-300">
            <GraduationCap className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
              {isEn
                ? "1. Student Packages (Platform Only vs. Platform + Printed Curriculum)"
                : "أولاً: اشتراكات الطلاب (المنصة فقط / المنصة + المنهج المطبوع)"}
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              {isEn
                ? "Choose your preferred duration in Iraqi Dinars (IQD) with optional physical printed books delivered to your home."
                : "اختر المدة المناسبة بالدينار العراقي، مع إمكانية إضافة النسخة المطبوعة من المنهج التي تُرسل إلى المنزل."}
            </p>
          </div>
        </div>

        {/* Clean Comparison Matrix Table */}
        <div className="overflow-x-auto rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
          <table className="w-full text-right text-sm">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-800">
                <th className="py-4 px-5 font-black text-slate-900 dark:text-white">
                  {isEn ? "Duration" : "المدة"}
                </th>
                <th className="py-4 px-5 font-black text-brand-700 dark:text-brand-300">
                  {isEn ? "Platform Only" : "المنصة فقط"}
                </th>
                <th className="py-4 px-5 font-black text-emerald-700 dark:text-emerald-300">
                  {isEn ? "Platform + Printed Curriculum" : "المنصة + المنهج المطبوع"}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {studentPlans.map((plan) => (
                <tr
                  key={plan.id}
                  className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors"
                >
                  <td className="py-3.5 px-5 font-black text-slate-900 dark:text-white">
                    {plan.durationLabel}
                    {plan.popular && (
                      <span className="ms-2 inline-block px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-black">
                        {isEn ? "Popular" : "الأكثر طلباً"}
                      </span>
                    )}
                  </td>
                  <td className="py-3.5 px-5 font-mono font-black text-slate-800 dark:text-slate-200">
                    {plan.priceFormatted}
                  </td>
                  <td className="py-3.5 px-5 font-mono font-black text-emerald-700 dark:text-emerald-400">
                    {plan.withCurriculumPriceFormatted}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Interactive Student Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {studentPlans.map((plan) => (
            <div
              key={plan.id}
              className={`rounded-3xl p-6 bg-white dark:bg-slate-900 border-2 flex flex-col justify-between shadow-sm transition-all ${
                plan.popular
                  ? "border-brand-600 ring-4 ring-brand-500/10 shadow-xl"
                  : "border-slate-200 dark:border-slate-800"
              }`}
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 text-[10px] font-black">
                    <Sparkles className="w-3 h-3" />
                    <span>{plan.badge}</span>
                  </span>
                </div>

                <div>
                  <h3 className="text-lg font-black text-slate-900 dark:text-white">
                    {plan.name}
                  </h3>
                  <div className="mt-3 space-y-2 rounded-2xl bg-slate-50 dark:bg-slate-800/60 p-3.5 border border-slate-100 dark:border-slate-700">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-slate-500 dark:text-slate-400">
                        المنصة فقط
                      </span>
                      <span className="font-mono font-black text-base text-brand-700 dark:text-brand-300">
                        {plan.priceFormatted}
                      </span>
                    </div>
                    <div className="h-px bg-slate-200 dark:bg-slate-700" />
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-emerald-700 dark:text-emerald-400">
                        المنصة + المنهج المطبوع
                      </span>
                      <span className="font-mono font-black text-base text-emerald-700 dark:text-emerald-300">
                        {plan.withCurriculumPriceFormatted}
                      </span>
                    </div>
                  </div>
                </div>

                <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-300">
                  {plan.features.map((f, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-6 space-y-2">
                <a
                  href={getWhatsAppLink(
                    `مرحباً إدارة منصة العقل الخارق، أرغب بالاشتراك في باقة الطالب (${plan.name} — المنصة فقط بسعر ${plan.priceFormatted}).`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-2.5 px-3 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-black text-xs flex items-center justify-center gap-1.5 shadow-sm transition-colors"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>المنصة فقط ({plan.priceFormatted})</span>
                </a>
                <a
                  href={getWhatsAppLink(
                    `مرحباً إدارة منصة العقل الخارق، أرغب بالاشتراك في باقة الطالب (${plan.name} + المنهج المطبوع بسعر ${plan.withCurriculumPriceFormatted}).`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs flex items-center justify-center gap-1.5 shadow-sm transition-colors"
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>مع المنهج المطبوع ({plan.withCurriculumPriceFormatted})</span>
                </a>
              </div>
            </div>
          ))}
        </div>

        {/* Standalone Printed Curriculum Box */}
        <div className="rounded-3xl bg-gradient-to-br from-amber-50 via-white to-orange-50/70 dark:from-amber-950/20 dark:via-slate-900 dark:to-slate-900 border-2 border-amber-300/80 dark:border-amber-800/50 p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6 shadow-sm">
          <div className="space-y-2.5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/15 text-amber-800 dark:text-amber-300 text-xs font-black">
              <BookOpen className="w-4 h-4" />
              <span>المنهج المطبوع منفرداً</span>
            </div>
            <h3 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
              طلب المنهج المطبوع منفرداً:{" "}
              <span className="text-brand-700 dark:text-amber-400 font-mono">
                15,000 د.ع
              </span>{" "}
              لكل مستوى
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 flex items-center gap-2 leading-relaxed">
              <Truck className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>
                النسخة مطبوعة وتُرسل للمنزل مباشرة، وتُحدَّد أجور التوصيل بصورة منفصلة حسب المحافظة.
              </span>
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              href="/curriculum"
              className="px-5 py-3 rounded-2xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-black text-xs shadow-sm"
            >
              تصفح مستويات المنهج
            </Link>
            <a
              href={getWhatsAppLink(
                "مرحباً أستاذ قتادة كريم، أود طلب المنهج المطبوع منفرداً (15,000 د.ع لكل مستوى) والاستفسار عن أجور التوصيل."
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="px-5 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs flex items-center gap-2 shadow-md"
            >
              <MessageCircle className="w-4 h-4" />
              <span>اطلب المنهج عبر WhatsApp</span>
            </a>
          </div>
        </div>
      </section>

      {/* Section 2 & 3: Trainers & Schools — Annual Only, No Public Prices */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Trainers Annual Plan */}
        <div className="rounded-3xl p-7 sm:p-8 bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white border border-indigo-700/40 shadow-xl flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-400/20 border border-amber-400/30 text-amber-300 text-xs font-black">
              <Crown className="w-4 h-4" />
              <span>اشتراك سنوي للمدربين</span>
            </div>
            <h2 className="text-2xl font-black text-white">
              ثانياً: اشتراك المدربين المعتمدين (سنوي فقط)
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              توثيق حساب المدرب رسمياً وإدراج الاسم في دليل مدربي المنصة، مع لوحة متابعة الطلاب وإرسال الواجبات والتقارير المعتمدة، بالإضافة إلى مزايا الشراكة لطلاب المدربين.
            </p>
            <ul className="space-y-2.5 text-xs sm:text-sm text-slate-200">
              {SUBSCRIPTION_PLANS.trainer[0].features.map((f, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>{f}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="pt-4 border-t border-white/10 space-y-3">
            <p className="text-[11px] text-amber-200 font-bold">
              يُحدَّد التفعيل والشروط والخصومات الخاصة بالمدربين بالتنسيق المباشر مع الإدارة.
            </p>
            <a
              href={getWhatsAppLink(
                "مرحباً إدارة منصة العقل الخارق، أنا مدرب وأود التواصل للاستفسار عن الاشتراك السنوي للمدربين وتفعيل الحساب عبر الإدارة."
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-3.5 px-5 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-sm flex items-center justify-center gap-2 shadow-lg transition-colors"
            >
              <MessageCircle className="w-5 h-5" />
              <span>تواصل مع الإدارة عبر WhatsApp</span>
            </a>
          </div>
        </div>

        {/* Schools & Institutions Annual Plan */}
        <div className="rounded-3xl p-7 sm:p-8 bg-gradient-to-br from-emerald-950 via-slate-900 to-indigo-950 text-white border border-emerald-700/40 shadow-xl flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-400/20 border border-emerald-400/30 text-emerald-300 text-xs font-black">
              <Building2 className="w-4 h-4" />
              <span>شراكة سنوية للمدارس والمراكز</span>
            </div>
            <h2 className="text-2xl font-black text-white">
              ثالثاً: اشتراك المدارس والمؤسسات التعليمية (سنوي فقط)
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              اعتماد رسمي للمؤسسة في دليل المدارس، توفير نسخ مناهج مطبوعة بهوية المدرسة، تدريب الكادر التعليمي، وتنسيق مزايا خاصة لطلبة المؤسسة الشريكة بإشراف الإدارة.
            </p>
            <ul className="space-y-2.5 text-xs sm:text-sm text-slate-200">
              {SUBSCRIPTION_PLANS.school.features.map((f, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>{f}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="pt-4 border-t border-white/10 space-y-3">
            <p className="text-[11px] text-emerald-200 font-bold">
              للاطلاع على اتفاقية الشراكة السنوية والامتيازات الخاصة بمدرستكم تواصلوا مباشرة مع الإدارة.
            </p>
            <a
              href={getWhatsAppLink(
                "مرحباً إدارة منصة العقل الخارق، نرغب بالتواصل مع الإدارة للاشتراك السنوي للمدارس والمؤسسات التعليمية وترتيب الشراكة."
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-3.5 px-5 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-sm flex items-center justify-center gap-2 shadow-lg transition-colors"
            >
              <MessageCircle className="w-5 h-5" />
              <span>تواصل مع الإدارة عبر WhatsApp</span>
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
