export type ScreenName =
  | "welcome"
  | "capture"
  | "identifying"
  | "deviceResult"
  | "issueInput"
  | "diagnosis"
  | "solution"
  | "arGuide"
  | "escalate";

export interface ScreenParams {
  imageBase64?: string | null;
  issueText?: string;
}

export type GotoFn = (screen: ScreenName, params?: ScreenParams) => void;

export type ScreenCleanup = () => void;

export type ScreenShowFn = (
  el: HTMLDivElement,
  goto: GotoFn,
  params?: ScreenParams,
) => ScreenCleanup;

export type ScreenMountFn = (
  doc: import("@iwsdk/core").UIKitDocument,
  goto: GotoFn,
  params?: ScreenParams,
) => ScreenCleanup;
