import { World, SessionMode, VisibilityState } from "@iwsdk/core";
import { assets } from "./assets.js";
import { setARContext } from "../ar/context.js";
import {
  showPartLabels,
  hidePartLabels,
} from "../ar/labels.js";
import {
  showPartAnimation,
  hidePartAnimation,
} from "../ar/animation.js";

export async function setupWorld(): Promise<void> {
  const container = document.getElementById(
    "scene-container",
  ) as HTMLDivElement;

  const world = await World.create(container, {
    assets,
    xr: {
      sessionMode: SessionMode.ImmersiveAR,
      offer: "always",
      features: {
        handTracking: true,
        hitTest: { required: true },
        planeDetection: { required: true },
        anchors: true,
        meshDetection: false,
        layers: true,
      },
    },
    features: {
      locomotion: false,
      grabbing: false,
      physics: false,
      sceneUnderstanding: true,
      environmentRaycast: true,
    },
    render: {
      camera: {
        position: [0, 1, 0.5],
      },
    },
  });

  const { camera, scene } = world;
  setARContext(world, scene, camera);

  window.addEventListener("stepwise:show-labels", () => showPartLabels());
  window.addEventListener("stepwise:hide-labels", () => hidePartLabels());
  window.addEventListener("stepwise:show-animation", (e) => {
    const part = (e as CustomEvent<{ part?: string }>).detail?.part;
    if (part === "dustbin" || part === "filter" || part === "nozzle") {
      showPartAnimation(part);
    }
  });
  window.addEventListener("stepwise:enter-ar", () => {
    if (world.visibilityState.peek() === VisibilityState.NonImmersive) {
      void world.launchXR();
    }
  });

  world.visibilityState.subscribe((state) => {
    const inXR = state !== VisibilityState.NonImmersive;
    const overlay = document.getElementById("stepwise-overlay");
    if (overlay) {
      overlay.style.display = inXR ? "block" : "block";
    }
    makeCanvasTransparent();
  });

  makeCanvasTransparent();
}

function makeCanvasTransparent(): void {
  const canvas = document.querySelector("canvas") as HTMLCanvasElement | null;
  if (!canvas) return;
  Object.assign(canvas.style, {
    position: "fixed",
    top: "0",
    left: "0",
    zIndex: "1",
    pointerEvents: "none",
    background: "transparent",
  });
}
