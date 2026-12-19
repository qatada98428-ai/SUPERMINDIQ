"use client";

import React, { Suspense, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer } from "@react-three/drei";
import {
  TUG_3D_CHARACTERS,
  TUG_QUALITY_PRESETS,
  type Tug3DAnimState,
  type Tug3DQuality,
} from "./tug3d-characters";
import Tug3DCharacter from "./Tug3DCharacter";
import Tug3DRope from "./Tug3DRope";
import Tug3DStadium from "./Tug3DStadium";

export interface TugOfWarScene3DProps {
  /** -100 (Team 2 Left wins) .. 0 (Center) .. +100 (Team 1 Right wins) */
  ropePosition: number;
  team1Size: number;
  team2Size: number;
  team1Color: string;
  team2Color: string;
  team1AnimState: Tug3DAnimState;
  team2AnimState: Tug3DAnimState;
  isPulling: boolean;
  isPowerPull: boolean;
  pullSide: 1 | 2 | null;
  nearWinSide: 1 | 2 | null;
  winnerSide: 1 | 2 | null;
  quality: Tug3DQuality;
  onWebGLContextLost?: () => void;
}

const WIN_LINE_WORLD_X = 2.6;

/**
 * Dynamic Camera Controller: frames 1v1..5v5 cleanly, adds subtle Power Pull shake & victory pan.
 */
function ArenaCameraRig({
  maxTeamSize,
  isPowerPull,
  winnerSide,
}: {
  maxTeamSize: number;
  isPowerPull: boolean;
  winnerSide: 1 | 2 | null;
}) {
  const { camera } = useThree();
  const baseZ = 6.2 + Math.max(0, maxTeamSize - 1) * 1.15;
  const baseY = 2.35 + Math.max(0, maxTeamSize - 1) * 0.24;

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;

    let targetX = 0;
    let targetY = baseY;
    let targetZ = baseZ;

    if (winnerSide) {
      // Celebratory zoom & gentle orbit toward the winning team
      targetX = (winnerSide === 1 ? 1.5 : -1.5) + Math.sin(t * 1.1) * 0.65;
      targetY = baseY - 0.35;
      targetZ = baseZ - 1.1;
    } else if (isPowerPull) {
      // Dynamic punch-in & micro-shake on POWER PULL
      targetX = Math.sin(t * 42) * 0.14;
      targetY = baseY - 0.22 + Math.cos(t * 36) * 0.09;
      targetZ = baseZ - 0.7;
    }

    camera.position.x = THREE.MathUtils.lerp(camera.position.x, targetX, dt * 5);
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, targetY, dt * 5);
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, targetZ, dt * 5);
    camera.lookAt(winnerSide ? (winnerSide === 1 ? 1.7 : -1.7) : 0, 1.08, 0);
  });

  return null;
}

/**
 * Core 3D Tug-of-War World (teams, synchronized rope, stadium, lights)
 */
function Tug3DWorld({
  ropePosition,
  team1Size,
  team2Size,
  team1Color,
  team2Color,
  team1AnimState,
  team2AnimState,
  isPulling,
  isPowerPull,
  pullSide,
  nearWinSide,
  winnerSide,
  quality,
}: Omit<TugOfWarScene3DProps, "onWebGLContextLost">) {
  const preset = TUG_QUALITY_PRESETS[quality];
  const clampedRope = Math.max(-100, Math.min(100, ropePosition));
  const targetRopeWorldX = (clampedRope / 100) * WIN_LINE_WORLD_X;

  const ropeWorldXRef = useRef<number>(targetRopeWorldX);
  const teamsGroupRef = useRef<THREE.Group>(null);

  const safeTeam1Size = Math.max(1, Math.min(5, team1Size));
  const safeTeam2Size = Math.max(1, Math.min(5, team2Size));
  const maxTeamSize = Math.max(safeTeam1Size, safeTeam2Size);

  const spacing = 1.38;
  const startGapFromCenter = 1.35;
  const ropeHalfSpan = startGapFromCenter + (maxTeamSize - 1) * spacing + 0.85;

  // Distinct rigged GLB characters per team slot
  const team1Chars = useMemo(
    () =>
      Array.from({ length: safeTeam1Size }, (_, i) => TUG_3D_CHARACTERS[i % TUG_3D_CHARACTERS.length]),
    [safeTeam1Size]
  );
  const team2Chars = useMemo(
    () =>
      Array.from(
        { length: safeTeam2Size },
        (_, i) => TUG_3D_CHARACTERS[(i + 2) % TUG_3D_CHARACTERS.length]
      ),
    [safeTeam2Size]
  );

  // Smooth spring-like synchronization of rope + both teams together
  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    ropeWorldXRef.current = THREE.MathUtils.lerp(
      ropeWorldXRef.current,
      targetRopeWorldX,
      dt * 6.5
    );
    if (teamsGroupRef.current) {
      teamsGroupRef.current.position.x = ropeWorldXRef.current;
    }
  });

  return (
    <>
      <color attach="background" args={["#38BDF8"]} />
      <fog attach="fog" args={["#93C5FD", 18, 38]} />

      {/* Crisp Daytime Championship Lighting + Procedural Studio Reflections */}
      <hemisphereLight args={["#F0F9FF", "#16A34A", 1.35]} />
      <directionalLight
        position={[7, 12, 9]}
        intensity={2.15}
        color="#FFFBEB"
        castShadow={preset.shadows}
        shadow-mapSize-width={preset.shadowMapSize}
        shadow-mapSize-height={preset.shadowMapSize}
        shadow-camera-left={-10}
        shadow-camera-right={10}
        shadow-camera-top={7}
        shadow-camera-bottom={-7}
        shadow-bias={-0.0005}
      />
      {/* Warm Golden & Cool Sky Rim Accent Lights */}
      <pointLight position={[8, 5, -1]} intensity={1.6} distance={18} color="#FDE68A" />
      <pointLight position={[-8, 5, -1]} intensity={1.6} distance={18} color="#BAE6FD" />

      <Environment resolution={128}>
        <Lightformer
          form="rect"
          intensity={2.2}
          position={[0, 8, 4]}
          scale={[16, 6, 1]}
          rotation={[Math.PI / 2.5, 0, 0]}
          color="#FFFBEB"
        />
        <Lightformer
          form="ring"
          intensity={1.5}
          position={[-8, 4, 2]}
          scale={5}
          color="#7DD3FC"
        />
        <Lightformer
          form="ring"
          intensity={1.5}
          position={[8, 4, 2]}
          scale={5}
          color="#FDE047"
        />
      </Environment>

      <ArenaCameraRig
        maxTeamSize={maxTeamSize}
        isPowerPull={isPowerPull}
        winnerSide={winnerSide}
      />

      {/* 3D Stadium Arena, Turf, Flags & Instanced Particles */}
      <Tug3DStadium
        winLineX={WIN_LINE_WORLD_X}
        nearWinSide={nearWinSide}
        winnerSide={winnerSide}
        isPowerPull={isPowerPull}
        pullSide={pullSide}
        particleCount={preset.particleCount}
        shadows={preset.shadows}
      />

      {/* Soft Contact Shadows on Medium/High Quality */}
      {preset.shadows && (
        <ContactShadows
          position={[0, 0.01, 0]}
          opacity={0.42}
          scale={18}
          blur={1.8}
          far={4}
          resolution={256}
        />
      )}

      {/* Interactive 3D Braided Rope + Center Red Ribbon */}
      <Tug3DRope
        ropeWorldXRef={ropeWorldXRef}
        halfSpan={ropeHalfSpan}
        isPulling={isPulling}
        isPowerPull={isPowerPull}
        pullSide={pullSide}
        shadows={preset.shadows}
      />

      {/* Both 3D Rigged Teams Locked to Rope X Offset */}
      <group ref={teamsGroupRef} position={[targetRopeWorldX, 0, 0]}>
        {/* Team 1 (Right side, +X, faces Left -X) */}
        {team1Chars.map((ch, idx) => (
          <Tug3DCharacter
            key={`t1-${idx}-${ch.id}`}
            character={ch}
            animState={team1AnimState}
            side={1}
            position={[startGapFromCenter + idx * spacing, 0, idx % 2 === 0 ? 0.08 : -0.08]}
            teamColor={team1Color}
            shadows={preset.shadows}
            memberIndex={idx}
          />
        ))}

        {/* Team 2 (Left side, -X, faces Right +X) */}
        {team2Chars.map((ch, idx) => (
          <Tug3DCharacter
            key={`t2-${idx}-${ch.id}`}
            character={ch}
            animState={team2AnimState}
            side={2}
            position={[-(startGapFromCenter + idx * spacing), 0, idx % 2 === 0 ? -0.08 : 0.08]}
            teamColor={team2Color}
            shadows={preset.shadows}
            memberIndex={idx}
          />
        ))}
      </group>
    </>
  );
}

/**
 * Listens for WebGL context loss/restoration on the canvas element.
 */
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

export default function TugOfWarScene3D(props: TugOfWarScene3DProps) {
  const preset = TUG_QUALITY_PRESETS[props.quality];
  const [modelsReady, setModelsReady] = useState(false);

  return (
    <div className="relative w-full h-[270px] sm:h-[330px] md:h-[385px] rounded-3xl overflow-hidden border-2 border-sky-300/50 bg-sky-400 shadow-xl">
      {!modelsReady && (
        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-slate-950/75 backdrop-blur-sm text-white pointer-events-none">
          <div className="w-9 h-9 rounded-full border-4 border-amber-400 border-t-transparent animate-spin mb-2" />
          <span className="text-xs font-black text-amber-200">
            جاري تجهيز الشخصيات وساحة شد الحبل ثلاثية الأبعاد...
          </span>
        </div>
      )}

      <Canvas
        shadows={preset.shadows}
        dpr={preset.dpr}
        camera={{ fov: 36, near: 0.1, far: 65, position: [0, 2.5, 7.2] }}
        gl={{
          antialias: preset.antialias,
          powerPreference: "high-performance",
          alpha: false,
        }}
        onCreated={() => {
          // Give Suspense a beat to hydrate; ReadyProbe inside Suspense flips modelsReady to true
        }}
      >
        <WebGLContextWatcher onContextLost={props.onWebGLContextLost} />
        <Suspense fallback={null}>
          <ReadySignal onReady={() => setModelsReady(true)} />
          <Tug3DWorld {...props} />
        </Suspense>
      </Canvas>
    </div>
  );
}

function ReadySignal({ onReady }: { onReady: () => void }) {
  useEffect(() => {
    onReady();
  }, [onReady]);
  return null;
}
