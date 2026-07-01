export interface DeviceInfo {
  brand: string;
  model: string;
  confidence: number;
  category: string;
  reason: string;
}

export interface DiagnosisResult {
  caseId: string;
  summary: string;
  probableCause: string;
  confidence: number;
  stepsPreview: string[];
}

export interface RepairStep {
  id: string;
  instruction: string;
  labelAsset: string;
  labelActiveAsset: string;
  labelDoneAsset: string;
  modelKey: string;
  part: "dustbin" | "filter" | "nozzle";
}

export interface RepairCase {
  caseId: string;
  deviceId: string;
  issueId: string;
  title: string;
  summary: string;
  steps: RepairStep[];
}
