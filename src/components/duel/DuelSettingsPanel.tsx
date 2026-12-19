"use client";

import React, { useState } from "react";
import {
  Sliders,
  Zap,
  Trophy,
  Hash,
  Timer,
  Layers,
  Sparkles,
  Check,
} from "lucide-react";
import {
  DUEL_DIFFICULTY_LABELS,
  DUEL_OPERATION_LABELS,
  DuelDifficulty,
  DuelOperationMode,
  DuelSettings,
  DuelSpeedMode,
} from "@/lib/duel-engine";

interface DuelSettingsPanelProps {
  settings: DuelSettings;
  onChange: (next: DuelSettings) => void;
}

const DIGIT_OPTIONS = [1, 2, 3, 4, 5, 6];
const TERMS_PRESETS = [5, 10, 15, 20, 30, 50];
const SPEED_PRESETS = [0.3, 0.5, 0.7, 1, 1.5, 2];

export default function DuelSettingsPanel({
  settings,
  onChange,
}: DuelSettingsPanelProps) {
  const [activeTab, setActiveTab] = useState<"numbers" | "speed" | "rounds">("numbers");

  const patch = (partial: Partial<DuelSettings>) => {
    const next: DuelSettings = { ...settings, ...partial };
    // Keep perRoundSpeeds array synced with roundsCount
    if (partial.roundsCount !== undefined) {
      const targetLen = Math.max(1, Math.min(10, partial.roundsCount));
      const speeds = [...next.perRoundSpeeds];
      while (speeds.length < targetLen) speeds.push(next.baseSpeedSeconds);
      next.perRoundSpeeds = speeds.slice(0, targetLen);
    }
    if (partial.digits !== undefined && !next.useCustomRange) {
      next.minNumber = partial.digits === 1 ? 1 : Math.pow(10, partial.digits - 1);
      next.maxNumber = Math.pow(10, partial.digits) - 1;
    }
    onChange(next);
  };

  const applyDifficultyPreset = (diff: DuelDifficulty) => {
    if (diff === "easy") {
      patch({
        difficulty: "easy",
        digits: 1,
        useCustomRange: false,
        minNumber: 1,
        maxNumber: 9,
        allowNegatives: false,
        termsCount: 5,
        operationMode: "addition",
        baseSpeedSeconds: 1.5,
        speedMode: "fixed",
      });
    } else if (diff === "medium") {
      patch({
        difficulty: "medium",
        digits: 1,
        useCustomRange: false,
        minNumber: 1,
        maxNumber: 9,
        allowNegatives: false,
        termsCount: 10,
        operationMode: "add_sub",
        baseSpeedSeconds: 1.0,
        speedMode: "fixed",
      });
    } else if (diff === "hard") {
      patch({
        difficulty: "hard",
        digits: 2,
        useCustomRange: false,
        minNumber: 10,
        maxNumber: 99,
        allowNegatives: true,
        termsCount: 15,
        operationMode: "add_sub",
        baseSpeedSeconds: 0.7,
        speedMode: "progressive",
        progressiveStepSeconds: 0.1,
      });
    } else {
      patch({
        difficulty: "pro",
        digits: 3,
        useCustomRange: false,
        minNumber: 100,
        maxNumber: 999,
        allowNegatives: true,
        termsCount: 20,
        operationMode: "mixed",
        baseSpeedSeconds: 0.5,
        speedMode: "progressive",
        progressiveStepSeconds: 0.1,
      });
    }
  };

  return (
    <div className="space-y-4">
      {/* Quick Difficulty Presets */}
      <div className="space-y-2">
        <div className="text-xs font-black text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
          <Sparkles className="w-4 h-4 text-amber-500" />
          <span>مستوى صعوبة التحدي (إعدادات سريعة):</span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {(["easy", "medium", "hard", "pro"] as DuelDifficulty[]).map((diff) => {
            const active = settings.difficulty === diff;
            return (
              <button
                key={diff}
                type="button"
                onClick={() => applyDifficultyPreset(diff)}
                className={`px-3 py-2.5 rounded-xl text-xs font-black border-2 transition-all flex items-center justify-center gap-1.5 ${
                  active
                    ? "bg-brand-600 text-white border-brand-600 shadow-md shadow-brand-500/20"
                    : "bg-white dark:bg-slate-800/80 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-brand-400"
                }`}
              >
                {active && <Check className="w-3.5 h-3.5" />}
                <span>{DUEL_DIFFICULTY_LABELS[diff]}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Section Tabs */}
      <div className="grid grid-cols-3 p-1 bg-slate-100 dark:bg-slate-800/90 rounded-2xl gap-1">
        <button
          type="button"
          onClick={() => setActiveTab("numbers")}
          className={`py-2.5 px-2 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-1.5 ${
            activeTab === "numbers"
              ? "bg-white dark:bg-slate-900 text-brand-700 dark:text-brand-300 shadow-sm"
              : "text-slate-600 dark:text-slate-400 hover:text-slate-900"
          }`}
        >
          <Hash className="w-3.5 h-3.5" />
          <span>الأرقام والعمليات</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("speed")}
          className={`py-2.5 px-2 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-1.5 ${
            activeTab === "speed"
              ? "bg-white dark:bg-slate-900 text-amber-600 dark:text-amber-400 shadow-sm"
              : "text-slate-600 dark:text-slate-400 hover:text-slate-900"
          }`}
        >
          <Zap className="w-3.5 h-3.5" />
          <span>سرعة العرض</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("rounds")}
          className={`py-2.5 px-2 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-1.5 ${
            activeTab === "rounds"
              ? "bg-white dark:bg-slate-900 text-emerald-600 dark:text-emerald-400 shadow-sm"
              : "text-slate-600 dark:text-slate-400 hover:text-slate-900"
          }`}
        >
          <Trophy className="w-3.5 h-3.5" />
          <span>الجولات والفوز</span>
        </button>
      </div>

      {/* TAB 1: Numbers & Operations */}
      {activeTab === "numbers" && (
        <div className="space-y-4 p-4 rounded-2xl bg-slate-50/80 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-700/70">
          {/* Digits Count */}
          <div className="space-y-2">
            <label className="text-xs font-black text-slate-700 dark:text-slate-200 block">
              عدد الخانات
            </label>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
              {DIGIT_OPTIONS.map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => patch({ digits: d, useCustomRange: false })}
                  className={`py-2 rounded-xl text-xs font-black border transition-all ${
                    !settings.useCustomRange && settings.digits === d
                      ? "bg-brand-600 text-white border-brand-600"
                      : "bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700"
                  }`}
                >
                  {d === 1
                    ? "خانة"
                    : d === 2
                    ? "خانتان"
                    : d === 6
                    ? "6+ خانات"
                    : `${d} خانات`}
                </button>
              ))}
            </div>
          </div>

          {/* Custom Range Toggle */}
          <div className="space-y-2">
            <label className="flex items-center gap-2 text-xs font-bold text-slate-700 dark:text-slate-200 cursor-pointer">
              <input
                type="checkbox"
                checked={settings.useCustomRange}
                onChange={(e) => patch({ useCustomRange: e.target.checked })}
                className="rounded accent-brand-600 w-4 h-4"
              />
              <span>تحديد نطاق أرقام مخصص (من — إلى)</span>
            </label>
            {settings.useCustomRange && (
              <div className="grid grid-cols-2 gap-3 pt-1">
                <div>
                  <span className="text-[11px] font-bold text-slate-500 block mb-1">أصغر رقم</span>
                  <input
                    type="number"
                    value={settings.minNumber}
                    onChange={(e) => patch({ minNumber: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-mono font-bold"
                  />
                </div>
                <div>
                  <span className="text-[11px] font-bold text-slate-500 block mb-1">أكبر رقم</span>
                  <input
                    type="number"
                    value={settings.maxNumber}
                    onChange={(e) => patch({ maxNumber: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-mono font-bold"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Terms Count */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-black text-slate-700 dark:text-slate-200">
                عدد الأرقام المتتابعة في المسألة
              </label>
              <span className="text-xs font-black text-brand-600 dark:text-brand-400">
                {settings.termsCount} أرقام
              </span>
            </div>
            <div className="flex flex-wrap gap-2 items-center">
              {TERMS_PRESETS.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => patch({ termsCount: t })}
                  className={`px-3 py-1.5 rounded-xl text-xs font-black border transition-all ${
                    settings.termsCount === t
                      ? "bg-indigo-600 text-white border-indigo-600"
                      : "bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700"
                  }`}
                >
                  {t}
                </button>
              ))}
              <div className="flex items-center gap-1.5 mr-auto">
                <span className="text-[11px] font-bold text-slate-500">مخصص:</span>
                <input
                  type="number"
                  min={3}
                  max={100}
                  value={settings.termsCount}
                  onChange={(e) =>
                    patch({ termsCount: Math.max(3, Math.min(100, Number(e.target.value) || 5)) })
                  }
                  className="w-16 px-2 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-mono font-bold text-center"
                />
              </div>
            </div>
          </div>

          {/* Operation Mode */}
          <div className="space-y-2">
            <label className="text-xs font-black text-slate-700 dark:text-slate-200 block">
              نوع العمليات الحسابية
            </label>
            <div className="grid grid-cols-2 gap-2">
              {(["addition", "subtraction", "add_sub", "mixed"] as DuelOperationMode[]).map((op) => (
                <button
                  key={op}
                  type="button"
                  onClick={() => patch({ operationMode: op })}
                  className={`px-3 py-2 rounded-xl text-xs font-black border transition-all ${
                    settings.operationMode === op
                      ? "bg-brand-600 text-white border-brand-600"
                      : "bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700"
                  }`}
                >
                  {DUEL_OPERATION_LABELS[op]}
                </button>
              ))}
            </div>
          </div>

          {/* Negatives Toggle */}
          <label className="flex items-center justify-between p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 cursor-pointer">
            <div className="text-xs font-bold text-slate-700 dark:text-slate-200">
              السماح بالأرقام والنواتج السالبة (موجب وسالب)
            </div>
            <input
              type="checkbox"
              checked={settings.allowNegatives}
              onChange={(e) => patch({ allowNegatives: e.target.checked })}
              className="w-4 h-4 accent-brand-600"
            />
          </label>
        </div>
      )}

      {/* TAB 2: Speed Settings */}
      {activeTab === "speed" && (
        <div className="space-y-4 p-4 rounded-2xl bg-slate-50/80 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-700/70">
          {/* Speed Mode */}
          <div className="space-y-2">
            <label className="text-xs font-black text-slate-700 dark:text-slate-200 block">
              نظام سرعة العرض
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {(
                [
                  { id: "fixed", label: "سرعة ثابتة" },
                  { id: "progressive", label: "سرعة تصاعدية ⚡" },
                  { id: "per_round", label: "سرعة مخصصة لكل جولة" },
                ] as { id: DuelSpeedMode; label: string }[]
              ).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => patch({ speedMode: m.id })}
                  className={`py-2.5 px-3 rounded-xl text-xs font-black border transition-all ${
                    settings.speedMode === m.id
                      ? "bg-amber-500 text-slate-950 border-amber-500"
                      : "bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700"
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          {/* Base Speed Presets + Custom */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-black text-slate-700 dark:text-slate-200">
                سرعة ظهور كل رقم (ثانية)
              </label>
              <span className="text-xs font-black text-amber-600 dark:text-amber-400">
                {settings.baseSpeedSeconds} ثانية
              </span>
            </div>
            <div className="flex flex-wrap gap-2 items-center">
              {SPEED_PRESETS.map((sp) => (
                <button
                  key={sp}
                  type="button"
                  onClick={() => patch({ baseSpeedSeconds: sp })}
                  className={`px-3 py-1.5 rounded-xl text-xs font-black border transition-all ${
                    settings.baseSpeedSeconds === sp
                      ? "bg-amber-500 text-slate-950 border-amber-500"
                      : "bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700"
                  }`}
                >
                  {sp}s
                </button>
              ))}
              <div className="flex items-center gap-1.5 mr-auto">
                <span className="text-[11px] font-bold text-slate-500">مخصص:</span>
                <input
                  type="number"
                  step="0.1"
                  min={0.2}
                  max={5}
                  value={settings.baseSpeedSeconds}
                  onChange={(e) =>
                    patch({
                      baseSpeedSeconds: Math.max(
                        0.2,
                        Math.min(5, Number(e.target.value) || 1)
                      ),
                    })
                  }
                  className="w-16 px-2 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-mono font-bold text-center"
                />
              </div>
            </div>
          </div>

          {settings.speedMode === "progressive" && (
            <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/60 space-y-2">
              <div className="flex items-center justify-between text-xs font-bold text-amber-900 dark:text-amber-200">
                <span>مقدار التسريع في كل جولة تالية</span>
                <span className="font-mono font-black">-{settings.progressiveStepSeconds}s</span>
              </div>
              <input
                type="range"
                min={0.05}
                max={0.5}
                step={0.05}
                value={settings.progressiveStepSeconds}
                onChange={(e) => patch({ progressiveStepSeconds: Number(e.target.value) })}
                className="w-full accent-amber-500"
              />
            </div>
          )}

          {settings.speedMode === "per_round" && (
            <div className="space-y-2">
              <div className="text-xs font-black text-slate-700 dark:text-slate-200">
                تحديد سرعة كل جولة (ثانية):
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {Array.from({ length: settings.roundsCount }).map((_, idx) => (
                  <div
                    key={idx}
                    className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 flex items-center justify-between gap-2"
                  >
                    <span className="text-xs font-bold text-slate-600 dark:text-slate-300">
                      الجولة {idx + 1}
                    </span>
                    <input
                      type="number"
                      step="0.1"
                      min={0.2}
                      max={5}
                      value={settings.perRoundSpeeds[idx] ?? settings.baseSpeedSeconds}
                      onChange={(e) => {
                        const nextSpeeds = [...settings.perRoundSpeeds];
                        nextSpeeds[idx] = Math.max(
                          0.2,
                          Math.min(5, Number(e.target.value) || settings.baseSpeedSeconds)
                        );
                        patch({ perRoundSpeeds: nextSpeeds });
                      }}
                      className="w-16 px-2 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-mono font-bold text-center"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Flash Visible vs Hidden Gap Info */}
          <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-300 flex items-center gap-2">
            <Sliders className="w-4 h-4 text-brand-600 shrink-0" />
            <span>
              يظهر كل رقم لمدة <strong>{Math.round(settings.flashVisibleRatio * 100)}%</strong> من الزمن ثم يختفي بفاصل بصري واضح قبل الرقم التالي لمنع التداخل.
            </span>
          </div>
        </div>
      )}

      {/* TAB 3: Rounds & Win Condition */}
      {activeTab === "rounds" && (
        <div className="space-y-4 p-4 rounded-2xl bg-slate-50/80 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-700/70">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-xs font-black text-slate-700 dark:text-slate-200 flex items-center gap-1">
                <Layers className="w-3.5 h-3.5 text-brand-600" />
                <span>عدد الجولات (1 - 10)</span>
              </label>
              <input
                type="number"
                min={1}
                max={10}
                value={settings.roundsCount}
                onChange={(e) =>
                  patch({ roundsCount: Math.max(1, Math.min(10, Number(e.target.value) || 3)) })
                }
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-mono font-bold text-center"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-black text-slate-700 dark:text-slate-200 flex items-center gap-1">
                <Hash className="w-3.5 h-3.5 text-indigo-600" />
                <span>عدد المسائل بكل جولة</span>
              </label>
              <input
                type="number"
                min={1}
                max={10}
                value={settings.problemsPerRound}
                onChange={(e) =>
                  patch({
                    problemsPerRound: Math.max(1, Math.min(10, Number(e.target.value) || 1)),
                  })
                }
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-mono font-bold text-center"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-black text-slate-700 dark:text-slate-200 flex items-center gap-1">
                <Timer className="w-3.5 h-3.5 text-emerald-600" />
                <span>مدة الإجابة (ثانية)</span>
              </label>
              <input
                type="number"
                min={5}
                max={60}
                value={settings.answerTimeoutSeconds}
                onChange={(e) =>
                  patch({
                    answerTimeoutSeconds: Math.max(
                      5,
                      Math.min(60, Number(e.target.value) || 15)
                    ),
                  })
                }
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-mono font-bold text-center"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-black text-slate-700 dark:text-slate-200 flex items-center gap-1">
                <Zap className="w-3.5 h-3.5 text-amber-500" />
                <span>وقت الاستعداد (ثانية)</span>
              </label>
              <input
                type="number"
                min={2}
                max={10}
                value={settings.prepSeconds}
                onChange={(e) =>
                  patch({
                    prepSeconds: Math.max(2, Math.min(10, Number(e.target.value) || 3)),
                  })
                }
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-mono font-bold text-center"
              />
            </div>
          </div>

          {/* Win Condition */}
          <div className="space-y-2">
            <label className="text-xs font-black text-slate-700 dark:text-slate-200 block">
              طريقة تحديد الفائز (مع جولة فاصلة تلقائية عند التعادل)
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => patch({ winCondition: "points" })}
                className={`py-2.5 px-3 rounded-xl text-xs font-black border transition-all ${
                  settings.winCondition === "points"
                    ? "bg-emerald-600 text-white border-emerald-600"
                    : "bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700"
                }`}
              >
                🏆 مجموع النقاط الأعلى
              </button>
              <button
                type="button"
                onClick={() => patch({ winCondition: "rounds" })}
                className={`py-2.5 px-3 rounded-xl text-xs font-black border transition-all ${
                  settings.winCondition === "rounds"
                    ? "bg-emerald-600 text-white border-emerald-600"
                    : "bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700"
                }`}
              >
                🎯 عدد الجولات الفائزة
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
