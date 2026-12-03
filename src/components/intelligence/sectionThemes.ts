import type { IntelligenceSectionSlug } from "@/lib/intelligence/sections";

export interface IntelligenceSectionTheme {
  cardBg: string;
  heroBg: string;
  heroFallbackStyle: string;
  border: string;
  pillBg: string;
  pillText: string;
  buttonBg: string;
  accentRing: string;
}

/**
 * Component-level Tailwind theme registry for the 6 Intelligence Ecosystem sections.
 * Kept under `src/components/` so Tailwind JIT compiles every utility class reliably.
 */
export const INTELLIGENCE_SECTION_THEMES: Record<
  IntelligenceSectionSlug,
  IntelligenceSectionTheme
> = {
  "cognitive-abilities": {
    cardBg:
      "bg-gradient-to-br from-[#FAF8FF] via-white to-[#EFEAFF] dark:from-[#221D4A] dark:via-[#1B183B] dark:to-[#28205A]",
    heroBg: "bg-gradient-to-br from-[#6344F5] via-[#7C5CFC] to-[#4126B8]",
    heroFallbackStyle:
      "linear-gradient(135deg, #6344F5 0%, #7C5CFC 50%, #4126B8 100%)",
    border: "border-[#DAD0FF] dark:border-[#443A88]",
    pillBg: "bg-brand-100/90 dark:bg-brand-900/60",
    pillText: "text-brand-800 dark:text-brand-200",
    buttonBg: "clay-btn-purple",
    accentRing: "ring-brand-400/40",
  },
  "competitions-simulator": {
    cardBg:
      "bg-gradient-to-br from-[#FFFBF0] via-white to-[#FFF1D6] dark:from-[#2B2219] dark:via-[#1C1936] dark:to-[#2F2418]",
    heroBg: "bg-gradient-to-br from-[#B45309] via-[#D97706] to-[#92400E]",
    heroFallbackStyle:
      "linear-gradient(135deg, #B45309 0%, #D97706 52%, #92400E 100%)",
    border: "border-amber-300/80 dark:border-amber-700/50",
    pillBg: "bg-amber-100 dark:bg-amber-950/70",
    pillText: "text-amber-900 dark:text-amber-200",
    buttonBg: "clay-btn-amber",
    accentRing: "ring-amber-400/40",
  },
  "gifted-prep": {
    cardBg:
      "bg-gradient-to-br from-[#F0FDF9] via-white to-[#DFFAF1] dark:from-[#132C2C] dark:via-[#191A36] dark:to-[#112A28]",
    heroBg: "bg-gradient-to-br from-[#0F766E] via-[#059669] to-[#065F46]",
    heroFallbackStyle:
      "linear-gradient(135deg, #0F766E 0%, #059669 52%, #065F46 100%)",
    border: "border-emerald-300/80 dark:border-emerald-700/50",
    pillBg: "bg-emerald-100 dark:bg-emerald-950/70",
    pillText: "text-emerald-900 dark:text-emerald-200",
    buttonBg: "clay-btn-mint",
    accentRing: "ring-emerald-400/40",
  },
  acceleration: {
    cardBg:
      "bg-gradient-to-br from-[#F0F9FF] via-white to-[#E0F2FE] dark:from-[#12263F] dark:via-[#191A36] dark:to-[#10233B]",
    heroBg: "bg-gradient-to-br from-[#0369A1] via-[#0284C7] to-[#1D4ED8]",
    heroFallbackStyle:
      "linear-gradient(135deg, #0369A1 0%, #0284C7 52%, #1D4ED8 100%)",
    border: "border-sky-300/80 dark:border-sky-700/50",
    pillBg: "bg-sky-100 dark:bg-sky-950/70",
    pillText: "text-sky-900 dark:text-sky-200",
    buttonBg: "clay-btn-purple",
    accentRing: "ring-sky-400/40",
  },
  challenges: {
    cardBg:
      "bg-gradient-to-br from-[#FFF1F5] via-white to-[#FFE4EC] dark:from-[#33182A] dark:via-[#1C1836] dark:to-[#2D1425]",
    heroBg: "bg-gradient-to-br from-[#BE123C] via-[#E11D48] to-[#9F1239]",
    heroFallbackStyle:
      "linear-gradient(135deg, #BE123C 0%, #E11D48 52%, #9F1239 100%)",
    border: "border-rose-300/80 dark:border-rose-700/50",
    pillBg: "bg-rose-100 dark:bg-rose-950/70",
    pillText: "text-rose-900 dark:text-rose-200",
    buttonBg: "clay-btn-purple",
    accentRing: "ring-rose-400/40",
  },
  "my-journey": {
    cardBg:
      "bg-gradient-to-br from-[#FFF7ED] via-white to-[#F3EEFF] dark:from-[#2A1F38] dark:via-[#1B1838] dark:to-[#231C46]",
    heroBg: "bg-gradient-to-br from-[#6D28D9] via-[#7C3AED] to-[#C2410C]",
    heroFallbackStyle:
      "linear-gradient(135deg, #6D28D9 0%, #7C3AED 55%, #C2410C 100%)",
    border: "border-purple-300/80 dark:border-purple-700/50",
    pillBg: "bg-purple-100 dark:bg-purple-950/70",
    pillText: "text-purple-900 dark:text-purple-200",
    buttonBg: "clay-btn-purple",
    accentRing: "ring-purple-400/40",
  },
};

export function getIntelligenceSectionTheme(
  slug: IntelligenceSectionSlug
): IntelligenceSectionTheme {
  return INTELLIGENCE_SECTION_THEMES[slug];
}
