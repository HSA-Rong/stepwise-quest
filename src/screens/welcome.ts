import { UI_ASSETS } from "../constants/uiAssets.js";
import type { GotoFn, ScreenCleanup } from "../types/screens.js";

export function showWelcome(
  el: HTMLDivElement,
  goto: GotoFn,
): ScreenCleanup {
  el.innerHTML = `
    <img class="sw-welcome-logo" src="${UI_ASSETS.logo}" alt="StepWise" />
    <button id="swAddDevice" class="sw-bottom-btn" type="button">
      <img id="swAddDeviceImg" src="${UI_ASSETS.addDevice}" alt="Add Device" />
    </button>
  `;

  const btn = el.querySelector<HTMLButtonElement>("#swAddDevice")!;
  const img = el.querySelector<HTMLImageElement>("#swAddDeviceImg")!;

  const onClick = (e: Event) => {
    e.preventDefault();
    e.stopPropagation();
    img.src = UI_ASSETS.addDeviceClicked;
    window.setTimeout(() => goto("capture"), 180);
  };

  btn.addEventListener("click", onClick);
  return () => btn.removeEventListener("click", onClick);
}
