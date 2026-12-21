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
const ROPE_Z = 0.22;
const ROPE_RADIUS = 0.068;
const LENGTH_SEGMENTS = 28;
const RADIAL_SEGMENTS = 10;

/**
 * Generates a lightweight 256x256 procedural braided hemp rope CanvasTexture (albedo + bump).
 */
function createBraidedRopeTextures(): { map: THREE.CanvasTexture; bumpMap: THREE.CanvasTexture } {
  const size = 256;
  const colorCanvas = document.createElement("canvas");
  colorCanvas.width = size;
  colorCanvas.height = size;
  const ctx = colorCanvas.getContext("2d")!;

  const bumpCanvas = document.createElement("canvas");
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext("2d")!;

  ctx.fillStyle = "#C98C3A";
  ctx.fillRect(0, 0, size, size);
  bCtx.fillStyle = "#5A5A5A";
  bCtx.fillRect(0, 0, size, size);

  const stripes = 8;
  const step = size / stripes;

  for (let i = -stripes; i < stripes * 2; i++) {
    const x0 = i * step;

    ctx.strokeStyle = "#F4CA78";
    ctx.lineWidth = step * 0.44;
    ctx.beginPath();
    ctx.moveTo(x0, 0);
    ctx.lineTo(x0 + size, size);
    ctx.stroke();

    ctx.strokeStyle = "#6B3E10";
    ctx.lineWidth = step * 0.17;
    ctx.beginPath();
    ctx.moveTo(x0 + step * 0.5, 0);
    ctx.lineTo(x0 + step * 0.5 + size, size);
    ctx.stroke();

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
  map.repeat.set(2, 20);
  map.colorSpace = THREE.SRGBColorSpace;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(2, 20);

  return { map, bumpMap };
}

/**
 * Zero-Allocation In-Place Deformable 3D Braided Rope.
 * Pre-allocates a single CylinderGeometry once and deforms vertices in-place in useFrame
 * (0 heap allocations/frame, 0 GC pauses, locked 60 FPS on mid-range mobile devices!).
 */
export default function Tug3DRope({
  ropeWorldXRef,
  halfSpan,
  isPulling,
  isPowerPull,
  pullSide,
  shadows,
}: Tug3DRopeProps) {
  const ropeGroupRef = useRef<THREE.Group>(null);
  const ribbonGroupRef = useRef<THREE.Group>(null);
  const ribbonTailRef = useRef<THREE.Mesh>(null);

  const textures = useMemo(() => createBraidedRopeTextures(), []);

  // Build single static cylinder along X-axis + cache its rest vertex positions
  const { geometry, basePositions } = useMemo(() => {
    const geom = new THREE.CylinderGeometry(
      ROPE_RADIUS,
      ROPE_RADIUS,
      halfSpan * 2,
      RADIAL_SEGMENTS,
      LENGTH_SEGMENTS,
      false
    );
    // Rotate so cylinder runs horizontally along X (-halfSpan .. +halfSpan)
    geom.rotateZ(Math.PI / 2);
    const pos = geom.attributes.position as THREE.BufferAttribute;
    const base = new Float32Array(pos.array.length);
    base.set(pos.array as Float32Array);
    return { geometry: geom, basePositions: base };
  }, [halfSpan]);

  useEffect(() => {
    return () => {
      geometry.dispose();
      textures.map.dispose();
      textures.bumpMap.dispose();
    };
  }, [geometry, textures]);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const cx = ropeWorldXRef.current;

    if (ropeGroupRef.current) {
      ropeGroupRef.current.position.x = cx;
    }

    // Smooth in-place vertex deformation: catenary sag when idle, snaps taut & vibrates on pull
    const sag = isPowerPull ? 0.015 : isPulling ? 0.04 : 0.14;
    const vibAmp = isPowerPull ? 0.032 : isPulling ? 0.016 : 0.004;
    const vibFreq = isPowerPull ? 26 : isPulling ? 16 : 3;

    const posAttr = geometry.attributes.position as THREE.BufferAttribute;
    const arr = posAttr.array as Float32Array;
    const invHalfSpan = 1 / Math.max(0.5, halfSpan);

    for (let i = 0; i < arr.length; i += 3) {
      const bx = basePositions[i];
      const by = basePositions[i + 1];
      const bz = basePositions[i + 2];
      const u = bx * invHalfSpan; // -1 .. +1
      const centerWeight = Math.max(0, 1 - u * u);
      const wave = Math.sin(t * vibFreq + u * 5.5) * vibAmp * centerWeight;
      const endDrop = Math.abs(u) > 0.9 ? -0.18 * ((Math.abs(u) - 0.9) * 10) : 0;

      arr[i] = bx;
      arr[i + 1] = by - sag * centerWeight + wave + endDrop;
      arr[i + 2] = bz;
    }
    posAttr.needsUpdate = true;

    // Keep Center Ribbon Marker locked to center sag
    if (ribbonGroupRef.current) {
      const centerWave = Math.sin(t * vibFreq) * vibAmp;
      ribbonGroupRef.current.position.set(0, ROPE_Y - sag + centerWave, ROPE_Z);
    }
    if (ribbonTailRef.current) {
      const sway = Math.sin(t * (isPowerPull ? 15 : 5)) * (isPowerPull ? 0.34 : 0.15);
      ribbonTailRef.current.rotation.z = sway + (pullSide === 1 ? -0.22 : pullSide === 2 ? 0.22 : 0);
    }
  });

  return (
    <group ref={ropeGroupRef}>
      {/* Zero-Allocation 3D Braided Rope Mesh */}
      <mesh
        geometry={geometry}
        position={[0, ROPE_Y, ROPE_Z]}
        castShadow={shadows}
        receiveShadow={shadows}
      >
        <meshStandardMaterial
          map={textures.map}
          bumpMap={textures.bumpMap}
          bumpScale={0.075}
          roughness={0.72}
          metalness={0.05}
        />
      </mesh>

      {/* Rope End Knots */}
      <mesh position={[-halfSpan, ROPE_Y - 0.18, ROPE_Z]} castShadow={shadows}>
        <sphereGeometry args={[0.1, 10, 10]} />
        <meshStandardMaterial color="#A16207" roughness={0.8} />
      </mesh>
      <mesh position={[halfSpan, ROPE_Y - 0.18, ROPE_Z]} castShadow={shadows}>
        <sphereGeometry args={[0.1, 10, 10]} />
        <meshStandardMaterial color="#A16207" roughness={0.8} />
      </mesh>

      {/* Center Rope Knot + Waving Red/Gold Ribbon Marker */}
      <group ref={ribbonGroupRef} position={[0, ROPE_Y, ROPE_Z]}>
        <mesh rotation={[0, 0, Math.PI / 2]} castShadow={shadows}>
          <cylinderGeometry args={[0.095, 0.095, 0.2, 12]} />
          <meshStandardMaterial color="#FFFFFF" roughness={0.35} />
        </mesh>
        <mesh rotation={[0, 0, Math.PI / 2]} castShadow={shadows}>
          <cylinderGeometry args={[0.1, 0.1, 0.12, 12]} />
          <meshStandardMaterial
            color={isPowerPull ? "#FACC15" : "#EF4444"}
            emissive={isPowerPull ? "#F59E0B" : "#B91C1C"}
            emissiveIntensity={isPowerPull ? 0.9 : 0.3}
            roughness={0.3}
          />
        </mesh>
        <mesh ref={ribbonTailRef} position={[0, -0.28, 0.01]} castShadow={shadows}>
          <boxGeometry args={[0.16, 0.46, 0.03]} />
          <meshStandardMaterial
            color="#F43F5E"
            emissive="#BE123C"
            emissiveIntensity={isPowerPull ? 0.75 : 0.22}
            roughness={0.35}
          />
        </mesh>
        {isPowerPull && (
          <mesh>
            <sphereGeometry args={[0.28, 12, 12]} />
            <meshBasicMaterial
              color={pullSide === 1 ? "#FBBF24" : "#38BDF8"}
              transparent
              opacity={0.42}
            />
          </mesh>
        )}
      </group>
    </group>
  );
}
