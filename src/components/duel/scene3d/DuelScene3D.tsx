"use client";

import React, { Suspense, useEffect, useState } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer } from "@react-three/drei";
import type { BattleAttackEffect, BattleFighterHUD } from "../DuelBattleStage";
import {
  DUEL_QUALITY_PRESETS,
  mapFighterStateTo3D,
  type Duel3DQuality,
} from "./duel3d-characters";
import Duel3DCharacter from "./Duel3DCharacter";
import Duel3DArena from "./Duel3DArena";

export interface DuelScene3DProps {
  fighter1: BattleFighterHUD; // Right (+X)
  fighter2: BattleFighterHUD; // Left (-X)
  attackEffect: BattleAttackEffect | null;
  showVsIntro?: boolean;
  quality: Duel3DQuality;
  onWebGLContextLost?: () => void;
}

function DuelCameraRig({
  showVsIntro,
  isSuperActive,
  winnerSide,
}: {
  showVsIntro?: boolean;
  isSuperActive: boolean;
  winnerSide: 1 | 2 | null;
}) {
  const { camera } = useThree();

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;

    let targetX = 0;
    let targetY = 2.45;
    let targetZ = 6.6;
    let lookX = 0;

    if (showVsIntro) {
      // Dramatic low hero intro sweep
      targetX = Math.sin(t * 1.4) * 0.85;
      targetY = 2.15;
      targetZ = 5.75;
    } else if (winnerSide) {
      // Heroic victory zoom & orbit around winner
      lookX = winnerSide === 1 ? 1.85 : -1.85;
      targetX = lookX + Math.sin(t * 1.1) * 0.9;
      targetY = 2.2;
      targetZ = 5.1;
    } else if (isSuperActive) {
      // Punch-in & micro-shake for SUPER COMBO!
      targetX = Math.sin(t * 44) * 0.14;
      targetY = 2.25 + Math.cos(t * 38) * 0.08;
      targetZ = 5.85;
    }

    camera.position.x = THREE.MathUtils.lerp(camera.position.x, targetX, dt * 5.5);
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, targetY, dt * 5.5);
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, targetZ, dt * 5.5);
    camera.lookAt(lookX, 1.15, 0);
  });

  return null;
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

function ReadySignal({ onReady }: { onReady: () => void }) {
  useEffect(() => {
    onReady();
  }, [onReady]);
  return null;
}

export default function DuelScene3D({
  fighter1,
  fighter2,
  attackEffect,
  showVsIntro,
  quality,
  onWebGLContextLost,
}: DuelScene3DProps) {
  const preset = DUEL_QUALITY_PRESETS[quality];
  const [ready, setReady] = useState(false);

  const isSuperActive = attackEffect?.type === "super";
  const attackerCharacter =
    attackEffect?.from === 1 ? fighter1.character : fighter2.character;
  const winnerSide: 1 | 2 | null =
    fighter1.animState === "victory"
      ? 1
      : fighter2.animState === "victory"
      ? 2
      : null;

  const f1Anim = mapFighterStateTo3D(fighter1.animState, showVsIntro);
  const f2Anim = mapFighterStateTo3D(fighter2.animState, showVsIntro);

  return (
    <div className="relative w-full h-[270px] sm:h-[330px] md:h-[385px] rounded-3xl overflow-hidden border-2 border-indigo-400/50 bg-[#1E1B4B] shadow-xl">
      {!ready && (
        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-slate-950/80 backdrop-blur-sm text-white pointer-events-none">
          <div className="w-9 h-9 rounded-full border-4 border-amber-400 border-t-transparent animate-spin mb-2" />
          <span className="text-xs font-black text-amber-200">
            جاري تجهيز ساحة المبارزة والشخصيات ثلاثية الأبعاد...
          </span>
        </div>
      )}

      <Canvas
        shadows={preset.shadows}
        dpr={preset.dpr}
        camera={{ fov: 36, near: 0.1, far: 65, position: [0, 2.45, 6.6] }}
        gl={{
          antialias: preset.antialias,
          powerPreference: "high-performance",
          alpha: false,
        }}
      >
        <WebGLContextWatcher onContextLost={onWebGLContextLost} />
        <Suspense fallback={null}>
          <ReadySignal onReady={() => setReady(true)} />

          <color attach="background" args={["#38BDF8"]} />
          <fog attach="fog" args={["#818CF8", 16, 36]} />

          {/* Vibrant Championship Studio Lighting */}
          <hemisphereLight args={["#F0F9FF", "#312E81", 1.35]} />
          <directionalLight
            position={[6, 12, 9]}
            intensity={2.1}
            color="#FFFBEB"
            castShadow={preset.shadows}
            shadow-mapSize-width={preset.shadowMapSize}
            shadow-mapSize-height={preset.shadowMapSize}
            shadow-camera-left={-8}
            shadow-camera-right={8}
            shadow-camera-top={6}
            shadow-camera-bottom={-6}
            shadow-bias={-0.0005}
          />
          <pointLight position={[5, 4.5, 2]} intensity={1.7} distance={15} color={fighter1.character.accentColor} />
          <pointLight position={[-5, 4.5, 2]} intensity={1.7} distance={15} color={fighter2.character.accentColor} />

          <Environment resolution={128}>
            <Lightformer
              form="rect"
              intensity={2.2}
              position={[0, 8, 4]}
              scale={[14, 5, 1]}
              rotation={[Math.PI / 2.5, 0, 0]}
              color="#FFFBEB"
            />
            <Lightformer form="ring" intensity={1.6} position={[-7, 4, 2]} scale={5} color="#38BDF8" />
            <Lightformer form="ring" intensity={1.6} position={[7, 4, 2]} scale={5} color="#FACC15" />
          </Environment>

          <DuelCameraRig
            showVsIntro={showVsIntro}
            isSuperActive={isSuperActive}
            winnerSide={winnerSide}
          />

          {/* 3D Championship Colosseum, Crowd & Attack VFX */}
          <Duel3DArena
            fighter1Color={fighter1.character.accentColor}
            fighter2Color={fighter2.character.accentColor}
            attackEffect={attackEffect}
            attackerCharacter={attackerCharacter}
            winnerSide={winnerSide}
            particleCount={preset.particleCount}
            shadows={preset.shadows}
          />

          {preset.shadows && (
            <ContactShadows
              position={[0, 0.02, 0]}
              opacity={0.48}
              scale={14}
              blur={1.8}
              far={4}
              resolution={256}
            />
          )}

          {/* Fighter 1 (Right Side +X, Facing Left -X) */}
          <Duel3DCharacter
            character={fighter1.character}
            animState={f1Anim}
            side={1}
            position={[2.25, 0, 0]}
            shadows={preset.shadows}
          />

          {/* Fighter 2 (Left Side -X, Facing Right +X) */}
          <Duel3DCharacter
            character={fighter2.character}
            animState={f2Anim}
            side={2}
            position={[-2.25, 0, 0]}
            shadows={preset.shadows}
          />
        </Suspense>
      </Canvas>
    </div>
  );
}
