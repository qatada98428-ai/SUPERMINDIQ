"use client";

import React, { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import type { BattleAttackEffect } from "../DuelBattleStage";
import type { DuelCharacter } from "@/lib/duel-characters";

interface Duel3DArenaProps {
  fighter1Color: string;
  fighter2Color: string;
  attackEffect: BattleAttackEffect | null;
  attackerCharacter: DuelCharacter;
  winnerSide: 1 | 2 | null;
  particleCount: number;
  shadows: boolean;
}

/**
 * Generates crisp procedural futuristic Battle Arena floor CanvasTexture.
 */
function createBattleFloorTexture(rightColor: string, leftColor: string): THREE.CanvasTexture {
  const size = 1024;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const cx = size / 2;
  const cy = size / 2;

  // Bright polished championship arena floor gradient
  const bg = ctx.createRadialGradient(cx, cy, 40, cx, cy, size * 0.5);
  bg.addColorStop(0, "#312E81");
  bg.addColorStop(0.55, "#1E1B4B");
  bg.addColorStop(1, "#0F172A");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, size, size);

  // Crisp glowing geometric concentric rings
  const rings = [140, 260, 390, 475];
  rings.forEach((r, idx) => {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.strokeStyle = idx === 3 ? "#FACC15" : idx === 0 ? "#38BDF8" : "rgba(129, 140, 248, 0.55)";
    ctx.lineWidth = idx === 3 ? 12 : 6;
    ctx.stroke();
  });

  // Left/Right half-arena color accents
  ctx.beginPath();
  ctx.arc(cx, cy, 470, -Math.PI / 2, Math.PI / 2);
  ctx.strokeStyle = rightColor;
  ctx.lineWidth = 18;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(cx, cy, 470, Math.PI / 2, (Math.PI * 3) / 2);
  ctx.strokeStyle = leftColor;
  ctx.lineWidth = 18;
  ctx.stroke();

  // Center Divider Energy Line
  ctx.strokeStyle = "rgba(255, 255, 255, 0.72)";
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(cx, 40);
  ctx.lineTo(cx, size - 40);
  ctx.stroke();

  // Center Radiant Emblem
  ctx.beginPath();
  ctx.arc(cx, cy, 68, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(250, 204, 21, 0.22)";
  ctx.fill();
  ctx.lineWidth = 8;
  ctx.strokeStyle = "#FACC15";
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/**
 * 3D Flying Fantasy Energy Projectile + Impact Shockwave Ring
 */
function Duel3DAttackProjectile({
  attackEffect,
  attackerCharacter,
}: {
  attackEffect: BattleAttackEffect | null;
  attackerCharacter: DuelCharacter;
}) {
  const projGroupRef = useRef<THREE.Group>(null);
  const impactRingRef = useRef<THREE.Mesh>(null);
  const progressRef = useRef<number>(1);
  const lastIdRef = useRef<number | null>(null);

  useEffect(() => {
    if (attackEffect && attackEffect.id !== lastIdRef.current) {
      lastIdRef.current = attackEffect.id;
      progressRef.current = 0;
    }
  }, [attackEffect]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const isSuper = attackEffect?.type === "super";
    const speed = isSuper ? 1.55 : 2.3;

    if (attackEffect && progressRef.current < 1) {
      progressRef.current = Math.min(1, progressRef.current + dt * speed);
    }

    const p = progressRef.current;
    const startX = attackEffect?.from === 1 ? 2.15 : -2.15;
    const endX = attackEffect?.from === 1 ? -2.15 : 2.15;

    if (projGroupRef.current) {
      const flying = Boolean(attackEffect) && p < 0.78;
      projGroupRef.current.visible = flying;
      if (flying) {
        const flightP = p / 0.78;
        const x = THREE.MathUtils.lerp(startX, endX, flightP);
        const arcY = 1.45 + Math.sin(flightP * Math.PI) * (isSuper ? 0.65 : 0.28);
        projGroupRef.current.position.set(x, arcY, 0.2);
        projGroupRef.current.rotation.z = t * 10;
        projGroupRef.current.rotation.y = t * 8;
        const scale = (isSuper ? 1.45 : 0.92) * (0.85 + Math.sin(flightP * Math.PI) * 0.4);
        projGroupRef.current.scale.setScalar(scale);
      }
    }

    if (impactRingRef.current) {
      const impacting = Boolean(attackEffect) && p >= 0.7 && p < 1;
      impactRingRef.current.visible = impacting;
      if (impacting) {
        const impP = (p - 0.7) / 0.3;
        impactRingRef.current.position.set(endX, 1.35, 0.25);
        impactRingRef.current.scale.setScalar(0.4 + impP * (isSuper ? 2.8 : 1.7));
        const mat = impactRingRef.current.material as THREE.MeshBasicMaterial;
        mat.opacity = (1 - impP) * 0.92;
      }
    }
  });

  return (
    <group>
      {/* Flying Energy Core + Orbiting Plasma Rings */}
      <group ref={projGroupRef} visible={false}>
        <mesh>
          <icosahedronGeometry args={[0.3, 1]} />
          <meshStandardMaterial
            color="#FFFFFF"
            emissive={attackerCharacter.accentColor}
            emissiveIntensity={2.2}
            roughness={0.1}
          />
        </mesh>
        <mesh rotation={[Math.PI / 3, 0, 0]}>
          <torusGeometry args={[0.46, 0.055, 8, 24]} />
          <meshBasicMaterial color={attackerCharacter.accentColor} />
        </mesh>
        <mesh rotation={[-Math.PI / 3, Math.PI / 4, 0]}>
          <torusGeometry args={[0.56, 0.04, 8, 24]} />
          <meshBasicMaterial color={attackerCharacter.primaryColor} />
        </mesh>
      </group>

      {/* Impact Energy Shockwave Ring */}
      <mesh ref={impactRingRef} visible={false}>
        <ringGeometry args={[0.55, 0.82, 32]} />
        <meshBasicMaterial
          color={attackerCharacter.accentColor}
          transparent
          opacity={0.85}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  );
}

/**
 * Curved Cheering Cartoon Crowd in the Colosseum Stands (2 InstancedMesh draw calls!)
 */
function ColosseumCrowd({ excited, celebrating }: { excited: boolean; celebrating: boolean }) {
  const bodyRef = useRef<THREE.InstancedMesh>(null);
  const headRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const fans = useMemo(() => {
    const arr: Array<{
      x: number;
      y: number;
      z: number;
      phase: number;
      jersey: THREE.Color;
      skin: THREE.Color;
    }> = [];
    const palette = ["#F59E0B", "#06B6D4", "#8B5CF6", "#EC4899", "#10B981", "#FACC15"];
    const skins = ["#FCD5B5", "#F2C6A0", "#E5B48A", "#FADCC2"];

    for (let tier = 0; tier < 2; tier++) {
      const radius = 6.6 + tier * 1.15;
      const y = 1.3 + tier * 0.72;
      const count = 22;
      for (let i = 0; i < count; i++) {
        const angle = Math.PI * 0.16 + (i / (count - 1)) * (Math.PI * 0.68);
        const x = Math.cos(angle) * radius;
        const z = -Math.sin(angle) * radius;
        const idx = tier * count + i;
        arr.push({
          x,
          y,
          z,
          phase: (idx * 0.67) % (Math.PI * 2),
          jersey: new THREE.Color(palette[idx % palette.length]),
          skin: new THREE.Color(skins[idx % skins.length]),
        });
      }
    }
    return arr;
  }, []);

  useEffect(() => {
    if (!bodyRef.current || !headRef.current) return;
    fans.forEach((f, i) => {
      bodyRef.current!.setColorAt(i, f.jersey);
      headRef.current!.setColorAt(i, f.skin);
    });
    if (bodyRef.current.instanceColor) bodyRef.current.instanceColor.needsUpdate = true;
    if (headRef.current.instanceColor) headRef.current.instanceColor.needsUpdate = true;
  }, [fans]);

  useFrame((state) => {
    const b = bodyRef.current;
    const h = headRef.current;
    if (!b || !h) return;
    const t = state.clock.elapsedTime;
    const speed = celebrating ? 9.5 : excited ? 7.5 : 3.4;
    const amp = celebrating ? 0.25 : excited ? 0.14 : 0.05;

    for (let i = 0; i < fans.length; i++) {
      const f = fans[i];
      const hop = Math.abs(Math.sin(t * speed + f.phase)) * amp;
      dummy.position.set(f.x, f.y + hop, f.z);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      b.setMatrixAt(i, dummy.matrix);

      dummy.position.set(f.x, f.y + 0.32 + hop, f.z);
      dummy.updateMatrix();
      h.setMatrixAt(i, dummy.matrix);
    }
    b.instanceMatrix.needsUpdate = true;
    h.instanceMatrix.needsUpdate = true;
  });

  return (
    <group>
      <instancedMesh ref={bodyRef} args={[undefined, undefined, fans.length]}>
        <cylinderGeometry args={[0.13, 0.17, 0.38, 8]} />
        <meshStandardMaterial roughness={0.55} />
      </instancedMesh>
      <instancedMesh ref={headRef} args={[undefined, undefined, fans.length]}>
        <sphereGeometry args={[0.14, 10, 10]} />
        <meshStandardMaterial roughness={0.5} />
      </instancedMesh>
    </group>
  );
}

/**
 * Instanced 3D Sparks & Victory Fireworks (1 draw call!)
 */
function BattleParticles({
  count,
  active,
  celebrating,
  accentColor,
}: {
  count: number;
  active: boolean;
  celebrating: boolean;
  accentColor: string;
}) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const seeds = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        x: ((i * 67) % 100) / 100 - 0.5,
        y: ((i * 41) % 100) / 100,
        z: ((i * 53) % 100) / 100 - 0.5,
        speed: 0.7 + ((i * 17) % 10) * 0.15,
        scale: 0.065 + ((i * 11) % 6) * 0.02,
      })),
    [count]
  );

  useFrame((state) => {
    const inst = meshRef.current;
    if (!inst) return;
    const t = state.clock.elapsedTime;
    const show = active || celebrating;

    for (let i = 0; i < count; i++) {
      if (!show) {
        dummy.scale.set(0, 0, 0);
        dummy.updateMatrix();
        inst.setMatrixAt(i, dummy.matrix);
        continue;
      }
      const s = seeds[i];
      const cycle = (t * s.speed * (celebrating ? 0.75 : 1.4) + s.y) % 1;
      dummy.position.set(
        s.x * (celebrating ? 9.5 : 5.2),
        0.5 + (celebrating ? (1 - Math.abs(cycle * 2 - 1)) * 4.4 : cycle * 2.8),
        s.z * 3.5
      );
      dummy.rotation.set(t * 2.5, t * 3.1, t * 1.4);
      dummy.scale.setScalar(s.scale * (celebrating ? 1.5 : 1 - cycle * 0.5));
      dummy.updateMatrix();
      inst.setMatrixAt(i, dummy.matrix);
    }
    inst.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]}>
      <octahedronGeometry args={[1, 0]} />
      <meshStandardMaterial
        color={celebrating ? "#FACC15" : accentColor}
        emissive={celebrating ? "#F59E0B" : accentColor}
        emissiveIntensity={0.95}
        roughness={0.2}
      />
    </instancedMesh>
  );
}

export default function Duel3DArena({
  fighter1Color,
  fighter2Color,
  attackEffect,
  attackerCharacter,
  winnerSide,
  particleCount,
  shadows,
}: Duel3DArenaProps) {
  const floorTex = useMemo(
    () => createBattleFloorTexture(fighter1Color, fighter2Color),
    [fighter1Color, fighter2Color]
  );

  useEffect(() => {
    return () => {
      floorTex.dispose();
    };
  }, [floorTex]);

  const pillars = useMemo(
    () => [
      { pos: [-5.6, 0, -4.4] as [number, number, number], color: fighter2Color },
      { pos: [-2.8, 0, -5.8] as [number, number, number], color: "#818CF8" },
      { pos: [2.8, 0, -5.8] as [number, number, number], color: "#818CF8" },
      { pos: [5.6, 0, -4.4] as [number, number, number], color: fighter1Color },
    ],
    [fighter1Color, fighter2Color]
  );

  return (
    <group>
      {/* Elevated Circular Championship Battle Platform */}
      <mesh position={[0, -0.18, 0]} receiveShadow={shadows}>
        <cylinderGeometry args={[5.4, 5.8, 0.36, 48]} />
        <meshStandardMaterial color="#1E1B4B" metalness={0.35} roughness={0.45} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]} receiveShadow={shadows}>
        <circleGeometry args={[5.25, 48]} />
        <meshStandardMaterial map={floorTex} roughness={0.42} metalness={0.18} />
      </mesh>

      {/* Glowing Outer Platform Ring */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
        <ringGeometry args={[5.25, 5.45, 48]} />
        <meshBasicMaterial color={attackEffect?.type === "super" ? "#FACC15" : "#818CF8"} />
      </mesh>

      {/* Outer Stadium Deck */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.38, 0]}>
        <planeGeometry args={[38, 28]} />
        <meshStandardMaterial color="#1E293B" roughness={0.85} />
      </mesh>

      {/* Curved Colosseum Bleacher Tiers */}
      {[0, 1].map((tier) => (
        <mesh
          key={tier}
          position={[0, 0.72 + tier * 0.72, 0]}
          rotation={[0, Math.PI, 0]}
        >
          <cylinderGeometry
            args={[6.2 + tier * 1.15, 6.4 + tier * 1.15, 0.52, 36, 1, true, -Math.PI * 0.38, Math.PI * 0.76]}
          />
          <meshStandardMaterial
            color={tier === 0 ? "#312E81" : "#1E3A8A"}
            side={THREE.DoubleSide}
            roughness={0.65}
          />
        </mesh>
      ))}

      {/* Glowing Championship Crystal Pillars */}
      {pillars.map((p, idx) => (
        <group key={idx} position={p.pos}>
          <mesh position={[0, 2.2, 0]}>
            <cylinderGeometry args={[0.24, 0.34, 4.4, 8]} />
            <meshStandardMaterial color="#1E1B4B" metalness={0.4} roughness={0.4} />
          </mesh>
          <mesh position={[0, 4.75, 0]}>
            <octahedronGeometry args={[0.38, 0]} />
            <meshStandardMaterial
              color={p.color}
              emissive={p.color}
              emissiveIntensity={1.1}
              roughness={0.2}
            />
          </mesh>
        </group>
      ))}

      {/* Cheering Cartoon Crowd */}
      <ColosseumCrowd excited={Boolean(attackEffect)} celebrating={Boolean(winnerSide)} />

      {/* 3D Energy Projectile & Impact Shockwave */}
      <Duel3DAttackProjectile
        attackEffect={attackEffect}
        attackerCharacter={attackerCharacter}
      />

      {/* Instanced Sparks & Victory Fireworks */}
      <BattleParticles
        count={particleCount}
        active={Boolean(attackEffect)}
        celebrating={Boolean(winnerSide)}
        accentColor={attackerCharacter.accentColor}
      />
    </group>
  );
}
