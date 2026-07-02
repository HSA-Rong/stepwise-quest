import type { UIKitDocument } from "@iwsdk/core";
import type { GotoFn, ScreenCleanup } from "../../types/screens.js";

export function showWelcome(doc: UIKitDocument, goto: GotoFn): ScreenCleanup {
  const btn = doc.getElementById("addDeviceButton");

  const onClick = () => goto("capture");
  btn?.addEventListener("click", onClick);

  return () => {
    btn?.removeEventListener("click", onClick);
  };
}
