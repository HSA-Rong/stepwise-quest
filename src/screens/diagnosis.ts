import { appState } from "../flow/appState.js";
import { diagnoseIssue, MOCK_DEVICE } from "../services/aiClient.js";
import { getRepairCase } from "../services/repairCaseRegistry.js";
import type { GotoFn, ScreenCleanup, ScreenParams } from "../types/screens.js";

export function showDiagnosis(
  el: HTMLDivElement,
  goto: GotoFn,
  params?: ScreenParams,
): ScreenCleanup {
  let mounted = true;
  const controller = new AbortController();
  const issueText = params?.issueText ?? appState.issueText;

  el.innerHTML = `
    <div class="sw-loading">
      <div class="sw-loading__spinner"></div>
      <div class="sw-loading__text">Analyzing issue...</div>
    </div>
  `;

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
