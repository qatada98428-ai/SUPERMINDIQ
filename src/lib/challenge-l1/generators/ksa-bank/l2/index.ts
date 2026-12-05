/**
 * SUPER MIND CHALLENGE — Official Kangaroo KSA Bank (2020–2025)
 * Level 2 (Ecolier — Grades 3 & 4 / الصف الثالث والرابع الابتدائي)
 * Barrel Export: 45 Templates (15 Easy + 15 Medium + 15 Hard)
 */

import type { TemplateGeneratorModule } from "../../../types";
import { KSA_L2_TIER3 } from "./tier3";
import { KSA_L2_TIER4 } from "./tier4";
import { KSA_L2_TIER5 } from "./tier5";

export { KSA_L2_TIER3, KSA_L2_TIER4, KSA_L2_TIER5 };

export const ALL_KSA_L2_GENERATORS: readonly TemplateGeneratorModule[] = [
  ...KSA_L2_TIER3,
  ...KSA_L2_TIER4,
  ...KSA_L2_TIER5,
];
