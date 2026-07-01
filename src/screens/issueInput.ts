import { appState } from "../flow/appState.js";
import { MOCK_DEVICE } from "../services/aiClient.js";
import type { GotoFn, ScreenCleanup } from "../types/screens.js";
import { deviceTitle, escapeHtml } from "../utils/html.js";

const VOICE_PLACEHOLDER =
  "The suction has gotten really weak lately";

export function showIssueInput(
  el: HTMLDivElement,
  goto: GotoFn,
): ScreenCleanup {
  const dev = appState.recognizedDevice ?? MOCK_DEVICE;
  const category = escapeHtml(dev.category);
  const model = escapeHtml(deviceTitle(dev.brand, dev.model));

  el.innerHTML = `
    <div class="sw-issue">
      <div class="sw-issue__device">
        <div class="sw-issue__category">${category}</div>
        <div class="sw-issue__model">${model}</div>
      </div>
      <h1 class="sw-issue__title">What issue are you experiencing?</h1>
      <div class="sw-issue__field-wrap">
        <input id="swIssueInput" class="sw-issue__input" type="text"
          placeholder="Describe the problem..." autocomplete="off" />
      </div>
      <button id="swVoiceBtn" class="sw-issue__voice" type="button">
        🎤 Voice input (demo placeholder)
      </button>
      <p id="swIssueError" class="sw-issue__error" hidden>Please describe the issue.</p>
      <button id="swDiagnoseBtn" class="sw-issue__submit" type="button">Start Diagnosis</button>
    </div>
  `;

  const input = el.querySelector<HTMLInputElement>("#swIssueInput")!;
  const error = el.querySelector<HTMLParagraphElement>("#swIssueError")!;
  const voiceBtn = el.querySelector<HTMLButtonElement>("#swVoiceBtn")!;
  const submitBtn = el.querySelector<HTMLButtonElement>("#swDiagnoseBtn")!;

  const onVoice = (e: Event) => {
    e.preventDefault();
    input.value = VOICE_PLACEHOLDER;
    error.hidden = true;
  };

  const onSubmit = (e: Event) => {
    e.preventDefault();
    const text = input.value.trim();
    if (!text) {
      error.hidden = false;
      input.focus();
      return;
    }
    appState.issueText = text;
    submitBtn.classList.add("sw-issue__submit--outline");
    submitBtn.textContent = "Analyzing...";
    window.setTimeout(() => goto("diagnosis", { issueText: text }), 300);
  };

  input.addEventListener("input", () => {
    if (input.value.trim()) error.hidden = true;
  });
  voiceBtn.addEventListener("click", onVoice);
  submitBtn.addEventListener("click", onSubmit);

  return () => {
    voiceBtn.removeEventListener("click", onVoice);
    submitBtn.removeEventListener("click", onSubmit);
  };
}
