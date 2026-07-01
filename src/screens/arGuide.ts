import type { GotoFn, ScreenCleanup } from "../types/screens.js";

export function showArGuide(
  el: HTMLDivElement,
  goto: GotoFn,
): ScreenCleanup {
  el.innerHTML = `
    <p style="position:absolute;left:50%;top:12%;transform:translateX(-50%);margin:0;color:#fff;font-size:15px;font-weight:600;text-shadow:0 1px 6px rgba(0,0,0,0.8);pointer-events:none;">
      Tap a label to play the repair animation
    </p>
    <button id="swHotspotDustbin" class="sw-hotspot hotspot-dustbin" type="button" aria-label="Dustbin"></button>
    <button id="swHotspotFilter" class="sw-hotspot hotspot-filter" type="button" aria-label="Filter"></button>
    <button id="swHotspotNozzle" class="sw-hotspot hotspot-nozzle" type="button" aria-label="Nozzle"></button>
    <button id="swNotResolved" class="sw-primary-btn" type="button"
      style="position:absolute;left:50%;bottom:48px;transform:translateX(-50%);width:min(88vw,360px);">
      Still not working
    </button>
  `;

  window.dispatchEvent(new CustomEvent("stepwise:show-labels"));

  const dispatchPart = (part: string) => {
    window.dispatchEvent(
      new CustomEvent("stepwise:show-animation", { detail: { part } }),
    );
  };

  const dustbin = el.querySelector<HTMLButtonElement>("#swHotspotDustbin")!;
  const filter = el.querySelector<HTMLButtonElement>("#swHotspotFilter")!;
  const nozzle = el.querySelector<HTMLButtonElement>("#swHotspotNozzle")!;
  const notResolved = el.querySelector<HTMLButtonElement>("#swNotResolved")!;

  const h1 = (e: Event) => {
    e.preventDefault();
    dispatchPart("dustbin");
  };
  const h2 = (e: Event) => {
    e.preventDefault();
    dispatchPart("filter");
  };
  const h3 = (e: Event) => {
    e.preventDefault();
    dispatchPart("nozzle");
  };
  const h4 = (e: Event) => {
    e.preventDefault();
    goto("escalate");
  };

  dustbin.addEventListener("click", h1);
  filter.addEventListener("click", h2);
  nozzle.addEventListener("click", h3);
  notResolved.addEventListener("click", h4);

  return () => {
    window.dispatchEvent(new CustomEvent("stepwise:hide-labels"));
    window.dispatchEvent(new CustomEvent("stepwise:hide-animation"));
    dustbin.removeEventListener("click", h1);
    filter.removeEventListener("click", h2);
    nozzle.removeEventListener("click", h3);
    notResolved.removeEventListener("click", h4);
  };
}
