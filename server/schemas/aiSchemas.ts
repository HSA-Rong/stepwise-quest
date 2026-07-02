export interface DeviceInfoDto {
  brand: string;
  model: string;
  category: string;
  confidence: number;
  reason: string;
}

export interface DiagnosisDto {
  caseId: string;
  summary: string;
  probableCause: string;
  confidence: number;
  stepsPreview: string[];
}

export function normalizeDeviceInfo(raw: Partial<DeviceInfoDto>): DeviceInfoDto {
  return {
    brand: String(raw.brand ?? "Unknown").trim(),
    model: String(raw.model ?? "Unknown model").trim(),
    category: String(raw.category ?? "Appliance").trim(),
    confidence: clampConfidence(raw.confidence),
    reason: String(raw.reason ?? "Identified from image analysis.").trim(),
  };
}

export function normalizeDiagnosis(
  raw: Partial<DiagnosisDto>,
  stepsPreview: string[],
): DiagnosisDto {
  return {
    caseId: String(raw.caseId ?? "vacuum-weak-suction").trim(),
    summary: String(raw.summary ?? "Review the recommended repair steps.").trim(),
    probableCause: String(raw.probableCause ?? "Unknown cause").trim(),
    confidence: clampConfidence(raw.confidence),
    stepsPreview,
  };
}

function clampConfidence(value: unknown): number {
  const n = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(n)) return 0.5;
  return Math.min(1, Math.max(0, n));
}
