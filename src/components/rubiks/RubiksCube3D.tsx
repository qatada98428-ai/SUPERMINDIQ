"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import dynamic from "next/dynamic";
import {
  RotateCcw,
  Play,
  Pause,
  SkipForward,
  SkipBack,
  Compass,
  Layers,
  Sparkles,
  Volume2,
  VolumeX,
  Shuffle,
  Wand2,
  ZoomIn,
  Maximize2,
  Box,
  Keyboard,
} from "lucide-react";
import {
  CubeState,
  FaceName,
  COLOR_HEX,
  MoveNotation,
  isCubeSolved,
  generateWcaScramble,
  invertMove,
  buildSolutionFromHistory,
} from "@/lib/rubiks/rubiks-engine";
import {
  playSpeedcubeClick,
  type Rubiks3DQuality,
} from "./scene3d/rubiks3d-math";
import type { CameraPresetMode } from "./scene3d/RubiksScene3D";

const RubiksScene3D = dynamic(() => import("./scene3d/RubiksScene3D"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-[310px] sm:h-[360px] md:h-[390px] rounded-2xl bg-[#141A33] border border-indigo-400/30 flex flex-col items-center justify-center text-amber-200 gap-2">
      <div className="w-8 h-8 rounded-full border-4 border-amber-400 border-t-transparent animate-spin" />
      <span className="text-xs font-black">جاري تجهيز مكعب روبيك ثلاثي الأبعاد...</span>
    </div>
  ),
});

interface RubiksCube3DProps {
  cube: CubeState;
  onMove?: (move: MoveNotation) => void;
  onReset?: () => void;
  activeAlgorithm?: string;
  externalHistory?: MoveNotation[];
  className?: string;
  showControls?: boolean;
}

const OUTER_FACE_MOVES: MoveNotation[] = [
  "U", "U'", "D", "D'", "R", "R'",
  "L", "L'", "F", "F'", "B", "B'",
];

const MIDDLE_SLICE_MOVES: MoveNotation[] = [
  "M", "M'", "E", "E'", "S", "S'",
];

export default function RubiksCube3D({
  cube,
  onMove,
  onReset,
  activeAlgorithm = "",
  externalHistory,
  className = "",
  showControls = true,
}: RubiksCube3DProps) {
  // View Mode: Real 3D WebGL (default), 2D Flat Net, or Classic CSS Backup
  const [viewMode, setViewMode] = useState<"3d" | "flat" | "classic">("3d");
  const [quality, setQuality] = useState<Rubiks3DQuality>("medium");
  const [cameraPreset, setCameraPreset] = useState<CameraPresetMode>("default");
  const [cameraResetTick, setCameraResetTick] = useState<number>(0);
  const [showAxes, setShowAxes] = useState<boolean>(false);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [speedMultiplier, setSpeedMultiplier] = useState<number>(1);
  const [showMiddleSlices, setShowMiddleSlices] = useState<boolean>(false);

  // Atomic Move Queue (prevents overlapping rotations & geometric corruption!)
  const [activeMove, setActiveMove] = useState<{ id: number; move: MoveNotation } | null>(null);
  const moveQueueRef = useRef<MoveNotation[]>([]);
  const activeMoveRef = useRef<{ id: number; move: MoveNotation } | null>(null);
  const moveIdCounterRef = useRef<number>(1);

  // Local Move Counter & Fallback History (if parent doesn't supply externalHistory)
  const [moveCount, setMoveCount] = useState<number>(0);
  const [localHistory, setLocalHistory] = useState<MoveNotation[]>([]);

  // Algorithm / Step-by-Step Solver Player
  const [playerTitle, setPlayerTitle] = useState<string>("مشغّل الخوارزمية التفاعلي");
  const [algoMoves, setAlgoMoves] = useState<MoveNotation[]>([]);
  const [algoStep, setAlgoStep] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  // Classic CSS Backup Orbit State
  const [rotX, setRotX] = useState<number>(-24);
  const [rotY, setRotY] = useState<number>(-36);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const dragStartRef = useRef({ x: 0, y: 0, rotX: -24, rotY: -36 });

  useEffect(() => {
    if (typeof window !== "undefined") {
      if (window.innerWidth < 640) setQuality("low");
      else if (window.innerWidth >= 1440) setQuality("high");
    }
  }, []);

  // Turn duration in ms scaled by user speed selector (0.5x, 1x, 1.5x, 2x)
  const turnDurationMs = Math.round(240 / speedMultiplier);

  // Start next queued move if idle
  const pumpMoveQueue = useCallback(() => {
    if (activeMoveRef.current) return;
    const next = moveQueueRef.current.shift();
    if (!next) return;

    if (viewMode !== "3d") {
      // Immediate commit in 2D Flat or Classic backup view
      if (soundEnabled) playSpeedcubeClick(next.endsWith("2"));
      onMove?.(next);
      setMoveCount((c) => c + 1);
      setLocalHistory((h) => [...h, next]);
      if (moveQueueRef.current.length > 0) {
        setTimeout(pumpMoveQueue, 60);
      }
      return;
    }

    const item = { id: moveIdCounterRef.current++, move: next };
    activeMoveRef.current = item;
    setActiveMove(item);
    if (soundEnabled) playSpeedcubeClick(next.endsWith("2"));
  }, [onMove, soundEnabled, viewMode]);

  // Public helper to enqueue one or more smooth 3D moves
  const enqueueMoves = useCallback(
    (moves: MoveNotation[]) => {
      if (moves.length === 0) return;
      moveQueueRef.current.push(...moves);
      pumpMoveQueue();
    },
    [pumpMoveQueue]
  );

  // Commit move atomically when 3D layer rotation hits exact 90/180 degrees
  const handleActiveMoveFinished = useCallback(
    (id: number, move: MoveNotation) => {
      if (activeMoveRef.current?.id !== id) return;
      activeMoveRef.current = null;
      setActiveMove(null);
      onMove?.(move);
      setMoveCount((c) => c + 1);
      setLocalHistory((h) => [...h, move]);
      // Start next queued move immediately on next frame
      requestAnimationFrame(() => {
        pumpMoveQueue();
      });
    },
    [onMove, pumpMoveQueue]
  );

  // Sync external activeAlgorithm prop
  useEffect(() => {
    if (!activeAlgorithm) return;
    const parsed = activeAlgorithm.trim().split(/\s+/).filter(Boolean) as MoveNotation[];
    setPlayerTitle("مشغّل الخوارزمية التفاعلي");
    setAlgoMoves(parsed);
    setAlgoStep(0);
    setIsPlaying(false);
  }, [activeAlgorithm]);

  // Step-by-step Auto Playback (waits for active 3D turn to finish before next step!)
  useEffect(() => {
    if (!isPlaying) return;
    if (algoStep >= algoMoves.length) {
      setIsPlaying(false);
      return;
    }
    if (activeMove !== null) return;

    const delay = Math.max(120, Math.round(320 / speedMultiplier));
    const timer = setTimeout(() => {
      const nextMove = algoMoves[algoStep];
      enqueueMoves([nextMove]);
      setAlgoStep((prev) => prev + 1);
    }, delay);

    return () => clearTimeout(timer);
  }, [isPlaying, algoStep, algoMoves, activeMove, speedMultiplier, enqueueMoves]);

  // Keyboard shortcuts for fast desktop/smartboard play (R, L, U, D, F, B, M, E, S + Shift for ')
  useEffect(() => {
    if (!showControls) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }
      if (e.ctrlKey || e.metaKey || e.altKey) return;

      const key = e.key.toUpperCase();
      if (["R", "L", "U", "D", "F", "B", "M", "E", "S"].includes(key)) {
        e.preventDefault();
        const move = (e.shiftKey ? `${key}'` : key) as MoveNotation;
        enqueueMoves([move]);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [showControls, enqueueMoves]);

  // Animated Scramble directly on the 3D Cube
  const handleAnimatedScramble = () => {
    setIsPlaying(false);
    moveQueueRef.current = [];
    const scrambleStr = generateWcaScramble(10);
    const moves = scrambleStr.split(/\s+/).filter(Boolean) as MoveNotation[];
    enqueueMoves(moves);
  };

  // Build Guaranteed Step-by-Step Solution from Move History
  const handlePrepareStepSolution = () => {
    const sourceHistory = externalHistory && externalHistory.length > 0 ? externalHistory : localHistory;
    if (sourceHistory.length === 0) return;
    const solution = buildSolutionFromHistory(sourceHistory);
    if (solution.length === 0) return;
    setIsPlaying(false);
    setPlayerTitle("الحل التفاعلي خطوة بخطوة");
    setAlgoMoves(solution);
    setAlgoStep(0);
  };

  // Step Backward (applies inverse of previous step!)
  const handleStepBackward = () => {
    if (algoStep <= 0 || activeMove !== null) return;
    const prevMove = algoMoves[algoStep - 1];
    enqueueMoves([invertMove(prevMove)]);
    setAlgoStep((s) => Math.max(0, s - 1));
  };

  // Step Forward
  const handleStepForward = () => {
    if (algoStep >= algoMoves.length || activeMove !== null) return;
    enqueueMoves([algoMoves[algoStep]]);
    setAlgoStep((s) => s + 1);
  };

  // Full Reset
  const handleResetAll = () => {
    setIsPlaying(false);
    moveQueueRef.current = [];
    activeMoveRef.current = null;
    setActiveMove(null);
    setAlgoStep(0);
    setMoveCount(0);
    setLocalHistory([]);
    onReset?.();
  };

  const solved = isCubeSolved(cube);
  const canBuildSolution =
    !solved && ((externalHistory && externalHistory.length > 0) || localHistory.length > 0);

  // Classic CSS Backup Face Helper
  const renderFaceGrid = (face: FaceName, sizePx = 156) => {
    const stickers = cube[face];
    const gap = Math.max(2, Math.floor(sizePx * 0.025));
    return (
      <div
        className="grid grid-cols-3 w-full h-full bg-[#111827] rounded-xl border-2 border-[#0F172A] shadow-inner"
        style={{ gap: `${gap}px`, padding: `${gap + 1}px` }}
      >
        {stickers.map((color, idx) => (
          <div
            key={idx}
            className="w-full h-full rounded-[5px] border border-black/15"
            style={{ backgroundColor: COLOR_HEX[color] }}
          />
        ))}
      </div>
    );
  };

  const cubeSize = 156;
  const half = cubeSize / 2;

  return (
    <div
      className={`clay-card !p-4 sm:!p-5 bg-gradient-to-br from-slate-50 to-indigo-50/50 dark:from-[#161332] dark:to-[#100E24] space-y-3.5 ${className}`}
    >
      {/* Top Bar: View Modes, Quality, Sound & Solved Status */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setViewMode("3d")}
            className={`px-2.5 py-1.5 rounded-xl text-[11px] font-black transition-all flex items-center gap-1 ${
              viewMode === "3d"
                ? "bg-brand-600 text-white shadow-sm"
                : "bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700"
            }`}
          >
            <Box className="w-3.5 h-3.5" />
            <span>3D حقيقي</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode("flat")}
            className={`px-2.5 py-1.5 rounded-xl text-[11px] font-black transition-all flex items-center gap-1 ${
              viewMode === "flat"
                ? "bg-brand-600 text-white shadow-sm"
                : "bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700"
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>2D مسطّح</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode("classic")}
            title="النسخة الاحتياطية الكلاسيكية"
            className={`px-2 py-1.5 rounded-xl text-[11px] font-bold transition-all ${
              viewMode === "classic"
                ? "bg-slate-800 text-white"
                : "bg-white dark:bg-slate-800 text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-slate-700"
            }`}
          >
            احتياطي
          </button>
        </div>

        <div className="flex items-center gap-1.5">
          <span className="px-2 py-1 rounded-lg bg-slate-200/80 dark:bg-slate-800 text-[11px] font-mono font-black text-slate-700 dark:text-slate-200">
            الحركات: {moveCount}
          </span>
          {solved && (
            <span className="px-2.5 py-1 rounded-full bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300 text-[11px] font-black flex items-center gap-1">
              <Sparkles className="w-3 h-3" />
              <span>محلول!</span>
            </span>
          )}
          <button
            type="button"
            onClick={() => setSoundEnabled((s) => !s)}
            aria-label={soundEnabled ? "كتم صوت الحركات" : "تفعيل صوت الحركات"}
            className="w-7 h-7 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300"
          >
            {soundEnabled ? <Volume2 className="w-3.5 h-3.5 text-emerald-500" /> : <VolumeX className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* 3D Camera & Quality Controls Bar */}
      {viewMode === "3d" && (
        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                setCameraPreset("closeup");
                setCameraResetTick((t) => t + 1);
              }}
              className={`px-2 py-1 rounded-lg font-bold inline-flex items-center gap-1 border transition-colors ${
                cameraPreset === "closeup"
                  ? "bg-indigo-600 text-white border-indigo-500"
                  : "bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700"
              }`}
            >
              <ZoomIn className="w-3 h-3" />
              <span>قريب</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setCameraPreset("full");
                setCameraResetTick((t) => t + 1);
              }}
              className={`px-2 py-1 rounded-lg font-bold inline-flex items-center gap-1 border transition-colors ${
                cameraPreset === "full"
                  ? "bg-indigo-600 text-white border-indigo-500"
                  : "bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700"
              }`}
            >
              <Maximize2 className="w-3 h-3" />
              <span>كامل</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setCameraPreset("default");
                setCameraResetTick((t) => t + 1);
              }}
              className="px-2 py-1 rounded-lg font-bold inline-flex items-center gap-1 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700"
            >
              <Compass className="w-3 h-3" />
              <span>إعادة الكاميرا</span>
            </button>
            <button
              type="button"
              onClick={() => setShowAxes((a) => !a)}
              className={`px-2 py-1 rounded-lg font-bold border transition-colors ${
                showAxes
                  ? "bg-amber-400 text-slate-950 border-amber-500"
                  : "bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700"
              }`}
            >
              المحاور U/R/F
            </button>
          </div>

          <select
            aria-label="جودة الرسوم ثلاثية الأبعاد"
            value={quality}
            onChange={(e) => setQuality(e.target.value as Rubiks3DQuality)}
            className="px-2 py-1 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-bold text-slate-700 dark:text-slate-200 outline-none"
          >
            <option value="low">جودة: منخفضة</option>
            <option value="medium">جودة: متوسطة</option>
            <option value="high">جودة: عالية</option>
          </select>
        </div>
      )}

      {/* MAIN VIEWPORT */}
      {viewMode === "3d" ? (
        <div className="relative">
          <RubiksScene3D
            cube={cube}
            activeMove={activeMove}
            onActiveMoveFinished={handleActiveMoveFinished}
            turnDurationMs={turnDurationMs}
            showAxes={showAxes}
            cameraPreset={cameraPreset}
            cameraResetTick={cameraResetTick}
            quality={quality}
            onWebGLContextLost={() => setViewMode("classic")}
          />
          <div className="pointer-events-none absolute bottom-2.5 inset-x-0 flex justify-center">
            <span className="px-3 py-1 rounded-full bg-slate-950/75 border border-white/15 text-[10px] font-bold text-slate-200">
              اسحب لتدوير المكعب • عجلة الماوس/إصبعان للتكبير
            </span>
          </div>
        </div>
      ) : viewMode === "flat" ? (
        <div className="p-4 rounded-2xl bg-white/80 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 flex justify-center overflow-x-auto">
          <div className="grid grid-cols-4 gap-2 w-max" dir="ltr">
            <div />
            <div className="w-16 h-16">{renderFaceGrid("U", 64)}</div>
            <div />
            <div />
            <div className="w-16 h-16">{renderFaceGrid("L", 64)}</div>
            <div className="w-16 h-16">{renderFaceGrid("F", 64)}</div>
            <div className="w-16 h-16">{renderFaceGrid("R", 64)}</div>
            <div className="w-16 h-16">{renderFaceGrid("B", 64)}</div>
            <div />
            <div className="w-16 h-16">{renderFaceGrid("D", 64)}</div>
            <div />
            <div />
          </div>
        </div>
      ) : (
        /* Classic CSS Backup Cube */
        <div
          onPointerDown={(e) => {
            setIsDragging(true);
            dragStartRef.current = { x: e.clientX, y: e.clientY, rotX, rotY };
          }}
          onPointerMove={(e) => {
            if (!isDragging) return;
            const dx = e.clientX - dragStartRef.current.x;
            const dy = e.clientY - dragStartRef.current.y;
            setRotY(dragStartRef.current.rotY + dx * 0.65);
            setRotX(Math.max(-85, Math.min(85, dragStartRef.current.rotX - dy * 0.65)));
          }}
          onPointerUp={() => setIsDragging(false)}
          onPointerLeave={() => setIsDragging(false)}
          className="relative h-[280px] rounded-2xl bg-gradient-to-b from-slate-900 via-indigo-950 to-slate-900 border border-indigo-400/20 flex items-center justify-center select-none touch-none cursor-grab active:cursor-grabbing overflow-hidden"
          style={{ perspective: "900px" }}
        >
          <div
            style={{
              width: `${cubeSize}px`,
              height: `${cubeSize}px`,
              transformStyle: "preserve-3d",
              transform: `rotateX(${rotX}deg) rotateY(${rotY}deg)`,
              transition: isDragging ? "none" : "transform 0.35s cubic-bezier(0.22, 1, 0.36, 1)",
            }}
          >
            <div style={{ position: "absolute", width: cubeSize, height: cubeSize, transform: `translateZ(${half}px)` }}>{renderFaceGrid("F", cubeSize)}</div>
            <div style={{ position: "absolute", width: cubeSize, height: cubeSize, transform: `rotateY(180deg) translateZ(${half}px)` }}>{renderFaceGrid("B", cubeSize)}</div>
            <div style={{ position: "absolute", width: cubeSize, height: cubeSize, transform: `rotateY(90deg) translateZ(${half}px)` }}>{renderFaceGrid("R", cubeSize)}</div>
            <div style={{ position: "absolute", width: cubeSize, height: cubeSize, transform: `rotateY(-90deg) translateZ(${half}px)` }}>{renderFaceGrid("L", cubeSize)}</div>
            <div style={{ position: "absolute", width: cubeSize, height: cubeSize, transform: `rotateX(90deg) translateZ(${half}px)` }}>{renderFaceGrid("U", cubeSize)}</div>
            <div style={{ position: "absolute", width: cubeSize, height: cubeSize, transform: `rotateX(-90deg) translateZ(${half}px)` }}>{renderFaceGrid("D", cubeSize)}</div>
          </div>
        </div>
      )}

      {/* Algorithm & Step-by-Step Solver Player */}
      {algoMoves.length > 0 && (
        <div className="p-3.5 rounded-2xl bg-white dark:bg-slate-900/90 border border-brand-200 dark:border-brand-800 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-black text-brand-700 dark:text-brand-300">
              {playerTitle} ({algoStep}/{algoMoves.length})
            </span>
            <div className="flex items-center gap-1">
              {[0.5, 1, 1.5, 2].map((sp) => (
                <button
                  key={sp}
                  type="button"
                  onClick={() => setSpeedMultiplier(sp)}
                  className={`px-1.5 py-0.5 rounded text-[10px] font-mono font-black ${
                    speedMultiplier === sp
                      ? "bg-brand-600 text-white"
                      : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
                  }`}
                >
                  {sp}×
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5" dir="ltr">
            {algoMoves.map((m, i) => (
              <span
                key={i}
                className={`px-2 py-1 rounded-lg font-mono text-xs font-black transition-all ${
                  i < algoStep
                    ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300"
                    : i === algoStep
                    ? "bg-brand-600 text-white scale-110 shadow-md"
                    : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                }`}
              >
                {m}
              </span>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <button
              type="button"
              onClick={() => {
                if (algoStep >= algoMoves.length) setAlgoStep(0);
                setIsPlaying((p) => !p);
              }}
              className="flex-1 py-2 px-3 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-black text-xs flex items-center justify-center gap-1.5 shadow-sm"
            >
              {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              <span>{isPlaying ? "إيقاف" : "تشغيل الحل"}</span>
            </button>
            <button
              type="button"
              onClick={handleStepBackward}
              disabled={algoStep <= 0 || activeMove !== null}
              className="py-2 px-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-bold text-xs flex items-center gap-1 disabled:opacity-40"
            >
              <SkipBack className="w-3.5 h-3.5" />
              <span>السابق</span>
            </button>
            <button
              type="button"
              onClick={handleStepForward}
              disabled={algoStep >= algoMoves.length || activeMove !== null}
              className="py-2 px-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-bold text-xs flex items-center gap-1 disabled:opacity-40"
            >
              <SkipForward className="w-3.5 h-3.5" />
              <span>التالي</span>
            </button>
          </div>
        </div>
      )}

      {/* Manual 9-Layer Controls + Animated Scramble + Step-by-Step Solver */}
      {showControls && (
        <div className="space-y-2.5 pt-1">
          {/* Quick Action Strip: Scramble, Step Solve, Reset */}
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={handleAnimatedScramble}
              className="py-2 px-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-xs flex items-center justify-center gap-1.5 shadow-sm transition-colors"
            >
              <Shuffle className="w-3.5 h-3.5" />
              <span>خلط 3D</span>
            </button>
            <button
              type="button"
              onClick={handlePrepareStepSolution}
              disabled={!canBuildSolution}
              className="py-2 px-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 text-white font-black text-xs flex items-center justify-center gap-1.5 shadow-sm transition-colors"
            >
              <Wand2 className="w-3.5 h-3.5" />
              <span>حل خطوة بخطوة</span>
            </button>
            <button
              type="button"
              onClick={handleResetAll}
              className="py-2 px-2.5 rounded-xl bg-slate-200 hover:bg-slate-300 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 font-black text-xs flex items-center justify-center gap-1.5 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>إعادة</span>
            </button>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-[11px] font-black text-slate-600 dark:text-slate-400 inline-flex items-center gap-1">
              <Keyboard className="w-3.5 h-3.5" />
              <span>تحريك الأوجه (أو المفاتيح R L U D F B + Shift للعكس):</span>
            </span>
            <button
              type="button"
              onClick={() => setShowMiddleSlices((v) => !v)}
              className="text-[11px] font-bold text-brand-600 dark:text-brand-400 hover:underline"
            >
              {showMiddleSlices ? "إخفاء الوسطى" : "+ الطبقات الوسطى (M E S)"}
            </button>
          </div>

          {/* 6 Outer Faces (12 Moves) */}
          <div className="grid grid-cols-6 gap-1.5" dir="ltr">
            {OUTER_FACE_MOVES.map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => enqueueMoves([m])}
                className="py-2 rounded-xl bg-white dark:bg-slate-800 hover:bg-brand-50 dark:hover:bg-brand-900/40 border border-slate-200 dark:border-slate-700 font-mono text-xs font-black text-slate-800 dark:text-slate-100 shadow-sm active:scale-95 transition-all"
              >
                {m}
              </button>
            ))}
          </div>

          {/* 3 Middle Slices (6 Moves — Complete 9-Layer Control!) */}
          {showMiddleSlices && (
            <div className="grid grid-cols-6 gap-1.5" dir="ltr">
              {MIDDLE_SLICE_MOVES.map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => enqueueMoves([m])}
                  className="py-1.5 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 border border-indigo-200 dark:border-indigo-800 font-mono text-xs font-black text-indigo-800 dark:text-indigo-200 shadow-sm active:scale-95 transition-all"
                >
                  {m}
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
