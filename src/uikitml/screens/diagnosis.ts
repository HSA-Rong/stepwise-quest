import type { UIKitDocument } from "@iwsdk/core";
import type {
  GotoFn,
  ScreenCleanup,
  ScreenParams,
} from "../../types/screens.js";
import { appState } from "../../flow/appState.js";
import { diagnoseIssue, MOCK_DEVICE } from "../../services/aiClient.js";
import { getRepairCase } from "../../services/repairCaseRegistry.js";

export function showDiagnosis(
  _doc: UIKitDocument,
  goto: GotoFn,
  params?: ScreenParams,
): ScreenCleanup {
  let mounted = true;
  const controller = new AbortController();
  const issueText = params?.issueText ?? appState.issueText;

  void (async () => {
    try {
      const device = appState.recognizedDevice ?? MOCK_DEVICE;
      const diagnosis = await diagnoseIssue(
        device,
        issueText,
        controller.signal,
      );
      appState.diagnosis = diagnosis;
      appState.activeCase = getRepairCase(diagnosis.caseId) ?? null;
    } catch (err) {
      if ((err as Error).name === "AbortError") return;
      console.warn("Diagnosis fallback:", err);
    }
    if (mounted) goto("solution");
  })();

  return () => {
    mounted = false;
    controller.abort();
  };
}
