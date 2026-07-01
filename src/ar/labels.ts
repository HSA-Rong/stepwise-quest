import {
  Group,
  Sprite,
  SpriteMaterial,
  CanvasTexture,
  Vector3,
  type Entity,
} from "@iwsdk/core";
import { UI_ASSETS } from "../constants/uiAssets.js";
import { getARContext } from "./context.js";

let labelGroup: Group | null = null;
let labelEntity: Entity | null = null;
let fadeActive = false;

export function showPartLabels(): void {
  const { world, camera } = getARContext();
  if (!world || !camera) return;

  hidePartLabels();

  labelGroup = new Group();
  const dustbin = createImageLabel(UI_ASSETS.labelDustbin);
  const filter = createImageLabel(UI_ASSETS.labelFilter);
  const nozzle = createImageLabel(UI_ASSETS.labelNozzle);

  dustbin.position.set(0.5, 0.18, 0);
  filter.position.set(-0.36, 0.08, 0);
  nozzle.position.set(0.32, -0.4, 0);

  [dustbin, filter, nozzle].forEach((label) => {
    (label.material as SpriteMaterial).opacity = 0;
  });

  labelGroup.add(dustbin, filter, nozzle);

  const forward = new Vector3();
  camera.getWorldDirection(forward);
  labelGroup.position.copy(camera.position).add(forward.multiplyScalar(1.4));
  labelGroup.position.y -= 0.05;
  labelGroup.scale.setScalar(0.85);
  labelGroup.lookAt(camera.position);

  labelEntity = world.createTransformEntity(labelGroup);
  fadeIn([dustbin, filter, nozzle]);
}

export function hidePartLabels(): void {
  fadeActive = false;
  if (labelEntity) {
    labelEntity.dispose();
    labelEntity = null;
  }
  labelGroup = null;
}

function createImageLabel(src: string): Sprite {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 256;
  const ctx = canvas.getContext("2d")!;
  const texture = new CanvasTexture(canvas);
  const sprite = new Sprite(
    new SpriteMaterial({ map: texture, transparent: true }),
  );
  sprite.scale.set(0.88, 0.22, 1);

  const img = new Image();
  img.onload = () => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const pad = 48;
    const maxW = canvas.width - pad * 2;
    const maxH = canvas.height - pad * 2;
    const ratio = img.width / img.height;
    let w = maxW;
    let h = maxW / ratio;
    if (h > maxH) {
      h = maxH;
      w = maxH * ratio;
    }
    ctx.drawImage(img, (canvas.width - w) / 2, (canvas.height - h) / 2, w, h);
    texture.needsUpdate = true;
  };
  img.src = src;
  return sprite;
}

function fadeIn(labels: Sprite[]): void {
  fadeActive = true;
  const start = performance.now();
  const duration = 650;

  function tick(): void {
    if (!fadeActive || !labelGroup) return;
    const t = Math.min((performance.now() - start) / duration, 1);
    labels.forEach((l) => {
      (l.material as SpriteMaterial).opacity = t;
    });
    if (t < 1) requestAnimationFrame(tick);
  }

  requestAnimationFrame(tick);
}
