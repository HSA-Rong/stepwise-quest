import { UI_ASSETS } from "../constants/uiAssets.js";
import type { RepairCase } from "../types/repair.js";

export const VACUUM_WEAK_SUCTION: RepairCase = {
  caseId: "vacuum-weak-suction",
  deviceId: "vacuum-cleaner",
  issueId: "weak-suction",
  title: "Clean dust bin and filter",
  summary:
    "Weak suction is likely caused by a blocked dust bin or filter. Empty the bin and rinse the filter.",
  steps: [
    {
      id: "empty-dustbin",
      instruction: "Empty the dust bin",
      labelAsset: UI_ASSETS.labelDustbin,
      labelActiveAsset: UI_ASSETS.labelDustbinActive,
      labelDoneAsset: UI_ASSETS.labelDustbinDone,
      modelKey: "step1EmptyDustBin",
      part: "dustbin",
    },
    {
      id: "clean-filter",
      instruction: "Clean the filter",
      labelAsset: UI_ASSETS.labelFilter,
      labelActiveAsset: UI_ASSETS.labelFilterActive,
      labelDoneAsset: UI_ASSETS.labelFilterDone,
      modelKey: "step2CleanFilter",
      part: "filter",
    },
    {
      id: "clear-nozzle",
      instruction: "Clear the nozzle opening",
      labelAsset: UI_ASSETS.labelNozzle,
      labelActiveAsset: UI_ASSETS.labelNozzleActive,
      labelDoneAsset: UI_ASSETS.labelNozzleDone,
      modelKey: "step3CleanBrushHead",
      part: "nozzle",
    },
  ],
};

const CASES: Record<string, RepairCase> = {
  [VACUUM_WEAK_SUCTION.caseId]: VACUUM_WEAK_SUCTION,
};

export function getRepairCase(caseId: string): RepairCase | null {
  return CASES[caseId] ?? null;
}
