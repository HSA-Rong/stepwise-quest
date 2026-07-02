import type { DeviceInfo, DiagnosisResult } from "../../types/repair.js";

export interface AiProvider {
  identifyDevice(
    imageBlob: Blob | null,
    signal?: AbortSignal,
  ): Promise<DeviceInfo>;
  diagnoseIssue(
    device: DeviceInfo,
    issueText: string,
    signal?: AbortSignal,
  ): Promise<DiagnosisResult>;
}

export interface ApiErrorBody {
  error?: string;
}
