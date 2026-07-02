import type { UIKitDocument } from "@iwsdk/core";
import type { GotoFn, ScreenCleanup } from "../../types/screens.js";

export function showArGuide(doc: UIKitDocument, goto: GotoFn): ScreenCleanup {
  window.dispatchEvent(new CustomEvent("stepwise:show-labels"));

  const dispatchPart = (part: string) => {
    window.dispatchEvent(
      new CustomEvent("stepwise:show-animation", { detail: { part } }),
    );
  };

  const dustbin = doc.getElementById("hotspotDustbin");
  const filter = doc.getElementById("hotspotFilter");
  const nozzle = doc.getElementById("hotspotNozzle");
  const notResolved = doc.getElementById("notResolvedButton");

  const h1 = () => dispatchPart("dustbin");
  const h2 = () => dispatchPart("filter");
  const h3 = () => dispatchPart("nozzle");
  const h4 = () => goto("escalate");

  dustbin?.addEventListener("click", h1);
  filter?.addEventListener("click", h2);
  nozzle?.addEventListener("click", h3);
  notResolved?.addEventListener("click", h4);

  return () => {
    window.dispatchEvent(new CustomEvent("stepwise:hide-labels"));
    window.dispatchEvent(new CustomEvent("stepwise:hide-animation"));
    dustbin?.removeEventListener("click", h1);
    filter?.removeEventListener("click", h2);
    nozzle?.removeEventListener("click", h3);
    notResolved?.removeEventListener("click", h4);
  };
}
