"use client";

import React, { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import { clone as cloneSkeleton } from "three/examples/jsm/utils/SkeletonUtils.js";
import type { DuelCharacter } from "@/lib/duel-characters";
import {
  DUEL_HIDDEN_WEAPON_MESHES,
  getDuel3DConfig,
  getDuelClipSpec,
  type Duel3DAnimState,
} from "./duel3d-characters";

interface Duel3DCharacterProps {
  character: DuelCharacter;
  animState: Duel3DAnimState;
  /** 1 = Right Fighter (+X, faces Left -X), 2 = Left Fighter (-X, faces Right +X) */
  side: 1 | 2;
  position: [number, number, number];
  shadows: boolean;
}

export default function Duel3DCharacter({
  character,
  animState,
  side,
  position,
  shadows,
}: Duel3DCharacterProps) {
  const config = useMemo(() => getDuel3DConfig(character.id), [character.id]);
  const gltf = useGLTF(config.modelUrl);

  const rootRef = useRef<THREE.Group>(null);
  const motionRef = useRef<THREE.Group>(null);
  const auraRingRef = useRef<THREE.Mesh>(null);
  const thinkOrbRef = useRef<THREE.Mesh>(null);
  const mixerRef = useRef<THREE.AnimationMixer | null>(null);
  const currentActionRef = useRef<THREE.AnimationAction | null>(null);
  const entranceProgressRef = useRef<number>(animState === "entrance" ? 0 : 1);

  // Clone skeleton independently (supports mirror matches like Knight vs Knight cleanly!)
  const clonedScene = useMemo(() => {
    const cloned = cloneSkeleton(gltf.scene) as THREE.Group;

    cloned.traverse((obj) => {
      if (DUEL_HIDDEN_WEAPON_MESHES.has(obj.name)) {
        obj.visible = false;
      }
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        mesh.castShadow = shadows;
        mesh.receiveShadow = shadows;
        if (mesh.material) {
          const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
          const upgraded = mats.map((m) => {
            const c = m.clone() as THREE.MeshStandardMaterial;
            if ("roughness" in c) {
              c.roughness = 0.5;
              c.metalness = obj.name.toLowerCase().includes("helmet") ? 0.35 : 0.1;
              c.envMapIntensity = 1.2;
            }
            return c;
          });
          mesh.material = Array.isArray(mesh.material) ? upgraded : upgraded[0];
        }
      }
    });

    return cloned;
  }, [gltf.scene, shadows]);

  useEffect(() => {
    const mixer = new THREE.AnimationMixer(clonedScene);
    mixerRef.current = mixer;
    currentActionRef.current = null;
    return () => {
      mixer.stopAllAction();
      mixer.uncacheRoot(clonedScene);
      mixerRef.current = null;
    };
  }, [clonedScene]);

  // Trigger smooth skeletal clip transitions for all 11 animation states
  useEffect(() => {
    if (animState === "entrance") {
      entranceProgressRef.current = 0;
    }

    const mixer = mixerRef.current;
    if (!mixer || !gltf.animations || gltf.animations.length === 0) return;

    const spec = getDuelClipSpec(animState, config);
    let clip: THREE.AnimationClip | undefined;
    for (const name of spec.preferredClips) {
      clip = gltf.animations.find((a) => a.name === name);
      if (clip) break;
    }
    if (!clip) clip = gltf.animations[0];
    if (!clip) return;

    const nextAction = mixer.clipAction(clip);
    nextAction.reset();
    nextAction.setLoop(spec.loop ? THREE.LoopRepeat : THREE.LoopOnce, spec.loop ? Infinity : 1);
    nextAction.clampWhenFinished = !spec.loop;
    nextAction.timeScale = spec.timeScale;

    const prev = currentActionRef.current;
    if (prev && prev !== nextAction) {
      nextAction.enabled = true;
      nextAction.crossFadeFrom(prev, 0.18, true);
      nextAction.play();
    } else {
      nextAction.fadeIn(0.15).play();
    }

    currentActionRef.current = nextAction;
  }, [animState, config, gltf.animations]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    if (mixerRef.current) {
      mixerRef.current.update(dt);
    }

    // Dynamic entrance & combat motion offset (complementary to full 41-bone skeletal clip!)
    if (motionRef.current) {
      // side=1 (+X) lunges left (-X); side=2 (-X) lunges right (+X)
      const lungeDir = side === 1 ? -1 : 1;
      let targetX = 0;
      let targetY = 0;
      let targetRotZ = 0;

      if (animState === "entrance") {
        entranceProgressRef.current = Math.min(1, entranceProgressRef.current + dt * 1.6);
        const p = entranceProgressRef.current;
        const easeOut = 1 - Math.pow(1 - p, 3);
        targetX = -lungeDir * (1 - easeOut) * 2.8;
        targetY = Math.sin(p * Math.PI) * 0.65;
      } else if (animState === "normal_attack") {
        targetX = lungeDir * 0.55;
        targetY = 0.1;
        targetRotZ = lungeDir * -0.08;
      } else if (animState === "super_attack") {
        targetX = lungeDir * 0.78;
        targetY = 0.24 + Math.sin(t * 14) * 0.05;
        targetRotZ = lungeDir * -0.14;
      } else if (animState === "hit_reaction") {
        targetX = -lungeDir * 0.42;
        targetRotZ = lungeDir * 0.16;
      } else if (animState === "dodge") {
        targetX = -lungeDir * 0.65;
        targetY = 0.18;
      } else if (animState === "victory" || animState === "celebration") {
        targetY = Math.abs(Math.sin(t * 6.2)) * 0.28;
      }

      motionRef.current.position.x = THREE.MathUtils.lerp(motionRef.current.position.x, targetX, dt * 10);
      motionRef.current.position.y = THREE.MathUtils.lerp(motionRef.current.position.y, targetY, dt * 10);
      motionRef.current.rotation.z = THREE.MathUtils.lerp(motionRef.current.rotation.z, targetRotZ, dt * 10);
    }

    if (auraRingRef.current) {
      auraRingRef.current.rotation.z = t * (animState === "super_attack" ? 3.5 : 0.9);
      const pulse =
        animState === "super_attack"
          ? 1.15 + Math.sin(t * 10) * 0.12
          : animState === "normal_attack"
          ? 1.08
          : 1 + Math.sin(t * 2.5) * 0.04;
      auraRingRef.current.scale.setScalar(pulse);
    }

    if (thinkOrbRef.current && animState === "thinking") {
      thinkOrbRef.current.position.y = 2.65 + Math.sin(t * 4.2) * 0.12;
      thinkOrbRef.current.rotation.y = t * 2.4;
      thinkOrbRef.current.rotation.x = t * 1.4;
    }
  });

  // Slightly angled 3/4 toward camera so faces, expressions & outfits shine clearly
  const facingYaw = side === 1 ? -Math.PI / 2 + 0.24 : Math.PI / 2 - 0.24;
  const isSuper = animState === "super_attack";

  return (
    <group ref={rootRef} position={position}>
      {/* Character Identity Glowing Aura Pedestal Ring */}
      <mesh ref={auraRingRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]}>
        <ringGeometry args={[0.72, 0.96, 32]} />
        <meshBasicMaterial
          color={character.accentColor}
          transparent
          opacity={isSuper ? 0.95 : 0.72}
          side={THREE.DoubleSide}
        />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
        <circleGeometry args={[0.72, 32]} />
        <meshBasicMaterial
          color={character.primaryColor}
          transparent
          opacity={isSuper ? 0.45 : 0.24}
        />
      </mesh>

      {/* Super Combo Rising Energy Pillar */}
      {isSuper && (
        <mesh position={[0, 1.4, 0]}>
          <cylinderGeometry args={[0.92, 0.92, 2.8, 24, 1, true]} />
          <meshBasicMaterial
            color={character.accentColor}
            transparent
            opacity={0.28}
            side={THREE.DoubleSide}
          />
        </mesh>
      )}

      {/* Floating Concentration Crystal during Thinking State */}
      {animState === "thinking" && (
        <mesh ref={thinkOrbRef} position={[0, 2.65, 0]}>
          <octahedronGeometry args={[0.16, 0]} />
          <meshStandardMaterial
            color={character.accentColor}
            emissive={character.accentColor}
            emissiveIntensity={0.85}
            roughness={0.2}
          />
        </mesh>
      )}

      {/* Rigged 3D GLB Hero */}
      <group ref={motionRef}>
        <group rotation={[0, facingYaw, 0]} scale={config.scale}>
          <primitive object={clonedScene} />
        </group>
      </group>
    </group>
  );
}
