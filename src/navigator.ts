import type { GotoFn, ScreenName, ScreenParams } from "./types/screens.js";
import { showWelcome } from "./screens/welcome.js";
import { showCapture } from "./screens/capture.js";
import { showIdentifying } from "./screens/identifying.js";
import { showDeviceResult } from "./screens/deviceResult.js";
import { showIssueInput } from "./screens/issueInput.js";
import { showDiagnosis } from "./screens/diagnosis.js";
import { showSolution } from "./screens/solution.js";
import { showArGuide } from "./screens/arGuide.js";
import { showEscalate } from "./screens/escalate.js";

const BACK_MAP: Partial<Record<ScreenName, ScreenName>> = {
  capture: "welcome",
  identifying: "capture",
  deviceResult: "capture",
  issueInput: "deviceResult",
  diagnosis: "issueInput",
  solution: "issueInput",
  arGuide: "solution",
  escalate: "arGuide",
};

const BACK_HIDDEN: ScreenName[] = ["welcome", "identifying", "diagnosis"];

export function initNavigator(): void {
  const content = document.getElementById(
    "swScreenContent",
  ) as HTMLDivElement;
  const backBtn = document.getElementById(
    "swBackButton",
  ) as HTMLButtonElement;

  let currentScreen: ScreenName = "welcome";
  let cleanup: (() => void) | null = null;

  const goto: GotoFn = (screen, params?) => {
    cleanup?.();
    cleanup = null;
    currentScreen = screen;
    updateBackButton();
    cleanup = renderScreen(screen, content, goto, params);
  };

  const onBack = (e: Event) => {
    e.preventDefault();
    e.stopPropagation();
    const dest = BACK_MAP[currentScreen];
    if (dest) goto(dest);
  };

  backBtn.addEventListener("click", onBack);
  goto("welcome");

  function updateBackButton(): void {
    backBtn.hidden = BACK_HIDDEN.includes(currentScreen);
  }
}

function renderScreen(
  screen: ScreenName,
  el: HTMLDivElement,
  goto: GotoFn,
  params?: ScreenParams,
): () => void {
  switch (screen) {
    case "welcome":
      return showWelcome(el, goto);
    case "capture":
      return showCapture(el, goto);
    case "identifying":
      return showIdentifying(el, goto, params);
    case "deviceResult":
      return showDeviceResult(el, goto);
    case "issueInput":
      return showIssueInput(el, goto);
    case "diagnosis":
      return showDiagnosis(el, goto, params);
    case "solution":
      return showSolution(el, goto);
    case "arGuide":
      return showArGuide(el, goto);
    case "escalate":
      return showEscalate(el, goto);
    default:
      return showWelcome(el, goto);
  }
}
