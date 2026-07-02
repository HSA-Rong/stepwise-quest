import type { DeviceInfo, DiagnosisResult } from "../types/repair.js";
import { httpProvider } from "./ai/httpProvider.js";
import { mockProvider } from "./ai/mockProvider.js";

export { MOCK_DEVICE } from "./ai/mockProvider.js";
export async function identifyDevice(
  imageBlob: Blob | null,
  signal?: AbortSignal,
): Promise<DeviceInfo> {
  try {
    return await httpProvider.identifyDevice(imageBlob, signal);
  } catch (err) {
    if ((err as Error).name === "AbortError") throw err;
    console.warn("Identify fallback to mock:", err);
    return mockProvider.identifyDevice(imageBlob, signal);
  }
}

export async function diagnoseIssue(
  device: DeviceInfo,
  issueText: string,
  signal?: AbortSignal,
): Promise<DiagnosisResult> {
  try {
    return await httpProvider.diagnoseIssue(device, issueText, signal);
  } catch (err) {
    if ((err as Error).name === "AbortError") throw err;
    console.warn("Diagnose fallback to mock:", err);
    return mockProvider.diagnoseIssue(device, issueText, signal);
  }
}
