import {
  CameraSource,
  CameraUtils,
  World,
  SessionMode,
  VisibilityState,
} from "@iwsdk/core";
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
import { PhotoCaptureSystem } from "../systems/PhotoCaptureSystem.js";
import { StepwisePanelSystem } from "../systems/StepwisePanelSystem.js";

export interface SetupWorldOptions {
  /** When true, registers the UIKitML spatial panel flow instead of the HTML overlay flow. */
  uikitFlow?: boolean;
}

export async function setupWorld(
  options: SetupWorldOptions = {},
): Promise<void> {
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
      ...(options.uikitFlow ? { camera: true } : {}),
    },
    render: {
      camera: {
        position: [0, 1, 0.5],
      },
    },
  });

  const { camera, scene } = world;
  setARContext(world, scene, camera);

  if (options.uikitFlow) {
    void CameraUtils.getDevices().catch((err) => {
      console.warn("Camera enumeration failed:", err);
    });

    const cameraEntity = world.createTransformEntity();
    cameraEntity.addComponent(CameraSource, {
      facing: "back",
      width: 1280,
      height: 720,
      frameRate: 30,
    });
    world.globals.cameraEntity = cameraEntity;

    world
      .registerSystem(PhotoCaptureSystem)
      .registerSystem(StepwisePanelSystem);
  }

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
    makeCanvasTransparent(options.uikitFlow);
  });

  makeCanvasTransparent(options.uikitFlow);
}

function makeCanvasTransparent(uikitFlow?: boolean): void {
  const canvas = document.querySelector("canvas") as HTMLCanvasElement | null;
  if (!canvas) return;
  Object.assign(canvas.style, {
    position: "fixed",
    top: "0",
    left: "0",
    zIndex: "1",
    // The HTML flow's DOM overlay sits above this canvas and owns pointer
    // input, so the canvas stays click-through. The UIKitML flow renders
    // its buttons as meshes on this canvas (via IWSDK's canvas-pointer
    // system, which listens directly on the canvas element), so it must
    // remain interactive there or no panel button can ever be clicked.
    pointerEvents: uikitFlow ? "auto" : "none",
    background: "transparent",
  });
}
