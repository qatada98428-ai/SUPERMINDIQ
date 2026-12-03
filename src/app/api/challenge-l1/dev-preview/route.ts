import { NextRequest, NextResponse } from "next/server";
import crypto from "node:crypto";
import { isLocalDevPreviewAllowed } from "@/lib/challenge-l1/dev-guard";
import {
  getNumGeneratorById,
  NUM_SCENARIOS_BY_TEMPLATE,
} from "@/lib/challenge-l1/generators/num";
import {
  toPublicExamQuestion,
  validateChallengeQuestion,
} from "@/lib/challenge-l1/validator";
import { getTemplateById } from "@/lib/challenge-l1/registry";
import type { ChallengeOptionId, ChallengePoints } from "@/lib/challenge-l1/types";

export const dynamic = "force-dynamic";

function parsePoints(raw: string | null): ChallengePoints {
  if (raw === "4") return 4;
  if (raw === "5") return 5;
  return 3;
}

/**
 * Local-dev-only preview API for SUPER MIND CHALLENGE L1 (Batch 2 — NUM).
 * Returns HTTP 404 on Vercel / production hosts so internal solvers and
 * answers are never exposed to production users.
 */
export async function GET(req: NextRequest) {
  const host = req.headers.get("host");
  if (!isLocalDevPreviewAllowed(host)) {
    return NextResponse.json({ error: "Not Found" }, { status: 404 });
  }

  const sp = req.nextUrl.searchParams;
  const templateId = sp.get("templateId") || "L1-NUM-01";
  const points = parsePoints(sp.get("points"));
  const scenarioId = sp.get("scenarioId") || undefined;
  const seed = sp.get("seed")?.trim() || `dev-${crypto.randomBytes(4).toString("hex")}`;
  const mode = sp.get("mode") === "exam-public" ? "exam-public" : "practice";

  const mod = getNumGeneratorById(templateId);
  if (!mod) {
    return NextResponse.json(
      { error: `Unknown NUM templateId: ${templateId}` },
      { status: 400 }
    );
  }

  const question = mod.generate({
    seed,
    points,
    scenarioId,
    version: mod.version,
  });

  const validation = validateChallengeQuestion(question, mod.solveIndependently);
  // Independent opaque public ID (cryptographically random, never derived from seed)
  const opaquePublicId = `exam_q_${crypto.randomBytes(8).toString("hex")}`;
  const publicExamQuestion = toPublicExamQuestion(question, opaquePublicId);

  // Strict competition-public mode: return ONLY the sanitized public exam payload
  if (mode === "exam-public") {
    return NextResponse.json(
      {
        mode: "exam-public",
        question: publicExamQuestion,
      },
      { status: 200, headers: { "Cache-Control": "no-store, max-age=0" } }
    );
  }

  // Practice preview mode (local dev only): separates public question, hints, and dev QA metadata
  const tplMeta = getTemplateById(templateId);
  return NextResponse.json(
    {
      mode: "practice",
      question: publicExamQuestion,
      practiceMeta: {
        seed,
        templateNameAr: tplMeta?.nameAr || templateId,
        ruleAr: tplMeta?.ruleAr || "",
        scenarios: NUM_SCENARIOS_BY_TEMPLATE[templateId] || [],
        hintsAr: question.explanation.hintsAr,
        hintsEn: question.explanation.hintsEn || question.explanation.hintsAr,
      },
      qaInspector: {
        valid: validation.valid,
        issues: validation.issues,
        solverMatchingOptionIds: validation.solverResult?.matchingOptionIds || [],
        solverNotes: validation.solverResult?.notes || "",
        mathFingerprint: question.fingerprint.math,
        displayFingerprint: question.fingerprint.display,
        version: question.version,
      },
    },
    { status: 200, headers: { "Cache-Control": "no-store, max-age=0" } }
  );
}

/**
 * Server-side answer verification for local dev practice preview.
 * Keeps correctOptionId & full explanation strictly server-side until submitted.
 */
export async function POST(req: NextRequest) {
  const host = req.headers.get("host");
  if (!isLocalDevPreviewAllowed(host)) {
    return NextResponse.json({ error: "Not Found" }, { status: 404 });
  }

  try {
    const body = (await req.json()) as {
      templateId?: string;
      scenarioId?: string;
      points?: ChallengePoints;
      seed?: string;
      selectedOptionId?: ChallengeOptionId;
    };

    const templateId = body.templateId || "L1-NUM-01";
    const mod = getNumGeneratorById(templateId);
    if (!mod || !body.seed || !body.selectedOptionId) {
      return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
    }

    const question = mod.generate({
      seed: body.seed,
      points: body.points === 4 || body.points === 5 ? body.points : 3,
      scenarioId: body.scenarioId,
      version: mod.version,
    });

    const isCorrect = body.selectedOptionId === question.correctOptionId;

    return NextResponse.json(
      {
        isCorrect,
        selectedOptionId: body.selectedOptionId,
        correctOptionId: question.correctOptionId,
        explanation: question.explanation,
      },
      { status: 200, headers: { "Cache-Control": "no-store, max-age=0" } }
    );
  } catch {
    return NextResponse.json({ error: "Failed to verify answer" }, { status: 400 });
  }
}
