/**
 * SUPER MIND CHALLENGE — Level 6 (Student — Grades 11 & 12 / الخامس والسادس الإعدادي)
 * Official Kangaroo KSA (2020–2025) Bank Index — 45 Distinct Templates (15 Easy + 15 Medium + 15 Hard)
 */

import type { TemplateGeneratorModule } from "../../../types";
import { KSA_L6_TIER3 } from "./tier3";
import { KSA_L6_TIER4 } from "./tier4";
import { KSA_L6_TIER5 } from "./tier5";

export { KSA_L6_TIER3, KSA_L6_TIER4, KSA_L6_TIER5 };

export const ALL_KSA_L6_GENERATORS: TemplateGeneratorModule[] = [
  ...KSA_L6_TIER3,
  ...KSA_L6_TIER4,
  ...KSA_L6_TIER5,
];
