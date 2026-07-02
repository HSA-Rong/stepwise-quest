import {
  createSystem,
  eq,
  Interactable,
  PanelDocument,
  PanelUI,
  ScreenSpace,
  type Entity,
  type UIKitDocument,
} from "@iwsdk/core";
import {
  BACK_MAP,
  MOUNTERS,
  SCREEN_CONFIG,
  SCREEN_NAMES,
} from "../uikitml/UIKitFlowController.js";
import { resolveSkipScreen } from "../uikitml/mockFlow.js";
import type {
  GotoFn,
  ScreenCleanup,
  ScreenName,
  ScreenParams,
} from "../types/screens.js";

const MAX_DOCUMENT_WAIT_FRAMES = 120;

function buildScreenQueries() {
  return Object.fromEntries(
    SCREEN_NAMES.map((name) => [
      name,
      {
        required: [PanelUI, PanelDocument],
        where: [eq(PanelUI, "config", SCREEN_CONFIG[name])],
      },
    ]),
  );
}

/**
 * Drives the StepWise flow through one ScreenSpace PanelUI entity.
 * Navigation swaps `PanelUI.config`; we wait for PanelDocument to reload
 * before mounting screen controllers (qualify alone can fire too early).
 */
export class StepwisePanelSystem extends createSystem(buildScreenQueries()) {
  private panelEntity!: Entity;
  private currentScreen: ScreenName = "welcome";
  private currentCleanup: ScreenCleanup | null = null;
  private pendingParams: ScreenParams | undefined;
  private mountGeneration = 0;

  private goto: GotoFn = (screen, params) => {
    if (screen === this.currentScreen && !params) return;
    this.pendingParams = params;
    this.panelEntity.setValue(PanelUI, "config", SCREEN_CONFIG[screen]);
    void this.waitForDocumentAndMount(screen);
  };

  init(): void {
    const skipScreen = resolveSkipScreen(
      new URLSearchParams(window.location.search),
    );
    const initialScreen: ScreenName = skipScreen ?? "welcome";
    this.currentScreen = initialScreen;

    this.panelEntity = this.world
      .createTransformEntity()
      .addComponent(PanelUI, {
        config: SCREEN_CONFIG[initialScreen],
        maxWidth: 0.6,
        maxHeight: 1.2,
      })
      .addComponent(Interactable)
      .addComponent(ScreenSpace, {
        top: "0px",
        left: "0px",
        width: "100%",
        height: "100%",
      });

    // ScreenSpace only positions the panel relative to the camera while
    // non-immersive; on XR session start IWSDK reparents it to world space
    // at the entity's own transform. Without this, the panel snaps to world
    // origin (0,0,0) on entering XR, which is typically not in view.
    this.panelEntity.object3D!.position.set(0, 1.4, -1);

    for (const name of SCREEN_NAMES) {
      const query = (this.queries as Record<string, { subscribe: Function }>)[
        name
      ];
      query.subscribe("qualify", (entity: Entity) => {
        void this.waitForDocumentAndMount(name, entity);
      });
    }
  }

  private getPanelDocument(
    entity: Entity = this.panelEntity,
  ): UIKitDocument | undefined {
    return PanelDocument.data.document[entity.index] as
      | UIKitDocument
      | undefined;
  }

  private async waitForDocumentAndMount(
    name: ScreenName,
    entity: Entity = this.panelEntity,
  ): Promise<void> {
    const generation = ++this.mountGeneration;

    for (let frame = 0; frame < MAX_DOCUMENT_WAIT_FRAMES; frame++) {
      if (generation !== this.mountGeneration) return;

      const doc = this.getPanelDocument(entity);
      if (doc) {  
        this.mountScreen(name, doc);
        return;
      }

      await new Promise<void>((resolve) => {
        requestAnimationFrame(() => resolve());
      });
    }

    console.warn(`Panel document not ready for screen "${name}"`);
  }

  private mountScreen(name: ScreenName, doc: UIKitDocument): void {
    if (name === this.currentScreen && !this.pendingParams && this.currentCleanup) {
      return;
    }

    this.currentCleanup?.();
    this.currentCleanup = null;

    this.currentScreen = name;
    this.wireBackButton(doc, name);

    const params = this.pendingParams;
    this.pendingParams = undefined;
    this.currentCleanup = MOUNTERS[name](doc, this.goto, params);
  }

  private wireBackButton(doc: UIKitDocument, name: ScreenName): void {
    const dest = BACK_MAP[name];
    if (!dest) return;
    const back = doc.getElementById("backButton");
    const goBack = () => this.goto(dest);
    back?.addEventListener("click", goBack);
    back?.addEventListener("pointerup", goBack);
  }
}
