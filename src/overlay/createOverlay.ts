import { OVERLAY_STYLES } from "./styles.js";
import { UI_ASSETS } from "../constants/uiAssets.js";

export function createOverlay(): HTMLDivElement {
  const overlay = document.createElement("div");
  overlay.id = "stepwise-overlay";
  Object.assign(overlay.style, {
    position: "fixed",
    left: "0",
    top: "0",
    width: "100vw",
    height: "100vh",
    zIndex: "999999",
    display: "block",
    pointerEvents: "auto",
    background: "transparent",
    overflow: "hidden",
  });

  overlay.innerHTML = `
    <style>${OVERLAY_STYLES}</style>
    <button id="swBackButton" class="sw-back-btn" type="button" hidden>
      <img src="${UI_ASSETS.back}" alt="Back" />
    </button>
    <div id="swScreenContent"></div>
  `;

  document.body.appendChild(overlay);
  return overlay;
}

export function patchWebXRDomOverlay(overlay: HTMLElement): void {
  const xr = navigator.xr as XRSystem & {
    requestSession?: (
      mode: XRSessionMode,
      options?: XRSessionInit,
    ) => Promise<XRSession>;
  };
  if (!xr?.requestSession) return;

  const original = xr.requestSession.bind(xr);
  xr.requestSession = (mode, options = {}) => {
    if (mode === "immersive-ar") {
      const optional = new Set(options.optionalFeatures ?? []);
      optional.add("dom-overlay");
      options = {
        ...options,
        optionalFeatures: [...optional],
        domOverlay: { root: overlay },
      };
    }
    return original(mode, options);
  };
}
