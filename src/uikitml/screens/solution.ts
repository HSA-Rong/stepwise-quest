import type { UIKitDocument } from "@iwsdk/core";
import type { GotoFn, ScreenCleanup } from "../../types/screens.js";
import { appState } from "../../flow/appState.js";

const MAX_STEP_ROWS = 5;

export function showSolution(doc: UIKitDocument, goto: GotoFn): ScreenCleanup {
  const diagnosis = appState.diagnosis;
  const repairCase = appState.activeCase;
  const summary =
    diagnosis?.summary ??
    "Weak suction is likely caused by a blocked dust bin or filter.";
  const steps =
    repairCase?.steps ??
    diagnosis?.stepsPreview.map((instruction, i) => ({
      id: `step-${i}`,
      instruction,
    })) ??
    [];

  doc.getElementById("summaryText")?.setProperties({ text: summary });

  for (let i = 0; i < MAX_STEP_ROWS; i++) {
    const row = doc.getElementById(`step${i}`);
    const text = doc.getElementById(`step${i}Text`);
    const step = steps[i];
    if (step) {
      row?.setProperties({ display: "flex" });
      text?.setProperties({ text: step.instruction });
    } else {
      row?.setProperties({ display: "none" });
    }
  }

  const startBtn = doc.getElementById("startGuideButton");
  const skipBtn = doc.getElementById("skipGuideButton");

  const onStart = () => {
    window.dispatchEvent(new CustomEvent("stepwise:enter-ar"));
    goto("arGuide");
  };
  const onSkip = () => goto("welcome");

  startBtn?.addEventListener("click", onStart);
  skipBtn?.addEventListener("click", onSkip);

  return () => {
    startBtn?.removeEventListener("click", onStart);
    skipBtn?.removeEventListener("click", onSkip);
  };
}
