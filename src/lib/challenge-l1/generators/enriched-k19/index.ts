/**
 * SUPER MIND CHALLENGE — Level 1 Enriched Bank (Kangaroo 2019 Grades 1–2 Audit)
 *
 * 21 brand-new verified templates (20 dynamic + 1 fixed multi-variant visual puzzle):
 * - 3-point Easy tier (6): L1-K19-02, L1-K19-04, L1-K19-05, L1-K19-06, L1-K19-07, L1-K19-08
 * - 4-point Medium tier (8): L1-K19-09..L1-K19-16
 * - 5-point Hard tier (7): L1-K19-17, L1-K19-18 (fixed multi-variant), L1-K19-20..L1-K19-24
 */

export { L1_K19_TIER3 } from "./tier3";
export { L1_K19_TIER4 } from "./tier4";
export { L1_K19_TIER5 } from "./tier5";

import { L1_K19_TIER3 } from "./tier3";
import { L1_K19_TIER4 } from "./tier4";
import { L1_K19_TIER5 } from "./tier5";
import type { TemplateGeneratorModule } from "../../types";

export const ALL_L1_K19_GENERATORS: readonly TemplateGeneratorModule[] = [
  ...L1_K19_TIER3,
  ...L1_K19_TIER4,
  ...L1_K19_TIER5,
];
