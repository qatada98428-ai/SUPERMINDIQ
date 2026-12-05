/**
 * Master Barrel Export for Level 5 (Grades 9 & 10 — Kangaroo Junior / الثالث المتوسط والأول الثانوي)
 * 36 Completely Distinct Dynamic Templates (12×3 + 12×4 + 12×5)
 */

import type { TemplateGeneratorModule } from "../../types";
import { L5_TIER3_GENERATORS } from "./tier3";
import { L5_TIER4_GENERATORS } from "./tier4";
import { L5_TIER5_GENERATORS } from "./tier5";

export { L5_TIER3_GENERATORS } from "./tier3";
export { L5_TIER4_GENERATORS } from "./tier4";
export { L5_TIER5_GENERATORS } from "./tier5";

export const ALL_L5_GENERATORS: readonly TemplateGeneratorModule[] = [
  ...L5_TIER3_GENERATORS,
  ...L5_TIER4_GENERATORS,
  ...L5_TIER5_GENERATORS,
] as const;
