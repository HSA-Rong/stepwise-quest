import type { ScreenMountFn, ScreenName } from "../types/screens.js";
import { showArGuide } from "./screens/arGuide.js";
import { showCapture } from "./screens/capture.js";
import { showDeviceResult } from "./screens/deviceResult.js";
import { showDiagnosis } from "./screens/diagnosis.js";
import { showEscalate } from "./screens/escalate.js";
import { showIdentifying } from "./screens/identifying.js";
import { showIssueInput } from "./screens/issueInput.js";
import { showSolution } from "./screens/solution.js";
import { showWelcome } from "./screens/welcome.js";

export const SCREEN_CONFIG: Record<ScreenName, string> = {
  welcome: "./ui/welcome.json",
  capture: "./ui/capture.json",
  identifying: "./ui/identifying.json",
  deviceResult: "./ui/deviceResult.json",
  issueInput: "./ui/issueInput.json",
  diagnosis: "./ui/diagnosis.json",
  solution: "./ui/solution.json",
  arGuide: "./ui/arGuide.json",
  escalate: "./ui/escalate.json",
};

export const BACK_MAP: Partial<Record<ScreenName, ScreenName>> = {
  capture: "welcome",
  identifying: "capture",
  deviceResult: "capture",
  issueInput: "deviceResult",
  diagnosis: "issueInput",
  solution: "issueInput",
  arGuide: "solution",
  escalate: "arGuide",
};

export const MOUNTERS: Record<ScreenName, ScreenMountFn> = {
  welcome: showWelcome,
  capture: showCapture,
  identifying: showIdentifying,
  deviceResult: showDeviceResult,
  issueInput: showIssueInput,
  diagnosis: showDiagnosis,
  solution: showSolution,
  arGuide: showArGuide,
  escalate: showEscalate,
};

export const SCREEN_NAMES = Object.keys(SCREEN_CONFIG) as ScreenName[];
