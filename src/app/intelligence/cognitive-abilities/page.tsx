"use client";

import React, { useState } from "react";
import { IntelligenceSectionLayout } from "@/components/intelligence/IntelligenceSectionLayout";
import { CognitiveGamePlayer } from "@/components/intelligence/CognitiveGamePlayer";

export default function CognitiveAbilitiesPage() {
  const [focusedMode, setFocusedMode] = useState(false);

  return (
    <IntelligenceSectionLayout
      slug="cognitive-abilities"
      compactMode={focusedMode}
    >
      <CognitiveGamePlayer onFocusedChange={setFocusedMode} />
    </IntelligenceSectionLayout>
  );
}
