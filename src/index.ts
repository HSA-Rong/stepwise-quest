import { createOverlay, patchWebXRDomOverlay } from "./overlay/createOverlay.js";
import { initNavigator } from "./navigator.js";
import { setupWorld } from "./world/setup.js";

const useUikitFlow =
  new URLSearchParams(window.location.search).get("ui") === "uikitml";

if (useUikitFlow) {
  // UIKitML flow renders spatial panels directly in the WebGL scene; the
  // HTML dom-overlay would sit above the canvas at full-viewport size and
  // block pointer events from reaching those panels, so we skip it here.
  void setupWorld({ uikitFlow: true });
} else {
  const overlay = createOverlay();
  patchWebXRDomOverlay(overlay);
  initNavigator();
  void setupWorld();
}
