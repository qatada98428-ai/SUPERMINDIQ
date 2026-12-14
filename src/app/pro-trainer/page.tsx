"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Award,
  BookOpen,
  Briefcase,
  CheckCircle2,
  Compass,
  Cpu,
  Grid3X3,
  MessageCircle,
  Sparkles,
  Users,
  Video,
  Box,
  ArrowLeft,
  ArrowRight,
  Send,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import { getWhatsAppLink } from "@/lib/constants";
import { COUNTRIES_WITH_GOVERNORATES } from "@/lib/platform-store";

interface ProgramPillar {
  id: string;
  number: string;
  titleAr: string;
  titleEn: string;
  subtitleAr: string;
  subtitleEn: string;
  descriptionAr: string;
  descriptionEn: string;
  highlightsAr: string[];
  highlightsEn: string[];
  icon: React.ComponentType<{ className?: string }>;
  accentClass: string;
}

const PRO_TRAINER_PILLARS: ProgramPillar[] = [
  {
    id: "soroban-math",
    number: "01",
    titleAr: "إعداد المدرب في الحساب الذهني والسوروبان",
    titleEn: "Mental Arithmetic & Soroban Coach Preparation",
    subtitleAr: "التأهيل التربوي والمنهجي الشامل",
    subtitleEn: "Comprehensive pedagogical & technical mastery",
    descriptionAr:
      "إتقان جميع مستويات السوروبان الياباني، خوارزميات أصدقاء الـ 5 والـ 10، التدريب التخيلي (فلاش أنزان)، وأساليب إدارة الصفوف وتقييم الطلاب باحترافية.",
    descriptionEn:
      "Master all Japanese Soroban stages, Small/Big Friend rules, Flash Anzan visualization, classroom management, and student assessment.",
    highlightsAr: [
      "قواعد الحساب الذهني التمهيدية والمتقدمة كاملة",
      "مهارات الإلقاء الصوتي والبصري وتدريب الأعمار المبكرة",
      "إدارة الحصص الإلكترونية والحضورية وبناء الخطط التدريبية",
    ],
    highlightsEn: [
      "Beginner through advanced mental arithmetic algorithms",
      "Audio/visual flash coaching techniques for young learners",
      "Online & in-person class facilitation and curriculum pacing",
    ],
    icon: Cpu,
    accentClass: "from-brand-600 to-indigo-600",
  },
  {
    id: "rubiks-cube",
    number: "02",
    titleAr: "مكعب روبيك",
    titleEn: "Rubik's Cube Coaching",
    subtitleAr: "من الأساسيات إلى تعليم السرعة",
    subtitleEn: "From foundational layers to speed-solving",
    descriptionAr:
      "تأهيل المدرب لتعليم حل مكعب روبيك خطوة بخطوة بطريقة مبسطة وممتعة للأطفال واليافعين، مع مهارات التفكير المكاني وتنظيم ورش التحدي.",
    descriptionEn:
      "Learn structured, kid-friendly methods for teaching Rubik's Cube solving, spatial reasoning, and engaging challenge workshops.",
    highlightsAr: [
      "منهجية التعليم التدريجي لغير المختصين والأطفال",
      "تنمية التركيز والذاكرة الحركية والصبر الذهني",
      "تنظيم بطولات مصغرة لمكعب روبيك في المراكز والمدارس",
    ],
    highlightsEn: [
      "Step-by-step instructional methodology for kids",
      "Building focus, spatial intuition, and pattern recognition",
      "Running mini speed-cube competitions for schools",
    ],
    icon: Box,
    accentClass: "from-amber-500 to-orange-600",
  },
  {
    id: "sudoku",
    number: "03",
    titleAr: "السودوكو",
    titleEn: "Sudoku Logic Coaching",
    subtitleAr: "المنطق الرياضي والاستنتاج الذهني",
    subtitleEn: "Mathematical logic & deductive reasoning",
    descriptionAr:
      "اكتساب استراتيجيات تدريس السودوكو بمستوياته المختلفة (4×4 و6×6 و9×9) لتعزيز التحليل المنطقي والتركيز لدى الطلبة دون الاعتماد على التخمين.",
    descriptionEn:
      "Master structured strategies for teaching 4×4, 6×6, and 9×9 Sudoku grids to strengthen deductive logic without guessing.",
    highlightsAr: [
      "استراتيجيات الحذف والاستنتاج المنطقي المنظم",
      "تدرج المستويات حسب الفئة العمرية للطالب",
      "دمج ألعاب السودوكو في الأنشطة الإثرائية والمدرسية",
    ],
    highlightsEn: [
      "Elimination and structured deductive techniques",
      "Age-calibrated difficulty progression paths",
      "Integrating Sudoku into enrichment workshops",
    ],
    icon: Grid3X3,
    accentClass: "from-emerald-500 to-teal-600",
  },
  {
    id: "monetize-expertise",
    number: "04",
    titleAr: "تحويل الخبرة إلى خدمة قابلة للبيع",
    titleEn: "Turning Expertise into a Sellable Service",
    subtitleAr: "بناء الباقات والتسعير والتعاقدات",
    subtitleEn: "Packaging, pricing & institutional offers",
    descriptionAr:
      "تحويل مهاراتك التدريبية إلى مشروع تعليمي مستدام عبر تصميم الباقات التدريبية، وضع خطط الأسعار، والتعاقد الاحترافي مع أولياء الأمور والمدارس والمراكز.",
    descriptionEn:
      "Transform your coaching skill into a sustainable educational service through compelling packages, pricing models, and school partnerships.",
    highlightsAr: [
      "صياغة عروض التدريب للمدارس والمعاهد وأولياء الأمور",
      "نماذج التسعير وإدارة الدورات الحضورية والأونلاين",
      "آليات بناء الثقة وتحقيق الاستمرارية للطلاب",
    ],
    highlightsEn: [
      "Crafting attractive proposals for parents & schools",
      "Pricing frameworks for online and physical cohorts",
      "Student retention and trust-building workflows",
    ],
    icon: Briefcase,
    accentClass: "from-rose-500 to-pink-600",
  },
  {
    id: "educational-content",
    number: "05",
    titleAr: "صناعة المحتوى التعليمي",
    titleEn: "Educational Content Creation",
    subtitleAr: "الحضور الرقمي والتواصل المؤثر",
    subtitleEn: "Digital storytelling & impact media",
    descriptionAr:
      "تعلم كيفية إعداد فيديوهات تعليمية قصيرة، شروحات تفاعلية جذابة، وحملات توعوية لأولياء الأمور تُظهر نتائج طلابك وتبني حضورك كمدرب موثوق.",
    descriptionEn:
      "Create crisp educational clips, visual explanations, and parent-focused campaigns that showcase student progress authentically.",
    highlightsAr: [
      "تخطيط وتصوير الشروحات التعليمية بأدوات بسيطة",
      "عرض إنجازات الطلاب بأسلوب تربوي احترافي",
      "استقطاب الطلبة عبر المنصات الرقمية بصدق وموثوقية",
    ],
    highlightsEn: [
      "Planning and filming engaging lessons with simple tools",
      "Showcasing student milestones ethically and persuasively",
      "Growing your coaching reach through trusted digital presence",
    ],
    icon: Video,
    accentClass: "from-sky-500 to-blue-600",
  },
  {
    id: "curriculum-authoring",
    number: "06",
    titleAr: "تأليف المناهج والحقائب التدريبية",
    titleEn: "Curriculum & Training Kit Authoring",
    subtitleAr: "تصميم الكتب والأدلة والمخرجات",
    subtitleEn: "Structuring books, workbooks & instructor guides",
    descriptionAr:
      "منهجية بناء كتاب تدريبي متكامل: تحديد الأهداف السلوكية، تسلسل التمارين، تصميم أوراق العمل والاختبارات الدورية، وإعداد دليل المدرب المرافق.",
    descriptionEn:
      "Learn how to structure progressive workbooks, behavioral objectives, periodic assessments, and complete trainer handbooks.",
    highlightsAr: [
      "هيكلة المستويات التدريبية وتوزيع الساعات المعتمدة",
      "كتابة التمارين المتدرجة والاختبارات التقويمية",
      "إعداد الحقائب التدريبية القابلة للطباعة والاستخدام المدرسي",
    ],
    highlightsEn: [
      "Structuring training levels and lesson pacing",
      "Authoring progressive problem sets and evaluations",
      "Preparing print-ready kits for centers and schools",
    ],
    icon: BookOpen,
    accentClass: "from-violet-600 to-purple-700",
  },
  {
    id: "events-opportunities",
    number: "07",
    titleAr: "الفعاليات وفرص العمل",
    titleEn: "Events & Career Opportunities",
    subtitleAr: "البطولات، الشراكات، وسوق العمل",
    subtitleEn: "Competitions, partnerships & real placements",
    descriptionAr:
      "تأهيل المدرب لتنظيم البطولات والمسابقات الطلابية، إدارة الفرق المشاركة في الفعاليات الرسمية، واكتشاف فرص العمل والتعاون مع المدارس ومبادرات المنصة.",
    descriptionEn:
      "Prepare to organize student tournaments, lead competitive cohorts, and unlock real teaching collaborations with partner institutions.",
    highlightsAr: [
      "آلية التحكيم وتنظيم البطولات المدرسية والمحلية",
      "إعداد الفرق المتنافسة في الحساب الذهني وألعاب الذكاء",
      "فرص التعاون والانضمام لمشاريع منصة العقل الخارق",
    ],
    highlightsEn: [
      "Tournament organization and fair judging protocols",
      "Preparing competitive student squads",
      "Collaboration & placement opportunities within our network",
    ],
    icon: Award,
    accentClass: "from-teal-500 to-emerald-600",
  },
];

export default function ProTrainerProgramPage() {
  const { language, playFx } = useApp();
  const isEn = language === "en";
  const ArrowIcon = isEn ? ArrowRight : ArrowLeft;

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [country, setCountry] = useState("العراق");
  const [governorate, setGovernorate] = useState("الأنبار");
  const [background, setBackground] = useState("مدرب / معلم رياضيات");
  const [selectedPillars, setSelectedPillars] = useState<string[]>([
    "soroban-math",
    "monetize-expertise",
  ]);
  const [notes, setNotes] = useState("");
  const [submittedNotice, setSubmittedNotice] = useState(false);

  const togglePillar = (id: string) => {
    playFx("toggle");
    setSelectedPillars((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleInterestSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    playFx("fanfare");

    const chosenTitles = PRO_TRAINER_PILLARS.filter((p) =>
      selectedPillars.includes(p.id)
    ).map((p) => p.titleAr);

    const msg = [
      "مرحباً إدارة منصة العقل الخارق (SUPER MIND)،",
      "أرغب بتسجيل الاهتمام والحجز في «برنامج المدرب المحترف»:",
      `• الاسم الكامل: ${fullName.trim()}`,
      `• رقم الهاتف / واتساب: ${phone.trim()}`,
      `• البلد والمحافظة: ${country} - ${governorate}`,
      `• الخلفية الحالية: ${background}`,
      `• المحاور المطلوبة (${chosenTitles.length}): ${
        chosenTitles.length > 0 ? chosenTitles.join("، ") : "البرنامج المتكامل (جميع المحاور السبعة)"
      }`,
      notes.trim() ? `• ملاحظات إضافية: ${notes.trim()}` : "",
    ]
      .filter(Boolean)
      .join("\n");

    setSubmittedNotice(true);
    window.open(getWhatsAppLink(msg), "_blank", "noopener,noreferrer");
  };

  const scrollToForm = () => {
    playFx("pop");
    const el = document.getElementById("pro-trainer-booking");
    el?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-14">
      {/* Hero Banner */}
      <section className="clay-banner-lavender relative overflow-hidden rounded-[2.5rem] p-7 sm:p-12 lg:p-14 text-white shadow-2xl">
        <div className="absolute -top-20 -right-20 w-80 h-80 bg-white/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-20 -left-20 w-80 h-80 bg-amber-400/20 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 max-w-3xl space-y-5">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-400/20 border border-amber-300/40 text-amber-200 text-xs sm:text-sm font-black">
            <Sparkles className="w-4 h-4 text-amber-300" />
            <span>
              {isEn
                ? "SUPER MIND Professional Academy Track"
                : "المسار التأهيلي المتكامل — منصة العقل الخارق"}
            </span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-black leading-tight">
            {isEn ? "Professional Trainer Program" : "برنامج المدرب المحترف"}
          </h1>

          <p className="text-sm sm:text-lg text-white/90 leading-relaxed">
            {isEn
              ? "A comprehensive 7-pillar program preparing specialized coaches in Mental Arithmetic, Rubik's Cube, Sudoku, curriculum authoring, educational media, service packaging, and real tournament & career opportunities."
              : "برنامج تدريبي وتطبيقي متكامل ينقلك من إتقان المهارات الذهنية والتعليمية إلى بناء خدمة تدريبية احترافية، صناعة المحتوى، تأليف المناهج والحقائب، واغتنام الفعاليات وفرص العمل الحقيقية."}
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={scrollToForm}
              className="px-7 py-3.5 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-sm shadow-xl transition-transform hover:scale-[1.03] inline-flex items-center gap-2"
            >
              <span>{isEn ? "Register Interest & Book Now" : "سجّل اهتمامك واحجز مقعدك"}</span>
              <ArrowIcon className="w-4 h-4" />
            </button>

            <a
              href={getWhatsAppLink(
                "مرحباً إدارة منصة العقل الخارق، أود الاستفسار عن «برنامج المدرب المحترف» ومواعيد الدفعة القادمة."
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="px-6 py-3.5 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-sm shadow-lg inline-flex items-center gap-2"
            >
              <MessageCircle className="w-4 h-4" />
              <span>{isEn ? "Direct WhatsApp Inquiry" : "استفسار مباشر عبر WhatsApp"}</span>
            </a>
          </div>
        </div>
      </section>

      {/* 7 Pillars Grid */}
      <section className="space-y-8">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-brand-100 dark:bg-brand-950/60 text-brand-700 dark:text-brand-300 text-xs font-black">
            <Compass className="w-4 h-4" />
            <span>{isEn ? "The 7 Program Pillars" : "محاور برنامج المدرب المحترف"}</span>
          </div>
          <h2 className="text-2xl sm:text-4xl font-black text-slate-900 dark:text-white">
            {isEn
              ? "7 Integrated Tracks for Modern Mind Coaches"
              : "7 محاور عملية لبناء مدرب متكامل ومستدام"}
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
            {isEn
              ? "Click any track card to include it in your personalized booking request below."
              : "اضغط على أي محور لإضافته أو تخصيصه في طلب الحجز والتسجيل أسفل الصفحة."}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {PRO_TRAINER_PILLARS.map((pillar) => {
            const Icon = pillar.icon;
            const isSelected = selectedPillars.includes(pillar.id);
            return (
              <div
                key={pillar.id}
                onClick={() => togglePillar(pillar.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    togglePillar(pillar.id);
                  }
                }}
                className={`cursor-pointer rounded-3xl p-6 bg-white dark:bg-slate-900 border-2 transition-all flex flex-col justify-between gap-4 shadow-sm hover:-translate-y-1 ${
                  isSelected
                    ? "border-brand-600 ring-4 ring-brand-500/10 shadow-lg"
                    : "border-slate-200 dark:border-slate-800"
                }`}
              >
                <div className="space-y-3.5">
                  <div className="flex items-center justify-between">
                    <div
                      className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${pillar.accentClass} text-white flex items-center justify-center shadow-md`}
                    >
                      <Icon className="w-6 h-6" />
                    </div>
                    <span className="px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-mono text-xs font-black">
                      #{pillar.number}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-lg font-black text-slate-900 dark:text-white leading-snug">
                      {isEn ? pillar.titleEn : pillar.titleAr}
                    </h3>
                    <div className="text-[11px] font-bold text-brand-600 dark:text-brand-300 mt-0.5">
                      {isEn ? pillar.subtitleEn : pillar.subtitleAr}
                    </div>
                  </div>

                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {isEn ? pillar.descriptionEn : pillar.descriptionAr}
                  </p>

                  <ul className="space-y-1.5 pt-1">
                    {(isEn ? pillar.highlightsEn : pillar.highlightsAr).map((item, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2 text-[11px] font-semibold text-slate-700 dark:text-slate-300"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs font-black">
                  <span
                    className={
                      isSelected
                        ? "text-brand-600 dark:text-brand-300"
                        : "text-slate-400"
                    }
                  >
                    {isSelected
                      ? isEn
                        ? "Selected in Booking ✓"
                        : "محدد في طلب الحجز ✓"
                      : isEn
                      ? "Click to include"
                      : "اضغط لاختيار المحور"}
                  </span>
                  <span className="w-6 h-6 rounded-full flex items-center justify-center bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200">
                    {isSelected ? "✓" : "+"}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Interactive Interest Registration & WhatsApp Booking Form */}
      <section
        id="pro-trainer-booking"
        className="rounded-[2.5rem] bg-white dark:bg-slate-900 border-2 border-brand-200/80 dark:border-brand-800/60 p-6 sm:p-10 shadow-xl space-y-6"
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-5">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 text-xs font-black text-emerald-600 dark:text-emerald-400">
              <Users className="w-4 h-4" />
              <span>{isEn ? "Interest & Seat Booking" : "تسجيل الاهتمام والحجز الرسمي"}</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
              {isEn
                ? "Join the Next Pro Trainer Cohort"
                : "نموذج تسجيل الاهتمام والحجز عبر WhatsApp"}
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              {isEn
                ? "Fill out your details and selected tracks to send a formatted booking inquiry directly to SUPER MIND Administration."
                : "املأ بياناتك واختر المحاور التي تهمك ليتم إرسال طلب الحجز منسقاً مباشرةً إلى إدارة المنصة عبر واتساب."}
            </p>
          </div>
          <Link
            href="/subscriptions"
            className="text-xs font-black text-brand-600 dark:text-brand-300 hover:underline shrink-0"
          >
            {isEn ? "View Annual Trainer Membership →" : "الاطلاع على عضوية المدربين ←"}
          </Link>
        </div>

        <form onSubmit={handleInterestSubmit} className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-black text-slate-700 dark:text-slate-200 block">
                الاسم الكامل *
              </label>
              <input
                type="text"
                required
                minLength={3}
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="مثال: أ. مصطفى كريم"
                className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-bold focus:ring-2 focus:ring-brand-500 focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-black text-slate-700 dark:text-slate-200 block">
                رقم الهاتف / واتساب *
              </label>
              <input
                type="tel"
                required
                dir="ltr"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="0780..."
                className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-mono font-bold focus:ring-2 focus:ring-brand-500 focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-black text-slate-700 dark:text-slate-200 block">
                الصفة / الخلفية الحالية
              </label>
              <select
                value={background}
                onChange={(e) => setBackground(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-bold focus:ring-2 focus:ring-brand-500 focus:outline-none"
              >
                <option value="مدرب / معلم رياضيات">مدرب / معلم رياضيات</option>
                <option value="خريج جامعي / باحث عن تخصص تدريبي">خريج جامعي / باحث عن تخصص تدريبي</option>
                <option value="إدارة مدرسة أو مركز تعليمي">إدارة مدرسة أو مركز تعليمي</option>
                <option value="ولي أمر مهتم بالتأهيل">ولي أمر مهتم بالتأهيل</option>
                <option value="صانع محتوى تعليمي">صانع محتوى تعليمي</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-black text-slate-700 dark:text-slate-200 block">
                البلد
              </label>
              <select
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-bold focus:ring-2 focus:ring-brand-500 focus:outline-none"
              >
                <option value="العراق">العراق</option>
                <option value="خارج العراق">خارج العراق / دول أخرى</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-black text-slate-700 dark:text-slate-200 block">
                المحافظة
              </label>
              <select
                value={governorate}
                onChange={(e) => setGovernorate(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-bold focus:ring-2 focus:ring-brand-500 focus:outline-none"
              >
                {COUNTRIES_WITH_GOVERNORATES["العراق"].map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
                <option value="أخرى">أخرى</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-black text-slate-700 dark:text-slate-200 block">
                ملاحظات أو أهداف التدريب (اختياري)
              </label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="مثال: مهتم بتأليف حقيبة وتنظيم دورات..."
                className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-bold focus:ring-2 focus:ring-brand-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="space-y-2">
            <span className="text-xs font-black text-slate-700 dark:text-slate-200 block">
              المحاور المختارة ({selectedPillars.length} من 7):
            </span>
            <div className="flex flex-wrap gap-2">
              {PRO_TRAINER_PILLARS.map((p) => {
                const active = selectedPillars.includes(p.id);
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => togglePillar(p.id)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-black transition-all border ${
                      active
                        ? "bg-brand-600 text-white border-brand-600 shadow-sm"
                        : "bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700"
                    }`}
                  >
                    {p.number}. {p.titleAr}
                  </button>
                );
              })}
            </div>
          </div>

          {submittedNotice && (
            <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs font-bold text-emerald-800 dark:text-emerald-200 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>
                تم تجهيز طلب التسجيل وفتح نافذة WhatsApp للتنسيق المباشر مع إدارة المنصة!
              </span>
            </div>
          )}

          <div className="flex flex-col sm:flex-row items-center gap-3 pt-2">
            <button
              type="submit"
              className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-black text-sm shadow-lg flex items-center justify-center gap-2"
            >
              <Send className="w-4 h-4" />
              <span>إرسال طلب التسجيل والحجز عبر WhatsApp</span>
            </button>

            <a
              href={getWhatsAppLink(
                "مرحباً إدارة منصة العقل الخارق، أرغب بالتواصل السريع لحجز مقعد في «برنامج المدرب المحترف»."
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto px-6 py-4 rounded-2xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-white font-black text-xs flex items-center justify-center gap-2"
            >
              <MessageCircle className="w-4 h-4 text-emerald-600" />
              <span>تواصل مباشر سريع</span>
            </a>
          </div>
        </form>
      </section>
    </div>
  );
}
