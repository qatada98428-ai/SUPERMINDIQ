/**
 * SUPER MIND CHALLENGE — Level 1 International Kangaroo Pre-Ecolier (2020–2024) Wave 2
 * 15 Brand-New Dynamic Generators (5 Easy 3pt + 5 Medium 4pt + 5 Hard 5pt)
 */

export { L1_INT_TIER3 } from "./tier3";
export { L1_INT_TIER4 } from "./tier4";
export { L1_INT_TIER5 } from "./tier5";

import { L1_INT_TIER3 } from "./tier3";
import { L1_INT_TIER4 } from "./tier4";
import { L1_INT_TIER5 } from "./tier5";
import type { TemplateGeneratorModule } from "../../types";

export const ALL_L1_INT_GENERATORS: readonly TemplateGeneratorModule[] = [
  ...L1_INT_TIER3,
  ...L1_INT_TIER4,
  ...L1_INT_TIER5,
];
