"use client";

import React from "react";
import type { VisualSpec } from "@/lib/challenge-l1/types";
import { VisualSceneShell } from "./VisualSceneShell";
import { BalanceScene, isValidBalanceSceneData } from "./BalanceScene";
import { CountGroupScene, isValidCountGroupData } from "./CountGroupScene";
import { AlertTriangle } from "lucide-react";

export interface VisualSceneRendererProps {
  visual: VisualSpec;
  lang?: "ar" | "en";
  className?: string;
}

/**
 * Central Fail-Closed Visual Dispatcher for SUPER MIND CHALLENGE L1.
 * Rejects malformed or mismatched scene data rather than showing misleading math.
 */
export function VisualSceneRenderer({
  visual,
  lang = "ar",
  className = "",
}: VisualSceneRendererProps) {
  const renderInner = () => {
    if (visual.component === "Balance") {
      if (!isValidBalanceSceneData(visual.data)) {
        return <InvalidVisualNotice />;
      }
      return <BalanceScene data={visual.data} lang={lang} />;
    }

    if (visual.component === "CountGroup") {
      if (!isValidCountGroupData(visual.data)) {
        return <InvalidVisualNotice />;
      }
      return <CountGroupScene data={visual.data} lang={lang} />;
    }

    return <InvalidVisualNotice />;
  };

  return (
    <VisualSceneShell visual={visual} className={className}>
      {renderInner()}
    </VisualSceneShell>
  );
}

function InvalidVisualNotice() {
  return (
    <div
      role="alert"
      dir="rtl"
      className="flex items-center gap-2 text-rose-700 dark:text-rose-300 text-xs font-bold py-4"
    >
      <AlertTriangle className="w-4 h-4 shrink-0" />
      <span>تعذر التحقق من معاملات المشهد البصري.</span>
    </div>
  );
}
