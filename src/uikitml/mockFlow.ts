import { appState } from "../flow/appState.js";
import { MOCK_DEVICE } from "../services/aiClient.js";
import { getRepairCase, VACUUM_WEAK_SUCTION } from "../services/repairCaseRegistry.js";
import type { ScreenName } from "../types/screens.js";

/** Screens reachable via `?skip=<name>` without going through capture/identify/diagnose. */
const SKIPPABLE: ScreenName[] = [
  "deviceResult",
  "issueInput",
  "diagnosis",
  "solution",
  "arGuide",
  "escalate",
];

/**
 * Reads `?skip=<screen>` and pre-populates appState so the UIKitML flow can
 * boot straight into that screen for demos/testing, bypassing camera capture
 * and the Gemini identify/diagnose calls.
 */
export function resolveSkipScreen(params: URLSearchParams): ScreenName | null {
  const skip = params.get("skip");
  if (!skip || !isSkippable(skip)) return null;

  appState.recognizedDevice = MOCK_DEVICE;

  if (skip !== "deviceResult") {
    appState.issueText = "Weak suction, doesn't pick up dust";
    appState.diagnosis = {
      caseId: VACUUM_WEAK_SUCTION.caseId,
      summary: VACUUM_WEAK_SUCTION.summary,
      probableCause: "Blocked dust bin or clogged filter",
      confidence: 0.88,
      stepsPreview: VACUUM_WEAK_SUCTION.steps.map((s) => s.instruction),
    };
    appState.activeCase = getRepairCase(VACUUM_WEAK_SUCTION.caseId);
  }

  return skip;
}

function isSkippable(value: string): value is ScreenName {
  return (SKIPPABLE as string[]).includes(value);
}
