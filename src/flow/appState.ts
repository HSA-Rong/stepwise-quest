import type { DeviceInfo, DiagnosisResult, RepairCase } from "../types/repair.js";

export const appState = {
  recognizedDevice: null as DeviceInfo | null,
  captureStream: null as MediaStream | null,
  captureImageBase64: null as string | null,
  issueText: "",
  diagnosis: null as DiagnosisResult | null,
  activeCase: null as RepairCase | null,
};

export function stopCaptureStream(): void {
  if (appState.captureStream) {
    appState.captureStream.getTracks().forEach((track) => track.stop());
    appState.captureStream = null;
  }
}
