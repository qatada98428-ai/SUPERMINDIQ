/**
 * SUPER MIND CHALLENGE — Level 1 (Grades 1 & 2)
 * Core Data Contracts & Type Definitions (Batch 1 — Foundation)
 *
 * Implements QUESTION-CONTRACT.json, ARCHITECTURE.md, and VISUAL-SYSTEM.md
 * in strict TypeScript with compile-time separation between internal
 * (solver/server) questions and public (exam-safe) questions.
 */

export type ChallengeLevel = 1;

export type ChallengeGrade = 1 | 2;

export type ChallengeAxisId =
  | "NUM"
  | "VIS"
  | "SPA"
  | "MEA"
  | "PTH"
  | "LOG"
  | "TIM"
  | "COM";

export type ChallengePoints = 3 | 4 | 5;

export type ChallengeDifficulty = "easy" | "medium" | "hard";

export type ChallengeStatus = "draft" | "review" | "approved" | "disabled";

export type ChallengeOptionId = "A" | "B" | "C" | "D" | "E";

export const CHALLENGE_OPTION_IDS: readonly ChallengeOptionId[] = [
  "A",
  "B",
  "C",
  "D",
  "E",
] as const;

export const CHALLENGE_POINTS: readonly ChallengePoints[] = [3, 4, 5] as const;

export type ChallengeQuestionType =
  | "single-choice"
  | "visual-choice"
  | "numeric-choice";

export interface LocalizedText {
  ar: string;
  en?: string;
}

export type VisualComponentKind =
  | "CountGroup"
  | "Balance"
  | "WeightComparison"
  | "PatternStrip"
  | "ShapeGrid"
  | "PolygonScene"
  | "FoldScene"
  | "VoxelScene"
  | "LayerScene"
  | "CubeNet"
  | "RulerScene"
  | "StackScene"
  | "GraphScene"
  | "ThreadScene"
  | "MotionScene"
  | "SetScene"
  | "ClockScene"
  | "QueueScene"
  | "EventCards"
  | "ChoiceScene"
  | "MirrorBox"
  | "NumberGrid"
  | "NumberLineJump"
  | "PerimeterLoops"
  | "EquationStrip"
  | "BeadNecklace"
  | "ScatteredPairs"
  | "OverlapRegion"
  | "GatedMaze"
  | "PaperFoldCut"
  | "WovenStrips"
  | "FloorTiling"
  | "JourneyTimeline"
  | "TangramPieces"
  | "SandcastleFlag"
  | "ColorStrip"
  | "TransformMachine"
  | "BirthdayCake"
  | "TriangleMosaic"
  | "WordBanner"
  | "StairMeet"
  | "TreeSight"
  | "GearPair"
  | "DiceView"
  | "FlowSteps"
  | "MathCard"
  | "GeometryDiagram"
  | "CirclePass"
  | "NumberTiles"
  | "CoordinateGraph"
  | "VennTwo"
  | "CubeNetView"
  | "FunctionTable"
  | "PaintGrid"
  | "PosterWall"
  | "BalancePairs"
  | "OverlapRings"
  | "EatenCards"
  | "FloorTilePattern"
  | "CoinTrack"
  | "FlipCardSheet"
  | "ShapeEquation"
  | "AngleFigure";

/**
 * Validated visual scene specification derived strictly from question parameters.
 * Never embeds solution flags or answer reveals in public payloads.
 */
export interface VisualSpec {
  component: VisualComponentKind;
  rendererVersion: string;
  /** Accessible description of givens ONLY — must never reveal the answer */
  ariaLabelAr: string;
  ariaLabelEn?: string;
  /** Mathematical / geometric coordinates rendered in LTR space */
  preserveLtrCoordinates: true;
  /** Validated structured data consumed by the corresponding visual renderer */
  data: Record<string, unknown>;
}

export interface ChallengeOption {
  id: ChallengeOptionId;
  labelAr: string;
  labelEn?: string;
  /** Canonical mathematical/normalized value used by independent solver & uniqueness checks */
  canonicalValue: string;
  /** Optional visual spec if option itself renders an SVG miniature */
  visual?: VisualSpec;
}

export interface ChallengeExplanation {
  summaryAr: string;
  summaryEn?: string;
  stepsAr: string[];
  stepsEn?: string[];
  /** Three progressive hints for Learning/Practice mode (never sent in active exam) */
  hintsAr: [string, string, string];
  hintsEn?: [string, string, string];
}

/**
 * Dual fingerprint system (ARCHITECTURE.md):
 * - math: identifies the underlying mathematical structure/parameters
 * - display: identifies the presentation (scenario, wording, option order)
 */
export interface QuestionFingerprint {
  math: string;
  display: string;
}

/**
 * Full internal question object generated & validated on server / QA harness.
 * Contains all 19 required contract fields from QUESTION-CONTRACT.json.
 */
export interface ChallengeQuestionInternal {
  id: string;
  templateId: string;
  scenarioId: string;
  level: ChallengeLevel;
  grades: ChallengeGrade[];
  axis: ChallengeAxisId;
  difficulty: ChallengeDifficulty;
  points: ChallengePoints;
  type: ChallengeQuestionType;
  prompt: LocalizedText;
  parameters: Record<string, unknown>;
  visual: VisualSpec;
  options: ChallengeOption[];
  correctOptionId: ChallengeOptionId;
  explanation: ChallengeExplanation;
  seed: string;
  version: string;
  fingerprint: QuestionFingerprint;
  status: ChallengeStatus;
}

/**
 * Public exam-safe question sent to browser during an active competition attempt.
 * Strictly excludes `correctOptionId`, `explanation`, and `seed` per QUESTION-CONTRACT.json.
 */
export type ChallengeQuestionPublic = Omit<
  ChallengeQuestionInternal,
  "correctOptionId" | "explanation" | "seed"
>;

export const PUBLIC_EXAM_EXCLUDED_FIELDS = [
  "correctOptionId",
  "explanation",
  "seed",
] as const;

export interface AxisDefinition {
  id: ChallengeAxisId;
  order: number;
  folder: string;
  nameAr: string;
  nameEn: string;
  descriptionAr: string;
  iconName: string;
  accentTone: "lavender" | "mint" | "peach" | "pink" | "sky";
}

export interface TemplateDefinition {
  id: string;
  axis: ChallengeAxisId;
  folder: string;
  nameAr: string;
  ruleAr: string;
  exampleAr: string;
  validationAr: string;
  visualComponents: VisualComponentKind[];
  status: ChallengeStatus;
  pointsApproved: ChallengePoints[];
  scenariosApproved: string[];
}

export interface ExamBlueprint {
  status: "proposed" | "approved";
  durationMinutes: number;
  questions: number;
  maxScore: number;
  axes: ChallengeAxisId[];
  perAxis: Record<ChallengePoints, number>;
  wrongPenaltyDefault: number;
  optionalPenalty: number;
  blank: number;
  floor: number;
  hints: boolean;
  options: 5;
  requireApprovedCoverage: boolean;
}

export interface IndependentSolverResult {
  /** All canonical values / option IDs that satisfy the independent mathematical check */
  matchingOptionIds: ChallengeOptionId[];
  /** Computed expected canonical answer from raw parameters independently of generator */
  expectedCanonicalAnswer: string;
  /** Optional solver diagnostic notes */
  notes?: string;
}

export type IndependentSolverFn = (
  question: ChallengeQuestionInternal
) => IndependentSolverResult;

export interface ValidationIssue {
  code: string;
  field: string;
  message: string;
}

export interface ValidationResult {
  valid: boolean;
  issues: ValidationIssue[];
  solverResult?: IndependentSolverResult;
}

export interface GeneratorInput {
  seed: string;
  points: ChallengePoints;
  scenarioId?: string;
  version?: string;
}

export interface TemplateGeneratorModule {
  templateId: string;
  axis: ChallengeAxisId;
  version: string;
  supportedPoints: ChallengePoints[];
  scenarios: string[];
  generate: (input: GeneratorInput) => ChallengeQuestionInternal;
  solveIndependently: IndependentSolverFn;
}

export interface CoverageCell {
  axis: ChallengeAxisId;
  points: ChallengePoints;
  approvedTemplateIds: string[];
}

export interface ExamCoverageReport {
  isReady: boolean;
  totalCells: number;
  coveredCells: number;
  missingCells: CoverageCell[];
  cells: CoverageCell[];
}

export interface QaHarnessSummary {
  templateId: string;
  points: ChallengePoints;
  seedsTested: number;
  passedCount: number;
  failedCount: number;
  determinismPassed: boolean;
  uniqueMathFingerprints: number;
  uniqueDisplayFingerprints: number;
  optionDistribution: Record<ChallengeOptionId, number>;
  sampleFailures: { seed: string; issues: ValidationIssue[] }[];
}
