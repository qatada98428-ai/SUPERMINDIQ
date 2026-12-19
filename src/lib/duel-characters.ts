/**
 * SUPER MIND DUEL — Character Registry, Animation State Machine & AI Profiles
 * Extensible architecture: add new characters by appending to DUEL_CHARACTERS.
 */

export type CharacterAnimState =
  | "idle"
  | "entrance"
  | "ready"
  | "thinking"
  | "normal_attack"
  | "super_attack"
  | "hit_reaction"
  | "victory"
  | "defeat";

export type DuelAiDifficulty = "easy" | "medium" | "hard" | "pro";

export interface DuelCharacter {
  id: string;
  nameAr: string;
  titleAr: string;
  gender: "boy" | "girl";
  elementLabel: string;
  superAttackNameAr: string;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  skinColor: string;
  hairColor: string;
  accessory: "visor" | "crown" | "medallion" | "goggles" | "headset" | "crescent";
  projectileIcon: string;
}

export const DUEL_CHARACTERS: DuelCharacter[] = [
  {
    id: "raed",
    nameAr: "رائد البرق",
    titleAr: "بطل السرعة الكهربائية",
    gender: "boy",
    elementLabel: "البرق ⚡",
    superAttackNameAr: "عاصفة البرق الذهني ⚡",
    primaryColor: "#4F46E5",
    secondaryColor: "#312E81",
    accentColor: "#FACC15",
    skinColor: "#F6C8A4",
    hairColor: "#1E1B4B",
    accessory: "visor",
    projectileIcon: "⚡",
  },
  {
    id: "sara",
    nameAr: "سارة النجمة",
    titleAr: "أميرة النجوم الساطعة",
    gender: "girl",
    elementLabel: "النجوم ✨",
    superAttackNameAr: "نيزك النجوم الخارق ✨",
    primaryColor: "#9333EA",
    secondaryColor: "#581C87",
    accentColor: "#F472B6",
    skinColor: "#FAD4B8",
    hairColor: "#3B0764",
    accessory: "crown",
    projectileIcon: "✨",
  },
  {
    id: "zaid",
    nameAr: "زيد السوروبان",
    titleAr: "أستاذ الخرزات الذهبية",
    gender: "boy",
    elementLabel: "السوروبان 🧮",
    superAttackNameAr: "موجة الخرزات الذهبية 🧮",
    primaryColor: "#059669",
    secondaryColor: "#064E3B",
    accentColor: "#F59E0B",
    skinColor: "#ECC19C",
    hairColor: "#171717",
    accessory: "medallion",
    projectileIcon: "🟠",
  },
  {
    id: "noor",
    nameAr: "نور الشمس",
    titleAr: "عبقرية الطاقة الشمسية",
    gender: "girl",
    elementLabel: "الشمس ☀️",
    superAttackNameAr: "شعاع الشمس المضيء ☀️",
    primaryColor: "#EA580C",
    secondaryColor: "#7C2D12",
    accentColor: "#FDE047",
    skinColor: "#F5C6A5",
    hairColor: "#451A03",
    accessory: "goggles",
    projectileIcon: "☀️",
  },
  {
    id: "karem",
    nameAr: "كريم السايبر",
    titleAr: "مهندس الأرقام الذكي",
    gender: "boy",
    elementLabel: "السايبر 💠",
    superAttackNameAr: "مصفوفة الأرقام الفائقة 💠",
    primaryColor: "#0284C7",
    secondaryColor: "#0C4A6E",
    accentColor: "#22D3EE",
    skinColor: "#F2C6A0",
    hairColor: "#0F172A",
    accessory: "headset",
    projectileIcon: "💠",
  },
  {
    id: "lana",
    nameAr: "لانا القمرية",
    titleAr: "ساحرة التركيز الهادئ",
    gender: "girl",
    elementLabel: "القمر 🌙",
    superAttackNameAr: "بلورة العقل الخارق 🌙",
    primaryColor: "#0D9488",
    secondaryColor: "#134E4A",
    accentColor: "#C084FC",
    skinColor: "#FCE0CA",
    hairColor: "#1E293B",
    accessory: "crescent",
    projectileIcon: "🌙",
  },
];

export function getDuelCharacterById(id?: string | null): DuelCharacter {
  return DUEL_CHARACTERS.find((c) => c.id === id) || DUEL_CHARACTERS[0];
}

export interface DuelAiProfile {
  id: DuelAiDifficulty;
  labelAr: string;
  descAr: string;
  accuracyRate: number; // 0..1
  minResponseMs: number;
  maxResponseMs: number;
}

export const DUEL_AI_PROFILES: Record<DuelAiDifficulty, DuelAiProfile> = {
  easy: {
    id: "easy",
    labelAr: "سهل",
    descAr: "دقة 62% • سرعة هادئة للمبتدئين",
    accuracyRate: 0.62,
    minResponseMs: 4200,
    maxResponseMs: 8200,
  },
  medium: {
    id: "medium",
    labelAr: "متوسط",
    descAr: "دقة 78% • تحدٍ متوازن وممتع",
    accuracyRate: 0.78,
    minResponseMs: 2600,
    maxResponseMs: 5400,
  },
  hard: {
    id: "hard",
    labelAr: "صعب",
    descAr: "دقة 90% • سرعة عالية للأبطال",
    accuracyRate: 0.9,
    minResponseMs: 1500,
    maxResponseMs: 3400,
  },
  pro: {
    id: "pro",
    labelAr: "محترف",
    descAr: "دقة 97% • سرعة خاطفة للعباقرة",
    accuracyRate: 0.97,
    minResponseMs: 850,
    maxResponseMs: 2100,
  },
};

/**
 * Simulates an AI answer calibrated to the chosen difficulty and problem constraints.
 */
export function simulateAiAnswer(params: {
  difficulty: DuelAiDifficulty;
  correctAnswer: number;
  choices?: number[];
  answerTimeoutSeconds: number;
  allowNegatives: boolean;
}): { answer: number; responseTimeMs: number } {
  const prof = DUEL_AI_PROFILES[params.difficulty] || DUEL_AI_PROFILES.medium;
  const maxMs = Math.max(1500, params.answerTimeoutSeconds * 1000 - 400);
  const minMs = Math.min(prof.minResponseMs, maxMs * 0.5);
  const hiMs = Math.min(prof.maxResponseMs, maxMs);
  const responseTimeMs = Math.round(minMs + Math.random() * Math.max(300, hiMs - minMs));

  const willBeCorrect = Math.random() < prof.accuracyRate;
  if (willBeCorrect) {
    return { answer: params.correctAnswer, responseTimeMs };
  }

  // Pick a plausible wrong answer (from choices if available, else small realistic offset)
  if (params.choices && params.choices.length > 1) {
    const wrongChoices = params.choices.filter((c) => c !== params.correctAnswer);
    if (wrongChoices.length > 0) {
      const picked = wrongChoices[Math.floor(Math.random() * wrongChoices.length)];
      return { answer: picked, responseTimeMs };
    }
  }

  const offsets = [1, -1, 2, -2, 3, -3, 5, -5, 10, -10];
  const off = offsets[Math.floor(Math.random() * offsets.length)];
  const candidate = params.correctAnswer + off;
  return {
    answer: !params.allowNegatives && candidate < 0 ? params.correctAnswer + Math.abs(off) : candidate,
    responseTimeMs,
  };
}
