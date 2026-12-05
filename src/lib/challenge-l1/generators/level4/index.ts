/**
 * Master Barrel Export for Level 4 (Grades 7 & 8 — Kangaroo Cadet / الأول والثاني المتوسط)
 * 36 Completely Distinct Dynamic Templates:
 * - 12 Easy (3 pts):   L4-C3-01 .. L4-C3-12
 * - 12 Medium (4 pts): L4-C4-01 .. L4-C4-12
 * - 12 Hard (5 pts):   L4-C5-01 .. L4-C5-12
 * Each 30-question exam draws 10 + 10 + 10 = 120 points with ZERO repeats!
 */

import type { TemplateGeneratorModule } from "../../types";
import { L4_TIER3_GENERATORS } from "./tier3";
import { L4_TIER4_GENERATORS } from "./tier4";
import { L4_TIER5_GENERATORS } from "./tier5";

export { L4_TIER3_GENERATORS } from "./tier3";
export { L4_TIER4_GENERATORS } from "./tier4";
export { L4_TIER5_GENERATORS } from "./tier5";

export const ALL_L4_GENERATORS: readonly TemplateGeneratorModule[] = [
  ...L4_TIER3_GENERATORS,
  ...L4_TIER4_GENERATORS,
  ...L4_TIER5_GENERATORS,
] as const;
