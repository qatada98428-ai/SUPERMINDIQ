/**
 * SUPER MIND — Future Commercial Feature-Gate Governance Configuration
 *
 * IMPORTANT POLICY DECISION:
 * - Current access across all open modules remains 100% FREE.
 * - Do NOT enforce automatic paywalls on or after PLANNED_REVIEW_DATE;
 *   restriction enforcement requires explicit Admin approval & configuration update.
 */

export type CommercialTierKey = "free" | "student_paid" | "partner_school_trainer";

export interface FutureFeatureGateRule {
  moduleId: string;
  labelAr: string;
  labelEn: string;
  currentMode: "open_free" | "subscription_required";
  plannedModeAfterReview: "subscription_required" | "remain_free";
  adminEnabledOverride: boolean;
}

export const COMMERCIAL_GOVERNANCE_CONFIG = {
  /** Global master switch for general modules — only the 3 explicit Pro tools require subscription */
  PAYWALL_ENFORCEMENT_ENABLED: false,
  /** Scheduled review date (never auto-locks modules by date alone) */
  PLANNED_REVIEW_DATE: "2027-01-01",
  /** Requires explicit human Admin sign-off flag */
  REQUIRE_EXPLICIT_ADMIN_APPROVAL: true,
  /** Internal reference fee for annual School/Trainer plan (never displayed on public pages) */
  INTERNAL_ANNUAL_INSTITUTION_REFERENCE_IQD: 150000,
  /** Partner student discount percentage managed strictly by Admin in private communication */
  PARTNER_STUDENT_DISCOUNT_PERCENT: 50,
  /** Standalone printed curriculum level price (delivery calculated separately) */
  CURRICULUM_STANDALONE_PRICE_IQD: 15000,
} as const;

export const FUTURE_FEATURE_GATES: readonly FutureFeatureGateRule[] = [
  {
    moduleId: "mental_arithmetic_core",
    labelAr: "قسم الحساب الذهني والسوروبان (التعليم، العداد، فلاش أنزان، البالونات، تحدي الفرق)",
    labelEn: "Mental Arithmetic & Soroban Core",
    currentMode: "open_free",
    plannedModeAfterReview: "remain_free",
    adminEnabledOverride: false,
  },
  {
    moduleId: "secrets_of_numbers",
    labelAr: "قسم أسرار الرياضيات",
    labelEn: "Secrets of Numbers",
    currentMode: "open_free",
    plannedModeAfterReview: "remain_free",
    adminEnabledOverride: false,
  },
  {
    moduleId: "cognitive_abilities",
    labelAr: "القدرات العقلية والكانجارو (المستويات 1–6)",
    labelEn: "Cognitive Abilities & Kangaroo",
    currentMode: "open_free",
    plannedModeAfterReview: "remain_free",
    adminEnabledOverride: false,
  },
  {
    moduleId: "mind_games_suite",
    labelAr: "ألعاب الذكاء (الشطرنج، السودوكو، الذاكرة والتركيز)",
    labelEn: "Mind Games Suite",
    currentMode: "open_free",
    plannedModeAfterReview: "remain_free",
    adminEnabledOverride: false,
  },
  {
    moduleId: "pro_trainer_program",
    labelAr: "برنامج المدرب المحترف",
    labelEn: "Professional Trainer Program",
    currentMode: "open_free",
    plannedModeAfterReview: "remain_free",
    adminEnabledOverride: false,
  },
  {
    moduleId: "dictation_audio_generator",
    labelAr: "مولد أسئلة السماع الصوتي الاحترافي",
    labelEn: "Audio Dictation Question Generator",
    currentMode: "open_free",
    plannedModeAfterReview: "remain_free",
    adminEnabledOverride: false,
  },
  {
    moduleId: "competition_simulator",
    labelAr: "محاكي المسابقة الرسمي",
    labelEn: "Official Competition Simulator",
    currentMode: "subscription_required",
    plannedModeAfterReview: "subscription_required",
    adminEnabledOverride: true,
  },
  {
    moduleId: "training_worksheets_generator",
    labelAr: "مولد أوراق التدريب الاحترافية (PDF / Word / Excel)",
    labelEn: "Printable Training Worksheet Studio",
    currentMode: "subscription_required",
    plannedModeAfterReview: "subscription_required",
    adminEnabledOverride: true,
  },
  {
    moduleId: "competition_live_timer",
    labelAr: "مؤقت المسابقة المباشر وحاسبة الفائزين",
    labelEn: "Live Competition Timer & Winners Ranking",
    currentMode: "subscription_required",
    plannedModeAfterReview: "subscription_required",
    adminEnabledOverride: true,
  },
] as const;

/**
 * Passive evaluator for future commercial governance.
 * Always returns true while PAYWALL_ENFORCEMENT_ENABLED is false.
 */
export function isCommercialFeatureCurrentlyAccessible(moduleId: string): boolean {
  if (!COMMERCIAL_GOVERNANCE_CONFIG.PAYWALL_ENFORCEMENT_ENABLED) {
    return true;
  }
  const rule = FUTURE_FEATURE_GATES.find((g) => g.moduleId === moduleId);
  if (!rule) return true;
  return !rule.adminEnabledOverride;
}
