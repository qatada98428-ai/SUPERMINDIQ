/**
 * SUPER MIND CHALLENGE — Level 1
 * Visual Asset Registry (Batch 1 — Foundation)
 *
 * Synced 1:1 with 11-Visual-Library/ASSET-REGISTRY.json (35 planned assets).
 * Every asset carries an accessible Arabic/English label and a built-in
 * color-blind-safe parametric SVG fallback key until custom WebP art is approved.
 */

export type AssetCategory = "characters" | "animals" | "objects" | "geometry";

export type AssetFormat = "webp" | "svg";

export type AssetStatus = "planned" | "review" | "approved" | "disabled";

export interface ChallengeAssetEntry {
  id: string;
  category: AssetCategory;
  status: AssetStatus;
  source: string | null;
  license: string | null;
  format: AssetFormat;
  approved: boolean;
  labelAr: string;
  labelEn: string;
  /** Accessible default color token (paired with distinct geometry, never color-only) */
  defaultFill: string;
}

export const ASSET_REGISTRY_VERSION = "0.1.0";

export const CHALLENGE_L1_ASSETS: readonly ChallengeAssetEntry[] = [
  // Characters (3)
  { id: "robot", category: "characters", status: "planned", source: null, license: null, format: "webp", approved: false, labelAr: "روبوت", labelEn: "Robot", defaultFill: "#6344F5" },
  { id: "boy-mascot", category: "characters", status: "planned", source: null, license: null, format: "webp", approved: false, labelAr: "بطل العقل", labelEn: "Boy Mascot", defaultFill: "#4EA8FF" },
  { id: "girl-mascot", category: "characters", status: "planned", source: null, license: null, format: "webp", approved: false, labelAr: "بطلة العقل", labelEn: "Girl Mascot", defaultFill: "#FF6B9E" },

  // Animals (5)
  { id: "horse", category: "animals", status: "planned", source: null, license: null, format: "webp", approved: false, labelAr: "حصان", labelEn: "Horse", defaultFill: "#B45309" },
  { id: "rabbit", category: "animals", status: "planned", source: null, license: null, format: "webp", approved: false, labelAr: "أرنب", labelEn: "Rabbit", defaultFill: "#EC4899" },
  { id: "sheep", category: "animals", status: "planned", source: null, license: null, format: "webp", approved: false, labelAr: "خروف", labelEn: "Sheep", defaultFill: "#64748B" },
  { id: "bird", category: "animals", status: "planned", source: null, license: null, format: "webp", approved: false, labelAr: "عصفور", labelEn: "Bird", defaultFill: "#0EA5E9" },
  { id: "cat", category: "animals", status: "planned", source: null, license: null, format: "webp", approved: false, labelAr: "قطة", labelEn: "Cat", defaultFill: "#F59E0B" },

  // Objects (17)
  { id: "ball", category: "objects", status: "planned", source: null, license: null, format: "webp", approved: false, labelAr: "كرة", labelEn: "Ball", defaultFill: "#EF4444" },
  { id: "juice-glass", category: "objects", status: "planned", source: null, license: null, format: "webp", approved: false, labelAr: "كوب عصير", labelEn: "Juice Glass", defaultFill: "#F59E0B" },
  { id: "fruit-basket", category: "objects", status: "planned", source: null, license: null, format: "webp", approved: false, labelAr: "سلة فواكه", labelEn: "Fruit Basket", defaultFill: "#D97706" },
  { id: "apple", category: "objects", status: "planned", source: null, license: null, format: "webp", approved: false, labelAr: "تفاحة", labelEn: "Apple", defaultFill: "#E11D48" },
  { id: "pear", category: "objects", status: "planned", source: null, license: null, format: "webp", approved: false, labelAr: "كمثرى", labelEn: "Pear", defaultFill: "#10B981" },
  { id: "toy-car", category: "objects", status: "planned", source: null, license: null, format: "webp", approved: false, labelAr: "سيارة", labelEn: "Toy Car", defaultFill: "#3B82F6" },
  { id: "train", category: "objects", status: "planned", source: null, license: null, format: "webp", approved: false, labelAr: "قطار", labelEn: "Train", defaultFill: "#6344F5" },
  { id: "truck", category: "objects", status: "planned", source: null, license: null, format: "webp", approved: false, labelAr: "شاحنة", labelEn: "Truck", defaultFill: "#0D9488" },
  { id: "sock", category: "objects", status: "planned", source: null, license: null, format: "webp", approved: false, labelAr: "جورب", labelEn: "Sock", defaultFill: "#8B5CF6" },
  { id: "glove", category: "objects", status: "planned", source: null, license: null, format: "webp", approved: false, labelAr: "قفاز", labelEn: "Glove", defaultFill: "#F97316" },
  { id: "shirt", category: "objects", status: "planned", source: null, license: null, format: "webp", approved: false, labelAr: "قميص", labelEn: "Shirt", defaultFill: "#2563EB" },
  { id: "pants", category: "objects", status: "planned", source: null, license: null, format: "webp", approved: false, labelAr: "بنطال", labelEn: "Pants", defaultFill: "#1E40AF" },
  { id: "gift-box", category: "objects", status: "planned", source: null, license: null, format: "webp", approved: false, labelAr: "صندوق هدية", labelEn: "Gift Box", defaultFill: "#EC4899" },
  { id: "treasure-chest", category: "objects", status: "planned", source: null, license: null, format: "webp", approved: false, labelAr: "صندوق كنز", labelEn: "Treasure Chest", defaultFill: "#B45309" },
  { id: "coin", category: "objects", status: "planned", source: null, license: null, format: "webp", approved: false, labelAr: "عملة", labelEn: "Coin", defaultFill: "#EAB308" },
  { id: "cup", category: "objects", status: "planned", source: null, license: null, format: "webp", approved: false, labelAr: "كوب", labelEn: "Cup", defaultFill: "#06B6D4" },
  { id: "pencil", category: "objects", status: "planned", source: null, license: null, format: "webp", approved: false, labelAr: "قلم رصاص", labelEn: "Pencil", defaultFill: "#F59E0B" },

  // Geometry Primitives (10)
  { id: "circle", category: "geometry", status: "planned", source: null, license: null, format: "svg", approved: false, labelAr: "دائرة", labelEn: "Circle", defaultFill: "#6344F5" },
  { id: "triangle", category: "geometry", status: "planned", source: null, license: null, format: "svg", approved: false, labelAr: "مثلث", labelEn: "Triangle", defaultFill: "#3CC8B4" },
  { id: "square", category: "geometry", status: "planned", source: null, license: null, format: "svg", approved: false, labelAr: "مربع", labelEn: "Square", defaultFill: "#FFB44C" },
  { id: "rectangle", category: "geometry", status: "planned", source: null, license: null, format: "svg", approved: false, labelAr: "مستطيل", labelEn: "Rectangle", defaultFill: "#4EA8FF" },
  { id: "cube", category: "geometry", status: "planned", source: null, license: null, format: "svg", approved: false, labelAr: "مكعب", labelEn: "Cube", defaultFill: "#8E72FF" },
  { id: "grid", category: "geometry", status: "planned", source: null, license: null, format: "svg", approved: false, labelAr: "شبكة", labelEn: "Grid", defaultFill: "#6344F5" },
  { id: "clock", category: "geometry", status: "planned", source: null, license: null, format: "svg", approved: false, labelAr: "ساعة", labelEn: "Clock", defaultFill: "#5032DC" },
  { id: "balance", category: "geometry", status: "planned", source: null, license: null, format: "svg", approved: false, labelAr: "ميزان", labelEn: "Balance", defaultFill: "#D97706" },
  { id: "ruler", category: "geometry", status: "planned", source: null, license: null, format: "svg", approved: false, labelAr: "مسطرة", labelEn: "Ruler", defaultFill: "#F59E0B" },
  { id: "arrow", category: "geometry", status: "planned", source: null, license: null, format: "svg", approved: false, labelAr: "سهم", labelEn: "Arrow", defaultFill: "#FF6B9E" },
] as const;

export function getAssetById(id: string): ChallengeAssetEntry | undefined {
  return CHALLENGE_L1_ASSETS.find((a) => a.id === id);
}
