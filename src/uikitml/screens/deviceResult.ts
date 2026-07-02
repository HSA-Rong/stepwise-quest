import type { UIKitDocument } from "@iwsdk/core";
import type { GotoFn, ScreenCleanup } from "../../types/screens.js";
import { appState } from "../../flow/appState.js";
import { MOCK_DEVICE } from "../../services/aiClient.js";
import { deviceTitle, formatConfidence } from "../../utils/html.js";

export function showDeviceResult(
  doc: UIKitDocument,
  goto: GotoFn,
): ScreenCleanup {
  const dev = appState.recognizedDevice ?? MOCK_DEVICE;
  const photo = appState.captureImageBase64;

  if (photo) {
    doc.getElementById("photoImg")?.setProperties({ src: photo });
  }
  doc.getElementById("categoryText")?.setProperties({ text: dev.category });
  doc
    .getElementById("reasonText")
    ?.setProperties({ text: dev.reason ?? "" });
  doc
    .getElementById("modelText")
    ?.setProperties({ text: deviceTitle(dev.brand, dev.model) });
  doc
    .getElementById("confidenceText")
    ?.setProperties({ text: formatConfidence(dev.confidence) });

  const confirmBtn = doc.getElementById("confirmButton");
  const rescanBtn = doc.getElementById("rescanButton");

  const onConfirm = () => goto("issueInput");
  const onRescan = () => goto("capture");

  confirmBtn?.addEventListener("click", onConfirm);
  rescanBtn?.addEventListener("click", onRescan);

  return () => {
    confirmBtn?.removeEventListener("click", onConfirm);
    rescanBtn?.removeEventListener("click", onRescan);
  };
}
