"use client";

import React, { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { motion, AnimatePresence } from "framer-motion";
import {
  Flame,
  Zap,
  Volume2,
  VolumeX,
  LogOut,
  Flag,
  Sparkles,
  Trophy,
  Box,
  Layers,
} from "lucide-react";
import { DUEL_CHARACTERS, type CharacterAnimState } from "@/lib/duel-characters";
import DuelCharacterSprite from "@/components/duel/DuelCharacterSprite";
import type { Tug3DAnimState, Tug3DQuality } from "./scene3d/tug3d-characters";

const TugOfWarScene3D = dynamic(() => import("./scene3d/TugOfWarScene3D"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-[270px] sm:h-[330px] md:h-[385px] rounded-3xl bg-slate-900 border-2 border-sky-300/40 flex flex-col items-center justify-center text-amber-200 gap-2">
      <div className="w-8 h-8 rounded-full border-4 border-amber-400 border-t-transparent animate-spin" />
      <span className="text-xs font-black">جاري تحميل المشهد ثلاثي الأبعاد...</span>
    </div>
  ),
});

export interface TugTeamHUD {
  name: string;
  score: number;
  streak: number;
  teamSize: number; // 1..5
  accentColor: string;
  animState: CharacterAnimState;
}

export interface TugPullFx {
  id: number;
  side: 1 | 2; // 1 = right team pulls right, 2 = left team pulls left
  isPowerPull: boolean;
  delta: number;
}

interface TugOfWarStageProps {
  modeBadge: string;
  roundBadge: string;
  speedLabel?: string;
  isTiebreaker?: boolean;
  /** -100 (Team 2 Left wins) .. 0 (Center) .. +100 (Team 1 Right wins) */
  ropePosition: number;
  team1: TugTeamHUD; // Right team in RTL
  team2: TugTeamHUD; // Left team in RTL
  pullFx: TugPullFx | null;
  winnerSide?: 1 | 2 | null;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onExit: () => void;
  centerContent: React.ReactNode;
  bottomDock?: React.ReactNode;
}

export default function TugOfWarStage({
  modeBadge,
  roundBadge,
  speedLabel,
  isTiebreaker,
  ropePosition,
  team1,
  team2,
  pullFx,
  winnerSide,
  soundEnabled,
  onToggleSound,
  onExit,
  centerContent,
  bottomDock,
}: TugOfWarStageProps) {
  const clampedRope = Math.max(-100, Math.min(100, ropePosition));
  const nearWinSide: 1 | 2 | null =
    clampedRope >= 65 ? 1 : clampedRope <= -65 ? 2 : null;
  const isPowerPull = Boolean(pullFx?.isPowerPull);

  // 3D Mode by default; 2.5D preserved as instant backup & WebGL fallback
  const [renderMode, setRenderMode] = useState<"3d" | "2.5d">("3d");
  const [quality, setQuality] = useState<Tug3DQuality>("medium");

  useEffect(() => {
    if (typeof window !== "undefined") {
      if (window.innerWidth < 640) {
        setQuality("low");
      } else if (window.innerWidth >= 1440) {
        setQuality("high");
      }
    }
  }, []);

  // Resolve 8 distinct Tug-of-War 3D skeletal animation states per team
  const resolveTeam3DAnim = (side: 1 | 2, baseState: CharacterAnimState): Tug3DAnimState => {
    if (winnerSide === side) return "victory";
    if (winnerSide && winnerSide !== side) return "defeat";
    if (pullFx?.side === side) {
      return pullFx.isPowerPull ? "power_pull" : "pull_loop";
    }
    if (pullFx && pullFx.side !== side) {
      const losingHard = side === 1 ? clampedRope <= -45 : clampedRope >= 45;
      return losingHard ? "losing_balance" : "struggle";
    }
    const opponentNearWin = nearWinSide !== null && nearWinSide !== side;
    if (opponentNearWin) return "losing_balance";
    if (baseState === "idle" && clampedRope === 0) return "idle";
    return "rope_holding";
  };

  const team1Anim3D = resolveTeam3DAnim(1, team1.animState);
  const team2Anim3D = resolveTeam3DAnim(2, team2.animState);

  // Pick distinct characters for each team member (1..5)
  const team1Chars = Array.from({ length: Math.max(1, Math.min(5, team1.teamSize)) }).map(
    (_, i) => DUEL_CHARACTERS[(i * 2) % DUEL_CHARACTERS.length]
  );
  const team2Chars = Array.from({ length: Math.max(1, Math.min(5, team2.teamSize)) }).map(
    (_, i) => DUEL_CHARACTERS[(i * 2 + 1) % DUEL_CHARACTERS.length]
  );

  // Horizontal pixel shift of the rope & teams (+ moves right toward Team 1, - moves left toward Team 2)
  const shiftPercent = (clampedRope / 100) * 18; // smooth +/- 18% visual translation

  return (
    <motion.div
      dir="rtl"
      animate={
        isPowerPull
          ? { scale: [1, 1.02, 0.995, 1], x: [0, -5, 5, -3, 0] }
          : { scale: 1, x: 0 }
      }
      transition={{ duration: 0.55 }}
      className="relative rounded-[2rem] overflow-hidden border-2 border-emerald-500/40 shadow-2xl bg-gradient-to-b from-[#0C1B33] via-[#132F4C] to-[#0E3A2B] text-white"
    >
      {/* Stadium Sky Floodlights */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none opacity-50"
        style={{
          backgroundImage:
            "radial-gradient(circle at 15% 15%, rgba(56,189,248,0.45), transparent 42%), radial-gradient(circle at 85% 15%, rgba(251,191,36,0.42), transparent 42%)",
        }}
      />

      {/* TOP SMARTBOARD HUD */}
      <div className="relative z-20 p-3.5 sm:p-5 bg-slate-950/65 backdrop-blur-sm border-b border-white/10 space-y-3">
        {/* Top Meta Controls */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] sm:text-xs">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="px-2.5 py-1 rounded-full bg-amber-400 text-slate-950 font-black">
              {modeBadge}
            </span>
            {isTiebreaker ? (
              <span className="px-2.5 py-1 rounded-full bg-rose-600 text-white font-black inline-flex items-center gap-1 animate-pulse">
                <Flame className="w-3.5 h-3.5" />
                <span>جولة فاصلة 🔥</span>
              </span>
            ) : (
              <span className="px-2.5 py-1 rounded-full bg-emerald-600 text-white font-black">
                {roundBadge}
              </span>
            )}
            {speedLabel && (
              <span className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/10 text-amber-300 font-bold">
                <Zap className="w-3 h-3" />
                <span>{speedLabel}</span>
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {/* 3D / 2.5D Backup Toggle */}
            <button
              type="button"
              onClick={() => setRenderMode((m) => (m === "3d" ? "2.5d" : "3d"))}
              title="التبديل بين المشهد ثلاثي الأبعاد والنسخة الاحتياطية 2.5D"
              className={`px-2 py-1 rounded-xl text-[10px] sm:text-[11px] font-black inline-flex items-center gap-1 transition-colors border ${
                renderMode === "3d"
                  ? "bg-indigo-500/30 border-indigo-400/60 text-indigo-100 hover:bg-indigo-500/45"
                  : "bg-white/10 border-white/20 text-slate-200 hover:bg-white/20"
              }`}
            >
              {renderMode === "3d" ? (
                <>
                  <Box className="w-3.5 h-3.5 text-amber-300" />
                  <span>3D</span>
                </>
              ) : (
                <>
                  <Layers className="w-3.5 h-3.5 text-emerald-300" />
                  <span>2.5D</span>
                </>
              )}
            </button>

            {/* 3D Graphics Quality Selector */}
            {renderMode === "3d" && (
              <select
                aria-label="جودة الرسوم ثلاثية الأبعاد"
                value={quality}
                onChange={(e) => setQuality(e.target.value as Tug3DQuality)}
                className="px-2 py-1 rounded-xl bg-slate-900/80 border border-white/20 text-[10px] sm:text-[11px] font-bold text-slate-100 outline-none cursor-pointer"
              >
                <option value="low">جودة: منخفضة</option>
                <option value="medium">جودة: متوسطة</option>
                <option value="high">جودة: عالية</option>
              </select>
            )}

            <button
              type="button"
              onClick={onToggleSound}
              aria-label={soundEnabled ? "كتم الصوت" : "تفعيل الصوت"}
              className="w-8 h-8 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
            >
              {soundEnabled ? (
                <Volume2 className="w-4 h-4 text-emerald-300" />
              ) : (
                <VolumeX className="w-4 h-4 text-slate-400" />
              )}
            </button>
            <button
              type="button"
              onClick={onExit}
              className="px-2.5 py-1.5 rounded-xl bg-white/10 hover:bg-rose-500/30 text-slate-200 hover:text-rose-200 font-bold inline-flex items-center gap-1 transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>خروج</span>
            </button>
          </div>
        </div>

        {/* Team Scores + Rope Position Gauge */}
        <div className="grid grid-cols-[1fr_minmax(120px,1.4fr)_1fr] items-center gap-2 sm:gap-4">
          {/* Right Team (Team 1) */}
          <div className="space-y-0.5 min-w-0">
            <div className="flex items-center gap-1.5">
              <span
                className="w-3 h-3 rounded-full shrink-0"
                style={{ backgroundColor: team1.accentColor }}
              />
              <span className="font-black text-xs sm:text-sm truncate">{team1.name}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-lg sm:text-2xl font-black font-mono text-amber-300 leading-none">
                {team1.score}
              </span>
              {team1.streak >= 2 && (
                <span className="px-1.5 py-0.5 rounded-md bg-orange-500/30 text-orange-200 text-[10px] font-black inline-flex items-center gap-0.5">
                  <Flame className="w-3 h-3" />×{team1.streak}
                </span>
              )}
            </div>
          </div>

          {/* Live Rope Position Meter */}
          <div className="space-y-1">
            <div className="flex items-center justify-between text-[10px] font-black text-slate-300">
              <span className="text-amber-300">فوز اليمين</span>
              <span className="font-mono text-white">
                {clampedRope === 0
                  ? "متعادل 0%"
                  : clampedRope > 0
                  ? `يمين +${clampedRope}%`
                  : `يسار +${Math.abs(clampedRope)}%`}
              </span>
              <span className="text-cyan-300">فوز اليسار</span>
            </div>
            <div className="relative h-3.5 rounded-full bg-slate-800 border border-white/20 overflow-hidden">
              {/* Win zone highlights */}
              <div className="absolute right-0 inset-y-0 w-[16%] bg-amber-400/35" />
              <div className="absolute left-0 inset-y-0 w-[16%] bg-cyan-400/35" />
              {/* Center chalk tick */}
              <div className="absolute left-1/2 inset-y-0 w-0.5 bg-white/70 -translate-x-1/2" />
              {/* Moving marker dot (RTL: +100% is right edge = left: 95%, -100% is left edge = left: 5%) */}
              <motion.div
                animate={{ left: `${50 + clampedRope * 0.45}%` }}
                transition={{ type: "spring", stiffness: 170, damping: 18 }}
                className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-4 h-4 rounded-full bg-rose-500 border-2 border-white shadow-lg"
              />
            </div>
          </div>

          {/* Left Team (Team 2) */}
          <div className="space-y-0.5 min-w-0 text-left">
            <div className="flex items-center justify-end gap-1.5">
              <span className="font-black text-xs sm:text-sm truncate">{team2.name}</span>
              <span
                className="w-3 h-3 rounded-full shrink-0"
                style={{ backgroundColor: team2.accentColor }}
              />
            </div>
            <div className="flex items-center justify-end gap-2">
              {team2.streak >= 2 && (
                <span className="px-1.5 py-0.5 rounded-md bg-cyan-500/30 text-cyan-200 text-[10px] font-black inline-flex items-center gap-0.5">
                  <Flame className="w-3 h-3" />×{team2.streak}
                </span>
              )}
              <span className="text-lg sm:text-2xl font-black font-mono text-cyan-300 leading-none">
                {team2.score}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* CENTER FLASH ANZAN FOCAL CARD (Clear & Unobstructed!) */}
      <div className="relative z-20 px-3 sm:px-6 pt-3">
        <div className="max-w-2xl mx-auto min-h-[115px] sm:min-h-[135px] rounded-3xl bg-white/95 dark:bg-slate-900/95 text-slate-900 dark:text-white border-2 border-white/40 shadow-2xl px-4 py-3 flex flex-col items-center justify-center">
          {centerContent}
        </div>
      </div>

      {/* 3D INTERACTIVE TUG-OF-WAR ARENA (with 2.5D Backup Preserved) */}
      <div className="relative z-10 mt-3 mx-3 sm:mx-5 mb-3">
        {renderMode === "3d" ? (
          <TugOfWarScene3D
            ropePosition={clampedRope}
            team1Size={team1.teamSize}
            team2Size={team2.teamSize}
            team1Color={team1.accentColor}
            team2Color={team2.accentColor}
            team1AnimState={team1Anim3D}
            team2AnimState={team2Anim3D}
            isPulling={Boolean(pullFx)}
            isPowerPull={isPowerPull}
            pullSide={pullFx?.side ?? null}
            nearWinSide={nearWinSide}
            winnerSide={winnerSide ?? null}
            quality={quality}
            onWebGLContextLost={() => setRenderMode("2.5d")}
          />
        ) : (
          <div className="relative rounded-3xl overflow-hidden border border-emerald-400/30 bg-gradient-to-b from-[#164E38] via-[#1B6644] to-[#134A31] min-h-[155px] sm:min-h-[180px] flex items-center justify-center">
        {/* Perspective Turf Stripes */}
        <div
          aria-hidden="true"
          className="absolute inset-0 opacity-20 pointer-events-none"
          style={{
            backgroundImage:
              "repeating-linear-gradient(90deg, rgba(255,255,255,0.22) 0px, rgba(255,255,255,0.22) 28px, transparent 28px, transparent 56px)",
          }}
        />

        {/* Right Win Zone & Team 1 Flag */}
        <div
          className={`absolute right-0 inset-y-0 w-12 sm:w-16 border-l-2 border-dashed border-amber-300/80 flex flex-col items-center justify-between py-2 ${
            nearWinSide === 1 ? "bg-amber-400/30 animate-pulse" : "bg-amber-400/12"
          }`}
        >
          <motion.div
            animate={winnerSide === 2 ? { rotate: -85, y: 18, opacity: 0.55 } : { rotate: 0, y: 0, opacity: 1 }}
            transition={{ duration: 0.6 }}
            className="flex flex-col items-center"
          >
            <Flag className="w-5 h-5 text-amber-300 fill-amber-400" />
            <span className="text-[9px] font-black text-amber-200 mt-0.5">فوز</span>
          </motion.div>
        </div>

        {/* Left Win Zone & Team 2 Flag */}
        <div
          className={`absolute left-0 inset-y-0 w-12 sm:w-16 border-r-2 border-dashed border-cyan-300/80 flex flex-col items-center justify-between py-2 ${
            nearWinSide === 2 ? "bg-cyan-400/30 animate-pulse" : "bg-cyan-400/12"
          }`}
        >
          <motion.div
            animate={winnerSide === 1 ? { rotate: 85, y: 18, opacity: 0.55 } : { rotate: 0, y: 0, opacity: 1 }}
            transition={{ duration: 0.6 }}
            className="flex flex-col items-center"
          >
            <Flag className="w-5 h-5 text-cyan-300 fill-cyan-400" />
            <span className="text-[9px] font-black text-cyan-200 mt-0.5">فوز</span>
          </motion.div>
        </div>

        {/* Center Chalk Line */}
        <div className="absolute left-1/2 inset-y-0 w-1 -translate-x-1/2 bg-white/55 pointer-events-none" />

        {/* MOVING ROPE + BOTH TEAMS ASSEMBLY */}
        <motion.div
          animate={{ x: `${shiftPercent}%` }}
          transition={{ type: "spring", stiffness: 140, damping: 16 }}
          className="relative w-[92%] flex items-center justify-between py-3"
        >
          {/* Continuous Braided Rope Behind/Through Hands */}
          <div
            aria-hidden="true"
            className="absolute inset-x-4 top-[62%] h-3 -translate-y-1/2 rounded-full shadow-md border border-amber-900/50"
            style={{
              backgroundImage:
                "repeating-linear-gradient(135deg, #D97706 0px, #F59E0B 6px, #B45309 6px, #92400E 12px)",
            }}
          />

          {/* Center Rope Ribbon Marker */}
          <div className="absolute left-1/2 top-[62%] -translate-x-1/2 -translate-y-1/2 z-20 flex flex-col items-center pointer-events-none">
            <div className="w-4 h-7 rounded-b-full bg-rose-500 border-2 border-white shadow-lg" />
          </div>

          {/* Team 1 Characters (Right Side, Pulling Right -> lean right!) */}
          <motion.div
            animate={
              pullFx?.side === 1
                ? { x: [0, 14, 6, 0], rotate: [0, 8, 0] }
                : nearWinSide === 1
                ? { y: [0, -4, 0] }
                : { x: 0 }
            }
            transition={{ duration: 0.5 }}
            className="relative z-10 flex items-end -space-x-4 space-x-reverse"
          >
            {team1Chars.map((ch, i) => (
              <div key={`t1-${i}`} className="transform scale-90 sm:scale-100">
                <DuelCharacterSprite
                  character={ch}
                  state={
                    winnerSide === 1
                      ? "victory"
                      : winnerSide === 2
                      ? "defeat"
                      : pullFx?.side === 1
                      ? pullFx.isPowerPull
                        ? "super_attack"
                        : "normal_attack"
                      : pullFx?.side === 2
                      ? "hit_reaction"
                      : team1.animState
                  }
                  side="right"
                  size="sm"
                />
              </div>
            ))}
          </motion.div>

          {/* Team 2 Characters (Left Side, Pulling Left -> lean left!) */}
          <motion.div
            animate={
              pullFx?.side === 2
                ? { x: [0, -14, -6, 0], rotate: [0, -8, 0] }
                : nearWinSide === 2
                ? { y: [0, -4, 0] }
                : { x: 0 }
            }
            transition={{ duration: 0.5 }}
            className="relative z-10 flex items-end -space-x-4 space-x-reverse"
          >
            {team2Chars.map((ch, i) => (
              <div key={`t2-${i}`} className="transform scale-90 sm:scale-100">
                <DuelCharacterSprite
                  character={ch}
                  state={
                    winnerSide === 2
                      ? "victory"
                      : winnerSide === 1
                      ? "defeat"
                      : pullFx?.side === 2
                      ? pullFx.isPowerPull
                        ? "super_attack"
                        : "normal_attack"
                      : pullFx?.side === 1
                      ? "hit_reaction"
                      : team2.animState
                  }
                  side="left"
                  size="sm"
                />
              </div>
            ))}
          </motion.div>
        </motion.div>
          </div>
        )}

        {/* POWER PULL / Normal Pull Banner */}
        <AnimatePresence>
          {pullFx && (
            <motion.div
              key={pullFx.id}
              initial={{ scale: 0.5, opacity: 0, y: 12 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 1.15, opacity: 0 }}
              transition={{ duration: 0.35 }}
              className="absolute top-2 inset-x-0 flex justify-center pointer-events-none z-30"
            >
              <div
                className={`px-4 py-1.5 rounded-2xl shadow-2xl border-2 border-white font-black text-xs sm:text-sm flex items-center gap-1.5 ${
                  pullFx.isPowerPull
                    ? "bg-gradient-to-r from-amber-400 via-orange-500 to-rose-600 text-white"
                    : pullFx.side === 1
                    ? "bg-amber-500 text-slate-950"
                    : "bg-cyan-500 text-slate-950"
                }`}
              >
                {pullFx.isPowerPull ? (
                  <>
                    <Sparkles className="w-4 h-4 animate-spin" />
                    <span>⚡ POWER PULL! سحب جماعي خارق ⚡</span>
                  </>
                ) : (
                  <span>
                    💪 سحب قوي لصالح {pullFx.side === 1 ? team1.name : team2.name}!
                  </span>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* CHAMPIONS Celebration Overlay on Victory */}
        <AnimatePresence>
          {winnerSide && (
            <motion.div
              initial={{ opacity: 0, scale: 0.7 }}
              animate={{ opacity: 1, scale: 1 }}
              className="absolute inset-0 z-30 bg-slate-950/60 backdrop-blur-xs flex flex-col items-center justify-center gap-1.5 pointer-events-none"
            >
              <div className="text-2xl animate-bounce">🎆 🎉 🏆 🎊 🎇</div>
              <div className="px-5 py-1.5 rounded-2xl bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950 font-black text-lg sm:text-2xl flex items-center gap-2 shadow-xl">
                <Trophy className="w-6 h-6" />
                <span>CHAMPIONS — {winnerSide === 1 ? team1.name : team2.name}!</span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Optional Docked Answer Panels Inside Stage (Zero Scroll!) */}
      {bottomDock && (
        <div className="relative z-20 px-3 sm:px-5 pb-4 pt-1">{bottomDock}</div>
      )}
    </motion.div>
  );
}
