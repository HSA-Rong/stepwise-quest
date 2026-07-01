import { appState } from "../flow/appState.js";
import type { GotoFn, ScreenCleanup } from "../types/screens.js";
import { escapeHtml } from "../utils/html.js";

export function showSolution(
  el: HTMLDivElement,
  goto: GotoFn,
): ScreenCleanup {
  const diagnosis = appState.diagnosis;
  const repairCase = appState.activeCase;
  const summary = escapeHtml(
    diagnosis?.summary ??
      "Weak suction is likely caused by a blocked dust bin or filter.",
  );
  const steps =
    repairCase?.steps ??
    diagnosis?.stepsPreview.map((instruction, i) => ({
      id: `step-${i}`,
      instruction,
    })) ??
    [];

  const stepsHtml = steps
    .map(
      (step, i) => `
      <li>
        <span class="sw-step-num">${i + 1}</span>
        <span>${escapeHtml(step.instruction)}</span>
      </li>`,
    )
    .join("");

  el.innerHTML = `
    <div class="sw-glass-card">
      <h2>Recommended fix</h2>
      <p>${summary}</p>
      <ul class="sw-step-list">${stepsHtml}</ul>
      <button id="swStartGuide" class="sw-primary-btn" type="button">View AR Guide</button>
      <button id="swSkipGuide" class="sw-secondary-btn" type="button">Mark as resolved</button>
    </div>
  `;

  const startBtn = el.querySelector<HTMLButtonElement>("#swStartGuide")!;
  const skipBtn = el.querySelector<HTMLButtonElement>("#swSkipGuide")!;

  const onStart = (e: Event) => {
    e.preventDefault();
    window.dispatchEvent(new CustomEvent("stepwise:enter-ar"));
    goto("arGuide");
  };
  const onSkip = (e: Event) => {
    e.preventDefault();
    goto("welcome");
  };

  startBtn.addEventListener("click", onStart);
  skipBtn.addEventListener("click", onSkip);

  return () => {
    startBtn.removeEventListener("click", onStart);
    skipBtn.removeEventListener("click", onSkip);
  };
}
