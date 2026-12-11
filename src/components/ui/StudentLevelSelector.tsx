"use client";

import React, { useMemo } from "react";
import { Layers, Check } from "lucide-react";

export type StudentLevelPlaceId =
  | "simple:units"
  | "simple:tens"
  | "simple:hundreds"
  | "complex_5:units"
  | "complex_5:tens"
  | "complex_5:hundreds"
  | "complex_10:units"
  | "complex_10:tens"
  | "complex_10:hundreds"
  | "mul:1x1"
  | "mul:2x2"
  | "mul:pro"
  | "div:mastery";

export interface StudentLevelCategory {
  id: "simple" | "complex_5" | "complex_10" | "mul" | "div";
  label: string;
  shortLabel: string;
  subtitle: string;
  badgeClass: string;
  places: Array<{
    id: StudentLevelPlaceId;
    label: string;
    legacyValue?: string;
  }>;
}

export const STUDENT_LEVEL_CATEGORIES: StudentLevelCategory[] = [
  {
    id: "simple",
    label: "جمع وطرح بسيط",
    shortLabel: "جمع وطرح بسيط",
    subtitle: "بدون مكملات",
    badgeClass: "bg-sky-100 text-sky-800 dark:bg-sky-950/70 dark:text-sky-300",
    places: [
      { id: "simple:units", label: "آحاد", legacyValue: "جمع وطرح بسيط — آحاد" },
      { id: "simple:tens", label: "عشرات", legacyValue: "جمع وطرح بسيط — عشرات" },
      { id: "simple:hundreds", label: "مئات", legacyValue: "جمع وطرح بسيط — مئات" },
    ],
  },
  {
    id: "complex_5",
    label: "مركب 5 (أصدقاء 5)",
    shortLabel: "مركب 5",
    subtitle: "المكمل الصغير",
    badgeClass: "bg-amber-100 text-amber-800 dark:bg-amber-950/70 dark:text-amber-300",
    places: [
      { id: "complex_5:units", label: "آحاد", legacyValue: "مركب 5 (أصدقاء 5) — آحاد" },
      { id: "complex_5:tens", label: "عشرات", legacyValue: "مركب 5 (أصدقاء 5) — عشرات" },
      { id: "complex_5:hundreds", label: "مئات", legacyValue: "مركب 5 (أصدقاء 5) — مئات" },
    ],
  },
  {
    id: "complex_10",
    label: "مركب 10 (أصدقاء 10)",
    shortLabel: "مركب 10",
    subtitle: "المكمل الكبير",
    badgeClass: "bg-purple-100 text-purple-800 dark:bg-purple-950/70 dark:text-purple-300",
    places: [
      { id: "complex_10:units", label: "آحاد", legacyValue: "مركب 10 (أصدقاء 10) — آحاد" },
      { id: "complex_10:tens", label: "عشرات", legacyValue: "مركب 10 (أصدقاء 10) — عشرات" },
      { id: "complex_10:hundreds", label: "مئات", legacyValue: "مركب 10 (أصدقاء 10) — مئات" },
    ],
  },
  {
    id: "mul",
    label: "الضرب",
    shortLabel: "الضرب",
    subtitle: "للمتمكنين",
    badgeClass: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300",
    places: [
      { id: "mul:1x1", label: "رقم × رقم" },
      { id: "mul:2x2", label: "رقمين × رقمين" },
      { id: "mul:pro", label: "محترف الضرب" },
    ],
  },
  {
    id: "div",
    label: "القسمة",
    shortLabel: "القسمة",
    subtitle: "للمتمكنين",
    badgeClass: "bg-rose-100 text-rose-800 dark:bg-rose-950/70 dark:text-rose-300",
    places: [{ id: "div:mastery", label: "متقن للقسمة" }],
  },
];

export const STUDENT_LEVEL_VALUES: string[] = STUDENT_LEVEL_CATEGORIES.flatMap((c) =>
  c.places.map((p) => p.legacyValue || `${c.shortLabel} (${p.label})`)
);

export function formatStudentLevels(selectedIds: Iterable<StudentLevelPlaceId>): string {
  const chosen = new Set(selectedIds);
  const parts: string[] = [];

  for (const cat of STUDENT_LEVEL_CATEGORIES) {
    const pickedLabels = cat.places
      .filter((p) => chosen.has(p.id))
      .map((p) => p.label);

    if (pickedLabels.length === 0) continue;

    if (cat.id === "div") {
      parts.push("القسمة");
    } else {
      parts.push(`${cat.shortLabel} (${pickedLabels.join("، ")})`);
    }
  }

  return parts.join(" | ");
}

export function parseStudentLevels(raw?: string | null): StudentLevelPlaceId[] {
  const val = String(raw || "").trim();
  if (!val) return [];

  const found = new Set<StudentLevelPlaceId>();

  // 1. Check legacy exact strings
  for (const cat of STUDENT_LEVEL_CATEGORIES) {
    for (const p of cat.places) {
      if (p.legacyValue && val === p.legacyValue) {
        found.add(p.id);
      }
    }
  }
  if (found.size > 0) return Array.from(found);

  // 2. Parse grouped multi-select segments ("جمع وطرح بسيط (آحاد، عشرات) | مركب 5 (عشرات) | القسمة")
  const segments = val
    .split("|")
    .map((s) => s.trim())
    .filter(Boolean);

  for (const seg of segments) {
    if (seg === "القسمة" || seg.includes("القسمة")) {
      found.add("div:mastery");
      continue;
    }

    const cat = STUDENT_LEVEL_CATEGORIES.find(
      (c) => seg.startsWith(c.shortLabel) || seg.startsWith(c.label)
    );
    if (!cat) continue;

    const innerMatch = seg.match(/\(([^)]+)\)/);
    const tokens = innerMatch
      ? innerMatch[1].split(/[،,]/).map((t) => t.trim())
      : [seg];

    for (const pl of cat.places) {
      if (tokens.some((tok) => tok === pl.label || seg.includes(pl.label))) {
        found.add(pl.id);
      }
    }
  }

  return Array.from(found);
}

export function isKnownStudentLevel(level?: string | null): boolean {
  return parseStudentLevels(level).length > 0;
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
  label = "مستوى الطالب (يمكن اختيار أكثر من خانة)",
}: StudentLevelSelectorProps) {
  const selectedSet = useMemo(() => new Set(parseStudentLevels(value)), [value]);

  const togglePlace = (id: StudentLevelPlaceId) => {
    const next = new Set(selectedSet);
    if (next.has(id)) {
      next.delete(id);
    } else {
      next.add(id);
    }
    onChange(formatStudentLevels(next));
  };

  return (
    <div className="space-y-2.5 p-3.5 sm:p-4 rounded-2xl bg-slate-50/90 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label className="text-xs font-black text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
          <Layers className="w-4 h-4 text-brand-600 dark:text-amber-400 shrink-0" />
          <span>
            {label} {required && <span className="text-rose-500">*</span>}
          </span>
        </label>

        {selectedSet.size > 0 ? (
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 text-[11px] font-black px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300">
              <Check className="w-3 h-3 shrink-0" />
              <span>تم تحديد {selectedSet.size}</span>
            </span>
            <button
              type="button"
              onClick={() => onChange("")}
              className="text-[11px] font-bold text-rose-600 dark:text-rose-400 hover:underline"
            >
              مسح
            </button>
          </div>
        ) : (
          <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
            اضغط على كل ما يتقنه الطالب
          </span>
        )}
      </div>

      <div className="space-y-2">
        {STUDENT_LEVEL_CATEGORIES.map((cat) => {
          const catHasSelection = cat.places.some((p) => selectedSet.has(p.id));
          return (
            <div
              key={cat.id}
              className={`p-2.5 sm:p-3 rounded-xl border transition-all flex flex-col gap-2 ${
                catHasSelection
                  ? "bg-white dark:bg-slate-900 border-brand-400 dark:border-brand-600 shadow-sm"
                  : "bg-white/75 dark:bg-slate-900/50 border-slate-200/80 dark:border-slate-700/80"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-black text-slate-900 dark:text-white">
                  {cat.label}
                </span>
                <span className={`px-2 py-0.5 rounded-lg text-[10px] font-black ${cat.badgeClass}`}>
                  {cat.subtitle}
                </span>
              </div>

              <div
                className={`grid gap-1.5 w-full ${
                  cat.places.length === 1
                    ? "grid-cols-1"
                    : "grid-cols-3"
                }`}
              >
                {cat.places.map((pl) => {
                  const active = selectedSet.has(pl.id);
                  return (
                    <button
                      key={pl.id}
                      type="button"
                      onClick={() => togglePlace(pl.id)}
                      aria-pressed={active}
                      className={`py-2 px-2 rounded-xl text-[11px] sm:text-xs font-black transition-all border inline-flex items-center justify-center gap-1 ${
                        active
                          ? "bg-brand-600 border-brand-600 text-white shadow-sm"
                          : "bg-slate-50 hover:bg-brand-50 dark:bg-slate-800 dark:hover:bg-slate-700 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200"
                      }`}
                    >
                      {active && <Check className="w-3.5 h-3.5 shrink-0" />}
                      <span>{pl.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {value && (
        <div className="pt-1 text-[11px] font-bold text-brand-700 dark:text-amber-300 leading-relaxed">
          الملخص المختار: <span className="font-black">{value}</span>
        </div>
      )}
    </div>
  );
}
