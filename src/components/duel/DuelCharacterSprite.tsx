"use client";

import React from "react";
import { motion, type TargetAndTransition } from "framer-motion";
import type { CharacterAnimState, DuelCharacter } from "@/lib/duel-characters";

interface DuelCharacterSpriteProps {
  character: DuelCharacter;
  state: CharacterAnimState;
  side: "right" | "left"; // right = Player 1 (faces left), left = Player 2 (faces right)
  size?: "sm" | "md" | "lg";
}

export default function DuelCharacterSprite({
  character,
  state,
  side,
  size = "lg",
}: DuelCharacterSpriteProps) {
  const flipX = side === "left" ? -1 : 1;
  const lungeDir = side === "right" ? -1 : 1; // right player lunges left toward opponent

  const dimClass =
    size === "sm"
      ? "w-16 h-16"
      : size === "md"
      ? "w-24 h-24 sm:w-28 sm:h-28"
      : "w-28 h-28 sm:w-36 sm:h-36 md:w-40 md:h-40";

  // Animation State Machine variants
  const bodyAnimate: TargetAndTransition = (() => {
    switch (state) {
      case "entrance":
        return {
          x: [lungeDir * -90, lungeDir * 10, 0],
          y: [-40, 6, 0],
          scale: [0.65, 1.08, 1],
          opacity: [0, 1, 1],
          transition: { duration: 0.75, ease: "easeOut" },
        };
      case "ready":
        return {
          y: [0, -5, 0],
          scale: [1, 1.04, 1],
          rotate: [0, lungeDir * 3, 0],
          transition: { duration: 1.1, repeat: Infinity, ease: "easeInOut" },
        };
      case "thinking":
        return {
          y: [0, -4, 0],
          rotate: [0, -2, 2, 0],
          transition: { duration: 1.6, repeat: Infinity, ease: "easeInOut" },
        };
      case "normal_attack":
        return {
          x: [0, lungeDir * 38, lungeDir * 12, 0],
          y: [0, -14, -4, 0],
          scale: [1, 1.12, 1.04, 1],
          rotate: [0, lungeDir * 10, 0],
          transition: { duration: 0.6, ease: "easeOut" },
        };
      case "super_attack":
        return {
          x: [0, lungeDir * -14, lungeDir * 52, lungeDir * 18, 0],
          y: [0, -26, -12, 0],
          scale: [1, 1.24, 1.18, 1],
          rotate: [0, lungeDir * -8, lungeDir * 14, 0],
          transition: { duration: 0.95, ease: "easeOut" },
        };
      case "hit_reaction":
        return {
          x: [0, lungeDir * -24, lungeDir * 10, lungeDir * -8, 0],
          rotate: [0, lungeDir * -14, lungeDir * 6, 0],
          scale: [1, 0.92, 1],
          transition: { duration: 0.55, ease: "easeOut" },
        };
      case "victory":
        return {
          y: [0, -20, 0, -14, 0],
          scale: [1, 1.1, 1, 1.06, 1],
          rotate: [0, -5, 5, 0],
          transition: { duration: 1.2, repeat: Infinity, ease: "easeInOut" },
        };
      case "defeat":
        return {
          y: [0, 8],
          rotate: [0, lungeDir * -10],
          scale: [1, 0.94],
          opacity: 0.85,
          transition: { duration: 0.5, ease: "easeOut" },
        };
      case "idle":
      default:
        return {
          y: [0, -6, 0],
          scaleY: [1, 1.025, 1],
          transition: { duration: 2.4, repeat: Infinity, ease: "easeInOut" },
        };
    }
  })();

  const isPowerGlow =
    state === "super_attack" || state === "normal_attack" || state === "ready" || state === "victory";

  return (
    <div className={`relative flex items-center justify-center select-none ${dimClass}`}>
      {/* 2.5D Arena Floor Shadow & Energy Ring */}
      <motion.div
        animate={
          isPowerGlow
            ? { scale: [1, 1.25, 1], opacity: [0.55, 0.95, 0.55] }
            : { scale: [1, 1.06, 1], opacity: [0.35, 0.5, 0.35] }
        }
        transition={{ duration: isPowerGlow ? 0.8 : 2.2, repeat: Infinity }}
        className="absolute bottom-0 w-[78%] h-4 rounded-full blur-[2px]"
        style={{
          background: `radial-gradient(ellipse at center, ${character.accentColor}99 0%, ${character.primaryColor}44 55%, transparent 100%)`,
        }}
      />

      {/* Super Attack Outer Aura */}
      {state === "super_attack" && (
        <motion.div
          initial={{ scale: 0.6, opacity: 0 }}
          animate={{ scale: [0.8, 1.45, 1.1], opacity: [0.9, 0.4, 0] }}
          transition={{ duration: 0.9 }}
          className="absolute inset-0 rounded-full blur-md pointer-events-none"
          style={{
            background: `radial-gradient(circle, ${character.accentColor}CC 0%, ${character.primaryColor}66 55%, transparent 75%)`,
          }}
        />
      )}

      {/* Thinking Floating Math Bubbles */}
      {state === "thinking" && (
        <motion.div
          animate={{ y: [-2, -10, -2], opacity: [0.7, 1, 0.7] }}
          transition={{ duration: 1.4, repeat: Infinity }}
          className="absolute -top-3 px-2 py-0.5 rounded-full bg-white/95 text-slate-900 text-[10px] font-black shadow-md border border-slate-200 z-20"
        >
          + − × ؟
        </motion.div>
      )}

      {/* Hit Reaction Dizzy Stars */}
      {state === "hit_reaction" && (
        <motion.div
          initial={{ scale: 0.4, opacity: 1 }}
          animate={{ scale: 1.25, opacity: 0, rotate: 45 }}
          transition={{ duration: 0.55 }}
          className="absolute -top-2 text-lg z-20 pointer-events-none"
        >
          💫⭐
        </motion.div>
      )}

      {/* Victory Crown Sparkle */}
      {state === "victory" && (
        <motion.div
          animate={{ y: [0, -8, 0], rotate: [-8, 8, -8] }}
          transition={{ duration: 1.2, repeat: Infinity }}
          className="absolute -top-4 text-xl z-20 pointer-events-none"
        >
          👑✨
        </motion.div>
      )}

      {/* Articulated 2.5D Character SVG */}
      <motion.div animate={bodyAnimate} className="relative z-10 w-full h-full">
        <svg
          viewBox="0 0 140 140"
          className="w-full h-full drop-shadow-[0_10px_14px_rgba(15,23,42,0.35)]"
          style={{ transform: `scaleX(${flipX})` }}
        >
          <defs>
            <linearGradient id={`body-${character.id}-${side}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={character.primaryColor} />
              <stop offset="100%" stopColor={character.secondaryColor} />
            </linearGradient>
            <linearGradient id={`cape-${character.id}-${side}`} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor={character.accentColor} />
              <stop offset="100%" stopColor={character.primaryColor} />
            </linearGradient>
          </defs>

          {/* Hero Cape / Energy Scarf */}
          <path
            d="M42 78 C24 90 22 112 36 122 L62 114 Z"
            fill={`url(#cape-${character.id}-${side})`}
            opacity="0.92"
          />

          {/* Legs / Boots */}
          <rect x="52" y="106" width="14" height="20" rx="7" fill={character.secondaryColor} />
          <rect x="74" y="106" width="14" height="20" rx="7" fill={character.secondaryColor} />
          <ellipse cx="59" cy="126" rx="10" ry="5" fill={character.accentColor} />
          <ellipse cx="81" cy="126" rx="10" ry="5" fill={character.accentColor} />

          {/* Torso / Hero Jacket */}
          <rect
            x="44"
            y="72"
            width="52"
            height="42"
            rx="20"
            fill={`url(#body-${character.id}-${side})`}
            stroke="#FFFFFF"
            strokeWidth="2.5"
          />
          {/* Chest Emblem */}
          <circle cx="70" cy="91" r="9" fill={character.accentColor} opacity="0.95" />
          <circle cx="70" cy="91" r="4.5" fill="#FFFFFF" />

          {/* Back Arm */}
          <rect
            x="88"
            y={state === "victory" ? "58" : "76"}
            width="14"
            height="28"
            rx="7"
            fill={character.primaryColor}
            transform={
              state === "victory"
                ? "rotate(-35 95 72)"
                : state === "normal_attack" || state === "super_attack"
                ? "rotate(-20 95 82)"
                : "rotate(12 95 82)"
            }
          />

          {/* Front Action Arm + Energy Orb on Attack */}
          <g
            transform={
              state === "normal_attack" || state === "super_attack"
                ? "translate(-14, -6) rotate(55 48 82)"
                : state === "victory"
                ? "translate(-4, -18) rotate(35 48 82)"
                : "rotate(-12 48 82)"
            }
          >
            <rect
              x="36"
              y="76"
              width="14"
              height="28"
              rx="7"
              fill={character.primaryColor}
              stroke="#FFFFFF"
              strokeWidth="1.5"
            />
            <circle cx="43" cy="105" r="7" fill={character.skinColor} />
            {(state === "normal_attack" || state === "super_attack") && (
              <circle
                cx="40"
                cy="112"
                r={state === "super_attack" ? "13" : "8"}
                fill={character.accentColor}
                opacity="0.95"
              />
            )}
          </g>

          {/* Head */}
          <circle
            cx="70"
            cy="46"
            r="28"
            fill={character.skinColor}
            stroke="#FFFFFF"
            strokeWidth="2.5"
          />

          {/* Hair Style (Boy vs Girl) */}
          {character.gender === "girl" ? (
            <>
              {/* Long stylized hair / side locks */}
              <path
                d="M40 46 C38 20 55 12 70 12 C88 12 102 22 100 48 C98 62 94 72 88 74 L86 44 C78 36 58 36 50 44 L48 72 C42 66 40 58 40 46 Z"
                fill={character.hairColor}
              />
              {/* Cute side ponytail */}
              <ellipse cx="101" cy="50" rx="9" ry="15" fill={character.hairColor} />
            </>
          ) : (
            /* Spiky energetic hero hair */
            <path
              d="M42 42 C42 20 56 12 72 13 C88 14 99 24 98 42 C92 34 86 30 78 30 C74 24 66 24 62 30 C54 30 48 34 42 42 Z"
              fill={character.hairColor}
            />
          )}

          {/* Accessories */}
          {character.accessory === "visor" && (
            <rect
              x="46"
              y="36"
              width="42"
              height="12"
              rx="6"
              fill={character.accentColor}
              opacity="0.88"
              stroke="#FFFFFF"
              strokeWidth="1.5"
            />
          )}
          {character.accessory === "crown" && (
            <path
              d="M54 20 L60 8 L70 16 L80 8 L86 20 Z"
              fill={character.accentColor}
              stroke="#FFFFFF"
              strokeWidth="1.5"
            />
          )}
          {character.accessory === "goggles" && (
            <g>
              <circle cx="58" cy="24" r="7" fill={character.accentColor} stroke="#FFFFFF" strokeWidth="2" />
              <circle cx="78" cy="24" r="7" fill={character.accentColor} stroke="#FFFFFF" strokeWidth="2" />
              <rect x="64" y="22" width="8" height="3" fill="#FFFFFF" />
            </g>
          )}
          {character.accessory === "headset" && (
            <g>
              <path d="M42 44 C42 18 98 18 98 44" fill="none" stroke={character.accentColor} strokeWidth="4" />
              <rect x="37" y="38" width="8" height="16" rx="4" fill={character.accentColor} />
              <rect x="95" y="38" width="8" height="16" rx="4" fill={character.accentColor} />
            </g>
          )}
          {character.accessory === "crescent" && (
            <path
              d="M84 18 A8 8 0 1 0 94 28 A6 6 0 1 1 84 18 Z"
              fill={character.accentColor}
            />
          )}
          {character.accessory === "medallion" && (
            <rect
              x="58"
              y="83"
              width="24"
              height="16"
              rx="4"
              fill="#F59E0B"
              stroke="#FFFFFF"
              strokeWidth="1.5"
            />
          )}

          {/* Expressive Eyes */}
          {state === "hit_reaction" || state === "defeat" ? (
            <g stroke="#1E1B4B" strokeWidth="2.6" strokeLinecap="round">
              <path d="M53 45 L61 51 M61 45 L53 51" />
              <path d="M73 45 L81 51 M81 45 L73 51" />
            </g>
          ) : state === "victory" ? (
            <g stroke="#1E1B4B" strokeWidth="2.8" fill="none" strokeLinecap="round">
              <path d="M52 48 Q57 42 62 48" />
              <path d="M72 48 Q77 42 82 48" />
            </g>
          ) : (
            <g>
              <circle cx="57" cy="48" r="4.5" fill="#0F172A" />
              <circle cx="55.5" cy="46.5" r="1.6" fill="#FFFFFF" />
              <circle cx="77" cy="48" r="4.5" fill="#0F172A" />
              <circle cx="75.5" cy="46.5" r="1.6" fill="#FFFFFF" />
              {/* Determined eyebrows during thinking/attack */}
              {(state === "thinking" || state === "normal_attack" || state === "super_attack") && (
                <g stroke={character.hairColor} strokeWidth="2.5" strokeLinecap="round">
                  <path d="M51 41 L62 43" />
                  <path d="M83 41 L72 43" />
                </g>
              )}
            </g>
          )}

          {/* Rosy Cheeks */}
          <ellipse cx="49" cy="54" rx="4" ry="2.2" fill="#FB7185" opacity="0.45" />
          <ellipse cx="85" cy="54" rx="4" ry="2.2" fill="#FB7185" opacity="0.45" />

          {/* Expressive Mouth */}
          {state === "hit_reaction" || state === "defeat" ? (
            <circle cx="67" cy="60" r="4" fill="#9F1239" />
          ) : state === "thinking" ? (
            <path d="M62 60 L72 60" stroke="#7C2D12" strokeWidth="2.5" strokeLinecap="round" />
          ) : (
            <path
              d="M59 58 Q67 66 75 58"
              fill={state === "victory" || state === "super_attack" ? "#FFFFFF" : "none"}
              stroke="#7C2D12"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          )}
        </svg>
      </motion.div>
    </div>
  );
}
