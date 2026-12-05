/**
 * SUPER MIND CHALLENGE — Level 6 (Student — Grades 11 & 12 / الثاني والثالث الثانوي)
 * Complete 36-Template Bank (12 Easy × 3pts + 12 Medium × 4pts + 12 Hard × 5pts)
 */

import type { TemplateGeneratorModule } from "../../types";
import { L6_TIER3_GENERATORS } from "./tier3";
import { L6_TIER4_GENERATORS } from "./tier4";
import { L6_TIER5_GENERATORS } from "./tier5";

export { L6_TIER3_GENERATORS, L6_TIER4_GENERATORS, L6_TIER5_GENERATORS };

export const ALL_L6_GENERATORS: readonly TemplateGeneratorModule[] = [
  ...L6_TIER3_GENERATORS,
  ...L6_TIER4_GENERATORS,
  ...L6_TIER5_GENERATORS,
];
