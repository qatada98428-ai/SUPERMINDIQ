/**
 * Modern Standard Arabic (العربية الفصحى السليمة) Counted-Noun Engine
 * Enforces authentic Arabic number-noun agreement (قواعد العدد والمعدود):
 * - 1       -> مفرد + واحد / واحدة (أو معدود مفرد)
 * - 2       -> مثنى (مرفوع: -ان، منصوب/مجرور: -ين)
 * - 3..10   -> جمع مجرور (مثل: 5 ساعات، 8 أطفال، 4 قطع)
 * - 11..99  -> مفرد منصوب (مثل: 11 طفلاً، 12 ساعةً، 14 ديناراً)
 * - 100+    -> مفرد مجرور
 */

export interface ArabicNounSpec {
  /** e.g. "ساعة واحدة" */
  oneNom: string;
  /** e.g. "ساعةً واحدةً" */
  oneAcc?: string;
  /** e.g. "ساعتان" */
  twoNom: string;
  /** e.g. "ساعتين" */
  twoAcc: string;
  /** Plural for 3..10, e.g. "ساعات" */
  few: string;
  /** Singular accusative for 11..99, e.g. "ساعةً" */
  manyAcc: string;
  /** Singular genitive for 100, 200, ... e.g. "ساعة" */
  hundredGen?: string;
}

export function arCount(
  n: number,
  spec: ArabicNounSpec,
  gramCase: "nom" | "acc" = "nom"
): string {
  const abs = Math.abs(n);
  if (abs === 0) return `0 ${spec.few}`;
  if (abs === 1) return gramCase === "acc" && spec.oneAcc ? spec.oneAcc : spec.oneNom;
  if (abs === 2) return gramCase === "acc" ? spec.twoAcc : spec.twoNom;

  const mod100 = abs % 100;
  if (mod100 === 0) {
    return `${n} ${spec.hundredGen || spec.manyAcc}`;
  }
  if (mod100 >= 3 && mod100 <= 10) {
    return `${n} ${spec.few}`;
  }
  return `${n} ${spec.manyAcc}`;
}

export const AR_NOUNS = {
  child: {
    oneNom: "طفل واحد",
    oneAcc: "طفلاً واحداً",
    twoNom: "طفلان",
    twoAcc: "طفلين",
    few: "أطفال",
    manyAcc: "طفلاً",
  },
  dinar: {
    oneNom: "دينار واحد",
    oneAcc: "ديناراً واحداً",
    twoNom: "ديناران",
    twoAcc: "دينارين",
    few: "دنانير",
    manyAcc: "ديناراً",
  },
  hour: {
    oneNom: "ساعة واحدة",
    oneAcc: "ساعةً واحدةً",
    twoNom: "ساعتان",
    twoAcc: "ساعتين",
    few: "ساعات",
    manyAcc: "ساعةً",
  },
  day: {
    oneNom: "يوم واحد",
    oneAcc: "يوماً واحداً",
    twoNom: "يومان",
    twoAcc: "يومين",
    few: "أيام",
    manyAcc: "يوماً",
  },
  piece: {
    oneNom: "قطعة واحدة",
    oneAcc: "قطعةً واحدةً",
    twoNom: "قطعتان",
    twoAcc: "قطعتين",
    few: "قطع",
    manyAcc: "قطعةً",
  },
  coin: {
    oneNom: "قطعة نقدية واحدة",
    oneAcc: "قطعةً نقديةً واحدةً",
    twoNom: "قطعتان نقديتان",
    twoAcc: "قطعتين نقديتين",
    few: "قطع نقدية",
    manyAcc: "قطعةً نقديةً",
  },
  ball: {
    oneNom: "كرة واحدة",
    oneAcc: "كرةً واحدةً",
    twoNom: "كرتان",
    twoAcc: "كرتين",
    few: "كرات",
    manyAcc: "كرةً",
  },
  cube: {
    oneNom: "مكعب واحد",
    oneAcc: "مكعباً واحداً",
    twoNom: "مكعبان",
    twoAcc: "مكعبين",
    few: "مكعبات",
    manyAcc: "مكعباً",
  },
  route: {
    oneNom: "طريق واحد",
    oneAcc: "طريقاً واحداً",
    twoNom: "طريقان",
    twoAcc: "طريقين",
    few: "طرق",
    manyAcc: "طريقاً",
  },
  step: {
    oneNom: "خطوة واحدة",
    oneAcc: "خطوةً واحدةً",
    twoNom: "خطوتان",
    twoAcc: "خطوتين",
    few: "خطوات",
    manyAcc: "خطوةً",
  },
  flower: {
    oneNom: "زهرة واحدة",
    oneAcc: "زهرةً واحدةً",
    twoNom: "زهرتان",
    twoAcc: "زهرتين",
    few: "زهرات",
    manyAcc: "زهرةً",
  },
  sock: {
    oneNom: "جورب واحد",
    oneAcc: "جورباً واحداً",
    twoNom: "جوربان",
    twoAcc: "جوربين",
    few: "جوارب",
    manyAcc: "جورباً",
  },
  pair: {
    oneNom: "زوج واحد",
    oneAcc: "زوجاً واحداً",
    twoNom: "زوجان",
    twoAcc: "زوجين",
    few: "أزواج",
    manyAcc: "زوجاً",
  },
  tile: {
    oneNom: "بلاطة واحدة",
    oneAcc: "بلاطةً واحدةً",
    twoNom: "بلاطتان",
    twoAcc: "بلاطتين",
    few: "بلاطات",
    manyAcc: "بلاطةً",
  },
  tree: {
    oneNom: "شجرة واحدة",
    oneAcc: "شجرةً واحدةً",
    twoNom: "شجرتان",
    twoAcc: "شجرتين",
    few: "أشجار",
    manyAcc: "شجرةً",
  },
  candle: {
    oneNom: "شمعة واحدة",
    oneAcc: "شمعةً واحدةً",
    twoNom: "شمعتان",
    twoAcc: "شمعتين",
    few: "شموع",
    manyAcc: "شمعةً",
  },
  year: {
    oneNom: "سنة واحدة",
    oneAcc: "سنةً واحدةً",
    twoNom: "سنتان",
    twoAcc: "سنتين",
    few: "سنوات",
    manyAcc: "سنةً",
  },
  time: {
    oneNom: "مرة واحدة",
    oneAcc: "مرةً واحدةً",
    twoNom: "مرتان",
    twoAcc: "مرتين",
    few: "مرات",
    manyAcc: "مرةً",
  },
  leg: {
    oneNom: "رجل واحدة",
    oneAcc: "رجلاً واحدةً",
    twoNom: "رجلان",
    twoAcc: "رجلين",
    few: "أرجل",
    manyAcc: "رجلاً",
  },
  dot: {
    oneNom: "نقطة واحدة",
    oneAcc: "نقطةً واحدةً",
    twoNom: "نقطتان",
    twoAcc: "نقطتين",
    few: "نقاط",
    manyAcc: "نقطةً",
  },
  apple: {
    oneNom: "تفاحة واحدة",
    oneAcc: "تفاحةً واحدةً",
    twoNom: "تفاحتان",
    twoAcc: "تفاحتين",
    few: "تفاحات",
    manyAcc: "تفاحةً",
  },
  star: {
    oneNom: "نجمة واحدة",
    oneAcc: "نجمةً واحدةً",
    twoNom: "نجمتان",
    twoAcc: "نجمتين",
    few: "نجوم",
    manyAcc: "نجمةً",
  },
} as const satisfies Record<string, ArabicNounSpec>;
