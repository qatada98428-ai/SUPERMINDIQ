/**
 * SUPER MIND DUEL — Deterministic Flash-Anzan Duel Engine
 * Shared by server (authoritative generation & grading) and client (synchronized playback & display).
 */

import { ArithmeticLevel, generateFlashAnzanSeries } from "./soroban-engine";

export type DuelOperationMode = "addition" | "subtraction" | "add_sub" | "mixed";
export type DuelDifficulty = "easy" | "medium" | "hard" | "pro";
export type DuelSpeedMode = "fixed" | "per_round" | "progressive";
export type DuelWinCondition = "points" | "rounds";
export type DuelRuleSystem = "soroban" | "custom";
export type DuelAnswerMode = "typing" | "choices";
export type DuelChoicesCount = 2 | 3 | 4 | 5;
export type DuelMatchStatus =
  | "waiting"
  | "ready"
  | "in_progress"
  | "tiebreaker"
  | "completed"
  | "cancelled";

export interface DuelSettings {
  // 1. Rules & Numbers configuration
  ruleSystem: DuelRuleSystem;
  sorobanLevel: ArithmeticLevel;
  targetRules: number[];
  digits: number; // 1, 2, 3, 4, 5, 6
  useCustomRange: boolean;
  minNumber: number;
  maxNumber: number;
  allowNegatives: boolean;
  termsCount: number; // 5, 10, 15, 20, 30, 50 or custom (3..100)
  operationMode: DuelOperationMode;
  difficulty: DuelDifficulty;

  // 2. Speed configuration
  speedMode: DuelSpeedMode;
  baseSpeedSeconds: number; // 0.3, 0.5, 0.7, 1, 1.5, 2 or custom (0.2..5)
  perRoundSpeeds: number[]; // per-round override when speedMode === "per_round"
  progressiveStepSeconds: number; // reduction per round when speedMode === "progressive"
  flashVisibleRatio: number; // e.g. 0.75 visible, 0.25 hidden gap before next number

  // 3. Rounds & Answer Mode configuration
  roundsCount: number; // 1..10
  problemsPerRound: number; // 1..10
  answerTimeoutSeconds: number; // 5..60
  prepSeconds: number; // 2..10
  winCondition: DuelWinCondition;
  answerMode: DuelAnswerMode;
  choicesCount: DuelChoicesCount;
  hostCharacterId?: string;
  guestCharacterId?: string;
  // Optional Tug-of-War shared extensions (keeps single unified settings model)
  gameType?: "duel" | "tug_of_war";
  teamSize?: number; // 1..5 members per team
  pullStrength?: number; // 8..35% per pull
  tieRule?: "speed_advantage" | "both_points_no_move";
  team1Name?: string;
  team2Name?: string;
}

export interface DuelTerm {
  operator: "+" | "-" | "×";
  value: number;
  display: string;
}

export interface DuelProblemServer {
  roundNumber: number;
  problemIndex: number;
  terms: DuelTerm[];
  correctAnswer: number;
  choices: number[];
  speedSeconds: number;
  isTiebreaker?: boolean;
}

export interface DuelProblemClient {
  roundNumber: number;
  problemIndex: number;
  terms: DuelTerm[];
  choices: number[];
  speedSeconds: number;
  isTiebreaker?: boolean;
  /** Only revealed by server AFTER the problem is resolved or completed! */
  correctAnswer?: number;
}

export interface DuelAnswerRecord {
  userId: string;
  roundNumber: number;
  problemIndex: number;
  submittedAnswer: number | null;
  isCorrect: boolean;
  responseTimeMs: number;
  basePoints: number;
  speedBonus: number;
  totalPoints: number;
  createdAt: string;
}

export interface DuelPlayerSummary {
  id: string;
  name: string;
  avatarUrl?: string | null;
  level: string;
  ready: boolean;
  score: number;
  roundsWon: number;
  lastSeen?: string | null;
}

export interface DuelMatchPublicState {
  id: string;
  roomCode: string;
  status: DuelMatchStatus;
  host: DuelPlayerSummary;
  guest: DuelPlayerSummary | null;
  settings: DuelSettings;
  currentRound: number;
  currentProblem: number;
  roundStartedAt: string | null;
  isTiebreaker: boolean;
  winnerId: string | null;
  problems: DuelProblemClient[];
  answers: DuelAnswerRecord[];
  createdAt: string;
  updatedAt: string;
  serverNow: string;
}

export const DEFAULT_DUEL_SETTINGS: DuelSettings = {
  ruleSystem: "soroban",
  sorobanLevel: "simple",
  targetRules: [],
  digits: 1,
  useCustomRange: false,
  minNumber: 1,
  maxNumber: 9,
  allowNegatives: false,
  termsCount: 5,
  operationMode: "add_sub",
  difficulty: "medium",
  speedMode: "fixed",
  baseSpeedSeconds: 1,
  perRoundSpeeds: [1.2, 1.0, 0.8],
  progressiveStepSeconds: 0.15,
  flashVisibleRatio: 0.76,
  roundsCount: 3,
  problemsPerRound: 1,
  answerTimeoutSeconds: 15,
  prepSeconds: 3,
  winCondition: "points",
  answerMode: "typing",
  choicesCount: 4,
  hostCharacterId: "raed",
  guestCharacterId: "sara",
};

export function sanitizeDuelSettings(raw?: Partial<DuelSettings> | null): DuelSettings {
  const d = raw || {};
  const digits = Math.max(1, Math.min(7, Math.floor(Number(d.digits) || 1)));
  const defaultMin = digits === 1 ? 1 : Math.pow(10, digits - 1);
  const defaultMax = Math.pow(10, digits) - 1;

  const useCustomRange = Boolean(d.useCustomRange);
  let minNumber = useCustomRange ? Math.floor(Number(d.minNumber ?? defaultMin)) : defaultMin;
  let maxNumber = useCustomRange ? Math.floor(Number(d.maxNumber ?? defaultMax)) : defaultMax;
  if (!Number.isFinite(minNumber)) minNumber = defaultMin;
  if (!Number.isFinite(maxNumber)) maxNumber = defaultMax;
  if (minNumber > maxNumber) [minNumber, maxNumber] = [maxNumber, minNumber];
  if (minNumber === 0 && maxNumber === 0) maxNumber = 9;

  const roundsCount = Math.max(1, Math.min(10, Math.floor(Number(d.roundsCount) || 3)));
  const problemsPerRound = Math.max(1, Math.min(10, Math.floor(Number(d.problemsPerRound) || 1)));
  const termsCount = Math.max(3, Math.min(100, Math.floor(Number(d.termsCount) || 5)));

  const baseSpeedSeconds = Math.max(
    0.2,
    Math.min(5, Number((Number(d.baseSpeedSeconds) || 1).toFixed(2)))
  );
  const progressiveStepSeconds = Math.max(
    0.05,
    Math.min(1, Number((Number(d.progressiveStepSeconds) || 0.15).toFixed(2)))
  );
  const flashVisibleRatio = Math.max(
    0.55,
    Math.min(0.9, Number((Number(d.flashVisibleRatio) || 0.76).toFixed(2)))
  );

  const perRoundSpeeds: number[] = [];
  for (let i = 0; i < roundsCount; i++) {
    const candidate = Array.isArray(d.perRoundSpeeds) ? Number(d.perRoundSpeeds[i]) : NaN;
    perRoundSpeeds.push(
      Number.isFinite(candidate)
        ? Math.max(0.2, Math.min(5, Number(candidate.toFixed(2))))
        : baseSpeedSeconds
    );
  }

  const validOps: DuelOperationMode[] = ["addition", "subtraction", "add_sub", "mixed"];
  const operationMode: DuelOperationMode = validOps.includes(d.operationMode as DuelOperationMode)
    ? (d.operationMode as DuelOperationMode)
    : "add_sub";

  const validDiffs: DuelDifficulty[] = ["easy", "medium", "hard", "pro"];
  const difficulty: DuelDifficulty = validDiffs.includes(d.difficulty as DuelDifficulty)
    ? (d.difficulty as DuelDifficulty)
    : "medium";

  const validSpeeds: DuelSpeedMode[] = ["fixed", "per_round", "progressive"];
  const speedMode: DuelSpeedMode = validSpeeds.includes(d.speedMode as DuelSpeedMode)
    ? (d.speedMode as DuelSpeedMode)
    : "fixed";

  const winCondition: DuelWinCondition = d.winCondition === "rounds" ? "rounds" : "points";
  const answerTimeoutSeconds = Math.max(5, Math.min(60, Math.floor(Number(d.answerTimeoutSeconds) || 15)));
  const prepSeconds = Math.max(2, Math.min(10, Math.floor(Number(d.prepSeconds) || 3)));

  const ruleSystem: DuelRuleSystem = d.ruleSystem === "custom" ? "custom" : "soroban";
  const validSorobanLevels: ArithmeticLevel[] = [
    "simple",
    "complex_5",
    "complex_10",
    "mixed",
    "general",
  ];
  const sorobanLevel: ArithmeticLevel = validSorobanLevels.includes(
    d.sorobanLevel as ArithmeticLevel
  )
    ? (d.sorobanLevel as ArithmeticLevel)
    : "simple";
  const targetRules = Array.isArray(d.targetRules)
    ? d.targetRules
        .map((n) => Math.floor(Number(n)))
        .filter((n) => Number.isFinite(n) && n >= 1 && n <= 9)
    : [];
  const answerMode: DuelAnswerMode = d.answerMode === "choices" ? "choices" : "typing";
  const rawChoices = Math.floor(Number(d.choicesCount) || 4);
  const choicesCount: DuelChoicesCount =
    rawChoices === 2 || rawChoices === 3 || rawChoices === 5 ? rawChoices : 4;

  return {
    ruleSystem,
    sorobanLevel,
    targetRules,
    digits,
    useCustomRange,
    minNumber,
    maxNumber,
    allowNegatives: Boolean(d.allowNegatives),
    termsCount,
    operationMode,
    difficulty,
    speedMode,
    baseSpeedSeconds,
    perRoundSpeeds,
    progressiveStepSeconds,
    flashVisibleRatio,
    roundsCount,
    problemsPerRound,
    answerTimeoutSeconds,
    prepSeconds,
    winCondition,
    answerMode,
    choicesCount,
    hostCharacterId: typeof d.hostCharacterId === "string" ? d.hostCharacterId : "raed",
    guestCharacterId: typeof d.guestCharacterId === "string" ? d.guestCharacterId : "sara",
    gameType: d.gameType === "tug_of_war" ? "tug_of_war" : "duel",
    teamSize: Math.max(1, Math.min(5, Math.floor(Number(d.teamSize) || 3))),
    pullStrength: Math.max(8, Math.min(35, Math.floor(Number(d.pullStrength) || 18))),
    tieRule: d.tieRule === "both_points_no_move" ? "both_points_no_move" : "speed_advantage",
    team1Name: typeof d.team1Name === "string" ? d.team1Name.slice(0, 40) : undefined,
    team2Name: typeof d.team2Name === "string" ? d.team2Name.slice(0, 40) : undefined,
  };
}

/** Deterministic PRNG (Mulberry32) seeded by string */
function hashSeed(str: string): number {
  let h = 1779033703 ^ str.length;
  for (let i = 0; i < str.length; i++) {
    h = Math.imul(h ^ str.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  return (h >>> 0) || 1;
}

function createRng(seedStr: string): () => number {
  let a = hashSeed(seedStr);
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function randInt(rng: () => number, min: number, max: number): number {
  if (max <= min) return min;
  return Math.floor(rng() * (max - min + 1)) + min;
}

export function getSpeedForRound(
  settings: DuelSettings,
  roundNumber: number,
  isTiebreaker = false
): number {
  if (isTiebreaker) {
    return Math.max(0.25, Number((settings.baseSpeedSeconds * 0.8).toFixed(2)));
  }
  if (settings.speedMode === "per_round") {
    const idx = Math.max(0, roundNumber - 1);
    return settings.perRoundSpeeds[idx] ?? settings.baseSpeedSeconds;
  }
  if (settings.speedMode === "progressive") {
    const reduced =
      settings.baseSpeedSeconds - (roundNumber - 1) * settings.progressiveStepSeconds;
    return Math.max(0.2, Number(reduced.toFixed(2)));
  }
  return settings.baseSpeedSeconds;
}

export function generateDuelChoices(
  correctAnswer: number,
  choicesCount: DuelChoicesCount,
  rng: () => number,
  allowNegatives: boolean
): number[] {
  const set = new Set<number>([correctAnswer]);
  const offsets = [1, -1, 2, -2, 3, -3, 4, -4, 5, -5, 10, -10, 9, -9, 11, -11, 20, -20];
  // Deterministic Fisher-Yates shuffle using seeded rng
  const shuffled = [...offsets];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  for (const off of shuffled) {
    if (set.size >= choicesCount) break;
    const candidate = correctAnswer + off;
    if ((allowNegatives || candidate >= 0) && !set.has(candidate)) {
      set.add(candidate);
    }
  }
  let step = 1;
  while (set.size < choicesCount) {
    const candidate = correctAnswer + step;
    if (!set.has(candidate)) set.add(candidate);
    step++;
  }
  const arr = Array.from(set);
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function generateSingleDuelProblem(
  settings: DuelSettings,
  seed: string,
  roundNumber: number,
  problemIndex: number,
  isTiebreaker = false
): DuelProblemServer {
  const rng = createRng(`${seed}:r${roundNumber}:p${problemIndex}:${isTiebreaker ? "tb" : "std"}`);
  const speedSeconds = getSpeedForRound(settings, roundNumber, isTiebreaker);

  // Use authentic Flash Anzan Soroban Rules Engine when ruleSystem === "soroban"
  if (
    settings.ruleSystem === "soroban" &&
    !settings.useCustomRange &&
    settings.operationMode !== "mixed" &&
    settings.digits <= 4
  ) {
    const series = generateFlashAnzanSeries({
      termsCount: settings.termsCount,
      digitsCount: settings.digits,
      showDelayMs: Math.round(speedSeconds * 1000 * settings.flashVisibleRatio),
      clearDelayMs: Math.round(speedSeconds * 1000 * (1 - settings.flashVisibleRatio)),
      allowSubtraction: settings.operationMode !== "addition",
      numeralSystem: "western",
      level: settings.sorobanLevel,
      targetRules: settings.targetRules.length > 0 ? settings.targetRules : undefined,
      rng,
    });

    let total = 0;
    const terms: DuelTerm[] = series.map((num, idx) => {
      total += num;
      const isNeg = num < 0;
      const absVal = Math.abs(num);
      return {
        operator: isNeg ? "-" : "+",
        value: absVal,
        display: idx === 0 ? `${num}` : isNeg ? `-${absVal}` : `+${absVal}`,
      };
    });

    const choices = generateDuelChoices(
      total,
      settings.choicesCount,
      rng,
      settings.allowNegatives
    );

    return {
      roundNumber,
      problemIndex,
      terms,
      correctAnswer: total,
      choices,
      speedSeconds,
      isTiebreaker,
    };
  }

  const absMin = Math.max(1, Math.abs(settings.minNumber));
  const absMax = Math.max(absMin, Math.abs(settings.maxNumber));

  const terms: DuelTerm[] = [];
  let runningTotal = 0;

  for (let i = 0; i < settings.termsCount; i++) {
    let val = randInt(rng, absMin, absMax);

    if (i === 0) {
      // For pure subtraction without negatives, start with a larger base so we can subtract cleanly
      if (settings.operationMode === "subtraction" && !settings.allowNegatives) {
        val = randInt(
          rng,
          Math.max(absMin * settings.termsCount, absMax),
          Math.max(absMax * Math.min(settings.termsCount, 4), absMax * 2)
        );
      } else if (settings.allowNegatives && settings.minNumber < 0 && rng() < 0.35) {
        val = -val;
      }
      runningTotal = val;
      terms.push({
        operator: val < 0 ? "-" : "+",
        value: Math.abs(val),
        display: val < 0 ? `-${Math.abs(val)}` : `${val}`,
      });
      continue;
    }

    // Decide operator for step i >= 1
    let op: "+" | "-" | "×" = "+";

    if (settings.operationMode === "addition") {
      op = "+";
    } else if (settings.operationMode === "subtraction") {
      op = "-";
    } else if (settings.operationMode === "add_sub") {
      op = rng() < 0.45 ? "-" : "+";
    } else {
      // Mixed operations: mostly add/sub + occasional multiplication by small factor (2..9)
      const roll = rng();
      if (roll < 0.18 && Math.abs(runningTotal) <= 9999) {
        op = "×";
        const maxFactor = settings.difficulty === "easy" ? 3 : settings.difficulty === "medium" ? 5 : 9;
        val = randInt(rng, 2, maxFactor);
      } else if (roll < 0.55) {
        op = "-";
      } else {
        op = "+";
      }
    }

    if (op === "-") {
      if (!settings.allowNegatives) {
        if (runningTotal <= absMin) {
          if (settings.operationMode === "subtraction") {
            val = Math.max(1, Math.floor(runningTotal / 2));
            if (runningTotal <= 0) {
              op = "+";
              val = randInt(rng, absMin, absMax);
            }
          } else {
            op = "+";
          }
        } else if (val > runningTotal) {
          val = randInt(rng, Math.min(absMin, runningTotal), runningTotal);
        }
      }
    }

    if (op === "+") {
      runningTotal += val;
      terms.push({ operator: "+", value: val, display: `+${val}` });
    } else if (op === "-") {
      runningTotal -= val;
      terms.push({ operator: "-", value: val, display: `-${val}` });
    } else {
      runningTotal *= val;
      terms.push({ operator: "×", value: val, display: `×${val}` });
    }
  }

  const choices = generateDuelChoices(
    runningTotal,
    settings.choicesCount,
    rng,
    settings.allowNegatives
  );

  return {
    roundNumber,
    problemIndex,
    terms,
    correctAnswer: runningTotal,
    choices,
    speedSeconds,
    isTiebreaker,
  };
}

export function generateMatchProblems(
  settings: DuelSettings,
  seed: string
): DuelProblemServer[] {
  const list: DuelProblemServer[] = [];
  for (let r = 1; r <= settings.roundsCount; r++) {
    for (let p = 1; p <= settings.problemsPerRound; p++) {
      list.push(generateSingleDuelProblem(settings, seed, r, p, false));
    }
  }
  return list;
}

export function getDifficultyBasePoints(difficulty: DuelDifficulty): number {
  switch (difficulty) {
    case "easy":
      return 100;
    case "medium":
      return 120;
    case "hard":
      return 150;
    case "pro":
      return 200;
    default:
      return 120;
  }
}

export function calculateDuelScore(params: {
  isCorrect: boolean;
  responseTimeMs: number;
  answerTimeoutSeconds: number;
  difficulty: DuelDifficulty;
}): { basePoints: number; speedBonus: number; totalPoints: number } {
  if (!params.isCorrect) {
    return { basePoints: 0, speedBonus: 0, totalPoints: 0 };
  }
  const basePoints = getDifficultyBasePoints(params.difficulty);
  const maxMs = Math.max(1000, params.answerTimeoutSeconds * 1000);
  const clampedMs = Math.max(0, Math.min(maxMs, params.responseTimeMs));
  const ratioRemaining = Math.max(0, 1 - clampedMs / maxMs);
  const speedBonus = Math.round(50 * ratioRemaining);
  return {
    basePoints,
    speedBonus,
    totalPoints: basePoints + speedBonus,
  };
}

/**
 * Total duration (ms) of the flash sequence before answer input opens.
 */
export function getProblemFlashDurationMs(
  problem: Pick<DuelProblemClient, "terms" | "speedSeconds">,
  prepSeconds: number
): number {
  return Math.round(prepSeconds * 1000 + problem.terms.length * problem.speedSeconds * 1000);
}

/**
 * Strips correctAnswer from problems that have not been resolved yet so clients cannot peek!
 */
export function toClientProblems(
  problems: DuelProblemServer[],
  status: DuelMatchStatus,
  currentRound: number,
  currentProblem: number
): DuelProblemClient[] {
  return problems.map((prob) => {
    const isPast =
      status === "completed" ||
      prob.roundNumber < currentRound ||
      (prob.roundNumber === currentRound && prob.problemIndex < currentProblem);

    return {
      roundNumber: prob.roundNumber,
      problemIndex: prob.problemIndex,
      terms: prob.terms,
      choices: Array.isArray(prob.choices) ? prob.choices : [],
      speedSeconds: prob.speedSeconds,
      isTiebreaker: prob.isTiebreaker,
      ...(isPast ? { correctAnswer: prob.correctAnswer } : {}),
    };
  });
}

export function generateRoomCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < 6; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

export const DUEL_DIFFICULTY_LABELS: Record<DuelDifficulty, string> = {
  easy: "سهل",
  medium: "متوسط",
  hard: "صعب",
  pro: "عباقرة محترفون",
};

export const DUEL_OPERATION_LABELS: Record<DuelOperationMode, string> = {
  addition: "جمع فقط (+)",
  subtraction: "طرح فقط (−)",
  add_sub: "جمع وطرح (+ / −)",
  mixed: "عمليات مختلطة (+ / − / ×)",
};

export const DUEL_SOROBAN_LEVEL_LABELS: Record<ArithmeticLevel, string> = {
  simple: "بسيط (جمع وطرح مباشر)",
  complex_5: "مركب 5 (أصدقاء الخمسة)",
  complex_10: "مركب 10 (أصدقاء العشرة)",
  mixed: "مركب 5 و 10 معاً",
  general: "عام شامل (جميع القواعد)",
};
