/**
 * SUPER MIND CHALLENGE — Level 1
 * Deterministic PRNG & Dual Fingerprinting Engine (Batch 1 — Foundation)
 *
 * Guarantees identical generation across server, browser, and QA harness
 * given the same (seed, version, templateId, scenarioId).
 */

import type { QuestionFingerprint } from "./types";

/**
 * Deterministic 32-bit FNV-1a hash (pure JS, zero external dependencies).
 */
export function fnv1a32(input: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

/**
 * Deterministic 64-bit-style hex digest built from two salted FNV-1a passes
 * (16 lowercase hex chars, pure JS, synchronous on client & server).
 */
export function deterministicHashHex(input: string): string {
  const h1 = fnv1a32(`smc-l1-a::${input}`).toString(16).padStart(8, "0");
  const h2 = fnv1a32(`smc-l1-b::${input.length}::${input}`)
    .toString(16)
    .padStart(8, "0");
  return `${h1}${h2}`;
}

/**
 * Canonical JSON serialization with recursively sorted object keys
 * so equivalent parameter objects always yield the exact same hash.
 */
export function canonicalSerialize(value: unknown): string {
  if (value === null) return "null";
  if (typeof value === "undefined") return "undefined";
  if (typeof value === "number") {
    if (!Number.isFinite(value)) return `"__NON_FINITE_${String(value)}__"`;
    return Object.is(value, -0) ? "0" : String(value);
  }
  if (typeof value === "boolean") return value ? "true" : "false";
  if (typeof value === "string") return JSON.stringify(value);
  if (Array.isArray(value)) {
    return `[${value.map((item) => canonicalSerialize(item)).join(",")}]`;
  }
  if (typeof value === "object") {
    const obj = value as Record<string, unknown>;
    const keys = Object.keys(obj).sort();
    const entries = keys.map(
      (k) => `${JSON.stringify(k)}:${canonicalSerialize(obj[k])}`
    );
    return `{${entries.join(",")}}`;
  }
  return JSON.stringify(String(value));
}

export interface DeterministicRng {
  /** Returns float in [0, 1) */
  next: () => number;
  /** Returns integer in [min, max] inclusive */
  int: (min: number, max: number) => number;
  /** Returns true with probability p (default 0.5) */
  bool: (p?: number) => boolean;
  /** Picks one item uniformly from a non-empty readonly array */
  pick: <T>(items: readonly T[]) => T;
  /** Returns a new Fisher-Yates shuffled copy without mutating input */
  shuffle: <T>(items: readonly T[]) => T[];
  /** Picks k distinct items from a readonly array */
  sample: <T>(items: readonly T[], k: number) => T[];
}

/**
 * Mulberry32 deterministic PRNG seeded from composite key:
 * (seed + version + templateId + scenarioId).
 */
export function createDeterministicRng(parts: {
  seed: string;
  version: string;
  templateId: string;
  scenarioId: string;
}): DeterministicRng {
  const composite = `${parts.templateId}|${parts.version}|${parts.scenarioId}|${parts.seed}`;
  let state = fnv1a32(composite) || 0x6d2b79f5;

  const next = (): number => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

  const int = (min: number, max: number): number => {
    const lo = Math.ceil(Math.min(min, max));
    const hi = Math.floor(Math.max(min, max));
    return Math.floor(next() * (hi - lo + 1)) + lo;
  };

  const bool = (p = 0.5): boolean => next() < p;

  const pick = <T>(items: readonly T[]): T => {
    if (items.length === 0) {
      throw new Error("createDeterministicRng.pick called with empty array");
    }
    return items[Math.floor(next() * items.length)];
  };

  const shuffle = <T>(items: readonly T[]): T[] => {
    const copy = [...items];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(next() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  };

  const sample = <T>(items: readonly T[], k: number): T[] => {
    if (k < 0 || k > items.length) {
      throw new Error(
        `createDeterministicRng.sample invalid k=${k} for length=${items.length}`
      );
    }
    return shuffle(items).slice(0, k);
  };

  return { next, int, bool, pick, shuffle, sample };
}

/**
 * Computes dual fingerprints (ARCHITECTURE.md):
 * - math: depends ONLY on templateId + normalized mathematical parameters + canonical answer
 * - display: depends on templateId + scenarioId + prompt + visual + ordered options
 */
export function computeQuestionFingerprints(input: {
  templateId: string;
  scenarioId: string;
  points: number;
  mathParameters: Record<string, unknown>;
  canonicalAnswer: string;
  promptAr: string;
  optionCanonicalOrder: string[];
}): QuestionFingerprint {
  const mathPayload = canonicalSerialize({
    t: input.templateId,
    p: input.points,
    m: input.mathParameters,
    a: input.canonicalAnswer,
  });

  const displayPayload = canonicalSerialize({
    t: input.templateId,
    s: input.scenarioId,
    q: input.promptAr,
    o: input.optionCanonicalOrder,
  });

  return {
    math: `m_${deterministicHashHex(mathPayload)}`,
    display: `d_${deterministicHashHex(displayPayload)}`,
  };
}
