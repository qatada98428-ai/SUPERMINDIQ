"use client";

import React, { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";

interface Tug3DStadiumProps {
  /** World X position of the win lines (±winLineX) */
  winLineX: number;
  nearWinSide: 1 | 2 | null;
  winnerSide: 1 | 2 | null;
  isPowerPull: boolean;
  pullSide: 1 | 2 | null;
  particleCount: number;
  shadows: boolean;
}

/**
 * Generates vibrant daytime championship striped grass turf with crisp chalk lines & win zones.
 */
function createStadiumTurfTexture(): THREE.CanvasTexture {
  const w = 1024;
  const h = 512;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;

  // Lush alternating championship emerald mowing stripes
  const stripes = 18;
  const sw = w / stripes;
  for (let i = 0; i < stripes; i++) {
    ctx.fillStyle = i % 2 === 0 ? "#25A55F" : "#1E8F50";
    ctx.fillRect(i * sw, 0, sw + 1, h);
  }

  // Subtle sunny center spotlight tint on the turf
  const grad = ctx.createRadialGradient(w / 2, h / 2, 40, w / 2, h / 2, w * 0.52);
  grad.addColorStop(0, "rgba(255, 255, 220, 0.14)");
  grad.addColorStop(1, "rgba(0, 40, 20, 0.14)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Left Team (Team 2 - Cyan) Win Zone
  ctx.fillStyle = "rgba(14, 165, 233, 0.25)";
  ctx.fillRect(0, 0, w * 0.2, h);

  // Right Team (Team 1 - Amber) Win Zone
  ctx.fillStyle = "rgba(245, 158, 11, 0.25)";
  ctx.fillRect(w * 0.8, 0, w * 0.2, h);

  // Crisp White Field Border
  ctx.strokeStyle = "rgba(255, 255, 255, 0.92)";
  ctx.lineWidth = 10;
  ctx.strokeRect(22, 22, w - 44, h - 44);

  // Center Chalk Line + Center Circle + Center Dot
  ctx.fillStyle = "rgba(255, 255, 255, 0.95)";
  ctx.fillRect(w / 2 - 5, 22, 10, h - 44);

  ctx.beginPath();
  ctx.arc(w / 2, h / 2, 78, 0, Math.PI * 2);
  ctx.lineWidth = 8;
  ctx.strokeStyle = "rgba(255, 255, 255, 0.88)";
  ctx.stroke();

  // Win Line Dashed Chalk Markers
  ctx.setLineDash([20, 12]);
  ctx.lineWidth = 8;
  ctx.strokeStyle = "#38BDF8";
  ctx.beginPath();
  ctx.moveTo(w * 0.2, 22);
  ctx.lineTo(w * 0.2, h - 22);
  ctx.stroke();

  ctx.strokeStyle = "#FBBF24";
  ctx.beginPath();
  ctx.moveTo(w * 0.8, 22);
  ctx.lineTo(w * 0.8, h - 22);
  ctx.stroke();
  ctx.setLineDash([]);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/**
 * Animated Cheering Cartoon Crowd in the Stadium Bleachers (2 single InstancedMesh draw calls!).
 */
function CheeringCartoonCrowd({
  excited,
  celebrating,
}: {
  excited: boolean;
  celebrating: boolean;
}) {
  const bodyMeshRef = useRef<THREE.InstancedMesh>(null);
  const headMeshRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const spectators = useMemo(() => {
    const list: Array<{
      x: number;
      y: number;
      z: number;
      phase: number;
      jerseyColor: THREE.Color;
      skinColor: THREE.Color;
    }> = [];
    const palette = ["#F59E0B", "#06B6D4", "#6366F1", "#EC4899", "#10B981", "#F97316", "#FACC15"];
    const skins = ["#FCD5B5", "#F2C6A0", "#E5B48A", "#FADCC2"];

    // 3 bleacher tiers x 24 cartoon spectators = 72 lively cheering fans!
    for (let tier = 0; tier < 3; tier++) {
      const y = 1.68 + tier * 0.72;
      const z = -5.15 - tier * 0.9;
      for (let col = 0; col < 24; col++) {
        const x = -9.2 + col * 0.8 + (tier % 2 === 0 ? 0.18 : -0.18);
        const idx = tier * 24 + col;
        // Left side wears more Cyan/Indigo, right side wears more Amber/Orange, center mixed!
        const colorHex =
          col < 7 && idx % 3 !== 0
            ? "#06B6D4"
            : col > 16 && idx % 3 !== 0
            ? "#F59E0B"
            : palette[idx % palette.length];
        list.push({
          x,
          y,
          z,
          phase: (idx * 0.73) % (Math.PI * 2),
          jerseyColor: new THREE.Color(colorHex),
          skinColor: new THREE.Color(skins[idx % skins.length]),
        });
      }
    }
    return list;
  }, []);

  useEffect(() => {
    if (!bodyMeshRef.current || !headMeshRef.current) return;
    spectators.forEach((s, i) => {
      bodyMeshRef.current!.setColorAt(i, s.jerseyColor);
      headMeshRef.current!.setColorAt(i, s.skinColor);
    });
    if (bodyMeshRef.current.instanceColor) bodyMeshRef.current.instanceColor.needsUpdate = true;
    if (headMeshRef.current.instanceColor) headMeshRef.current.instanceColor.needsUpdate = true;
  }, [spectators]);

  useFrame((state) => {
    const bodies = bodyMeshRef.current;
    const heads = headMeshRef.current;
    if (!bodies || !heads) return;

    const t = state.clock.elapsedTime;
    const bounceSpeed = celebrating ? 9.5 : excited ? 7.5 : 3.2;
    const bounceAmp = celebrating ? 0.24 : excited ? 0.14 : 0.05;

    for (let i = 0; i < spectators.length; i++) {
      const s = spectators[i];
      const hop = Math.abs(Math.sin(t * bounceSpeed + s.phase)) * bounceAmp;

      // Torso
      dummy.position.set(s.x, s.y + hop, s.z);
      dummy.rotation.set(0, 0, Math.sin(t * bounceSpeed * 0.5 + s.phase) * 0.08);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      bodies.setMatrixAt(i, dummy.matrix);

      // Head
      dummy.position.set(s.x, s.y + 0.32 + hop, s.z);
      dummy.rotation.set(0, 0, 0);
      dummy.updateMatrix();
      heads.setMatrixAt(i, dummy.matrix);
    }

    bodies.instanceMatrix.needsUpdate = true;
    heads.instanceMatrix.needsUpdate = true;
  });

  return (
    <group>
      <instancedMesh ref={bodyMeshRef} args={[undefined, undefined, spectators.length]}>
        <cylinderGeometry args={[0.13, 0.17, 0.38, 8]} />
        <meshStandardMaterial roughness={0.6} />
      </instancedMesh>
      <instancedMesh ref={headMeshRef} args={[undefined, undefined, spectators.length]}>
        <sphereGeometry args={[0.14, 10, 10]} />
        <meshStandardMaterial roughness={0.55} />
      </instancedMesh>
    </group>
  );
}

/**
 * Fluffy stylized 3D clouds drifting gently across the bright stadium sky.
 */
function StylizedSkyClouds() {
  const groupRef = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.position.x = Math.sin(state.clock.elapsedTime * 0.08) * 1.4;
    }
  });

  const clouds: Array<[number, number, number, number]> = [
    [-7.5, 6.2, -11, 1.15],
    [-1.2, 7.1, -12.5, 1.35],
    [6.4, 6.4, -11.5, 1.1],
  ];

  return (
    <group ref={groupRef}>
      {clouds.map(([x, y, z, s], idx) => (
        <group key={idx} position={[x, y, z]} scale={s}>
          <mesh position={[0, 0, 0]}>
            <sphereGeometry args={[0.85, 12, 12]} />
            <meshBasicMaterial color="#FFFFFF" transparent opacity={0.88} />
          </mesh>
          <mesh position={[-0.75, -0.15, 0]}>
            <sphereGeometry args={[0.62, 12, 12]} />
            <meshBasicMaterial color="#F0F9FF" transparent opacity={0.85} />
          </mesh>
          <mesh position={[0.78, -0.12, 0]}>
            <sphereGeometry args={[0.65, 12, 12]} />
            <meshBasicMaterial color="#F0F9FF" transparent opacity={0.85} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/**
 * Instanced 3D confetti & pull energy particles (1 single draw call).
 */
function StadiumParticles({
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
        x: ((i * 73) % 100) / 100 - 0.5,
        y: ((i * 37) % 100) / 100,
        z: ((i * 53) % 100) / 100 - 0.5,
        speed: 0.75 + ((i * 19) % 10) * 0.14,
        rotSpeed: 1.8 + ((i * 29) % 10) * 0.35,
        scale: 0.07 + ((i * 13) % 6) * 0.02,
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
      if (celebrating) {
        const cycle = (t * s.speed * 0.7 + s.y) % 1;
        dummy.position.set(
          s.x * 11.5,
          0.5 + (1 - Math.abs(cycle * 2 - 1)) * 4.5,
          s.z * 4.2
        );
        dummy.rotation.set(t * s.rotSpeed, t * s.rotSpeed * 0.7, t * 0.9);
        dummy.scale.setScalar(s.scale * 1.5);
      } else {
        const cycle = (t * s.speed * 1.5 + s.y) % 1;
        dummy.position.set(
          s.x * 4.2 * (0.4 + cycle),
          0.9 + cycle * 2.2,
          s.z * 2.0 * (0.4 + cycle)
        );
        dummy.rotation.set(t * 3, t * 2, 0);
        dummy.scale.setScalar(s.scale * (1 - cycle * 0.55));
      }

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
        emissiveIntensity={0.85}
        roughness={0.2}
      />
    </instancedMesh>
  );
}

/**
 * Animated 3D Team Flag on a pole (topples gently when that team loses).
 */
function TeamFlagPole({
  position,
  color,
  fallen,
  nearWin,
  shadows,
}: {
  position: [number, number, number];
  color: string;
  fallen: boolean;
  nearWin: boolean;
  shadows: boolean;
}) {
  const poleGroupRef = useRef<THREE.Group>(null);
  const clothRef = useRef<THREE.Mesh>(null);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    if (poleGroupRef.current) {
      const targetRot = fallen ? (position[0] > 0 ? -1.35 : 1.35) : 0;
      poleGroupRef.current.rotation.z = THREE.MathUtils.lerp(
        poleGroupRef.current.rotation.z,
        targetRot,
        dt * 5
      );
    }
    if (clothRef.current) {
      clothRef.current.rotation.y = Math.sin(t * (nearWin ? 10 : 4.5)) * 0.24;
    }
  });

  return (
    <group ref={poleGroupRef} position={position}>
      <mesh position={[0, 0.09, 0]} castShadow={shadows}>
        <cylinderGeometry args={[0.18, 0.22, 0.18, 12]} />
        <meshStandardMaterial color="#334155" metalness={0.45} roughness={0.45} />
      </mesh>
      <mesh position={[0, 1.5, 0]} castShadow={shadows}>
        <cylinderGeometry args={[0.05, 0.06, 2.9, 10]} />
        <meshStandardMaterial color="#F8FAFC" metalness={0.65} roughness={0.22} />
      </mesh>
      <mesh position={[0, 2.98, 0]}>
        <sphereGeometry args={[0.11, 12, 12]} />
        <meshStandardMaterial color="#FACC15" emissive="#D97706" emissiveIntensity={0.45} />
      </mesh>
      <mesh ref={clothRef} position={[position[0] > 0 ? -0.48 : 0.48, 2.55, 0]} castShadow={shadows}>
        <boxGeometry args={[0.9, 0.52, 0.035]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={nearWin ? 0.55 : 0.18}
          roughness={0.35}
        />
      </mesh>
    </group>
  );
}

/**
 * Corner Stadium Floodlight Tower
 */
function FloodlightTower({ position, color }: { position: [number, number, number]; color: string }) {
  return (
    <group position={position}>
      <mesh position={[0, 3.1, 0]}>
        <cylinderGeometry args={[0.09, 0.16, 6.2, 8]} />
        <meshStandardMaterial color="#334155" metalness={0.6} roughness={0.35} />
      </mesh>
      <mesh position={[0, 6.1, 0.18]} rotation={[0.25, 0, 0]}>
        <boxGeometry args={[1.3, 0.55, 0.24]} />
        <meshStandardMaterial color="#1E293B" metalness={0.5} roughness={0.35} />
      </mesh>
      <mesh position={[0, 6.08, 0.32]} rotation={[0.25, 0, 0]}>
        <planeGeometry args={[1.1, 0.38]} />
        <meshBasicMaterial color={color} />
      </mesh>
    </group>
  );
}

export default function Tug3DStadium({
  winLineX,
  nearWinSide,
  winnerSide,
  isPowerPull,
  pullSide,
  particleCount,
  shadows,
}: Tug3DStadiumProps) {
  const turfTexture = useMemo(() => createStadiumTurfTexture(), []);
  const shockwaveRef = useRef<THREE.Mesh>(null);

  useEffect(() => {
    return () => {
      turfTexture.dispose();
    };
  }, [turfTexture]);

  useFrame((state) => {
    if (shockwaveRef.current) {
      if (isPowerPull) {
        const pulse = (state.clock.elapsedTime * 2.6) % 1;
        shockwaveRef.current.visible = true;
        shockwaveRef.current.scale.setScalar(0.9 + pulse * 4.2);
        const mat = shockwaveRef.current.material as THREE.MeshBasicMaterial;
        mat.opacity = (1 - pulse) * 0.72;
      } else {
        shockwaveRef.current.visible = false;
      }
    }
  });

  const fxColor = pullSide === 1 ? "#FBBF24" : pullSide === 2 ? "#38BDF8" : "#6366F1";

  return (
    <group>
      {/* Drifting Fluffy Clouds in Bright Championship Sky */}
      <StylizedSkyClouds />

      {/* Main Vibrant Striped Stadium Grass Field */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow={shadows}>
        <planeGeometry args={[19, 8.8]} />
        <meshStandardMaterial map={turfTexture} roughness={0.82} metalness={0.03} />
      </mesh>

      {/* Outer Royal-Blue Championship Track Apron */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]}>
        <planeGeometry args={[38, 26]} />
        <meshStandardMaterial color="#1D4ED8" roughness={0.88} />
      </mesh>

      {/* Crisp White Field Curbs (Front & Back) */}
      <mesh position={[0, 0.08, 4.42]}>
        <boxGeometry args={[19.2, 0.16, 0.2]} />
        <meshStandardMaterial color="#F8FAFC" roughness={0.5} />
      </mesh>

      {/* Back Stadium Perimeter Wall + Vibrant SUPER MIND LED Boards */}
      <group position={[0, 0.65, -4.35]}>
        <mesh receiveShadow={shadows}>
          <boxGeometry args={[19.6, 1.3, 0.38]} />
          <meshStandardMaterial color="#1E1B4B" roughness={0.45} metalness={0.2} />
        </mesh>
        {/* Top White Fence Rail */}
        <mesh position={[0, 0.72, 0.12]}>
          <boxGeometry args={[19.6, 0.12, 0.16]} />
          <meshStandardMaterial color="#F8FAFC" roughness={0.4} />
        </mesh>
        {/* Glowing LED Accent Strip */}
        <mesh position={[0, 0.56, 0.21]}>
          <boxGeometry args={[19.2, 0.14, 0.04]} />
          <meshBasicMaterial color={isPowerPull ? fxColor : "#818CF8"} />
        </mesh>
        {/* Right Team Amber Board */}
        <mesh position={[6.0, -0.02, 0.21]}>
          <boxGeometry args={[5.8, 0.58, 0.04]} />
          <meshBasicMaterial color="#F59E0B" />
        </mesh>
        {/* Center SUPER MIND Indigo Board */}
        <mesh position={[0, -0.02, 0.21]}>
          <boxGeometry args={[4.8, 0.58, 0.04]} />
          <meshBasicMaterial color="#4F46E5" />
        </mesh>
        {/* Left Team Cyan Board */}
        <mesh position={[-6.0, -0.02, 0.21]}>
          <boxGeometry args={[5.8, 0.58, 0.04]} />
          <meshBasicMaterial color="#06B6D4" />
        </mesh>
      </group>

      {/* Tiered Stadium Bleachers */}
      {[0, 1, 2].map((tier) => (
        <mesh key={tier} position={[0, 1.35 + tier * 0.72, -5.2 - tier * 0.9]}>
          <boxGeometry args={[20.5, 0.52, 0.88]} />
          <meshStandardMaterial
            color={tier % 2 === 0 ? "#1E3A8A" : "#312E81"}
            roughness={0.7}
          />
        </mesh>
      ))}

      {/* Back Stadium Roof Fascia */}
      <mesh position={[0, 4.35, -7.4]}>
        <boxGeometry args={[21.5, 0.35, 1.8]} />
        <meshStandardMaterial color="#F8FAFC" roughness={0.5} />
      </mesh>
      <mesh position={[0, 4.18, -6.5]}>
        <boxGeometry args={[21.5, 0.14, 0.1]} />
        <meshBasicMaterial color="#F59E0B" />
      </mesh>

      {/* Animated Cheering Cartoon Spectators in the Bleachers */}
      <CheeringCartoonCrowd excited={Boolean(pullSide)} celebrating={Boolean(winnerSide)} />

      {/* Corner Stadium Floodlight Towers */}
      <FloodlightTower position={[-9.2, 0, -4.6]} color="#E0F2FE" />
      <FloodlightTower position={[9.2, 0, -4.6]} color="#FEF08A" />

      {/* Team 1 (Right, +X) & Team 2 (Left, -X) Win Flags */}
      <TeamFlagPole
        position={[winLineX, 0, -2.1]}
        color="#F59E0B"
        fallen={winnerSide === 2}
        nearWin={nearWinSide === 1}
        shadows={shadows}
      />
      <TeamFlagPole
        position={[-winLineX, 0, -2.1]}
        color="#06B6D4"
        fallen={winnerSide === 1}
        nearWin={nearWinSide === 2}
        shadows={shadows}
      />

      {/* Power Pull Ground Shockwave Ring */}
      <mesh ref={shockwaveRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.04, 0]} visible={false}>
        <ringGeometry args={[0.85, 1.08, 32]} />
        <meshBasicMaterial color={fxColor} transparent opacity={0.68} side={THREE.DoubleSide} />
      </mesh>

      {/* Instanced 3D Sparks & Victory Fireworks */}
      <StadiumParticles
        count={particleCount}
        active={Boolean(pullSide)}
        celebrating={Boolean(winnerSide)}
        accentColor={fxColor}
      />
    </group>
  );
}
