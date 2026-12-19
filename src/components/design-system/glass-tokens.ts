/**
 * SUPER MIND — Modern Colorful Glass Design System Tokens
 * Apple iOS / Apple Arcade inspired semantic color palette, glass selection specs,
 * and reduced-motion-safe Framer Motion presets.
 */

export type GlassSemanticTone =
  | "games"        // Purple: الألعاب والتحديات
  | "competitions" // Orange / Gold: البطولات والإنجازات
  | "learning"     // Green: التدريب والتعلم
  | "community"    // Blue: الطلاب والمجتمع
  | "support"      // Pink / Rose: الدعم والمكافآت
  | "tools";       // Cyan / Sky: الأدوات والوظائف المساعدة

export interface GlassToneSpec {
  id: GlassSemanticTone;
  labelAr: string;
  accentHex: string;
  glowRgba: string;
  softGlowRgba: string;
  /** Compact gradient pill/icon background */
  iconGradient: string;
  /** Light card/tile surface tint */
  tileSurface: string;
  /** Border in default state */
  defaultBorder: string;
  /** Luminous glass selection border & ring */
  selectedBorder: string;
  /** Deeper rich color-matched gradient when selected */
  selectedSurface: string;
  /** Rich color-matched hover surface & border */
  hoverSurface: string;
  /** Primary text / icon color */
  textAccent: string;
  /** Badge background */
  badgeBg: string;
  /** Active dot / check circle background */
  checkBg: string;
}

export const GLASS_TONES: Record<GlassSemanticTone, GlassToneSpec> = {
  games: {
    id: "games",
    labelAr: "الألعاب والتحديات",
    accentHex: "#7C3AED",
    glowRgba: "rgba(124, 58, 237, 0.45)",
    softGlowRgba: "rgba(124, 58, 237, 0.16)",
    iconGradient: "from-violet-500 to-purple-600",
    tileSurface:
      "bg-gradient-to-br from-white/95 via-violet-50/75 to-purple-50/60 dark:from-[#1D1942]/92 dark:via-[#231D52]/85 dark:to-[#1B163C]/90",
    defaultBorder: "border-violet-200/80 dark:border-violet-700/45",
    selectedBorder: "border-2 border-violet-600 dark:border-violet-400 ring-4 ring-violet-500/30",
    selectedSurface:
      "bg-gradient-to-br from-[#EDE9FE] via-[#DDD6FE] to-[#C4B5FD] dark:from-[#4C1D95]/85 dark:via-[#3B197A]/90 dark:to-[#2E1065]/90 backdrop-blur-md",
    hoverSurface:
      "hover:border-violet-500 hover:bg-gradient-to-br hover:from-[#F3EEFF] hover:via-[#E5DCFE] hover:to-[#D5C6FD] dark:hover:from-[#3B1F78]/85 dark:hover:to-[#2A155A]/85",
    textAccent: "text-violet-700 dark:text-violet-300",
    badgeBg: "bg-violet-100/90 text-violet-700 dark:bg-violet-900/50 dark:text-violet-200",
    checkBg: "bg-violet-600 text-white",
  },
  competitions: {
    id: "competitions",
    labelAr: "البطولات والإنجازات",
    accentHex: "#F59E0B",
    glowRgba: "rgba(217, 119, 6, 0.45)",
    softGlowRgba: "rgba(245, 158, 11, 0.18)",
    iconGradient: "from-amber-400 to-orange-500",
    tileSurface:
      "bg-gradient-to-br from-white/95 via-amber-50/75 to-orange-50/60 dark:from-[#261E3C]/92 dark:via-[#2C213D]/85 dark:to-[#1F1A36]/90",
    defaultBorder: "border-amber-200/85 dark:border-amber-600/40",
    selectedBorder: "border-2 border-amber-500 dark:border-amber-400 ring-4 ring-amber-400/35",
    selectedSurface:
      "bg-gradient-to-br from-[#FEF3C7] via-[#FDE68A] to-[#FCD34D] dark:from-[#78350F]/85 dark:via-[#652C0D]/90 dark:to-[#451A03]/90 backdrop-blur-md",
    hoverSurface:
      "hover:border-amber-500 hover:bg-gradient-to-br hover:from-[#FFF8DB] hover:via-[#FDECB0] hover:to-[#FCD97D] dark:hover:from-[#652C0D]/85 dark:hover:to-[#451A03]/85",
    textAccent: "text-amber-700 dark:text-amber-300",
    badgeBg: "bg-amber-100/90 text-amber-800 dark:bg-amber-900/50 dark:text-amber-200",
    checkBg: "bg-amber-500 text-slate-950",
  },
  learning: {
    id: "learning",
    labelAr: "التدريب والتعلم",
    accentHex: "#10B981",
    glowRgba: "rgba(5, 150, 105, 0.45)",
    softGlowRgba: "rgba(16, 185, 129, 0.16)",
    iconGradient: "from-emerald-400 to-teal-600",
    tileSurface:
      "bg-gradient-to-br from-white/95 via-emerald-50/75 to-teal-50/60 dark:from-[#15283D]/92 dark:via-[#163042]/85 dark:to-[#132238]/90",
    defaultBorder: "border-emerald-200/85 dark:border-emerald-600/40",
    selectedBorder: "border-2 border-emerald-600 dark:border-emerald-400 ring-4 ring-emerald-500/30",
    selectedSurface:
      "bg-gradient-to-br from-[#D1FAE5] via-[#A7F3D0] to-[#6EE7B7] dark:from-[#065F46]/85 dark:via-[#064E3B]/90 dark:to-[#022C22]/90 backdrop-blur-md",
    hoverSurface:
      "hover:border-emerald-500 hover:bg-gradient-to-br hover:from-[#E6FCF2] hover:via-[#BDF7DC] hover:to-[#90F0C7] dark:hover:from-[#064E3B]/85 dark:hover:to-[#022C22]/85",
    textAccent: "text-emerald-700 dark:text-emerald-300",
    badgeBg: "bg-emerald-100/90 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-200",
    checkBg: "bg-emerald-600 text-white",
  },
  community: {
    id: "community",
    labelAr: "الطلاب والمجتمع",
    accentHex: "#2563EB",
    glowRgba: "rgba(37, 99, 235, 0.45)",
    softGlowRgba: "rgba(37, 99, 235, 0.16)",
    iconGradient: "from-blue-500 to-indigo-600",
    tileSurface:
      "bg-gradient-to-br from-white/95 via-blue-50/75 to-indigo-50/60 dark:from-[#172044]/92 dark:via-[#1A2650]/85 dark:to-[#151D3E]/90",
    defaultBorder: "border-blue-200/85 dark:border-blue-600/40",
    selectedBorder: "border-2 border-blue-600 dark:border-blue-400 ring-4 ring-blue-500/30",
    selectedSurface:
      "bg-gradient-to-br from-[#DBEAFE] via-[#BFDBFE] to-[#93C5FD] dark:from-[#1E3A8A]/85 dark:via-[#1D3275]/90 dark:to-[#172554]/90 backdrop-blur-md",
    hoverSurface:
      "hover:border-blue-500 hover:bg-gradient-to-br hover:from-[#EAF2FF] hover:via-[#CDE2FE] hover:to-[#ACD0FD] dark:hover:from-[#1E3A8A]/85 dark:hover:to-[#172554]/85",
    textAccent: "text-blue-700 dark:text-blue-300",
    badgeBg: "bg-blue-100/90 text-blue-800 dark:bg-blue-900/50 dark:text-blue-200",
    checkBg: "bg-blue-600 text-white",
  },
  support: {
    id: "support",
    labelAr: "الدعم والمكافآت",
    accentHex: "#EC4899",
    glowRgba: "rgba(219, 39, 119, 0.45)",
    softGlowRgba: "rgba(236, 72, 153, 0.16)",
    iconGradient: "from-pink-500 to-rose-500",
    tileSurface:
      "bg-gradient-to-br from-white/95 via-pink-50/75 to-rose-50/60 dark:from-[#2A193C]/92 dark:via-[#311B44]/85 dark:to-[#241634]/90",
    defaultBorder: "border-pink-200/85 dark:border-pink-600/40",
    selectedBorder: "border-2 border-pink-600 dark:border-pink-400 ring-4 ring-pink-500/30",
    selectedSurface:
      "bg-gradient-to-br from-[#FCE7F3] via-[#FBCFE8] to-[#F9A8D4] dark:from-[#831843]/85 dark:via-[#701A3C]/90 dark:to-[#500724]/90 backdrop-blur-md",
    hoverSurface:
      "hover:border-pink-500 hover:bg-gradient-to-br hover:from-[#FDF0F7] hover:via-[#FCD9EC] hover:to-[#FBBCE0] dark:hover:from-[#831843]/85 dark:hover:to-[#500724]/85",
    textAccent: "text-pink-700 dark:text-pink-300",
    badgeBg: "bg-pink-100/90 text-pink-800 dark:bg-pink-900/50 dark:text-pink-200",
    checkBg: "bg-pink-600 text-white",
  },
  tools: {
    id: "tools",
    labelAr: "الأدوات والوظائف المساعدة",
    accentHex: "#06B6D4",
    glowRgba: "rgba(8, 145, 178, 0.45)",
    softGlowRgba: "rgba(6, 182, 212, 0.16)",
    iconGradient: "from-cyan-400 to-sky-600",
    tileSurface:
      "bg-gradient-to-br from-white/95 via-cyan-50/75 to-sky-50/60 dark:from-[#132640]/92 dark:via-[#152D4A]/85 dark:to-[#112038]/90",
    defaultBorder: "border-cyan-200/85 dark:border-cyan-600/40",
    selectedBorder: "border-2 border-cyan-600 dark:border-cyan-400 ring-4 ring-cyan-500/30",
    selectedSurface:
      "bg-gradient-to-br from-[#CFFAFE] via-[#A5F3FC] to-[#67E8F9] dark:from-[#155E75]/85 dark:via-[#164E63]/90 dark:to-[#083344]/90 backdrop-blur-md",
    hoverSurface:
      "hover:border-cyan-500 hover:bg-gradient-to-br hover:from-[#E4FAFE] hover:via-[#BDF5FD] hover:to-[#8CEBFA] dark:hover:from-[#155E75]/85 dark:hover:to-[#083344]/85",
    textAccent: "text-cyan-700 dark:text-cyan-300",
    badgeBg: "bg-cyan-100/90 text-cyan-800 dark:bg-cyan-900/50 dark:text-cyan-200",
    checkBg: "bg-cyan-600 text-white",
  },
};

export const GLASS_SPRING = {
  type: "spring" as const,
  stiffness: 420,
  damping: 28,
  mass: 0.7,
};

export interface GlassInfoItem {
  title: string;
  description: string;
  howToUse: string;
  learningGoal: string;
  tone: GlassSemanticTone;
  ctaLabel?: string;
  href?: string;
}
