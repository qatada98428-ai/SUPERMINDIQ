/**
 * SUPER MIND Intelligence Ecosystem — 6 Student-Facing Flagship Sections
 *
 * Architectural separation:
 * - Student UI organizes experiences into 6 meaningful educational pillars below.
 * - The 8 mathematical axes & 40 templates live strictly inside the internal engine
 *   (`src/lib/challenge-l1/`) and are never exposed as technical codes to students.
 */

export type IntelligenceSectionSlug =
  | "cognitive-abilities"
  | "competitions-simulator"
  | "gifted-prep"
  | "acceleration"
  | "challenges"
  | "my-journey";

export interface IntelligenceSectionConfig {
  slug: IntelligenceSectionSlug;
  href: string;
  order: number;
  titleAr: string;
  titleEn: string;
  taglineAr: string;
  taglineEn: string;
  descriptionAr: string;
  descriptionEn: string;
  statusBadgeAr: string;
  statusBadgeEn: string;
  statusTone: "emerald" | "amber" | "sky" | "purple" | "rose";
  highlightsAr: string[];
  highlightsEn: string[];
  ctaAr: string;
  ctaEn: string;
  /** Tailwind theme palette tokens for section identity */
  theme: {
    cardBg: string;
    heroBg: string;
    border: string;
    pillBg: string;
    pillText: string;
    buttonBg: string;
    accentRing: string;
  };
}

export const INTELLIGENCE_SECTIONS: readonly IntelligenceSectionConfig[] = [
  {
    slug: "cognitive-abilities",
    href: "/intelligence/cognitive-abilities",
    order: 1,
    titleAr: "تنمية القدرات العقلية",
    titleEn: "Cognitive Abilities",
    taglineAr: "برنامج تدريجي لبناء التفكير وحل المشكلات",
    taglineEn: "Progressive program for reasoning & problem solving",
    descriptionAr:
      "رحلة تعليمية متدرجة تنمّي التفكير العددي والبصري والمكاني والمنطقي ومهارات الاستدلال، عبر دروس بصرية واضحة وتدريبات تفاعلية ومستويات متناسبة مع كل مرحلة.",
    descriptionEn:
      "A structured learning path developing numerical, visual, spatial, and logical reasoning through visual lessons, interactive drills, and progressive levels.",
    statusBadgeAr: "تأسيس المنهج • معاينة أولية متاحة",
    statusBadgeEn: "Curriculum Setup • Early Preview Available",
    statusTone: "purple",
    highlightsAr: [
      "دروس بصرية مبسطة وخطوات شرح واضحة",
      "تدريبات تفاعلية متدرجة حسب العمر والصف",
      "تلميحات تعليمية ذكية تنمّي الاستقلالية",
    ],
    highlightsEn: [
      "Clear visual lessons & step-by-step guidance",
      "Age-calibrated progressive interactive practice",
      "Guided hints that build independent thinking",
    ],
    ctaAr: "استكشاف المسار التعليمي",
    ctaEn: "Explore Learning Path",
    theme: {
      cardBg:
        "bg-gradient-to-br from-[#FAF8FF] via-white to-[#EFEAFF] dark:from-[#221D4A] dark:via-[#1B183B] dark:to-[#28205A]",
      heroBg:
        "bg-gradient-to-br from-[#6344F5] via-[#7C5CFC] to-[#4126B8]",
      border: "border-[#DAD0FF] dark:border-[#443A88]",
      pillBg: "bg-brand-100/90 dark:bg-brand-900/60",
      pillText: "text-brand-800 dark:text-brand-200",
      buttonBg: "clay-btn-purple",
      accentRing: "ring-brand-400/40",
    },
  },
  {
    slug: "competitions-simulator",
    href: "/intelligence/competitions-simulator",
    order: 2,
    titleAr: "محاكي المسابقات",
    titleEn: "Competition Simulator",
    taglineAr: "أجواء الاختبارات الفكرية والرياضية بتوقيت وتحليل",
    taglineEn: "Timed math & logic competition practice with analytics",
    descriptionAr:
      "بيئة محاكاة متكاملة للمسابقات الرياضية والفكرية مقسّمة حسب الفئات العمرية والمراحل الدراسية، مع مؤقت دقيق وتنظيم للأسئلة وتقرير تحليلي للأداء بعد التسليم.",
    descriptionEn:
      "A realistic simulation arena for mathematical and reasoning competitions organized by age bands, featuring timed sessions and post-exam performance insights.",
    statusBadgeAr: "قيد التجهيز • متاح بنك التدريب السابق",
    statusBadgeEn: "In Preparation • Classic Practice Available",
    statusTone: "amber",
    highlightsAr: [
      "نماذج متوازنة مقسّمة وفق المراحل العمرية",
      "مؤقت اختبار ومراجعة للأسئلة قبل التسليم",
      "تقرير نتائج وشرح تفصيلي بعد إنهاء المحاولة",
    ],
    highlightsEn: [
      "Balanced exam sets organized by grade bands",
      "Exam timer with review markers before submission",
      "Detailed performance report & solutions after submit",
    ],
    ctaAr: "دخول ساحة المحاكي",
    ctaEn: "Enter Simulator Arena",
    theme: {
      cardBg:
        "bg-gradient-to-br from-[#FFFBF0] via-white to-[#FFF1D6] dark:from-[#2B2219] dark:via-[#1C1936] dark:to-[#2F2418]",
      heroBg:
        "bg-gradient-to-br from-[#D97706] via-[#F59E0B] to-[#B45309]",
      border: "border-amber-300/80 dark:border-amber-700/50",
      pillBg: "bg-amber-100 dark:bg-amber-950/70",
      pillText: "text-amber-900 dark:text-amber-200",
      buttonBg: "clay-btn-amber",
      accentRing: "ring-amber-400/40",
    },
  },
  {
    slug: "gifted-prep",
    href: "/intelligence/gifted-prep",
    order: 3,
    titleAr: "المتميزون والموهوبون",
    titleEn: "Distinguished & Gifted",
    taglineAr: "تأهيل متخصص لاختبارات القبول بمسارين مرنين",
    taglineEn: "Specialized admission prep with dual-track structure",
    descriptionAr:
      "مساحة تأهيل منهجية لإعداد الطلاب لاختبارات القبول في مدارس المتميزين ومدارس الموهوبين، مصممة ببنية مرنة تفصل بين المسارين وتراعي متطلبات كل اختبار.",
    descriptionEn:
      "Dedicated preparation for Distinguished and Gifted school admission exams, architected with clean separation between both specialized tracks.",
    statusBadgeAr: "بنية جاهزة • قيد إعداد المحتوى",
    statusBadgeEn: "Structure Ready • Content Upcoming",
    statusTone: "emerald",
    highlightsAr: [
      "مسار مدارس المتميزين ومسار مدارس الموهوبين",
      "تنمية سرعة البديهة والاستنتاج غير التقليدي",
      "اختبارات تشخيصية وتدريبات موجهة لاحقاً",
    ],
    highlightsEn: [
      "Separate tracks for Distinguished & Gifted schools",
      "Sharpens rapid insight & non-routine deduction",
      "Diagnostic readiness drills coming next",
    ],
    ctaAr: "استعراض مسارات التأهيل",
    ctaEn: "View Prep Tracks",
    theme: {
      cardBg:
        "bg-gradient-to-br from-[#F0FDF9] via-white to-[#DFFAF1] dark:from-[#132C2C] dark:via-[#191A36] dark:to-[#112A28]",
      heroBg:
        "bg-gradient-to-br from-[#0F766E] via-[#10B981] to-[#047857]",
      border: "border-emerald-300/80 dark:border-emerald-700/50",
      pillBg: "bg-emerald-100 dark:bg-emerald-950/70",
      pillText: "text-emerald-900 dark:text-emerald-200",
      buttonBg: "clay-btn-mint",
      accentRing: "ring-emerald-400/40",
    },
  },
  {
    slug: "acceleration",
    href: "/intelligence/acceleration",
    order: 4,
    titleAr: "التسريع الدراسي",
    titleEn: "Academic Acceleration",
    taglineAr: "إعداد منهجي لاجتياز اختبارات التسريع الدراسي",
    taglineEn: "Structured readiness for academic acceleration exams",
    descriptionAr:
      "برنامج متخصص لتطوير المهارات العقلية والتحصيلية اللازمة لاجتياز اختبارات التسريع الدراسي بثقة، مع تدرج واضح يبني جاهزية الطالب خطوة بخطوة.",
    descriptionEn:
      "Focused preparation designed to build the reasoning maturity and mastery needed to pass academic acceleration exams with confidence.",
    statusBadgeAr: "بنية جاهزة • قيد إعداد المحتوى",
    statusBadgeEn: "Structure Ready • Content Upcoming",
    statusTone: "sky",
    highlightsAr: [
      "تطوير مهارات التفكير التحليلي والربط المنهجي",
      "تقييم الجاهزية قبل خوض اختبارات التسريع",
      "مسار تدريبي منظم يراعي انتقال الصفوف",
    ],
    highlightsEn: [
      "Analytical thinking & cross-grade concept mastery",
      "Readiness checkpoints ahead of official exams",
      "Structured progression across target grade leaps",
    ],
    ctaAr: "استعراض خطة التسريع",
    ctaEn: "View Acceleration Plan",
    theme: {
      cardBg:
        "bg-gradient-to-br from-[#F0F9FF] via-white to-[#E0F2FE] dark:from-[#12263F] dark:via-[#191A36] dark:to-[#10233B]",
      heroBg:
        "bg-gradient-to-br from-[#0369A1] via-[#0EA5E9] to-[#1D4ED8]",
      border: "border-sky-300/80 dark:border-sky-700/50",
      pillBg: "bg-sky-100 dark:bg-sky-950/70",
      pillText: "text-sky-900 dark:text-sky-200",
      buttonBg: "clay-btn-purple",
      accentRing: "ring-sky-400/40",
    },
  },
  {
    slug: "challenges",
    href: "/intelligence/challenges",
    order: 5,
    titleAr: "التحديات والمسابقات",
    titleEn: "Challenges & Events",
    taglineAr: "تحديات يومية وأسبوعية ومنافسات العقل الخارق",
    taglineEn: "Daily & weekly challenges and Super Mind events",
    descriptionAr:
      "ساحة متجددة للتحدي اليومي والأسبوعي والفعاليات الخاصة بمنصة العقل الخارق، تحفّز الاستمرارية وروح المنافسة الإيجابية بأسلوب ممتع.",
    descriptionEn:
      "A lively arena for daily sparks, weekly challenges, and special Super Mind events that nurture consistency and joyful competition.",
    statusBadgeAr: "قيد التجهيز • الإطلاق قريباً",
    statusBadgeEn: "In Preparation • Launching Soon",
    statusTone: "rose",
    highlightsAr: [
      "تحدي اليوم السريع لتنشيط الذهن",
      "تحديات أسبوعية متجددة بتصاعد مشوق",
      "فعاليات ومسابقات موسمية خاصة بالمنصة",
    ],
    highlightsEn: [
      "Quick daily brain-spark challenges",
      "Fresh weekly multi-step reasoning challenges",
      "Seasonal Super Mind platform events",
    ],
    ctaAr: "استعراض ساحة التحديات",
    ctaEn: "View Challenges Hub",
    theme: {
      cardBg:
        "bg-gradient-to-br from-[#FFF1F5] via-white to-[#FFE4EC] dark:from-[#33182A] dark:via-[#1C1836] dark:to-[#2D1425]",
      heroBg:
        "bg-gradient-to-br from-[#E11D48] via-[#FB7185] to-[#BE123C]",
      border: "border-rose-300/80 dark:border-rose-700/50",
      pillBg: "bg-rose-100 dark:bg-rose-950/70",
      pillText: "text-rose-900 dark:text-rose-200",
      buttonBg: "clay-btn-purple",
      accentRing: "ring-rose-400/40",
    },
  },
  {
    slug: "my-journey",
    href: "/intelligence/my-journey",
    order: 6,
    titleAr: "رحلة تطوري",
    titleEn: "My Growth Journey",
    taglineAr: "متابعة مهاراتك وإنجازاتك ونتائجك في مكان واحد",
    taglineEn: "Track your skills, milestones & results in one place",
    descriptionAr:
      "مساحتك الشخصية لمتابعة تطور قدراتك العقلية ونتائج تدريباتك واختباراتك وأوسمتك، بصورة واضحة ودقيقة تنعكس فيها إنجازاتك الفعلية فقط.",
    descriptionEn:
      "Your personal space to follow real skill growth, practice history, exam results, and earned milestones — grounded strictly in real activity.",
    statusBadgeAr: "جاهز للربط مع التدريبات",
    statusBadgeEn: "Ready for Real Progress Sync",
    statusTone: "purple",
    highlightsAr: [
      "ملخص واضح لتطور المهارات العقلية",
      "سجل الإنجازات والأوسمة المكتسبة فعلياً",
      "متابعة نتائج التدريبات والاختبارات بدقة",
    ],
    highlightsEn: [
      "Clear snapshot of your cognitive skill growth",
      "Authentic badges & earned milestones log",
      "Accurate history of practice & exam results",
    ],
    ctaAr: "فتح رحلة تطوري",
    ctaEn: "Open My Journey",
    theme: {
      cardBg:
        "bg-gradient-to-br from-[#FFF7ED] via-white to-[#F3EEFF] dark:from-[#2A1F38] dark:via-[#1B1838] dark:to-[#231C46]",
      heroBg:
        "bg-gradient-to-br from-[#7C3AED] via-[#9333EA] to-[#EA580C]",
      border: "border-purple-300/80 dark:border-purple-700/50",
      pillBg: "bg-purple-100 dark:bg-purple-950/70",
      pillText: "text-purple-900 dark:text-purple-200",
      buttonBg: "clay-btn-purple",
      accentRing: "ring-purple-400/40",
    },
  },
] as const;

export function getIntelligenceSection(
  slug: IntelligenceSectionSlug
): IntelligenceSectionConfig {
  return (
    INTELLIGENCE_SECTIONS.find((s) => s.slug === slug) ||
    INTELLIGENCE_SECTIONS[0]
  );
}
