import type { UIKitDocument } from "@iwsdk/core";
import type { GotoFn, ScreenCleanup } from "../../types/screens.js";
import { appState } from "../../flow/appState.js";

export function showWelcome(doc: UIKitDocument, goto: GotoFn): ScreenCleanup {
  const btn = doc.getElementById("addDeviceButton");
  const img = doc.getElementById("addDeviceImg");
  let lastActivateMs = 0;

  const onActivate = () => {
    const now = Date.now();
    if (now - lastActivateMs < 350) return;
    lastActivateMs = now;

    // Navigate immediately — do not await launchXR or the UI stays on welcome.
    goto("capture");
    void appState.captureService?.ensureXr();
  };

  btn?.addEventListener("click", onActivate);
  btn?.addEventListener("pointerup", onActivate);
  img?.addEventListener("click", onActivate);
  img?.addEventListener("pointerup", onActivate);

  return () => {
    btn?.removeEventListener("click", onActivate);
    btn?.removeEventListener("pointerup", onActivate);
    img?.removeEventListener("click", onActivate);
    img?.removeEventListener("pointerup", onActivate);
  };
}
