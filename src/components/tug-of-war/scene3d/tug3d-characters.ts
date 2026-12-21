/**
 * SUPER MIND TUG OF WAR — 3D Character Registry & Animation State Mapping
 * Assets: KayKit Character Pack: Adventurers 1.0 (CC0 1.0 Universal — Public Domain)
 * Format: Rigged .glb with 41 skeletal joints & 76 embedded AnimationClips.
 */

export type Tug3DAnimState =
  | "idle"
  | "rope_holding"
  | "pull_loop"
  | "power_pull"
  | "struggle"
  | "losing_balance"
  | "victory"
  | "defeat";

export type Tug3DQuality = "low" | "medium" | "high";

export interface Tug3DCharacterDef {
  id: string;
  nameAr: string;
  roleAr: string;
  modelUrl: string;
  scale: number;
  yOffset: number;
}

export const TUG_3D_CHARACTERS: Tug3DCharacterDef[] = [
  {
    id: "knight",
    nameAr: "الفارس الذهبي",
    roleAr: "قائد الفريق",
    modelUrl: "/models/tug-of-war/Knight.glb",
    scale: 1.18,
    yOffset: 0,
  },
  {
    id: "mage",
    nameAr: "ساحر الأرقام",
    roleAr: "عبقري التركيز",
    modelUrl: "/models/tug-of-war/Mage.glb",
    scale: 1.18,
    yOffset: 0,
  },
  {
    id: "barbarian",
    nameAr: "البطل القوي",
    roleAr: "قوة السحب",
    modelUrl: "/models/tug-of-war/Barbarian.glb",
    scale: 1.18,
    yOffset: 0,
  },
  {
    id: "rogue",
    nameAr: "العدّاء السريع",
    roleAr: "سرعة الإجابة",
    modelUrl: "/models/tug-of-war/Rogue.glb",
    scale: 1.18,
    yOffset: 0,
  },
  {
    id: "rogue_hooded",
    nameAr: "بطل الظل",
    roleAr: "دقة الحساب",
    modelUrl: "/models/tug-of-war/Rogue_Hooded.glb",
    scale: 1.18,
    yOffset: 0,
  },
];

/**
 * Weapon & handheld prop mesh names embedded inside KayKit GLBs.
 * Hidden on load so both hands are completely clear to grip the 3D Tug-of-War rope.
 */
export const HIDDEN_HANDHELD_MESHES = new Set<string>([
  "1H_Sword",
  "2H_Sword",
  "1H_Sword_Offhand",
  "Badge_Shield",
  "Rectangle_Shield",
  "Round_Shield",
  "Spike_Shield",
  "Spellbook",
  "Spellbook_open",
  "1H_Wand",
  "2H_Staff",
  "1H_Axe",
  "2H_Axe",
  "1H_Axe_Offhand",
  "Barbarian_Round_Shield",
  "Mug",
  "Knife",
  "Knife_Offhand",
  "1H_Crossbow",
  "2H_Crossbow",
  "Throwable",
]);

export interface TugClipSpec {
  /** Ordered list of preferred embedded clip names in the GLB */
  preferredClips: string[];
  timeScale: number;
  loop: boolean;
}

/**
 * Maps each of the 8 Tug-of-War animation states to real embedded skeletal AnimationClips.
 */
export const TUG_CLIP_MAP: Record<Tug3DAnimState, TugClipSpec> = {
  idle: {
    preferredClips: ["Unarmed_Idle", "Idle"],
    timeScale: 1.0,
    loop: true,
  },
  rope_holding: {
    preferredClips: ["2H_Melee_Idle", "Blocking", "Idle"],
    timeScale: 0.9,
    loop: true,
  },
  pull_loop: {
    preferredClips: ["Walking_Backwards", "2H_Melee_Idle", "Running_A"],
    timeScale: 1.15,
    loop: true,
  },
  power_pull: {
    preferredClips: ["Walking_Backwards", "Dodge_Backward", "2H_Melee_Idle"],
    timeScale: 1.55,
    loop: true,
  },
  struggle: {
    preferredClips: ["Block_Hit", "Hit_A", "Blocking"],
    timeScale: 1.0,
    loop: true,
  },
  losing_balance: {
    preferredClips: ["Hit_B", "Dodge_Forward", "Hit_A"],
    timeScale: 1.05,
    loop: true,
  },
  victory: {
    preferredClips: ["Cheer", "Jump_Full_Short", "Idle"],
    timeScale: 1.05,
    loop: true,
  },
  defeat: {
    preferredClips: ["Sit_Floor_Idle", "Sit_Floor_Down", "Lie_Idle"],
    timeScale: 0.9,
    loop: true,
  },
};

export interface QualityPreset {
  dpr: [number, number];
  shadows: boolean;
  shadowMapSize: number;
  particleCount: number;
  antialias: boolean;
}

export const TUG_QUALITY_PRESETS: Record<Tug3DQuality, QualityPreset> = {
  low: {
    dpr: [1, 1],
    shadows: false,
    shadowMapSize: 512,
    particleCount: 14,
    antialias: false,
  },
  medium: {
    dpr: [1, 1.25],
    shadows: true,
    shadowMapSize: 512,
    particleCount: 24,
    antialias: true,
  },
  high: {
    dpr: [1, 1.5],
    shadows: true,
    shadowMapSize: 1024,
    particleCount: 40,
    antialias: true,
  },
};
