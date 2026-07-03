import type { CaptureService } from "./captureService.js";
import type { DeviceInfo, DiagnosisResult, RepairCase } from "../types/repair.js";

export const appState = {
  recognizedDevice: null as DeviceInfo | null,
  captureStream: null as MediaStream | null,
  captureImageBase64: null as string | null,
  issueText: "",
  diagnosis: null as DiagnosisResult | null,
  activeCase: null as RepairCase | null,
  /** True while the UIKit capture screen is mounted (?ui=uikitml). */
  captureScreenActive: false,
  /** Set by PhotoCaptureSystem when the UIKit flow is active. */
  captureService: null as CaptureService | null,
};

export function stopCaptureStream(): void {
  if (appState.captureStream) {
    appState.captureStream.getTracks().forEach((track) => track.stop());
    appState.captureStream = null;
  }
}
