import {
  Group,
  Vector3,
  AssetManager,
  AnimationMixer,
  Clock,
  LoopRepeat,
  type Entity,
} from "@iwsdk/core";
import { getARContext } from "./context.js";

type GuidePart = "dustbin" | "filter" | "nozzle";

const PART_MODEL: Record<GuidePart, string> = {
  dustbin: "step1EmptyDustBin",
  filter: "step2CleanFilter",
  nozzle: "step3CleanBrushHead",
};

let animGroup: Group | null = null;
let animEntity: Entity | null = null;
let mixer: AnimationMixer | null = null;
let clock = new Clock();
let rafId = 0;

export function showPartAnimation(part: GuidePart): void {
  const { world, camera } = getARContext();
  if (!world || !camera) return;

  hidePartAnimation();

  const key = PART_MODEL[part] ?? PART_MODEL.dustbin;
  const gltf = AssetManager.getGLTF(key);
  if (!gltf) {
    console.warn(`Missing GLTF: ${key}`);
    return;
  }

  const model = gltf.scene.clone();
  model.scale.setScalar(0.3);

  animGroup = new Group();
  animGroup.add(model);

  const forward = new Vector3();
  camera.getWorldDirection(forward);
  animGroup.position.copy(camera.position).add(forward.multiplyScalar(1.15));
  animGroup.position.y -= 0.15;
  animGroup.lookAt(camera.position);

  animEntity = world.createTransformEntity(animGroup);

  clock = new Clock();
  if (gltf.animations.length) {
    mixer = new AnimationMixer(model);
    gltf.animations.forEach((clip) => {
      const action = mixer!.clipAction(clip);
      action.setLoop(LoopRepeat, Infinity);
      action.play();
    });
  }

  const tick = () => {
    if (!animGroup) return;
    if (mixer) mixer.update(clock.getDelta());
    rafId = requestAnimationFrame(tick);
  };
  rafId = requestAnimationFrame(tick);
}

export function hidePartAnimation(): void {
  if (rafId) cancelAnimationFrame(rafId);
  rafId = 0;
  if (animEntity) {
    animEntity.dispose();
    animEntity = null;
  }
  animGroup = null;
  mixer = null;
}
