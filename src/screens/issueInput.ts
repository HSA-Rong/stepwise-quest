import { appState } from "../flow/appState.js";
import { MOCK_DEVICE } from "../services/aiClient.js";
import {
  DEMO_ISSUE_TEXT,
  voiceInputClient,
} from "../services/voice/voiceInputClient.js";
import type { VoiceListenState } from "../services/voice/types.js";
import type { GotoFn, ScreenCleanup } from "../types/screens.js";
import { deviceTitle, escapeHtml } from "../utils/html.js";

export function showIssueInput(
  el: HTMLDivElement,
  goto: GotoFn,
): ScreenCleanup {
  const dev = appState.recognizedDevice ?? MOCK_DEVICE;
  const category = escapeHtml(dev.category);
  const model = escapeHtml(deviceTitle(dev.brand, dev.model));
  let voiceState: VoiceListenState = "idle";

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
      <div class="sw-issue__actions">
        <button id="swDemoBtn" class="sw-issue__demo" type="button">
          Use demo text
        </button>
        <button id="swVoiceBtn" class="sw-issue__voice" type="button">
          🎤 Voice input
        </button>
      </div>
      <p id="swVoiceStatus" class="sw-issue__voice-status" hidden></p>
      <p id="swVoiceError" class="sw-issue__voice-error" hidden></p>
      <p id="swIssueError" class="sw-issue__error" hidden>Please describe the issue.</p>
      <button id="swDiagnoseBtn" class="sw-issue__submit" type="button">Start Diagnosis</button>
    </div>
  `;

  const input = el.querySelector<HTMLInputElement>("#swIssueInput")!;
  const error = el.querySelector<HTMLParagraphElement>("#swIssueError")!;
  const voiceError = el.querySelector<HTMLParagraphElement>("#swVoiceError")!;
  const voiceStatus = el.querySelector<HTMLParagraphElement>("#swVoiceStatus")!;
  const demoBtn = el.querySelector<HTMLButtonElement>("#swDemoBtn")!;
  const voiceBtn = el.querySelector<HTMLButtonElement>("#swVoiceBtn")!;
  const submitBtn = el.querySelector<HTMLButtonElement>("#swDiagnoseBtn")!;

  const updateVoiceUi = () => {
    voiceBtn.classList.toggle("sw-issue__voice--listening", voiceState === "listening");
    voiceBtn.classList.toggle("sw-issue__voice--processing", voiceState === "processing");
    voiceBtn.disabled = voiceState === "processing";

    if (voiceState === "listening") {
      voiceStatus.hidden = false;
      voiceStatus.textContent = voiceInputClient.providerNeedsManualStop()
        ? "Listening… tap again when finished"
        : "Listening…";
    } else if (voiceState === "processing") {
      voiceStatus.hidden = false;
      voiceStatus.textContent = "Transcribing…";
    } else {
      voiceStatus.hidden = true;
      voiceStatus.textContent = "";
    }

    if (voiceState === "idle") {
      voiceBtn.textContent = "🎤 Voice input";
    } else if (voiceState === "listening") {
      voiceBtn.textContent = voiceInputClient.providerNeedsManualStop()
        ? "⏹ Stop recording"
        : "🎤 Listening…";
    } else {
      voiceBtn.textContent = "🎤 Voice input";
    }
  };

  const onDemo = (e: Event) => {
    e.preventDefault();
    voiceInputClient.abort();
    voiceState = "idle";
    updateVoiceUi();
    input.value = DEMO_ISSUE_TEXT;
    error.hidden = true;
    voiceError.hidden = true;
    input.focus();
  };

  let lastVoiceTapMs = 0;

  const onVoiceTap = (e: Event) => {
    e.preventDefault();
    const now = Date.now();
    if (now - lastVoiceTapMs < 350) return;
    lastVoiceTapMs = now;

    voiceError.hidden = true;
    error.hidden = true;

    if (voiceInputClient.isListening()) {
      voiceInputClient.stopListening();
      if (voiceInputClient.providerNeedsManualStop()) {
        voiceState = "processing";
        updateVoiceUi();
      }
      return;
    }

    if (voiceState === "processing") return;

    void voiceInputClient.startListening({
      onPartial: (text) => {
        input.value = text;
      },
      onFinal: (text) => {
        input.value = text;
        voiceState = "idle";
        updateVoiceUi();
        if (text) input.focus();
      },
      onError: (message) => {
        voiceState = "idle";
        updateVoiceUi();
        voiceError.textContent = message;
        voiceError.hidden = false;
      },
      onStateChange: (state) => {
        voiceState = state;
        updateVoiceUi();
      },
    });
  };

  const onSubmit = (e: Event) => {
    e.preventDefault();
    const text = input.value.trim();
    if (!text) {
      error.hidden = false;
      input.focus();
      return;
    }
    voiceInputClient.abort();
    appState.issueText = text;
    submitBtn.classList.add("sw-issue__submit--outline");
    submitBtn.textContent = "Analyzing...";
    window.setTimeout(() => goto("diagnosis", { issueText: text }), 300);
  };

  const onInput = () => {
    if (input.value.trim()) error.hidden = true;
  };

  demoBtn.addEventListener("click", onDemo);
  voiceBtn.addEventListener("click", onVoiceTap);
  voiceBtn.addEventListener("pointerup", onVoiceTap);
  submitBtn.addEventListener("click", onSubmit);
  input.addEventListener("input", onInput);

  return () => {
    voiceInputClient.abort();
    demoBtn.removeEventListener("click", onDemo);
    voiceBtn.removeEventListener("click", onVoiceTap);
    voiceBtn.removeEventListener("pointerup", onVoiceTap);
    submitBtn.removeEventListener("click", onSubmit);
    input.removeEventListener("input", onInput);
  };
}
