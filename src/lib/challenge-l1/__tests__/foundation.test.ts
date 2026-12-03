import test from "node:test";
import assert from "node:assert/strict";

import {
  CHALLENGE_L1_AXES,
  CHALLENGE_L1_TEMPLATES,
  CHALLENGE_L1_ASSETS,
  CHALLENGE_OPTION_IDS,
  EXAM_BLUEPRINT_L1,
  PUBLIC_EXAM_EXCLUDED_FIELDS,
  createDeterministicRng,
  computeQuestionFingerprints,
  canonicalSerialize,
  validateChallengeQuestion,
  toPublicExamQuestion,
  checkExamCoverage,
  runGeneratorQaHarness,
  type ChallengeQuestionInternal,
  type TemplateDefinition,
  type TemplateGeneratorModule,
} from "../index";

function makeValidSampleQuestion(seed = "seed-001"): ChallengeQuestionInternal {
  const options = [
    { id: "A" as const, labelAr: "4", canonicalValue: "4" },
    { id: "B" as const, labelAr: "5", canonicalValue: "5" },
    { id: "C" as const, labelAr: "6", canonicalValue: "6" },
    { id: "D" as const, labelAr: "7", canonicalValue: "7" },
    { id: "E" as const, labelAr: "8", canonicalValue: "8" },
  ];
  const promptAr = "ما العدد الذي إذا أضفنا له 3 نحصل على 5 + 4؟";
  const fp = computeQuestionFingerprints({
    templateId: "L1-NUM-02",
    scenarioId: "balance-basic",
    points: 3,
    mathParameters: { b: 3, c: 5, d: 4 },
    canonicalAnswer: "6",
    promptAr,
    optionCanonicalOrder: options.map((o) => o.canonicalValue),
  });

  return {
    id: `q_${seed}`,
    templateId: "L1-NUM-02",
    scenarioId: "balance-basic",
    level: 1,
    grades: [1, 2],
    axis: "NUM",
    difficulty: "easy",
    points: 3,
    type: "numeric-choice",
    prompt: { ar: promptAr },
    parameters: { b: 3, c: 5, d: 4 },
    visual: {
      component: "Balance",
      rendererVersion: "0.1.0",
      ariaLabelAr: "ميزان متعادل: في الكفة الأولى مجهول و3، وفي الثانية 5 و4",
      preserveLtrCoordinates: true,
      data: { left: ["?", 3], right: [5, 4] },
    },
    options,
    correctOptionId: "C",
    explanation: {
      summaryAr: "نجمع الطرف الأيمن 5 + 4 = 9 ثم نطرح 3 لنحصل على 6.",
      stepsAr: ["5 + 4 = 9", "9 - 3 = 6"],
      hintsAr: [
        "احسب مجموع الطرف الأيمن أولاً.",
        "ما العدد الذي نضيفه إلى 3 ليصبح الناتج 9؟",
        "اطرح 3 من 9 لتجد القيمة المجهولة.",
      ],
    },
    seed,
    version: "0.1.0",
    fingerprint: fp,
    status: "draft",
  };
}

test("Registry contains exact 8 axes, 40 unique templates (all draft), and valid 24-question Exam Blueprint", () => {
  assert.equal(CHALLENGE_L1_AXES.length, 8);
  assert.equal(CHALLENGE_L1_TEMPLATES.length, 40);

  const uniqueTemplateIds = new Set(CHALLENGE_L1_TEMPLATES.map((t) => t.id));
  assert.equal(uniqueTemplateIds.size, 40);

  // Verify exact counts per axis: NUM(5), VIS(6), SPA(6), MEA(4), PTH(5), LOG(5), TIM(4), COM(5)
  const countsByAxis: Record<string, number> = {};
  for (const tpl of CHALLENGE_L1_TEMPLATES) {
    countsByAxis[tpl.axis] = (countsByAxis[tpl.axis] || 0) + 1;
    assert.equal(tpl.status, "draft");
    assert.deepEqual(tpl.pointsApproved, []);
    assert.deepEqual(tpl.scenariosApproved, []);
  }
  assert.deepEqual(countsByAxis, {
    NUM: 5,
    VIS: 6,
    SPA: 6,
    MEA: 4,
    PTH: 5,
    LOG: 5,
    TIM: 4,
    COM: 5,
  });

  // Verify TIM IDs preserved per ARCHITECTURE.md
  const timIds = CHALLENGE_L1_TEMPLATES.filter((t) => t.axis === "TIM").map(
    (t) => t.id
  );
  assert.deepEqual(timIds, ["L1-TIM-01", "L1-TIM-02", "L1-TIM-03", "L1-TIM-04"]);

  // Verify Exam Blueprint invariants
  assert.equal(EXAM_BLUEPRINT_L1.questions, 24);
  assert.equal(EXAM_BLUEPRINT_L1.durationMinutes, 60);
  assert.equal(EXAM_BLUEPRINT_L1.maxScore, 96);
  assert.equal(EXAM_BLUEPRINT_L1.options, 5);
  assert.equal(EXAM_BLUEPRINT_L1.requireApprovedCoverage, true);
});

test("Asset registry contains exact 35 unique planned assets matching ASSET-REGISTRY.json", () => {
  assert.equal(CHALLENGE_L1_ASSETS.length, 35);
  const ids = new Set(CHALLENGE_L1_ASSETS.map((a) => a.id));
  assert.equal(ids.size, 35);
  for (const asset of CHALLENGE_L1_ASSETS) {
    assert.equal(asset.approved, false);
    assert.equal(asset.status, "planned");
    assert.ok(asset.labelAr.trim().length > 0);
  }
});

test("Deterministic PRNG and dual fingerprints are 100% reproducible across runs", () => {
  const rng1 = createDeterministicRng({
    seed: "alpha-42",
    version: "0.1.0",
    templateId: "L1-NUM-01",
    scenarioId: "default",
  });
  const rng2 = createDeterministicRng({
    seed: "alpha-42",
    version: "0.1.0",
    templateId: "L1-NUM-01",
    scenarioId: "default",
  });
  const rngDifferent = createDeterministicRng({
    seed: "alpha-43",
    version: "0.1.0",
    templateId: "L1-NUM-01",
    scenarioId: "default",
  });

  const seq1 = Array.from({ length: 20 }, () => rng1.int(1, 1000));
  const seq2 = Array.from({ length: 20 }, () => rng2.int(1, 1000));
  const seqDiff = Array.from({ length: 20 }, () => rngDifferent.int(1, 1000));

  assert.deepEqual(seq1, seq2);
  assert.notDeepEqual(seq1, seqDiff);

  // Key-order invariant serialization for math fingerprint
  assert.equal(
    canonicalSerialize({ b: 2, a: 1 }),
    canonicalSerialize({ a: 1, b: 2 })
  );

  // Same math params + different scenario => identical math fingerprint, different display fingerprint
  const fpA = computeQuestionFingerprints({
    templateId: "L1-NUM-02",
    scenarioId: "apples",
    points: 3,
    mathParameters: { b: 3, c: 5, d: 4 },
    canonicalAnswer: "6",
    promptAr: "سؤال التفاح",
    optionCanonicalOrder: ["4", "5", "6", "7", "8"],
  });
  const fpB = computeQuestionFingerprints({
    templateId: "L1-NUM-02",
    scenarioId: "cars",
    points: 3,
    mathParameters: { d: 4, c: 5, b: 3 },
    canonicalAnswer: "6",
    promptAr: "سؤال السيارات",
    optionCanonicalOrder: ["4", "5", "6", "7", "8"],
  });
  assert.equal(fpA.math, fpB.math);
  assert.notEqual(fpA.display, fpB.display);
});

test("Validator accepts valid question with independent solver and rejects contract violations", () => {
  const validQ = makeValidSampleQuestion();
  const independentSolver = (q: ChallengeQuestionInternal) => {
    const { b, c, d } = q.parameters as { b: number; c: number; d: number };
    const expected = String(c + d - b);
    return {
      expectedCanonicalAnswer: expected,
      matchingOptionIds: q.options
        .filter((o) => o.canonicalValue === expected)
        .map((o) => o.id),
    };
  };

  const pass = validateChallengeQuestion(validQ, independentSolver);
  assert.equal(pass.valid, true);
  assert.equal(pass.issues.length, 0);

  // Reject < 5 options
  const fourOpts = { ...validQ, options: validQ.options.slice(0, 4) };
  assert.equal(validateChallengeQuestion(fourOpts, independentSolver).valid, false);

  // Reject duplicate option labels/values
  const dupOpts = {
    ...validQ,
    options: validQ.options.map((o, idx) =>
      idx === 4 ? { ...o, labelAr: "6", canonicalValue: "6" } : o
    ),
  };
  const dupRes = validateChallengeQuestion(dupOpts, independentSolver);
  assert.equal(dupRes.valid, false);
  assert.ok(dupRes.issues.some((i) => i.code === "OPTION_LABEL_DUPLICATE"));

  // Reject NaN in prompt
  const nanPrompt = { ...validQ, prompt: { ar: "ما قيمة NaN + 2؟" } };
  assert.equal(validateChallengeQuestion(nanPrompt, independentSolver).valid, false);

  // Reject solver mismatch
  const wrongKey = { ...validQ, correctOptionId: "A" as const };
  const mismatchRes = validateChallengeQuestion(wrongKey, independentSolver);
  assert.equal(mismatchRes.valid, false);
  assert.ok(mismatchRes.issues.some((i) => i.code === "SOLVER_MISMATCH"));

  // Reject multiple valid options in independent solver
  const ambiguousSolver = () => ({
    expectedCanonicalAnswer: "6",
    matchingOptionIds: ["B" as const, "C" as const],
  });
  const ambigRes = validateChallengeQuestion(validQ, ambiguousSolver);
  assert.equal(ambigRes.valid, false);
  assert.ok(ambigRes.issues.some((i) => i.code === "SOLVER_NOT_UNIQUE"));
});

test("toPublicExamQuestion strictly strips correctOptionId, explanation, and seed (zero leakage)", () => {
  const internal = makeValidSampleQuestion("secret-exam-seed-999");
  const pub = toPublicExamQuestion(internal) as Record<string, unknown>;

  for (const field of PUBLIC_EXAM_EXCLUDED_FIELDS) {
    assert.equal(field in pub, false, `Expected "${field}" to be excluded`);
  }
  const serialized = JSON.stringify(pub);
  assert.equal(serialized.includes("secret-exam-seed-999"), false);
  assert.equal(serialized.includes("correctOptionId"), false);
  assert.equal(serialized.includes("hintsAr"), false);
});

test("checkExamCoverage rejects incomplete 8x3 coverage and passes only when all 24 cells are approved", () => {
  // Default registry has 0 approved templates => must NOT be ready, 24 missing cells
  const initialReport = checkExamCoverage(CHALLENGE_L1_TEMPLATES, EXAM_BLUEPRINT_L1);
  assert.equal(initialReport.isReady, false);
  assert.equal(initialReport.totalCells, 24);
  assert.equal(initialReport.coveredCells, 0);
  assert.equal(initialReport.missingCells.length, 24);

  // Approve 1 template per axis across [3, 4, 5] => all 24 cells covered
  const seenAxes = new Set<string>();
  const fullyApproved: TemplateDefinition[] = CHALLENGE_L1_TEMPLATES.map((t) => {
    if (!seenAxes.has(t.axis)) {
      seenAxes.add(t.axis);
      return {
        ...t,
        status: "approved",
        pointsApproved: [3, 4, 5],
        scenariosApproved: ["s1", "s2", "s3"],
      };
    }
    return t;
  });

  const readyReport = checkExamCoverage(fullyApproved, EXAM_BLUEPRINT_L1);
  assert.equal(readyReport.isReady, true);
  assert.equal(readyReport.coveredCells, 24);
  assert.equal(readyReport.missingCells.length, 0);
});

test("QA Harness executes 1,000 seeds on a synthetic deterministic module with balanced option positions", () => {
  const syntheticModule: TemplateGeneratorModule = {
    templateId: "L1-NUM-02",
    axis: "NUM",
    version: "0.1.0",
    supportedPoints: [3],
    scenarios: ["balance-basic"],
    generate: ({ seed, points, scenarioId = "balance-basic", version = "0.1.0" }) => {
      const rng = createDeterministicRng({
        seed,
        version,
        templateId: "L1-NUM-02",
        scenarioId,
      });
      const x = rng.int(2, 12);
      const b = rng.int(1, 8);
      const total = x + b;
      const c = rng.int(1, total - 1);
      const d = total - c;

      const distractorSet = new Set<number>([x]);
      for (const delta of [-2, -1, 1, 2, 3, -3, 4]) {
        if (distractorSet.size >= 5) break;
        const cand = x + delta;
        if (cand > 0) distractorSet.add(cand);
      }
      const shuffledNums = rng.shuffle(Array.from(distractorSet));
      const options = CHALLENGE_OPTION_IDS.map((id, idx) => ({
        id,
        labelAr: String(shuffledNums[idx]),
        canonicalValue: String(shuffledNums[idx]),
      }));
      const correctOpt = options.find((o) => o.canonicalValue === String(x))!;
      const promptAr = `إذا كان ? + ${b} = ${c} + ${d}، فما قيمة العلامة (?)؟`;

      return {
        id: `L1-NUM-02_${seed}`,
        templateId: "L1-NUM-02",
        scenarioId,
        level: 1,
        grades: [1, 2],
        axis: "NUM",
        difficulty: "easy",
        points,
        type: "numeric-choice",
        prompt: { ar: promptAr },
        parameters: { b, c, d },
        visual: {
          component: "Balance",
          rendererVersion: "0.1.0",
          ariaLabelAr: `ميزان متعادل بين طرفين: ? + ${b} و ${c} + ${d}`,
          preserveLtrCoordinates: true,
          data: { left: ["?", b], right: [c, d] },
        },
        options,
        correctOptionId: correctOpt.id,
        explanation: {
          summaryAr: `المجموع ${total}، وبما أن ${total} - ${b} = ${x} فإن الإجابة ${x}.`,
          stepsAr: [`${c} + ${d} = ${total}`, `${total} - ${b} = ${x}`],
          hintsAr: ["اجمع الطرف الأيمن أولاً.", "اطرح العدد المرافق للمجهول.", `الناتج هو ${total} - ${b}.`],
        },
        seed,
        version,
        fingerprint: computeQuestionFingerprints({
          templateId: "L1-NUM-02",
          scenarioId,
          points,
          mathParameters: { b, c, d },
          canonicalAnswer: String(x),
          promptAr,
          optionCanonicalOrder: options.map((o) => o.canonicalValue),
        }),
        status: "draft",
      };
    },
    solveIndependently: (q) => {
      const { b, c, d } = q.parameters as { b: number; c: number; d: number };
      const ans = String(c + d - b);
      return {
        expectedCanonicalAnswer: ans,
        matchingOptionIds: q.options
          .filter((o) => o.canonicalValue === ans)
          .map((o) => o.id),
      };
    },
  };

  const summary = runGeneratorQaHarness(syntheticModule, {
    points: 3,
    seedsCount: 1000,
  });

  assert.equal(summary.seedsTested, 1000);
  assert.equal(summary.passedCount, 1000);
  assert.equal(summary.failedCount, 0);
  assert.equal(summary.determinismPassed, true);
  assert.ok(summary.uniqueMathFingerprints > 200);
  // Every option position A..E should receive a healthy share (roughly ~200 out of 1000)
  for (const id of CHALLENGE_OPTION_IDS) {
    assert.ok(
      summary.optionDistribution[id] >= 140 && summary.optionDistribution[id] <= 260,
      `Option ${id} distribution out of balance: ${summary.optionDistribution[id]}`
    );
  }
});
