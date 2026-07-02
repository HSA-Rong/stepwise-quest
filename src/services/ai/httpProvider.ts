import type { DeviceInfo, DiagnosisResult } from "../../types/repair.js";
import type { AiProvider, ApiErrorBody } from "./types.js";

const API_BASE =
  typeof import.meta.env.VITE_API_BASE_URL === "string"
    ? import.meta.env.VITE_API_BASE_URL.replace(/\/$/, "")
    : "";

function apiUrl(path: string): string {
  return `${API_BASE}${path}`;
}

async function readApiError(res: Response): Promise<string> {
  try {
    const body = (await res.json()) as ApiErrorBody;
    return body.error ?? res.statusText;
  } catch {
    return res.statusText;
  }
}

function apiFailure(action: string, res: Response, detail: string): Error {
  const hint =
    res.status === 503 && detail === "llm_not_configured"
      ? " — server is running but .env was not loaded (restart npm run dev:server after creating .env, or kill the old process on port 3001)"
      : res.status === 404
        ? " — /api not reachable (use npm run dev:all, not npm run dev alone)"
        : "";
  return new Error(`${action} failed: HTTP ${res.status} ${detail}${hint}`);
}

function normalizeDeviceInfo(raw: Partial<DeviceInfo>): DeviceInfo {
  return {
    brand: String(raw.brand ?? "Unknown"),
    model: String(raw.model ?? "Unknown model"),
    category: String(raw.category ?? "Appliance"),
    confidence:
      typeof raw.confidence === "number" && Number.isFinite(raw.confidence)
        ? Math.min(1, Math.max(0, raw.confidence))
        : 0.5,
    reason: String(raw.reason ?? "Identified from image analysis."),
  };
}

function normalizeDiagnosis(raw: Partial<DiagnosisResult>): DiagnosisResult {
  return {
    caseId: String(raw.caseId ?? "vacuum-weak-suction"),
    summary: String(raw.summary ?? "Review the recommended repair steps."),
    probableCause: String(raw.probableCause ?? "Unknown cause"),
    confidence:
      typeof raw.confidence === "number" && Number.isFinite(raw.confidence)
        ? Math.min(1, Math.max(0, raw.confidence))
        : 0.5,
    stepsPreview: Array.isArray(raw.stepsPreview)
      ? raw.stepsPreview.map((step) => String(step))
      : [],
  };
}

export const httpProvider: AiProvider = {
  async identifyDevice(imageBlob, signal) {
    if (!imageBlob) {
      throw new Error("No image provided for identification");
    }

    const form = new FormData();
    form.append("image", imageBlob, "capture.jpg");

    const url = apiUrl("/api/identify");
    const res = await fetch(url, {
      method: "POST",
      body: form,
      signal,
    });

    if (!res.ok) {
      throw apiFailure("Identify", res, await readApiError(res));
    }

    const data = (await res.json()) as Partial<DeviceInfo>;
    return normalizeDeviceInfo(data);
  },

  async diagnoseIssue(device, issueText, signal) {
    const url = apiUrl("/api/diagnose");
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        brand: device.brand,
        model: device.model,
        category: device.category,
        issueText,
      }),
      signal,
    });

    if (!res.ok) {
      throw apiFailure("Diagnose", res, await readApiError(res));
    }

    const data = (await res.json()) as Partial<DiagnosisResult>;
    return normalizeDiagnosis(data);
  },
};
