"use client";

import React from "react";
import { Layers, CheckCircle2 } from "lucide-react";

export interface StudentLevelCategory {
  id: "simple" | "complex_5" | "complex_10";
  label: string;
  subtitle: string;
  badgeClass: string;
  places: Array<{ id: "units" | "tens" | "hundreds"; label: string; value: string }>;
}

export const STUDENT_LEVEL_CATEGORIES: StudentLevelCategory[] = [
  {
    id: "simple",
    label: "جمع وطرح بسيط",
    subtitle: "بدون مكملات",
    badgeClass: "bg-sky-100 text-sky-800 dark:bg-sky-950/70 dark:text-sky-300",
    places: [
      { id: "units", label: "آحاد", value: "جمع وطرح بسيط — آحاد" },
      { id: "tens", label: "عشرات", value: "جمع وطرح بسيط — عشرات" },
      { id: "hundreds", label: "مئات", value: "جمع وطرح بسيط — مئات" },
    ],
  },
  {
    id: "complex_5",
    label: "مركب 5 (أصدقاء 5)",
    subtitle: "المكمل الصغير",
    badgeClass: "bg-amber-100 text-amber-800 dark:bg-amber-950/70 dark:text-amber-300",
    places: [
      { id: "units", label: "آحاد", value: "مركب 5 (أصدقاء 5) — آحاد" },
      { id: "tens", label: "عشرات", value: "مركب 5 (أصدقاء 5) — عشرات" },
      { id: "hundreds", label: "مئات", value: "مركب 5 (أصدقاء 5) — مئات" },
    ],
  },
  {
    id: "complex_10",
    label: "مركب 10 (أصدقاء 10)",
    subtitle: "المكمل الكبير",
    badgeClass: "bg-purple-100 text-purple-800 dark:bg-purple-950/70 dark:text-purple-300",
    places: [
      { id: "units", label: "آحاد", value: "مركب 10 (أصدقاء 10) — آحاد" },
      { id: "tens", label: "عشرات", value: "مركب 10 (أصدقاء 10) — عشرات" },
      { id: "hundreds", label: "مئات", value: "مركب 10 (أصدقاء 10) — مئات" },
    ],
  },
];

export const STUDENT_LEVEL_VALUES: string[] = STUDENT_LEVEL_CATEGORIES.flatMap((c) =>
  c.places.map((p) => p.value)
);

export function isKnownStudentLevel(level?: string | null): boolean {
  return Boolean(level && STUDENT_LEVEL_VALUES.includes(level.trim()));
}

interface StudentLevelSelectorProps {
  value: string;
  onChange: (levelValue: string) => void;
  required?: boolean;
  label?: string;
}

export default function StudentLevelSelector({
  value,
  onChange,
  required = false,
  label = "مستوى الطالب في الحساب الذهني",
}: StudentLevelSelectorProps) {
  return (
    <div className="space-y-2.5 p-3.5 sm:p-4 rounded-2xl bg-slate-50/90 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label className="text-xs font-black text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
          <Layers className="w-4 h-4 text-brand-600 dark:text-amber-400 shrink-0" />
          <span>
            {label} {required && <span className="text-rose-500">*</span>}
          </span>
        </label>

        {value ? (
          <span className="inline-flex items-center gap-1 text-[11px] font-black px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300">
            <CheckCircle2 className="w-3 h-3 shrink-0" />
            <span>{value}</span>
          </span>
        ) : (
          <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
            اختر القاعدة والمرتبة
          </span>
        )}
      </div>

      <div className="space-y-2">
        {STUDENT_LEVEL_CATEGORIES.map((cat) => {
          const catSelected = cat.places.some((p) => p.value === value);
          return (
            <div
              key={cat.id}
              className={`p-2.5 sm:p-3 rounded-xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 ${
                catSelected
                  ? "bg-white dark:bg-slate-900 border-brand-400 dark:border-brand-600 shadow-sm"
                  : "bg-white/75 dark:bg-slate-900/50 border-slate-200/80 dark:border-slate-700/80"
              }`}
            >
              <div className="flex items-center gap-2">
                <span className={`px-2 py-0.5 rounded-lg text-[10px] font-black ${cat.badgeClass}`}>
                  {cat.subtitle}
                </span>
                <span className="text-xs font-black text-slate-900 dark:text-white">
                  {cat.label}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-1.5 sm:w-56 shrink-0">
                {cat.places.map((pl) => {
                  const active = value === pl.value;
                  return (
                    <button
                      key={pl.value}
                      type="button"
                      onClick={() => onChange(pl.value)}
                      aria-pressed={active}
                      className={`py-1.5 px-2.5 rounded-lg text-xs font-black transition-all border ${
                        active
                          ? "bg-brand-600 border-brand-600 text-white shadow-sm scale-[1.02]"
                          : "bg-slate-50 hover:bg-brand-50 dark:bg-slate-800 dark:hover:bg-slate-700 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200"
                      }`}
                    >
                      {pl.label}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
