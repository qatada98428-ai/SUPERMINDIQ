"use client";

import { useCallback, useEffect, useState } from "react";
import { soundSynth } from "@/lib/audio-synthesizer";
import {
  speakSorobanNumber,
  speakSorobanCountdown,
  stopActiveSpeech,
} from "@/lib/soroban-engine";
import type { SpeechLanguageMode } from "@/lib/speech-engine";
import type { DuelTerm } from "@/lib/duel-engine";

export interface GameAudioPrefs {
  /** Spoken number language (just like Teams Battle & Flash Anzan) */
  voiceMode: SpeechLanguageMode; // "arabic" | "english" | "off"
  /** Crisp mechanical click on every appearing Flash Anzan number */
  clickPerNumber: boolean;
  /** Exciting cartoon punch hit sound on every correct answer */
  punchSfx: boolean;
}

const STORAGE_KEY = "supermind_game_audio_prefs_v1";

export const DEFAULT_GAME_AUDIO_PREFS: GameAudioPrefs = {
  voiceMode: "arabic",
  clickPerNumber: true,
  punchSfx: true,
};

export function loadGameAudioPrefs(): GameAudioPrefs {
  if (typeof window === "undefined") return DEFAULT_GAME_AUDIO_PREFS;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_GAME_AUDIO_PREFS;
    const parsed = JSON.parse(raw) as Partial<GameAudioPrefs>;
    return {
      voiceMode:
        parsed.voiceMode === "arabic" || parsed.voiceMode === "english" || parsed.voiceMode === "off"
          ? parsed.voiceMode
          : "arabic",
      clickPerNumber: typeof parsed.clickPerNumber === "boolean" ? parsed.clickPerNumber : true,
      punchSfx: typeof parsed.punchSfx === "boolean" ? parsed.punchSfx : true,
    };
  } catch {
    return DEFAULT_GAME_AUDIO_PREFS;
  }
}

export function saveGameAudioPrefs(prefs: GameAudioPrefs) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    // ignore storage quota errors
  }
}

export function useGameAudioPrefs() {
  const [prefs, setPrefs] = useState<GameAudioPrefs>(DEFAULT_GAME_AUDIO_PREFS);

  useEffect(() => {
    setPrefs(loadGameAudioPrefs());
  }, []);

  const updatePrefs = useCallback((patch: Partial<GameAudioPrefs>) => {
    setPrefs((prev) => {
      const next = { ...prev, ...patch };
      saveGameAudioPrefs(next);
      return next;
    });
  }, []);

  return { audioPrefs: prefs, updateAudioPrefs: updatePrefs };
}

/**
 * Plays countdown beat + speaks Arabic/English countdown number ("3, 2, 1, انطلق!").
 */
export function playGameCountdownAudio(
  secondsLeft: number,
  prefs: GameAudioPrefs,
  soundEnabled: boolean
) {
  if (!soundEnabled) return;
  soundSynth.unlockAndPreload(true);
  soundSynth.playCountdownBeat(secondsLeft);
  if (prefs.voiceMode !== "off" && secondsLeft >= 1 && secondsLeft <= 5) {
    speakSorobanCountdown(secondsLeft, prefs.voiceMode);
  }
}

/**
 * Plays crisp click (if enabled) + speaks the appearing Flash Anzan number in Arabic/English (just like Teams Battle!).
 */
export function playGameFlashTermAudio(
  term: DuelTerm,
  speedMs: number,
  prefs: GameAudioPrefs,
  soundEnabled: boolean
) {
  if (!soundEnabled) return;
  soundSynth.unlockAndPreload(true);

  const isNeg = term.operator === "-" || term.value < 0;
  if (prefs.clickPerNumber) {
    soundSynth.playNumberClick(isNeg);
  }

  if (prefs.voiceMode !== "off") {
    const signedNum = term.operator === "-" ? -Math.abs(term.value) : Math.abs(term.value);
    speakSorobanNumber(signedNum, prefs.voiceMode, Math.max(300, speedMs));
  }
}

/**
 * Plays exciting punch hit SFX on correct answer (regular punch or SUPER COMBO / POWER PULL blast).
 */
export function playGameCorrectAudio(
  isSuper: boolean,
  prefs: GameAudioPrefs,
  soundEnabled: boolean
) {
  if (!soundEnabled) return;
  soundSynth.unlockAndPreload(true);
  if (prefs.punchSfx) {
    soundSynth.playPunchHit(isSuper);
  } else {
    soundSynth.playCorrectFeedback(isSuper ? 3 : 1);
  }
}

export function stopAllGameSpeech() {
  stopActiveSpeech();
}
