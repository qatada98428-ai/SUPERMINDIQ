/**
 * SUPER MIND CHALLENGE — Official Kangaroo KSA Bank (2020–2025)
 * Level 4 (Cadet — Grades 7 & 8 / الأول والثاني المتوسط)
 * Aggregated Export: 45 Distinct Verified Templates (15 Easy + 15 Medium + 15 Hard)
 */

import type { TemplateGeneratorModule } from "../../../types";
import { KSA_L4_TIER3 } from "./tier3";
import { KSA_L4_TIER4 } from "./tier4";
import { KSA_L4_TIER5 } from "./tier5";

export { KSA_L4_TIER3, KSA_L4_TIER4, KSA_L4_TIER5 };

export const ALL_KSA_L4_GENERATORS: TemplateGeneratorModule[] = [
  ...KSA_L4_TIER3,
  ...KSA_L4_TIER4,
  ...KSA_L4_TIER5,
];
