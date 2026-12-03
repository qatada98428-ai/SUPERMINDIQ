/**
 * SUPER MIND CHALLENGE — Level 1
 * Independent Question Validator, Public Exam Sanitizer, Coverage Checker & QA Harness
 *
 * Enforces every contract rule in:
 * - 00-Architecture/QUESTION-CONTRACT.json
 * - 10-Competition/EXAM-BLUEPRINT.json
 * - 12-Quality-Assurance/QA.md
 */

import {
  CHALLENGE_OPTION_IDS,
  CHALLENGE_POINTS,
  PUBLIC_EXAM_EXCLUDED_FIELDS,
  type ChallengeOptionId,
  type ChallengePoints,
  type ChallengeQuestionInternal,
  type ChallengeQuestionPublic,
  type CoverageCell,
  type ExamBlueprint,
  type ExamCoverageReport,
  type IndependentSolverFn,
  type QaHarnessSummary,
  type TemplateDefinition,
  type TemplateGeneratorModule,
  type ValidationIssue,
  type ValidationResult,
  type VisualSpec,
} from "./types";
import { canonicalSerialize } from "./prng";
import { CHALLENGE_L1_TEMPLATES, EXAM_BLUEPRINT_L1 } from "./registry";

const VALID_STATUSES = new Set(["draft", "review", "approved", "disabled"]);

function isNonEmptyString(val: unknown): val is string {
  return typeof val === "string" && val.trim().length > 0;
}

function containsInvalidNumberToken(text: string): boolean {
  return /\b(NaN|Infinity|undefined)\b/.test(text);
}

/**
 * Validates that a VisualSpec is structurally well-formed and Fail-Closed safe.
 */
export function validateVisualSpec(visual: unknown): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  if (!visual || typeof visual !== "object") {
    issues.push({
      code: "VISUAL_MISSING",
      field: "visual",
      message: "VisualSpec object is required.",
    });
    return issues;
  }

  const v = visual as Partial<VisualSpec>;
  if (!isNonEmptyString(v.component)) {
    issues.push({
      code: "VISUAL_COMPONENT_MISSING",
      field: "visual.component",
      message: "VisualSpec.component must be a non-empty component name.",
    });
  }
  if (!isNonEmptyString(v.rendererVersion)) {
    issues.push({
      code: "VISUAL_VERSION_MISSING",
      field: "visual.rendererVersion",
      message: "VisualSpec.rendererVersion must be specified.",
    });
  }
  if (!isNonEmptyString(v.ariaLabelAr)) {
    issues.push({
      code: "VISUAL_ARIA_MISSING",
      field: "visual.ariaLabelAr",
      message: "Accessible Arabic description (givens only) is required.",
    });
  }
  if (v.preserveLtrCoordinates !== true) {
    issues.push({
      code: "VISUAL_LTR_REQUIRED",
      field: "visual.preserveLtrCoordinates",
      message: "Mathematical visual coordinates must preserve LTR orientation.",
    });
  }
  if (!v.data || typeof v.data !== "object" || Array.isArray(v.data)) {
    issues.push({
      code: "VISUAL_DATA_INVALID",
      field: "visual.data",
      message: "VisualSpec.data must be a validated plain object.",
    });
  }

  return issues;
}

/**
 * Validates a generated question against QUESTION-CONTRACT.json AND runs
 * the template's independent mathematical solver to prove unique correctness.
 */
export function validateChallengeQuestion(
  question: ChallengeQuestionInternal,
  independentSolver?: IndependentSolverFn
): ValidationResult {
  const issues: ValidationIssue[] = [];

  if (!isNonEmptyString(question.id)) {
    issues.push({ code: "ID_MISSING", field: "id", message: "Question id is required." });
  }
  if (!isNonEmptyString(question.templateId)) {
    issues.push({
      code: "TEMPLATE_ID_MISSING",
      field: "templateId",
      message: "templateId is required.",
    });
  }
  if (!isNonEmptyString(question.scenarioId)) {
    issues.push({
      code: "SCENARIO_ID_MISSING",
      field: "scenarioId",
      message: "scenarioId is required.",
    });
  }
  if (question.level !== 1) {
    issues.push({
      code: "LEVEL_INVALID",
      field: "level",
      message: `Level must be 1 for L1 scope, got ${String(question.level)}.`,
    });
  }
  if (
    !Array.isArray(question.grades) ||
    question.grades.length === 0 ||
    question.grades.some((g) => g !== 1 && g !== 2)
  ) {
    issues.push({
      code: "GRADES_INVALID",
      field: "grades",
      message: "Grades must be a non-empty subset of [1, 2].",
    });
  }
  if (!CHALLENGE_POINTS.includes(question.points)) {
    issues.push({
      code: "POINTS_INVALID",
      field: "points",
      message: `Points must be 3, 4, or 5, got ${String(question.points)}.`,
    });
  }
  if (!isNonEmptyString(question.prompt?.ar)) {
    issues.push({
      code: "PROMPT_MISSING",
      field: "prompt.ar",
      message: "Arabic prompt text is required.",
    });
  } else if (containsInvalidNumberToken(question.prompt.ar)) {
    issues.push({
      code: "PROMPT_CORRUPT_TOKEN",
      field: "prompt.ar",
      message: "Prompt contains NaN, Infinity, or undefined.",
    });
  }
  if (
    !question.parameters ||
    typeof question.parameters !== "object" ||
    Array.isArray(question.parameters)
  ) {
    issues.push({
      code: "PARAMETERS_INVALID",
      field: "parameters",
      message: "Structured parameters object is required.",
    });
  }

  // Visual validation (Fail-Closed)
  issues.push(...validateVisualSpec(question.visual));

  // Options validation: exactly 5 unique options (A..E)
  if (!Array.isArray(question.options) || question.options.length !== 5) {
    issues.push({
      code: "OPTIONS_COUNT_INVALID",
      field: "options",
      message: `Exactly 5 options are required, got ${Array.isArray(question.options) ? question.options.length : 0}.`,
    });
  } else {
    const seenIds = new Set<string>();
    const seenLabels = new Set<string>();
    const seenCanonicals = new Set<string>();

    for (let i = 0; i < question.options.length; i++) {
      const opt = question.options[i];
      if (!CHALLENGE_OPTION_IDS.includes(opt.id)) {
        issues.push({
          code: "OPTION_ID_INVALID",
          field: `options[${i}].id`,
          message: `Option id must be one of A..E, got ${String(opt.id)}.`,
        });
      } else if (seenIds.has(opt.id)) {
        issues.push({
          code: "OPTION_ID_DUPLICATE",
          field: `options[${i}].id`,
          message: `Duplicate option id: ${opt.id}.`,
        });
      } else {
        seenIds.add(opt.id);
      }

      if (!isNonEmptyString(opt.labelAr)) {
        issues.push({
          code: "OPTION_LABEL_EMPTY",
          field: `options[${i}].labelAr`,
          message: `Option ${opt.id} has empty labelAr.`,
        });
      } else {
        if (containsInvalidNumberToken(opt.labelAr)) {
          issues.push({
            code: "OPTION_CORRUPT_TOKEN",
            field: `options[${i}].labelAr`,
            message: `Option ${opt.id} contains NaN/Infinity/undefined.`,
          });
        }
        const normLabel = opt.labelAr.trim();
        if (seenLabels.has(normLabel)) {
          issues.push({
            code: "OPTION_LABEL_DUPLICATE",
            field: `options[${i}].labelAr`,
            message: `Duplicate option labelAr: "${normLabel}".`,
          });
        } else {
          seenLabels.add(normLabel);
        }
      }

      if (!isNonEmptyString(opt.canonicalValue)) {
        issues.push({
          code: "OPTION_CANONICAL_EMPTY",
          field: `options[${i}].canonicalValue`,
          message: `Option ${opt.id} must define canonicalValue.`,
        });
      } else {
        const normCanon = opt.canonicalValue.trim();
        if (seenCanonicals.has(normCanon)) {
          issues.push({
            code: "OPTION_CANONICAL_DUPLICATE",
            field: `options[${i}].canonicalValue`,
            message: `Duplicate canonicalValue: "${normCanon}".`,
          });
        } else {
          seenCanonicals.add(normCanon);
        }
      }

      if (opt.visual) {
        issues.push(...validateVisualSpec(opt.visual));
      }
    }

    if (!seenIds.has(question.correctOptionId)) {
      issues.push({
        code: "CORRECT_OPTION_NOT_FOUND",
        field: "correctOptionId",
        message: `correctOptionId "${question.correctOptionId}" not found in options.`,
      });
    }
  }

  // Explanation & 3 progressive hints
  if (!isNonEmptyString(question.explanation?.summaryAr)) {
    issues.push({
      code: "EXPLANATION_MISSING",
      field: "explanation.summaryAr",
      message: "Arabic explanation summary is required.",
    });
  }
  if (
    !Array.isArray(question.explanation?.stepsAr) ||
    question.explanation.stepsAr.length === 0
  ) {
    issues.push({
      code: "EXPLANATION_STEPS_MISSING",
      field: "explanation.stepsAr",
      message: "Step-by-step Arabic explanation is required.",
    });
  }
  if (
    !Array.isArray(question.explanation?.hintsAr) ||
    question.explanation.hintsAr.length !== 3 ||
    question.explanation.hintsAr.some((h) => !isNonEmptyString(h))
  ) {
    issues.push({
      code: "HINTS_INVALID",
      field: "explanation.hintsAr",
      message: "Exactly 3 non-empty progressive Arabic hints are required.",
    });
  }

  if (!isNonEmptyString(question.seed)) {
    issues.push({ code: "SEED_MISSING", field: "seed", message: "seed is required." });
  }
  if (!isNonEmptyString(question.version)) {
    issues.push({
      code: "VERSION_MISSING",
      field: "version",
      message: "version is required.",
    });
  }
  if (
    !isNonEmptyString(question.fingerprint?.math) ||
    !isNonEmptyString(question.fingerprint?.display)
  ) {
    issues.push({
      code: "FINGERPRINT_MISSING",
      field: "fingerprint",
      message: "Both math and display fingerprints are required.",
    });
  }
  if (!VALID_STATUSES.has(question.status)) {
    issues.push({
      code: "STATUS_INVALID",
      field: "status",
      message: `Invalid status "${String(question.status)}".`,
    });
  }

  // Independent solver verification (must confirm EXACTLY ONE matching option === correctOptionId)
  let solverResult = undefined;
  if (independentSolver && issues.length === 0) {
    solverResult = independentSolver(question);
    if (solverResult.matchingOptionIds.length !== 1) {
      issues.push({
        code: "SOLVER_NOT_UNIQUE",
        field: "options",
        message: `Independent solver found ${solverResult.matchingOptionIds.length} matching options (expected strictly 1).`,
      });
    } else if (solverResult.matchingOptionIds[0] !== question.correctOptionId) {
      issues.push({
        code: "SOLVER_MISMATCH",
        field: "correctOptionId",
        message: `Independent solver chose "${solverResult.matchingOptionIds[0]}" but question declared "${question.correctOptionId}".`,
      });
    }
  }

  return {
    valid: issues.length === 0,
    issues,
    solverResult,
  };
}

/**
 * Strips sensitive fields before sending a question to a browser in Exam Mode.
 * Enforces `publicExamExclude: ["correctOptionId", "explanation", "seed"]`
 * and assigns an independent opaque public ID so `seed` can never be derived
 * from client-visible identifiers or non-cryptographic hashes.
 */
export function toPublicExamQuestion(
  question: ChallengeQuestionInternal,
  opaquePublicId?: string
): ChallengeQuestionPublic {
  const {
    correctOptionId: _c,
    explanation: _e,
    seed: rawSeed,
    ...publicFields
  } = question;
  void _c;
  void _e;

  // Defensive clone to prevent accidental mutation or hidden references
  const sanitized = JSON.parse(
    JSON.stringify(publicFields)
  ) as ChallengeQuestionPublic;

  // Always replace internal id with an independent opaque public ID when provided,
  // or strip any seed substring defensively.
  if (opaquePublicId && opaquePublicId.trim().length > 0) {
    sanitized.id = opaquePublicId.trim();
  } else if (rawSeed && rawSeed.trim().length > 0 && sanitized.id.includes(rawSeed)) {
    sanitized.id = `exam_q_${sanitized.templateId.toLowerCase()}_${sanitized.points}`;
  }

  for (const forbidden of PUBLIC_EXAM_EXCLUDED_FIELDS) {
    if (forbidden in (sanitized as Record<string, unknown>)) {
      throw new Error(
        `Security invariant violated: forbidden field "${forbidden}" leaked into public exam payload.`
      );
    }
  }

  // Final runtime guard against seed leakage anywhere in serialized public payload
  if (rawSeed && rawSeed.trim().length >= 6) {
    const serialized = JSON.stringify(sanitized);
    if (serialized.includes(rawSeed)) {
      throw new Error(
        "Security invariant violated: raw seed value leaked inside public exam payload."
      );
    }
  }

  return sanitized;
}

/**
 * Checks whether all 24 (axis × points) cells required by EXAM-BLUEPRINT.json
 * have at least one approved template before allowing an official exam attempt.
 * Fails loudly with exact missing cells — never silently downgrades quality.
 */
export function checkExamCoverage(
  templates: readonly TemplateDefinition[] = CHALLENGE_L1_TEMPLATES,
  blueprint: ExamBlueprint = EXAM_BLUEPRINT_L1
): ExamCoverageReport {
  const cells: CoverageCell[] = [];
  const missingCells: CoverageCell[] = [];

  for (const axis of blueprint.axes) {
    for (const points of CHALLENGE_POINTS) {
      const needed = blueprint.perAxis[points] ?? 0;
      if (needed <= 0) continue;

      const approvedTemplateIds = templates
        .filter(
          (t) =>
            t.axis === axis &&
            t.status === "approved" &&
            t.pointsApproved.includes(points)
        )
        .map((t) => t.id);

      const cell: CoverageCell = { axis, points, approvedTemplateIds };
      cells.push(cell);
      if (approvedTemplateIds.length === 0) {
        missingCells.push(cell);
      }
    }
  }

  return {
    isReady: missingCells.length === 0,
    totalCells: cells.length,
    coveredCells: cells.length - missingCells.length,
    missingCells,
    cells,
  };
}

/**
 * Reusable QA Gate Runner (QA.md):
 * Runs `seedsCount` (default 1,000) deterministic seeds against a template generator
 * + its independent solver, verifying determinism, uniqueness, and option balance.
 */
export function runGeneratorQaHarness(
  generatorModule: TemplateGeneratorModule,
  options: {
    points: ChallengePoints;
    seedsCount?: number;
    seedPrefix?: string;
    scenarioId?: string;
  }
): QaHarnessSummary {
  const seedsCount = options.seedsCount ?? 1000;
  const seedPrefix = options.seedPrefix ?? `${generatorModule.templateId}-p${options.points}`;
  const optionDistribution: Record<ChallengeOptionId, number> = {
    A: 0,
    B: 0,
    C: 0,
    D: 0,
    E: 0,
  };
  const mathSet = new Set<string>();
  const displaySet = new Set<string>();
  const sampleFailures: { seed: string; issues: ValidationIssue[] }[] = [];

  let passedCount = 0;
  let failedCount = 0;
  let determinismPassed = true;

  for (let i = 0; i < seedsCount; i++) {
    const seed = `${seedPrefix}-${i}`;
    const q1 = generatorModule.generate({
      seed,
      points: options.points,
      scenarioId: options.scenarioId,
      version: generatorModule.version,
    });

    // Determinism check on first 25 seeds
    if (i < 25) {
      const q2 = generatorModule.generate({
        seed,
        points: options.points,
        scenarioId: options.scenarioId,
        version: generatorModule.version,
      });
      if (canonicalSerialize(q1) !== canonicalSerialize(q2)) {
        determinismPassed = false;
      }
    }

    const res = validateChallengeQuestion(q1, generatorModule.solveIndependently);
    if (res.valid) {
      passedCount++;
      mathSet.add(q1.fingerprint.math);
      displaySet.add(q1.fingerprint.display);
      optionDistribution[q1.correctOptionId]++;
    } else {
      failedCount++;
      if (sampleFailures.length < 10) {
        sampleFailures.push({ seed, issues: res.issues });
      }
    }
  }

  return {
    templateId: generatorModule.templateId,
    points: options.points,
    seedsTested: seedsCount,
    passedCount,
    failedCount,
    determinismPassed,
    uniqueMathFingerprints: mathSet.size,
    uniqueDisplayFingerprints: displaySet.size,
    optionDistribution,
    sampleFailures,
  };
}
