import type { UIKitDocument } from "@iwsdk/core";
import type { GotoFn, ScreenCleanup } from "../../types/screens.js";
import { appState } from "../../flow/appState.js";

export function showCapture(doc: UIKitDocument, goto: GotoFn): ScreenCleanup {
  appState.captureScreenActive = true;
  void appState.captureService?.ensureXr().then(() => {
    appState.captureService?.startPreview();
  });

  const captureBtn = doc.getElementById("captureButton");

  const onCapture = () => {
    void (async () => {
      const base64 =
        (await appState.captureService?.capturePhoto()) ?? null;
      appState.captureImageBase64 = base64;
      appState.captureService?.stopPreview();
      goto("identifying", { imageBase64: base64 });
    })();
  };

  const onPhotoCaptured = (e: Event) => {
    const base64 = (e as CustomEvent<{ base64?: string | null }>).detail
      ?.base64;
    appState.captureImageBase64 = base64 ?? null;
    appState.captureService?.stopPreview();
    goto("identifying", { imageBase64: base64 ?? null });
  };

  captureBtn?.addEventListener("click", onCapture);
  window.addEventListener("stepwise:photo-captured", onPhotoCaptured);

  return () => {
    appState.captureScreenActive = false;
    appState.captureService?.stopPreview();
    captureBtn?.removeEventListener("click", onCapture);
    window.removeEventListener("stepwise:photo-captured", onPhotoCaptured);
  };
}
