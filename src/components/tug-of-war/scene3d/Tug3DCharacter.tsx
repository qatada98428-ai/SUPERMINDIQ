"use client";

import React, { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import { clone as cloneSkeleton } from "three/examples/jsm/utils/SkeletonUtils.js";
import {
  HIDDEN_HANDHELD_MESHES,
  TUG_CLIP_MAP,
  type Tug3DAnimState,
  type Tug3DCharacterDef,
} from "./tug3d-characters";

interface Tug3DCharacterProps {
  character: Tug3DCharacterDef;
  animState: Tug3DAnimState;
  /** 1 = Right Team (faces left -X, pulls +X), 2 = Left Team (faces right +X, pulls -X) */
  side: 1 | 2;
  position: [number, number, number];
  teamColor: string;
  shadows: boolean;
  memberIndex: number;
}

export default function Tug3DCharacter({
  character,
  animState,
  side,
  position,
  teamColor,
  shadows,
  memberIndex,
}: Tug3DCharacterProps) {
  const gltf = useGLTF(character.modelUrl);
  const rootGroupRef = useRef<THREE.Group>(null);
  const leanPivotRef = useRef<THREE.Group>(null);
  const mixerRef = useRef<THREE.AnimationMixer | null>(null);
  const currentActionRef = useRef<THREE.AnimationAction | null>(null);

  // Tight phase offset so the whole team pulls in strong, synchronized unison
  const teamSyncOffset = useMemo(() => memberIndex * 0.14 + (side === 2 ? 0.08 : 0), [memberIndex, side]);

  // Clone skeleton independently and polish stylized cartoon PBR materials
  const clonedScene = useMemo(() => {
    const cloned = cloneSkeleton(gltf.scene) as THREE.Group;

    cloned.traverse((obj) => {
      if (HIDDEN_HANDHELD_MESHES.has(obj.name)) {
        obj.visible = false;
      }
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        mesh.castShadow = shadows;
        mesh.receiveShadow = shadows;
        if (mesh.material) {
          const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
          const upgraded = mats.map((m) => {
            const clonedMat = m.clone() as THREE.MeshStandardMaterial;
            if ("roughness" in clonedMat) {
              // Crisp stylized satin finish so faces, hats, clothes & boots pop under stadium lights
              clonedMat.roughness = 0.52;
              clonedMat.metalness = obj.name.toLowerCase().includes("helmet") ? 0.35 : 0.08;
              clonedMat.envMapIntensity = 1.15;
            }
            return clonedMat;
          });
          mesh.material = Array.isArray(mesh.material) ? upgraded : upgraded[0];
        }
      }
    });

    return cloned;
  }, [gltf.scene, shadows]);

  // Initialize AnimationMixer on cloned rig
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

  // Switch embedded skeletal AnimationClip smoothly whenever animState changes
  useEffect(() => {
    const mixer = mixerRef.current;
    if (!mixer || !gltf.animations || gltf.animations.length === 0) return;

    const spec = TUG_CLIP_MAP[animState] || TUG_CLIP_MAP.rope_holding;
    let clip: THREE.AnimationClip | undefined;
    for (const name of spec.preferredClips) {
      clip = gltf.animations.find((a) => a.name === name);
      if (clip) break;
    }
    if (!clip) clip = gltf.animations[0];
    if (!clip) return;

    const nextAction = mixer.clipAction(clip);
    nextAction.reset();
    nextAction.setLoop(spec.loop ? THREE.LoopRepeat : THREE.LoopOnce, Infinity);
    nextAction.clampWhenFinished = !spec.loop;
    nextAction.timeScale = spec.timeScale;
    nextAction.time = (teamSyncOffset * 0.35) % Math.max(0.2, clip.duration);

    const prev = currentActionRef.current;
    if (prev && prev !== nextAction) {
      nextAction.enabled = true;
      nextAction.crossFadeFrom(prev, 0.2, true);
      nextAction.play();
    } else {
      nextAction.fadeIn(0.16).play();
    }

    currentActionRef.current = nextAction;
  }, [animState, gltf.animations, teamSyncOffset]);

  // Per-frame skeletal animation + synchronized team tug-of-war lean & surge
  useFrame((state, delta) => {
    const clampedDelta = Math.min(delta, 0.05);
    const mixer = mixerRef.current;
    if (mixer) {
      mixer.update(clampedDelta);
    }

    if (leanPivotRef.current) {
      const t = state.clock.elapsedTime;
      // side=1 (+X, faces -X): leaning BACK (pulling right) is negative Z rotation
      // side=2 (-X, faces +X): leaning BACK (pulling left) is positive Z rotation
      const backSign = side === 1 ? -1 : 1;

      let targetLeanZ = 0;
      let targetSurgeX = 0;
      let targetBobY = 0;

      switch (animState) {
        case "rope_holding": {
          // Braced ready-to-pull posture: steady backward lean + gentle rhythmic tension
          const wave = Math.sin(t * 3.4 + teamSyncOffset);
          targetLeanZ = backSign * (0.16 + wave * 0.035);
          targetSurgeX = -backSign * (wave * 0.03);
          break;
        }
        case "pull_loop": {
          // Continuous coordinated team pull: deep lean-back + rhythmic heave
          const heave = Math.sin(t * 9.0 + teamSyncOffset);
          targetLeanZ = backSign * (0.28 + heave * 0.085);
          targetSurgeX = -backSign * (0.08 + heave * 0.07);
          targetBobY = Math.abs(heave) * 0.05;
          break;
        }
        case "power_pull": {
          // Explosive synchronized SUPER TEAM PULL
          const heave = Math.sin(t * 13.0 + teamSyncOffset * 0.5);
          targetLeanZ = backSign * (0.38 + heave * 0.1);
          targetSurgeX = -backSign * (0.14 + heave * 0.1);
          targetBobY = Math.abs(heave) * 0.075;
          break;
        }
        case "struggle": {
          // Resisting opponent pull: trembling legs & forward resistance
          const tremble = Math.sin(t * 20 + teamSyncOffset * 3);
          targetLeanZ = -backSign * 0.04 + tremble * 0.055;
          targetSurgeX = tremble * 0.035;
          break;
        }
        case "losing_balance": {
          // Cartoon stumble forward toward center line
          const wobble = Math.sin(t * 15 + teamSyncOffset * 2);
          targetLeanZ = -backSign * (0.22 + wobble * 0.07);
          targetSurgeX = backSign * 0.08;
          break;
        }
        case "victory": {
          // Joyful team celebration jump!
          const jump = Math.abs(Math.sin(t * 6.5 + teamSyncOffset * 2));
          targetLeanZ = Math.sin(t * 5 + teamSyncOffset) * 0.06;
          targetBobY = jump * 0.22;
          break;
        }
        case "defeat":
        case "idle":
        default:
          targetLeanZ = 0;
          break;
      }

      leanPivotRef.current.rotation.z = THREE.MathUtils.lerp(
        leanPivotRef.current.rotation.z,
        targetLeanZ,
        clampedDelta * 9
      );
      leanPivotRef.current.position.x = THREE.MathUtils.lerp(
        leanPivotRef.current.position.x,
        targetSurgeX,
        clampedDelta * 9
      );
      leanPivotRef.current.position.y = THREE.MathUtils.lerp(
        leanPivotRef.current.position.y,
        targetBobY,
        clampedDelta * 10
      );
    }
  });

  // Slightly angled 3/4 facing toward the camera so faces, eyes, outfits & hands on the rope show clearly!
  const facingYaw = side === 1 ? -Math.PI / 2 + 0.18 : Math.PI / 2 - 0.18;

  return (
    <group ref={rootGroupRef} position={position}>
      {/* Crisp Team Ground Ring */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
        <ringGeometry args={[0.52, 0.68, 32]} />
        <meshBasicMaterial color={teamColor} transparent opacity={0.82} side={THREE.DoubleSide} />
      </mesh>

      {/* Power Pull Energy Disc */}
      {animState === "power_pull" && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]}>
          <circleGeometry args={[0.98, 32]} />
          <meshBasicMaterial color={teamColor} transparent opacity={0.42} />
        </mesh>
      )}

      {/* Rigged 3D GLB Character with Synchronized Tug Pivot */}
      <group ref={leanPivotRef}>
        <group
          rotation={[0, facingYaw, 0]}
          scale={character.scale}
          position={[0, character.yOffset, 0]}
        >
          <primitive object={clonedScene} />
        </group>
      </group>
    </group>
  );
}
