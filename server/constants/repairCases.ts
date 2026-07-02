/** Server-side mirror of client repairCaseRegistry — used to constrain LLM caseId output. */
export const REPAIR_CASE_IDS = ["vacuum-weak-suction"] as const;

export type RepairCaseId = (typeof REPAIR_CASE_IDS)[number];

export const REPAIR_CASE_STEPS: Record<RepairCaseId, string[]> = {
  "vacuum-weak-suction": [
    "Empty the dust bin",
    "Clean the filter",
    "Clear the nozzle opening",
  ],
};

export function isRepairCaseId(value: string): value is RepairCaseId {
  return (REPAIR_CASE_IDS as readonly string[]).includes(value);
}
