"use client";

import React from "react";
import { Check } from "lucide-react";
import { DUEL_CHARACTERS, DuelCharacter } from "@/lib/duel-characters";
import DuelCharacterSprite from "./DuelCharacterSprite";

interface CharacterSelectorProps {
  label: string;
  selectedId: string;
  onSelect: (charId: string) => void;
  side?: "right" | "left";
}

export default function CharacterSelector({
  label,
  selectedId,
  onSelect,
  side = "right",
}: CharacterSelectorProps) {
  return (
    <div className="space-y-2.5">
      <div className="text-xs font-black text-slate-700 dark:text-slate-200">{label}</div>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
        {DUEL_CHARACTERS.map((char: DuelCharacter) => {
          const active = char.id === selectedId;
          return (
            <button
              key={char.id}
              type="button"
              onClick={() => onSelect(char.id)}
              className={`relative p-2.5 rounded-2xl border-2 text-center transition-all flex flex-col items-center gap-1 ${
                active
                  ? "border-brand-600 bg-brand-50/80 dark:bg-brand-950/50 shadow-md scale-[1.02]"
                  : "border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-brand-400"
              }`}
            >
              {active && (
                <span className="absolute top-2 left-2 w-5 h-5 rounded-full bg-brand-600 text-white flex items-center justify-center">
                  <Check className="w-3 h-3" />
                </span>
              )}
              <DuelCharacterSprite
                character={char}
                state={active ? "ready" : "idle"}
                side={side}
                size="sm"
              />
              <div className="font-black text-xs text-slate-900 dark:text-white leading-tight">
                {char.nameAr}
              </div>
              <div className="text-[10px] font-bold text-slate-500 dark:text-slate-400">
                {char.elementLabel}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
