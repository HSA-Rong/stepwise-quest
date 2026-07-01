import type { Camera, Scene, World } from "@iwsdk/core";

let world: World | null = null;
let scene: Scene | null = null;
let camera: Camera | null = null;

export function setARContext(
  nextWorld: World,
  nextScene: Scene,
  nextCamera: Camera,
): void {
  world = nextWorld;
  scene = nextScene;
  camera = nextCamera;
}

export function getARContext(): {
  world: World | null;
  scene: Scene | null;
  camera: Camera | null;
} {
  return { world, scene, camera };
}
