/**
 * SUPER MIND CHALLENGE — Level 1
 * Axis 01 (NUM — Numerical Reasoning) Generators Barrel Export
 */

import type { TemplateGeneratorModule } from "../../types";
import type { ScenarioDescriptor } from "./shared";
import { L1_NUM_01_MODULE, L1_NUM_01_SCENARIOS } from "./l1-num-01";
import { L1_NUM_02_MODULE, L1_NUM_02_SCENARIOS } from "./l1-num-02";
import { L1_NUM_03_MODULE, L1_NUM_03_SCENARIOS } from "./l1-num-03";
import { L1_NUM_04_MODULE, L1_NUM_04_SCENARIOS } from "./l1-num-04";
import { L1_NUM_05_MODULE, L1_NUM_05_SCENARIOS } from "./l1-num-05";

export * from "./l1-num-01";
export * from "./l1-num-02";
export * from "./l1-num-03";
export * from "./l1-num-04";
export * from "./l1-num-05";
export type { ScenarioDescriptor } from "./shared";

export const NUM_GENERATOR_MODULES: readonly TemplateGeneratorModule[] = [
  L1_NUM_01_MODULE,
  L1_NUM_02_MODULE,
  L1_NUM_03_MODULE,
  L1_NUM_04_MODULE,
  L1_NUM_05_MODULE,
] as const;

export const NUM_SCENARIOS_BY_TEMPLATE: Record<
  string,
  readonly ScenarioDescriptor[]
> = {
  "L1-NUM-01": L1_NUM_01_SCENARIOS,
  "L1-NUM-02": L1_NUM_02_SCENARIOS,
  "L1-NUM-03": L1_NUM_03_SCENARIOS,
  "L1-NUM-04": L1_NUM_04_SCENARIOS,
  "L1-NUM-05": L1_NUM_05_SCENARIOS,
};

export function getNumGeneratorById(
  templateId: string
): TemplateGeneratorModule | undefined {
  return NUM_GENERATOR_MODULES.find((m) => m.templateId === templateId);
}
