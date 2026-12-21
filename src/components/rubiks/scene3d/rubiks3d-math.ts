/**
 * SUPER MIND RUBIK'S ACADEMY — 3D 26-Cubie Geometry, Layer Axis Algebra & Mechanical Audio
 */

import type { CubeState, FaceColor, MoveNotation } from "@/lib/rubiks/rubiks-engine";

export type AxisName = "x" | "y" | "z";
export type Rubiks3DQuality = "low" | "medium" | "high";

export interface CubieCoord {
  id: string;
  x: -1 | 0 | 1;
  y: -1 | 0 | 1;
  z: -1 | 0 | 1;
}

/**
 * All 26 visible outer cubies of a real 3x3x3 Rubik's Cube (excluding the (0,0,0) inner core).
 */
export const CUBIE_COORDS: CubieCoord[] = (() => {
  const list: CubieCoord[] = [];
  const vals: Array<-1 | 0 | 1> = [-1, 0, 1];
  for (const x of vals) {
    for (const y of vals) {
      for (const z of vals) {
        if (x === 0 && y === 0 && z === 0) continue;
        list.push({ id: `${x},${y},${z}`, x, y, z });
      }
    }
  }
  return list;
})();

/**
 * Vivid, balanced competition-grade sticker palette (WCA standard).
 */
export const RUBIKS_3D_COLORS: Record<FaceColor, string> = {
  white: "#F8FAFC",
  yellow: "#FDE047",
  green: "#16A34A",
  blue: "#2563EB",
  red: "#DC2626",
  orange: "#F97316",
};

export interface CubieStickers {
  px?: FaceColor; // +X (R)
  nx?: FaceColor; // -X (L)
  py?: FaceColor; // +Y (U)
  ny?: FaceColor; // -Y (D)
  pz?: FaceColor; // +Z (F)
  nz?: FaceColor; // -Z (B)
}

/**
 * Maps a cubie's (x, y, z) position to its exact facelet colors in CubeState.
 * Verified 1:1 against rubiks-engine.ts applyMove() indices.
 */
export function getCubieStickers(cube: CubeState, x: number, y: number, z: number): CubieStickers {
  const stickers: CubieStickers = {};

  if (y === 1) {
    // U face: row = z + 1, col = x + 1
    stickers.py = cube.U[(z + 1) * 3 + (x + 1)];
  }
  if (y === -1) {
    // D face: row = 1 - z, col = x + 1
    stickers.ny = cube.D[(1 - z) * 3 + (x + 1)];
  }
  if (z === 1) {
    // F face: row = 1 - y, col = x + 1
    stickers.pz = cube.F[(1 - y) * 3 + (x + 1)];
  }
  if (z === -1) {
    // B face: row = 1 - y, col = 1 - x
    stickers.nz = cube.B[(1 - y) * 3 + (1 - x)];
  }
  if (x === 1) {
    // R face: row = 1 - y, col = 1 - z
    stickers.px = cube.R[(1 - y) * 3 + (1 - z)];
  }
  if (x === -1) {
    // L face: row = 1 - y, col = z + 1
    stickers.nx = cube.L[(1 - y) * 3 + (z + 1)];
  }

  return stickers;
}

export interface MoveRotationSpec {
  axis: AxisName;
  layer: -1 | 0 | 1;
  angle: number; // radians
}

/**
 * Exact right-handed Three.js rotation axis, layer coordinate, and angle for all 9 slices.
 */
export function getMoveRotationSpec(move: MoveNotation): MoveRotationSpec {
  const half = Math.PI / 2;
  switch (move) {
    case "U":  return { axis: "y", layer: 1,  angle: -half };
    case "U'": return { axis: "y", layer: 1,  angle: half };
    case "U2": return { axis: "y", layer: 1,  angle: -Math.PI };

    case "D":  return { axis: "y", layer: -1, angle: half };
    case "D'": return { axis: "y", layer: -1, angle: -half };
    case "D2": return { axis: "y", layer: -1, angle: Math.PI };

    case "R":  return { axis: "x", layer: 1,  angle: -half };
    case "R'": return { axis: "x", layer: 1,  angle: half };
    case "R2": return { axis: "x", layer: 1,  angle: -Math.PI };

    case "L":  return { axis: "x", layer: -1, angle: half };
    case "L'": return { axis: "x", layer: -1, angle: -half };
    case "L2": return { axis: "x", layer: -1, angle: Math.PI };

    case "F":  return { axis: "z", layer: 1,  angle: -half };
    case "F'": return { axis: "z", layer: 1,  angle: half };
    case "F2": return { axis: "z", layer: 1,  angle: -Math.PI };

    case "B":  return { axis: "z", layer: -1, angle: half };
    case "B'": return { axis: "z", layer: -1, angle: -half };
    case "B2": return { axis: "z", layer: -1, angle: Math.PI };

    // Middle 3 slices
    case "M":  return { axis: "x", layer: 0,  angle: half };
    case "M'": return { axis: "x", layer: 0,  angle: -half };
    case "E":  return { axis: "y", layer: 0,  angle: half };
    case "E'": return { axis: "y", layer: 0,  angle: -half };
    case "S":  return { axis: "z", layer: 0,  angle: -half };
    case "S'": return { axis: "z", layer: 0,  angle: half };
  }
}

/**
 * Crisp, soft mechanical speedcube click sound using Web Audio API (zero external audio files).
 */
let sharedAudioCtx: AudioContext | null = null;

export function playSpeedcubeClick(isDouble = false) {
  if (typeof window === "undefined") return;
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    if (!sharedAudioCtx) {
      sharedAudioCtx = new AudioCtx();
    }
    if (sharedAudioCtx.state === "suspended") {
      sharedAudioCtx.resume().catch(() => {});
    }
    const now = sharedAudioCtx.currentTime;
    const osc = sharedAudioCtx.createOscillator();
    const gain = sharedAudioCtx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(isDouble ? 520 : 420, now);
    osc.frequency.exponentialRampToValueAtTime(140, now + 0.055);
    gain.gain.setValueAtTime(0.09, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
    osc.connect(gain);
    gain.connect(sharedAudioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.065);
  } catch {
    // Ignore autoplay errors gracefully
  }
}

export const RUBIKS_QUALITY_PRESETS: Record<
  Rubiks3DQuality,
  { dpr: [number, number]; shadows: boolean; antialias: boolean; smoothness: number }
> = {
  low: { dpr: [1, 1], shadows: false, antialias: false, smoothness: 2 },
  medium: { dpr: [1, 1.25], shadows: true, antialias: true, smoothness: 2 },
  high: { dpr: [1, 1.5], shadows: true, antialias: true, smoothness: 3 },
};
