import { createOverlay, patchWebXRDomOverlay } from "./overlay/createOverlay.js";
import { initNavigator } from "./navigator.js";
import { setupWorld } from "./world/setup.js";

const overlay = createOverlay();
patchWebXRDomOverlay(overlay);
initNavigator();
void setupWorld();
