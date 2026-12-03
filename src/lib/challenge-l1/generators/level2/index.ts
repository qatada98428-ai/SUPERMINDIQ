/**
 * Master Barrel Export for Level 2 (Grades 3 & 4 / Ecolier Standard)
 * 24 Completely Distinct Kangaroo Generators:
 * - 8 Easy (3 pts):   L2-E01 .. L2-E08
 * - 8 Medium (4 pts): L2-M01 .. L2-M08
 * - 8 Hard (5 pts):   L2-H01 .. L2-H08
 * Total = 24 unique questions = 96 points (ZERO repeats per round!)
 */

import type { TemplateGeneratorModule } from "../../types";
import { L2_TIER3_GENERATORS } from "./tier3-easy";
import { L2_TIER4_GENERATORS } from "./tier4-medium";
import { L2_TIER5_GENERATORS } from "./tier5-hard";

export { L2_TIER3_GENERATORS } from "./tier3-easy";
export { L2_TIER4_GENERATORS } from "./tier4-medium";
export { L2_TIER5_GENERATORS } from "./tier5-hard";

export const ALL_L2_GENERATORS: readonly TemplateGeneratorModule[] = [
  ...L2_TIER3_GENERATORS,
  ...L2_TIER4_GENERATORS,
  ...L2_TIER5_GENERATORS,
] as const;
