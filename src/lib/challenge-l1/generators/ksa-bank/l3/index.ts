/**
 * Master Barrel Export — Official Kangaroo KSA (2020–2025) Bank
 * Level 3 (Benjamin — Grades 5 & 6 / الخامس والسادس الابتدائي)
 *
 * 45 Completely Distinct Dynamic Templates grounded in all 180 official KSA Benjamin questions:
 * - 15 Easy (3 pts):   KSA-L3-T3-01 .. KSA-L3-T3-15
 * - 15 Medium (4 pts): KSA-L3-T4-01 .. KSA-L3-T4-15
 * - 15 Hard (5 pts):   KSA-L3-T5-01 .. KSA-L3-T5-15
 */

import type { TemplateGeneratorModule } from "../../../types";
import { KSA_L3_TIER3 } from "./tier3";
import { KSA_L3_TIER4 } from "./tier4";
import { KSA_L3_TIER5 } from "./tier5";

export { KSA_L3_TIER3 } from "./tier3";
export { KSA_L3_TIER4 } from "./tier4";
export { KSA_L3_TIER5 } from "./tier5";

export const ALL_KSA_L3_GENERATORS: readonly TemplateGeneratorModule[] = [
  ...KSA_L3_TIER3,
  ...KSA_L3_TIER4,
  ...KSA_L3_TIER5,
] as const;
