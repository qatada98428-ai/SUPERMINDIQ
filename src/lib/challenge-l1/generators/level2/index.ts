/**
 * Master Barrel Export for Level 2 (Grades 3 & 4 / Ecolier Standard)
 * 24 Completely Distinct Kangaroo Generators:
 * - 8 Easy (3 pts):   L2-E01 .. L2-E08
 * - 8 Medium (4 pts): L2-M01 .. L2-M08
 * - 8 Hard (5 pts):   L2-H01 .. L2-H08
 * Total = 24 unique questions = 96 points (ZERO repeats per round!)
 */

import type { TemplateGeneratorModule } from "../../types";
import { L2_TIER3_GENERATORS as L2_BASE_TIER3 } from "./tier3-easy";
import { L2_TIER4_GENERATORS as L2_BASE_TIER4 } from "./tier4-medium";
import { L2_TIER5_GENERATORS as L2_BASE_TIER5 } from "./tier5-hard";
import {
  L2_ENRICHED_TIER3,
  L2_ENRICHED_TIER4,
  L2_ENRICHED_TIER5,
} from "./enriched-ecolier";

export const L2_TIER3_GENERATORS: readonly TemplateGeneratorModule[] = [
  ...L2_BASE_TIER3,
  ...L2_ENRICHED_TIER3,
];

export const L2_TIER4_GENERATORS: readonly TemplateGeneratorModule[] = [
  ...L2_BASE_TIER4,
  ...L2_ENRICHED_TIER4,
];

export const L2_TIER5_GENERATORS: readonly TemplateGeneratorModule[] = [
  ...L2_BASE_TIER5,
  ...L2_ENRICHED_TIER5,
];

export const ALL_L2_GENERATORS: readonly TemplateGeneratorModule[] = [
  ...L2_TIER3_GENERATORS,
  ...L2_TIER4_GENERATORS,
  ...L2_TIER5_GENERATORS,
] as const;
