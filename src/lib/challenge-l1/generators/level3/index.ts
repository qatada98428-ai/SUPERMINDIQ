/**
 * Master Barrel Export for Level 3 (Grades 5 & 6 — Kangaroo Benjamin)
 * 36 Completely Distinct Dynamic Templates:
 * - 12 Easy (3 pts):   L3-B3-01 .. L3-B3-12
 * - 12 Medium (4 pts): L3-B4-01 .. L3-B4-12
 * - 12 Hard (5 pts):   L3-B5-01 .. L3-B5-12
 * Each 30-question exam draws 10 + 10 + 10 = 120 points with ZERO repeats!
 */

import type { TemplateGeneratorModule } from "../../types";
import { L3_TIER3_GENERATORS } from "./tier3";
import { L3_TIER4_GENERATORS } from "./tier4";
import { L3_TIER5_GENERATORS } from "./tier5";

export { L3_TIER3_GENERATORS } from "./tier3";
export { L3_TIER4_GENERATORS } from "./tier4";
export { L3_TIER5_GENERATORS } from "./tier5";

export const ALL_L3_GENERATORS: readonly TemplateGeneratorModule[] = [
  ...L3_TIER3_GENERATORS,
  ...L3_TIER4_GENERATORS,
  ...L3_TIER5_GENERATORS,
] as const;
