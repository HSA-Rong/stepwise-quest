import type { UIKitDocument } from "@iwsdk/core";
import type { GotoFn, ScreenCleanup } from "../../types/screens.js";

export function showEscalate(
  doc: UIKitDocument,
  goto: GotoFn,
): ScreenCleanup {
  const videoBtn = doc.getElementById("videoButton");
  const videoBtnText = doc.getElementById("videoButtonText");
  const callBtn = doc.getElementById("callButton");
  const backBtn = doc.getElementById("backToGuideButton");

  const onVideo = () =>
    videoBtnText?.setProperties({
      text: "Video session placeholder — not implemented",
    });
  const onCall = () => {
    window.location.href = "mailto:support@stepwise.app";
  };
  const onBack = () => goto("arGuide");

  videoBtn?.addEventListener("click", onVideo);
  callBtn?.addEventListener("click", onCall);
  backBtn?.addEventListener("click", onBack);

  return () => {
    videoBtn?.removeEventListener("click", onVideo);
    callBtn?.removeEventListener("click", onCall);
    backBtn?.removeEventListener("click", onBack);
  };
}
