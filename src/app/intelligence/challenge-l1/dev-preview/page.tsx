import React from "react";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { isLocalDevPreviewAllowed } from "@/lib/challenge-l1/dev-guard";
import { CHALLENGE_L1_TEMPLATES } from "@/lib/challenge-l1/registry";
import { NUM_SCENARIOS_BY_TEMPLATE } from "@/lib/challenge-l1/generators/num";
import NumDevPreviewClient from "@/components/challenge-l1/dev/NumDevPreviewClient";

export const dynamic = "force-dynamic";

/**
 * Isolated Local Development Preview Route for SUPER MIND CHALLENGE L1 (Batch 2 — NUM).
 * - NOT linked anywhere in platform navigation.
 * - Returns HTTP 404 (notFound) automatically in Vercel / production hosts.
 */
export default function ChallengeL1DevPreviewPage() {
  const host = headers().get("host");
  if (!isLocalDevPreviewAllowed(host)) {
    notFound();
  }

  const numTemplates = CHALLENGE_L1_TEMPLATES.filter((t) => t.axis === "NUM").map(
    (t) => ({
      id: t.id,
      nameAr: t.nameAr,
      ruleAr: t.ruleAr,
      scenarios: NUM_SCENARIOS_BY_TEMPLATE[t.id] || [],
    })
  );

  return <NumDevPreviewClient templates={numTemplates} />;
}
