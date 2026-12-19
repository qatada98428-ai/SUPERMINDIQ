"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Volume2, VolumeX, Flame, Zap, Sparkles, Clock } from "lucide-react";
import type { DuelTerm } from "@/lib/duel-engine";
import type { GameAudioPrefs } from "@/lib/game-audio-prefs";

interface GameAudioControlsBarProps {
  audioPrefs: GameAudioPrefs;
  onUpdateAudioPrefs: (patch: Partial<GameAudioPrefs>) => void;
  soundEnabled: boolean;
}

/**
 * Compact, instant-access audio controls bar for Duel & Tug of War:
 * - Spoken numbers language: عربي / EN / صامت
 * - Click per number toggle: نقرة لكل رقم
 * - Punch hit SFX toggle: صوت اللكمة 🥊
 */
export function GameAudioControlsBar({
  audioPrefs,
  onUpdateAudioPrefs,
  soundEnabled,
}: GameAudioControlsBarProps) {
  const cycleVoiceMode = () => {
    const next =
      audioPrefs.voiceMode === "arabic"
        ? "english"
        : audioPrefs.voiceMode === "english"
        ? "off"
        : "arabic";
    onUpdateAudioPrefs({ voiceMode: next });
  };

  return (
    <div className="flex flex-wrap items-center justify-center gap-1.5 text-[10px] sm:text-[11px]">
      <button
        type="button"
        onClick={cycleVoiceMode}
        disabled={!soundEnabled}
        className={`px-2 py-1 rounded-full font-black border inline-flex items-center gap-1 transition-all disabled:opacity-40 ${
          audioPrefs.voiceMode !== "off"
            ? "bg-indigo-600 text-white border-indigo-400 shadow-sm"
            : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-300 dark:border-slate-700"
        }`}
        title="تغيير لغة نطق الأرقام (عربي / إنكليزي / بدون نطق)"
      >
        {audioPrefs.voiceMode !== "off" ? (
          <Volume2 className="w-3 h-3" />
        ) : (
          <VolumeX className="w-3 h-3" />
        )}
        <span>
          نطق:{" "}
          {audioPrefs.voiceMode === "arabic"
            ? "عربي"
            : audioPrefs.voiceMode === "english"
            ? "EN"
            : "مغلق"}
        </span>
      </button>

      <button
        type="button"
        onClick={() => onUpdateAudioPrefs({ clickPerNumber: !audioPrefs.clickPerNumber })}
        disabled={!soundEnabled}
        className={`px-2 py-1 rounded-full font-black border inline-flex items-center gap-1 transition-all disabled:opacity-40 ${
          audioPrefs.clickPerNumber
            ? "bg-amber-400 text-slate-950 border-amber-500 shadow-sm"
            : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-300 dark:border-slate-700"
        }`}
        title="تفعيل أو كتم صوت النقرة مع كل رقم يظهر"
      >
        <span>🔔 نقرة الأرقام</span>
      </button>

      <button
        type="button"
        onClick={() => onUpdateAudioPrefs({ punchSfx: !audioPrefs.punchSfx })}
        disabled={!soundEnabled}
        className={`px-2 py-1 rounded-full font-black border inline-flex items-center gap-1 transition-all disabled:opacity-40 ${
          audioPrefs.punchSfx
            ? "bg-rose-500 text-white border-rose-400 shadow-sm"
            : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-300 dark:border-slate-700"
        }`}
        title="صوت لكمة حماسية عند كل إجابة صحيحة"
      >
        <span>🥊 صوت اللكمة</span>
      </button>
    </div>
  );
}

/**
 * Distinctive Sports-Arena Ready Countdown Theme ("استعد... 3 - 2 - 1 - انطلق!")
 */
export function ThemedPrepCountdown({
  secondsLeft,
  title = "استعد للتحدي الذهني!",
  subtitle,
  audioPrefs,
  onUpdateAudioPrefs,
  soundEnabled,
}: {
  secondsLeft: number;
  title?: string;
  subtitle?: string;
  audioPrefs: GameAudioPrefs;
  onUpdateAudioPrefs: (patch: Partial<GameAudioPrefs>) => void;
  soundEnabled: boolean;
}) {
  const isGo = secondsLeft <= 0;

  return (
    <div className="w-full flex flex-col items-center justify-center gap-2 py-1">
      <div className="flex flex-wrap items-center justify-between w-full gap-2">
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 text-[10px] sm:text-[11px] font-black shadow-sm">
          <Flame className="w-3.5 h-3.5" />
          <span>{title}</span>
        </span>
        <GameAudioControlsBar
          audioPrefs={audioPrefs}
          onUpdateAudioPrefs={onUpdateAudioPrefs}
          soundEnabled={soundEnabled}
        />
      </div>

      <div className="relative flex items-center justify-center my-0.5">
        {/* Pulsing Energy Ring */}
        <motion.div
          key={`ring-${secondsLeft}`}
          initial={{ scale: 0.7, opacity: 0.9 }}
          animate={{ scale: 1.55, opacity: 0 }}
          transition={{ duration: 0.75, ease: "easeOut" }}
          className={`absolute w-16 h-16 sm:w-20 sm:h-20 rounded-full border-4 ${
            isGo ? "border-emerald-400" : secondsLeft === 1 ? "border-rose-500" : "border-amber-400"
          }`}
        />

        <AnimatePresence mode="popLayout">
          <motion.div
            key={`num-${secondsLeft}`}
            initial={{ scale: 1.7, opacity: 0, rotate: -10 }}
            animate={{ scale: 1, opacity: 1, rotate: 0 }}
            exit={{ scale: 0.5, opacity: 0 }}
            transition={{ type: "spring", stiffness: 320, damping: 18 }}
            className={`w-16 h-16 sm:w-20 sm:h-20 rounded-full flex items-center justify-center shadow-xl border-4 border-white font-black ${
              isGo
                ? "bg-gradient-to-br from-emerald-400 to-teal-600 text-white text-xl"
                : secondsLeft === 1
                ? "bg-gradient-to-br from-rose-500 to-orange-500 text-white text-4xl sm:text-5xl font-mono"
                : "bg-gradient-to-br from-indigo-600 via-purple-600 to-amber-500 text-white text-4xl sm:text-5xl font-mono"
            }`}
          >
            {isGo ? "انطلق!" : secondsLeft}
          </motion.div>
        </AnimatePresence>
      </div>

      {subtitle && (
        <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400">{subtitle}</div>
      )}
    </div>
  );
}

/**
 * Exciting High-Contrast Flash Anzan Question Display Theme
 */
export function ThemedFlashNumberCard({
  term,
  termIndex,
  totalTerms,
  visible,
  audioPrefs,
  onUpdateAudioPrefs,
  soundEnabled,
}: {
  term: DuelTerm | null;
  termIndex: number;
  totalTerms: number;
  visible: boolean;
  audioPrefs: GameAudioPrefs;
  onUpdateAudioPrefs: (patch: Partial<GameAudioPrefs>) => void;
  soundEnabled: boolean;
}) {
  const isNeg = term?.operator === "-";
  const isMul = term?.operator === "×";
  const progressPct = totalTerms > 0 ? Math.min(100, ((termIndex + 1) / totalTerms) * 100) : 0;

  return (
    <div className="w-full flex flex-col items-center justify-center gap-1.5">
      {/* Top Status + Audio Controls */}
      <div className="w-full flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-indigo-100 dark:bg-indigo-900/50 text-indigo-700 dark:text-indigo-200 text-[11px] font-black">
          <Zap className="w-3.5 h-3.5 text-amber-500" />
          <span>
            الرقم {Math.min(termIndex + 1, totalTerms)} من {totalTerms}
          </span>
        </span>
        <GameAudioControlsBar
          audioPrefs={audioPrefs}
          onUpdateAudioPrefs={onUpdateAudioPrefs}
          soundEnabled={soundEnabled}
        />
      </div>

      {/* Exciting Spotlight Number Stage */}
      <div className="relative w-full min-h-[72px] sm:min-h-[84px] rounded-2xl bg-gradient-to-br from-slate-900 via-[#1A1645] to-slate-900 border-2 border-indigo-400/40 shadow-inner flex items-center justify-center overflow-hidden">
        {/* Subtle Corner Energy Glow */}
        <div
          aria-hidden="true"
          className={`absolute inset-0 opacity-25 pointer-events-none ${
            isNeg
              ? "bg-[radial-gradient(circle_at_center,#F43F5E_0%,transparent_65%)]"
              : isMul
              ? "bg-[radial-gradient(circle_at_center,#F59E0B_0%,transparent_65%)]"
              : "bg-[radial-gradient(circle_at_center,#38BDF8_0%,transparent_65%)]"
          }`}
        />

        <AnimatePresence mode="popLayout">
          {visible && term ? (
            <motion.div
              key={`flash-${termIndex}-${term.display}`}
              initial={{ scale: 0.65, opacity: 0, y: 8 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 1.12, opacity: 0 }}
              transition={{ duration: 0.14, ease: "easeOut" }}
              dir="ltr"
              className={`relative z-10 text-5xl sm:text-6xl md:text-7xl font-black font-mono tracking-tight drop-shadow-[0_4px_16px_rgba(0,0,0,0.45)] ${
                isNeg
                  ? "text-rose-400"
                  : isMul
                  ? "text-amber-300"
                  : "text-white"
              }`}
            >
              {term.display}
            </motion.div>
          ) : (
            <motion.div
              key="flash-gap"
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.35 }}
              className="w-3 h-3 rounded-full bg-indigo-300"
            />
          )}
        </AnimatePresence>
      </div>

      {/* Sleek Step Progress Bar */}
      <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
        <motion.div
          animate={{ width: `${progressPct}%` }}
          transition={{ duration: 0.18 }}
          className="h-full bg-gradient-to-r from-indigo-500 via-purple-500 to-amber-400 rounded-full"
        />
      </div>
    </div>
  );
}

/**
 * Energetic Answer Timer Header for the Answering Phase
 */
export function ThemedAnswerPromptBar({
  answerTimeLeftMs,
  totalAnswerMs,
  audioPrefs,
  onUpdateAudioPrefs,
  soundEnabled,
  promptText = "أدخل الناتج النهائي الآن! ⚡",
}: {
  answerTimeLeftMs: number;
  totalAnswerMs: number;
  audioPrefs: GameAudioPrefs;
  onUpdateAudioPrefs: (patch: Partial<GameAudioPrefs>) => void;
  soundEnabled: boolean;
  promptText?: string;
}) {
  const sec = Math.max(0, answerTimeLeftMs / 1000);
  const pct = totalAnswerMs > 0 ? Math.max(0, Math.min(100, (answerTimeLeftMs / totalAnswerMs) * 100)) : 0;
  const urgent = sec <= 3.5;

  return (
    <div className="w-full space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-black text-indigo-700 dark:text-indigo-200">
          <Sparkles className="w-4 h-4 text-amber-500" />
          <span>{promptText}</span>
        </span>
        <div className="flex items-center gap-2">
          <GameAudioControlsBar
            audioPrefs={audioPrefs}
            onUpdateAudioPrefs={onUpdateAudioPrefs}
            soundEnabled={soundEnabled}
          />
          <span
            dir="ltr"
            className={`px-2.5 py-0.5 rounded-full font-mono font-black text-xs inline-flex items-center gap-1 ${
              urgent
                ? "bg-rose-600 text-white animate-pulse"
                : "bg-slate-900 text-amber-300"
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>{sec.toFixed(1)}s</span>
          </span>
        </div>
      </div>

      <div className="w-full h-2.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
        <div
          className={`h-full transition-all duration-100 rounded-full ${
            urgent
              ? "bg-gradient-to-r from-rose-500 to-red-600"
              : pct < 45
              ? "bg-gradient-to-r from-amber-400 to-orange-500"
              : "bg-gradient-to-r from-emerald-400 to-teal-500"
          }`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
