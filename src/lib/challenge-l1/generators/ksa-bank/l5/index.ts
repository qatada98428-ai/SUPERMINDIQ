/**
 * Master Barrel Export — Official Kangaroo KSA Bank (2020–2025)
 * Level 5 (Junior — Grades 9 & 10 / الثالث المتوسط والرابع الإعدادي)
 * 45 Completely Distinct Dynamic Templates (15×3 + 15×4 + 15×5)
 */

import type { TemplateGeneratorModule } from "../../../types";
import { KSA_L5_TIER3 } from "./tier3";
import { KSA_L5_TIER4 } from "./tier4";
import { KSA_L5_TIER5 } from "./tier5";

export { KSA_L5_TIER3 } from "./tier3";
export { KSA_L5_TIER4 } from "./tier4";
export { KSA_L5_TIER5 } from "./tier5";

export const ALL_KSA_L5_GENERATORS: readonly TemplateGeneratorModule[] = [
  ...KSA_L5_TIER3,
  ...KSA_L5_TIER4,
  ...KSA_L5_TIER5,
] as const;
