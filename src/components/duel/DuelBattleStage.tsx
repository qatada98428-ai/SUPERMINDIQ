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
  Sparkles,
  Heart,
  Box,
  Layers,
  Trophy,
} from "lucide-react";
import type { CharacterAnimState, DuelCharacter } from "@/lib/duel-characters";
import DuelCharacterSprite from "./DuelCharacterSprite";
import type { Duel3DQuality } from "./scene3d/duel3d-characters";

const DuelScene3D = dynamic(() => import("./scene3d/DuelScene3D"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-[270px] sm:h-[330px] md:h-[385px] rounded-3xl bg-[#1E1B4B] border-2 border-indigo-400/40 flex flex-col items-center justify-center text-amber-200 gap-2">
      <div className="w-9 h-9 rounded-full border-4 border-amber-400 border-t-transparent animate-spin" />
      <span className="text-xs font-black">جاري تحميل ساحة المبارزة ثلاثية الأبعاد...</span>
    </div>
  ),
});

export interface BattleFighterHUD {
  name: string;
  level: string;
  avatarUrl?: string | null;
  character: DuelCharacter;
  hp: number; // 0..100
  score: number;
  roundsWon: number;
  combo: number;
  animState: CharacterAnimState;
}

export interface BattleAttackEffect {
  id: number;
  from: 1 | 2; // 1 = right fighter attacks left, 2 = left fighter attacks right
  type: "normal" | "super";
  superLabel?: string;
}

interface DuelBattleStageProps {
  modeBadge: string;
  roundBadge: string;
  speedLabel?: string;
  isTiebreaker?: boolean;
  showRoundsCount?: boolean;
  showVsIntro?: boolean;
  fighter1: BattleFighterHUD; // Right side in RTL
  fighter2: BattleFighterHUD; // Left side in RTL
  attackEffect: BattleAttackEffect | null;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onExit: () => void;
  centerContent: React.ReactNode;
  bottomDock?: React.ReactNode;
}

export default function DuelBattleStage({
  modeBadge,
  roundBadge,
  speedLabel,
  isTiebreaker,
  showRoundsCount,
  showVsIntro,
  fighter1,
  fighter2,
  attackEffect,
  soundEnabled,
  onToggleSound,
  onExit,
  centerContent,
  bottomDock,
}: DuelBattleStageProps) {
  const isSuperActive = attackEffect?.type === "super";
  const attackerChar = attackEffect?.from === 1 ? fighter1.character : fighter2.character;
  const winnerFighter =
    fighter1.animState === "victory"
      ? fighter1
      : fighter2.animState === "victory"
      ? fighter2
      : null;

  // 3D Mode by default; 2.5D preserved intact as instant backup & WebGL fallback
  const [renderMode, setRenderMode] = useState<"3d" | "2.5d">("3d");
  const [quality, setQuality] = useState<Duel3DQuality>("medium");

  useEffect(() => {
    if (typeof window !== "undefined") {
      if (window.innerWidth < 640) {
        setQuality("low");
      } else if (window.innerWidth >= 1440) {
        setQuality("high");
      }
    }
  }, []);

  const hpBarColor = (hp: number) =>
    hp > 55
      ? "from-emerald-400 to-emerald-600"
      : hp > 28
      ? "from-amber-400 to-orange-500"
      : "from-rose-500 to-red-600";

  return (
    <motion.div
      dir="rtl"
      animate={
        isSuperActive
          ? { scale: [1, 1.025, 0.995, 1], x: [0, -5, 5, -3, 0] }
          : { scale: 1, x: 0 }
      }
      transition={{ duration: 0.55 }}
      className="relative rounded-[2rem] overflow-hidden border-2 border-indigo-500/40 shadow-2xl bg-gradient-to-b from-[#0E0B2B] via-[#1B1348] to-[#120D31] text-white"
    >
      {/* 2.5D Futuristic Background Glow & Animated Grid Floor */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none opacity-45"
        style={{
          backgroundImage:
            "radial-gradient(circle at 20% 25%, rgba(99,68,245,0.45), transparent 45%), radial-gradient(circle at 80% 25%, rgba(6,182,212,0.38), transparent 45%)",
        }}
      />
      <div
        aria-hidden="true"
        className="absolute bottom-0 inset-x-0 h-28 pointer-events-none opacity-25"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(255,255,255,0.18) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.18) 1px, transparent 1px)",
          backgroundSize: "34px 22px",
          transform: "perspective(360px) rotateX(55deg)",
          transformOrigin: "bottom center",
        }}
      />

      {/* TOP GAME HUD BAR */}
      <div className="relative z-20 p-3.5 sm:p-5 bg-slate-950/60 backdrop-blur-sm border-b border-white/10 space-y-3">
        {/* Top Meta Strip */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] sm:text-xs">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="px-2.5 py-1 rounded-full bg-amber-400 text-slate-950 font-black">
              {modeBadge}
            </span>
            {isTiebreaker ? (
              <span className="px-2.5 py-1 rounded-full bg-rose-600 text-white font-black inline-flex items-center gap-1 animate-pulse">
                <Flame className="w-3.5 h-3.5" />
                <span>جولة فاصلة حاسمة 🔥</span>
              </span>
            ) : (
              <span className="px-2.5 py-1 rounded-full bg-brand-600 text-white font-black">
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
                onChange={(e) => setQuality(e.target.value as Duel3DQuality)}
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

        {/* Dual Fighter HP & Score HUD */}
        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 sm:gap-4">
          {/* Fighter 1 (Right in RTL) */}
          <div className="space-y-1.5 min-w-0">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <div
                  className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl border-2 overflow-hidden flex items-center justify-center font-black text-sm shrink-0"
                  style={{
                    borderColor: fighter1.character.accentColor,
                    backgroundColor: fighter1.character.primaryColor,
                  }}
                >
                  {fighter1.avatarUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={fighter1.avatarUrl}
                      alt={fighter1.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span>{fighter1.name.charAt(0)}</span>
                  )}
                </div>
                <div className="min-w-0">
                  <div className="font-black text-xs sm:text-sm truncate">{fighter1.name}</div>
                  <div className="text-[10px] text-indigo-300 truncate">{fighter1.level}</div>
                </div>
              </div>
              <div className="text-left shrink-0">
                <div className="text-base sm:text-xl font-black font-mono text-amber-300 leading-none">
                  {fighter1.score}
                </div>
                {fighter1.combo >= 2 && (
                  <div className="text-[10px] font-black text-orange-300 flex items-center justify-end gap-0.5">
                    <Flame className="w-3 h-3" />
                    <span>COMBO ×{fighter1.combo}</span>
                  </div>
                )}
              </div>
            </div>
            {/* HP Bar */}
            <div className="h-3 rounded-full bg-slate-800/90 border border-white/15 overflow-hidden relative">
              <motion.div
                animate={{ width: `${Math.max(0, Math.min(100, fighter1.hp))}%` }}
                transition={{ duration: 0.45, ease: "easeOut" }}
                className={`h-full bg-gradient-to-r ${hpBarColor(fighter1.hp)}`}
              />
              <span className="absolute inset-0 flex items-center justify-center text-[9px] font-mono font-black text-white drop-shadow">
                <Heart className="w-2.5 h-2.5 ml-0.5 inline fill-white" />
                {Math.round(fighter1.hp)}%
              </span>
            </div>
          </div>

          {/* Center VS Emblem */}
          <div className="flex flex-col items-center justify-center">
            <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-gradient-to-br from-amber-400 via-orange-500 to-rose-600 font-black text-sm sm:text-base flex items-center justify-center shadow-lg border-2 border-white/40">
              VS
            </div>
            {showRoundsCount && (
              <div className="text-[10px] font-mono font-black text-indigo-200 mt-0.5">
                {fighter1.roundsWon} - {fighter2.roundsWon}
              </div>
            )}
          </div>

          {/* Fighter 2 (Left in RTL) */}
          <div className="space-y-1.5 min-w-0">
            <div className="flex items-center justify-between gap-2 flex-row-reverse">
              <div className="flex items-center gap-2 min-w-0 flex-row-reverse text-left">
                <div
                  className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl border-2 overflow-hidden flex items-center justify-center font-black text-sm shrink-0"
                  style={{
                    borderColor: fighter2.character.accentColor,
                    backgroundColor: fighter2.character.primaryColor,
                  }}
                >
                  {fighter2.avatarUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={fighter2.avatarUrl}
                      alt={fighter2.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span>{fighter2.name.charAt(0)}</span>
                  )}
                </div>
                <div className="min-w-0">
                  <div className="font-black text-xs sm:text-sm truncate">{fighter2.name}</div>
                  <div className="text-[10px] text-indigo-300 truncate">{fighter2.level}</div>
                </div>
              </div>
              <div className="text-right shrink-0">
                <div className="text-base sm:text-xl font-black font-mono text-cyan-300 leading-none">
                  {fighter2.score}
                </div>
                {fighter2.combo >= 2 && (
                  <div className="text-[10px] font-black text-cyan-200 flex items-center gap-0.5">
                    <Flame className="w-3 h-3" />
                    <span>COMBO ×{fighter2.combo}</span>
                  </div>
                )}
              </div>
            </div>
            {/* HP Bar */}
            <div className="h-3 rounded-full bg-slate-800/90 border border-white/15 overflow-hidden relative">
              <motion.div
                animate={{ width: `${Math.max(0, Math.min(100, fighter2.hp))}%` }}
                transition={{ duration: 0.45, ease: "easeOut" }}
                className={`h-full bg-gradient-to-r ${hpBarColor(fighter2.hp)} mr-auto`}
              />
              <span className="absolute inset-0 flex items-center justify-center text-[9px] font-mono font-black text-white drop-shadow">
                <Heart className="w-2.5 h-2.5 ml-0.5 inline fill-white" />
                {Math.round(fighter2.hp)}%
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* MAIN ARENA STAGE: 3D Championship Colosseum (Default) or 2.5D Backup */}
      {renderMode === "3d" ? (
        <div className="relative z-10 px-3 sm:px-5 pt-3 pb-2 space-y-3">
          {/* Unobstructed Flash Anzan Center Focal Stage */}
          <div className="max-w-2xl mx-auto min-h-[115px] sm:min-h-[135px] rounded-3xl bg-white/95 dark:bg-slate-900/95 text-slate-900 dark:text-white border-2 border-white/40 shadow-2xl px-4 py-3 flex flex-col items-center justify-center">
            {centerContent}
          </div>

          {/* 3D Interactive Battle Colosseum Viewport */}
          <div className="relative">
            <DuelScene3D
              fighter1={fighter1}
              fighter2={fighter2}
              attackEffect={attackEffect}
              showVsIntro={showVsIntro}
              quality={quality}
              onWebGLContextLost={() => setRenderMode("2.5d")}
            />

            {/* Character Identity Badges */}
            <div className="pointer-events-none absolute bottom-2.5 right-3 z-20 px-2.5 py-1 rounded-full bg-slate-950/75 border border-amber-400/50 text-[11px] font-black text-amber-200 shadow-lg">
              {fighter1.character.nameAr} • {fighter1.name}
            </div>
            <div className="pointer-events-none absolute bottom-2.5 left-3 z-20 px-2.5 py-1 rounded-full bg-slate-950/75 border border-cyan-400/50 text-[11px] font-black text-cyan-200 shadow-lg">
              {fighter2.character.nameAr} • {fighter2.name}
            </div>

            {/* SUPER COMBO Cinematic Banner */}
            <AnimatePresence>
              {isSuperActive && attackEffect && (
                <motion.div
                  key={`super-banner-3d-${attackEffect.id}`}
                  initial={{ scale: 0.4, opacity: 0, y: 18 }}
                  animate={{ scale: 1, opacity: 1, y: 0 }}
                  exit={{ scale: 1.2, opacity: 0 }}
                  transition={{ duration: 0.35 }}
                  className="absolute inset-x-0 top-3 flex justify-center pointer-events-none z-30"
                >
                  <div className="px-5 py-2 rounded-2xl bg-gradient-to-r from-amber-400 via-rose-500 to-purple-600 text-white shadow-2xl border-2 border-white flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-amber-200 animate-spin" />
                    <div className="text-center">
                      <div className="text-sm sm:text-base font-black tracking-wider">
                        ⚡ SUPER COMBO! ⚡
                      </div>
                      {attackEffect.superLabel && (
                        <div className="text-[11px] font-bold text-amber-100">
                          {attackEffect.superLabel}
                        </div>
                      )}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Entrance VS Intro Overlay */}
            <AnimatePresence>
              {showVsIntro && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.7 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 1.25 }}
                  transition={{ duration: 0.4 }}
                  className="absolute inset-0 z-30 rounded-3xl bg-slate-950/55 backdrop-blur-[2px] flex flex-col items-center justify-center gap-2 pointer-events-none"
                >
                  <div className="text-5xl sm:text-7xl font-black bg-gradient-to-b from-amber-300 via-orange-400 to-rose-500 bg-clip-text text-transparent drop-shadow-2xl">
                    VS
                  </div>
                  <div className="px-4 py-1 rounded-full bg-slate-950/80 border border-white/20 text-xs sm:text-sm font-black text-indigo-100">
                    {fighter1.name} ({fighter1.level}) ضد {fighter2.name} ({fighter2.level})
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Victory Banner Overlay */}
            <AnimatePresence>
              {winnerFighter && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.7 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="absolute inset-x-0 top-3 z-30 flex justify-center pointer-events-none"
                >
                  <div className="px-5 py-1.5 rounded-2xl bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950 font-black text-base sm:text-xl flex items-center gap-2 shadow-2xl border-2 border-white">
                    <Trophy className="w-5 h-5" />
                    <span>VICTORY — {winnerFighter.name}!</span>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      ) : (
      <div className="relative z-10 px-2 sm:px-6 py-4 sm:py-6 min-h-[250px] sm:min-h-[300px] grid grid-cols-[auto_1fr_auto] items-center gap-2 sm:gap-4">
        {/* Right Character (Fighter 1) */}
        <div className="flex flex-col items-center gap-1">
          <DuelCharacterSprite
            character={fighter1.character}
            state={fighter1.animState}
            side="right"
            size="md"
          />
          <span className="px-2 py-0.5 rounded-full bg-black/40 border border-white/10 text-[10px] font-black text-amber-200 max-w-[96px] truncate">
            {fighter1.character.nameAr}
          </span>
        </div>

        {/* Center Unobstructed Math Focal Stage */}
        <div className="relative z-20 flex flex-col items-center justify-center min-h-[190px] sm:min-h-[220px] rounded-3xl bg-white/95 dark:bg-slate-900/95 text-slate-900 dark:text-white border-2 border-white/40 shadow-2xl px-3 sm:px-6 py-4">
          {centerContent}
        </div>

        {/* Left Character (Fighter 2) */}
        <div className="flex flex-col items-center gap-1">
          <DuelCharacterSprite
            character={fighter2.character}
            state={fighter2.animState}
            side="left"
            size="md"
          />
          <span className="px-2 py-0.5 rounded-full bg-black/40 border border-white/10 text-[10px] font-black text-cyan-200 max-w-[96px] truncate">
            {fighter2.character.nameAr}
          </span>
        </div>

        {/* Cartoon Energy Attack Projectile */}
        <AnimatePresence>
          {attackEffect && (
            <motion.div
              key={attackEffect.id}
              initial={{
                x: attackEffect.from === 1 ? "32%" : "-32%",
                scale: attackEffect.type === "super" ? 1.4 : 0.9,
                opacity: 1,
              }}
              animate={{
                x: attackEffect.from === 1 ? "-34%" : "34%",
                scale: attackEffect.type === "super" ? [1.4, 2.2, 1.8] : [0.9, 1.3, 1],
                opacity: [1, 1, 0],
              }}
              exit={{ opacity: 0 }}
              transition={{ duration: attackEffect.type === "super" ? 0.8 : 0.5, ease: "easeOut" }}
              className="absolute inset-0 flex items-center justify-center pointer-events-none z-30"
            >
              <div
                className={`rounded-full flex items-center justify-center shadow-2xl ${
                  attackEffect.type === "super" ? "w-20 h-20 text-4xl" : "w-12 h-12 text-2xl"
                }`}
                style={{
                  background: `radial-gradient(circle, #FFFFFF 0%, ${attackerChar.accentColor} 45%, ${attackerChar.primaryColor} 100%)`,
                  boxShadow: `0 0 ${attackEffect.type === "super" ? "45px" : "22px"} ${attackerChar.accentColor}`,
                }}
              >
                {attackerChar.projectileIcon}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* SUPER COMBO Cinematic Banner */}
        <AnimatePresence>
          {isSuperActive && attackEffect && (
            <motion.div
              key={`super-banner-${attackEffect.id}`}
              initial={{ scale: 0.4, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 1.2, opacity: 0 }}
              transition={{ duration: 0.35 }}
              className="absolute inset-x-0 top-3 flex justify-center pointer-events-none z-40"
            >
              <div className="px-5 py-2 rounded-2xl bg-gradient-to-r from-amber-400 via-rose-500 to-purple-600 text-white shadow-2xl border-2 border-white flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-amber-200 animate-spin" />
                <div className="text-center">
                  <div className="text-sm sm:text-base font-black tracking-wider">
                    ⚡ SUPER COMBO! ⚡
                  </div>
                  {attackEffect.superLabel && (
                    <div className="text-[11px] font-bold text-amber-100">
                      {attackEffect.superLabel}
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Entrance VS Intro Overlay */}
        <AnimatePresence>
          {showVsIntro && (
            <motion.div
              initial={{ opacity: 0, scale: 0.7 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.25 }}
              transition={{ duration: 0.4 }}
              className="absolute inset-0 z-40 bg-slate-950/75 backdrop-blur-xs flex flex-col items-center justify-center gap-2 pointer-events-none"
            >
              <div className="text-5xl sm:text-7xl font-black bg-gradient-to-b from-amber-300 via-orange-400 to-rose-500 bg-clip-text text-transparent drop-shadow-2xl">
                VS
              </div>
              <div className="text-xs sm:text-sm font-black text-indigo-100">
                {fighter1.name} ضد {fighter2.name} — استعدّ للمعركة الذهنية!
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      )}
      {/* Optional Docked Answer Controls Directly Inside the Stage (Zero Scroll!) */}
      {bottomDock && (
        <div className="relative z-20 px-3 sm:px-5 pb-4 pt-1">
          {bottomDock}
        </div>
      )}
    </motion.div>
  );
}
