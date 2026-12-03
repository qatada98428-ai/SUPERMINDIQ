import test from "node:test";
import assert from "node:assert/strict";

import {
  CHALLENGE_OPTION_IDS,
  PUBLIC_EXAM_EXCLUDED_FIELDS,
  canonicalSerialize,
  toPublicExamQuestion,
  validateChallengeQuestion,
  type ChallengeOptionId,
  type ChallengePoints,
  type ChallengeQuestionInternal,
} from "../index";
import { isLocalDevPreviewAllowed } from "../dev-guard";
import {
  NUM_GENERATOR_MODULES,
  L1_NUM_01_MODULE,
  L1_NUM_02_MODULE,
  L1_NUM_03_MODULE,
  L1_NUM_04_MODULE,
  L1_NUM_05_MODULE,
} from "../generators/num";

const POINT_TIERS: readonly ChallengePoints[] = [3, 4, 5] as const;

/**
 * Verifies that visual payload matches mathematical parameters 1:1
 * AND never leaks hidden answers inside visual data.
 */
function assertVisualMatchesMathAndNoLeak(q: ChallengeQuestionInternal) {
  const data = q.visual.data;
  const serializedVisual = JSON.stringify(data);
  assert.equal(
    serializedVisual.includes("correctOptionId"),
    false,
    `${q.templateId}: visual data leaked correctOptionId`
  );

  if (q.templateId === "L1-NUM-01") {
    assert.equal(q.visual.component, "CountGroup");
    assert.equal(data.mode, "choice-groups");
    const groups = data.groups as { id: ChallengeOptionId; values: number[] }[];
    assert.equal(groups.length, 5);
    const paramGroups = q.parameters.groups as Record<ChallengeOptionId, number[]>;
    for (const g of groups) {
      assert.deepEqual(g.values, paramGroups[g.id]);
    }
  } else if (q.templateId === "L1-NUM-02") {
    const leftKnowns = q.parameters.leftKnowns as number[];
    const rightKnowns = q.parameters.rightKnowns as number[];
    if (q.visual.component === "Balance") {
      const leftItems = data.leftItems as { kind: string; value?: number }[];
      const rightItems = data.rightItems as { kind: string; value?: number }[];
      const visLeftKnowns = leftItems
        .filter((i) => i.kind === "known")
        .map((i) => i.value);
      const visRightKnowns = rightItems
        .filter((i) => i.kind === "known")
        .map((i) => i.value);
      assert.deepEqual(visLeftKnowns, leftKnowns);
      assert.deepEqual(visRightKnowns, rightKnowns);
    } else {
      assert.equal(q.visual.component, "CountGroup");
      assert.equal(data.mode, "equal-containers");
    }
  } else if (q.templateId === "L1-NUM-03") {
    assert.equal(q.visual.component, "CountGroup");
    assert.equal(data.mode, "sum-diff-bars");
    assert.equal(data.sum, q.parameters.sum);
    assert.equal(data.diff, q.parameters.diff);
    assert.equal("larger" in data, false);
    assert.equal("smaller" in data, false);
  } else if (q.templateId === "L1-NUM-04") {
    assert.equal(q.visual.component, "CountGroup");
    assert.equal(data.mode, "sharing-tray");
    assert.equal(data.totalItems, q.parameters.totalItems);
    assert.equal(data.containerCount, q.parameters.divisor);
    assert.equal("quotient" in data, false);
    assert.equal("remainder" in data, false);
  } else if (q.templateId === "L1-NUM-05") {
    assert.equal(q.visual.component, "CountGroup");
    assert.equal(data.mode, "two-group-legend");
    assert.equal(data.totalCount, q.parameters.totalCount);
    assert.equal(data.totalUnits, q.parameters.totalUnits);
    assert.equal((data.itemA as { units: number }).units, q.parameters.unitA);
    assert.equal((data.itemB as { units: number }).units, q.parameters.unitB);
    assert.equal("countA" in data, false);
    assert.equal("countB" in data, false);
  }
}

for (const mod of NUM_GENERATOR_MODULES) {
  test(`${mod.templateId}: 1,080 stratified seeds across all 3 scenarios & 3 difficulties (3/4/5 pts)`, () => {
    const scenarios = mod.scenarios;
    assert.equal(scenarios.length, 3, `${mod.templateId} must expose 3 scenarios`);

    const seedsPerCell = 120; // 120 × 3 scenarios × 3 point tiers = 1,080 seeds per template
    const mathFingerprints = new Set<string>();
    const displayFingerprints = new Set<string>();
    const optionDist: Record<ChallengeOptionId, number> = {
      A: 0,
      B: 0,
      C: 0,
      D: 0,
      E: 0,
    };

    let totalTested = 0;
    let exactZeroRemainderCount = 0;
    let nonZeroRemainderCount = 0;

    for (const scenarioId of scenarios) {
      for (const points of POINT_TIERS) {
        for (let i = 0; i < seedsPerCell; i++) {
          const seed = `qa-${mod.templateId}-${scenarioId}-p${points}-${i}`;
          const q = mod.generate({
            seed,
            points,
            scenarioId,
            version: mod.version,
          });
          totalTested++;

          // 1. Contract + Independent Solver Verification
          const val = validateChallengeQuestion(q, mod.solveIndependently);
          assert.equal(
            val.valid,
            true,
            `${mod.templateId} failed validation on seed=${seed}: ${JSON.stringify(val.issues)}`
          );

          // 2. Bilingual completeness & progressive hints quality
          assert.ok(q.prompt.en && q.prompt.en.trim().length > 10);
          assert.ok(q.explanation.summaryEn && q.explanation.summaryEn.trim().length > 5);
          assert.ok(q.explanation.stepsEn && q.explanation.stepsEn.length >= 2);
          assert.equal(q.explanation.hintsAr.length, 3);
          assert.equal(q.explanation.hintsEn?.length, 3);
          for (const opt of q.options) {
            assert.ok(opt.labelEn && opt.labelEn.trim().length > 0);
          }

          // 3. Visual-Math alignment + zero answer leakage in visual data
          assertVisualMatchesMathAndNoLeak(q);

          // 4. Determinism spot-check (first 15 per cell = 135 per template)
          if (i < 15) {
            const qRepeat = mod.generate({
              seed,
              points,
              scenarioId,
              version: mod.version,
            });
            assert.equal(
              canonicalSerialize(q),
              canonicalSerialize(qRepeat),
              `${mod.templateId} failed determinism on seed=${seed}`
            );
          }

          // 5. Security check on public exam payload (first 15 per cell)
          if (i < 15) {
            const opaqueId = `exam_q_opaque_${totalTested}`;
            const pub = toPublicExamQuestion(q, opaqueId) as Record<string, unknown>;
            assert.equal(pub.id, opaqueId);
            for (const forbidden of PUBLIC_EXAM_EXCLUDED_FIELDS) {
              assert.equal(forbidden in pub, false);
            }
            const pubStr = JSON.stringify(pub);
            assert.equal(pubStr.includes(seed), false);
          }

          // 6. Track NUM-04 remainder edge-case distribution
          if (mod.templateId === "L1-NUM-04") {
            const N = q.parameters.totalItems as number;
            const k = q.parameters.divisor as number;
            if (N % k === 0) exactZeroRemainderCount++;
            else nonZeroRemainderCount++;
          }

          mathFingerprints.add(q.fingerprint.math);
          displayFingerprints.add(q.fingerprint.display);
          optionDist[q.correctOptionId]++;
        }
      }
    }

    assert.equal(totalTested, 1080);

    // Ensure healthy diversity (not repetitive!)
    assert.ok(
      mathFingerprints.size >= 150,
      `${mod.templateId}: too few unique math fingerprints (${mathFingerprints.size})`
    );
    assert.ok(
      displayFingerprints.size >= 400,
      `${mod.templateId}: too few unique display fingerprints (${displayFingerprints.size})`
    );

    // Ensure balanced A..E answer distribution (expected ~216 each out of 1,080)
    for (const id of CHALLENGE_OPTION_IDS) {
      assert.ok(
        optionDist[id] >= 155 && optionDist[id] <= 280,
        `${mod.templateId}: unbalanced option ${id} count=${optionDist[id]}`
      );
    }

    // Explicitly assert L1-NUM-04 covered BOTH r=0 and r>0 substantially
    if (mod.templateId === "L1-NUM-04") {
      assert.ok(
        exactZeroRemainderCount >= 150,
        `L1-NUM-04 must test r=0 sufficiently (got ${exactZeroRemainderCount})`
      );
      assert.ok(
        nonZeroRemainderCount >= 700,
        `L1-NUM-04 must test r>0 sufficiently (got ${nonZeroRemainderCount})`
      );
    }

    console.log(
      `[QA-METRICS] ${mod.templateId} | tested=${totalTested} | uniqueMath=${mathFingerprints.size} | uniqueDisplay=${displayFingerprints.size} | dist=${JSON.stringify(optionDist)}${
        mod.templateId === "L1-NUM-04"
          ? ` | r0=${exactZeroRemainderCount} | rPos=${nonZeroRemainderCount}`
          : ""
      }`
    );
  });
}

test("Explicit mathematical edge-case checks across all 5 NUM independent solvers", () => {
  // 1) L1-NUM-01: boundary value === threshold must be REJECTED
  const q1 = L1_NUM_01_MODULE.generate({
    seed: "edge-num-01",
    points: 3,
    scenarioId: "apples-less-than",
  });
  const threshold = q1.parameters.threshold as number;
  const tamperedGroups = structuredClone(
    q1.parameters.groups as Record<ChallengeOptionId, number[]>
  );
  tamperedGroups[q1.correctOptionId][0] = threshold; // Violates strict '<'
  const tamperedQ1 = {
    ...q1,
    parameters: { ...q1.parameters, groups: tamperedGroups },
  };
  assert.equal(
    L1_NUM_01_MODULE.solveIndependently(tamperedQ1).matchingOptionIds.length,
    0
  );

  // 2) L1-NUM-02: negative or zero unknown rejected by solver
  const q2 = L1_NUM_02_MODULE.generate({ seed: "edge-num-02", points: 3 });
  const badQ2 = {
    ...q2,
    parameters: { unknownSide: "left", leftKnowns: [10], rightKnowns: [4, 4] },
  };
  assert.equal(
    L1_NUM_02_MODULE.solveIndependently(badQ2).matchingOptionIds.length,
    0
  );

  // 3) L1-NUM-03: mismatched parity (S=12, D=3 => (12+3)/2 = 7.5) rejected by solver
  const q3 = L1_NUM_03_MODULE.generate({ seed: "edge-num-03", points: 3 });
  const badQ3 = {
    ...q3,
    parameters: { sum: 12, diff: 3, target: "larger" },
  };
  assert.equal(
    L1_NUM_03_MODULE.solveIndependently(badQ3).matchingOptionIds.length,
    0
  );

  // 4) L1-NUM-04: explicit r = 0 test (12 shared into 4 => r = 0, q = 3, extra = 0)
  const q4 = L1_NUM_04_MODULE.generate({
    seed: "edge-num-04",
    points: 3,
    scenarioId: "fruit-sharing-remainder",
  });
  const exactDivQ4 = {
    ...q4,
    parameters: { totalItems: 12, divisor: 4, ask: "remainder" },
  };
  assert.equal(
    L1_NUM_04_MODULE.solveIndependently(exactDivQ4).expectedCanonicalAnswer,
    "0"
  );

  // 5) L1-NUM-05: a === b rejected, and x = 0 non-negative boundary accepted by solver
  const q5 = L1_NUM_05_MODULE.generate({ seed: "edge-num-05", points: 3 });
  const equalCoeffQ5 = {
    ...q5,
    parameters: { totalCount: 5, totalUnits: 10, unitA: 2, unitB: 2, askGroup: "A" },
  };
  assert.equal(
    L1_NUM_05_MODULE.solveIndependently(equalCoeffQ5).matchingOptionIds.length,
    0
  );

  const zeroBoundaryQ5 = {
    ...q5,
    parameters: { totalCount: 5, totalUnits: 10, unitA: 4, unitB: 2, askGroup: "A" },
  };
  assert.equal(
    L1_NUM_05_MODULE.solveIndependently(zeroBoundaryQ5).expectedCanonicalAnswer,
    "0"
  );
});

test("Dev Preview Guard strictly blocks Vercel & public production hosts", () => {
  const prevVercel = process.env.VERCEL;
  const prevNodeEnv = process.env.NODE_ENV;
  try {
    process.env.VERCEL = "1";
    assert.equal(isLocalDevPreviewAllowed("localhost:3000"), false);
    assert.equal(isLocalDevPreviewAllowed("supermindiq.com"), false);

    delete process.env.VERCEL;
    assert.equal(isLocalDevPreviewAllowed("localhost:3000"), true);
    assert.equal(isLocalDevPreviewAllowed("127.0.0.1:3000"), true);
    assert.equal(isLocalDevPreviewAllowed("supermindiq.com"), false);
  } finally {
    if (prevVercel !== undefined) process.env.VERCEL = prevVercel;
    else delete process.env.VERCEL;
    if (prevNodeEnv !== undefined) {
      (process.env as Record<string, string | undefined>).NODE_ENV = prevNodeEnv;
    }
  }
});
