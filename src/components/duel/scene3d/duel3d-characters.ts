/**
 * SUPER MIND DUEL — 3D Character Mapping & 11-State Skeletal Animation Registry
 * Reuses verified CC0 1.0 Public Domain rigged KayKit .glb assets (41 bones, 76 clips).
 */

import type { CharacterAnimState } from "@/lib/duel-characters";

export type Duel3DAnimState =
  | "idle"
  | "entrance"
  | "ready"
  | "thinking"
  | "normal_attack"
  | "super_attack"
  | "hit_reaction"
  | "dodge"
  | "victory"
  | "defeat"
  | "celebration";

export type Duel3DQuality = "low" | "medium" | "high";

export interface Duel3DCharacterConfig {
  characterId: string;
  modelUrl: string;
  scale: number;
  normalAttackClip: string;
  superAttackClip: string;
  projectileShape: "bolt" | "star" | "orb" | "crystal";
}

export const DUEL_3D_CHARACTER_MAP: Record<string, Duel3DCharacterConfig> = {
  raed: {
    characterId: "raed",
    modelUrl: "/models/tug-of-war/Knight.glb",
    scale: 1.35,
    normalAttackClip: "Unarmed_Melee_Attack_Punch_A",
    superAttackClip: "Spellcast_Raise",
    projectileShape: "bolt",
  },
  sara: {
    characterId: "sara",
    modelUrl: "/models/tug-of-war/Mage.glb",
    scale: 1.35,
    normalAttackClip: "Spellcast_Shoot",
    superAttackClip: "Spellcast_Long",
    projectileShape: "star",
  },
  zaid: {
    characterId: "zaid",
    modelUrl: "/models/tug-of-war/Barbarian.glb",
    scale: 1.35,
    normalAttackClip: "Throw",
    superAttackClip: "Spellcast_Raise",
    projectileShape: "orb",
  },
  noor: {
    characterId: "noor",
    modelUrl: "/models/tug-of-war/Rogue.glb",
    scale: 1.35,
    normalAttackClip: "Spellcast_Shoot",
    superAttackClip: "Spellcast_Long",
    projectileShape: "star",
  },
  karem: {
    characterId: "karem",
    modelUrl: "/models/tug-of-war/Rogue_Hooded.glb",
    scale: 1.35,
    normalAttackClip: "Throw",
    superAttackClip: "Spellcasting",
    projectileShape: "crystal",
  },
  lana: {
    characterId: "lana",
    modelUrl: "/models/tug-of-war/Mage.glb",
    scale: 1.35,
    normalAttackClip: "Spellcast_Shoot",
    superAttackClip: "Spellcast_Raise",
    projectileShape: "crystal",
  },
};

export function getDuel3DConfig(characterId: string): Duel3DCharacterConfig {
  return DUEL_3D_CHARACTER_MAP[characterId] || DUEL_3D_CHARACTER_MAP.raed;
}

/**
 * Hide all handheld weapons so every duel attack is a kid-safe fantasy energy cast.
 */
export const DUEL_HIDDEN_WEAPON_MESHES = new Set<string>([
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

export interface DuelClipSpec {
  preferredClips: string[];
  timeScale: number;
  loop: boolean;
}

export function getDuelClipSpec(
  state: Duel3DAnimState,
  config: Duel3DCharacterConfig
): DuelClipSpec {
  switch (state) {
    case "entrance":
      return {
        preferredClips: ["Jump_Full_Short", "Running_A", "Idle"],
        timeScale: 1.1,
        loop: false,
      };
    case "ready":
      return {
        preferredClips: ["Blocking", "2H_Melee_Idle", "Idle"],
        timeScale: 1.0,
        loop: true,
      };
    case "thinking":
      return {
        preferredClips: ["Spellcasting", "Interact", "Idle"],
        timeScale: 0.85,
        loop: true,
      };
    case "normal_attack":
      return {
        preferredClips: [config.normalAttackClip, "Spellcast_Shoot", "Unarmed_Melee_Attack_Punch_A"],
        timeScale: 1.3,
        loop: false,
      };
    case "super_attack":
      return {
        preferredClips: [config.superAttackClip, "Spellcast_Raise", "Spellcast_Long"],
        timeScale: 1.25,
        loop: false,
      };
    case "hit_reaction":
      return {
        preferredClips: ["Hit_A", "Hit_B", "Block_Hit"],
        timeScale: 1.15,
        loop: false,
      };
    case "dodge":
      return {
        preferredClips: ["Dodge_Backward", "Dodge_Left", "Jump_Full_Short"],
        timeScale: 1.2,
        loop: false,
      };
    case "victory":
      return {
        preferredClips: ["Cheer", "Jump_Full_Short", "Idle"],
        timeScale: 1.05,
        loop: true,
      };
    case "celebration":
      return {
        preferredClips: ["Jump_Full_Long", "Cheer", "Jump_Full_Short"],
        timeScale: 1.1,
        loop: true,
      };
    case "defeat":
      return {
        preferredClips: ["Sit_Floor_Idle", "Sit_Floor_Down", "Lie_Idle"],
        timeScale: 0.9,
        loop: true,
      };
    case "idle":
    default:
      return {
        preferredClips: ["Unarmed_Idle", "Idle"],
        timeScale: 1.0,
        loop: true,
      };
  }
}

export function mapFighterStateTo3D(state: CharacterAnimState, isVsIntro?: boolean): Duel3DAnimState {
  if (isVsIntro) return "entrance";
  return state;
}

export interface DuelQualityPreset {
  dpr: [number, number];
  shadows: boolean;
  shadowMapSize: number;
  particleCount: number;
  antialias: boolean;
}

export const DUEL_QUALITY_PRESETS: Record<Duel3DQuality, DuelQualityPreset> = {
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
    particleCount: 42,
    antialias: true,
  },
};
