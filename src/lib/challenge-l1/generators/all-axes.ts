/**
 * Master Registry of ALL 8 Level 1 Kangaroo Axes (26 Unique Verified Generators!)
 *
 * Axis 01 NUM: 5 templates (L1-NUM-01..05)
 * Axis 02 VIS: 3 templates (L1-VIS-01..03)
 * Axis 03 SPA: 3 templates (L1-SPA-01..03)
 * Axis 04 MEA: 3 templates (L1-MEA-01..03)
 * Axis 05 PTH: 3 templates (L1-PTH-01..03)
 * Axis 06 LOG: 3 templates (L1-LOG-01..03)
 * Axis 07 TIM: 3 templates (L1-TIM-01..03)
 * Axis 08 COM: 3 templates (L1-COM-01..03)
 */

import type { ChallengeAxisId, TemplateGeneratorModule } from "../types";
import { NUM_GENERATOR_MODULES } from "./num";
import { VIS_GENERATOR_MODULES } from "./vis";
import { SPA_GENERATOR_MODULES } from "./spa";
import { MEA_GENERATOR_MODULES } from "./mea";
import { PTH_GENERATOR_MODULES } from "./pth";
import { LOG_GENERATOR_MODULES } from "./log";
import { TIM_GENERATOR_MODULES } from "./tim";
import { COM_GENERATOR_MODULES } from "./com";

export const ALL_AXES_ORDER: readonly ChallengeAxisId[] = [
  "NUM",
  "VIS",
  "SPA",
  "MEA",
  "PTH",
  "LOG",
  "TIM",
  "COM",
] as const;

export const GENERATORS_BY_AXIS: Record<
  ChallengeAxisId,
  readonly TemplateGeneratorModule[]
> = {
  NUM: NUM_GENERATOR_MODULES,
  VIS: VIS_GENERATOR_MODULES,
  SPA: SPA_GENERATOR_MODULES,
  MEA: MEA_GENERATOR_MODULES,
  PTH: PTH_GENERATOR_MODULES,
  LOG: LOG_GENERATOR_MODULES,
  TIM: TIM_GENERATOR_MODULES,
  COM: COM_GENERATOR_MODULES,
};

export const ALL_L1_GENERATORS: readonly TemplateGeneratorModule[] = [
  ...NUM_GENERATOR_MODULES,
  ...VIS_GENERATOR_MODULES,
  ...SPA_GENERATOR_MODULES,
  ...MEA_GENERATOR_MODULES,
  ...PTH_GENERATOR_MODULES,
  ...LOG_GENERATOR_MODULES,
  ...TIM_GENERATOR_MODULES,
  ...COM_GENERATOR_MODULES,
] as const;
