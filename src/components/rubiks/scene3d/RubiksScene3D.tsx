"use client";

import React, { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  ContactShadows,
  Environment,
  Html,
  Lightformer,
  OrbitControls,
  RoundedBox,
} from "@react-three/drei";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import type { CubeState, FaceColor, MoveNotation } from "@/lib/rubiks/rubiks-engine";
import {
  CUBIE_COORDS,
  RUBIKS_3D_COLORS,
  RUBIKS_QUALITY_PRESETS,
  getCubieStickers,
  getMoveRotationSpec,
  type CubieCoord,
  type Rubiks3DQuality,
} from "./rubiks3d-math";

export type CameraPresetMode = "default" | "closeup" | "full";

export interface RubiksScene3DProps {
  cube: CubeState;
  activeMove: { id: number; move: MoveNotation } | null;
  onActiveMoveFinished: (id: number, move: MoveNotation) => void;
  /** Duration in ms for a 90-degree turn (180-degree turns take 1.35x) */
  turnDurationMs: number;
  showAxes: boolean;
  cameraPreset: CameraPresetMode;
  cameraResetTick: number;
  quality: Rubiks3DQuality;
  onWebGLContextLost?: () => void;
}

const CUBIE_SIZE = 0.93;
const STICKER_SIZE = 0.78;
const STICKER_OFFSET = 0.472;

/**
 * Single rounded glossy sticker tile placed on one exterior face of a cubie.
 */
function StickerTile({
  color,
  position,
  rotation,
}: {
  color: FaceColor;
  position: [number, number, number];
  rotation: [number, number, number];
}) {
  return (
    <RoundedBox
      args={[STICKER_SIZE, STICKER_SIZE, 0.028]}
      radius={0.075}
      smoothness={2}
      position={position}
      rotation={rotation}
    >
      <meshStandardMaterial
        color={RUBIKS_3D_COLORS[color]}
        roughness={0.22}
        metalness={0.05}
        envMapIntensity={1.15}
      />
    </RoundedBox>
  );
}

/**
 * One independent 3D Cubie (black rounded plastic body + its active exterior stickers).
 */
function CubieMesh({
  coord,
  cube,
  smoothness,
  shadows,
}: {
  coord: CubieCoord;
  cube: CubeState;
  smoothness: number;
  shadows: boolean;
}) {
  const stickers = getCubieStickers(cube, coord.x, coord.y, coord.z);

  return (
    <group position={[coord.x, coord.y, coord.z]}>
      {/* Black Rounded-Bevel Speedcube Plastic Housing */}
      <RoundedBox
        args={[CUBIE_SIZE, CUBIE_SIZE, CUBIE_SIZE]}
        radius={0.095}
        smoothness={smoothness}
        castShadow={shadows}
        receiveShadow={shadows}
      >
        <meshStandardMaterial
          color="#111827"
          roughness={0.28}
          metalness={0.18}
          envMapIntensity={1.2}
        />
      </RoundedBox>

      {/* Exterior Glossy Stickers */}
      {stickers.px && (
        <StickerTile
          color={stickers.px}
          position={[STICKER_OFFSET, 0, 0]}
          rotation={[0, Math.PI / 2, 0]}
        />
      )}
      {stickers.nx && (
        <StickerTile
          color={stickers.nx}
          position={[-STICKER_OFFSET, 0, 0]}
          rotation={[0, -Math.PI / 2, 0]}
        />
      )}
      {stickers.py && (
        <StickerTile
          color={stickers.py}
          position={[0, STICKER_OFFSET, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
        />
      )}
      {stickers.ny && (
        <StickerTile
          color={stickers.ny}
          position={[0, -STICKER_OFFSET, 0]}
          rotation={[Math.PI / 2, 0, 0]}
        />
      )}
      {stickers.pz && (
        <StickerTile
          color={stickers.pz}
          position={[0, 0, STICKER_OFFSET]}
          rotation={[0, 0, 0]}
        />
      )}
      {stickers.nz && (
        <StickerTile
          color={stickers.nz}
          position={[0, 0, -STICKER_OFFSET]}
          rotation={[0, Math.PI, 0]}
        />
      )}
    </group>
  );
}

/**
 * Educational 3D Face Notation Guides & Axes (U, D, R, L, F, B)
 */
function EducationalAxesOverlay() {
  const badges: Array<{ label: string; pos: [number, number, number]; color: string }> = [
    { label: "U", pos: [0, 2.05, 0], color: "#FACC15" },
    { label: "D", pos: [0, -2.05, 0], color: "#F8FAFC" },
    { label: "R", pos: [2.05, 0, 0], color: "#EF4444" },
    { label: "L", pos: [-2.05, 0, 0], color: "#F97316" },
    { label: "F", pos: [0, 0, 2.05], color: "#22C55E" },
    { label: "B", pos: [0, 0, -2.05], color: "#3B82F6" },
  ];

  return (
    <group>
      {/* Subtle 3D Axis Rods */}
      <mesh rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.015, 0.015, 3.7, 8]} />
        <meshBasicMaterial color="#EF4444" transparent opacity={0.55} />
      </mesh>
      <mesh>
        <cylinderGeometry args={[0.015, 0.015, 3.7, 8]} />
        <meshBasicMaterial color="#FACC15" transparent opacity={0.55} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.015, 0.015, 3.7, 8]} />
        <meshBasicMaterial color="#22C55E" transparent opacity={0.55} />
      </mesh>

      {badges.map((b) => (
        <Html key={b.label} position={b.pos} center distanceFactor={8}>
          <div
            className="w-6 h-6 rounded-full flex items-center justify-center font-mono font-black text-[11px] text-slate-950 shadow-md border border-slate-900/30 select-none pointer-events-none"
            style={{ backgroundColor: b.color }}
          >
            {b.label}
          </div>
        </Html>
      ))}
    </group>
  );
}

/**
 * Full 26-Cubie Animated Rubik's Cube Rig with Atomic Layer Rotation
 */
function AnimatedRubiksRig({
  cube,
  activeMove,
  onActiveMoveFinished,
  turnDurationMs,
  showAxes,
  smoothness,
  shadows,
}: {
  cube: CubeState;
  activeMove: { id: number; move: MoveNotation } | null;
  onActiveMoveFinished: (id: number, move: MoveNotation) => void;
  turnDurationMs: number;
  showAxes: boolean;
  smoothness: number;
  shadows: boolean;
}) {
  const pivotRef = useRef<THREE.Group>(null);
  const elapsedRef = useRef<number>(0);
  const completedIdRef = useRef<number | null>(null);

  const spec = useMemo(
    () => (activeMove ? getMoveRotationSpec(activeMove.move) : null),
    [activeMove]
  );

  // Reset pivot and timer whenever a new activeMove starts
  useEffect(() => {
    elapsedRef.current = 0;
    if (pivotRef.current) {
      pivotRef.current.rotation.set(0, 0, 0);
    }
  }, [activeMove?.id]);

  // Partition 26 cubies into turning slice (9 or 8 cubies) vs static cubies
  const { turningCubies, staticCubies } = useMemo(() => {
    if (!spec) {
      return { turningCubies: [] as CubieCoord[], staticCubies: CUBIE_COORDS };
    }
    const turning: CubieCoord[] = [];
    const stat: CubieCoord[] = [];
    for (const c of CUBIE_COORDS) {
      if (c[spec.axis] === spec.layer) turning.push(c);
      else stat.push(c);
    }
    return { turningCubies: turning, staticCubies: stat };
  }, [spec]);

  useFrame((_, delta) => {
    if (!activeMove || !spec || !pivotRef.current) return;
    if (completedIdRef.current === activeMove.id) return;

    const dt = Math.min(delta, 0.05);
    const isDouble = activeMove.move.endsWith("2");
    const totalSec = Math.max(0.08, (turnDurationMs * (isDouble ? 1.35 : 1)) / 1000);
    elapsedRef.current += dt;

    const rawT = Math.min(1, elapsedRef.current / totalSec);
    // Smooth cubic ease-out for crisp speedcube snap feel
    const eased = 1 - Math.pow(1 - rawT, 3);
    const angle = spec.angle * eased;

    pivotRef.current.rotation.set(
      spec.axis === "x" ? angle : 0,
      spec.axis === "y" ? angle : 0,
      spec.axis === "z" ? angle : 0
    );

    if (rawT >= 1) {
      completedIdRef.current = activeMove.id;
      pivotRef.current.rotation.set(0, 0, 0);
      onActiveMoveFinished(activeMove.id, activeMove.move);
    }
  });

  return (
    <group position={[0, 0.15, 0]}>
      {/* Internal Solid Dark Core (prevents light leaking through seams during mid-turn) */}
      <mesh>
        <sphereGeometry args={[1.22, 20, 20]} />
        <meshStandardMaterial color="#090D16" roughness={0.6} />
      </mesh>

      {/* Static Cubies */}
      {staticCubies.map((coord) => (
        <CubieMesh
          key={coord.id}
          coord={coord}
          cube={cube}
          smoothness={smoothness}
          shadows={shadows}
        />
      ))}

      {/* Active Turning Layer Pivot */}
      <group ref={pivotRef}>
        {turningCubies.map((coord) => (
          <CubieMesh
            key={coord.id}
            coord={coord}
            cube={cube}
            smoothness={smoothness}
            shadows={shadows}
          />
        ))}
      </group>

      {showAxes && <EducationalAxesOverlay />}
    </group>
  );
}

/**
 * Smooth OrbitControls + Camera Preset & Reset Controller
 */
function CameraController({
  preset,
  resetTick,
}: {
  preset: CameraPresetMode;
  resetTick: number;
}) {
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const { camera } = useThree();
  const targetPosRef = useRef<THREE.Vector3 | null>(null);

  useEffect(() => {
    if (preset === "closeup") {
      targetPosRef.current = new THREE.Vector3(3.35, 2.65, 3.85);
    } else if (preset === "full") {
      targetPosRef.current = new THREE.Vector3(5.6, 4.5, 6.4);
    } else {
      targetPosRef.current = new THREE.Vector3(4.35, 3.55, 5.0);
    }
  }, [preset, resetTick]);

  useFrame((_, delta) => {
    if (!targetPosRef.current) return;
    const dt = Math.min(delta, 0.05);
    camera.position.lerp(targetPosRef.current, dt * 6.5);
    if (controlsRef.current) {
      controlsRef.current.target.lerp(new THREE.Vector3(0, 0.1, 0), dt * 6.5);
      controlsRef.current.update();
    }
    if (camera.position.distanceTo(targetPosRef.current) < 0.04) {
      targetPosRef.current = null;
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      enablePan={false}
      enableZoom={true}
      enableDamping={true}
      dampingFactor={0.08}
      rotateSpeed={0.85}
      minDistance={3.8}
      maxDistance={11.5}
      onStart={() => {
        // User grabbed the cube — cancel preset lerp immediately for responsive feel
        targetPosRef.current = null;
      }}
    />
  );
}

function WebGLContextWatcher({ onContextLost }: { onContextLost?: () => void }) {
  const { gl } = useThree();
  useEffect(() => {
    const dom = gl.domElement;
    const handleLost = (e: Event) => {
      e.preventDefault();
      onContextLost?.();
    };
    dom.addEventListener("webglcontextlost", handleLost, false);
    return () => {
      dom.removeEventListener("webglcontextlost", handleLost, false);
    };
  }, [gl, onContextLost]);
  return null;
}

export default function RubiksScene3D({
  cube,
  activeMove,
  onActiveMoveFinished,
  turnDurationMs,
  showAxes,
  cameraPreset,
  cameraResetTick,
  quality,
  onWebGLContextLost,
}: RubiksScene3DProps) {
  const preset = RUBIKS_QUALITY_PRESETS[quality];

  return (
    <div className="relative w-full h-[310px] sm:h-[360px] md:h-[390px] rounded-2xl overflow-hidden bg-[#141A33] border border-indigo-400/30 shadow-inner touch-none select-none cursor-grab active:cursor-grabbing">
      <Canvas
        shadows={preset.shadows}
        dpr={preset.dpr}
        camera={{ fov: 38, near: 0.1, far: 60, position: [4.35, 3.55, 5.0] }}
        gl={{
          antialias: preset.antialias,
          powerPreference: "high-performance",
          alpha: false,
        }}
      >
        <WebGLContextWatcher onContextLost={onWebGLContextLost} />
        <color attach="background" args={["#141A33"]} />

        {/* Studio Softbox Lighting & Procedural Reflections */}
        <hemisphereLight args={["#F8FAFC", "#1E293B", 1.1]} />
        <directionalLight
          position={[6, 10, 7]}
          intensity={1.85}
          color="#FFFFFF"
          castShadow={preset.shadows}
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
        />
        <directionalLight position={[-6, -4, -6]} intensity={0.65} color="#93C5FD" />

        <Environment resolution={64} frames={1}>
          <Lightformer
            form="rect"
            intensity={2.4}
            position={[0, 7, 4]}
            scale={[10, 5, 1]}
            rotation={[Math.PI / 2.6, 0, 0]}
            color="#FFFFFF"
          />
          <Lightformer
            form="ring"
            intensity={1.4}
            position={[-6, 3, 4]}
            scale={4}
            color="#BAE6FD"
          />
          <Lightformer
            form="ring"
            intensity={1.3}
            position={[6, 3, -3]}
            scale={4}
            color="#FDE68A"
          />
        </Environment>

        <AnimatedRubiksRig
          cube={cube}
          activeMove={activeMove}
          onActiveMoveFinished={onActiveMoveFinished}
          turnDurationMs={turnDurationMs}
          showAxes={showAxes}
          smoothness={preset.smoothness}
          shadows={preset.shadows}
        />

        {preset.shadows && (
          <ContactShadows
            position={[0, -1.78, 0]}
            frames={1}
            opacity={0.5}
            scale={9}
            blur={2.2}
            far={4.5}
            resolution={128}
          />
        )}

        <CameraController preset={cameraPreset} resetTick={cameraResetTick} />
      </Canvas>
    </div>
  );
}
