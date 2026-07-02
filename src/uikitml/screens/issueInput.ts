import type { UIKitDocument } from "@iwsdk/core";
import type { GotoFn, ScreenCleanup } from "../../types/screens.js";
import { appState } from "../../flow/appState.js";
import { MOCK_DEVICE } from "../../services/aiClient.js";
import {
  DEMO_ISSUE_TEXT,
  voiceInputClient,
} from "../../services/voice/voiceInputClient.js";
import type { VoiceListenState } from "../../services/voice/types.js";
import { deviceTitle } from "../../utils/html.js";

export function showIssueInput(
  doc: UIKitDocument,
  goto: GotoFn,
): ScreenCleanup {
  const dev = appState.recognizedDevice ?? MOCK_DEVICE;
  let voiceState: VoiceListenState = "idle";
  let currentText = "";

  doc.getElementById("deviceCategoryText")?.setProperties({
    text: dev.category,
  });
  doc.getElementById("deviceModelText")?.setProperties({
    text: deviceTitle(dev.brand, dev.model),
  });

  const input = doc.getElementById("issueInputField");
  const errorText = doc.getElementById("issueErrorText");
  const voiceErrorText = doc.getElementById("voiceErrorText");
  const voiceStatusText = doc.getElementById("voiceStatusText");
  const voiceBtnText = doc.getElementById("voiceButtonText");
  const demoBtn = doc.getElementById("demoButton");
  const voiceBtn = doc.getElementById("voiceButton");
  const submitBtn = doc.getElementById("submitButton");
  const submitBtnText = doc.getElementById("submitButtonText");

  const setInputValue = (text: string) => {
    currentText = text;
    input?.setProperties({ value: text });
    if (text.trim()) errorText?.setProperties({ display: "none" });
  };

  const onValueChange = (value: string) => {
    currentText = value;
    if (value.trim()) errorText?.setProperties({ display: "none" });
  };
  input?.setProperties({ value: currentText, onValueChange });

  const updateVoiceUi = () => {
    if (voiceState === "listening") {
      voiceStatusText?.setProperties({
        display: "flex",
        text: voiceInputClient.providerNeedsManualStop()
          ? "Listening… tap again when finished"
          : "Listening…",
      });
    } else if (voiceState === "processing") {
      voiceStatusText?.setProperties({ display: "flex", text: "Transcribing…" });
    } else {
      voiceStatusText?.setProperties({ display: "none" });
    }

    voiceBtnText?.setProperties({
      text:
        voiceState === "listening"
          ? voiceInputClient.providerNeedsManualStop()
            ? "Stop recording"
            : "Listening…"
          : "Voice input",
    });
  };

  const onDemo = () => {
    voiceInputClient.abort();
    voiceState = "idle";
    updateVoiceUi();
    setInputValue(DEMO_ISSUE_TEXT);
    voiceErrorText?.setProperties({ display: "none" });
  };

  let lastVoiceTapMs = 0;
  const onVoiceTap = () => {
    const now = Date.now();
    if (now - lastVoiceTapMs < 350) return;
    lastVoiceTapMs = now;

    voiceErrorText?.setProperties({ display: "none" });
    errorText?.setProperties({ display: "none" });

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
      onPartial: (text) => setInputValue(text),
      onFinal: (text) => {
        setInputValue(text);
        voiceState = "idle";
        updateVoiceUi();
      },
      onError: (message) => {
        voiceState = "idle";
        updateVoiceUi();
        voiceErrorText?.setProperties({ display: "flex", text: message });
      },
      onStateChange: (state) => {
        voiceState = state;
        updateVoiceUi();
      },
    });
  };

  const onSubmit = () => {
    const text = currentText.trim();
    if (!text) {
      errorText?.setProperties({ display: "flex" });
      return;
    }
    voiceInputClient.abort();
    appState.issueText = text;
    submitBtnText?.setProperties({ text: "Analyzing..." });
    goto("diagnosis", { issueText: text });
  };

  demoBtn?.addEventListener("click", onDemo);
  voiceBtn?.addEventListener("click", onVoiceTap);
  submitBtn?.addEventListener("click", onSubmit);

  return () => {
    voiceInputClient.abort();
    demoBtn?.removeEventListener("click", onDemo);
    voiceBtn?.removeEventListener("click", onVoiceTap);
    submitBtn?.removeEventListener("click", onSubmit);
  };
}
