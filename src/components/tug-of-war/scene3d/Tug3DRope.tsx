"use client";

import React, { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";

interface Tug3DRopeProps {
  /** World-space X offset of the rope center (-2.6 .. +2.6) */
  ropeWorldXRef: React.MutableRefObject<number>;
  /** Total span from leftmost teammate to rightmost teammate */
  halfSpan: number;
  isPulling: boolean;
  isPowerPull: boolean;
  pullSide: 1 | 2 | null;
  shadows: boolean;
}

const ROPE_Y = 0.96;
const ROPE_Z = 0.22; // Positioned cleanly in front of torsos right through the characters' gripping hands
const ROPE_RADIUS = 0.068;
const SEGMENTS = 44;
const RADIAL_SEGMENTS = 12;

/**
 * Generates a high-detail 512x512 procedural braided hemp rope CanvasTexture (albedo + bump).
 */
function createBraidedRopeTextures(): { map: THREE.CanvasTexture; bumpMap: THREE.CanvasTexture } {
  const size = 512;
  const colorCanvas = document.createElement("canvas");
  colorCanvas.width = size;
  colorCanvas.height = size;
  const ctx = colorCanvas.getContext("2d")!;

  const bumpCanvas = document.createElement("canvas");
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext("2d")!;

  // Rich warm natural hemp base
  ctx.fillStyle = "#C98C3A";
  ctx.fillRect(0, 0, size, size);
  bCtx.fillStyle = "#5A5A5A";
  bCtx.fillRect(0, 0, size, size);

  const stripes = 10;
  const step = size / stripes;

  for (let i = -stripes; i < stripes * 2; i++) {
    const x0 = i * step;

    // Bright golden twisted fiber crown
    ctx.strokeStyle = "#F4CA78";
    ctx.lineWidth = step * 0.44;
    ctx.beginPath();
    ctx.moveTo(x0, 0);
    ctx.lineTo(x0 + size, size);
    ctx.stroke();

    // Mid fiber tone
    ctx.strokeStyle = "#B97A28";
    ctx.lineWidth = step * 0.16;
    ctx.beginPath();
    ctx.moveTo(x0 + step * 0.28, 0);
    ctx.lineTo(x0 + step * 0.28 + size, size);
    ctx.stroke();

    // Deep braided groove shadow
    ctx.strokeStyle = "#6B3E10";
    ctx.lineWidth = step * 0.17;
    ctx.beginPath();
    ctx.moveTo(x0 + step * 0.5, 0);
    ctx.lineTo(x0 + step * 0.5 + size, size);
    ctx.stroke();

    // Bump map ridge & crease
    bCtx.strokeStyle = "#FFFFFF";
    bCtx.lineWidth = step * 0.38;
    bCtx.beginPath();
    bCtx.moveTo(x0, 0);
    bCtx.lineTo(x0 + size, size);
    bCtx.stroke();

    bCtx.strokeStyle = "#111111";
    bCtx.lineWidth = step * 0.18;
    bCtx.beginPath();
    bCtx.moveTo(x0 + step * 0.5, 0);
    bCtx.lineTo(x0 + step * 0.5 + size, size);
    bCtx.stroke();
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(22, 2);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(22, 2);

  return { map, bumpMap };
}

export default function Tug3DRope({
  ropeWorldXRef,
  halfSpan,
  isPulling,
  isPowerPull,
  pullSide,
  shadows,
}: Tug3DRopeProps) {
  const ropeMeshRef = useRef<THREE.Mesh>(null);
  const ribbonGroupRef = useRef<THREE.Group>(null);
  const ribbonTailRef = useRef<THREE.Mesh>(null);
  const leftEndKnotRef = useRef<THREE.Mesh>(null);
  const rightEndKnotRef = useRef<THREE.Mesh>(null);

  const textures = useMemo(() => createBraidedRopeTextures(), []);

  // Pre-allocated control points for CatmullRomCurve3
  const controlPoints = useMemo(
    () =>
      Array.from({ length: 11 }, (_, i) => {
        const u = (i / 10) * 2 - 1;
        return new THREE.Vector3(u * halfSpan, ROPE_Y, ROPE_Z);
      }),
    [halfSpan]
  );

  const initialGeom = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3(controlPoints);
    return new THREE.TubeGeometry(curve, SEGMENTS, ROPE_RADIUS, RADIAL_SEGMENTS, false);
  }, [controlPoints]);

  useEffect(() => {
    return () => {
      initialGeom.dispose();
      textures.map.dispose();
      textures.bumpMap.dispose();
    };
  }, [initialGeom, textures]);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const cx = ropeWorldXRef.current;

    // Realistic catenary sag in the center gap when idle; snaps taut & vibrates under pull force!
    const sag = isPowerPull ? 0.018 : isPulling ? 0.045 : 0.16;
    const vibAmp = isPowerPull ? 0.036 : isPulling ? 0.018 : 0.005;
    const vibFreq = isPowerPull ? 28 : isPulling ? 18 : 3.2;

    for (let i = 0; i < controlPoints.length; i++) {
      const u = (i / (controlPoints.length - 1)) * 2 - 1; // -1 .. +1
      const x = cx + u * halfSpan;
      const centerWeight = Math.max(0, 1 - u * u);
      const wave = Math.sin(t * vibFreq + i * 1.1) * vibAmp * centerWeight;
      const endDrop = Math.abs(u) > 0.9 ? -0.22 : 0;
      const y = ROPE_Y - sag * centerWeight + wave + endDrop;
      const z = ROPE_Z + Math.cos(t * (vibFreq * 0.65) + i) * (vibAmp * 0.4) * centerWeight;
      controlPoints[i].set(x, y, z);
    }

    if (ropeMeshRef.current) {
      const curve = new THREE.CatmullRomCurve3(controlPoints);
      const nextGeom = new THREE.TubeGeometry(curve, SEGMENTS, ROPE_RADIUS, RADIAL_SEGMENTS, false);
      const oldGeom = ropeMeshRef.current.geometry;
      ropeMeshRef.current.geometry = nextGeom;
      if (oldGeom && oldGeom !== initialGeom) {
        oldGeom.dispose();
      }
    }

    // Center Ribbon Marker locked to the exact midpoint of the rope
    const centerPt = controlPoints[5];
    if (ribbonGroupRef.current) {
      ribbonGroupRef.current.position.set(centerPt.x, centerPt.y, centerPt.z);
    }
    if (ribbonTailRef.current) {
      const sway = Math.sin(t * (isPowerPull ? 16 : 5.5)) * (isPowerPull ? 0.35 : 0.16);
      ribbonTailRef.current.rotation.z = sway + (pullSide === 1 ? -0.22 : pullSide === 2 ? 0.22 : 0);
    }

    // Rope end knots
    const leftPt = controlPoints[0];
    const rightPt = controlPoints[controlPoints.length - 1];
    if (leftEndKnotRef.current) {
      leftEndKnotRef.current.position.set(leftPt.x, leftPt.y, leftPt.z);
    }
    if (rightEndKnotRef.current) {
      rightEndKnotRef.current.position.set(rightPt.x, rightPt.y, rightPt.z);
    }
  });

  return (
    <group>
      {/* Dynamic 3D Braided Rope */}
      <mesh ref={ropeMeshRef} geometry={initialGeom} castShadow={shadows} receiveShadow={shadows}>
        <meshStandardMaterial
          map={textures.map}
          bumpMap={textures.bumpMap}
          bumpScale={0.085}
          roughness={0.72}
          metalness={0.05}
        />
      </mesh>

      {/* Rope End Knots */}
      <mesh ref={leftEndKnotRef} castShadow={shadows}>
        <sphereGeometry args={[0.105, 14, 14]} />
        <meshStandardMaterial color="#A16207" roughness={0.8} />
      </mesh>
      <mesh ref={rightEndKnotRef} castShadow={shadows}>
        <sphereGeometry args={[0.105, 14, 14]} />
        <meshStandardMaterial color="#A16207" roughness={0.8} />
      </mesh>

      {/* Center Rope Knot + Waving Red/Gold Ribbon Marker */}
      <group ref={ribbonGroupRef} position={[0, ROPE_Y, ROPE_Z]}>
        {/* Crisp White Center Collar */}
        <mesh rotation={[0, 0, Math.PI / 2]} castShadow={shadows}>
          <cylinderGeometry args={[0.095, 0.095, 0.2, 16]} />
          <meshStandardMaterial color="#FFFFFF" roughness={0.35} />
        </mesh>
        {/* Center Crimson Band */}
        <mesh rotation={[0, 0, Math.PI / 2]} castShadow={shadows}>
          <cylinderGeometry args={[0.1, 0.1, 0.12, 16]} />
          <meshStandardMaterial
            color={isPowerPull ? "#FACC15" : "#EF4444"}
            emissive={isPowerPull ? "#F59E0B" : "#B91C1C"}
            emissiveIntensity={isPowerPull ? 0.9 : 0.3}
            roughness={0.3}
          />
        </mesh>

        {/* Hanging Red Ribbon Flag */}
        <mesh ref={ribbonTailRef} position={[0, -0.28, 0.01]} castShadow={shadows}>
          <boxGeometry args={[0.16, 0.46, 0.03]} />
          <meshStandardMaterial
            color="#F43F5E"
            emissive="#BE123C"
            emissiveIntensity={isPowerPull ? 0.75 : 0.22}
            roughness={0.35}
          />
        </mesh>

        {/* Power Pull Energy Core */}
        {isPowerPull && (
          <mesh>
            <sphereGeometry args={[0.3, 16, 16]} />
            <meshBasicMaterial
              color={pullSide === 1 ? "#FBBF24" : "#38BDF8"}
              transparent
              opacity={0.45}
            />
          </mesh>
        )}
      </group>
    </group>
  );
}
